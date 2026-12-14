/* 제곱근과 실수 — 채점·규칙·저장·화면 */

/* ========== 1. 수식 표시 ========== */

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// 짝이 맞는 닫는 괄호 위치를 찾습니다.
function findClose(s, start, open, close) {
  var depth = 0;
  for (var i = start; i < s.length; i++) {
    if (s[i] === open) depth++;
    else if (s[i] === close) { depth--; if (depth === 0) return i; }
  }
  return -1;
}

function renderMathInner(s) {
  var out = '', i = 0;
  while (i < s.length) {
    var c = s[i];
    if (c === '√') {
      if (s[i + 1] === '(') {
        var end = findClose(s, i + 1, '(', ')');
        if (end > 0) {
          out += '<span class="root"><span class="rsign">√</span><span class="rad">' + renderMathInner(s.slice(i + 2, end)) + '</span></span>';
          i = end + 1; continue;
        }
      } else {
        var m = /^[0-9A-Za-z.]+/.exec(s.slice(i + 1));
        if (m) {
          out += '<span class="root"><span class="rsign">√</span><span class="rad">' + m[0] + '</span></span>';
          i += 1 + m[0].length; continue;
        }
      }
    } else if (c === '{') {
      var close = findClose(s, i, '{', '}');
      if (close > 0) {
        var body = s.slice(i + 1, close), depth = 0, cut = -1;
        for (var k = 0; k < body.length; k++) {
          if (body[k] === '{' || body[k] === '(') depth++;
          else if (body[k] === '}' || body[k] === ')') depth--;
          else if (body[k] === '/' && depth === 0) { cut = k; break; }
        }
        if (cut >= 0) {
          out += '<span class="frac"><span class="num">' + renderMathInner(body.slice(0, cut)) +
            '</span><span class="den">' + renderMathInner(body.slice(cut + 1)) + '</span></span>';
          i = close + 1; continue;
        }
      }
    }
    out += c; i++;
  }
  return out;
}

/* --- KaTeX: 문제 표기 → LaTeX --- */
var LATEX_MAP = { '±': '\\pm ', '−': '-', '×': '\\times ', '÷': '\\div ', '²': '^{2}', '³': '^{3}', 'π': '\\pi ',
  '○': '\\;\\bigcirc\\;', '…': '\\ldots ', '≈': '\\approx ', '%': '\\%', '#': '\\#', '&': '\\&', '$': '\\$', '_': '\\_',
  '^': '', '\\': '', '~': '' };

// √(…) → \sqrt{…}, {a/b} → \dfrac{a}{b}, (…) → \left(…\right), 숫자+̇ → \dot{숫자}
function toLatex(s) {
  var out = '', i = 0, e, m;
  while (i < s.length) {
    var c = s[i];
    if (c === '√') {
      if (s[i + 1] === '(') {
        e = findClose(s, i + 1, '(', ')');
        if (e < 0) { out += '\\sqrt{' + toLatex(s.slice(i + 2)) + '}'; break; }
        out += '\\sqrt{' + toLatex(s.slice(i + 2, e)) + '}'; i = e + 1; continue;
      }
      m = /^[0-9A-Za-z.]+/.exec(s.slice(i + 1));
      if (m) { out += '\\sqrt{' + toLatex(m[0]) + '}'; i += 1 + m[0].length; continue; }
      out += '\\sqrt{\\,}'; i++; continue;
    }
    if (c === '{') {
      e = findClose(s, i, '{', '}');
      if (e < 0) { out += '\\{'; i++; continue; }
      var body = s.slice(i + 1, e), depth = 0, cut = -1;
      for (var k = 0; k < body.length; k++) {
        if (body[k] === '{' || body[k] === '(') depth++;
        else if (body[k] === '}' || body[k] === ')') depth--;
        else if (body[k] === '/' && depth === 0) { cut = k; break; }
      }
      out += cut >= 0 ? '\\dfrac{' + toLatex(body.slice(0, cut)) + '}{' + toLatex(body.slice(cut + 1)) + '}' : '\\{' + toLatex(body) + '\\}';
      i = e + 1; continue;
    }
    if (c === '}') { out += '\\}'; i++; continue; }
    if (c === '(') {
      e = findClose(s, i, '(', ')');
      if (e > 0) { out += '\\left(' + toLatex(s.slice(i + 1, e)) + '\\right)'; i = e + 1; continue; }
      out += '('; i++; continue;
    }
    if (s[i + 1] === '̇') { out += '\\dot{' + c + '}'; i += 2; continue; }
    if (/[A-Za-z]/.test(c)) {
      var w = /^[A-Za-z]+/.exec(s.slice(i))[0];
      out += (w.length > 1 || /[A-Z]/.test(w)) ? '\\mathrm{' + w + '}' : w;   // 단위·점 이름은 바로 선 글씨
      i += w.length; continue;
    }
    out += LATEX_MAP[c] !== undefined ? LATEX_MAP[c] : c; i++;
  }
  return out;
}

var MATH_RUN = /[0-9A-Za-zπ√{}()±−+×÷²³=<>\/.,○…≈̇ ]+/g;
function isMathPart(p) { return /[0-9√{}π±−+×÷²³=<>○…̇]/.test(p) || /^[a-z]$/.test(p); }
function katexPart(p) {
  try { return window.katex.renderToString(toLatex(p), { throwOnError: false, strict: 'ignore' }); }
  catch (e) { return renderMathPlain(p); }
}

