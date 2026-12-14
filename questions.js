/* 문제 생성기 — 자동 생성(①②)과 지오지브라 안내. 고칠 수 있는 내용은 content.js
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
    hint: '음의 제곱근도 있어요. 제곱한 값이 ' + a + '인 수는 두 개입니다.',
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
      hint: '분자와 분모를 각각 제곱한 값이 ' + t + '인 분수를 찾아요. 음의 제곱근도 잊지 마세요.',
      solution: '({' + p + '/' + q + '})² = ' + t + ' 이므로 제곱근은 ±{' + p + '/' + q + '}'
    });
  }
  var k = pick(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12]), v = (k * k) / 100;
  return make('u1-root-frac', { value: v }, {
    prompt: fmt(v) + '의 제곱근을 구하시오.', kind: 'input', answer: '±' + fmt(k / 10), noRoot: true,
    hint: '제곱한 값이 ' + fmt(v) + '인 소수를 찾아요. 예: 0.3² = 0.09',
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

/* ---------- 소단원 3: 무리수와 실수 ---------- */
var DOT = '̇';   // 순환마디 점
function isRatio(p, q) { var g = gcd(p, q); return isSquare(p / g) && isSquare(q / g); }
// ±√(p/q)+add 꼴의 수 하나. rational: 유리수가 되게 할지
function rootItem(rng, rational) {
  var form = pick(rng, ['int', 'int', 'frac', 'dec']), p, q, inner, a, b;
  if (form === 'int') {
    if (rational) { a = randInt(rng, 2, 12); p = a * a; } else p = nonSquare(rng, 2, 50);
    q = 1; inner = String(p);
  } else if (form === 'frac') {
    do { a = randInt(rng, 1, 9); b = randInt(rng, 2, 9); } while (a === b || gcd(a, b) !== 1 || (!rational && isSquare(a) && isSquare(b)));
    if (rational) { p = a * a; q = b * b; } else { p = a; q = b; }
    inner = '{' + p + '/' + q + '}';
  } else {
    if (rational) { a = pick(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12]); p = a * a; q = 100; inner = fmt(p / 100); }
    else { p = randInt(rng, 1, 9); q = 10; inner = fmt(p / 10); }
  }
  var sign = rng() < 0.3 ? -1 : 1, add = rng() < 0.25 ? pick(rng, [-3, -2, -1, 1, 2, 3]) : 0;
  var text = (sign < 0 ? '−' : '') + rootOf(inner) + (add > 0 ? ' + ' + add : add < 0 ? ' − ' + (-add) : '');
  return { p: p, q: q, sign: sign, add: add, text: text };
}
function distinctTexts(list) {
  var seen = {};
  return list.every(function (x) { if (seen[x.text]) return false; seen[x.text] = 1; return true; });
}
function itemParams(it) { return { p: it.p, q: it.q, sign: it.sign, add: it.add }; }

function genU3PickIrr(rng) {
  var items, nIrr = randInt(rng, 1, 3);
  do {
    items = [];
    for (var i = 0; i < 4; i++) { var irr = i < nIrr, it = rootItem(rng, !irr); it.irr = irr; items.push(it); }
    items = shuffle(rng, items);
  } while (!distinctTexts(items));
  var answer = []; items.forEach(function (it, i) { if (it.irr) answer.push(i); });
  return make('u3-pick-irr', { items: items.map(itemParams) }, {
    prompt: '다음 중 무리수를 모두 고르시오.', kind: 'multi',
    choices: items.map(function (it) { return it.text; }), answer: answer,
    hint: '근호 안의 수가 유리수의 제곱이면 근호를 없앨 수 있어 유리수예요. 예: √({4/9}) = {2/3}',
    solution: items.map(function (it) { return it.text + ' → ' + (it.irr ? '무리수' : '유리수'); }).join('\n')
  });
}

var PI_TEXTS = ['π', 'π + 1', '2π', '{π/2}', 'π − 3'];
function repText(rng) {
  var ip = randInt(rng, 0, 3), len = rng() < 0.5 ? 1 : 2, d1 = randInt(rng, 1, 9), d2;
  if (len === 1) return ip + '.' + d1 + DOT;
  do { d2 = randInt(rng, 0, 9); } while (d2 === d1);
  return ip + '.' + d1 + DOT + d2 + DOT;
}
function genU3PickRat(rng) {
  var items, nRat = randInt(rng, 1, 3);
  do {
    items = [];
    for (var i = 0; i < 4; i++) {
      var it;
      if (i < nRat) {
        var cat = pick(rng, ['rep', 'frac', 'root']);
        if (cat === 'rep') it = { cat: 'rep', text: repText(rng) };
        else if (cat === 'frac') { var a, b; do { a = randInt(rng, 1, 9); b = randInt(rng, 2, 9); } while (gcd(a, b) !== 1); it = { cat: 'frac', text: (rng() < 0.3 ? '−' : '') + '{' + a + '/' + b + '}' }; }
        else { it = rootItem(rng, true); it.cat = 'root'; }
        it.rat = true;
      } else {
        if (rng() < 0.4) it = { cat: 'pi', text: pick(rng, PI_TEXTS) };
        else { it = rootItem(rng, false); it.cat = 'root'; }
        it.rat = false;
      }
      items.push(it);
    }
    items = shuffle(rng, items);
  } while (!distinctTexts(items));
  var answer = []; items.forEach(function (it, i) { if (it.rat) answer.push(i); });
  return make('u3-pick-rat', { items: items.map(function (it) { return it.cat === 'root' ? { cat: 'root', p: it.p, q: it.q, sign: it.sign, add: it.add } : { cat: it.cat }; }) }, {
    keyParams: { t: items.map(function (it) { return it.text; }) },
    prompt: '다음 중 유리수를 모두 고르시오.', kind: 'multi',
    choices: items.map(function (it) { return it.text; }), answer: answer,
    hint: '순환소수와 분수는 유리수, π는 무리수예요. 근호는 없앨 수 있는지 확인하세요.',
    solution: items.map(function (it) { return it.text + ' → ' + (it.rat ? '유리수' : '무리수'); }).join('\n')
  });
}

