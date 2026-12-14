// CodeRunner Express - Academic Pro Client Application Logic
// Integrating Algerian Laghouat Academic Formalism (ASD)

const academicEngine = new AcademicPseudocodeEngine();
const pseudoInterpreter = new PseudocodeInterpreter();

const ACADEMIC_TEMPLATES = {
  pseudo_academic: {
    filename: 'algorithm.pseudo',
    icon: '📐',
    defaultCode: `Algorithm : Success-with-array
Data : Mark an array of 10 Integers
Result : NB-success : a Integer that represents the number of succeeded students
/* Declaration of Objects */
Mark : array [10] of real ;
success, i : integer ;
begin
    success ← 0 ;
    for i ← 1 to 10 do
        Input( Mark[i] ) ;
        if Mark[i] ≥ 10 then
            success ← success + 1 ;
        endif
    done
    Output("The number of succeeded Student is", success) ;
end`,
    examples: [
      {
        name: '1. عدد الطلبة الناجحين بمصفوفة (Success-with-array - ص 3)',
        code: `Algorithm : Success-with-array
Data : Mark an array of 10 Integers
Result : NB-success : a Integer that represents the number of succeeded students
/* Declaration of Objects */
Mark : array [10] of real ;
success, i : integer ;
begin
    success ← 0 ;
    for i ← 1 to 10 do
        Input( Mark[i] ) ;
        if Mark[i] ≥ 10 then
            success ← success + 1 ;
        endif
    done
    Output("The number of succeeded Student is", success) ;
end`,
        defaultInput: '12\n8\n15\n10\n14\n7\n16\n11\n9\n13'
      },
      {
        name: '2. خوارزمية الترتيب الفقاعي (Bubble-Sort - ص 3-4)',
        code: `Algorithm : Bubble-Sort
Data : A : an array of N Integers
Result : A : the array A within sorted elements
/* Declaration of objects */
A : array [100] of integer ;
N, i : integer ;
Change : Boolean ;
begin
    N ← 5 ;
    A[1] ← 64 ; A[2] ← 25 ; A[3] ← 12 ; A[4] ← 22 ; A[5] ← 11 ;
    repeat
        i ← 1 ;
        Change ← false ;
        while ( i ≤ (N-1) ) do
            if A[i+1] < A[i] then
                temp ← A[i] ;
                A[i] ← A[i+1] ;
                A[i+1] ← temp ;
                Change ← true ;
            endif
            i ← i + 1 ;
        done
    until Change = false ;
    Output("Array sorted successfully!") ;
end`
      },
      {
        name: '3. دالة البحث الخطي (Sequential Search - ص 7)',
        code: `Action Search ( T : array [100] of integer, e : integer, N : integer ) : integer ;
i : integer ;
Found : boolean ;
begin
    Search ← -1 ;
    Found ← false ;
    i ← 1 ;
    while (i ≤ N) and ( not Found ) do
        if (T[i] = e) then
            Search ← i ;
            Found ← true ;
        endif
        i ← i + 1 ;
    done
end
/* main Algorithm */
begin
    T : array [10] of integer ;
    T[1] ← 10 ; T[2] ← 25 ; T[3] ← 40 ; T[4] ← 55 ;
    res ← Search(T, 40, 4) ;
    Output("Position of 40 is:", res) ;
end`
      },
      {
        name: '4. دالة البحث الثنائي (Dichotomy-Search - ص 7-8)',
        code: `Action Dichotomy_Search ( T : array [100] of integer, e : integer, N : integer ) : integer ;
i, mid, upper, lower : integer ;
Found : boolean ;
begin
    Dichotomy_Search ← -1 ;
    Found ← false ;
    lower ← 1 ;
    upper ← N ;
    while (lower ≤ upper) and ( not Found ) do
        mid ← (upper + lower) div 2 ;
        if (T[mid] = e) then
            Dichotomy_Search ← mid ;
            Found ← true ;
        else
            if (T[mid] < e) then
                lower ← mid + 1 ;
            else
                upper ← mid - 1 ;
            endif
        endif
    done
end
/* main Algorithm */
begin
    Arr : array [10] of integer ;
    Arr[1] ← 11 ; Arr[2] ← 22 ; Arr[3] ← 33 ; Arr[4] ← 44 ; Arr[5] ← 55 ;
    pos ← Dichotomy_Search(Arr, 33, 5) ;
    Output("Found at index:", pos) ;
end`
      },
      {
        name: '5. دالة العاملي العودية والتكرارية (Factorial - ص 14)',
        code: `Action Fact_Rec ( x : integer ) : integer ;
begin
    if x = 0 then
        Fact_Rec ← 1 ;
    else
        Fact_Rec ← x * Fact_Rec(x - 1) ;
    endif
end
/* main Algorithm */
begin
    n ← 5 ;
    ans ← Fact_Rec(n) ;
    Output("Factorial of 5 is:", ans) ;
end`
      },
      {
        name: '6. القاسم المشترك الأكبر (GCD / PGCD - ص 14)',
        code: `Action GCD ( a, b : integer ) : integer ;
begin
    if a = b then
        GCD ← a ;
    else
        if a > b then
            GCD ← GCD(a - b, b) ;
        else
            GCD ← GCD(a, b - a) ;
        endif
    endif
end
/* main Algorithm */
begin
    val ← GCD(48, 18) ;
    Output("GCD(48, 18) =", val) ;
end`
      },
      {
        name: '7. مسألة أبراج هانوي (Towers of Hanoi - ص 14)',
        code: `Action Hanoi ( N : integer, A, B, C : String ) ;
begin
    if (N = 1) then
        Output("Move disk from", A, "to", C) ;
    else
        Hanoi(N - 1, A, C, B) ;
        Output("Move disk from", A, "to", C) ;
        Hanoi(N - 1, B, A, C) ;
    endif
end
/* main Algorithm */
begin
    Output("=== Solving Hanoi for 3 disks ===") ;
    Hanoi(3, "Peg_A", "Peg_B", "Peg_C") ;
end`
      }
    ]
  },

  cpp: {
    filename: 'main.cpp',
    icon: '⚡',
    defaultCode: `#include <iostream>
using namespace std;

int main() {
    cout << "مرحباً بك في مشغّل C++ السريع! ⚡" << endl;
    int sum = 0;
    for (int i = 1; i <= 5; i++) {
        sum += i;
        cout << "Step " << i << " -> Sum: " << sum << endl;
    }
    return 0;
}`,
    examples: [
      {
        name: 'ترتيب مصفوفة (Bubble Sort)',
        code: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> A = {64, 25, 12, 22, 11};
    int n = A.size();
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (A[j] > A[j + 1]) swap(A[j], A[j + 1]);
        }
    }
    for (int x : A) cout << x << " ";
    cout << endl;
    return 0;
}`
      }
    ]
  },

  java: {
    filename: 'Main.java',
    icon: '☕',
    defaultCode: `public class Main {
    public static void main(String[] args) {
        System.out.println("مرحباً بك في مشغّل Java السريع! ☕");
        int sum = 0;
        for (int i = 1; i <= 5; i++) {
            sum += i;
            System.out.println("Step " + i + " -> Sum: " + sum);
        }
    }
}`,
    examples: [
      {
        name: 'متتالية فيبوناتشي',
        code: `public class Main {
    public static void main(String[] args) {
        int n = 10, t1 = 0, t2 = 1;
        for (int i = 1; i <= n; ++i) {
            System.out.print(t1 + " ");
            int sum = t1 + t2;
            t1 = t2;
            t2 = sum;
        }
        System.out.println();
    }
}`
      }
    ]
  },

  pseudo_ar: {
    filename: 'خوارزمية.شبه_رمز',
    icon: '📝',
    defaultCode: `متغير المجموع = 0
متغير العداد = 1

اطبع "=== بداية الخوارزمية ==="

طالما العداد <= 5 كرر
    المجموع <- المجموع + العداد
    اطبع "الخطوة:", العداد, "المجموع الحالي:", المجموع
    العداد <- العداد + 1
نهاية_التكرار

اطبع "النتيجة النهائية للمجموع:", المجموع`,
    examples: [
      {
        name: 'حساب المجموع والحلقات',
        code: `متغير حاصل_الضرب = 1
لكل رقم من 1 إلى 5
    حاصل_الضرب <- حاصل_الضرب * رقم
    اطبع "الرقم:", رقم, "الضرب التراكمي:", حاصل_الضرب
نهاية_لكل`
      }
    ]
  }
};

// Application State
let currentLang = 'pseudo_academic';
let simSteps = [];
let simCurrentIdx = -1;
let simInterval = null;

// DOM Elements
const codeEditor = document.getElementById('codeEditor');
const lineNumbers = document.getElementById('lineNumbers');
const runBtn = document.getElementById('runBtn');
const simStartBtn = document.getElementById('simStartBtn');
const flowchartBtn = document.getElementById('flowchartBtn');
const lintBtn = document.getElementById('lintBtn');
const autoFixBtn = document.getElementById('autoFixBtn');
const convertBtn = document.getElementById('convertBtn');
const templateSelect = document.getElementById('templateSelect');
const lineColCounter = document.getElementById('lineColCounter');
const terminalOutput = document.getElementById('terminalOutput');
const terminalStats = document.getElementById('terminalStats');
const statTime = document.getElementById('statTime');
const statStatus = document.getElementById('statStatus');
const statCompile = document.getElementById('statCompile');
const execBadge = document.getElementById('execBadge');
const stdinInput = document.getElementById('stdinInput');
const inputBadge = document.getElementById('inputBadge');
const fileName = document.getElementById('fileName');
const fileIcon = document.getElementById('fileIcon');
const themeToggle = document.getElementById('themeToggle');
const copyCodeBtn = document.getElementById('copyCodeBtn');
const downloadBtn = document.getElementById('downloadBtn');
const clearEditorBtn = document.getElementById('clearEditorBtn');
const resetDefaultBtn = document.getElementById('resetDefaultBtn');
const clearOutputBtn = document.getElementById('clearOutputBtn');
const copyOutputBtn = document.getElementById('copyOutputBtn');

// New Academic UI elements
const simPrevBtn = document.getElementById('simPrevBtn');
const simNextBtn = document.getElementById('simNextBtn');
const simPlayBtn = document.getElementById('simPlayBtn');
const simResetBtn = document.getElementById('simResetBtn');
const simStepLabel = document.getElementById('simStepLabel');
const simActionTitle = document.getElementById('simActionTitle');
const simLineCode = document.getElementById('simLineCode');
const simMemoryTable = document.getElementById('simMemoryTable');
const simOutputLog = document.getElementById('simOutputLog');
const flowchartContainer = document.getElementById('flowchartContainer');
const refreshFlowBtn = document.getElementById('refreshFlowBtn');
const downloadSvgBtn = document.getElementById('downloadSvgBtn');
const lintResultsList = document.getElementById('lintResultsList');
const lintCountBadge = document.getElementById('lintCountBadge');
const lintAutoFixInnerBtn = document.getElementById('lintAutoFixInnerBtn');
const convToCppBtn = document.getElementById('convToCppBtn');
const convToJavaBtn = document.getElementById('convToJavaBtn');
const convCppToPseudoBtn = document.getElementById('convCppToPseudoBtn');
const convertedCodeArea = document.getElementById('convertedCodeArea');
const loadConvertedBtn = document.getElementById('loadConvertedBtn');

function init() {
  setupLanguage(currentLang);
  setupEventListeners();
  checkServerStatus();
  loadSavedTheme();
}

function setupLanguage(langKey) {
  currentLang = langKey;
  const config = ACADEMIC_TEMPLATES[langKey];

  document.querySelectorAll('.lang-pill').forEach(pill => {
    pill.classList.toggle('active', pill.dataset.lang === langKey);
  });

  fileName.textContent = config.filename;
  fileIcon.textContent = config.icon;

  const savedCode = localStorage.getItem(`code_${langKey}`);
  codeEditor.value = savedCode !== null ? savedCode : config.defaultCode;
  updateLineNumbers();

  // Populate templates
  templateSelect.innerHTML = '<option value="">💡 اختر خوارزمية...</option>';
  config.examples.forEach((ex, idx) => {
    const opt = document.createElement('option');
    opt.value = idx;
    opt.textContent = ex.name;
    templateSelect.appendChild(opt);
  });

  // Run initial lint if pseudocode
  if (langKey.startsWith('pseudo')) {
    runLint();
  }
}

function updateLineNumbers() {
  const lines = codeEditor.value.split('\n').length;
  const lineArr = [];
  for (let i = 1; i <= Math.max(lines, 1); i++) {
    lineArr.push(i);
  }
  lineNumbers.textContent = lineArr.join('\n');
  updateLineCol();
}

function updateLineCol() {
  const pos = codeEditor.selectionStart;
  const lines = codeEditor.value.substring(0, pos).split('\n');
  const line = lines.length;
  const col = lines[lines.length - 1].length + 1;
  lineColCounter.textContent = `سطر ${line}, عمود ${col}`;
}

async function checkServerStatus() {
  const statusEl = document.getElementById('systemStatus');
  try {
    const res = await fetch('/api/status');
    const data = await res.json();
    if (data.cpp || data.java) {
      statusEl.innerHTML = `<span class="status-dot green"></span><span class="status-text">C++ و Java جاهزان</span>`;
    }
  } catch (_) {
    statusEl.innerHTML = `<span class="status-dot green"></span><span class="status-text">المشغل جاهز (محلي)</span>`;
  }
}

// ==========================================
// RUN CODE
// ==========================================
async function runCode() {
  const code = codeEditor.value.trim();
  const input = stdinInput.value;

  if (!code) return;
  localStorage.setItem(`code_${currentLang}`, codeEditor.value);

  runBtn.disabled = true;
  runBtn.innerHTML = `<span class="btn-icon">⏳</span><span class="btn-text">جاري التشغيل...</span>`;
  execBadge.textContent = 'قيد التشغيل';
  execBadge.className = 'status-indicator-badge running';
  terminalOutput.innerHTML = '';
  terminalStats.style.display = 'none';

  switchTab('terminal');

  // Academic Pseudocode execution
  if (currentLang.startsWith('pseudo')) {
    setTimeout(() => {
      // First auto-clean academic assignment arrows for execution
      let execCode = code.replace(/←/g, '<-').replace(/≠/g, '<>').replace(/≤/g, '<=').replace(/≥/g, '>=');
      const result = pseudoInterpreter.run(execCode, input);

      runBtn.disabled = false;
      runBtn.innerHTML = `<span class="btn-icon">▶</span><span class="btn-text">تشغيل فوري</span><kbd class="shortcut">Ctrl + ↵</kbd>`;

      if (result.success) {
        execBadge.textContent = 'ناجح';
        execBadge.className = 'status-indicator-badge success';
        terminalStats.style.display = 'flex';
        statTime.textContent = `⏱️ ${result.executionTimeMs}ms`;
        statStatus.textContent = '✓ اكتمل بنجاح';
        statStatus.style.color = '#34d399';
        statCompile.style.display = 'none';

        terminalOutput.textContent = result.output || '[اكتمل البرنامج بدون مخرجات]';
        renderVariablesTable(result.variables);
      } else {
        execBadge.textContent = 'خطأ';
        execBadge.className = 'status-indicator-badge error';
        terminalStats.style.display = 'flex';
        statTime.textContent = `⏱️ ${result.executionTimeMs}ms`;
        statStatus.textContent = '✗ حدث خطأ';
        statStatus.style.color = '#f85149';
        terminalOutput.innerHTML = `${result.output ? result.output + '\n\n' : ''}<span class="term-error">⚠️ ${escapeHtml(result.error)}</span>`;
      }
    }, 10);
    return;
  }

  // C++ / Java execution via Backend API
  const apiLang = currentLang === 'cpp' ? 'cpp' : 'java';
  try {
    const response = await fetch('/api/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: apiLang, code, input })
    });
    const data = await response.json();
    runBtn.disabled = false;
    runBtn.innerHTML = `<span class="btn-icon">▶</span><span class="btn-text">تشغيل فوري</span><kbd class="shortcut">Ctrl + ↵</kbd>`;

    if (!response.ok || data.error) {
      execBadge.textContent = 'فشل';
      execBadge.className = 'status-indicator-badge error';
      terminalOutput.innerHTML = `<span class="term-error">❌ خطأ: ${escapeHtml(data.error || 'حدث خطأ غير معروف')}</span>`;
      return;
    }

    terminalStats.style.display = 'flex';
    statTime.textContent = `⏱️ ${data.executionTimeMs}ms`;
    if (data.compileTimeMs > 0) {
      statCompile.style.display = 'inline-block';
      statCompile.textContent = `🔨 تجميع: ${data.compileTimeMs}ms`;
    }

    if (data.success) {
      execBadge.textContent = 'ناجح';
      execBadge.className = 'status-indicator-badge success';
      terminalOutput.textContent = data.stdout || '[اكتمل البرنامج بدون مخرجات]';
    } else {
      execBadge.textContent = 'خطأ';
      execBadge.className = 'status-indicator-badge error';
      terminalOutput.innerHTML = `<span class="term-error">${escapeHtml(data.stderr || data.stdout)}</span>`;
    }
  } catch (err) {
    runBtn.disabled = false;
    runBtn.innerHTML = `<span class="btn-icon">▶</span><span class="btn-text">تشغيل فوري</span><kbd class="shortcut">Ctrl + ↵</kbd>`;
    execBadge.textContent = 'خطأ اتصال';
    execBadge.className = 'status-indicator-badge error';
    terminalOutput.innerHTML = `<span class="term-error">تعذر الاتصال بالخادم (${err.message})</span>`;
  }
}

// ==========================================
// 1. LINTER & AUTO-FIX
// ==========================================
function runLint() {
  const code = codeEditor.value;
  const issues = academicEngine.lint(code);

  lintCountBadge.textContent = issues.length;
  lintCountBadge.className = issues.length > 0 ? 'badge-mini warning' : 'badge-mini';

  if (issues.length === 0) {
    lintResultsList.innerHTML = `<div style="text-align:center; padding:30px; color:#34d399;">
      <h3>✓ الكود سليم 100%!</h3>
      <p style="color:#8b949e; margin-top:6px;">الكود يتوافق تماماً مع قواعد البسودوكود والسنتاكز الأكاديمي (جامعة الأغواط ASD).</p>
    </div>`;
    return;
  }

  let html = '';
  issues.forEach(iss => {
    const badgeText = iss.type === 'error' ? 'خطأ' : (iss.type === 'warning' ? 'تنبيه أكاديمي' : 'أسلوب');
    html += `<div class="lint-item ${iss.type}">
      <span class="lint-badge ${iss.type}">سطر ${iss.line}: ${badgeText}</span>
      <span class="lint-msg">${escapeHtml(iss.message)}</span>
    </div>`;
  });

  lintResultsList.innerHTML = html;
}

function applyAutoFix() {
  const code = codeEditor.value;
  const fixed = academicEngine.autoFix(code);
  codeEditor.value = fixed;
  updateLineNumbers();
  runLint();
  showTempBtnText(autoFixBtn, '✓ تم التصحيح!');
}

// ==========================================
// 2. FLOWCHART
// ==========================================
function renderFlowchart() {
  const code = codeEditor.value;
  const svg = academicEngine.generateFlowchartSvg(code);
  flowchartContainer.innerHTML = svg;
}

// ==========================================
// 3. STEP-BY-STEP SIMULATION
// ==========================================
function startSimulation() {
  const code = codeEditor.value;
  const input = stdinInput.value;
  simSteps = academicEngine.createSimulation(code, input);

  if (simSteps.length === 0) {
    alert('لا توجد خطوات قابلة للمحاكاة في الكود!');
    return;
  }

  simCurrentIdx = 0;
  switchTab('simulation');
  renderSimStep();
}

function renderSimStep() {
  if (simCurrentIdx < 0 || simCurrentIdx >= simSteps.length) return;
  const step = simSteps[simCurrentIdx];

  simStepLabel.textContent = `الخطوة ${simCurrentIdx + 1} من ${simSteps.length}`;
  simActionTitle.textContent = `⚡ السطر ${step.lineNum}: ${step.action}`;
  simLineCode.textContent = step.code;

  // Render Memory table
  const keys = Object.keys(step.memory);
  if (keys.length === 0) {
    simMemoryTable.innerHTML = '<span class="empty-state">لا توجد متغيرات محجوزة</span>';
  } else {
    let html = `<table class="var-table"><thead><tr><th>المتغير</th><th>القيمة في الذاكرة</th></tr></thead><tbody>`;
    keys.forEach(k => {
      html += `<tr><td><strong>${escapeHtml(k)}</strong></td><td class="var-val">${escapeHtml(String(step.memory[k]))}</td></tr>`;
    });
    html += `</tbody></table>`;
    simMemoryTable.innerHTML = html;
  }

  // Render Output
  simOutputLog.textContent = step.output.length > 0 ? step.output.join('\n') : '[لا توجد مخرجات بعد]';
}

function simNext() {
  if (simCurrentIdx < simSteps.length - 1) {
    simCurrentIdx++;
    renderSimStep();
  } else {
    if (simInterval) clearInterval(simInterval);
    simPlayBtn.textContent = '▶ تشغيل آلي';
  }
}

function simPrev() {
  if (simCurrentIdx > 0) {
    simCurrentIdx--;
    renderSimStep();
  }
}

function toggleSimPlay() {
  if (simInterval) {
    clearInterval(simInterval);
    simInterval = null;
    simPlayBtn.textContent = '▶ تشغيل آلي';
  } else {
    simPlayBtn.textContent = '⏸️ إيقاف مؤقت';
    simInterval = setInterval(() => {
      if (simCurrentIdx >= simSteps.length - 1) {
        clearInterval(simInterval);
        simInterval = null;
        simPlayBtn.textContent = '▶ تشغيل آلي';
      } else {
        simNext();
      }
    }, 800);
  }
}

// ==========================================
// 4. TRANSPILER (CONVERTER)
// ==========================================
function updateConvertedCode(target) {
  const code = codeEditor.value;
  let res = '';

  document.querySelectorAll('.convert-toolbar .btn').forEach(b => b.classList.remove('active-conv'));

  if (target === 'cpp') {
    res = academicEngine.toCpp(code);
    convToCppBtn.classList.add('active-conv');
  } else if (target === 'java') {
    res = academicEngine.toJava(code);
    convToJavaBtn.classList.add('active-conv');
  } else if (target === 'cpp_to_pseudo') {
    res = academicEngine.cppToPseudo(code);
    convCppToPseudoBtn.classList.add('active-conv');
  }

  convertedCodeArea.value = res;
}

// ==========================================
// TAB SWITCHER HELPER
// ==========================================
function switchTab(tabId) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-pane').forEach(p => p.style.display = 'none');

  const btn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
  const pane = document.getElementById(`${tabId}Pane`);
  if (btn) btn.classList.add('active');
  if (pane) pane.style.display = 'flex';
}

function renderVariablesTable(vars) {
  const keys = Object.keys(vars);
  const container = document.getElementById('variablesContainer');
  if (keys.length === 0) {
    container.innerHTML = '<p class="empty-state">لم يتم تسجيل أي متغيرات في البرنامج.</p>';
    return;
  }
  let html = `<table class="var-table"><thead><tr><th>المتغير</th><th>القيمة في الذاكرة</th></tr></thead><tbody>`;
  keys.forEach(k => {
    html += `<tr><td><strong>${escapeHtml(k)}</strong></td><td class="var-val">${escapeHtml(String(vars[k]))}</td></tr>`;
  });
  html += '</tbody></table>';
  container.innerHTML = html;
}

// ==========================================
// EVENT LISTENERS
// ==========================================
function setupEventListeners() {
  document.querySelectorAll('.lang-pill').forEach(pill => {
    pill.addEventListener('click', () => setupLanguage(pill.dataset.lang));
  });

  codeEditor.addEventListener('input', () => {
    updateLineNumbers();
    localStorage.setItem(`code_${currentLang}`, codeEditor.value);
    if (currentLang.startsWith('pseudo')) runLint();
  });

  codeEditor.addEventListener('scroll', () => {
    lineNumbers.scrollTop = codeEditor.scrollTop;
  });

  codeEditor.addEventListener('click', updateLineCol);
  codeEditor.addEventListener('keyup', updateLineCol);

  codeEditor.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      runCode();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = codeEditor.selectionStart;
      const end = codeEditor.selectionEnd;
      codeEditor.value = codeEditor.value.substring(0, start) + '    ' + codeEditor.value.substring(end);
      codeEditor.selectionStart = codeEditor.selectionEnd = start + 4;
      updateLineNumbers();
    }
  });

  runBtn.addEventListener('click', runCode);

  // Lint buttons
  lintBtn.addEventListener('click', () => {
    switchTab('lint');
    runLint();
  });
  autoFixBtn.addEventListener('click', applyAutoFix);
  lintAutoFixInnerBtn.addEventListener('click', applyAutoFix);

  // Flowchart
  flowchartBtn.addEventListener('click', () => {
    switchTab('flowchart');
    renderFlowchart();
  });
  refreshFlowBtn.addEventListener('click', renderFlowchart);
  downloadSvgBtn.addEventListener('click', () => {
    const svgData = flowchartContainer.innerHTML;
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'flowchart.svg';
    a.click();
  });

  // Simulation buttons
  simStartBtn.addEventListener('click', startSimulation);
  simNextBtn.addEventListener('click', simNext);
  simPrevBtn.addEventListener('click', simPrev);
  simPlayBtn.addEventListener('click', toggleSimPlay);
  simResetBtn.addEventListener('click', () => {
    simCurrentIdx = 0;
    renderSimStep();
  });

  // Converter buttons
  convertBtn.addEventListener('click', () => {
    switchTab('convert');
    updateConvertedCode('cpp');
  });
  convToCppBtn.addEventListener('click', () => updateConvertedCode('cpp'));
  convToJavaBtn.addEventListener('click', () => updateConvertedCode('java'));
  convCppToPseudoBtn.addEventListener('click', () => updateConvertedCode('cpp_to_pseudo'));
  loadConvertedBtn.addEventListener('click', () => {
    if (convertedCodeArea.value) {
      codeEditor.value = convertedCodeArea.value;
      updateLineNumbers();
      alert('تم تحميل الكود المحول في المحرر الرئيسي!');
    }
  });

  // Template change
  templateSelect.addEventListener('change', (e) => {
    const idx = e.target.value;
    if (idx !== '') {
      const ex = ACADEMIC_TEMPLATES[currentLang].examples[idx];
      if (ex) {
        codeEditor.value = ex.code;
        if (ex.defaultInput) stdinInput.value = ex.defaultInput;
        updateLineNumbers();
        localStorage.setItem(`code_${currentLang}`, ex.code);
        if (currentLang.startsWith('pseudo')) runLint();
      }
    }
  });

  // Tab switching
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Actions
  copyCodeBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(codeEditor.value);
    showTempBtnText(copyCodeBtn, '✓ تم النسخ!');
  });
  copyOutputBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(terminalOutput.textContent);
    showTempBtnText(copyOutputBtn, '✓ تم النسخ!');
  });
  clearEditorBtn.addEventListener('click', () => {
    if (confirm('هل أنت متأكد من مسح المحرر؟')) {
      codeEditor.value = '';
      updateLineNumbers();
    }
  });
  resetDefaultBtn.addEventListener('click', () => {
    codeEditor.value = ACADEMIC_TEMPLATES[currentLang].defaultCode;
    updateLineNumbers();
  });
  clearOutputBtn.addEventListener('click', () => {
    terminalOutput.textContent = '';
    terminalStats.style.display = 'none';
  });
  downloadBtn.addEventListener('click', () => {
    const blob = new Blob([codeEditor.value], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = ACADEMIC_TEMPLATES[currentLang].filename;
    a.click();
  });

  themeToggle.addEventListener('click', () => {
    const isDark = document.body.classList.contains('dark-theme');
    document.body.classList.toggle('dark-theme', !isDark);
    document.body.classList.toggle('light-theme', isDark);
    localStorage.setItem('code_runner_theme', isDark ? 'light' : 'dark');
  });
}

function loadSavedTheme() {
  const theme = localStorage.getItem('code_runner_theme');
  if (theme === 'light') {
    document.body.classList.remove('dark-theme');
    document.body.classList.add('light-theme');
  }
}

function showTempBtnText(btn, text) {
  const original = btn.textContent;
  btn.textContent = text;
  setTimeout(() => { btn.textContent = original; }, 1500);
}

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
