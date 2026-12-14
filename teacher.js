/* 교사용 화면 — 내용 검사·직렬화·GitHub 연결·화면. script.js 의 함수를 함께 씁니다. */

/* ========== 1. 내용 검사 ========== */

var LEVELS = ['기본', '발전', '고난도'];
var KIND_NAMES = { input: '직접 입력', choice: '하나 고르기', multi: '모두 고르기', compare: '부등호' };

function isText(v) { return typeof v === 'string' && v.trim() !== ''; }
function isIndex(v, n) { return typeof v === 'number' && v % 1 === 0 && v >= 0 && v < n; }

// 문제 하나의 문제점(한국어 문장 목록)
function questionErrors(q) {
  var out = [];
  if (!q || typeof q !== 'object') return ['문제가 없어요.'];
  if (!isText(q.prompt)) out.push('문제가 비어 있어요.');
  if (!isText(q.hint)) out.push('도움말이 비어 있어요.');
  if (!isText(q.solution)) out.push('풀이가 비어 있어요.');
  if (q.kind === 'input') {
    if (typeof q.answer !== 'string' || !parseAnswer(q.answer)) out.push('정답을 읽을 수 없어요. (예: ±7, √5, 3/4, 1+√3)');
    else if (grade(q, q.answer) !== 'correct') out.push('"근호 없이" 문제인데 정답에 √가 있어요.');
  } else if (q.kind === 'choice' || q.kind === 'multi') {
    var list = Array.isArray(q.choices) ? q.choices : [];
    if (list.length < 2 || !list.every(isText)) out.push('보기를 2개 이상, 빈칸 없이 써 주세요.');
    else if (q.kind === 'choice' && !isIndex(q.answer, list.length)) out.push('정답 보기를 골라 주세요.');
    else if (q.kind === 'multi') {
      var a = Array.isArray(q.answer) ? q.answer : [];
      var ok = a.length > 0 && a.every(function (i, k) { return isIndex(i, list.length) && a.indexOf(i) === k; });
      if (!ok) out.push('정답 보기를 하나 이상 골라 주세요.');
    }
  } else if (q.kind === 'compare') {
    if (['<', '=', '>'].indexOf(q.answer) < 0) out.push('정답 부등호(<, =, >)를 골라 주세요.');
    if (isText(q.prompt) && q.prompt.indexOf('○') < 0) out.push('부등호 문제에는 ○ 가 있어야 해요. (예: 4 ○ √15)');
  } else out.push('답 방식을 골라 주세요.');
  return out;
}

// 전체 내용 검사. 빈 배열이면 저장해도 됩니다.
function validateContent(c) {
  var errors = [];
  function add(where, list) { list.forEach(function (m) { errors.push(where + ': ' + m); }); }
  [1, 2, 3, 4].forEach(function (u) {
    var list = (c.hard && c.hard[u]) || [];
    if (list.length !== 3) add('고난도 ' + u, ['문제가 3개여야 해요.']);
    list.forEach(function (q, i) { add('고난도 ' + u + '-' + (i + 1), questionErrors(q)); });
    var card = c.cards && c.cards[u];
    if (!card || !isText(card.title) || !Array.isArray(card.points) || !card.points.length || !card.points.every(isText))
      add('개념 카드 ' + u, ['제목과 요점을 빈칸 없이 써 주세요.']);
  });
  var test = c.unitTest || [];
  if (test.length !== 12) add('중단원 점검', ['문제가 12개여야 해요.']);
  test.forEach(function (q, i) {
    var where = '점검 ' + (i + 1);
    if (!q || q.unit !== Math.floor(i / 3) + 1 || q.level !== LEVELS[i % 3]) add(where, ['소단원·수준 순서가 바뀌었어요.']);
    add(where, questionErrors(q));
  });
  if (!isText(c.keyAnswer)) add('핵심 질문의 답', ['내용이 비어 있어요.']);
  var extras = c.extras || [];
  if (extras.length !== 5) add('읽기 자료', ['5개여야 해요.']);
  extras.forEach(function (x, i) { if (!x || !isText(x.title) || !isText(x.body)) add('읽기 자료 ' + (i + 1), ['제목과 본문을 써 주세요.']); });
  return errors;
}