function decItem(rng, cat) {
  var ip = randInt(rng, 0, 3), d = randInt(rng, 1, 9), e;
  if (cat === 'fin') return { cat: cat, text: ip + '.' + randInt(rng, 1, 9) + d };
  if (cat === 'rep') {
    do { e = randInt(rng, 0, 9); } while (e === d);
    var r = '' + d + e;
    return { cat: cat, text: ip + '.' + r + r + r + '… (' + r + ' 반복)' };
  }
  var kind = randInt(rng, 0, 2);
  if (kind === 0) return { cat: cat, text: ip + '.' + d + '0' + d + '00' + d + '000' + d + '… (0이 하나씩 늘어남)' };
  if (kind === 1) return { cat: cat, text: ip + '.' + '123456789101112… (자연수를 차례로 이어 씀)' };
  return { cat: cat, text: ip + '.' + d + randInt(rng, 0, 9) + randInt(rng, 0, 9) + randInt(rng, 0, 9) + '… (순환하지 않는 무한소수)' };
}
function genU3PickDec(rng) {
  var items, nIrr = randInt(rng, 1, 3);
  do {
    items = [];
    for (var i = 0; i < 4; i++) items.push(decItem(rng, i < nIrr ? 'nonrep' : pick(rng, ['fin', 'rep'])));
    items = shuffle(rng, items);
  } while (!distinctTexts(items));
  var answer = []; items.forEach(function (it, i) { if (it.cat === 'nonrep') answer.push(i); });
  var name = { fin: '유한소수 → 유리수', rep: '순환소수 → 유리수', nonrep: '순환소수가 아닌 무한소수 → 무리수' };
  return make('u3-pick-dec', { items: items.map(function (it) { return { cat: it.cat }; }) }, {
    keyParams: { t: items.map(function (it) { return it.text; }) },
    prompt: '다음 중 무리수를 모두 고르시오.', kind: 'multi',
    choices: items.map(function (it) { return it.text; }), answer: answer,
    hint: '유한소수와 순환소수는 유리수, 순환소수가 아닌 무한소수는 무리수예요.',
    solution: items.map(function (it) { return it.text + ' : ' + name[it.cat]; }).join('\n')
  });
}

var CLASSES = ['정수', '유리수', '무리수', '실수'];
function genU3Classify(rng) {
  var it = rootItem(rng, rng() < 0.6), rat = isRatio(it.p, it.q);
  var v = it.sign * Math.sqrt(it.p / it.q) + it.add, integer = rat && Math.abs(v - Math.round(v)) < 1e-9;
  var answer = []; if (integer) answer.push(0); answer.push(rat ? 1 : 2); answer.push(3);
  return make('u3-classify', { item: itemParams(it) }, {
    prompt: '수 ' + it.text + ' 가 속하는 것을 모두 고르시오.', kind: 'multi', choices: CLASSES, answer: answer,
    hint: '먼저 근호를 없앨 수 있는지 보세요. 유리수와 무리수는 모두 실수예요.',
    solution: it.text + (rat ? ' = ' + fmt(v) + ' → ' + (integer ? '정수, 유리수, 실수' : '유리수, 실수') : ' → 무리수, 실수')
  });
}

