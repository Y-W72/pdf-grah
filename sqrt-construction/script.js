(function () {
'use strict';

/* ───────── 공통 도구 ───────── */
var NS = 'http://www.w3.org/2000/svg';
function $(id) { return document.getElementById(id); }
function el(tag, attrs, parent) {
  var e = document.createElementNS(NS, tag);
  for (var k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
function tx(latex) {
  try { return katex.renderToString(latex, { throwOnError: false }); } catch (e) { return latex; }
}
function renderTexIn(root) {
  var list = root.querySelectorAll('.tex');
  for (var i = 0; i < list.length; i++) {
    katex.render(list[i].getAttribute('data-tex'), list[i], { throwOnError: false });
  }
}
function isSq(n) { var r = Math.round(Math.sqrt(n)); return r * r === n ? r : 0; }
function sqTex(n) { var r = isSq(n); return r ? String(r) : '\\sqrt{' + n + '}'; }
function minus(i) { return i < 0 ? '\u2212' + (-i) : String(i); }

function mlabel(parent, x, y, latex, cls, w) {
  w = w || 120;
  var fo = el('foreignObject', { x: x - w / 2, y: y - 16, width: w, height: 32 }, parent);
  var d = document.createElement('div');
  d.className = 'ml ' + (cls || '');
  d.innerHTML = tx(latex);
  fo.appendChild(d);
  return fo;
}
function nmLabel(parent, x, y, text, color) {
  var t = el('text', { x: x, y: y, class: 'nm', fill: color || '#333', 'text-anchor': 'middle' }, parent);
  t.textContent = text;
  return t;
}
function axis(g, o) {
  el('line', { x1: o.x0 + (o.min - 0.6) * o.u, y1: o.y0, x2: o.x0 + (o.max + 0.7) * o.u, y2: o.y0,
    class: 'axis', 'marker-end': 'url(#arrow)' }, g);
  for (var i = o.min; i <= o.max; i++) {
    var x = o.x0 + i * o.u;
    el('line', { x1: x, y1: o.y0 - 5, x2: x, y2: o.y0 + 5, class: 'tick' }, g);
    var t = el('text', { x: x, y: o.y0 + 24, class: 'tlab', 'text-anchor': 'middle' }, g);
    t.textContent = minus(i);
  }
}
function svgXY(svg, e) {
  var pt = svg.createSVGPoint();
  pt.x = e.clientX; pt.y = e.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}
/* 호: 중심 (cx,cy), 반지름 R, 수학 각도 a0 → a1, 진행도 p(0~1). 화면 좌표의 점 목록을 돌려줌 */
function arcPoints(cx, cy, R, a0, a1, p) {
  var pts = [], steps = 70;
  for (var i = 0; i <= steps; i++) {
    var a = a0 + (a1 - a0) * p * i / steps;
    pts.push([cx + R * Math.cos(a), cy - R * Math.sin(a)]);
  }
  return pts;
}
function drawArc(g, pts) {
  var d = 'M' + pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' L');
  el('path', { d: d, class: 'arc' }, g);
  return pts[pts.length - 1];
}
function ease(p) { return p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p); }

/* 한 번에 한 애니메이션. 새로 시작하면 진행 중인 것은 끝 상태로 바로 마무리 */
function Animator() {
  var cur = null;
  return {
    run: function (dur, step, done) {
      if (cur) cur.finish();
      var t0 = performance.now(), id = 0;
      var job = {
        finish: function () { cancelAnimationFrame(id); cur = null; step(1); if (done) done(); }
      };
      cur = job;
      function f(t) {
        var p = Math.min(1, (t - t0) / dur);
        step(ease(p));
        if (p < 1) { id = requestAnimationFrame(f); }
        else { cur = null; if (done) done(); }
      }
      id = requestAnimationFrame(f);
    },
    busy: function () { return !!cur; }
  };
}
function setSteps(ol, step, doneCount) {
  var li = ol.children;
  for (var i = 0; i < li.length; i++) {
    li[i].className = (i < doneCount ? 'done' : '') + (i === step ? ' on' : '');
  }
}
function showMsg(node, text, cls) {
  node.hidden = !text;
  node.className = 'msg' + (cls ? ' ' + cls : '');
  node.innerHTML = text || '';
}
function goalButtons(box, list, state, onPick) {
  clear(box);
  list.forEach(function (n) {
    var b = document.createElement('button');
    b.innerHTML = tx('\\sqrt{' + n + '}');
    b.className = (state.goal === n ? 'sel ' : '') + (state.got[n] ? 'got' : '');
    b.onclick = function () { onPick(n); };
    box.appendChild(b);
  });
}
/* 컴퍼스: 바늘 (nx,ny), 연필 (px,py) 화면 좌표 */
function compass(g, nx, ny, px, py) {
  function leg(ax, ay, bx, by, w, col) {
    el('line', { x1: ax, y1: ay, x2: bx, y2: by, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }, g);
  }
  var dx = px - nx, dy = py - ny, d = Math.max(Math.hypot(dx, dy), 20);
  var L = d * 0.62 + 14, hh = Math.sqrt(Math.max(L * L - d * d / 4, 4));
  var ux = -dy / d, uy = dx / d;
  if (uy > 0) { ux = -ux; uy = -uy; }
  var hx = (nx + px) / 2 + ux * hh * 0.9, hy = (ny + py) / 2 + uy * hh * 0.9;
  leg(nx, ny, hx, hy, 7, '#8a8f98'); leg(px, py, hx, hy, 7, '#8a8f98');
  var vx = hx - px, vy = hy - py, vl = Math.hypot(vx, vy);
  leg(px + vx / vl * 3, py + vy / vl * 3, px + vx / vl * 26, py + vy / vl * 26, 9, '#f2b632');
  var wx = hx - nx, wy = hy - ny, wl = Math.hypot(wx, wy);
  leg(nx, ny, nx + wx / wl * 10, ny + wy / wl * 10, 2, '#333');
  el('circle', { cx: hx, cy: hy, r: 8, fill: '#6b7078' }, g);
  leg(hx, hy, hx + ux * 14, hy + uy * 14, 6, '#555');
}
function sideMark(g, x, y, txt, col) {
  el('rect', { x: x - 11, y: y - 12, width: 22, height: 22, rx: 4, fill: '#fff', 'fill-opacity': 0.85 }, g);
  var t = el('text', { x: x, y: y + 5, 'text-anchor': 'middle', 'font-size': 17, 'font-family': 'serif',
    fill: col, 'font-weight': 'bold' }, g);
  t.textContent = txt;
}
renderTexIn(document);

/* ───────── 탭 전환 ───────── */
var TABS = ['practice', 's3', 's41', 's42', 'result'];
$('tabs').addEventListener('click', function (e) {
  var b = e.target.closest('button');
  if (!b) return;
  TABS.forEach(function (t) { $('tab-' + t).hidden = (t !== b.dataset.tab); });
  var btns = $('tabs').children;
  for (var i = 0; i < btns.length; i++) btns[i].className = btns[i] === b ? 'on' : '';
  if (b.dataset.tab === 'result') renderResult();
});

/* ═════════════ 1·2단계 연습 ═════════════ */
var PROBS = [
  { n: 13, c: 0,  s: 1,  st: 1 },
  { n: 5,  c: 0,  s: 1,  st: 1 },
  { n: 20, c: 0,  s: 1,  st: 1 },
  { n: 10, c: 0,  s: -1, st: 2 },
  { n: 8,  c: 1,  s: 1,  st: 2 },
  { n: 17, c: -2, s: -1, st: 2 }
];
var PG = { x0: 390, y0: 440, u: 44, min: -8, max: 8, rows: 5 };
var pr = { i: 0, A: null, B: null, dir: 0, att: 0, ok: 0, graded: false, solved: false, finished: false };
var prAnim = Animator();
var prSvg = $('pr-svg'), prStatic = el('g', {}, prSvg), prDyn = el('g', {}, prSvg);

(function () {
  for (var x = PG.min; x <= PG.max; x++) {
    el('line', { x1: PG.x0 + x * PG.u, y1: PG.y0, x2: PG.x0 + x * PG.u, y2: PG.y0 - PG.rows * PG.u, class: 'gl' }, prStatic);
  }
  for (var y = 1; y <= PG.rows; y++) {
    el('line', { x1: PG.x0 + PG.min * PG.u, y1: PG.y0 - y * PG.u, x2: PG.x0 + PG.max * PG.u, y2: PG.y0 - y * PG.u, class: 'gl' }, prStatic);
    for (var x2 = PG.min; x2 <= PG.max; x2++) {
      el('circle', { cx: PG.x0 + x2 * PG.u, cy: PG.y0 - y * PG.u, r: 3, class: 'gd' }, prStatic);
    }
  }
  axis(prStatic, PG);
})();

function probTex(p) {
  var r = '\\sqrt{' + p.n + '}';
  if (p.c === 0) return (p.s < 0 ? '-' : '') + r;
  return p.c + (p.s < 0 ? '-' : '+') + r;
}
function prX(v) { return PG.x0 + v * PG.u; }
function prRender(arcP) {
  var g = prDyn; clear(g);
  var A = pr.A, B = pr.B, pb;
  if (A !== null && B) {
    var bx = B.x, by = B.y;
    el('rect', { x: prX(Math.min(A, bx)), y: PG.y0 - by * PG.u, width: Math.abs(bx - A) * PG.u, height: by * PG.u, class: 'dash' }, g);
    el('line', { x1: prX(A), y1: PG.y0, x2: prX(bx), y2: PG.y0 - by * PG.u, class: 'diag' }, g);
    var N = (bx - A) * (bx - A) + by * by;
    mlabel(g, (prX(A) + prX(bx)) / 2 - 10, PG.y0 - by * PG.u / 2 + 6, '\\overline{\\mathrm{AB}}=' + sqTex(N), 'b', 130)
      .firstChild.style.background = 'rgba(255,255,255,.85)';
    if (pr.dir) {
      var R = Math.sqrt(N) * PG.u;
      var a0 = Math.atan2(by, bx - A), a1 = pr.dir > 0 ? 0 : Math.PI;
      pb = drawArc(g, arcPoints(prX(A), PG.y0, R, a0, a1, arcP));
      if (arcP < 1) { compass(g, prX(A), PG.y0, pb[0], pb[1]); }
      else { el('circle', { cx: pb[0], cy: pb[1], r: 5, fill: '#f19a1e' }, g); }
      if (arcP >= 1) {
        el('circle', { cx: pb[0], cy: PG.y0, r: 6, class: 'pt-irr' }, g);
        if (pr.solved) {
          var pp = PROBS[pr.i];
          mlabel(g, pb[0], PG.y0 + 50, probTex(pp), 'o', 130);
        } else {
          nmLabel(g, pb[0] + 14, PG.y0 - 12, 'P', '#b86d00');
        }
      }
    }
    el('circle', { cx: prX(bx), cy: PG.y0 - by * PG.u, r: 6, class: 'pt-b' }, g);
    nmLabel(g, prX(bx) + 12, PG.y0 - by * PG.u - 10, 'B', '#1d62d6');
  }
  if (A !== null) {
    el('circle', { cx: prX(A), cy: PG.y0, r: 6, class: 'pt-a' }, g);
    nmLabel(g, prX(A) - 12, PG.y0 - 12, 'A', '#d33');
  }
}
function prUI() {
  var p = PROBS[pr.i];
  $('pr-score').textContent = '첫 시도에 모두 맞힌 문제: ' + pr.ok + '개';
  if (pr.finished) {
    $('pr-head').textContent = '연습 끝';
    $('pr-q').innerHTML = '';
    $('pr-steps').hidden = true;
    ['pr-left', 'pr-right', 'pr-reset', 'pr-check'].forEach(function (id) { $(id).hidden = true; });
    $('pr-grade').hidden = true;
    showMsg($('pr-msg'), '연습을 모두 마쳤어요! 첫 시도에 모두 맞힌 문제: <b>' + pr.ok + '개 / ' + PROBS.length + '개</b>', 'good');
    $('pr-next').hidden = false;
    $('pr-next').textContent = '처음부터 다시';
    return;
  }
  $('pr-steps').hidden = false;
  ['pr-left', 'pr-right', 'pr-reset', 'pr-check'].forEach(function (id) { $(id).hidden = false; });
  $('pr-head').textContent = '연습 ' + p.st + '단계 · ' + (pr.i + 1) + ' / ' + PROBS.length;
  $('pr-q').innerHTML = tx(probTex(p)) + ' <span style="font-size:17px">을(를) 수직선 위에 나타내시오.</span>';
  var step = pr.A === null ? 0 : (!pr.B ? 1 : 2);
  setSteps($('pr-steps'), pr.dir ? -1 : step, pr.dir ? 3 : step);
  var busy = prAnim.busy();
  var locked = pr.graded || pr.solved;
  $('pr-left').disabled = !(pr.B && !locked);
  $('pr-right').disabled = !(pr.B && !locked);
  $('pr-left').className = 'btn' + (pr.dir < 0 ? ' sel' : '');
  $('pr-right').className = 'btn' + (pr.dir > 0 ? ' sel' : '');
  $('pr-reset').disabled = pr.solved;
  $('pr-check').disabled = !(pr.dir && !busy && !locked);
  $('pr-next').hidden = !pr.solved;
  $('pr-next').textContent = pr.i === PROBS.length - 1 ? '결과 보기' : '다음 문제';
}
function prReset() {
  pr.A = null; pr.B = null; pr.dir = 0; pr.graded = false;
  prAnim.run(1, function () {}, null);
  $('pr-grade').hidden = true; showMsg($('pr-msg'), '');
  prRender(1); prUI();
}
function prSetDir(d) {
  pr.dir = d;
  prUI();
  prAnim.run(900, function (p) { prRender(p); }, prUI);
  prUI();
}
function prCheck() {
  var p = PROBS[pr.i];
  pr.att++;
  var dx = pr.B.x - pr.A, dy = pr.B.y;
  var okS = pr.A === p.c, okD = (dx * dx + dy * dy === p.n), okR = pr.dir === p.s;
  var g = $('pr-grade'); g.hidden = false;
  g.innerHTML = [['출발점', okS], ['대각선', okD], ['방향', okR]].map(function (r) {
    return '<div class="' + (r[1] ? 'ok' : 'no') + '">' + r[0] + '<br>' + (r[1] ? '○' : '×') + '</div>';
  }).join('');
  if (okS && okD && okR) {
    pr.solved = true;
    if (pr.att === 1) pr.ok++;
    showMsg($('pr-msg'), '정답입니다!', 'good');
  } else {
    pr.graded = true;
    var tips = [];
    if (!okS) tips.push('출발점: 어디에서 시작해 더하거나 빼야 하는지 생각해 보세요.');
    if (!okD) tips.push('대각선: (가로)²+(세로)² 가 근호 안의 수와 같아야 해요.');
    if (!okR) tips.push('방향: 더하는 수인지 빼는 수인지 부호를 확인해 보세요.');
    showMsg($('pr-msg'), tips.join('<br>') + '<br>「다시 고르기」를 눌러 다시 해 보세요.', 'bad');
  }
  prRender(1); prUI();
}
prSvg.addEventListener('click', function (e) {
  if (pr.finished || pr.graded || pr.solved || pr.dir || prAnim.busy()) return;
  var q = svgXY(prSvg, e), ux = (q.x - PG.x0) / PG.u, uy = (PG.y0 - q.y) / PG.u;
  if (pr.A === null) {
    var xi = Math.round(ux);
    if (Math.abs(uy) < 0.6 && Math.abs(ux - xi) < 0.45 && xi >= PG.min && xi <= PG.max) { pr.A = xi; }
  } else if (!pr.B) {
    var bx = Math.round(ux), by = Math.round(uy);
    if (by >= 1 && by <= PG.rows && bx >= PG.min && bx <= PG.max &&
        Math.hypot(ux - bx, uy - by) < 0.45) { pr.B = { x: bx, y: by }; }
  }
  prRender(1); prUI();
});
$('pr-left').onclick = function () { prSetDir(-1); };
$('pr-right').onclick = function () { prSetDir(1); };
$('pr-reset').onclick = prReset;
$('pr-check').onclick = prCheck;
$('pr-next').onclick = function () {
  if (pr.finished) { pr.i = 0; pr.ok = 0; pr.finished = false; }
  else if (pr.i === PROBS.length - 1) { pr.finished = true; prUI(); return; }
  else { pr.i++; }
  pr.att = 0; pr.solved = false;
  prReset();
};
prRender(1); prUI();

/* ═════════════ 3단계 탐구 ═════════════ */
var G3 = { x0: 34, y0: 480, u: 46, min: 0, max: 15, A: 10, B: 10 };
var s3 = { found: {}, landed: {}, cur: null, a1: '', a2: '' };
var s3Anim = Animator();
var s3Svg = $('s3-svg'), s3Static = el('g', {}, s3Svg), s3Dyn = el('g', {}, s3Svg);
(function () {
  for (var a = 0; a <= G3.A; a++) {
    el('line', { x1: G3.x0 + a * G3.u, y1: G3.y0, x2: G3.x0 + a * G3.u, y2: G3.y0 - G3.B * G3.u, class: 'gl' }, s3Static);
  }
  for (var b = 1; b <= G3.B; b++) {
    el('line', { x1: G3.x0, y1: G3.y0 - b * G3.u, x2: G3.x0 + G3.A * G3.u, y2: G3.y0 - b * G3.u, class: 'gl' }, s3Static);
    for (var a2 = 0; a2 <= G3.A; a2++) {
      el('circle', { cx: G3.x0 + a2 * G3.u, cy: G3.y0 - b * G3.u, r: 3, class: 'gd' }, s3Static);
    }
  }
  axis(s3Static, G3);
  el('circle', { cx: G3.x0, cy: G3.y0, r: 6, class: 'pt-a' }, s3Static);
  nmLabel(s3Static, G3.x0 - 14, G3.y0 - 12, 'O', '#d33');
})();
function s3Render(p) {
  var g = s3Dyn; clear(g);
  var key;
  for (key in s3.landed) {
    var L = s3.landed[key];
    el('circle', { cx: G3.x0 + Math.sqrt(L.n) * G3.u, cy: G3.y0, r: 5.5,
      class: L.n > 50 ? 'pt-out' : (isSq(L.n) ? 'pt-int' : 'pt-irr') }, g);
  }
  for (key in s3.landed) {
    var P = s3.landed[key];
    el('circle', { cx: G3.x0 + P.a * G3.u, cy: G3.y0 - P.b * G3.u, r: 5, stroke: '#888', 'stroke-width': 1,
      fill: P.n > 50 ? '#fff' : (isSq(P.n) ? '#9a9a9a' : '#f19a1e') }, g);
  }
  var c = s3.cur;
  if (c) {
    var px = G3.x0 + c.a * G3.u, py = G3.y0 - c.b * G3.u;
    el('line', { x1: G3.x0, y1: G3.y0, x2: px, y2: py, class: 'diag' }, g);
    el('circle', { cx: px, cy: py, r: 7, class: 'ring' }, g);
    var R = Math.sqrt(c.n) * G3.u, a0 = Math.atan2(c.b, c.a);
    var pb = drawArc(g, arcPoints(G3.x0, G3.y0, R, a0, 0, p));
    el('circle', { cx: pb[0], cy: pb[1], r: 4.5, fill: '#f19a1e' }, g);
    if (p >= 1) mlabel(g, G3.x0 + R, G3.y0 + 50, sqTex(c.n), 'o', 90);
  }
}
function s3Update() {
  var irr = 0, tot = 0, cells = '', n;
  for (n = 1; n <= 50; n++) {
    var f = s3.found[n];
    if (f) { tot++; if (!isSq(n)) irr++; }
    cells += '<div class="' + (f ? (isSq(n) ? 'int' : 'irr') : '') + '">' + n + '</div>';
  }
  $('s3-table').innerHTML = cells;
  $('s3-count').textContent = '찾은 수 ' + tot + '개 (무리수 ' + irr + '개)';
  var keys = Object.keys(s3.found).map(Number).sort(function (a, b) { return a - b; });
  var list = $('s3-list');
  if (!keys.length) { list.innerHTML = '<span class="none">아직 없음</span>'; return; }
  list.innerHTML = keys.map(function (k) {
    var f = s3.found[k];
    return '<span>' + tx(k + '=' + f.a + '^2+' + f.b + '^2\\Rightarrow ' + sqTex(k)) + '</span>';
  }).join('');
}
s3Svg.addEventListener('click', function (e) {
  var q = svgXY(s3Svg, e), ux = (q.x - G3.x0) / G3.u, uy = (G3.y0 - q.y) / G3.u;
  var a = Math.round(ux), b = Math.round(uy);
  if (a < 0 || a > G3.A || b < 1 || b > G3.B || Math.hypot(ux - a, uy - b) > 0.45) return;
  var n = a * a + b * b, info = $('s3-info');
  s3.cur = { a: a, b: b, n: n };
  s3.landed[n] = { a: a, b: b, n: n };
  var html = '<span class="tex" data-tex="(' + a + ',' + b + ')\\;:\\; ' + n + '=' + a + '^2+' + b + '^2 \\Rightarrow ' + sqTex(n) + '"></span> ';
  if (n > 50) {
    html += '<br>1~50 범위 밖의 수예요. 호는 그려지지만 표와 개수에는 넣지 않아요.';
  } else if (s3.found[n]) {
    html += '<br>이미 찾은 수예요. (처음 찾은 점: (' + s3.found[n].a + ', ' + s3.found[n].b + '))';
  } else {
    s3.found[n] = { a: a, b: b };
    html += isSq(n) ? '정수로 나왔어요!' : '새로 찾았어요!';
  }
  info.innerHTML = html; renderTexIn(info);
  s3Update(); renderTexIn($('s3-list'));
  s3Anim.run(800, function (p) { s3Render(p); });
});
$('s3-a1').oninput = function () { s3.a1 = this.value; };
$('s3-a2').oninput = function () { s3.a2 = this.value; };
s3Render(1); s3Update();

/* ═════════════ 4-1 탐구 ═════════════ */
var G41 = { x0: 50, y0: 450, u: 84, min: 0, max: 8, K: 4 };
var s41 = { goal: 3, got: {}, made: [2], sel: null, k: null, dropped: false, msg: '', a1: '' };
var G41_GOALS = [3, 6, 7, 11, 12, 14, 15];
var s41Anim = Animator();
var s41Svg = $('s41-svg'), s41Static = el('g', {}, s41Svg), s41Dyn = el('g', {}, s41Svg);
axis(s41Static, G41);
el('circle', { cx: G41.x0, cy: G41.y0, r: 5, class: 'pt-a' }, s41Static);
nmLabel(s41Static, G41.x0 - 12, G41.y0 - 12, 'O', '#d33');

function s41X(n) { return G41.x0 + Math.sqrt(n) * G41.u; }
function s41Mats() {
  var m = [], i;
  for (i = 1; i <= 8; i++) m.push(i * i);
  return m.concat(s41.made);
}
function s41Render(p) {
  var g = s41Dyn; clear(g);
  var i;
  s41.made.forEach(function (n) {
    el('circle', { cx: s41X(n), cy: G41.y0, r: 6, class: 'pt-irr' }, g);
    mlabel(g, s41X(n), G41.y0 + 52, '\\sqrt{' + n + '}', 'o', 80);
  });
  if (s41.sel !== null) {
    var sx = s41X(s41.sel);
    el('circle', { cx: sx, cy: G41.y0, r: 11, class: 'ring' }, g);
    if (!s41.dropped) {
      for (i = 1; i <= G41.K; i++) {
        if (s41.k === i) continue;
        el('circle', { cx: sx, cy: G41.y0 - i * G41.u, r: 8, class: 'hint' }, g);
      }
    }
    if (s41.k) {
      var ty = G41.y0 - s41.k * G41.u, m = s41.sel + s41.k * s41.k;
      el('line', { x1: sx, y1: G41.y0, x2: sx, y2: ty, class: 'dash' }, g);
      el('rect', { x: sx - 12, y: G41.y0 - 12, width: 12, height: 12, class: 'dash' }, g);
      el('line', { x1: G41.x0, y1: G41.y0, x2: sx, y2: ty, class: 'diag' }, g);
      el('circle', { cx: sx, cy: ty, r: 6, class: 'pt-b' }, g);
      mlabel(g, sx + 22, (G41.y0 + ty) / 2, String(s41.k), 'b', 40);
      mlabel(g, (G41.x0 + sx) / 2 - 24, (G41.y0 + ty) / 2 - 12, sqTex(m), 'b', 80)
        .firstChild.style.background = 'rgba(255,255,255,.85)';
      var R = Math.sqrt(m) * G41.u, a0 = Math.atan2(s41.k, Math.sqrt(s41.sel));
      if (s41.dropped) {
        var pb = drawArc(g, arcPoints(G41.x0, G41.y0, R, a0, 0, p));
        el('circle', { cx: pb[0], cy: pb[1], r: 4.5, fill: '#f19a1e' }, g);
      }
    }
  }
}
function s41UI() {
  var step = s41.sel === null ? 0 : (s41.k ? 2 : 1);
  setSteps($('s41-steps'), s41.dropped ? -1 : step, s41.dropped ? 3 : step);
  $('s41-drop').disabled = !(s41.k && !s41.dropped && !s41Anim.busy());
  goalButtons($('s41-goals'), G41_GOALS, s41, function (n) { s41.goal = n; s41UI(); });
  renderTexIn($('s41-goals'));
  var box = $('s41-made');
  var own = s41.made.slice(1);
  box.innerHTML = own.length ? own.map(function (n) { return '<span>' + tx('\\sqrt{' + n + '}') + '</span>'; }).join('')
                             : '<span class="none">아직 없음</span>';
  showMsg($('s41-msg'), s41.msg, s41.msgCls);
  renderTexIn($('s41-msg'));
}
function s41Reset() {
  s41.sel = null; s41.k = null; s41.dropped = false; s41.msg = '';
  s41Anim.run(1, function () {}, null);
  s41Render(1); s41UI();
}
s41Svg.addEventListener('click', function (e) {
  if (s41Anim.busy()) return;
  var q = svgXY(s41Svg, e), ux = (q.x - G41.x0) / G41.u, uy = (G41.y0 - q.y) / G41.u;
  if (s41.sel !== null && !s41.dropped) {
    var kx = Math.sqrt(s41.sel);
    var k = Math.round(uy);
    if (k >= 1 && k <= G41.K && Math.hypot(ux - kx, uy - k) < 0.4) {
      s41.k = k; s41.msg = ''; s41Render(1); s41UI(); return;
    }
  }
  if (Math.abs(uy) < 0.5) {
    var best = null, bd = 1e9;
    s41Mats().forEach(function (n) {
      var d = Math.abs(Math.sqrt(n) - ux);
      if (d < bd) { bd = d; best = n; }
    });
    if (best !== null && bd < 0.3) {
      s41.sel = best; s41.k = null; s41.dropped = false; s41.msg = '';
      s41Render(1); s41UI();
    }
  }
});
$('s41-reset').onclick = s41Reset;
$('s41-drop').onclick = function () {
  var m = s41.sel + s41.k * s41.k;
  if (Math.sqrt(m) > G41.max + 0.3) {
    s41.msg = '새 점이 수직선 범위를 넘어요. 다른 높이를 골라 보세요.'; s41.msgCls = 'bad'; s41UI(); return;
  }
  s41.dropped = true; s41UI();
  s41Anim.run(1000, function (p) { s41Render(p); }, function () {
    var exists = isSq(m) || s41.made.indexOf(m) >= 0;
    var html = '<span class="tex" data-tex="\\sqrt{' + s41.sel + '+' + s41.k + '^2}=' + sqTex(m) + '"></span> ';
    if (exists) {
      html += isSq(m) ? '정수 ' + isSq(m) + '이에요. (정수 눈금은 이미 있어요)' : '이미 수직선에 있는 점이에요.';
      s41.msgCls = '';
    } else {
      s41.made.push(m);
      html += '새 점을 만들었어요!';
      s41.msgCls = 'good';
    }
    if (G41_GOALS.indexOf(m) >= 0 && !s41.got[m]) {
      s41.got[m] = true;
      html += '<br>목표 <span class="tex" data-tex="' + sqTex(m) + '"></span> 달성!';
      s41.msgCls = 'good';
    }
    s41.msg = html;
    s41Render(1); s41UI();
  });
};
$('s41-a1').oninput = function () { s41.a1 = this.value; };
s41Render(1); s41UI();

/* ═════════════ 4-2 탐구 ═════════════ */
var G42 = { x0: 222, y0: 470, u: 32, min: -6, max: 16 };
var s42 = { goal: 3, got: {}, p: null, q: null, circP: 1, dropped: false, pairs: [], msg: '', a1: '', a2: '' };
var G42_GOALS = [3, 6, 7, 11, 12, 14, 15];
var s42Anim = Animator();
var s42Svg = $('s42-svg'), s42Static = el('g', {}, s42Svg), s42Dyn = el('g', {}, s42Svg);
axis(s42Static, G42);
el('line', { x1: G42.x0, y1: G42.y0, x2: G42.x0, y2: 30, class: 'axis', 'marker-end': 'url(#arrow)' }, s42Static);
nmLabel(s42Static, G42.x0 - 14, 40, 'y', '#333').style.fontStyle = 'italic';
function s42X(v) { return G42.x0 + v * G42.u; }
function s42Render(p) {
  var g = s42Dyn; clear(g);
  s42.pairs.forEach(function (pr2) {
    el('circle', { cx: s42X(Math.sqrt(pr2.n)), cy: G42.y0, r: 4, class: 'pt-irr' }, g);
  });
  var P = s42.p, Q = s42.q, both = P !== null && Q !== null;
  var cp = s42.circP;
  if (both) {
    var h = Math.sqrt(P * Q), hy = G42.y0 - h * G42.u, r = (P + Q) / 2 * G42.u;
    var cxu = (Q - P) / 2, cpx = s42X(cxu);
    if (cp >= 1) {
      el('polygon', { points: s42X(-P) + ',' + G42.y0 + ' ' + G42.x0 + ',' + G42.y0 + ' ' + G42.x0 + ',' + hy, fill: '#dce9fb' }, g);
      el('polygon', { points: G42.x0 + ',' + G42.y0 + ' ' + s42X(Q) + ',' + G42.y0 + ' ' + G42.x0 + ',' + hy, fill: '#fdebd3' }, g);
    }
    var cpts = arcPoints(cpx, G42.y0, r, 0, Math.PI, cp);
    el('path', { d: 'M' + cpts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' L'),
      fill: 'none', stroke: '#1d62d6', 'stroke-width': 2.5 }, g);
    if (cp >= 1) {
      el('line', { x1: s42X(-P), y1: G42.y0, x2: G42.x0, y2: hy, stroke: '#1d62d6', 'stroke-width': 1.5 }, g);
      el('line', { x1: s42X(Q), y1: G42.y0, x2: G42.x0, y2: hy, stroke: '#1d62d6', 'stroke-width': 1.5 }, g);
      el('line', { x1: G42.x0, y1: G42.y0, x2: G42.x0, y2: hy, stroke: '#1a8a3a', 'stroke-width': 4 }, g);
      sideMark(g, s42X(-P / 2), G42.y0 - 16, String(P), '#1d62d6');
      sideMark(g, G42.x0 + 14, (G42.y0 + hy) / 2, 'h', '#1a8a3a');
      sideMark(g, s42X(Q / 2), G42.y0 - 16, String(Q), '#e08a1e');
      el('circle', { cx: G42.x0, cy: hy, r: 6, fill: '#1a8a3a' }, g);
      nmLabel(g, G42.x0 - 14, hy - 6, 'H', '#1a8a3a');
    }
    if (cp < 1) {
      var e = cpts[cpts.length - 1];
      compass(g, cpx, G42.y0, e[0], e[1]);
    }
  }
  if (P !== null) {
    el('circle', { cx: s42X(-P), cy: G42.y0, r: 6, class: 'pt-a' }, g);
    nmLabel(g, s42X(-P) - 12, G42.y0 - 10, 'A', '#d33');
  }
  if (Q !== null) {
    el('circle', { cx: s42X(Q), cy: G42.y0, r: 6, class: 'pt-a' }, g);
    nmLabel(g, s42X(Q) + 14, G42.y0 - 10, 'B', '#d33');
  }
  if (both && cp >= 1 && s42.dropped) {
    var hh2 = Math.sqrt(P * Q);
    var pb = drawArc(g, arcPoints(G42.x0, G42.y0, hh2 * G42.u, Math.PI / 2, 0, p));
    el('circle', { cx: pb[0], cy: pb[1], r: 4.5, fill: '#f19a1e' }, g);
    if (p >= 1) {
      el('circle', { cx: pb[0], cy: G42.y0, r: 6, class: 'pt-irr' }, g);
      mlabel(g, pb[0], G42.y0 + 50, sqTex(P * Q), 'o', 90);
    } else {
      compass(g, G42.x0, G42.y0, pb[0], pb[1]);
    }
  }
}
function s42UI() {
  var both = s42.p !== null && s42.q !== null, ready = both && s42.circP >= 1;
  setSteps($('s42-steps'), s42.dropped ? -1 : (ready ? 2 : (both ? 1 : 0)), s42.dropped ? 3 : (ready ? 2 : (both ? 1 : 0)));
  $('s42-drop').disabled = !(ready && !s42.dropped && !s42Anim.busy());
  var box = $('s42-box');
  if (ready) {
    var n = s42.p * s42.q;
    box.hidden = false;
    box.className = 'box blue';
    box.innerHTML = tx('\\angle \\mathrm{AHB} = 90^\\circ') + ' (지름에 대한 원주각)이므로<br>' +
      tx('\\triangle \\mathrm{AOH} \\backsim \\triangle \\mathrm{HOB}') + '<br>' +
      tx(s42.p + ' : h = h : ' + s42.q) + '<br>' +
      tx('h^2 = ' + s42.p + '\\times' + s42.q + ' = ' + n + ',\\quad h = ' + sqTex(n)) +
      '<div class="note">h는 원의 중심이 아니라 원점 O에서 잰 높이입니다.</div>';
  } else { box.hidden = true; }
  goalButtons($('s42-goals'), G42_GOALS, s42, function (n) { s42.goal = n; s42UI(); });
  renderTexIn($('s42-goals'));
  var list = $('s42-pairs');
  list.innerHTML = s42.pairs.length ? s42.pairs.map(function (x) {
    return '<span>' + tx('(' + (-x.p) + ',0),(' + x.q + ',0)\\ \\to\\ ' + sqTex(x.n)) + '</span>';
  }).join('') : '<span class="none">아직 없음</span>';
  showMsg($('s42-msg'), s42.msg, s42.msgCls);
  renderTexIn($('s42-msg'));
}
function s42Reset() {
  s42.p = null; s42.q = null; s42.dropped = false; s42.msg = ''; s42.circP = 1;
  s42Anim.run(1, function () {}, null);
  s42Render(1); s42UI();
}
s42Svg.addEventListener('click', function (e) {
  if (s42Anim.busy()) return;
  var q = svgXY(s42Svg, e), ux = (q.x - G42.x0) / G42.u, uy = (G42.y0 - q.y) / G42.u;
  var xi = Math.round(ux);
  if (Math.abs(uy) > 0.8 || Math.abs(ux - xi) > 0.45 || xi === 0 || xi < G42.min || xi > G42.max) return;
  if (s42.dropped) { s42.dropped = false; s42.msg = ''; }
  if (xi < 0) s42.p = -xi; else s42.q = xi;
  if (s42.p !== null && s42.q !== null) {
    s42.circP = 0; s42Render(1); s42UI();
    s42Anim.run(1100, function (q) { s42.circP = q; s42Render(1); }, s42UI);
  } else { s42Render(1); s42UI(); }
});
$('s42-reset').onclick = s42Reset;
$('s42-drop').onclick = function () {
  var n = s42.p * s42.q;
  s42.dropped = true; s42UI();
  s42Anim.run(1000, function (p) { s42Render(p); }, function () {
    var html = '<span class="tex" data-tex="h=\\sqrt{' + s42.p + '\\times' + s42.q + '}=' + sqTex(n) + '"></span> ';
    if (n === s42.goal) {
      html += '<br>목표 <span class="tex" data-tex="' + sqTex(n) + '"></span>을(를) 나타냈어요!';
      s42.msgCls = 'good';
      s42.got[n] = true;
      var dup = s42.pairs.some(function (x) { return x.p === s42.p && x.q === s42.q; });
      if (!dup) s42.pairs.push({ p: s42.p, q: s42.q, n: n });
    } else {
      html += '<br>선택한 목표 <span class="tex" data-tex="\\sqrt{' + s42.goal + '}"></span>이(가) 아니에요. ' +
        '<span class="tex" data-tex="pq=' + s42.goal + '"></span>이 되도록 두 점을 다시 골라 보세요.';
      s42.msgCls = 'bad';
    }
    s42.msg = html;
    s42Render(1); s42UI();
  });
};
$('s42-a1').oninput = function () { s42.a1 = this.value; };
$('s42-a2').oninput = function () { s42.a2 = this.value; };
s42Render(1); s42UI();

/* ═════════════ 탐구 결과 ═════════════ */
function renderResult() {
  var irr = Object.keys(s3.found).map(Number).filter(function (n) { return !isSq(n); })
    .sort(function (a, b) { return a - b; });
  var own41 = s41.made.slice(1);
  var rows = [
    ['3단계', [
      ['찾은 무리수 ' + irr.length + '개', irr.length ? irr.map(function (n) { return tx('\\sqrt{' + n + '}'); }).join(' , ') : null],
      ['규칙', 'a1', s3.a1],
      ['나타낼 수 없는 수와 이유', 'a2', s3.a2]
    ]],
    ['4-1', [
      ['만든 수', own41.length ? own41.map(function (n) { return tx('\\sqrt{' + n + '}'); }).join(' , ') : null],
      ['좋은 점·불편한 점', 'a', s41.a1]
    ]],
    ['4-2', [
      ['성공한 두 점', s42.pairs.length ? s42.pairs.map(function (x) {
        return tx(sqTex(x.n) + ':(' + (-x.p) + ',0),(' + x.q + ',0)'); }).join(' , ') : null],
      ['√6을 나타내는 다른 두 점', 'a', s42.a1],
      ['일반화', 'a', s42.a2]
    ]]
  ];
  var tbl = $('rs-table'); tbl.innerHTML = '';
  rows.forEach(function (r) {
    var tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td');
    th.textContent = r[0];
    r[1].forEach(function (item) {
      var d = document.createElement('div');
      var lab = '<span class="k">' + item[0] + '</span> ';
      if (item[1] === 'a1' || item[1] === 'a2' || item[1] === 'a') {
        var txt = (item[2] || '').trim();
        d.innerHTML = lab + (txt ? '<div class="ans"></div>' : '<span class="none">(적지 않음)</span>');
        if (txt) d.querySelector('.ans').textContent = txt;
      } else {
        d.innerHTML = lab + (item[1] || '<span class="none">아직 없음</span>');
      }
      d.style.marginBottom = '6px';
      td.appendChild(d);
    });
    tr.appendChild(th); tr.appendChild(td); tbl.appendChild(tr);
  });
  checkId();
}
var idTouched = { 'rs-id': false, 'rs-name': false };
function checkId() {
  var bad = false;
  ['rs-id', 'rs-name'].forEach(function (id) {
    var inp = $(id), isBad = idTouched[id] && !inp.value.trim();
    inp.className = isBad ? 'bad' : '';
    if (isBad) bad = true;
  });
  $('rs-warn').hidden = !bad;
}
['rs-id', 'rs-name'].forEach(function (id) {
  function touch() { idTouched[id] = true; checkId(); }
  $(id).oninput = touch;
  $(id).onblur = touch;
});
})();