// 수식 후보 한 조각: 짝 없는 '('에서 나누고, 앞뒤 공백·쉼표·마침표는 글자로 둡니다.
function renderRunPart(part) {
  var open = [];
  for (var i = 0; i < part.length; i++) {
    if (part[i] === '(') open.push(i);
    else if (part[i] === ')' && open.length) open.pop();
  }
  if (open.length) {
    var j = open[0];
    return renderRunPart(part.slice(0, j)) + '(' + renderRunPart(part.slice(j + 1));
  }
  var lead = /^[ ,.]*/.exec(part)[0], tail = /[ ,.]*$/.exec(part.slice(lead.length))[0];
  var core = part.slice(lead.length, part.length - tail.length);
  if (!core || !isMathPart(core)) return escapeHtml(part);
  return escapeHtml(lead) + katexPart(core) + escapeHtml(tail);
}

// 한글 문장 속 수식 부분만 KaTeX로 그립니다. KaTeX가 없으면 직접 그립니다.
function renderMath(text) {
  if (typeof window === 'undefined' || !window.katex) return renderMathPlain(text);
  var s = String(text), out = '', last = 0, m;
  MATH_RUN.lastIndex = 0;
  while ((m = MATH_RUN.exec(s)) !== null) {
    out += escapeHtml(s.slice(last, m.index));
    out += m[0].split(', ').map(renderRunPart).join(', ');
    last = m.index + m[0].length;
  }
  return out + escapeHtml(s.slice(last));
}

// 표기: √5, √(2/5), {3/5} → HTML (KaTeX 없을 때)
function renderMathPlain(text) {
  return renderMathInner(escapeHtml(text));
}

/* ========== 2. 답 해석 ========== */

// 입력 문자열을 값 목록으로 바꿉니다. 읽을 수 없으면 null.
function parseAnswer(str) {
  if (typeof str !== 'string') return null;
  var s = str.replace(/\s+/g, '').replace(/[−–—]/g, '-').replace(/[{}]/g, function (b) { return b === '{' ? '(' : ')'; });
  if (s === '') return null;
  var pos = 0, hasRoot = false;
  function peek() { return s[pos]; }
  function fail() { throw new Error('parse'); }

  function number() {
    var m = /^(\d+(\.\d+)?|\.\d+)/.exec(s.slice(pos));
    if (!m) return null;
    pos += m[0].length;
    return parseFloat(m[0]);
  }
  function factor() {
    if (peek() === '(') {
      pos++;
      var v = expr();
      if (peek() !== ')') fail();
      pos++;
      return v;
    }
    if (peek() === '√') {
      pos++; hasRoot = true;
      var inside = factor();
      if (inside < 0) fail();
      return Math.sqrt(inside);
    }
    var n = number();
    if (n === null) fail();
    if (peek() === '√') return n * factor();   // 2√5
    return n;
  }
  function term() {
    var neg = false;
    if (peek() === '-') { neg = true; pos++; }
    var v = factor();
    while (peek() === '/') {
      pos++;
      var d = factor();
      if (d === 0) fail();
      v = v / d;
    }
    return neg ? -v : v;
  }
  function expr() {
    var v = term();
    while (peek() === '+' || peek() === '-') {
      var op = s[pos++];
      var t = term();
      v = op === '+' ? v + t : v - t;
    }
    return v;
  }

  try {
    var values = [];
    var parts = s.split(',');
    for (var p = 0; p < parts.length; p++) {
      if (parts[p] === '') return null;
      s = parts[p]; pos = 0;
      var pm = false;
      if (peek() === '±') { pm = true; pos++; }
      var v = expr();
      if (pos !== s.length || !isFinite(v)) return null;
      values.push(v);
      if (pm) values.push(-v);
    }
    return { values: values, hasRoot: hasRoot };
  } catch (e) {
    return null;
  }
}

function sameValues(a, b) {
  function uniq(list) {
    var sorted = list.slice().sort(function (x, y) { return x - y; }), out = [];
    sorted.forEach(function (v) { if (!out.length || Math.abs(out[out.length - 1] - v) > 1e-9) out.push(v); });
    return out;
  }
  var x = uniq(a), y = uniq(b);
  if (x.length !== y.length) return false;
  for (var i = 0; i < x.length; i++) if (Math.abs(x[i] - y[i]) > 1e-9) return false;
  return true;
}

/* ========== 3. 채점 ========== */

// 결과: 'correct' | 'wrong' | 'retype'(다시 써 주세요, 기록에 영향 없음)
function grade(q, response) {
  if (q.kind === 'input') {
    var got = parseAnswer(response);
    if (!got) return 'retype';
    var want = parseAnswer(q.answer);
    if (!sameValues(got.values, want.values)) return 'wrong';
    if (q.noRoot && got.hasRoot) return 'retype';
    return 'correct';
  }
  if (q.kind === 'choice') {
    if (typeof response !== 'number') return 'retype';
    return response === q.answer ? 'correct' : 'wrong';
  }
  if (q.kind === 'multi') {
    if (!Array.isArray(response) || response.length === 0) return 'retype';
    var r = response.slice().sort(), w = q.answer.slice().sort();
    return JSON.stringify(r) === JSON.stringify(w) ? 'correct' : 'wrong';
  }
  if (q.kind === 'compare') {
    if (['<', '=', '>'].indexOf(response) < 0) return 'retype';
    return response === q.answer ? 'correct' : 'wrong';
  }
  return 'retype';
}

