/* 문제 모음 — 자동 생성기(①②), 고난도(③), 중단원 점검, 개념 카드, 읽기 자료
 * 수식 표기: 근호 √5 또는 √(…), 분수 {분자/분모}, 제곱 ², 빼기 −
 */

/* ---------- 도우미 ---------- */
function randInt(rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); }
function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
function shuffle(rng, arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
function isSquare(n) { var r = Math.round(Math.sqrt(n)); return r * r === n; }
function nonSquare(rng, a, b) { var n; do { n = randInt(rng, a, b); } while (isSquare(n)); return n; }
// 소수를 깔끔한 문자열로 (음수는 −)
function fmt(v) { return String(parseFloat(v.toFixed(6))).replace('-', '−'); }
// 기약분수 문자열: 화면용 {p/q}, 답용 p/q
function fracText(p, q) { var g = gcd(p, q); p /= g; q /= g; return q === 1 ? String(p) : '{' + p + '/' + q + '}'; }
function fracAns(p, q) { var g = gcd(p, q); p /= g; q /= g; return q === 1 ? String(p) : p + '/' + q; }
// 근호 안의 수: 자연수 2~30 또는 기약분수 p/q
function radicand(rng) {
  if (rng() < 0.7) { var n = randInt(rng, 2, 30); return { text: String(n), value: n, ans: String(n) }; }
  var p, q;
  do { p = randInt(rng, 1, 9); q = randInt(rng, 2, 9); } while (p === q || gcd(p, q) !== 1);
  return { text: '{' + p + '/' + q + '}', value: p / q, ans: p + '/' + q };
}
function rootOf(t) { return t.charAt(0) === '{' ? '√(' + t + ')' : '√' + t; }
function neg(s) { return '−' + s; }
function make(type, params, q) {
  q.type = type; q.params = params;
  q.key = type + ':' + JSON.stringify(q.keyParams || params);
  delete q.keyParams;
  return q;
}

/* ---------- 소단원 1: 제곱근의 뜻 ---------- */
function genU1RootInt(rng) {
  var n = randInt(rng, 2, 15), a = n * n;
  return make('u1-root-int', { a: a }, {
    prompt: a + '의 제곱근을 구하시오.', kind: 'input', answer: '±' + n, noRoot: true,
    hint: '음의 제곱근도 있어요. 제곱해서 ' + a + '이 되는 수는 두 개입니다.',
    solution: n + '² = ' + a + ', (−' + n + ')² = ' + a + ' 이므로 ' + a + '의 제곱근은 ±' + n
  });
}
function genU1NoRoot(rng) {
  var n = randInt(rng, 2, 15), a = n * n, sign = rng() < 0.5 ? 1 : -1;
  var expr = (sign < 0 ? '−' : '') + '√' + a;
  return make('u1-noroot', { a: a, sign: sign }, {
    prompt: '다음 수를 근호를 사용하지 않고 나타내시오.\n' + expr, kind: 'input',
    answer: (sign < 0 ? '−' : '') + n, noRoot: true,
    hint: '√' + a + '는 ' + a + '의 양의 제곱근 하나만 뜻해요.' + (sign < 0 ? ' 앞의 −는 그대로 붙습니다.' : ''),
    solution: '√' + a + ' = ' + n + ' 이므로 ' + expr + ' = ' + (sign < 0 ? '−' : '') + n
  });
}
function genU1RadicalSign(rng) {
  var a = nonSquare(rng, 2, 50), which = rng() < 0.5 ? '양' : '음';
  return make('u1-radical-sign', { a: a, which: which }, {
    prompt: a + '의 ' + which + '의 제곱근을 근호를 사용하여 나타내시오.', kind: 'input',
    answer: (which === '양' ? '' : '−') + '√' + a,
    hint: a + '의 양의 제곱근은 √' + a + ', 음의 제곱근은 −√' + a + ' 이에요.',
    solution: a + '의 ' + which + '의 제곱근 → ' + (which === '양' ? '' : '−') + '√' + a
  });
}
function genU1RootFrac(rng) {
  if (rng() < 0.5) {
    var p, q;
    do { p = randInt(rng, 1, 9); q = randInt(rng, 2, 9); } while (p === q || gcd(p, q) !== 1);
    var t = '{' + p * p + '/' + q * q + '}';
    return make('u1-root-frac', { value: (p * p) / (q * q) }, {
      prompt: t + '의 제곱근을 구하시오.', kind: 'input', answer: '±' + p + '/' + q, noRoot: true,
      hint: '분자와 분모를 각각 제곱해서 ' + t + '이 되는 분수를 찾아요. 음의 제곱근도 잊지 마세요.',
      solution: '({' + p + '/' + q + '})² = ' + t + ' 이므로 제곱근은 ±{' + p + '/' + q + '}'
    });
  }
  var k = pick(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12]), v = (k * k) / 100;
  return make('u1-root-frac', { value: v }, {
    prompt: fmt(v) + '의 제곱근을 구하시오.', kind: 'input', answer: '±' + fmt(k / 10), noRoot: true,
    hint: '제곱해서 ' + fmt(v) + '이 되는 소수를 찾아요. 예: 0.3² = 0.09',
    solution: fmt(k / 10) + '² = ' + fmt(v) + ' 이므로 제곱근은 ±' + fmt(k / 10)
  });
}
function genU1Which(rng) {
  var a = nonSquare(rng, 2, 30), ask = rng() < 0.5 ? 'of' : 'named';
  var choices = shuffle(rng, ['±√' + a, '√' + a, '−√' + a, a + '²']);
  var right = ask === 'of' ? '±√' + a : '√' + a;
  return make('u1-which', { a: a, ask: ask, choices: choices }, {
    keyParams: { a: a, ask: ask },
    prompt: (ask === 'of' ? '「' + a + '의 제곱근」' : '「제곱근 ' + a + '」') + '을 바르게 나타낸 것은?',
    kind: 'choice', choices: choices, answer: choices.indexOf(right),
    hint: '「' + a + '의 제곱근」은 두 개(±√' + a + '), 「제곱근 ' + a + '」는 √' + a + ' 하나예요.',
    solution: (ask === 'of' ? a + '의 제곱근 = ±√' + a : '제곱근 ' + a + ' = √' + a)
  });
}
function genU1RootOfRoot(rng) {
  var k = randInt(rng, 2, 6), a = Math.pow(k, 4);
  return make('u1-root-of-root', { a: a }, {
    prompt: '√' + a + '의 제곱근을 구하시오.', kind: 'input', answer: '±' + k, noRoot: true,
    hint: '먼저 √' + a + '를 계산하세요. √' + a + ' = ' + k * k + ' 입니다.',
    solution: '√' + a + ' = ' + k * k + ' 이고, ' + k * k + '의 제곱근은 ±' + k
  });
}

