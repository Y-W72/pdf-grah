// 아주 작은 검사 도구: test(이름, 함수), eq(실제, 기대)
var __passed = 0, __failed = [];
function eq(actual, expected) {
  var a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a !== e) throw new Error('기대 ' + e + ', 실제 ' + a);
}
function test(name, fn) {
  try { fn(); __passed++; }
  catch (err) { __failed.push(name + ' — ' + (err && err.message ? err.message : err)); }
}

var __pending = [];
function testAsync(name, fn) {
  __pending.push(Promise.resolve().then(fn).then(function () { __passed++; },
    function (err) { __failed.push(name + ' — ' + (err && (err.message || err.code) ? (err.message || err.code) : err)); }));
}

// ---------- Task 1: 답 해석·채점·수식 표시 ----------
var q7 = { kind: 'input', answer: '±7', noRoot: true };
test('같은 답의 표기', function () { ['±7', '7,−7', ' -7 , 7 '].forEach(function (a) { eq(grade(q7, a), 'correct'); }); });
test('양수만 쓰면 오답', function () { eq(grade(q7, '7'), 'wrong'); });
test('근호를 남기면 다시 쓰기', function () { eq(grade(q7, '±√49'), 'retype'); });
test('틀린 값은 근호가 있어도 오답', function () { eq(grade(q7, '±√7'), 'wrong'); });
test('읽을 수 없는 입력', function () { ['', '√', '1/0', '7,,', '(2'].forEach(function (a) { eq(grade(q7, a), 'retype'); }); });
test('분수=소수', function () { eq(grade({ kind: 'input', answer: '3/5' }, '0.6'), 'correct'); });
test('어림값은 근호와 다름', function () { eq(grade({ kind: 'input', answer: '√5' }, '2.236'), 'wrong'); });
test('계수와 덧셈', function () {
  eq(grade({ kind: 'input', answer: '√20' }, '2√5'), 'correct');
  eq(grade({ kind: 'input', answer: '1−√5' }, '−√5+1'), 'correct');
  eq(grade({ kind: 'input', answer: '−√(2/5)' }, '-√(2/5)'), 'correct');
});
test('multi 순서 무관', function () { eq(grade({ kind: 'multi', answer: [0, 2] }, [2, 0]), 'correct'); });
test('multi 빈 선택', function () { eq(grade({ kind: 'multi', answer: [0] }, []), 'retype'); });
test('부등호', function () {
  eq(grade({ kind: 'compare', answer: '<' }, '<'), 'correct');
  eq(grade({ kind: 'compare', answer: '<' }, '>'), 'wrong');
  eq(grade({ kind: 'compare', answer: '<' }, ''), 'retype');
});
test('수식 표시: KaTeX 없을 때 대신 그리기', function () {
  eq(renderMathPlain('√(5)').indexOf('class="root"') >= 0, true);
  eq(renderMathPlain('{3/5}').indexOf('class="frac"') >= 0, true);
  eq(renderMathPlain('a<b').indexOf('<b') >= 0, false);
  var k = window.katex; window.katex = undefined;
  try { eq(renderMath('√5').indexOf('class="root"') >= 0, true); } finally { window.katex = k; }
});
test('LaTeX 변환', function () {
  eq(toLatex('√(2/5)'), '\\sqrt{2/5}');
  eq(toLatex('√20'), '\\sqrt{20}');
  eq(toLatex('{3/5}'), '\\dfrac{3}{5}');
  eq(toLatex('±√(−3)'), '\\pm \\sqrt{-3}');
  eq(toLatex('(−5)²'), '\\left(-5\\right)^{2}');
  eq(toLatex('0.2\u03077\u0307'), '0.\\dot{2}\\dot{7}');
  eq(toLatex('3 × 4 ÷ 2'), '3 \\times  4 \\div  2');
  eq(toLatex('cm²'), '\\mathrm{cm}^{2}');
  eq(toLatex('AC'), '\\mathrm{AC}');
  eq(toLatex('2a'), '2a');
});
test('LaTeX 변환: 덜 쓴 식도 오류 없이', function () {
  ['√', '√(', '√(2', '{3/', '(', '±', '2/'].forEach(function (s) { renderMath(s); });
});
test('수식 표시: 한글 문장 속 수식만 KaTeX', function () {
  var h = renderMath('{9/4}의 제곱근을 구하시오.');
  eq(h.indexOf('class="katex"') >= 0, true);
  eq(h.indexOf('의 제곱근을 구하시오.') >= 0, true);
  eq(renderMath('제곱근의 뜻').indexOf('katex'), -1);
  eq(renderMath('<script>x</script>').indexOf('<script'), -1);
  eq(renderMath('a < 0일 때').indexOf('class="katex"') >= 0, true);
});
test('수식 표시: 소수 뒤 점과 괄호', function () {
  eq(toLatex('1.414…'), '1.414\\ldots ');
  var h = renderMath('3.808… (0이 하나씩 늘어남)');
  eq(h.indexOf(' (') >= 0, true);          // 짝 없는 괄호는 글자로, 앞 띄어쓰기 유지
  eq(h.indexOf('이 하나씩 늘어남)') >= 0, true);
});