/* ========== 4. 풀이 규칙 ========== */

// 3회 연속 정답이면 통과, 3회 연속 오답이면 도움말 연습 3문제(통과 횟수 제외).
function createStage() {
  return { streak: 0, wrong: 0, retryLeft: 0, passed: false };
}

function applyResult(state, correct) {
  var s = { streak: state.streak, wrong: state.wrong, retryLeft: state.retryLeft, passed: state.passed };
  var event = null;
  if (s.retryLeft > 0) {
    s.retryLeft--;
    if (s.retryLeft === 0) { s.streak = 0; s.wrong = 0; event = 'retry-end'; }
  } else if (correct) {
    s.streak++; s.wrong = 0;
    if (s.streak >= 3) { s.passed = true; event = 'pass'; }
  } else {
    s.streak = 0; s.wrong++;
    if (s.wrong >= 3) { s.wrong = 0; s.retryLeft = 3; event = 'retry-start'; }
  }
  return { state: s, event: event };
}

// 유형을 차례로 돌리며 문제를 냅니다. 이미 낸 문제(key)는 피하고, 바닥나면 직전 문제만 피합니다.
function createSession(generators, rng) {
  var idx = Math.floor(rng() * generators.length), used = {}, lastKey = null;
  var stage = createStage(), current = null, graded = false;

  function make() {
    var gen = generators[idx % generators.length];
    idx++;
    var q = null, i;
    for (i = 0; i < 50; i++) { q = gen(rng); if (!used[q.key]) break; }
    if (used[q.key]) for (i = 0; i < 50; i++) { q = gen(rng); if (q.key !== lastKey) break; }
    used[q.key] = true; lastKey = q.key;
    return q;
  }
  current = make();

  return {
    question: function () { return current; },
    state: function () { return stage; },
    submit: function (response) {
      if (graded) return null;
      var result = grade(current, response);
      if (result === 'retype') return { result: result, event: null };
      graded = true;
      var r = applyResult(stage, result === 'correct');
      stage = r.state;
      return { result: result, event: r.event };
    },
    next: function () { current = make(); graded = false; }
  };
}

/* ========== 5. 진행 저장 ========== */

var STORAGE_KEY = 'sqrt-unit1-v1';

function emptyProgress() { return { units: {}, test: null }; }

function loadProgress(storage) {
  try {
    var raw = storage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    var p = JSON.parse(raw);
    if (!p || typeof p.units !== 'object' || p.units === null || Array.isArray(p.units)) return emptyProgress();
    var out = { units: p.units, test: validTest(p.test) ? p.test : null };
    if (p.hardLast && typeof p.hardLast === 'object' && !Array.isArray(p.hardLast)) out.hardLast = p.hardLast;
    return out;
  } catch (e) {
    return emptyProgress();
  }
}

// 점검 기록: 예전 형식(맞음/틀림 배열) 또는 { picks, results }
function validTest(t) {
  if (Array.isArray(t)) return true;
  return Boolean(t && Array.isArray(t.picks) && Array.isArray(t.results));
}
function testRecord(progress) {
  var t = progress.test;
  if (!t) return null;
  if (Array.isArray(t)) return { picks: null, results: t };
  return { picks: t.picks, results: t.results };
}

/* ========== 5-1. 무작위 뽑기 ========== */
// count개 중 서로 다른 3개(오름차순). 가능하면 바로 전 조합(last)은 피합니다.
function pickHard(count, last, rng) {
  var n = Math.min(3, count), lastKey = last ? last.slice().sort(function (a, b) { return a - b; }).join() : '';
  var pick = [];
  for (var tries = 0; tries < 30; tries++) {
    var pool = [];
    for (var i = 0; i < count; i++) pool.push(i);
    pick = [];
    for (var k = 0; k < n; k++) pick.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
    pick.sort(function (a, b) { return a - b; });
    if (count <= n || pick.join() !== lastKey) break;
  }
  return pick;
}

// 소단원 1~4 × 수준(기본·발전·고난도) 12칸에서 한 문제씩 고른 번호
function pickTest(list, rng) {
  var picks = [];
  [1, 2, 3, 4].forEach(function (u) {
    ['기본', '발전', '고난도'].forEach(function (l) {
      var pool = [];
      list.forEach(function (q, k) { if (q.unit === u && q.level === l) pool.push(k); });
      picks.push(pool[Math.floor(rng() * pool.length)]);
    });
  });
  return picks;
}

function saveProgress(storage, progress) {
  try { storage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (e) { /* 저장 불가: 이번 접속 동안만 유지 */ }
}

function isDone(progress, unit, stage) {
  var u = progress.units[unit];
  return Boolean(u && u[stage]);
}

// ①은 항상 열림, ②는 ① 통과 뒤, ③은 ② 통과 뒤
function isUnlocked(progress, unit, stage) {
  return stage === 1 || isDone(progress, unit, stage - 1);
}

function isTestUnlocked(progress) {
  return [1, 2, 3, 4].every(function (u) { return isDone(progress, u, 2); });
}

/* ========== 6. 화면: 공통 ========== */
var UNIT_NAMES = { 1: '제곱근의 뜻', 2: '제곱근의 성질', 3: '무리수와 실수', 4: '실수의 대소 관계' };
var STAGE_NAMES = { 1: '① 기본', 2: '② 보충', 3: '③ 고난도' };
var app = null, progress = null, storage = null, keyHandler = null;

function safeStorage() {
  try { var s = window.localStorage; s.getItem(STORAGE_KEY); return s; }
  catch (e) { return { getItem: function () { return null; }, setItem: function () {} }; }
}
function el(tag, cls, html) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}
function button(label, cls, onClick) {
  var b = el('button', cls, label); b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}
