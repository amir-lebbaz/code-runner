const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn, execSync } = require('child_process');
const os = require('os');
const crypto = require('crypto');

const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const TEMP_BASE_DIR = path.join(os.tmpdir(), 'quick-runner-sandbox');

if (!fs.existsSync(TEMP_BASE_DIR)) {
  fs.mkdirSync(TEMP_BASE_DIR, { recursive: true });
}

// Check installed compilers
function getCompilersStatus() {
  const status = {
    java: false,
    javac: false,
    cpp: false,
    node: true
  };

  try {
    execSync('java -version', { stdio: 'ignore' });
    status.java = true;
  } catch (_) {}

  try {
    execSync('javac -version', { stdio: 'ignore' });
    status.javac = true;
  } catch (_) {}

  try {
    execSync('g++ --version', { stdio: 'ignore' });
    status.cpp = true;
  } catch (_) {}

  return status;
}

// Auto-wrap snippets if user omitted main/headers
function prepareCppCode(code) {
  let processed = code.trim();
  const hasMain = /\bint\s+main\s*\(/.test(processed) || /\bvoid\s+main\s*\(/.test(processed);
  const hasIO = processed.includes('<iostream>');

  if (!hasMain) {
    let headers = '';
    if (!hasIO) headers += '#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\n';
    processed = `${headers}int main() {\n${processed}\n    return 0;\n}`;
  } else if (!hasIO && !processed.includes('#include')) {
    processed = `#include <iostream>\nusing namespace std;\n\n${processed}`;
  }
  return processed;
}

function prepareJavaCode(code) {
  let processed = code.trim();
  const classMatch = processed.match(/(?:public\s+)?class\s+([A-Za-z0-9_$]+)/);
  let className = classMatch ? classMatch[1] : null;

  const hasMain = /\bpublic\s+static\s+void\s+main\s*\(/.test(processed) || /\bstatic\s+void\s+main\s*\(/.test(processed);

  if (!hasMain && !className) {
    className = 'Main';
    processed = `import java.util.*;\n\npublic class ${className} {\n    public static void main(String[] args) {\n        ${processed}\n    }\n}`;
  } else if (!className) {
    className = 'Main';
    processed = `import java.util.*;\n\npublic class ${className} {\n${processed}\n}`;
  } else {
    // If not imported java.util, prepend it safely
    if (!processed.includes('import java.util')) {
      processed = `import java.util.*;\n${processed}`;
    }
  }

  return { processedCode: processed, className };
}

// Safe sandbox execution helper
function runProcess({ command, args, cwd, input, timeoutMs = 8000 }) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    let stdout = '';
    let stderr = '';
    let timedOut = false;

    let child;
    try {
      child = spawn(command, args, {
        cwd,
        windowsHide: true,
        stdio: ['pipe', 'pipe', 'pipe']
      });
    } catch (err) {
      return resolve({
        success: false,
        stdout: '',
        stderr: `فشل تشغيل الأمر: ${err.message}`,
        durationMs: 0,
        timedOut: false
      });
    }

    const timer = setTimeout(() => {
      timedOut = true;
      try {
        if (process.platform === 'win32') {
          execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' });
        } else {
          child.kill('SIGKILL');
        }
      } catch (_) {}
    }, timeoutMs);

    if (input && child.stdin) {
      try {
        child.stdin.write(input);
        child.stdin.end();
      } catch (_) {}
    } else if (child.stdin) {
      child.stdin.end();
    }

    child.stdout.on('data', (data) => {
      stdout += data.toString('utf8');
      if (stdout.length > 500000) { // Limit output size to prevent freezing
        stdout += '\n[تم تقليص المخرجات لتجاوز الحد الأقصى]';
        child.kill();
      }
    });

    child.stderr.on('data', (data) => {
      stderr += data.toString('utf8');
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      const durationMs = Date.now() - startTime;
      resolve({
        success: code === 0 && !timedOut,
        exitCode: code,
        stdout,
        stderr: timedOut ? `${stderr}\n⚠️ تم إيقاف البرنامج: تجاوز الحد الزمني المسموح (${timeoutMs / 1000} ثوانٍ). تأكد من عدم وجود حلقة تكرار لانهائية (Infinite Loop).` : stderr,
        durationMs,
        timedOut
      });
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({
        success: false,
        stdout,
        stderr: `خطأ في العملية: ${err.message}`,
        durationMs: Date.now() - startTime,
        timedOut: false
      });
    });
  });
}

// Execution Handlers
async function executeCpp(code, input) {
  const runId = crypto.randomBytes(6).toString('hex');
  const runDir = path.join(TEMP_BASE_DIR, `cpp_${runId}`);
  fs.mkdirSync(runDir, { recursive: true });

  const finalCode = prepareCppCode(code);
  const srcFile = path.join(runDir, 'solution.cpp');
  const exeFile = path.join(runDir, 'solution.exe');

  fs.writeFileSync(srcFile, finalCode, 'utf8');

  try {
    const compileStart = Date.now();
    const compileResult = await runProcess({
      command: 'g++',
      args: ['-O2', '-std=c++17', 'solution.cpp', '-o', 'solution.exe'],
      cwd: runDir,
      timeoutMs: 12000
    });
    const compileDuration = Date.now() - compileStart;

    if (!compileResult.success) {
      return {
        success: false,
        stage: 'compilation',
        stdout: compileResult.stdout,
        stderr: compileResult.stderr || 'فشل تجميع الكود (Compilation Error)',
        compileTimeMs: compileDuration,
        executionTimeMs: 0
      };
    }

    const execResult = await runProcess({
      command: exeFile,
      args: [],
      cwd: runDir,
      input,
      timeoutMs: 8000
    });

    return {
      success: execResult.success,
      stage: 'execution',
      stdout: execResult.stdout,
      stderr: execResult.stderr,
      compileTimeMs: compileDuration,
      executionTimeMs: execResult.durationMs,
      timedOut: execResult.timedOut
    };
  } finally {
    // Cleanup files asynchronously
    setTimeout(() => {
      try {
        fs.rmSync(runDir, { recursive: true, force: true });
      } catch (_) {}
    }, 2000);
  }
}

async function executeJava(code, input) {
  const runId = crypto.randomBytes(6).toString('hex');
  const runDir = path.join(TEMP_BASE_DIR, `java_${runId}`);
  fs.mkdirSync(runDir, { recursive: true });

  const { processedCode, className } = prepareJavaCode(code);
  const srcFile = path.join(runDir, `${className}.java`);

  fs.writeFileSync(srcFile, processedCode, 'utf8');

  try {
    const startTime = Date.now();
    // Java 25 / modern Java can run single file source directly: java Main.java
    const runResult = await runProcess({
      command: 'java',
      args: [`${className}.java`],
      cwd: runDir,
      input,
      timeoutMs: 10000
    });

    const duration = Date.now() - startTime;

    return {
      success: runResult.success,
      stage: runResult.success ? 'execution' : 'compilation_or_execution',
      stdout: runResult.stdout,
      stderr: runResult.stderr,
      compileTimeMs: 0,
      executionTimeMs: duration,
      timedOut: runResult.timedOut
    };
  } finally {
    setTimeout(() => {
      try {
        fs.rmSync(runDir, { recursive: true, force: true });
      } catch (_) {}
    }, 2000);
  }
}

// HTTP Server
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // API endpoints
  if (url.pathname === '/api/status' && req.method === 'GET') {
    const status = getCompilersStatus();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(status));
    return;
  }

  if (url.pathname === '/api/run' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const { language, code, input } = JSON.parse(body || '{}');

        if (!code || !code.trim()) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'الكود البرمجي فارغ!' }));
          return;
        }

        let result;
        if (language === 'cpp' || language === 'c++') {
          result = await executeCpp(code, input || '');
        } else if (language === 'java') {
          result = await executeJava(code, input || '');
        } else {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: `لغة غير مدعومة في الخادم: ${language}` }));
          return;
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // Static files server
  let filePath = path.join(PUBLIC_DIR, url.pathname === '/' ? 'index.html' : url.pathname);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'text/plain';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404: الصفحة غير موجودة');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('500: خطأ في الخادم الداخلي');
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    }
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`[تنبيه] المنفذ ${PORT} مستخدم بالفعل. المشغّل يعمل بالفعل على http://localhost:${PORT}`);
    process.exit(0);
  } else {
    console.error('Server error:', err);
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`=======================================================`);
  console.log(`🚀 مشغل الأكواد السريع (CodeRunner) يعمل الآن!`);
  console.log(`🌐 الرابط: http://localhost:${PORT}`);
  console.log(`⚡ اللغات المدعومة: Java ☕ | C++ ⚡ | بسودوكود 📐`);
  console.log(`=======================================================`);
});
