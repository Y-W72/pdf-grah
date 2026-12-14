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
test('수식 표시', function () {
  eq(renderMath('√(5)').indexOf('class="root"') >= 0, true);
  eq(renderMath('{3/5}').indexOf('class="frac"') >= 0, true);
  eq(renderMath('a<b').indexOf('<b') >= 0, false);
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

// ---------- 결과 표시 (항상 마지막) ----------
window.addEventListener('load', function () {
  document.getElementById('summary').textContent = '통과 ' + __passed + ' / 실패 ' + __failed.length;
  var ol = document.getElementById('failures');
  __failed.forEach(function (f) { var li = document.createElement('li'); li.textContent = f; ol.appendChild(li); });
});