var STATEMENTS = [
  { t: '순환소수가 아닌 무한소수는 무리수이다.', ok: true },
  { t: '유리수와 무리수를 통틀어 실수라고 한다.', ok: true },
  { t: '무리수는 (정수)/(0이 아닌 정수) 꼴로 나타낼 수 없다.', ok: true },
  { t: '모든 유한소수는 유리수이다.', ok: true },
  { t: '유리수와 무리수의 합은 무리수이다.', ok: true },
  { t: '0은 유리수이다.', ok: true },
  { t: '무한소수는 모두 무리수이다.', ok: false, why: '순환소수도 무한소수지만 유리수예요.' },
  { t: '근호를 사용하여 나타낸 수는 모두 무리수이다.', ok: false, why: '√4 = 2처럼 유리수인 것도 있어요.' },
  { t: '순환소수는 무리수이다.', ok: false, why: '순환소수는 분수로 나타낼 수 있어 유리수예요.' },
  { t: '무리수는 수직선 위에 나타낼 수 없다.', ok: false, why: '√2처럼 무리수도 수직선 위의 점에 대응해요.' },
  { t: '두 무리수의 합은 항상 무리수이다.', ok: false, why: '√2 + (−√2) = 0은 유리수예요.' },
  { t: '정수가 아닌 유리수는 모두 무한소수이다.', ok: false, why: '0.5처럼 유한소수인 것도 있어요.' }
];
function genU3Statements(rng) {
  var nTrue = randInt(rng, 1, 3);
  var trues = shuffle(rng, STATEMENTS.filter(function (s) { return s.ok; })).slice(0, nTrue);
  var falses = shuffle(rng, STATEMENTS.filter(function (s) { return !s.ok; })).slice(0, 4 - nTrue);
  var list = shuffle(rng, trues.concat(falses));
  var answer = []; list.forEach(function (s, i) { if (s.ok) answer.push(i); });
  return make('u3-statements', { texts: list.map(function (s) { return s.t; }) }, {
    prompt: '다음 중 옳은 것을 모두 고르시오.', kind: 'multi', choices: list.map(function (s) { return s.t; }), answer: answer,
    hint: '"모두", "항상"이 들어간 문장은 반례가 하나라도 있는지 찾아보세요.',
    solution: list.map(function (s) { return (s.ok ? '○ ' : '× ') + s.t + (s.ok ? '' : ' — ' + s.why); }).join('\n')
  });
}

function sqrt3(x) { return (Math.round(Math.sqrt(x) * 1000) / 1000).toFixed(3); }
function genU3Table(rng) {
  var big = rng() < 0.5, row = big ? randInt(rng, 11, 98) : randInt(rng, 11, 98) / 10, c = randInt(rng, 0, 9);
  var x = big ? parseFloat((row + c / 10).toFixed(1)) : parseFloat((row + c / 100).toFixed(2));
  var xText = big ? x.toFixed(1) : x.toFixed(2);
  var c0 = Math.min(Math.max(c - 2, 0), 5), cols = [c0, c0 + 1, c0 + 2, c0 + 3, c0 + 4];
  var rows = big ? [row - 1, row, row + 1] : [row - 0.1, row, row + 0.1];
  var html = '<table class="sqtable"><tr><th>수</th>' + cols.map(function (k) { return '<th>' + k + '</th>'; }).join('') + '</tr>';
  rows.forEach(function (r) {
    html += '<tr><th>' + (big ? r : r.toFixed(1)) + '</th>' + cols.map(function (k) {
      return '<td>' + sqrt3(parseFloat((big ? r + k / 10 : r + k / 100).toFixed(2))) + '</td>';
    }).join('') + '</tr>';
  });
  html += '</table>';
  var rowText = big ? String(row) : row.toFixed(1);
  return make('u3-table', { x: x }, {
    prompt: '아래 제곱근표를 이용하여 √' + xText + ' 의 어림값을 구하시오.', figure: html,
    kind: 'input', answer: sqrt3(x),
    hint: '왼쪽 「수」 열에서 ' + rowText + ', 위쪽 줄에서 숫자 ' + c + ' 을 찾아 만나는 칸을 읽어요.',
    solution: rowText + '의 가로줄과 ' + c + '의 세로줄이 만나는 곳 → √' + xText + ' = ' + sqrt3(x)
  });
}

/* ---------- 소단원 4: 실수의 대소 관계 ---------- */
function genU4CmpIntRoot(rng) {
  var r, b, rText, bText;
  if (rng() < 0.6) {
    r = randInt(rng, 2, 6);
    do { b = randInt(rng, Math.max(2, r * r - 4), r * r + 4); } while (b === r * r);
    rText = String(r); bText = String(b);
  } else {
    r = randInt(rng, 1, 9) / 10; b = randInt(rng, 1, 9) / 10; rText = fmt(r); bText = fmt(b);
  }
  var rootFirst = rng() < 0.5, A = rootFirst ? '√' + bText : rText, B = rootFirst ? rText : '√' + bText;
  var bigger = Math.sqrt(b) > r ? 'root' : 'num';
  var ans = (bigger === 'root') === rootFirst ? '>' : '<';
  return make('u4-cmp-int-root', { r: r, b: b, rootFirst: rootFirst }, {
    prompt: '두 수의 대소를 비교하시오.\n' + A + ' ○ ' + B, kind: 'compare', answer: ans,
    hint: rText + ' = √' + fmt(r * r) + ' 으로 바꾸어 근호 안의 수를 비교해요.',
    solution: rText + ' = √' + fmt(r * r) + ' 이므로 ' + A + ' ' + ans + ' ' + B
  });
}
function genU4CmpNeg(rng) {
  var a, b, n, ans, A, B, params, sol;
  if (rng() < 0.5) {
    a = randInt(rng, 2, 30); do { b = randInt(rng, 2, 30); } while (b === a);
    A = '−√' + a; B = '−√' + b; ans = a < b ? '>' : '<';
    params = { form: 'roots', a: a, b: b };
    sol = '√' + Math.min(a, b) + ' < √' + Math.max(a, b) + ' 이므로 ' + A + ' ' + ans + ' ' + B;
  } else {
    n = randInt(rng, 2, 6); do { a = randInt(rng, Math.max(2, n * n - 4), n * n + 4); } while (a === n * n);
    A = '−' + n; B = '−√' + a; ans = a < n * n ? '<' : '>';
    params = { form: 'int', n: n, a: a };
    sol = n + ' = √' + n * n + ' 이고 음수끼리는 절댓값이 큰 수가 작으므로 ' + A + ' ' + ans + ' ' + B;
  }
  return make('u4-cmp-neg', params, {
    prompt: '두 수의 대소를 비교하시오.\n' + A + ' ○ ' + B, kind: 'compare', answer: ans,
    hint: '음수끼리는 절댓값이 큰 수가 작아요.', solution: sol
  });
}