// ---------- Task 2: 풀이 규칙·출제·저장 ----------
function run(seq) { return seq.reduce(function (a, c) { return applyResult(a.state, c); }, { state: createStage() }); }
test('3연속 정답 통과', function () { eq(run([true, true, true]).event, 'pass'); });
test('오답은 연속 기록 초기화', function () { eq(run([true, true, false, true]).state.streak, 1); });
test('3연속 오답', function () { eq(run([false, false, false]).event, 'retry-start'); });
test('연습 3문제는 통과에 안 들어감', function () {
  var r = run([false, false, false, true, true, true]);
  eq([r.event, r.state.streak, r.state.passed], ['retry-end', 0, false]);
});
test('연습 뒤 다시 3연속 정답이면 통과', function () {
  eq(run([false, false, false, false, true, false, true, true, true]).event, 'pass');
});
function one() { return { type: 't', key: 't:1', kind: 'input', answer: '1' }; }
test('두 번 제출은 한 번만', function () {
  var s = createSession([one], Math.random);
  eq(s.submit('1').result, 'correct'); eq(s.submit('1'), null); eq(s.state().streak, 1);
});
test('다시 쓰기는 채점으로 치지 않음', function () {
  var s = createSession([one], Math.random);
  eq(s.submit('').result, 'retype'); eq(s.state().streak, 0); eq(s.submit('1').result, 'correct');
});
test('새 문제가 없어도 멈추지 않음', function () {
  var s = createSession([one], Math.random);
  for (var i = 0; i < 5; i++) { s.submit('0'); s.next(); }
  eq(s.question().key, 't:1');
});
test('유형을 차례로 돌림', function () {
  var n = 0;
  function mk(t) { return function () { n++; return { type: t, key: t + ':' + n, kind: 'input', answer: '1' }; }; }
  var s = createSession([mk('a'), mk('b'), mk('c')], Math.random), seen = [];
  for (var i = 0; i < 3; i++) { seen.push(s.question().type); s.submit('1'); s.next(); }
  eq(seen.slice().sort(), ['a', 'b', 'c']);
});
test('깨진 저장값', function () { eq(loadProgress({ getItem: function () { return '{oops'; } }), { units: {}, test: null }); });
test('저장소 사용 불가', function () {
  var bad = { getItem: function () { throw 1; }, setItem: function () { throw 1; } };
  eq(loadProgress(bad), { units: {}, test: null }); saveProgress(bad, { units: {}, test: null });
});
test('저장 후 불러오기', function () {
  var mem = {}, st = { getItem: function (k) { return mem[k] || null; }, setItem: function (k, v) { mem[k] = v; } };
  saveProgress(st, { units: { 2: { 1: true } }, test: null });
  eq(loadProgress(st).units['2']['1'], true);
});
test('잠금', function () {
  var p = { units: { 1: { 1: true } }, test: null };
  eq([isUnlocked(p, 1, 2), isUnlocked(p, 1, 3), isUnlocked(p, 2, 1), isTestUnlocked(p)], [true, false, true, false]);
  var all = { units: { 1: { 2: true }, 2: { 2: true }, 3: { 2: true }, 4: { 2: true } }, test: null };
  eq(isTestUnlocked(all), true);
});

