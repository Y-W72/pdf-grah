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

// ---------- 결과 표시 (항상 마지막) ----------
window.addEventListener('load', function () {
  document.getElementById('summary').textContent = '통과 ' + __passed + ' / 실패 ' + __failed.length;
  var ol = document.getElementById('failures');
  __failed.forEach(function (f) { var li = document.createElement('li'); li.textContent = f; ol.appendChild(li); });
});