function numberLineSvg(c, p, q) {
  var u = 32, xmin = c - 4, W = 8 * u + 32, axisY = 128;
  function X(x) { return 16 + (x - xmin) * u; }
  function Y(y) { return axisY - y * u; }
  var r = Math.sqrt(p * p + q * q), s = '<svg viewBox="0 0 ' + W + ' 156" width="' + W + '" xmlns="http://www.w3.org/2000/svg" class="figure">';
  for (var x = xmin; x <= c + 4; x++) s += '<line x1="' + X(x) + '" y1="' + Y(3.6) + '" x2="' + X(x) + '" y2="' + axisY + '" stroke="#dde3ea"/>';
  for (var y = 1; y <= 3; y++) s += '<line x1="' + X(xmin) + '" y1="' + Y(y) + '" x2="' + X(c + 4) + '" y2="' + Y(y) + '" stroke="#dde3ea"/>';
  s += '<line x1="4" y1="' + axisY + '" x2="' + (W - 4) + '" y2="' + axisY + '" stroke="#333" stroke-width="1.5"/>';
  for (x = xmin; x <= c + 4; x++) {
    s += '<line x1="' + X(x) + '" y1="' + (axisY - 4) + '" x2="' + X(x) + '" y2="' + (axisY + 4) + '" stroke="#333"/>';
    s += '<text x="' + X(x) + '" y="' + (axisY + 18) + '" font-size="11" text-anchor="middle">' + (x < 0 ? '−' + (-x) : x) + '</text>';
  }
  s += '<path d="M ' + X(c - r) + ' ' + axisY + ' A ' + r * u + ' ' + r * u + ' 0 0 1 ' + X(c + r) + ' ' + axisY + '" fill="none" stroke="#2f6fed" stroke-dasharray="4 3"/>';
  s += '<polygon points="' + X(c) + ',' + axisY + ' ' + X(c + p) + ',' + axisY + ' ' + X(c + p) + ',' + Y(q) + '" fill="#cfd9ff" stroke="#3b4cc0"/>';
  [['A', c, 0, -10, -6], ['B', c + p, 0, 4, -6], ['C', c + p, q, 4, -4], ['P', c + r, 0, 3, -8], ['Q', c - r, 0, -12, -8]].forEach(function (L) {
    s += '<circle cx="' + X(L[1]) + '" cy="' + Y(L[2]) + '" r="2.5" fill="#222"/>';
    s += '<text x="' + (X(L[1]) + L[3]) + '" y="' + (Y(L[2]) + L[4]) + '" font-size="13" font-weight="bold">' + L[0] + '</text>';
  });
  return s + '</svg>';
}
function genU4NumberLine(rng) {
  var pq = pick(rng, [[1, 1], [1, 2], [2, 1], [1, 3], [2, 3]]), p = pq[0], q = pq[1];
  var c = randInt(rng, -4, 4), point = rng() < 0.5 ? 'P' : 'Q', r2 = p * p + q * q;
  var ans = point === 'P' ? (c === 0 ? '√' + r2 : fmt(c) + '+√' + r2) : (c === 0 ? '−√' + r2 : fmt(c) + '−√' + r2);
  return make('u4-numberline', { c: c, p: p, q: q, point: point }, {
    prompt: '한 눈금의 길이가 1인 모눈종이 위에 직각삼각형 ABC와 수직선을 그렸다. 점 A를 중심으로 하고 AC를 반지름으로 하는 원이 수직선과 만나는 점을 P, Q라고 할 때, 점 ' + point + '에 대응하는 수를 구하시오.',
    figure: numberLineSvg(c, p, q), kind: 'input', answer: ans,
    hint: '피타고라스 정리로 AC를 구하세요: AC² = AB² + BC². 점 A에 대응하는 수는 ' + fmt(c) + ' 예요.',
    solution: 'AC² = ' + p + '² + ' + q + '² = ' + r2 + ' 이므로 AC = √' + r2 + '. 점 ' + point + '는 A(' + fmt(c) + ')에서 ' + (point === 'P' ? '오른쪽' : '왼쪽') + '으로 √' + r2 + ' 만큼 → ' + ans
  });
}
function genU4CmpShift(rng) {
  var k = randInt(rng, 1, 5), a = nonSquare(rng, 2, 30), sgn = rng() < 0.5 ? 1 : -1;
  var v = k + sgn * Math.sqrt(a), m = rng() < 0.5 ? Math.floor(v) : Math.ceil(v);
  var expr = k + (sgn > 0 ? ' + ' : ' − ') + '√' + a, rootFirst = rng() < 0.5;
  var A = rootFirst ? expr : fmt(m), B = rootFirst ? fmt(m) : expr;
  var ans = rootFirst ? (v < m ? '<' : '>') : (m < v ? '<' : '>');
  var f = Math.floor(Math.sqrt(a)), lo = sgn > 0 ? k + f : k - f - 1, hi = sgn > 0 ? k + f + 1 : k - f;
  return make('u4-cmp-shift', { k: k, a: a, sgn: sgn, m: m, rootFirst: rootFirst }, {
    prompt: '두 수의 대소를 비교하시오.\n' + A + ' ○ ' + B, kind: 'compare', answer: ans,
    hint: '두 수의 차의 부호를 보거나, √' + a + '가 어떤 두 정수 사이에 있는지 생각해 보세요.',
    solution: f + ' < √' + a + ' < ' + (f + 1) + ' 이므로 ' + fmt(lo) + ' < ' + expr + ' < ' + fmt(hi) + '. 따라서 ' + A + ' ' + ans + ' ' + B
  });
}
function genU4CmpBoth(rng) {
  var k = randInt(rng, 1, 9), a = randInt(rng, 2, 30), b, sgn = rng() < 0.5 ? 1 : -1;
  do { b = randInt(rng, 2, 30); } while (b === a);
  var op = sgn > 0 ? ' + ' : ' − ', A = k + op + '√' + a, B = k + op + '√' + b;
  var ans = (a < b) === (sgn > 0) ? '<' : '>';
  return make('u4-cmp-both', { k: k, a: a, b: b, sgn: sgn }, {
    prompt: '두 수의 대소를 비교하시오.\n' + A + ' ○ ' + B, kind: 'compare', answer: ans,
    hint: '두 수에 같은 수 ' + k + ' 가 있으니 ' + (sgn > 0 ? '√' + a + '와 √' + b : '−√' + a + '와 −√' + b) + '만 비교하면 돼요.',
    solution: '(' + A + ') − (' + B + ') = ' + (sgn > 0 ? '√' + a + ' − √' + b : '−√' + a + ' + √' + b) + ' ' + (ans === '<' ? '< 0' : '> 0') + ' 이므로 ' + A + ' ' + ans + ' ' + B
  });
}
function genU4CountInt(rng) {
  var a = nonSquare(rng, 2, 30), b = nonSquare(rng, 2, 30), fa = Math.floor(Math.sqrt(a)), fb = Math.floor(Math.sqrt(b));
  var count = fa + fb + 1;
  return make('u4-count-int', { a: a, b: b }, {
    prompt: '수직선 위에서 −√' + a + ' 와 √' + b + ' 사이에 있는 정수의 개수를 구하시오.', kind: 'input', answer: String(count), noRoot: true,
    hint: '√' + a + '와 √' + b + '가 각각 어떤 두 정수 사이에 있는지 먼저 찾으세요.',
    solution: '−' + (fa + 1) + ' < −√' + a + ' < −' + fa + ', ' + fb + ' < √' + b + ' < ' + (fb + 1) + ' 이므로 정수는 −' + fa + '부터 ' + fb + '까지 ' + count + '개'
  });
}