// ---------- Task 3·4: 생성 문제 검산 ----------
// 생성기와 따로, params만 보고 정답 응답을 계산합니다(Math.sqrt 사용).
function cmp(x, y) { return Math.abs(x - y) < 1e-12 ? '=' : (x < y ? '<' : '>'); }
var ORACLE = {
  'u1-root-int': function (p) { return '±' + Math.sqrt(p.a); },
  'u1-noroot': function (p) { return String(p.sign * Math.sqrt(p.a)); },
  'u1-radical-sign': function (p) { return String((p.which === '양' ? 1 : -1) * Math.sqrt(p.a)); },
  'u1-root-frac': function (p) { return '±' + Math.sqrt(p.value); },
  'u1-which': function (p) { return p.choices.indexOf(p.ask === 'of' ? '±√' + p.a : '√' + p.a); },
  'u1-root-of-root': function (p) { return '±' + Math.sqrt(Math.sqrt(p.a)); },
  'u2-sq-pos': function (p) { return String(p.value); },
  'u2-sq-neg': function (p) { return String(p.outerNeg ? -p.value : p.value); },
  'u2-root-sq': function (p) { return String(p.neg ? -p.value : p.value); },
  'u2-root-negsq': function (p) { return String(p.neg ? -p.value : p.value); },
  'u2-addsub': function (p) { return String(p.op === '+' ? p.a + p.b : p.a - p.b); },
  'u2-muldiv': function (p) { return String(p.form === 'mul' ? p.a * (p.b / p.a) : p.a / p.b); },
  'u2-cmp-roots': function (p) { return cmp(Math.sqrt(p.x), Math.sqrt(p.y)); },
  'u2-cmp-mixed': function (p) { return p.rootFirst ? cmp(Math.sqrt(p.a), p.n) : cmp(p.n, Math.sqrt(p.a)); }
};
// 소단원 3·4 검산 도우미
function oGcd(a, b) { while (b) { var t = b; b = a % b; a = t; } return a; }
function oSq(n) { return Number.isInteger(Math.sqrt(n)); }
function oRational(it) { var g = oGcd(it.p, it.q); return oSq(it.p / g) && oSq(it.q / g); }   // ±√(p/q)+add
function oVal(it) { return it.sign * Math.sqrt(it.p / it.q) + it.add; }
function idx(list, f) { var out = []; list.forEach(function (x, i) { if (f(x)) out.push(i); }); return out; }
var TRUE_STATEMENTS = [
  '순환소수가 아닌 무한소수는 무리수이다.',
  '유리수와 무리수를 통틀어 실수라고 한다.',
  '무리수는 (정수)/(0이 아닌 정수) 꼴로 나타낼 수 없다.',
  '모든 유한소수는 유리수이다.',
  '유리수와 무리수의 합은 무리수이다.',
  '0은 유리수이다.'
];
ORACLE['u3-pick-irr'] = function (p) { return idx(p.items, function (it) { return !oRational(it); }); };
ORACLE['u3-pick-rat'] = function (p) {
  return idx(p.items, function (it) { return it.cat === 'rep' || it.cat === 'frac' || (it.cat === 'root' && oRational(it)); });
};
ORACLE['u3-pick-dec'] = function (p) { return idx(p.items, function (it) { return it.cat === 'nonrep'; }); };
ORACLE['u3-classify'] = function (p) {
  var rat = oRational(p.item), v = oVal(p.item), out = [];
  if (rat && Math.abs(v - Math.round(v)) < 1e-9) out.push(0);
  out.push(rat ? 1 : 2); out.push(3);
  return out;
};
ORACLE['u3-statements'] = function (p) { return idx(p.texts, function (t) { return TRUE_STATEMENTS.indexOf(t) >= 0; }); };
ORACLE['u3-table'] = function (p) { return (Math.round(Math.sqrt(p.x) * 1000) / 1000).toFixed(3); };
ORACLE['u4-cmp-int-root'] = function (p) { return p.rootFirst ? cmp(Math.sqrt(p.b), p.r) : cmp(p.r, Math.sqrt(p.b)); };
ORACLE['u4-cmp-neg'] = function (p) {
  return p.form === 'roots' ? cmp(-Math.sqrt(p.a), -Math.sqrt(p.b)) : cmp(-p.n, -Math.sqrt(p.a));
};
ORACLE['u4-numberline'] = function (p) { return String(p.c + (p.point === 'P' ? 1 : -1) * Math.sqrt(p.p * p.p + p.q * p.q)); };
ORACLE['u4-cmp-shift'] = function (p) {
  var v = p.k + p.sgn * Math.sqrt(p.a);
  return p.rootFirst ? cmp(v, p.m) : cmp(p.m, v);
};
ORACLE['u4-cmp-both'] = function (p) { return cmp(p.k + p.sgn * Math.sqrt(p.a), p.k + p.sgn * Math.sqrt(p.b)); };
ORACLE['u4-count-int'] = function (p) {
  var c = 0; for (var n = -20; n <= 20; n++) if (-Math.sqrt(p.a) < n && n < Math.sqrt(p.b)) c++;
  return String(c);
};
function sqN(n) { var r = Math.round(Math.sqrt(n)); return r * r === n; }
var ZERO_NEG_TRUE = ['0의 제곱근은 0 하나이다.', '양수의 제곱근은 양수와 음수 두 개이다.'];
ORACLE['u1-pick-noroot'] = function (p) { return idx(p.items, function (it) { return oRational({ p: it.p, q: it.q }); }); };
ORACLE['u1-zero-neg'] = function (p) {
  var n = Math.sqrt(p.a);
  var truth = ZERO_NEG_TRUE.concat(['−' + p.a + '의 제곱근은 없다.', p.a + '의 제곱근은 ±' + n + '이다.']);
  var k = idx(p.choices, function (t) { return truth.indexOf(t) >= 0; });
  if (k.length !== 1) throw new Error('u1-zero-neg 참인 보기 ' + k.length + '개');
  return k[0];
};
ORACLE['u1-pythag'] = function (p) { return '√' + (p.form === 'legs' ? p.a * p.a + p.b * p.b : p.a * p.a - p.b * p.b); };
ORACLE['u2-min-natural'] = function (p) {
  for (var x = 1; x <= p.a; x++) {
    if (p.form === 'mul' && sqN(p.a * x)) return String(x);
    if (p.form === 'div' && p.a % x === 0 && sqN(p.a / x)) return String(x);
  }
};
ORACLE['u2-range-natural'] = function (p) {
  var c = 0; for (var x = 1; x <= 100; x++) { var r = Math.sqrt(x); if (r < p.n && (p.m === 0 || r > p.m)) c++; }
  return String(c);
};
ORACLE['u3-count-irr'] = function (p) { var c = 0; for (var n = 1; n <= p.N; n++) if (sqN(n) === (p.ask === 'rat')) c++; return String(c); };
ORACLE['u3-length'] = function (p) {
  var rat = p.form === 'square' ? sqN(p.k) : p.form === 'rect' ? sqN(p.a * p.a + p.b * p.b) : false;
  return rat ? 0 : 1;
};
function itemVal(it) { return it.d !== undefined ? it.d : it.c + it.s * Math.sqrt(it.k); }
ORACLE['u4-between'] = function (p) { return idx(p.items, function (it) { var v = itemVal(it); return p.m < v && v < p.n; }); };
ORACLE['u4-extreme'] = function (p) {
  var vals = p.items.map(itemVal), best = 0;
  vals.forEach(function (v, i) { if (p.ask === 'max' ? v > vals[best] : v < vals[best]) best = i; });
  return best;
};
function checkUnits(units) {
  units.forEach(function (unit) {
    [1, 2].forEach(function (stage) {
      GENERATORS[unit][stage].forEach(function (gen) {
        for (var i = 0; i < 500; i++) {
          var q = gen(Math.random);
          if (!ORACLE[q.type]) throw new Error('검산 없음: ' + q.type);
          var r = grade(q, ORACLE[q.type](q.params));
          if (r !== 'correct') throw new Error(q.type + ' ' + JSON.stringify(q.params) + ' → ' + r + ' (정답 ' + JSON.stringify(q.answer) + ')');
          if (!(q.prompt && q.hint && q.solution && q.key)) throw new Error(q.type + ' 빠진 항목');
        }
      });
    });
  });
}
test('소단원 1·2 생성 문제 정답 검산', function () { checkUnits([1, 2]); });
test('소단원 1·2 단계마다 유형 3개 이상', function () {
  [1, 2].forEach(function (u) { [1, 2].forEach(function (s) { eq(GENERATORS[u][s].length >= 3, true); }); });
});
test('소단원 3·4 생성 문제 정답 검산', function () { checkUnits([3, 4]); });
test('소단원 3·4 단계마다 유형 3개 이상', function () {
  [3, 4].forEach(function (u) { [1, 2].forEach(function (s) { eq(GENERATORS[u][s].length >= 3, true); }); });
});
test('모두 고르기는 정답이 1~3개', function () {
  [GENERATORS[3][1], GENERATORS[3][2]].forEach(function (gens) { gens.forEach(function (g) {
    for (var i = 0; i < 300; i++) { var q = g(Math.random); if (q.kind === 'multi' && q.type !== 'u3-classify') { if (q.answer.length < 1 || q.answer.length > 3) throw new Error(q.type + ' 정답 ' + q.answer.length + '개'); } }
  }); });
});
test('수직선 문제에 그림', function () {
  for (var i = 0; i < 20; i++) { var q = GENERATORS[4][1][2](Math.random); eq(q.type, 'u4-numberline'); eq(q.figure.indexOf('<svg') === 0, true); }
});
test('단계 안에서 같은 유형 이름이 겹치지 않음', function () {
  [1, 2, 3, 4].forEach(function (u) { [1, 2].forEach(function (s) {
    var types = GENERATORS[u][s].map(function (g) { return g(Math.random).type; });
    eq(types.length, Object.keys(types.reduce(function (o, t) { o[t] = 1; return o; }, {})).length);
  }); });
});