/* ========== 2. content.js 쓰고 읽기 ========== */

var CONTENT_HEAD = '/* 고칠 수 있는 내용 — 교사용 화면(teacher.html)에서 저장하면 이 파일 전체가 다시 쓰입니다.\n' +
  ' * 수식 표기: 근호 √5 또는 √(…), 분수 {분자/분모}, 제곱 ², 빼기 −\n' +
  ' * "var CONTENT = " 부터 "// END CONTENT" 사이는 JSON 모양이어야 합니다.\n' +
  ' */\n';
var CONTENT_TAIL = ';\n// END CONTENT\n' +
  'var HARD = CONTENT.hard, UNIT_TEST = CONTENT.unitTest, CARDS = CONTENT.cards, KEY_ANSWER = CONTENT.keyAnswer, EXTRAS = CONTENT.extras;\n';

function serializeContent(content) {
  return CONTENT_HEAD + 'var CONTENT = ' + JSON.stringify(content, null, 2) + CONTENT_TAIL;
}

// 실행하지 않고 JSON 부분만 읽습니다.
function parseContent(text) {
  var m = /^var CONTENT = ([\s\S]*?);\n\/\/ END CONTENT$/m.exec(String(text).replace(/\r\n/g, '\n'));
  if (!m) throw new Error('content.js 형식이 아니에요.');
  return JSON.parse(m[1]);
}

/* ========== 3. GitHub 연결 ========== */

var REPO_OWNER = 'Y-W72', REPO_NAME = 'pdf-grah', REPO_BRANCH = 'main', REPO_PATH = 'content.js';
var API = 'https://api.github.com';

function toBase64(text) {
  var bytes = new TextEncoder().encode(text), bin = '';
  for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
function fromBase64(b64) {
  var bin = atob(String(b64).replace(/\s+/g, ''));
  return new TextDecoder('utf-8').decode(Uint8Array.from(bin, function (c) { return c.charCodeAt(0); }));
}
function teacherError(code) { var e = new Error(code); e.code = code; return e; }
function codeForStatus(status) {
  if (status === 401) return 'auth';
  if (status === 403 || status === 404) return 'forbidden';
  if (status === 409 || status === 422) return 'conflict';
  return 'network';
}

// 토큰은 api.github.com 으로만 보냅니다.
function createRepo(fetchFn, token) {
  var fileUrl = API + '/repos/' + REPO_OWNER + '/' + REPO_NAME + '/contents/' + REPO_PATH;
  function call(url, method, body) {
    var opt = { method: method || 'GET', cache: 'no-store',
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' } };
    if (body) opt.body = JSON.stringify(body);
    return fetchFn(url, opt).then(function (res) {
      if (!res.ok) throw teacherError(codeForStatus(res.status));
      return res.json();
    }, function () { throw teacherError('network'); });
  }
  return {
    verify: function () {
      return call(API + '/user').then(function (u) {
        if (String(u.login).toLowerCase() !== REPO_OWNER.toLowerCase()) throw teacherError('forbidden');
        return { login: u.login };
      });
    },
    load: function () {
      return call(fileUrl + '?ref=' + REPO_BRANCH).then(function (f) {
        try { return { content: parseContent(fromBase64(f.content)), sha: f.sha }; }
        catch (e) { throw teacherError('format'); }
      });
    },
    save: function (content, sha) {
      return call(fileUrl, 'PUT', { message: '교사 화면에서 내용 수정', content: toBase64(serializeContent(content)), sha: sha, branch: REPO_BRANCH })
        .then(function (r) { return { sha: r.content.sha }; });
    }
  };
}

/* ========== 4. 토큰 보관 ========== */

var TOKEN_KEY = 'sqrt-teacher-token';
// 기본은 창을 닫으면 사라지는 session, 「기억」을 고른 때만 local
function saveToken(token, remember, session, local) {
  (remember ? local : session).setItem(TOKEN_KEY, token);
  (remember ? session : local).removeItem(TOKEN_KEY);
}
function loadToken(session, local) { return session.getItem(TOKEN_KEY) || local.getItem(TOKEN_KEY) || null; }
function clearToken(session, local) { session.removeItem(TOKEN_KEY); local.removeItem(TOKEN_KEY); }
