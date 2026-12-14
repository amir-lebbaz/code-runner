/**
 * Lightweight, robust Pseudocode Interpreter
 * Supports both Cambridge IGCSE / Textbook Pseudocode (English)
 * and Arabic Algorithmic Pseudocode (خوارزميات عربية).
 */

class PseudocodeInterpreter {
  constructor() {
    this.variables = {};
    this.functions = {};
    this.output = [];
    this.inputs = [];
    this.inputIndex = 0;
    this.maxSteps = 50000; // Protection against infinite loops
    this.stepCount = 0;
  }

  reset() {
    this.variables = {};
    this.functions = {};
    this.output = [];
    this.inputs = [];
    this.inputIndex = 0;
    this.stepCount = 0;
  }

  // Pre-process & tokenize lines
  preprocess(code) {
    const rawLines = code.split('\n');
    const cleaned = [];

    for (let i = 0; i < rawLines.length; i++) {
      let line = rawLines[i].trim();
      // Remove comments (// or -- or #)
      line = line.replace(/(\/\/|--|#).*$/, '').trim();
      if (line.length > 0) {
        cleaned.push({ text: line, lineNumber: i + 1 });
      }
    }
    return cleaned;
  }

  // Parse expression into evaluatable JS
  evaluateExpr(expr, scope = this.variables) {
    let clean = expr.trim();

    // Assignment arrow replacement
    clean = clean.replace(/<-/g, '=');

    // Arabic keywords to JS operators
    clean = clean.replace(/\bو\b/g, '&&');
    clean = clean.replace(/\bأو\b/g, '||');
    clean = clean.replace(/\bليس\b/g, '!');

    // English keywords to JS operators
    clean = clean.replace(/\bAND\b/gi, '&&');
    clean = clean.replace(/\bOR\b/gi, '||');
    clean = clean.replace(/\bNOT\b/gi, '!');
    clean = clean.replace(/\bMOD\b/gi, '%');
    clean = clean.replace(/\bDIV\b/gi, '/');
    clean = clean.replace(/<>/g, '!=');

    // Handle single '=' in comparisons vs assignments
    // If not ==, <=, >=, !=, replace single = with === when in condition
    // For general eval, replace = with ==
    clean = clean.replace(/([^!<>=])=([^=])/g, '$1===$2');

    // Replace array index arr[1] with 0-based or direct if handled
    // Replace variable names with scope access
    const identifiers = clean.match(/[a-zA-Z_\u0600-\u06FF][a-zA-Z0-9_\u0600-\u06FF]*/g) || [];
    const reserved = ['true', 'false', 'null', 'undefined', 'Math', 'Number', 'String', 'Array', 'MOD', 'DIV', 'AND', 'OR', 'NOT'];

    // Safe evaluation using scope keys
    try {
      const scopeKeys = Object.keys(scope);
      const scopeValues = Object.values(scope);
      const evalFn = new Function(...scopeKeys, `return (${clean});`);
      return evalFn(...scopeValues);
    } catch (e) {
      // Return raw string or number if simple
      if (!isNaN(clean)) return Number(clean);
      if (clean.startsWith('"') && clean.endsWith('"')) return clean.slice(1, -1);
      if (clean.startsWith("'") && clean.endsWith("'")) return clean.slice(1, -1);
      throw new Error(`تعذر تقييم التعبير: "${expr}" (${e.message})`);
    }
  }

  run(code, inputStr = '') {
    this.reset();
    this.inputs = inputStr
      .split(/[\n\s,]+/)
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const lines = this.preprocess(code);
    const startTime = Date.now();

    try {
      this.executeBlock(lines, 0, lines.length);
      const durationMs = Date.now() - startTime;
      return {
        success: true,
        output: this.output.join('\n'),
        variables: { ...this.variables },
        executionTimeMs: durationMs
      };
    } catch (err) {
      const durationMs = Date.now() - startTime;
      return {
        success: false,
        output: this.output.join('\n'),
        error: err.message,
        variables: { ...this.variables },
        executionTimeMs: durationMs
      };
    }
  }

  executeBlock(lines, startIndex, endIndex) {
    let i = startIndex;

    while (i < endIndex) {
      this.stepCount++;
      if (this.stepCount > this.maxSteps) {
        throw new Error('تم تجاوز الحد الأقصى للخطوات (حلقة تكرار لانهائية محتملة)!');
      }

      const { text, lineNumber } = lines[i];

      // 1. OUTPUT / PRINT / اطبع / اكتب
      const printMatch = text.match(/^(?:OUTPUT|PRINT|WRITE|DISPLAY|اطبع|اكتب)\s+(.*)$/i);
      if (printMatch) {
        const parts = this.splitPrintArgs(printMatch[1]);
        const vals = parts.map(arg => {
          arg = arg.trim();
          if ((arg.startsWith('"') && arg.endsWith('"')) || (arg.startsWith("'") && arg.endsWith("'"))) {
            return arg.slice(1, -1);
          }
          try {
            return this.evaluateExpr(arg);
          } catch (_) {
            return arg;
          }
        });
        this.output.push(vals.join(' '));
        i++;
        continue;
      }

      // 2. INPUT / READ / اقرأ / ادخل
      const inputMatch = text.match(/^(?:INPUT|READ|اقرأ|ادخل)\s+([a-zA-Z_\u0600-\u06FF][a-zA-Z0-9_\u0600-\u06FF]*)$/i);
      if (inputMatch) {
        const varName = inputMatch[1];
        if (this.inputIndex < this.inputs.length) {
          const valStr = this.inputs[this.inputIndex++];
          this.variables[varName] = isNaN(valStr) ? valStr : Number(valStr);
        } else {
          // If no pre-provided input, default to 0 or empty
          this.variables[varName] = 0;
          this.output.push(`[ملاحظة: لم يتم إدخال قيمة للمتغير ${varName}، تم التعيين تلقائياً إلى 0]`);
        }
        i++;
        continue;
      }

      // 3. DECLARE / متغير
      const declMatch = text.match(/^(?:DECLARE|متغير)\s+([a-zA-Z_\u0600-\u06FF][a-zA-Z0-9_\u0600-\u06FF]*)(?:\s*:\s*([a-zA-Z0-9_\[\]:]+))?(?:\s*(?:<-|=)\s*(.*))?$/i);
      if (declMatch) {
        const varName = declMatch[1];
        const initialVal = declMatch[3] ? this.evaluateExpr(declMatch[3]) : 0;
        this.variables[varName] = initialVal;
        i++;
        continue;
      }

      // 4. IF / THEN / إذا / فإن
      const ifMatch = text.match(/^(?:IF|إذا)\s+(.*?)(?:\s+(?:THEN|فإن))?$/i);
      if (ifMatch && !text.match(/^(?:ENDIF|نهاية_إذا)$/i)) {
        const conditionExpr = ifMatch[1];
        const ifBlocks = this.findIfBlocks(lines, i);
        const condResult = Boolean(this.evaluateExpr(conditionExpr));

        if (condResult) {
          this.executeBlock(lines, ifBlocks.thenStart, ifBlocks.thenEnd);
        } else if (ifBlocks.elseStart !== -1) {
          this.executeBlock(lines, ifBlocks.elseStart, ifBlocks.elseEnd);
        }
        i = ifBlocks.endIfIndex + 1;
        continue;
      }

      // 5. WHILE / طالما
      const whileMatch = text.match(/^(?:WHILE|طالما)\s+(.*?)(?:\s+(?:DO|كرر))?$/i);
      if (whileMatch && !text.match(/^(?:ENDWHILE|نهاية_التكرار)$/i)) {
        const conditionExpr = whileMatch[1];
        const loopEnd = this.findMatchingBlockEnd(lines, i, /^(?:WHILE|طالما)\b/i, /^(?:ENDWHILE|نهاية_التكرار|END\s*WHILE)\b/i);

        while (Boolean(this.evaluateExpr(conditionExpr))) {
          this.stepCount++;
          if (this.stepCount > this.maxSteps) {
            throw new Error(`حلقة تكرار لانهائية في سطر ${lineNumber}!`);
          }
          this.executeBlock(lines, i + 1, loopEnd);
        }
        i = loopEnd + 1;
        continue;
      }

      // 6. FOR / لكل
      // English: FOR i <- 1 TO 10 (STEP 1)
      // Arabic: لكل س من 1 إلى 10
      const forEnMatch = text.match(/^FOR\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*(?:<-|=)\s*(.*?)\s+TO\s+(.*?)(?:\s+STEP\s+(.*?))?$/i);
      const forArMatch = text.match(/^لكل\s+([a-zA-Z_\u0600-\u06FF][a-zA-Z0-9_\u0600-\u06FF]*)\s+من\s+(.*?)\s+إلى\s+(.*?)(?:\s+بخطوة\s+(.*?))?$/i);

      if (forEnMatch || forArMatch) {
        const match = forEnMatch || forArMatch;
        const varName = match[1];
        const startVal = Number(this.evaluateExpr(match[2]));
        const endVal = Number(this.evaluateExpr(match[3]));
        const step = match[4] ? Number(this.evaluateExpr(match[4])) : 1;

        const loopEnd = this.findMatchingBlockEnd(lines, i, /^(?:FOR|لكل)\b/i, /^(?:NEXT|ENDFOR|نهاية_التكرار|نهاية_لكل)\b/i);

        this.variables[varName] = startVal;
        const isIncreasing = step > 0;

        while (isIncreasing ? this.variables[varName] <= endVal : this.variables[varName] >= endVal) {
          this.stepCount++;
          if (this.stepCount > this.maxSteps) {
            throw new Error(`حلقة تكرار لانهائية في FOR في سطر ${lineNumber}!`);
          }
          this.executeBlock(lines, i + 1, loopEnd);
          this.variables[varName] += step;
        }

        i = loopEnd + 1;
        continue;
      }

      // 7. Assignment: var <- expr OR var = expr
      const assignMatch = text.match(/^([a-zA-Z_\u0600-\u06FF][a-zA-Z0-9_\u0600-\u06FF]*(?:\[.*?\])?)\s*(?:<-|=)\s*(.*)$/);
      if (assignMatch) {
        const target = assignMatch[1].trim();
        const expr = assignMatch[2].trim();
        const value = this.evaluateExpr(expr);

        // Check if array indexing like arr[0]
        const arrIdx = target.match(/^([a-zA-Z_\u0600-\u06FF][a-zA-Z0-9_\u0600-\u06FF]*)\[(.*)\]$/);
        if (arrIdx) {
          const arrName = arrIdx[1];
          const idxVal = this.evaluateExpr(arrIdx[2]);
          if (!this.variables[arrName]) this.variables[arrName] = {};
          this.variables[arrName][idxVal] = value;
        } else {
          this.variables[target] = value;
        }
        i++;
        continue;
      }

      // Skip block closers if encountered during sequential flow
      if (/^(?:ENDIF|نهاية_إذا|ENDWHILE|نهاية_التكرار|ENDFOR|NEXT|نهاية_لكل|ELSE|وإلا)$/i.test(text)) {
        i++;
        continue;
      }

      // Unknown statement: attempt eval
      try {
        this.evaluateExpr(text);
      } catch (_) {
        // Silently continue or warn
      }
      i++;
    }
  }

  splitPrintArgs(str) {
    const args = [];
    let current = '';
    let inQuotes = false;
    let quoteChar = '';

    for (let i = 0; i < str.length; i++) {
      const char = str[i];
      if ((char === '"' || char === "'") && (!inQuotes || quoteChar === char)) {
        inQuotes = !inQuotes;
        quoteChar = inQuotes ? char : '';
        current += char;
      } else if (char === ',' && !inQuotes) {
        args.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    if (current.trim().length > 0) {
      args.push(current.trim());
    }
    return args;
  }

  findIfBlocks(lines, startIfIndex) {
    let depth = 1;
    let elseIndex = -1;
    let endIfIndex = -1;

    for (let i = startIfIndex + 1; i < lines.length; i++) {
      const text = lines[i].text;
      if (/^(?:IF|إذا)\b/i.test(text)) {
        depth++;
      } else if (/^(?:ENDIF|نهاية_إذا|END\s*IF)\b/i.test(text)) {
        depth--;
        if (depth === 0) {
          endIfIndex = i;
          break;
        }
      } else if (/^(?:ELSE|وإلا)\b/i.test(text) && depth === 1) {
        elseIndex = i;
      }
    }

    if (endIfIndex === -1) {
      endIfIndex = lines.length; // End of file fallback
    }

    return {
      thenStart: startIfIndex + 1,
      thenEnd: elseIndex !== -1 ? elseIndex : endIfIndex,
      elseStart: elseIndex !== -1 ? elseIndex + 1 : -1,
      elseEnd: elseIndex !== -1 ? endIfIndex : -1,
      endIfIndex: endIfIndex
    };
  }

  findMatchingBlockEnd(lines, startIndex, openRegex, closeRegex) {
    let depth = 1;
    for (let i = startIndex + 1; i < lines.length; i++) {
      const text = lines[i].text;
      if (openRegex.test(text)) {
        depth++;
      } else if (closeRegex.test(text)) {
        depth--;
        if (depth === 0) {
          return i;
        }
      }
    }
    return lines.length;
  }
}

// Export for Node.js / browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PseudocodeInterpreter;
}