function setKeys(fn) {
  if (keyHandler) document.removeEventListener('keydown', keyHandler);
  keyHandler = fn;
  if (fn) document.addEventListener('keydown', fn);
}
function screen() { app.innerHTML = ''; setKeys(null); window.scrollTo(0, 0); return app; }
function markDone(unit, stage) {
  progress.units[unit] = progress.units[unit] || {};
  progress.units[unit][stage] = true;
  saveProgress(storage, progress);
}
// 여러 줄 문장 → HTML (줄마다 수식 표시)
function mathBlock(text) { return String(text).split('\n').map(renderMath).join('<br>'); }
function topBar(title, right) {
  var bar = el('div', 'topbar');
  bar.appendChild(button('← 처음', 'link', showHome));
  bar.appendChild(el('span', 'title', title));
  if (right) bar.appendChild(right);
  return bar;
}
function answerText(q) {
  if (q.kind === 'input') return renderMath(q.answer.replace(/(\d+)\/(\d+)/g, '{$1/$2}'));
  if (q.kind === 'choice') return renderMath(q.choices[q.answer]);
  if (q.kind === 'multi') return q.answer.map(function (i) { return renderMath(q.choices[i]); }).join(', ');
  var lines = q.prompt.split('\n');
  return renderMath(lines[lines.length - 1].replace('○', q.answer));
}
function retypeMessage(q, resp) {
  if (q.kind === 'multi') return '하나 이상 골라 주세요.';
  if (q.kind === 'choice') return '답을 하나 골라 주세요.';
  if (q.kind === 'compare') return '부등호를 골라 주세요.';
  var p = parseAnswer(resp);
  if (p && q.noRoot && p.hasRoot) return '값은 맞아요! 이번에는 <b>근호를 사용하지 않고</b> 나타내 보세요. (예: √49 → 7)';
  return '식을 읽을 수 없어요. 다시 써 주세요.<br>예: ±7, 2√5, −√(2/5), 3/4, 1+√3, 여러 개는 쉼표(,)로';
}
function showFeedback(box, q, result) {
  box.className = 'feedback ' + result;
  box.innerHTML = result === 'correct'
    ? '⭕ <b>정답이에요!</b><div class="small">' + mathBlock(q.solution) + '</div>'
    : '❌ <b>아쉬워요.</b> ' + mathBlock(q.hint) + '<br>정답: <b>' + answerText(q) + '</b><div class="small">' + mathBlock(q.solution) + '</div>';
}

/* ========== 7. 답 입력 영역 ========== */
// 입력 방식(input·choice·multi·compare)에 맞는 답 영역. lock()으로 잠급니다.
function renderAnswerArea(q, onSubmit) {
  var box = el('div', 'answer'), locked = false;
  box.lock = function () {
    locked = true; box.classList.add('locked');
    Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) { b.disabled = true; });
  };
  function send(resp) { if (!locked) onSubmit(resp); }

  if (q.kind === 'input') {
    var text = '', disp = el('div', 'display');
    var show = function () { disp.innerHTML = text ? (window.katex ? katexPart(text) : renderMathPlain(text)) : '<span class="placeholder">답을 입력하세요</span>'; };
    var add = function (t) {
      if (locked) return;
      if (t === '⌫') text = text.slice(0, -1);
      else if (text.length < 40) text += t;
      show();
    };
    show(); box.appendChild(disp);
    var pad = el('div', 'keypad');
    ['7', '8', '9', '√', '±', '4', '5', '6', '(', ')', '1', '2', '3', '+', '−', '0', '.', ',', '/', '⌫'].forEach(function (k) {
      pad.appendChild(button(k, 'key', function () { add(k); }));
    });
    box.appendChild(pad);
    box.appendChild(button('확인', 'wide primary', function () { send(text); }));
    box.appendChild(el('div', 'small', 'PC 키보드도 됩니다: r = √, p = ±, Enter = 확인'));
    setKeys(function (e) {
      if (locked || e.ctrlKey || e.metaKey || e.altKey) return;
      var k = e.key;
      if (/^[0-9.,+()\/]$/.test(k)) add(k);
      else if (k === '-') add('−');
      else if (k === 'r' || k === 'R') add('√');
      else if (k === 'p' || k === 'P') add('±');
      else if (k === 'Backspace') { e.preventDefault(); add('⌫'); }
      else if (k === 'Enter') { e.preventDefault(); send(text); }
    });
  } else if (q.kind === 'compare') {
    var row = el('div', 'cmp');
    ['<', '=', '>'].forEach(function (s) { row.appendChild(button(escapeHtml(s), 'key big', function () { send(s); })); });
    box.appendChild(row);
    setKeys(function (e) { if (['<', '=', '>'].indexOf(e.key) >= 0) send(e.key); });
  } else {
    var multi = q.kind === 'multi', chosen = [], list = el('div', 'choices');
    if (multi) box.appendChild(el('div', 'small', '해당하는 것을 모두 고른 뒤 확인을 누르세요.'));
    q.choices.forEach(function (c, i) {
      var b = button(renderMath(c), 'choice', function () {
        if (locked) return;
        if (multi) {
          var at = chosen.indexOf(i);
          if (at >= 0) chosen.splice(at, 1); else chosen.push(i);
          b.classList.toggle('on');
        } else {
          chosen = [i];
          Array.prototype.forEach.call(list.children, function (x) { x.classList.remove('on'); });
          b.classList.add('on');
        }
      });
      list.appendChild(b);
    });
    box.appendChild(list);
    var submitChoice = function () { send(multi ? chosen.slice() : (chosen.length ? chosen[0] : null)); };
    box.appendChild(button('확인', 'wide primary', submitChoice));
    setKeys(function (e) { if (e.key === 'Enter') { e.preventDefault(); submitChoice(); } });
  }
  return box;
}