GENERATORS[3] = { 1: [genU3PickIrr, genU3PickRat, genU3PickDec], 2: [genU3Classify, genU3Statements, genU3Table] };
GENERATORS[4] = { 1: [genU4CmpIntRoot, genU4CmpNeg, genU4NumberLine], 2: [genU4CmpShift, genU4CmpBoth, genU4CountInt] };

/* ---------- 교과서 대조로 더한 기초 유형 ---------- */
// a = s × k² 에서 s (제곱 인수를 뺀 나머지). √(a·x), √(a/x) 가 자연수가 되는 가장 작은 x
function squareFreePart(a) {
  var s = 1;
  for (var p = 2; a > 1; p++) { var e = 0; while (a % p === 0) { a /= p; e++; } if (e % 2) s *= p; }
  return s;
}
// 1부터 N까지 √n 이 무리수인 n 의 개수
function countIrrational(N) { return N - Math.floor(Math.sqrt(N) + 1e-9); }
function signText(v) { return v < 0 ? '−' : ''; }

function genU1PickNoRoot(rng) {
  var items, nYes = randInt(rng, 1, 3);
  do {
    items = [];
    for (var i = 0; i < 5; i++) {
      var yes = i < nYes, p, q = 1, inner;
      if (rng() < 0.7) { p = yes ? Math.pow(randInt(rng, 2, 12), 2) : nonSquare(rng, 2, 50); inner = String(p); }
      else {
        var a, b;
        do { a = randInt(rng, 1, 7); b = randInt(rng, 2, 9); } while (a === b || gcd(a, b) !== 1 || (!yes && isSquare(a) && isSquare(b)));
        p = yes ? a * a : a; q = yes ? b * b : b; inner = '{' + p + '/' + q + '}';
      }
      var sign = rng() < 0.3 ? -1 : 1;
      items.push({ p: p, q: q, sign: sign, yes: yes, text: signText(sign) + rootOf(inner) });
    }
    items = shuffle(rng, items);
  } while (!distinctTexts(items));
  var answer = []; items.forEach(function (it, i) { if (it.yes) answer.push(i); });
  return make('u1-pick-noroot', { items: items.map(function (it) { return { p: it.p, q: it.q, sign: it.sign }; }) }, {
    prompt: '다음 중 근호를 사용하지 않고 나타낼 수 있는 수를 모두 고르시오.', kind: 'multi',
    choices: items.map(function (it) { return it.text; }), answer: answer,
    hint: '근호 안의 수가 어떤 수의 제곱이면 근호를 없앨 수 있어요. 예: √49 = 7, √({4/9}) = {2/3}',
    solution: items.map(function (it) {
      if (!it.yes) return it.text + ' → 근호를 없앨 수 없음';
      var r = it.q === 1 ? String(Math.sqrt(it.p)) : fracText(Math.sqrt(it.p), Math.sqrt(it.q));
      return it.text + ' = ' + signText(it.sign) + r;
    }).join('\n')
  });
}