// ---------- Task 5: 고난도·점검 문제·개념 카드 ----------
// 선생님이 내용을 고칠 수 있으므로, 고정된 값이 아니라 "각 문제의 정답이 정답 처리되는가"를 봅니다.
function complete(q) { return Boolean(q.prompt && q.hint && q.solution && q.kind && q.answer !== undefined); }
test('고난도: 소단원마다 9문제, 정답은 정답 처리', function () {
  [1, 2, 3, 4].forEach(function (u) {
    eq(HARD[u].length, 9);
    eq(new Set(HARD[u].map(function (q) { return q.prompt + JSON.stringify(q.choices || ''); })).size, 9);
    HARD[u].forEach(function (q, i) {
      if (grade(q, q.answer) !== 'correct') throw new Error('고난도 ' + u + '-' + (i + 1));
      eq(complete(q), true);
    });
  });
});
test('점검: 36문제, 칸 순서, 같은 칸은 서로 다른 문제', function () {
  eq(UNIT_TEST.length, 36);
  UNIT_TEST.forEach(function (q, i) {
    eq([q.unit, q.level], [Math.floor(i / 9) + 1, ['기본', '발전', '고난도'][Math.floor(i / 3) % 3]]);
    if (i % 3 === 0) eq(new Set([0, 1, 2].map(function (k) { return UNIT_TEST[i + k].prompt + JSON.stringify(UNIT_TEST[i + k].choices || ''); })).size, 3);
  });
});
test('점검: 정답은 정답 처리', function () {
  UNIT_TEST.forEach(function (q, i) {
    if (grade(q, q.answer) !== 'correct') throw new Error('점검 ' + (i + 1));
    eq(complete(q), true);
  });
});
test('고칠 수 있는 내용은 content.js에서 온다', function () {
  eq(HARD, CONTENT.hard); eq(UNIT_TEST, CONTENT.unitTest); eq(CARDS, CONTENT.cards);
  eq(KEY_ANSWER, CONTENT.keyAnswer); eq(EXTRAS, CONTENT.extras);
});
test('점검은 소단원×수준 칸마다 3문제', function () {
  var seen = {};
  UNIT_TEST.forEach(function (q) { seen[q.unit + q.level] = (seen[q.unit + q.level] || 0) + 1; });
  [1, 2, 3, 4].forEach(function (u) { ['기본', '발전', '고난도'].forEach(function (l) { eq(seen[u + l], 3); }); });
});
test('개념 카드', function () {
  [1, 2, 3, 4].forEach(function (u) { eq(Boolean(CARDS[u].title && CARDS[u].points.length >= 1), true); });
});

