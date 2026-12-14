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

// 표기: √5, √(2/5), {3/5} → HTML
function renderMath(text) {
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
