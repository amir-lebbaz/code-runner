/**
 * Academic Pseudocode Engine (جامعة عمار ثليجي - الأغواط | ASD)
 * - Academic Formalism Linter & Auto-Fixer
 * - Two-Way Transpiler (Pseudocode <-> C++ <-> Java)
 * - Interactive Flowchart Generator (SVG)
 * - Step-by-Step Simulator & Visual Trace
 */

class AcademicPseudocodeEngine {
  constructor() {
    this.types = ['integer', 'real', 'boolean', 'char', 'string', 'String', 'element', 'AnyType', 'Node', 'Tree', 'Stack', 'Queue', 'List'];
  }

  // ==========================================
  // 1. LINTER & AUTO-FIXER (التحقق وتصحيح الأخطاء)
  // ==========================================
  lint(code) {
    const lines = code.split('\n');
    const issues = [];
    let inMain = false;
    let blockStack = []; // Track begin/end, if/endif, for/done, while/done, repeat/until

    lines.forEach((rawLine, idx) => {
      const lineNum = idx + 1;
      let line = rawLine.replace(/(\/\/|--|\/\*).*$/, '').trim();
      if (!line) return;

      // 1. Check Assignment vs Comparison
      // In academic formalism: '←' or ':=' is assignment. '=' is comparison.
      if (line.includes('==')) {
        issues.push({
          line: lineNum,
          type: 'warning',
          message: "في الصياغة الأكاديمية القياسية، يُستخدم '=' للمقارنة بدلاً من '==' (مثل: if x = 10 then)."
        });
      }

      // Check if assignment uses '=' instead of '←' outside 'if' / 'while' / 'Type' / 'record'
      if (!/^(if|while|until|Type|record|Data|Result|Algorithm)\b/i.test(line) && !line.includes('then') && !line.includes('do')) {
        const assignEq = line.match(/^([a-zA-Z_\u0600-\u06FF][a-zA-Z0-9_\u0600-\u06FF]*(?:\[.*?\]|\^|\.[\w]+)?)\s*=\s*([^=].*)$/);
        if (assignEq && !line.startsWith('Type') && !line.includes(':=')) {
          issues.push({
            line: lineNum,
            type: 'style',
            message: `يُفضل في السنتاكز الأكاديمي استخدام سهم الإسناد '←' بدلاً من '=' (مثال: ${assignEq[1]} ← ${assignEq[2]}).`
          });
        }
      }

      // 2. Check Array multi-dimensional access: A[i][j] vs A[i, j]
      if (/\[[^\]]+\]\s*\[[^\]]+\]/.test(line)) {
        issues.push({
          line: lineNum,
          type: 'error',
          message: "الوصول للمصفوفات متعددة الأبعاد في البسودوكود الأكاديمي يكون بفاصلة داخل قوسين مربعين واحدين A[i, j] وليس A[i][j]."
        });
      }

      // 3. Check Action return statement vs ActionName ← value
      if (/\breturn\b\s+[^;]+/i.test(line)) {
        issues.push({
          line: lineNum,
          type: 'warning',
          message: "في الدوال الأكاديمية (Action : Type) لا تُستخدم 'return'، بل يتم إسناد القيمة إلى اسم الدالة نفسها (مثال: Fact_Rec ← x * ...)."
        });
      }

      // 4. Block Matching
      if (/\bbegin\b/i.test(line)) blockStack.push({ type: 'begin', line: lineNum });
      if (/\bend\b/i.test(line) && !/\b(endif|end_while|endwhile|endfor)\b/i.test(line)) {
        if (blockStack.length === 0 || blockStack[blockStack.length - 1].type !== 'begin') {
          issues.push({ line: lineNum, type: 'error', message: "كلمة 'end' بدون 'begin' موازية لها." });
        } else {
          blockStack.pop();
        }
      }

      if (/\bif\b/i.test(line) && /\bthen\b/i.test(line)) {
        blockStack.push({ type: 'if', line: lineNum });
      }
      if (/\b(endif|end\s*if)\b/i.test(line)) {
        if (blockStack.length === 0 || blockStack[blockStack.length - 1].type !== 'if') {
          issues.push({ line: lineNum, type: 'error', message: "كلمة 'endif' بدون 'if ... then' موازية لها." });
        } else {
          blockStack.pop();
        }
      }

      if (/\bfor\b/i.test(line) && /\bdo\b/i.test(line)) {
        blockStack.push({ type: 'for', line: lineNum });
      }
      if (/\bwhile\b/i.test(line) && /\bdo\b/i.test(line)) {
        blockStack.push({ type: 'while', line: lineNum });
      }
      if (/\bdone\b/i.test(line) || /\b(end_while|endwhile|endfor)\b/i.test(line)) {
        const top = blockStack[blockStack.length - 1];
        if (!top || (top.type !== 'for' && top.type !== 'while')) {
          issues.push({ line: lineNum, type: 'error', message: "كلمة إغلاق حلقة (done / End_While) بدون حلقة مفتوحة." });
        } else {
          blockStack.pop();
        }
      }

      if (/\brepeat\b/i.test(line)) {
        blockStack.push({ type: 'repeat', line: lineNum });
      }
      if (/\buntil\b/i.test(line)) {
        if (blockStack.length === 0 || blockStack[blockStack.length - 1].type !== 'repeat') {
          issues.push({ line: lineNum, type: 'error', message: "كلمة 'until' بدون 'repeat' سابقة لها." });
        } else {
          blockStack.pop();
        }
      }

      // 5. Pointers syntax check: *p or p->field
      if (/\*[a-zA-Z_]\w*/.test(line) && !line.includes('//') && !/\d+\s*\*\s*\w+/.test(line)) {
        issues.push({
          line: lineNum,
          type: 'style',
          message: "في البسودوكود الأكاديمي، فك المرجع للمؤشر يُكتب ptr↑ أو P^ بدلاً من صياغة لغة C (*ptr)."
        });
      }
      if (/->/.test(line)) {
        issues.push({
          line: lineNum,
          type: 'error',
          message: "الوصول لحقول العقدة عبر مؤشر يُكتب P^.Val أو P^.succ بدلاً من P->Val."
        });
      }
    });

    // Unclosed blocks check
    while (blockStack.length > 0) {
      const unclosed = blockStack.pop();
      issues.push({
        line: unclosed.line,
        type: 'error',
        message: `كتلة '${unclosed.type}' لم يتم إغلاقها بشكل صحيح قبل نهاية الملف!`
      });
    }

    return issues;
  }

  autoFix(code) {
    let fixed = code;

    // 1. Replace multi-dimensional array access A[i][j] -> A[i, j]
    fixed = fixed.replace(/([a-zA-Z_\u0600-\u06FF][a-zA-Z0-9_\u0600-\u06FF]*)\[([^\]]+)\]\s*\[([^\]]+)\]/g, '$1[$2, $3]');
    fixed = fixed.replace(/([a-zA-Z_\u0600-\u06FF][a-zA-Z0-9_\u0600-\u06FF]*)\[([^\]]+)\]\s*\[([^\]]+)\]\s*\[([^\]]+)\]/g, '$1[$2, $3, $4]');

    // 2. Replace arrow notation -> with ←
    fixed = fixed.replace(/<-/g, '←');
    fixed = fixed.replace(/:=/g, '←');

    // 3. Replace pointer arrow P->field with P^.field
    fixed = fixed.replace(/([a-zA-Z0-9_]+)->([a-zA-Z0-9_]+)/g, '$1^.$2');

    // 4. Replace comparison == with = inside if/while conditions
    fixed = fixed.split('\n').map(line => {
      let l = line;
      if (/^\s*(if|while)\b/i.test(l)) {
        l = l.replace(/==/g, '=');
        l = l.replace(/!=/g, '≠');
        l = l.replace(/<>/g, '≠');
        l = l.replace(/<=/g, '≤');
        l = l.replace(/>=/g, '≥');
      }
      // Replace single = with ← if it's an assignment statement
      if (!/^\s*(if|while|Type|record|Data|Result|Algorithm|\/\/|\/\*)/i.test(l) && !l.includes('then') && !l.includes('do')) {
        l = l.replace(/^(\s*[a-zA-Z_\u0600-\u06FF][a-zA-Z0-9_\u0600-\u06FF]*(?:\[.*?\]|\^|\.[\w]+)?)\s*=\s*([^=].*)$/, '$1 ← $2');
      }
      return l;
    }).join('\n');

    // 5. Replace C return in functions with ActionName assignment if Action detected
    const actionMatch = code.match(/Action\s+([a-zA-Z0-9_]+)\s*\([^)]*\)\s*:\s*[a-zA-Z0-9_]+/i);
    if (actionMatch) {
      const actName = actionMatch[1];
      fixed = fixed.replace(/\breturn\s+([^;]+);?/gi, `${actName} ← $1 ;`);
    }

    return fixed;
  }

  // ==========================================
  // 2. TRANSPILER (المحوّل الثنائي للغات)
  // ==========================================
  toCpp(pseudo) {
    let cpp = `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n\nusing namespace std;\n\n`;
    const lines = pseudo.split('\n');
    let insideAction = false;
    let actionName = '';
    let actionReturnType = 'void';
    let indentLevel = 0;

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i].trim();
      let rawLine = lines[i];

      if (!line || line.startsWith('//') || line.startsWith('/*')) {
        cpp += rawLine + '\n';
        continue;
      }

      // Ignore header & Data/Result in C++
      if (/^Algorithm\s*:/i.test(line)) {
        cpp += `// ` + line + `\n`;
        continue;
      }
      if (/^(Data|Result)\s*:/i.test(line)) {
        cpp += `// ` + line + `\n`;
        continue;
      }

      // Action Header
      const actMatch = line.match(/^Action\s+([a-zA-Z0-9_]+)\s*\((.*?)\)(?:\s*:\s*([a-zA-Z0-9_]+))?/i);
      if (actMatch) {
        actionName = actMatch[1];
        const paramsRaw = actMatch[2] || '';
        const retTypeRaw = actMatch[3];
        actionReturnType = retTypeRaw ? this._mapTypeToCpp(retTypeRaw) : 'void';

        // Parse params
        const paramsCpp = this._parseParamsToCpp(paramsRaw);
        cpp += `${actionReturnType} ${actionName}(${paramsCpp}) {\n`;
        insideAction = true;
        continue;
      }

      // Main begin
      if (/^\/\*\s*main\s*Algorithm\s*\*\//i.test(line) || (!insideAction && /^begin\b/i.test(line))) {
        cpp += `\nint main() {\n`;
        continue;
      }

      if (/^begin\b/i.test(line)) {
        continue; // handled by func open {
      }

      if (/^end\b/i.test(line)) {
        if (insideAction) {
          cpp += `}\n\n`;
          insideAction = false;
        } else {
          cpp += `    return 0;\n}\n`;
        }
        continue;
      }

      // Variable Declarations: x, y : integer ;
      const varMatch = line.match(/^([a-zA-Z0-9_,\s]+)\s*:\s*(array\s*\[.*?\]\s*of\s*[a-zA-Z0-9_]+|[a-zA-Z0-9_↑^]+)\s*;?/i);
      if (varMatch && !line.startsWith('Action') && !line.startsWith('Data') && !line.startsWith('Result')) {
        const varNames = varMatch[1].split(',').map(s => s.trim());
        const typeStr = varMatch[2].trim();
        cpp += '    ' + this._declareVarToCpp(varNames, typeStr) + '\n';
        continue;
      }

      // IF / THEN
      const ifMatch = line.match(/^if\s+(.*?)\s+then$/i);
      if (ifMatch) {
        cpp += `    if (${this._exprToCpp(ifMatch[1])}) {\n`;
        continue;
      }
      if (/^else$/i.test(line)) {
        cpp += `    } else {\n`;
        continue;
      }
      if (/^(endif|end\s*if)$/i.test(line)) {
        cpp += `    }\n`;
        continue;
      }

      // FOR loop: for i ← 1 to N do
      const forMatch = line.match(/^for\s+([a-zA-Z0-9_]+)\s*(?:←|<-|=)\s*(.*?)\s+to\s+(.*?)(?:\s+step\s+(.*?))?\s+do$/i);
      if (forMatch) {
        const v = forMatch[1];
        const s = forMatch[2];
        const e = forMatch[3];
        const step = forMatch[4] || '1';
        cpp += `    for (int ${v} = ${this._exprToCpp(s)}; ${v} <= ${this._exprToCpp(e)}; ${v} += ${step}) {\n`;
        continue;
      }

      // WHILE loop
      const whileMatch = line.match(/^while\s+(.*?)\s+do$/i);
      if (whileMatch) {
        cpp += `    while (${this._exprToCpp(whileMatch[1])}) {\n`;
        continue;
      }

      // REPEAT / UNTIL
      if (/^repeat$/i.test(line)) {
        cpp += `    do {\n`;
        continue;
      }
      const untilMatch = line.match(/^until\s+(.*?);?$/i);
      if (untilMatch) {
        cpp += `    } while (!(${this._exprToCpp(untilMatch[1])}));\n`;
        continue;
      }

      if (/^done$/i.test(line) || /^end_while$/i.test(line)) {
        cpp += `    }\n`;
        continue;
      }

      // Input / Output
      const inMatch = line.match(/^(?:Input|read)\s*\((.*?)\)\s*;?/i);
      if (inMatch) {
        cpp += `    cin >> ${this._exprToCpp(inMatch[1])};\n`;
        continue;
      }

      const outMatch = line.match(/^(?:Output|Write)\s*\((.*?)\)\s*;?/i);
      if (outMatch) {
        const args = outMatch[1].split(',').map(s => this._exprToCpp(s.trim()));
        cpp += `    cout << ${args.join(' << " " << ')} << endl;\n`;
        continue;
      }

      // Dynamic Memory: New(p) / Delete(p)
      const newMatch = line.match(/^(?:New|new)\s*\((.*?)\)\s*;?/i);
      if (newMatch) {
        cpp += `    ${newMatch[1]} = new auto();\n`;
        continue;
      }
      const delMatch = line.match(/^(?:Delete|delete)\s*\((.*?)\)\s*;?/i);
      if (delMatch) {
        cpp += `    delete ${delMatch[1]};\n`;
        continue;
      }

      // Assignment to actionName (return)
      if (insideAction && actionName) {
        const retAssign = line.match(new RegExp(`^${actionName}\\s*(?:←|<-|=)\\s*(.*?)\\s*;?$`, 'i'));
        if (retAssign) {
          cpp += `    return ${this._exprToCpp(retAssign[1])};\n`;
          continue;
        }
      }

      // General assignment: var ← expr
      const assignMatch = line.match(/^([a-zA-Z0-9_\^.\[\],\s]+)\s*(?:←|<-|=)\s*(.*?)\s*;?$/);
      if (assignMatch) {
        cpp += `    ${this._exprToCpp(assignMatch[1].trim())} = ${this._exprToCpp(assignMatch[2].trim())};\n`;
        continue;
      }

      // Other statement
      cpp += `    ${this._exprToCpp(line)}\n`;
    }

    return cpp;
  }

  toJava(pseudo) {
    let java = `import java.util.*;\n\npublic class Solution {\n    static Scanner scanner = new Scanner(System.in);\n\n`;
    const lines = pseudo.split('\n');
    let insideAction = false;
    let actionName = '';
    let actionReturnType = 'void';

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i].trim();
      let rawLine = lines[i];

      if (!line || line.startsWith('//') || line.startsWith('/*')) continue;
      if (/^(Algorithm|Data|Result)\s*:/i.test(line)) continue;

      // Action Header
      const actMatch = line.match(/^Action\s+([a-zA-Z0-9_]+)\s*\((.*?)\)(?:\s*:\s*([a-zA-Z0-9_]+))?/i);
      if (actMatch) {
        actionName = actMatch[1];
        const paramsRaw = actMatch[2] || '';
        const retTypeRaw = actMatch[3];
        actionReturnType = retTypeRaw ? this._mapTypeToJava(retTypeRaw) : 'void';
        const paramsJava = this._parseParamsToJava(paramsRaw);
        java += `    public static ${actionReturnType} ${actionName}(${paramsJava}) {\n`;
        insideAction = true;
        continue;
      }

      // Main begin
      if (/^\/\*\s*main\s*Algorithm\s*\*\//i.test(line) || (!insideAction && /^begin\b/i.test(line))) {
        java += `    public static void main(String[] args) {\n`;
        continue;
      }

      if (/^begin\b/i.test(line)) continue;

      if (/^end\b/i.test(line)) {
        java += `    }\n\n`;
        insideAction = false;
        continue;
      }

      // Variable Declarations
      const varMatch = line.match(/^([a-zA-Z0-9_,\s]+)\s*:\s*(array\s*\[.*?\]\s*of\s*[a-zA-Z0-9_]+|[a-zA-Z0-9_↑^]+)\s*;?/i);
      if (varMatch && !line.startsWith('Action') && !line.startsWith('Data')) {
        const varNames = varMatch[1].split(',').map(s => s.trim());
        const typeStr = varMatch[2].trim();
        java += '        ' + this._declareVarToJava(varNames, typeStr) + '\n';
        continue;
      }

      // IF / THEN
      const ifMatch = line.match(/^if\s+(.*?)\s+then$/i);
      if (ifMatch) {
        java += `        if (${this._exprToCpp(ifMatch[1])}) {\n`;
        continue;
      }
      if (/^else$/i.test(line)) {
        java += `        } else {\n`;
        continue;
      }
      if (/^(endif|end\s*if)$/i.test(line)) {
        java += `        }\n`;
        continue;
      }

      // FOR loop
      const forMatch = line.match(/^for\s+([a-zA-Z0-9_]+)\s*(?:←|<-|=)\s*(.*?)\s+to\s+(.*?)(?:\s+step\s+(.*?))?\s+do$/i);
      if (forMatch) {
        const v = forMatch[1];
        const s = forMatch[2];
        const e = forMatch[3];
        const step = forMatch[4] || '1';
        java += `        for (int ${v} = ${this._exprToCpp(s)}; ${v} <= ${this._exprToCpp(e)}; ${v} += ${step}) {\n`;
        continue;
      }

      // WHILE loop
      const whileMatch = line.match(/^while\s+(.*?)\s+do$/i);
      if (whileMatch) {
        java += `        while (${this._exprToCpp(whileMatch[1])}) {\n`;
        continue;
      }

      if (/^done$/i.test(line) || /^end_while$/i.test(line)) {
        java += `        }\n`;
        continue;
      }

      // Input / Output
      const inMatch = line.match(/^(?:Input|read)\s*\((.*?)\)\s*;?/i);
      if (inMatch) {
        java += `        ${inMatch[1]} = scanner.nextInt();\n`;
        continue;
      }

      const outMatch = line.match(/^(?:Output|Write)\s*\((.*?)\)\s*;?/i);
      if (outMatch) {
        const args = outMatch[1].split(',').map(s => this._exprToCpp(s.trim()));
        java += `        System.out.println(${args.join(' + " " + ')});\n`;
        continue;
      }

      // Return handling
      if (insideAction && actionName) {
        const retAssign = line.match(new RegExp(`^${actionName}\\s*(?:←|<-|=)\\s*(.*?)\\s*;?$`, 'i'));
        if (retAssign) {
          java += `        return ${this._exprToCpp(retAssign[1])};\n`;
          continue;
        }
      }

      // General assignment
      const assignMatch = line.match(/^([a-zA-Z0-9_\^.\[\],\s]+)\s*(?:←|<-|=)\s*(.*?)\s*;?$/);
      if (assignMatch) {
        java += `        ${this._exprToCpp(assignMatch[1].trim())} = ${this._exprToCpp(assignMatch[2].trim())};\n`;
        continue;
      }

      java += `        ${this._exprToCpp(line)}\n`;
    }

    java += `}\n`;
    return java;
  }

  // Reverse: C++ -> Academic Pseudocode
  cppToPseudo(cpp) {
    let p = `Algorithm : ConvertedAlgorithm\nData : Inputs\nResult : Outputs\n/* Declaration of objects */\n`;
    const lines = cpp.split('\n');

    for (let l of lines) {
      let line = l.trim();
      if (!line || line.startsWith('#include') || line.startsWith('using namespace')) continue;

      if (/^int\s+main\s*\(/i.test(line)) {
        p += `/* main Algorithm */\nbegin\n`;
        continue;
      }
      if (line === '}') {
        p += `end\n`;
        continue;
      }

      // int a = 5;
      const declMatch = line.match(/^(int|double|float|bool|char|string)\s+([a-zA-Z0-9_,\s]+)(?:\s*=\s*(.*?))?;/);
      if (declMatch) {
        const typeP = this._mapCppTypeToPseudo(declMatch[1]);
        const names = declMatch[2];
        p += `${names} : ${typeP} ;\n`;
        if (declMatch[3]) {
          p += `${names.split(',')[0].trim()} ← ${declMatch[3]} ;\n`;
        }
        continue;
      }

      // cin >> x;
      const cinMatch = line.match(/cin\s*>>\s*(.*?);/);
      if (cinMatch) {
        p += `Input( ${cinMatch[1].replace(/>>/g, ', ')} ) ;\n`;
        continue;
      }

      // cout << x;
      const coutMatch = line.match(/cout\s*<<\s*(.*?);/);
      if (coutMatch) {
        let content = coutMatch[1].replace(/<<\s*endl/g, '').split('<<').map(s => s.trim()).filter(Boolean).join(', ');
        p += `Output( ${content} ) ;\n`;
        continue;
      }

      // for (int i = 0; i < N; i++)
      const forMatch = line.match(/for\s*\(\s*(?:int\s+)?(\w+)\s*=\s*([^;]+);\s*\1\s*<=\s*([^;]+);\s*\1\+\+\s*\)\s*\{?/);
      if (forMatch) {
        p += `for ${forMatch[1]} ← ${forMatch[2]} to ${forMatch[3]} do\n`;
        continue;
      }

      // while (cond)
      const whileMatch = line.match(/while\s*\((.*?)\)\s*\{?/);
      if (whileMatch) {
        p += `while ( ${whileMatch[1]} ) do\n`;
        continue;
      }

      // if (cond)
      const ifMatch = line.match(/if\s*\((.*?)\)\s*\{?/);
      if (ifMatch) {
        p += `if ${ifMatch[1]} then\n`;
        continue;
      }
      if (/^else\s*\{?$/.test(line)) {
        p += `else\n`;
        continue;
      }

      // Assignment x = y;
      const asMatch = line.match(/^(\w+(?:\[.*?\])?)\s*=\s*([^;]+);/);
      if (asMatch) {
        p += `${asMatch[1]} ← ${asMatch[2]} ;\n`;
        continue;
      }

      p += line + '\n';
    }

    return p;
  }

  _mapTypeToCpp(t) {
    t = t.toLowerCase();
    if (t === 'integer') return 'int';
    if (t === 'real') return 'double';
    if (t === 'boolean') return 'bool';
    if (t === 'char') return 'char';
    if (t === 'string') return 'string';
    if (t.includes('↑') || t.includes('^')) return 'void*';
    return t;
  }

  _mapTypeToJava(t) {
    t = t.toLowerCase();
    if (t === 'integer') return 'int';
    if (t === 'real') return 'double';
    if (t === 'boolean') return 'boolean';
    if (t === 'char') return 'char';
    if (t === 'string') return 'String';
    return t;
  }

  _mapCppTypeToPseudo(t) {
    if (t === 'int') return 'integer';
    if (t === 'double' || t === 'float') return 'real';
    if (t === 'bool') return 'boolean';
    if (t === 'char') return 'char';
    if (t === 'string') return 'String';
    return t;
  }

  _parseParamsToCpp(paramsStr) {
    if (!paramsStr.trim()) return '';
    return paramsStr.split(';').map(group => {
      const parts = group.split(':');
      if (parts.length < 2) return group;
      const names = parts[0].split(',').map(s => s.trim());
      const typeCpp = this._mapTypeToCpp(parts[1].trim());
      return names.map(n => `${typeCpp} &${n}`).join(', ');
    }).join(', ');
  }

  _parseParamsToJava(paramsStr) {
    if (!paramsStr.trim()) return '';
    return paramsStr.split(';').map(group => {
      const parts = group.split(':');
      if (parts.length < 2) return group;
      const names = parts[0].split(',').map(s => s.trim());
      const typeJava = this._mapTypeToJava(parts[1].trim());
      return names.map(n => `${typeJava} ${n}`).join(', ');
    }).join(', ');
  }

  _declareVarToCpp(names, typeStr) {
    const arrMatch = typeStr.match(/array\s*\[(.*?)\]\s*of\s*([a-zA-Z0-9_]+)/i);
    if (arrMatch) {
      const size = arrMatch[1];
      const elemType = this._mapTypeToCpp(arrMatch[2]);
      if (size.includes(',')) {
        const dims = size.split(',');
        return `${elemType} ${names[0]}[${dims[0]} + 1][${dims[1]} + 1];`;
      }
      return `${elemType} ${names[0]}[${size} + 1];`;
    }
    const cppType = this._mapTypeToCpp(typeStr);
    return `${cppType} ${names.join(', ')};`;
  }

  _declareVarToJava(names, typeStr) {
    const arrMatch = typeStr.match(/array\s*\[(.*?)\]\s*of\s*([a-zA-Z0-9_]+)/i);
    if (arrMatch) {
      const size = arrMatch[1];
      const elemType = this._mapTypeToJava(arrMatch[2]);
      return `${elemType}[] ${names[0]} = new ${elemType}[${size} + 1];`;
    }
    const jType = this._mapTypeToJava(typeStr);
    return `${jType} ${names.join(', ')};`;
  }

  _exprToCpp(expr) {
    let s = expr;
    s = s.replace(/←/g, '=');
    s = s.replace(/<-/g, '=');
    s = s.replace(/:=/g, '=');
    s = s.replace(/\bdiv\b/gi, '/');
    s = s.replace(/\bmod\b/gi, '%');
    s = s.replace(/\band\b/gi, '&&');
    s = s.replace(/\bor\b/gi, '||');
    s = s.replace(/\bnot\b/gi, '!');
    s = s.replace(/≠/g, '!=');
    s = s.replace(/≤/g, '<=');
    s = s.replace(/≥/g, '>=');
    s = s.replace(/\bNil\b/gi, 'nullptr');
    s = s.replace(/\bNIL\b/g, 'nullptr');
    s = s.replace(/\bnil\b/g, 'nullptr');
    // Replace pointer P^.val with P->val
    s = s.replace(/([a-zA-Z0-9_]+)\^\.([a-zA-Z0-9_]+)/g, '$1->$2');
    return s;
  }

  // ==========================================
  // 3. FLOWCHART GENERATOR (رسم المخطط الانسيابي)
  // ==========================================
  generateFlowchartSvg(code) {
    const lines = code.split('\n');
    const nodes = [];
    nodes.push({ type: 'start', text: 'البداية (Start)' });

    for (let l of lines) {
      let line = l.trim();
      if (!line || line.startsWith('//') || line.startsWith('/*')) continue;
      if (/^(Algorithm|Data|Result|Type|record|Var|begin|end)\b/i.test(line)) continue;

      if (/^(?:Input|read)\s*\(/i.test(line)) {
        nodes.push({ type: 'io', text: `إدخال: ${line}` });
      } else if (/^(?:Output|Write)\s*\(/i.test(line)) {
        nodes.push({ type: 'io', text: `إخراج: ${line}` });
      } else if (/^if\s+(.*?)\s+then/i.test(line)) {
        const m = line.match(/^if\s+(.*?)\s+then/i);
        nodes.push({ type: 'decision', text: `شرط: ${m[1]} ?` });
      } else if (/^while\s+(.*?)\s+do/i.test(line)) {
        const m = line.match(/^while\s+(.*?)\s+do/i);
        nodes.push({ type: 'decision', text: `تكرار طالما: ${m[1]}` });
      } else if (/^for\s+(.*?)\s+do/i.test(line)) {
        const m = line.match(/^for\s+(.*?)\s+do/i);
        nodes.push({ type: 'decision', text: `لكل: ${m[1]}` });
      } else if (/←|<-|:=|=/.test(line) && !line.includes('endif') && !line.includes('done')) {
        nodes.push({ type: 'process', text: line.replace(/;/g, '') });
      }
    }

    nodes.push({ type: 'end', text: 'النهاية (End)' });

    // Render SVG
    const width = 450;
    const nodeHeight = 50;
    const gap = 45;
    const totalHeight = nodes.length * (nodeHeight + gap) + 60;

    let svg = `<svg width="100%" height="${totalHeight}" viewBox="0 0 ${width} ${totalHeight}" xmlns="http://www.w3.org/2000/svg" style="background:#0d1117; font-family:'Fira Code', 'Cairo', sans-serif;">
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#38bdf8"/>
        </marker>
        <linearGradient id="grad-start" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#10b981"/>
          <stop offset="100%" stop-color="#047857"/>
        </linearGradient>
        <linearGradient id="grad-proc" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#3b82f6"/>
          <stop offset="100%" stop-color="#1d4ed8"/>
        </linearGradient>
        <linearGradient id="grad-dec" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f59e0b"/>
          <stop offset="100%" stop-color="#b45309"/>
        </linearGradient>
        <linearGradient id="grad-io" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#8b5cf6"/>
          <stop offset="100%" stop-color="#6d28d9"/>
        </linearGradient>
      </defs>`;

    let curY = 40;
    const cx = width / 2;

    nodes.forEach((n, idx) => {
      const nextY = curY + nodeHeight + gap;

      // Draw node shape
      if (n.type === 'start' || n.type === 'end') {
        svg += `<rect x="${cx - 85}" y="${curY}" width="170" height="${nodeHeight}" rx="25" fill="${n.type === 'start' ? 'url(#grad-start)' : '#ef4444'}" stroke="#ffffff" stroke-width="1.5"/>`;
      } else if (n.type === 'io') {
        // Parallelogram
        const pts = `${cx - 95},${curY + nodeHeight} ${cx - 75},${curY} ${cx + 95},${curY} ${cx + 75},${curY + nodeHeight}`;
        svg += `<polygon points="${pts}" fill="url(#grad-io)" stroke="#c4b5fd" stroke-width="1.5"/>`;
      } else if (n.type === 'decision') {
        // Diamond
        const pts = `${cx},${curY - 5} ${cx + 105},${curY + nodeHeight / 2} ${cx},${curY + nodeHeight + 5} ${cx - 105},${curY + nodeHeight / 2}`;
        svg += `<polygon points="${pts}" fill="url(#grad-dec)" stroke="#fde68a" stroke-width="1.5"/>`;
      } else {
        // Process rectangle
        svg += `<rect x="${cx - 95}" y="${curY}" width="190" height="${nodeHeight}" rx="8" fill="url(#grad-proc)" stroke="#93c5fd" stroke-width="1.5"/>`;
      }

      // Label text
      const cleanText = this._escapeSvg(n.text.length > 25 ? n.text.slice(0, 23) + '..' : n.text);
      svg += `<text x="${cx}" y="${curY + nodeHeight / 2 + 5}" fill="#ffffff" font-size="12" font-weight="600" text-anchor="middle">${cleanText}</text>`;

      // Connector line & arrow
      if (idx < nodes.length - 1) {
        const startY = (n.type === 'decision') ? curY + nodeHeight + 5 : curY + nodeHeight;
        svg += `<line x1="${cx}" y1="${startY}" x2="${cx}" y2="${nextY}" stroke="#38bdf8" stroke-width="2" marker-end="url(#arrow)"/>`;
      }

      curY = nextY;
    });

    svg += `</svg>`;
    return svg;
  }

  _escapeSvg(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ==========================================
  // 4. STEP-BY-STEP SIMULATOR (المحاكاة التفاعلية)
  // ==========================================
  createSimulation(code, inputStr = '') {
    const lines = code.split('\n');
    const steps = [];
    const memory = {};
    const outputLog = [];
    const inputs = inputStr.split(/[\s\n,]+/).filter(Boolean);
    let inIdx = 0;

    // Build timeline of execution
    for (let i = 0; i < lines.length; i++) {
      let raw = lines[i];
      let line = raw.replace(/(\/\/|--).*$/, '').trim();
      if (!line) continue;

      if (/^(Algorithm|Data|Result|Type|record|begin|end)\b/i.test(line)) continue;

      // Variable declaration
      const decl = line.match(/^([a-zA-Z0-9_,\s]+)\s*:\s*(.*?);?$/);
      if (decl && !decl[1].includes('(')) {
        decl[1].split(',').forEach(v => {
          memory[v.trim()] = 0;
        });
        steps.push({
          lineNum: i + 1,
          code: raw,
          action: 'تصريح عن متغير',
          memory: JSON.parse(JSON.stringify(memory)),
          output: [...outputLog]
        });
        continue;
      }

      // Assignment: v ← expr
      const assign = line.match(/^([a-zA-Z0-9_\.\[\],]+)\s*(?:←|<-|:=|=)\s*(.*?);?$/);
      if (assign) {
        const v = assign[1].trim();
        const expr = assign[2].trim();
        let val = 0;
        try {
          val = this._evalSafe(expr, memory);
        } catch (_) {
          val = expr;
        }
        memory[v] = val;
        steps.push({
          lineNum: i + 1,
          code: raw,
          action: `إسناد: ${v} = ${val}`,
          memory: JSON.parse(JSON.stringify(memory)),
          output: [...outputLog]
        });
        continue;
      }

      // Input
      const inM = line.match(/^(?:Input|read)\s*\((.*?)\)/i);
      if (inM) {
        const v = inM[1].trim();
        const val = inIdx < inputs.length ? (isNaN(inputs[inIdx]) ? inputs[inIdx] : Number(inputs[inIdx++])) : 0;
        memory[v] = val;
        steps.push({
          lineNum: i + 1,
          code: raw,
          action: `إدخال قيمة لـ ${v}: ${val}`,
          memory: JSON.parse(JSON.stringify(memory)),
          output: [...outputLog]
        });
        continue;
      }

      // Output
      const outM = line.match(/^(?:Output|Write)\s*\((.*?)\)/i);
      if (outM) {
        let printed = outM[1].split(',').map(s => {
          s = s.trim();
          if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) return s.slice(1, -1);
          return memory[s] !== undefined ? memory[s] : s;
        }).join(' ');
        outputLog.push(printed);
        steps.push({
          lineNum: i + 1,
          code: raw,
          action: `طباعة: ${printed}`,
          memory: JSON.parse(JSON.stringify(memory)),
          output: [...outputLog]
        });
        continue;
      }

      // Control statement snapshot
      steps.push({
        lineNum: i + 1,
        code: raw,
        action: 'فحص شرط / حلقة',
        memory: JSON.parse(JSON.stringify(memory)),
        output: [...outputLog]
      });
    }

    return steps;
  }

  _evalSafe(expr, scope) {
    let clean = expr.replace(/←/g, '=').replace(/\bdiv\b/gi, '/').replace(/\bmod\b/gi, '%');
    const keys = Object.keys(scope);
    const vals = Object.values(scope);
    const fn = new Function(...keys, `return (${clean});`);
    return fn(...vals);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = AcademicPseudocodeEngine;
}