/* ========== 8. 첫 화면·개념 카드·①② 풀이 ========== */
function showHome() {
  var root = screen();
  root.appendChild(el('h1', '', '제곱근과 실수'));
  root.appendChild(el('div', 'bigq', '<b>생각해 볼 질문</b><br>넓이를 2배로 확대 복사하는데<br>왜 200%가 아니라 <b>141.4%</b>일까?' +
    '<div class="small">네 소단원을 공부한 뒤 「마무리」에서 답해 봐요.</div>'));
  [1, 2, 3, 4].forEach(function (u) {
    var box = el('section', 'unit');
    box.appendChild(el('h2', '', u + '. ' + UNIT_NAMES[u]));
    var row = el('div', 'chips');
    [1, 2, 3].forEach(function (s) {
      var open = isUnlocked(progress, u, s), done = isDone(progress, u, s);
      var state = done ? (s === 3 ? '완료' : '통과') : open ? '시작' : '잠김';
      var b = button(STAGE_NAMES[s] + ' · ' + state, 'chip' + (done ? ' done' : open ? ' open' : ''), function () {
        if (s === 1) showCard(u, function () { showPractice(u, 1); });
        else if (s === 2) showPractice(u, 2);
        else showHard(u);
      });
      b.disabled = !open;
      row.appendChild(b);
    });
    box.appendChild(row);
    box.appendChild(button('개념 카드 보기', 'link', function () { showCard(u, showHome); }));
    if (u === 4) box.appendChild(button(' · 지오지브라로 √2 찍어 보기', 'link', showGeoGebra));
    root.appendChild(box);
  });
  var open = isTestUnlocked(progress);
  var t = button(open ? '중단원 점검 (12문제)' : '🔒 중단원 점검 — 네 소단원의 ②를 통과하면 열려요', 'wide' + (open ? ' primary' : ''), showTest);
  t.disabled = !open;
  root.appendChild(t);
  if (progress.test) root.appendChild(button('지난 점검 결과 보기', 'wide', function () { var r = testRecord(progress); showResult(r.results, null, r.picks); }));
  root.appendChild(button('마무리: 질문의 답 · 생각해 볼 것 · 읽기 자료', 'wide', showExtras));
  root.appendChild(button('처음부터 다시 하기 (이 기기의 기록 지우기)', 'link danger', function () {
    if (window.confirm('이 기기에 저장된 진행 기록을 모두 지울까요?')) {
      progress = emptyProgress(); saveProgress(storage, progress); showHome();
    }
  }));
  var teacher = el('a', 'teacher-link', '교사용');
  teacher.href = 'teacher.html';
  root.appendChild(teacher);
}

function showCard(unit, next) {
  var root = screen(), c = CARDS[unit];
  root.appendChild(topBar('개념 카드'));
  var card = el('div', 'card');
  card.appendChild(el('h2', '', unit + '. ' + escapeHtml(c.title)));
  var ul = el('ul');
  c.points.forEach(function (p) { ul.appendChild(el('li', '', renderMath(p))); });
  card.appendChild(ul);
  root.appendChild(card);
  root.appendChild(button(next === showHome ? '처음으로' : '문제 풀러 가기', 'wide primary', next));
  setKeys(function (e) { if (e.key === 'Enter') { e.preventDefault(); next(); } });
}

function showRetryIntro(unit, cont) {
  var root = screen(), c = CARDS[unit];
  root.appendChild(topBar('다시 연습'));
  root.appendChild(el('div', 'note', '3번 연속으로 틀렸어요. 괜찮아요! 개념을 다시 보고, <b>도움말을 보며 3문제</b>를 연습한 뒤 다시 도전해요.'));
  var card = el('div', 'card'), ul = el('ul');
  card.appendChild(el('h2', '', escapeHtml(c.title)));
  c.points.forEach(function (p) { ul.appendChild(el('li', '', renderMath(p))); });
  card.appendChild(ul);
  root.appendChild(card);
  root.appendChild(button('연습 시작', 'wide primary', cont));
  setKeys(function (e) { if (e.key === 'Enter') { e.preventDefault(); cont(); } });
}