// ---------- 교사 화면: 내용 검사·직렬화 ----------
function copy() { return JSON.parse(JSON.stringify(CONTENT)); }
test('지금 내용은 통과', function () { eq(validateContent(copy()), []); });
test('읽을 수 없는 정답', function () { var c = copy(); c.hard[1][0].answer = '√'; eq(validateContent(c).length, 1); eq(validateContent(c)[0].indexOf('고난도 1-1'), 0); });
test('근호 없이 문제에 근호 정답', function () { var c = copy(); c.hard[1][1].answer = '√4'; eq(validateContent(c).length, 1); });
test('종류를 바꾸고 옛 정답', function () { var c = copy(); c.hard[1][0].kind = 'choice'; c.hard[1][0].choices = ['1', '2']; eq(validateContent(c).length, 1); });
test('모두 고르기 중복·범위 밖', function () {
  var c = copy(); c.hard[3][1].answer = [0, 0]; eq(validateContent(c).length, 1);
  c.hard[3][1].answer = [9]; eq(validateContent(c).length, 1);
});
test('부등호 문제에 ○ 없음', function () { var c = copy(); c.unitTest[UNIT_TEST.findIndex(function (q) { return q.kind === 'compare'; })].prompt = '4와 √15를 비교하시오.'; eq(validateContent(c).length, 1); });
test('고난도 개수는 9', function () { var c = copy(); c.hard[1].push(c.hard[1][0]); eq(validateContent(c).length, 1); });
test('빈칸과 개수', function () {
  var c = copy(); c.cards[1].points = []; eq(validateContent(c).length, 1);
  c = copy(); c.hard[2].pop(); eq(validateContent(c).length, 1);
  c = copy(); c.extras[0].body = '  '; eq(validateContent(c).length, 1);
  c = copy(); c.unitTest[0].level = '발전'; eq(validateContent(c).length, 1);
});
test('왕복', function () { var c = copy(); c.hard[1][0].prompt = 'a<b "따옴표"\n;\n// END CONTENT'; eq(parseContent(serializeContent(c)), c); });
test('저장 파일도 전역 이름을 잇는다', function () { eq(serializeContent(copy()).indexOf('var HARD = CONTENT.hard') > 0, true); });
test('다른 형식', function () { var ok = false; try { parseContent('alert(1)'); } catch (e) { ok = true; } eq(ok, true); });