function genU1ZeroNeg(rng) {
  var n = randInt(rng, 2, 9), a = n * n;
  var truths = ['0의 제곱근은 0 하나이다.', '양수의 제곱근은 양수와 음수 두 개이다.', '−' + a + '의 제곱근은 없다.', a + '의 제곱근은 ±' + n + '이다.'];
  var falses = ['0의 제곱근은 없다.', '−' + a + '의 제곱근은 ±' + n + '이다.', a + '의 제곱근은 ' + n + ' 하나이다.', '음수의 제곱근은 음수이다.', '−' + a + '의 제곱근은 −' + n + '이다.'];
  var right = pick(rng, truths), choices = shuffle(rng, [right].concat(shuffle(rng, falses).slice(0, 3)));
  return make('u1-zero-neg', { a: a, choices: choices }, {
    keyParams: { a: a, right: right },
    prompt: '다음 중 옳은 것은?', kind: 'choice', choices: choices, answer: choices.indexOf(right),
    hint: '0을 제곱하면 0, 양수나 음수를 제곱하면 항상 양수예요.',
    solution: '0의 제곱근은 0 하나, 양수의 제곱근은 두 개(절댓값이 같음), 제곱해서 음수가 되는 수는 없으므로 음수의 제곱근은 없어요.\n옳은 것: ' + right
  });
}

function genU1Pythag(rng) {
  var form = rng() < 0.5 ? 'legs' : 'hyp', a, b, N;
  do {
    if (form === 'legs') { a = randInt(rng, 1, 9); b = randInt(rng, 1, 9); N = a * a + b * b; }
    else { a = randInt(rng, 3, 10); b = randInt(rng, 1, a - 1); N = a * a - b * b; }
  } while (isSquare(N));
  var prompt = form === 'legs'
    ? '직각삼각형에서 직각을 낀 두 변의 길이가 각각 ' + a + ', ' + b + '일 때, 빗변의 길이를 근호를 사용하여 나타내시오.'
    : '직각삼각형에서 빗변의 길이가 ' + a + ', 다른 한 변의 길이가 ' + b + '일 때, 나머지 한 변의 길이를 근호를 사용하여 나타내시오.';
  return make('u1-pythag', { form: form, a: a, b: b }, {
    prompt: prompt, kind: 'input', answer: '√' + N,
    hint: '피타고라스 정리: (빗변)² = (직각을 낀 한 변)² + (다른 한 변)²',
    solution: form === 'legs'
      ? '(빗변)² = ' + a + '² + ' + b + '² = ' + N + ' 이고 길이는 양수이므로 √' + N
      : '(나머지 변)² = ' + a + '² − ' + b + '² = ' + N + ' 이고 길이는 양수이므로 √' + N
  });
}