/* ---------- 소단원 2: 제곱근의 성질 ---------- */
function genU2SqPos(rng) {
  var r = radicand(rng), e = '(' + rootOf(r.text) + ')²';
  return make('u2-sq-pos', { value: r.value }, {
    prompt: '다음 값을 구하시오.\n' + e, kind: 'input', answer: r.ans, noRoot: true,
    hint: 'a > 0일 때 (√a)² = a 예요.', solution: e + ' = ' + r.text
  });
}
function genU2SqNeg(rng) {
  var r = radicand(rng), outerNeg = rng() < 0.5;
  var e = outerNeg ? '−(' + rootOf(r.text) + ')²' : '(−' + rootOf(r.text) + ')²';
  return make('u2-sq-neg', { value: r.value, outerNeg: outerNeg }, {
    prompt: '다음 값을 구하시오.\n' + e, kind: 'input', answer: (outerNeg ? '−' : '') + r.ans, noRoot: true,
    hint: outerNeg ? '−(√a)²은 (√a)²에 −를 붙인 것이에요.' : '(−√a)²은 −√a를 두 번 곱한 것이라 양수예요.',
    solution: e + ' = ' + (outerNeg ? '−' : '') + r.text
  });
}
function smallValue(rng) {
  if (rng() < 0.7) { var n = randInt(rng, 2, 30); return { t: String(n), v: n }; }
  var k = randInt(rng, 1, 9); return { t: fmt(k / 10), v: k / 10 };
}
function genU2RootSq(rng) {
  var s = smallValue(rng), n = rng() < 0.5;
  var e = (n ? '−' : '') + '√(' + s.t + '²)';
  return make('u2-root-sq', { value: s.v, neg: n }, {
    prompt: '다음 값을 구하시오.\n' + e, kind: 'input', answer: (n ? '−' : '') + s.t, noRoot: true,
    hint: 'a > 0일 때 √(a²) = a 예요.', solution: e + ' = ' + (n ? '−' : '') + s.t
  });
}
function genU2RootNegSq(rng) {
  var s = smallValue(rng), n = rng() < 0.5;
  var e = (n ? '−' : '') + '√((−' + s.t + ')²)';
  return make('u2-root-negsq', { value: s.v, neg: n }, {
    prompt: '다음 값을 구하시오.\n' + e, kind: 'input', answer: (n ? '−' : '') + s.t, noRoot: true,
    hint: '(−' + s.t + ')² = ' + fmt(s.v * s.v) + ' 이고, 근호는 양의 제곱근이에요. √((−a)²) = a (−a가 아니에요!)',
    solution: '√((−' + s.t + ')²) = √' + fmt(s.v * s.v) + ' = ' + s.t + ' 이므로 ' + e + ' = ' + (n ? '−' : '') + s.t
  });
}
function genU2AddSub(rng) {
  var a = randInt(rng, 2, 15), b = randInt(rng, 2, 15), op = rng() < 0.5 ? '+' : '-';
  var e = '√(' + a + '²) ' + (op === '+' ? '+' : '−') + ' √((−' + b + ')²)';
  return make('u2-addsub', { a: a, b: b, op: op }, {
    prompt: '다음을 계산하시오.\n' + e, kind: 'input', answer: fmt(op === '+' ? a + b : a - b), noRoot: true,
    hint: '√((−' + b + ')²) = ' + b + ' 예요. 각각 먼저 계산한 뒤 더하거나 빼세요.',
    solution: a + ' ' + (op === '+' ? '+' : '−') + ' ' + b + ' = ' + fmt(op === '+' ? a + b : a - b)
  });
}
function genU2MulDiv(rng) {
  var a, b, e, ans, sol;
  if (rng() < 0.5) {
    a = randInt(rng, 2, 9); do { b = randInt(rng, 1, 9); } while (b === a);
    var fr = fracText(b, a);
    e = '√((−' + a + ')²) × (' + rootOf(fr) + ')²';
    ans = String(b); sol = a + ' × ' + fr + ' = ' + b;
    return make('u2-muldiv', { a: a, b: b, form: 'mul' }, {
      prompt: '다음을 계산하시오.\n' + e, kind: 'input', answer: ans, noRoot: true,
      hint: '√((−a)²) = a, (√b)² = b 를 먼저 쓰세요.', solution: sol
    });
  }
  a = randInt(rng, 2, 15); do { b = randInt(rng, 2, 9); } while (b === a);
  e = '√((−' + a + ')²) ÷ √(' + b + '²)';
  return make('u2-muldiv', { a: a, b: b, form: 'div' }, {
    prompt: '다음을 계산하시오.\n' + e, kind: 'input', answer: fracAns(a, b), noRoot: true,
    hint: '√((−' + a + ')²) = ' + a + ', √(' + b + '²) = ' + b + ' 예요.',
    solution: a + ' ÷ ' + b + ' = ' + fracText(a, b)
  });
}
function genU2CmpRoots(rng) {
  var x, y, A, B;
  if (rng() < 0.6) {
    x = randInt(rng, 2, 30); do { y = randInt(rng, 2, 30); } while (y === x);
    A = '√' + x; B = '√' + y;
  } else {
    var p = randInt(rng, 2, 9), q; do { q = randInt(rng, 2, 9); } while (q === p);
    x = 1 / p; y = 1 / q; A = '√({1/' + p + '})'; B = '√({1/' + q + '})';
  }
  var ans = x < y ? '<' : '>';
  return make('u2-cmp-roots', { x: x, y: y }, {
    prompt: '두 수의 대소를 비교하시오.\n' + A + ' ○ ' + B, kind: 'compare', answer: ans,
    hint: 'a > 0, b > 0일 때 a < b 이면 √a < √b 예요. 근호 안의 수를 비교하세요.',
    solution: A + ' ' + ans + ' ' + B
  });
}
function genU2CmpMixed(rng) {
  var n = randInt(rng, 2, 9), a;
  do { a = randInt(rng, Math.max(2, n * n - 5), n * n + 5); } while (a === n * n);
  var rootFirst = rng() < 0.5, ans = rootFirst ? (a < n * n ? '<' : '>') : (a < n * n ? '>' : '<');
  var A = rootFirst ? '√' + a : String(n), B = rootFirst ? String(n) : '√' + a;
  return make('u2-cmp-mixed', { n: n, a: a, rootFirst: rootFirst }, {
    prompt: '두 수의 대소를 비교하시오.\n' + A + ' ○ ' + B, kind: 'compare', answer: ans,
    hint: n + ' = √' + n * n + ' 으로 바꾸어 근호 안의 수를 비교해요.',
    solution: n + ' = √' + n * n + ' 이므로 ' + A + ' ' + ans + ' ' + B
  });
}

var GENERATORS = {
  1: { 1: [genU1RootInt, genU1NoRoot, genU1RadicalSign], 2: [genU1RootFrac, genU1Which, genU1RootOfRoot] },
  2: { 1: [genU2SqPos, genU2SqNeg, genU2RootSq, genU2RootNegSq], 2: [genU2AddSub, genU2MulDiv, genU2CmpRoots, genU2CmpMixed] }
};