function showPassed(unit, stage) {
  var root = screen();
  root.appendChild(topBar(UNIT_NAMES[unit]));
  root.appendChild(el('div', 'bigq', '🎉 <b>3문제 연속 정답!</b><br>' + UNIT_NAMES[unit] + ' ' + STAGE_NAMES[stage] + ' 통과!'));
  var go = stage === 1 ? function () { showPractice(unit, 2); } : function () { showHard(unit); };
  root.appendChild(button(stage === 1 ? '② 보충 문제로' : '③ 고난도 문제로', 'wide primary', go));
  root.appendChild(button('처음으로', 'wide', showHome));
  setKeys(function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
}

function showPractice(unit, stage) {
  var session = createSession(GENERATORS[unit][stage], Math.random);
  function render(message) {
    var root = screen(), st = session.state(), q = session.question();
    var status = st.retryLeft > 0
      ? '연습 ' + (4 - st.retryLeft) + '/3'
      : '연속 정답 ' + '●●●'.slice(0, st.streak) + '○○○'.slice(0, 3 - st.streak);
    root.appendChild(topBar(UNIT_NAMES[unit] + ' · ' + STAGE_NAMES[stage], el('span', 'dots', status)));
    if (message) root.appendChild(el('div', 'note', message));
    if (st.retryLeft > 0) root.appendChild(el('div', 'note', '도움말을 보며 연습하는 문제예요. 연속 정답에는 들어가지 않아요.'));
    root.appendChild(el('div', 'prompt', mathBlock(q.prompt)));
    if (q.figure) root.appendChild(el('div', 'figure-box', q.figure));
    if (st.retryLeft > 0) root.appendChild(el('div', 'hint', '💡 ' + mathBlock(q.hint)));
    var feedback = el('div', 'feedback');
    var area = renderAnswerArea(q, function (resp) {
      var r = session.submit(resp);
      if (!r) return;
      if (r.result === 'retype') { feedback.className = 'feedback retype'; feedback.innerHTML = retypeMessage(q, resp); return; }
      area.lock();
      showFeedback(feedback, q, r.result);
      var ns = session.state();
      if (ns.retryLeft === 0 && !ns.passed) root.querySelector('.dots').textContent = '연속 정답 ' + '●●●'.slice(0, ns.streak) + '○○○'.slice(0, 3 - ns.streak);
      var after = function () {
        if (r.event === 'pass') { markDone(unit, stage); showPassed(unit, stage); }
        else if (r.event === 'retry-start') showRetryIntro(unit, function () { session.next(); render(); });
        else if (r.event === 'retry-end') { session.next(); render('연습 끝! 이제 다시 3문제 연속 정답에 도전해요.'); }
        else { session.next(); render(); }
      };
      var nextBtn = button(r.event === 'pass' ? '통과! 계속' : '다음 문제', 'wide primary', after);
      feedback.appendChild(nextBtn);
      setKeys(function (e) { if (e.key === 'Enter') { e.preventDefault(); after(); } });
      nextBtn.focus();
    });
    root.appendChild(area);
    root.appendChild(feedback);
  }
  render();
}

/* ========== 9. ③ 고난도 ========== */
// 문제당 2번까지 시도, 두 번 틀리면 풀이를 보여 줍니다. 3문제를 마치면 완료.
function showHard(unit) {
  var last = progress.hardLast && progress.hardLast[unit];
  var picks = pickHard(HARD[unit].length, last, Math.random);
  var list = picks.map(function (k) { return HARD[unit][k]; }), correctCount = 0;
  progress.hardLast = progress.hardLast || {};
  progress.hardLast[unit] = picks; saveProgress(storage, progress);
  function render(i, tries) {
    var root = screen(), q = list[i];
    root.appendChild(topBar(UNIT_NAMES[unit] + ' · ' + STAGE_NAMES[3], el('span', 'dots', (i + 1) + ' / ' + list.length)));
    if (tries === 1) root.appendChild(el('div', 'note', '한 번 더 도전해 보세요!'));
    root.appendChild(el('div', 'prompt', mathBlock(q.prompt)));
    if (tries === 1) root.appendChild(el('div', 'hint', '💡 ' + mathBlock(q.hint)));
    var feedback = el('div', 'feedback'), done = false;
    var area = renderAnswerArea(q, function (resp) {
      if (done) return;
      var r = grade(q, resp);
      if (r === 'retype') { feedback.className = 'feedback retype'; feedback.innerHTML = retypeMessage(q, resp); return; }
      if (r === 'wrong' && tries === 0) { render(i, 1); return; }
      done = true; area.lock();
      if (r === 'correct') correctCount++;
      showFeedback(feedback, q, r);
      var after = function () {
        if (i + 1 < list.length) render(i + 1, 0);
        else { markDone(unit, 3); showHardDone(unit, correctCount, list.length); }
      };
      var b = button(i + 1 < list.length ? '다음 문제' : '마치기', 'wide primary', after);
      feedback.appendChild(b);
      setKeys(function (e) { if (e.key === 'Enter') { e.preventDefault(); after(); } });
      b.focus();
    });
    root.appendChild(area);
    root.appendChild(feedback);
  }
  render(0, 0);
}

function showHardDone(unit, score, total) {
  var root = screen();
  root.appendChild(topBar(UNIT_NAMES[unit]));
  root.appendChild(el('div', 'bigq', '🏁 <b>' + UNIT_NAMES[unit] + ' 고난도 완료!</b><br>' + total + '문제 중 ' + score + '문제를 맞혔어요.' +
    (score < total ? '<div class="small">틀린 문제의 풀이를 다시 떠올려 보세요. 고난도는 다시 풀 수 있어요.</div>' : '')));
  if (unit < 4) root.appendChild(button((unit + 1) + '. ' + UNIT_NAMES[unit + 1] + ' 시작하기', 'wide primary', function () { showCard(unit + 1, function () { showPractice(unit + 1, 1); }); }));
  else if (isTestUnlocked(progress)) root.appendChild(button('중단원 점검 하러 가기', 'wide primary', showTest));
  root.appendChild(button('처음으로', 'wide', showHome));
}

/* ========== 10. 중단원 점검 ========== */
var LEVEL_STAGE = { '기본': 1, '발전': 2, '고난도': 3 };

// 12문제를 중간 채점 없이 풀고, 끝나면 개념 지도를 보여 줍니다.
function showTest() {
  var answers = [], again = Boolean(progress.test);
  var picks = pickTest(UNIT_TEST, Math.random), list = picks.map(function (k) { return UNIT_TEST[k]; });
  function render(i) {
    var root = screen(), q = list[i];
    root.appendChild(topBar('중단원 점검', el('span', 'dots', (i + 1) + ' / ' + list.length)));
    if (i === 0) root.appendChild(el('div', 'note', '한 문제에 한 번씩 답해요. 채점은 12문제를 모두 푼 뒤에 해요.' +
      (again ? '<br>※ 다시 볼 때마다 다른 문제가 나와요.' : '')));
    root.appendChild(el('div', 'small', UNIT_NAMES[q.unit] + ' · ' + q.level));
    root.appendChild(el('div', 'prompt', mathBlock(q.prompt)));
    var feedback = el('div', 'feedback'), done = false;
    var area = renderAnswerArea(q, function (resp) {
      if (done) return;
      var r = grade(q, resp);
      if (r === 'retype') { feedback.className = 'feedback retype'; feedback.innerHTML = retypeMessage(q, resp); return; }
      done = true;
      answers[i] = resp;
      if (i + 1 < list.length) render(i + 1);
      else {
        var results = list.map(function (t, k) { return grade(t, answers[k]) === 'correct'; });
        progress.test = { picks: picks, results: results }; saveProgress(storage, progress);
        showResult(results, answers, picks);
      }
    });
    root.appendChild(area);
    root.appendChild(feedback);
  }
  render(0);
}

function responseText(q, resp) {
  if (resp === undefined || resp === null) return '-';
  if (q.kind === 'input') return renderMath(resp);
  if (q.kind === 'choice') return renderMath(q.choices[resp]);
  if (q.kind === 'multi') return resp.map(function (i) { return renderMath(q.choices[i]); }).join(', ');
  return escapeHtml(resp);
}

// results: 칸(소단원×수준 순서 12개)마다 맞음/틀림. answers: 학생 답(없으면 내 답 생략).
// picks: 푼 문제 번호(UNIT_TEST 안). 예전 기록이라 없으면 문제별 풀이를 생략합니다.
function showResult(results, answers, picks) {
  var levelsOrder = ['기본', '발전', '고난도'];
  var slots = [];
  [1, 2, 3, 4].forEach(function (u) { levelsOrder.forEach(function (l) { slots.push({ unit: u, level: l }); }); });
  var list = picks ? picks.map(function (k) { return UNIT_TEST[k]; }) : null;
  var root = screen(), score = results.filter(Boolean).length;
  root.appendChild(topBar('나의 개념 지도'));
  root.appendChild(el('div', 'bigq', '12문제 중 <b>' + score + '문제</b>를 맞혔어요.'));
  var levels = ['기본', '발전', '고난도'];
  var html = '<table class="map"><tr><th>소단원</th><th>기본</th><th>발전</th><th>고난도</th></tr>';
  [1, 2, 3, 4].forEach(function (u) {
    html += '<tr><th>' + UNIT_NAMES[u] + '</th>';
    levels.forEach(function (l) {
      var k = (u - 1) * 3 + levels.indexOf(l);
      html += results[k] ? '<td class="ok">○</td>' : '<td class="ng">×</td>';
    });
    html += '</tr>';
  });
  root.appendChild(el('div', '', html + '</table>'));
  var wrong = slots.filter(function (t, k) { return !results[k]; });
  if (!wrong.length) root.appendChild(el('div', 'note', '🎉 모든 칸이 ○예요! 「마무리」에서 생각해 볼 질문에 답해 보세요.'));
  else {
    root.appendChild(el('h2', '', '이렇게 다시 공부해 보세요'));
    wrong.forEach(function (t) {
      var stage = LEVEL_STAGE[t.level];
      root.appendChild(button(t.unit + '. ' + UNIT_NAMES[t.unit] + ' — ' + STAGE_NAMES[stage] + ' 다시 풀기', 'wide', function () {
        if (stage === 3) showHard(t.unit); else showPractice(t.unit, stage);
      }));
    });
  }
  if (list && list.every(Boolean)) {
    root.appendChild(el('h2', '', '문제별 풀이'));
    list.forEach(function (q, k) {
      root.appendChild(el('div', 'review', '<b>' + (k + 1) + '. ' + (results[k] ? '<span class="ok">○</span>' : '<span class="ng">×</span>') + '</b> ' +
        mathBlock(q.prompt) + '<br>' + (answers ? '내 답: ' + responseText(q, answers[k]) + ' · ' : '') + '정답: <b>' + answerText(q) + '</b>' +
        '<div class="small">' + mathBlock(q.solution) + '</div>'));
    });
  }
  else if (!picks) root.appendChild(el('div', 'small', '예전 기록이라 문제별 풀이는 없어요. 점검을 다시 보면 풀이도 볼 수 있어요.'));
  root.appendChild(button('마무리 자료 보기', 'wide primary', showExtras));
  root.appendChild(button('처음으로', 'wide', showHome));
}

/* ========== 11. 마무리·지오지브라 ========== */
function showExtras() {
  var root = screen();
  root.appendChild(topBar('마무리'));
  var q = el('div', 'reading');
  q.appendChild(el('h2', '', '생각해 볼 질문'));
  q.appendChild(el('p', '', '넓이를 2배로 확대 복사하는데 왜 200%가 아니라 <b>141.4%</b>일까?'));
  q.appendChild(el('div', 'note', '먼저 스스로 답을 생각해 보세요. 💡 정사각형의 넓이가 2배가 되려면 한 변은 몇 배가 되어야 할까요?'));
  var ans = el('div', '', mathBlock(KEY_ANSWER));
  ans.hidden = true;
  var reveal = button('답 보기', 'wide', function () { ans.hidden = false; reveal.remove(); });
  q.appendChild(reveal);
  q.appendChild(ans);
  root.appendChild(q);
  root.appendChild(button('지오지브라로 √2를 수직선에 찍어 보기', 'wide primary', showGeoGebra));
  var think = el('div', 'reading');
  think.appendChild(el('h2', '', '생각해 볼 것'));
  think.appendChild(el('div', 'small', '먼저 내 생각을 적어 본 뒤 길잡이를 열어 보세요. 적은 내용은 저장되지 않아요.'));
  (CONTENT.thinks || []).forEach(function (t, i) {
    var box = el('div', 'think');
    box.appendChild(el('p', '', '<b>' + (i + 1) + '.</b> ' + mathBlock(t.question)));
    var mine = el('textarea'); mine.rows = 2; mine.placeholder = '내 생각';
    box.appendChild(mine);
    var guide = el('div', 'hint', mathBlock(t.guide)); guide.hidden = true;
    var open = button('생각 길잡이 보기', 'link', function () { guide.hidden = false; open.remove(); });
    box.appendChild(open);
    box.appendChild(guide);
    think.appendChild(box);
  });
  root.appendChild(think);
  EXTRAS.forEach(function (x) {
    var box = el('div', 'reading');
    box.appendChild(el('h2', '', escapeHtml(x.title)));
    box.appendChild(el('div', '', mathBlock(x.body)));
    root.appendChild(box);
  });
  root.appendChild(button('처음으로', 'wide', showHome));
}

// 참고 논문 목록 (교사 화면). 글자는 모두 이스케이프합니다.
function paperListHtml(papers) {
  return '<ol class="papers">' + papers.map(function (x) {
    return '<li>' + escapeHtml(x.cite) + '<br><a href="' + escapeHtml(x.url) + '" target="_blank" rel="noopener">원문 보기</a>' +
      '<div class="small">' + escapeHtml(x.note) + '</div></li>';
  }).join('') + '</ol>';
}

var GGB_SCRIPT = 'https://www.geogebra.org/apps/deployggb.js';
var GGB_PAGE = 'https://www.geogebra.org/classic';

function showGeoGebra() {
  var root = screen();
  root.appendChild(topBar('지오지브라로 √2 찍기'));
  var steps = el('div', 'reading');
  steps.appendChild(el('h2', '', '따라 해 보기'));
  steps.appendChild(el('ol', '', GGB_STEPS.map(function (s) { return '<li>' + s + '</li>'; }).join('')));
  root.appendChild(steps);
  var holder = el('div', 'ggb'), status = el('div', 'small', '작도판을 불러오는 중이에요… (인터넷이 필요해요)');
  holder.id = 'ggb';
  root.appendChild(status);
  root.appendChild(holder);
  root.appendChild(el('div', 'small', '작도판이 안 보이면 <a href="' + GGB_PAGE + '" target="_blank" rel="noopener">새 창에서 지오지브라 열기</a>'));
  root.appendChild(button('처음으로', 'wide', showHome));
  function inject() {
    try {
      new window.GGBApplet({ appName: 'classic', perspective: 'AG', width: holder.clientWidth || 340, height: 420,
        showToolBar: true, showAlgebraInput: true, showMenuBar: false, enableShiftDragZoom: true }, true).inject('ggb');
      status.textContent = '아래 작도판의 입력창에 순서대로 입력해 보세요.';
    } catch (e) { status.innerHTML = '작도판을 열지 못했어요. 아래 링크를 이용하세요.'; }
  }
  if (window.GGBApplet) { inject(); return; }
  var s = document.createElement('script');
  s.src = GGB_SCRIPT;
  s.onload = inject;
  s.onerror = function () { status.innerHTML = '작도판을 불러오지 못했어요(인터넷 연결 확인). 아래 링크를 이용하세요.'; };
  document.head.appendChild(s);
}

/* ========== 시작 ========== */
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', function () {
    app = document.getElementById('app');
    if (!app) return;
    storage = safeStorage();
    progress = loadProgress(storage);
    showHome();
  });
}