function genU2MinNatural(rng) {
  var a, form = rng() < 0.6 ? 'mul' : 'div';
  do { a = randInt(rng, 8, 200); } while (isSquare(a) || squareFreePart(a) === a || squareFreePart(a) > 30);
  var x = squareFreePart(a), k = Math.sqrt(a * (form === 'mul' ? x : 1 / x));
  var expr = form === 'mul' ? '√(' + a + 'x)' : '√({' + a + '/x})';
  return make('u2-min-natural', { form: form, a: a }, {
    prompt: expr + '가 자연수가 되도록 하는 가장 작은 자연수 x의 값을 구하시오.', kind: 'input', answer: String(x), noRoot: true,
    hint: a + '를 소인수분해해 보세요. 근호 안이 (자연수)² 이 되려면 모든 소인수의 지수가 짝수여야 해요.',
    solution: a + ' = ' + (a / x) + ' × ' + x + ' 이고 ' + (a / x) + ' = ' + Math.sqrt(a / x) + '² 이므로 x = ' + x + '\n' +
      (form === 'mul' ? '√(' + a + ' × ' + x + ') = √' + a * x + ' = ' + k : '√({' + a + '/' + x + '}) = √' + a / x + ' = ' + k)
  });
}

function genU2RangeNatural(rng) {
  var n = randInt(rng, 3, 7), m = rng() < 0.5 ? 0 : randInt(rng, 1, n - 1);
  var count = n * n - m * m - 1;
  var cond = m === 0 ? '√x < ' + n : m + ' < √x < ' + n;
  return make('u2-range-natural', { n: n, m: m }, {
    prompt: cond + ' 을 만족시키는 자연수 x의 개수를 구하시오.', kind: 'input', answer: String(count), noRoot: true,
    hint: '각 변을 제곱해 보세요. ' + n + ' = √' + n * n + (m ? ', ' + m + ' = √' + m * m : '') + ' 예요.',
    solution: (m === 0 ? 'x < ' + n * n + ' 이므로 x = 1, 2, …, ' + (n * n - 1) : m * m + ' < x < ' + n * n + ' 이므로 x = ' + (m * m + 1) + ', …, ' + (n * n - 1)) + ' → ' + count + '개'
  });
}

function genU3CountIrr(rng) {
  var N = randInt(rng, 10, 60), ask = rng() < 0.7 ? 'irr' : 'rat';
  var rat = Math.floor(Math.sqrt(N) + 1e-9), ans = ask === 'irr' ? countIrrational(N) : rat;
  var squares = []; for (var i = 1; i <= rat; i++) squares.push(i * i);
  return make('u3-count-irr', { N: N, ask: ask }, {
    prompt: '1부터 ' + N + '까지의 자연수 n 중에서 √n이 ' + (ask === 'irr' ? '무리수' : '유리수') + '인 것의 개수를 구하시오.',
    kind: 'input', answer: String(ans), noRoot: true,
    hint: '√n 이 유리수가 되는 것은 n 이 제곱수(1, 4, 9, …)일 때뿐이에요.',
    solution: '제곱수는 ' + squares.join(', ') + ' → ' + rat + '개' + (ask === 'irr' ? '\n무리수인 것은 ' + N + ' − ' + rat + ' = ' + ans + '개' : '')
  });
}

function genU3Length(rng) {
  var form = pick(rng, ['square', 'square', 'circle', 'rect']), k = 0, a = 0, b = 0, text, rat, sol;
  if (form === 'square') {
    k = rng() < 0.5 ? Math.pow(randInt(rng, 2, 12), 2) : nonSquare(rng, 2, 60); rat = isSquare(k);
    text = '넓이가 ' + k + '인 정사각형의 한 변의 길이';
    sol = '한 변의 길이는 √' + k + (rat ? ' = ' + Math.sqrt(k) + ' → 유리수' : ' → ' + k + '는 제곱수가 아니므로 무리수');
  } else if (form === 'circle') {
    k = randInt(rng, 1, 10); rat = false;
    text = '지름의 길이가 ' + k + '인 원의 둘레의 길이';
    sol = '둘레의 길이는 ' + (k === 1 ? '' : k) + 'π → π 는 무리수이므로 무리수';
  } else {
    var pairs = [[3, 4], [6, 8], [5, 12], [1, 1], [1, 2], [2, 3], [1, 3], [2, 5]];
    var pr = pick(rng, pairs); a = pr[0]; b = pr[1]; rat = isSquare(a * a + b * b);
    text = '가로가 ' + a + ', 세로가 ' + b + '인 직사각형의 대각선의 길이';
    sol = '(대각선)² = ' + a + '² + ' + b + '² = ' + (a * a + b * b) + ' 이므로 대각선은 √' + (a * a + b * b) +
      (rat ? ' = ' + Math.sqrt(a * a + b * b) + ' → 유리수' : ' → 무리수');
  }
  return make('u3-length', { form: form, k: k, a: a, b: b }, {
    prompt: '다음 길이는 유리수인가, 무리수인가?\n' + text, kind: 'choice', choices: ['유리수', '무리수'], answer: rat ? 0 : 1,
    hint: '길이를 근호나 π 를 써서 나타낸 뒤, 근호를 없앨 수 있는지 확인하세요.', solution: sol
  });
}