// ---------- 교사 화면: GitHub 연결·토큰 ----------
function fakeFetch(handlers, log) {
  return function (url, opt) {
    opt = opt || {}; log.push({ url: url, opt: opt });
    var r = handlers(url, opt);
    if (r.fail) return Promise.reject(new TypeError('network'));
    return Promise.resolve({ status: r.status || 200, ok: (r.status || 200) < 300, json: function () { return Promise.resolve(r.body); } });
  };
}
function codeOf(promise) { return promise.then(function () { return 'none'; }, function (e) { return e.code; }); }
testAsync('저장한 내용을 그대로 다시 읽음', function () {
  var c = copy(); c.cards[1].title = '한글 제목 0.3\u0307 √';
  var file = null, log = [];
  var repo = createRepo(fakeFetch(function (url, opt) {
    if (opt.method === 'PUT') { file = JSON.parse(opt.body).content; return { body: { content: { sha: 'sha2' } } }; }
    return { body: { sha: 'sha1', content: file.replace(/(.{60})/g, '$1\n'), encoding: 'base64' } };
  }, log), 'fake-token');
  return repo.save(c, 'sha1').then(function (r) {
    eq(r.sha, 'sha2');
    var body = JSON.parse(log[0].opt.body);
    eq([body.sha, body.branch], ['sha1', 'main']);
    return repo.load();
  }).then(function (r) {
    eq(r.content, c); eq(r.sha, 'sha1');
    eq(log.every(function (x) { return x.url.indexOf('https://api.github.com/') === 0; }), true);
    eq(log[0].opt.headers.Authorization, 'Bearer fake-token');
    eq(log[1].opt.cache, 'no-store');
  });
});
testAsync('오류 구분', function () {
  function with_(r) { return createRepo(fakeFetch(function () { return r; }, []), 't'); }
  return Promise.all([
    codeOf(with_({ status: 401, body: {} }).verify()),
    codeOf(with_({ status: 403, body: {} }).save(copy(), 's')),
    codeOf(with_({ status: 404, body: {} }).save(copy(), 's')),
    codeOf(with_({ status: 409, body: {} }).save(copy(), 's')),
    codeOf(with_({ status: 422, body: {} }).save(copy(), 's')),
    codeOf(with_({ fail: true }).load()),
    codeOf(with_({ body: { sha: 'x', content: btoa('hello') } }).load()),
    codeOf(with_({ body: { login: 'someone-else' } }).verify())
  ]).then(function (codes) { eq(codes, ['auth', 'forbidden', 'forbidden', 'conflict', 'conflict', 'network', 'format', 'forbidden']); });
});
testAsync('저장소 주인만 로그인', function () {
  return createRepo(fakeFetch(function () { return { body: { login: 'Y-W72' } }; }, []), 't').verify()
    .then(function (r) { eq(r.login, 'Y-W72'); });
});
function memStore() { var m = {}; return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = v; }, removeItem: function (k) { delete m[k]; }, m: m }; }
test('기억 안 함이면 창을 닫으면 사라지는 곳에만', function () {
  var s = memStore(), l = memStore();
  saveToken('abc', false, s, l); eq(Object.keys(l.m).length, 0); eq(loadToken(s, l), 'abc');
  saveToken('def', true, s, l); eq(loadToken(memStore(), l), 'def');
  clearToken(s, l); eq(loadToken(s, l), null);
});