function numText(it) {
  if (it.d !== undefined) return fmt(it.d);
  var r = '√' + it.k;
  if (it.c === 0) return (it.s < 0 ? '−' : '') + r;
  return it.c + (it.s < 0 ? ' − ' : ' + ') + r;
}
function numVal(it) { return it.d !== undefined ? it.d : it.c + it.s * Math.sqrt(it.k); }
// 어림값 설명: 근호가 있는 수만 ≈ 를 붙입니다.
function approxText(it, text) { return it.k > 1 && it.s !== 0 && it.d === undefined ? text + ' ≈ ' + fmt(Math.round(numVal(it) * 100) / 100) : text; }
function randNum(rng, lo, hi) {
  var t = rng();
  if (t < 0.25) return { d: randInt(rng, lo * 10, hi * 10) / 10 + (rng() < 0.5 ? 0.05 : 0) };
  if (t < 0.7) { var s = rng() < 0.3 ? -1 : 1; return { c: 0, s: s, k: nonSquare(rng, 2, 40) }; }
  return { c: randInt(rng, 1, 3), s: rng() < 0.5 ? -1 : 1, k: nonSquare(rng, 2, 10) };
}

function genU4Between(rng) {
  var m = randInt(rng, -2, 3), n = m + randInt(rng, 2, 3), items, answer;
  do {
    items = [];
    for (var i = 0; i < 5; i++) items.push(randNum(rng, m - 2, n + 2));
    answer = [];
    var ok = items.every(function (it) { var v = numVal(it); return Math.abs(v - m) > 0.05 && Math.abs(v - n) > 0.05; });
    items.forEach(function (it, i) { var v = numVal(it); if (m < v && v < n) answer.push(i); });
    var texts = items.map(numText);
  } while (!ok || answer.length < 1 || answer.length > 3 || new Set(texts).size < 5);
  return make('u4-between', { m: m, n: n, items: items }, {
    prompt: '다음 중 ' + fmt(m) + '보다 크고 ' + fmt(n) + '보다 작은 수를 모두 고르시오.', kind: 'multi',
    choices: items.map(numText), answer: answer,
    hint: '근호가 있는 수는 어림해 보세요. 예: 2 < √5 < 3 (4 < 5 < 9 이므로)',
    solution: items.map(function (it) { var v = numVal(it); return approxText(it, numText(it)) + (m < v && v < n ? ' → 사이에 있음' : ''); }).join('\n')
  });
}

function genU4Extreme(rng) {
  var ask = rng() < 0.5 ? 'max' : 'min', items, vals;
  do {
    items = [];
    for (var i = 0; i < 4; i++) items.push(rng() < 0.2 ? { c: randInt(rng, 1, 5), s: 0, k: 1 } : randNum(rng, 0, 5));
    vals = items.map(numVal);
    var sorted = vals.slice().sort(function (x, y) { return x - y; });
    var gapOk = sorted.every(function (v, i) { return i === 0 || v - sorted[i - 1] > 0.05; });
    var texts = items.map(function (it) { return it.s === 0 ? String(it.c) : numText(it); });
  } while (!gapOk || new Set(texts).size < 4);
  var best = 0; vals.forEach(function (v, i) { if (ask === 'max' ? v > vals[best] : v < vals[best]) best = i; });
  return make('u4-extreme', { ask: ask, items: items }, {
    prompt: '다음 수 중에서 가장 ' + (ask === 'max' ? '큰' : '작은') + ' 수는?', kind: 'choice', choices: texts, answer: best,
    hint: '음수와 양수를 먼저 나누고, 근호가 있는 수는 어림해서 비교하세요.',
    solution: items.map(function (it, i) { return approxText(it, texts[i]); }).join(', ') + '\n가장 ' + (ask === 'max' ? '큰' : '작은') + ' 수는 ' + texts[best]
  });
}

GENERATORS[1][1].push(genU1PickNoRoot, genU1ZeroNeg);
GENERATORS[1][2].push(genU1Pythag);
GENERATORS[2][2].push(genU2MinNatural, genU2RangeNatural);
GENERATORS[3][1].push(genU3Length);
GENERATORS[3][2].push(genU3CountIrr);
GENERATORS[4][1].push(genU4Between);
GENERATORS[4][2].push(genU4Extreme);

/* ③ 고난도·점검 문제·개념 카드·읽기 자료는 content.js 에 있습니다. */

/* ---------- 지오지브라 안내 ---------- */
var GGB_STEPS = [
  '입력창에 <b>O=(0,0)</b>, <b>A=(1,0)</b>, <b>B=(1,1)</b> 을 하나씩 입력해 세 점을 찍어요.',
  '<b>Polygon(O,A,B)</b> 를 입력해 직각삼각형을 그려요. 빗변 OB의 길이는? (피타고라스 정리)',
  '<b>c=Circle(O,B)</b> 를 입력해 원점을 중심으로 B를 지나는 원을 그려요.',
  '<b>P=Intersect(c, xAxis)</b> 를 입력해 원과 x축이 만나는 두 점 P₁, P₂를 찾아요. 왼쪽 창에서 x좌표가 −1.414…(= −√2), 1.414…(= √2)인지 확인해요.',
  '도전: 입력창에 <b>B=(1,2)</b> 를 입력해 B를 옮기면 x축 위에 어떤 수가 찍힐까요? 예상해 보고 ±√5 ≈ ±2.236 인지 확인해 보세요.'
];