// ---------- 교사 화면: 저장 버튼 ----------
testAsync('저장 중에 다시 눌러도 한 번만', function () {
  var count = 0, done;
  var saver = buildSaver({ save: function () { count++; return new Promise(function (r) { done = r; }); } });
  var first = saver({}, 's'), second = saver({}, 's');
  eq(second, null); eq(count, 1);
  done({ sha: 'n' });
  return first.then(function () { var third = saver({}, 'n'); eq(count, 2); done({ sha: 'm' }); return third; });
});

// ---------- 무작위 뽑기·기록 ----------
function seededRng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
test('고난도: 9개 중 서로 다른 3개, 바로 전 조합은 피함', function () {
  var rng = seededRng(7);
  for (var i = 0; i < 200; i++) {
    var p = pickHard(9, [0, 1, 2], rng);
    eq(p.length, 3); eq(p[0] < p[1] && p[1] < p[2], true); eq(p[2] < 9, true);
    if (p.join() === '0,1,2') throw new Error('같은 조합');
  }
  eq(pickHard(3, [0, 1, 2], rng), [0, 1, 2]);
  eq(pickHard(9, null, rng).length, 3);
});
test('점검: 12칸에서 한 문제씩', function () {
  var list = [];
  [1, 2, 3, 4].forEach(function (u) { ['기본', '발전', '고난도'].forEach(function (l) { for (var k = 0; k < 3; k++) list.push({ unit: u, level: l }); }); });
  var rng = seededRng(3), seenOther = false;
  for (var i = 0; i < 50; i++) {
    var picks = pickTest(list, rng), slots = {};
    eq(picks.length, 12);
    picks.forEach(function (k, n) { slots[list[k].unit + list[k].level] = 1; eq(list[k].unit, Math.floor(n / 3) + 1); });
    eq(Object.keys(slots).length, 12);
    if (picks.some(function (k) { return k % 3 !== 0; })) seenOther = true;
  }
  eq(seenOther, true);
});
test('점검 기록: 새 형식과 예전 형식', function () {
  var r = []; for (var i = 0; i < 12; i++) r.push(i % 2 === 0);
  eq(testRecord({ test: null }), null);
  eq(testRecord({ test: r }), { picks: null, results: r });
  eq(testRecord({ test: { picks: [0], results: [true] } }), { picks: [0], results: [true] });
  function st(v) { return { getItem: function () { return JSON.stringify(v); } }; }
  eq(loadProgress(st({ units: {}, test: { picks: [1], results: [false] }, hardLast: { 1: [0, 4, 8] } })).hardLast, { 1: [0, 4, 8] });
  eq(loadProgress(st({ units: {}, test: r })).test, r);
  eq(loadProgress(st({ units: {}, test: { picks: 'x' } })).test, null);
});

// ---------- 교과서 대조로 더한 기초 유형 ----------
test('새 기초 유형 9개가 단계에 들어 있음', function () {
  var types = {};
  [1, 2, 3, 4].forEach(function (u) { [1, 2].forEach(function (s) { GENERATORS[u][s].forEach(function (g) { types[g(Math.random).type] = u + '-' + s; }); }); });
  eq([types['u1-pick-noroot'], types['u1-zero-neg'], types['u1-pythag'], types['u2-min-natural'], types['u2-range-natural'],
      types['u3-count-irr'], types['u3-length'], types['u4-between'], types['u4-extreme']],
     ['1-1', '1-1', '1-2', '2-2', '2-2', '3-2', '3-1', '4-1', '4-2']);
});
test('경계값: 가장 작은 자연수, 무리수 개수', function () {
  eq([squareFreePart(12), squareFreePart(18), squareFreePart(48), squareFreePart(72), squareFreePart(50)], [3, 2, 3, 2, 2]);
  eq([countIrrational(16), countIrrational(10), countIrrational(1)], [12, 7, 0]);
});
test('새 유형: 보기 중복 없음, 고를 정답 있음', function () {
  ['u1-pick-noroot', 'u1-zero-neg', 'u3-length', 'u4-between', 'u4-extreme'].forEach(function (t) {
    var gen = null;
    [1, 2, 3, 4].forEach(function (u) { [1, 2].forEach(function (s) { GENERATORS[u][s].forEach(function (g) { if (g(Math.random).type === t) gen = g; }); }); });
    for (var i = 0; i < 500; i++) {
      var q = gen(Math.random);
      eq(new Set(q.choices).size, q.choices.length);
      if (q.kind === 'multi' && (q.answer.length < 1 || q.answer.length > 3)) throw new Error(t + ' 정답 ' + q.answer.length + '개');
    }
  });
});

// ---------- 읽을거리·생각해 볼 것·참고 논문 ----------
test('읽을거리 11, 생각해 볼 것 6, 논문 7', function () {
  eq([EXTRAS.length, CONTENT.thinks.length, CONTENT.papers.length], [11, 6, 7]);
  CONTENT.thinks.forEach(function (t) { eq(Boolean(t.question && t.guide), true); });
  CONTENT.papers.forEach(function (x) { eq(Boolean(x.cite && x.note) && x.url.indexOf('https://') === 0, true); });
});
test('생각해 볼 것·논문 검사', function () {
  var c = copy(); c.thinks[0].guide = ' '; eq(validateContent(c).length, 1);
  c = copy(); c.papers[0].url = 'javascript:alert(1)'; eq(validateContent(c).length, 1);
  c = copy(); c.papers.pop(); eq(validateContent(c), []);          // 논문 수는 자유
  c = copy(); c.thinks.pop(); eq(validateContent(c).length, 1);
});
test('논문 목록 화면은 글자를 이스케이프', function () {
  var h = paperListHtml([{ cite: '<b>제목</b>', url: 'https://example.org/?a=1&b=2', note: 'x < y' }]);
  eq(h.indexOf('<b>제목') < 0, true); eq(h.indexOf('rel="noopener"') > 0, true); eq(h.indexOf('&amp;b=2') > 0, true);
});

// ---------- 결과 표시 (항상 마지막) ----------
window.addEventListener('load', function () {
  Promise.all(__pending).then(function () {
  document.getElementById('summary').textContent = '통과 ' + __passed + ' / 실패 ' + __failed.length;
  var ol = document.getElementById('failures');
  __failed.forEach(function (f) { var li = document.createElement('li'); li.textContent = f; ol.appendChild(li); });
  });
});
