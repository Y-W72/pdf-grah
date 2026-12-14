/* 교사용 화면 — 내용 검사·직렬화·GitHub 연결·화면. script.js 의 함수를 함께 씁니다. */

/* ========== 1. 내용 검사 ========== */

var LEVELS = ['기본', '발전', '고난도'];
var HARD_COUNT = 9;   // 소단원마다 고난도 문제 수 (학생에게는 3문제씩 무작위)
var EXTRA_COUNT = 11, THINK_COUNT = 6;
var TEST_COUNT = 36;  // 점검: 소단원×수준 12칸 × 3문제 (학생에게는 칸마다 1문제씩)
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
    if (list.length !== HARD_COUNT) add('고난도 ' + u, ['문제가 ' + HARD_COUNT + '개여야 해요.']);
    list.forEach(function (q, i) { add('고난도 ' + u + '-' + (i + 1), questionErrors(q)); });
    var card = c.cards && c.cards[u];
    if (!card || !isText(card.title) || !Array.isArray(card.points) || !card.points.length || !card.points.every(isText))
      add('개념 카드 ' + u, ['제목과 요점을 빈칸 없이 써 주세요.']);
  });
  var test = c.unitTest || [];
  if (test.length !== TEST_COUNT) add('중단원 점검', ['문제가 ' + TEST_COUNT + '개여야 해요.']);
  test.forEach(function (q, i) {
    var where = '점검 ' + (i + 1);
    if (!q || q.unit !== Math.floor(i / 9) + 1 || q.level !== LEVELS[Math.floor(i / 3) % 3]) add(where, ['소단원·수준 순서가 바뀌었어요.']);
    add(where, questionErrors(q));
  });
  if (!isText(c.keyAnswer)) add('핵심 질문의 답', ['내용이 비어 있어요.']);
  var extras = c.extras || [];
  if (extras.length !== EXTRA_COUNT) add('읽기 자료', [EXTRA_COUNT + '개여야 해요.']);
  extras.forEach(function (x, i) { if (!x || !isText(x.title) || !isText(x.body)) add('읽기 자료 ' + (i + 1), ['제목과 본문을 써 주세요.']); });
  var thinks = c.thinks || [];
  if (thinks.length !== THINK_COUNT) add('생각해 볼 것', [THINK_COUNT + '개여야 해요.']);
  thinks.forEach(function (x, i) { if (!x || !isText(x.question) || !isText(x.guide)) add('생각해 볼 것 ' + (i + 1), ['질문과 길잡이를 써 주세요.']); });
  (c.papers || []).forEach(function (x, i) {
    if (!x || !isText(x.cite) || !isText(x.note)) add('참고 논문 ' + (i + 1), ['서지 정보와 시사점을 써 주세요.']);
    else if (typeof x.url !== 'string' || !/^https:\/\/\S+$/.test(x.url)) add('참고 논문 ' + (i + 1), ['링크는 https:// 로 시작해야 해요.']);
  });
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

/* 저장 중에 다시 부르면 null (두 번 저장 방지) */
function buildSaver(repo) {
  var busy = false;
  return function (content, sha) {
    if (busy) return null;
    busy = true;
    return repo.save(content, sha).then(
      function (r) { busy = false; return r; },
      function (e) { busy = false; throw e; });
  };
}

/* ========== 5. 교사 화면 ========== */

var TABS = [['hard', '고난도'], ['test', '중단원 점검'], ['cards', '개념 카드'], ['reading', '읽기 자료'], ['papers', '참고 논문'], ['auto', '자동 문제 보기']];
var ERROR_TEXT = {
  auth: '토큰이 틀렸거나 만료됐어요. 토큰을 다시 확인해 주세요.',
  forbidden: '이 토큰으로는 읽거나 저장할 수 없어요. Y-W72 계정의 토큰인지, pdf-grah 저장소에 Contents: Read and write 권한이 있는지 확인해 주세요.',
  conflict: '다른 곳에서 먼저 바뀌었어요. 「새로 불러오기」를 누른 뒤 다시 저장해 주세요. 쓰던 내용은 그대로 있어요.',
  network: 'GitHub에 연결하지 못했어요. 인터넷을 확인하고 다시 해 주세요.',
  format: '저장소의 content.js 형식이 달라 읽지 못했어요.'
};

function clone(v) { return JSON.parse(JSON.stringify(v)); }
function webStore(name) {
  try { var s = window[name]; s.getItem(TOKEN_KEY); return s; }
  catch (e) { return { getItem: function () { return null; }, setItem: function () {}, removeItem: function () {} }; }
}

function startTeacher(root) {
  var session = webStore('sessionStorage'), local = webStore('localStorage');
  var T = null;   // 로그인 뒤 상태

  function fetchFn(url, opt) { return window.fetch(url, opt); }
  function note(text, cls) { return el('div', cls || 'note', escapeHtml(text)); }
  function itemName(path) {
    if (path[0] === 'hard') return '고난도 ' + path[1] + '-' + (path[2] + 1);
    if (path[0] === 'unitTest') return '점검 ' + (path[1] + 1);
    if (path[0] === 'cards') return '개념 카드 ' + path[1];
    if (path[0] === 'keyAnswer') return '핵심 질문의 답';
    if (path[0] === 'thinks') return '생각해 볼 것 ' + (path[1] + 1);
    if (path[0] === 'papers') return '참고 논문 ' + (path[1] + 1);
    return '읽기 자료 ' + (path[1] + 1);
  }
  function getAt(c, path) { return path.reduce(function (o, k) { return o[k]; }, c); }
  function setAt(c, path, value) {
    var o = c;
    for (var i = 0; i < path.length - 1; i++) o = o[path[i]];
    o[path[path.length - 1]] = value;
  }
  function dirty() { return Boolean(T && T.edit && JSON.stringify(T.edit.draft) !== JSON.stringify(getAt(T.content, T.edit.path))); }
  function mayDiscard() { return !dirty() || window.confirm('저장하지 않은 내용이 있어요. 버릴까요?'); }
  window.addEventListener('beforeunload', function (e) { if (dirty()) { e.preventDefault(); e.returnValue = ''; } });

  /* ----- 로그인 ----- */
  function showLogin(message) {
    T = null; root.innerHTML = '';
    root.appendChild(el('h1', '', '교사용'));
    var form = el('form', 'card');
    form.appendChild(el('label', '', 'GitHub 토큰'));
    var input = el('input'); input.type = 'password'; input.autocomplete = 'off';
    form.appendChild(input);
    var rememberLabel = el('label', 'check');
    var remember = el('input'); remember.type = 'checkbox';
    rememberLabel.appendChild(remember);
    rememberLabel.appendChild(document.createTextNode(' 이 컴퓨터에 기억 (교실 공용 PC에서는 끄세요)'));
    form.appendChild(rememberLabel);
    var go = el('button', 'wide primary', '로그인'); go.type = 'submit';
    form.appendChild(go);
    var status = el('div');
    if (message) status.appendChild(note(message, 'note'));
    form.appendChild(status);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var token = input.value.trim();
      if (!token) return;
      go.disabled = true; status.innerHTML = '확인하는 중…';
      connect(token, function () { saveToken(token, remember.checked, session, local); },
        function (err) { go.disabled = false; status.innerHTML = ''; status.appendChild(note(ERROR_TEXT[err.code] || ERROR_TEXT.network)); });
    });
    root.appendChild(form);
    root.appendChild(el('div', 'note',
      '<b>처음이신가요? 토큰 만드는 방법</b><ol>' +
      '<li><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">GitHub 토큰 만들기 화면</a>을 엽니다 (Fine-grained token).</li>' +
      '<li>이름을 적고 만료일(Expiration)을 정합니다.</li>' +
      '<li>Repository access → <b>Only select repositories</b> → <b>pdf-grah</b></li>' +
      '<li>Permissions → Repository permissions → <b>Contents: Read and write</b></li>' +
      '<li>Generate token → 나온 글자를 복사해 위에 붙여 넣습니다.</li></ol>' +
      '토큰은 비밀번호와 같아요. 다른 사람에게 보내지 마세요.'));
    root.appendChild(el('a', 'link', '← 학생 화면')).href = 'index.html';
  }

  function connect(token, onOk, onFail) {
    var repo = createRepo(fetchFn, token);
    repo.verify().then(function () { return repo.load(); }).then(function (r) {
      onOk();
      T = { repo: repo, saver: buildSaver(repo), content: r.content, sha: r.sha, tab: 'hard', edit: null, message: '', auto: { unit: 1, stage: 1 } };
      render();
    }).catch(onFail);
  }

  /* ----- 공통 ----- */
  function render() {
    root.innerHTML = '';
    var bar = el('div', 'topbar');
    bar.appendChild(el('span', 'title', '교사용'));
    bar.appendChild(button('로그아웃', 'link', function () {
      if (!mayDiscard()) return;
      clearToken(session, local); showLogin();
    }));
    root.appendChild(bar);
    var tabs = el('div', 'chips');
    TABS.forEach(function (t) {
      tabs.appendChild(button(t[1], 'chip' + (T.tab === t[0] ? ' open' : ''), function () {
        if (!mayDiscard()) return;
        T.tab = t[0]; T.edit = null; T.message = ''; render();
      }));
    });
    root.appendChild(tabs);
    if (T.message) root.appendChild(note(T.message));
    if (T.tab === 'hard') {
      [1, 2, 3, 4].forEach(function (u) {
        root.appendChild(el('h2', 'group', u + '. ' + UNIT_NAMES[u]));
        root.appendChild(el('div', 'small', '9문제 중 3문제가 무작위로 나가요.'));
        T.content.hard[u].forEach(function (q, i) { item(['hard', u, i]); });
      });
    } else if (T.tab === 'test') {
      root.appendChild(el('div', 'small', '칸(소단원 · 수준)마다 3문제가 있고, 학생에게는 칸마다 1문제씩 무작위로 나가요.'));
      T.content.unitTest.forEach(function (q, i) {
        if (i % 3 === 0) root.appendChild(el('h2', 'group', escapeHtml(q.unit + '. ' + UNIT_NAMES[q.unit] + ' · ' + q.level)));
        item(['unitTest', i]);
      });
    } else if (T.tab === 'cards') {
      [1, 2, 3, 4].forEach(function (u) { item(['cards', u]); });
    } else if (T.tab === 'reading') {
      item(['keyAnswer']);
      T.content.thinks.forEach(function (x, i) { item(['thinks', i]); });
      T.content.extras.forEach(function (x, i) { item(['extras', i]); });
    } else if (T.tab === 'papers') {
      root.appendChild(el('div', 'small', '검색으로 실제로 있는 것을 확인한 논문만 넣었어요. 학생 화면에는 나오지 않아요.'));
      T.content.papers.forEach(function (x, i) { item(['papers', i]); });
    } else showAuto();
  }

  function samePath(a, b) { return a.join('/') === b.join('/'); }

  /* ----- 보기 ----- */
  function questionView(q) {
    var html = '<div>' + mathBlock(q.prompt) + '</div>';
    if (q.figure) html += '<div class="figure-box">' + q.figure + '</div>';
    if (q.choices) html += '<ol>' + q.choices.map(function (c) { return '<li>' + renderMath(c) + '</li>'; }).join('') + '</ol>';
    var answer;
    try { answer = answerText(q); } catch (e) { answer = '(정답 없음)'; }
    html += '<div>정답: <b>' + answer + '</b></div>';
    html += '<div class="small">도움말: ' + mathBlock(q.hint || '') + '</div>';
    html += '<div class="small">풀이: ' + mathBlock(q.solution || '') + '</div>';
    return html;
  }
  function itemView(path, v) {
    if (path[0] === 'hard' || path[0] === 'unitTest') return questionView(v);
    if (path[0] === 'cards') return '<b>' + escapeHtml(v.title) + '</b><ul>' + v.points.map(function (p) { return '<li>' + renderMath(p) + '</li>'; }).join('') + '</ul>';
    if (path[0] === 'keyAnswer') return mathBlock(v);
    if (path[0] === 'thinks') return '<b>' + mathBlock(v.question) + '</b><div class="small">길잡이: ' + mathBlock(v.guide) + '</div>';
    if (path[0] === 'papers') return paperListHtml([v]);
    return '<b>' + escapeHtml(v.title) + '</b><div>' + mathBlock(v.body) + '</div>';
  }
  function item(path) {
    var box = el('div', 'review');
    var name = itemName(path);

    box.appendChild(el('div', 'item-name', escapeHtml(name)));
    if (T.edit && samePath(T.edit.path, path)) editor(box);
    else {
      box.appendChild(el('div', '', itemView(path, getAt(T.content, path))));
      box.appendChild(button('고치기', 'link', function () {
        if (!mayDiscard()) return;
        T.edit = { path: path, draft: clone(getAt(T.content, path)) }; T.message = ''; render();
      }));
    }
    root.appendChild(box);
  }

  /* ----- 고치기 ----- */
  function editor(box) {
    var path = T.edit.path, lastField = null;
    var preview = el('div', 'hint'), errorsBox = el('div');
    var fields = el('div');

    function refresh() {
      var v = T.edit.draft;
      try { preview.innerHTML = itemView(path, v); } catch (e) { preview.innerHTML = '(미리보기를 만들 수 없어요)'; }
    }
    function field(label, value, rows, onInput) {
      fields.appendChild(el('label', '', label));
      var f = el(rows ? 'textarea' : 'input');
      if (rows) f.rows = rows;
      f.value = value;
      f.addEventListener('input', function () { onInput(f.value); refresh(); });
      f.addEventListener('focus', function () { lastField = f; });
      fields.appendChild(f);
      return f;
    }
    function insert(before, after) {
      var f = lastField;
      if (!f) return;
      var a = f.selectionStart, b = f.selectionEnd, picked = f.value.slice(a, b);
      f.value = f.value.slice(0, a) + before + picked + after + f.value.slice(b);
      f.focus();
      f.selectionStart = f.selectionEnd = a + before.length + picked.length;
      f.dispatchEvent(new Event('input'));
    }
    function select(label, options, value, onChange) {
      fields.appendChild(el('label', '', label));
      var s = el('select');
      options.forEach(function (o) { var op = el('option', '', escapeHtml(o[1])); op.value = o[0]; s.appendChild(op); });
      s.value = value;
      s.addEventListener('change', function () { onChange(s.value); });
      fields.appendChild(s);
    }

    function questionFields() {
      var q = T.edit.draft;
      field('문제', q.prompt, 3, function (v) { q.prompt = v; });
      select('답 방식', Object.keys(KIND_NAMES).map(function (k) { return [k, KIND_NAMES[k]]; }), q.kind, function (kind) {
        q.kind = kind;
        delete q.noRoot; delete q.choices;
        if (kind === 'choice') { q.choices = ['', '']; q.answer = -1; }
        else if (kind === 'multi') { q.choices = ['', '']; q.answer = []; }
        else q.answer = '';
        build();
      });
      if (q.kind === 'input') {
        field('정답 (예: ±7, √5, 3/4, 1+√3)', q.answer, 0, function (v) { q.answer = v; });
        var label = el('label', 'check'), box2 = el('input'); box2.type = 'checkbox'; box2.checked = Boolean(q.noRoot);
        box2.addEventListener('change', function () { if (box2.checked) q.noRoot = true; else delete q.noRoot; refresh(); });
        label.appendChild(box2); label.appendChild(document.createTextNode(' 학생이 근호(√) 없이 써야 함'));
        fields.appendChild(label);
      } else if (q.kind === 'compare') {
        select('정답', [['', '고르세요'], ['<', '<'], ['=', '='], ['>', '>']], q.answer, function (v) { q.answer = v; refresh(); });
      } else {
        var multi = q.kind === 'multi';
        fields.appendChild(el('label', '', '보기 (정답에 표시하세요)'));
        q.choices.forEach(function (c, i) {
          var row = el('div', 'choice-row');
          var mark = el('input'); mark.type = multi ? 'checkbox' : 'radio'; mark.name = 'right';
          mark.checked = multi ? q.answer.indexOf(i) >= 0 : q.answer === i;
          mark.addEventListener('change', function () {
            if (!multi) q.answer = i;
            else if (mark.checked) q.answer = q.answer.concat([i]).sort();
            else q.answer = q.answer.filter(function (k) { return k !== i; });
            refresh();
          });
          var text = el('input'); text.value = c;
          text.addEventListener('input', function () { q.choices[i] = text.value; refresh(); });
          text.addEventListener('focus', function () { lastField = text; });
          row.appendChild(mark); row.appendChild(text);
          row.appendChild(button('✕', 'key', function () {
            q.choices.splice(i, 1);
            if (multi) q.answer = q.answer.filter(function (k) { return k !== i; }).map(function (k) { return k > i ? k - 1 : k; });
            else q.answer = q.answer === i ? -1 : (q.answer > i ? q.answer - 1 : q.answer);
            build();
          }));
          fields.appendChild(row);
        });
        fields.appendChild(button('+ 보기 추가', 'link', function () { q.choices.push(''); build(); }));
      }
      field('도움말', q.hint, 3, function (v) { q.hint = v; });
      field('풀이', q.solution, 3, function (v) { q.solution = v; });
    }

    function build() {
      fields.innerHTML = ''; lastField = null;
      if (path[0] === 'hard' || path[0] === 'unitTest') questionFields();
      else if (path[0] === 'cards') {
        field('제목', T.edit.draft.title, 0, function (v) { T.edit.draft.title = v; });
        field('요점 (한 줄에 하나씩)', T.edit.draft.points.join('\n'), 8, function (v) {
          T.edit.draft.points = v.split('\n').filter(function (l) { return l.trim() !== ''; });
        });
      } else if (path[0] === 'keyAnswer') field('내용', T.edit.draft, 8, function (v) { T.edit.draft = v; });
      else if (path[0] === 'thinks') {
        field('질문', T.edit.draft.question, 2, function (v) { T.edit.draft.question = v; });
        field('생각 길잡이', T.edit.draft.guide, 5, function (v) { T.edit.draft.guide = v; });
      } else if (path[0] === 'papers') {
        field('서지 정보', T.edit.draft.cite, 3, function (v) { T.edit.draft.cite = v; });
        field('링크 (https://…)', T.edit.draft.url, 0, function (v) { T.edit.draft.url = v.trim(); });
        field('수업 시사점', T.edit.draft.note, 3, function (v) { T.edit.draft.note = v; });
      } else {
        field('제목', T.edit.draft.title, 0, function (v) { T.edit.draft.title = v; });
        field('본문', T.edit.draft.body, 8, function (v) { T.edit.draft.body = v; });
      }
      refresh();
    }

    var tools = el('div', 'chips');
    [['√( )', '√(', ')'], ['{분/모}', '{', '/}'], ['²', '²', ''], ['±', '±', ''], ['−', '−', ''], ['○', '○', ''], ['π', 'π', '']].forEach(function (t) {
      var b = button(t[0], 'chip', function () { insert(t[1], t[2]); });
      b.addEventListener('mousedown', function (e) { e.preventDefault(); });   // 입력칸의 커서 유지
      tools.appendChild(b);
    });
    box.appendChild(el('div', 'small', '수식 넣기: 입력칸을 누른 뒤 아래 버튼을 쓰세요.'));
    box.appendChild(tools);
    build();
    box.appendChild(fields);
    box.appendChild(el('label', '', '학생에게 보이는 모습'));
    box.appendChild(preview);
    box.appendChild(errorsBox);

    var save = button('저장', 'wide primary', function () {
      var full = clone(T.content);
      setAt(full, path, T.edit.draft);
      var errors = validateContent(full);
      errorsBox.innerHTML = '';
      if (errors.length) { errorsBox.appendChild(el('div', 'feedback wrong', errors.map(escapeHtml).join('<br>'))); return; }
      if (!dirty()) { errorsBox.appendChild(note('바뀐 내용이 없어요.')); return; }
      if (!window.confirm('「' + itemName(path) + '」을(를) 저장할까요? 학생 화면에 반영됩니다.')) return;
      var job = T.saver(full, T.sha), state = T;
      if (!job) return;
      save.disabled = true; save.textContent = '저장하는 중…';
      job.then(function (r) {
        if (T !== state) return;
        T.content = full; T.sha = r.sha;
        if (T.edit && samePath(T.edit.path, path)) T.edit = null;   // 그 사이 다른 항목을 고치기 시작했으면 그대로 둠
        T.message = '저장했어요. 학생 화면에는 1~10분 뒤 반영됩니다.';
        render(); window.scrollTo(0, 0);
      }, function (err) {
        save.disabled = false; save.textContent = '저장';
        errorsBox.innerHTML = '';
        errorsBox.appendChild(el('div', 'feedback wrong', escapeHtml(ERROR_TEXT[err.code] || ERROR_TEXT.network)));
        if (err.code === 'conflict') errorsBox.appendChild(button('새로 불러오기', 'wide', function () {
          state.repo.load().then(function (r) {
            state.content = r.content; state.sha = r.sha;
            state.message = '새로 불러왔어요. 고치던 항목을 확인하고 다시 저장해 주세요.';
            render();
          }, function (e) { errorsBox.appendChild(note(ERROR_TEXT[e.code] || ERROR_TEXT.network)); });
        }));
      });
    });
    box.appendChild(save);
    box.appendChild(button('취소', 'wide', function () { if (!mayDiscard()) return; T.edit = null; render(); }));
  }

  /* ----- 자동 문제 보기 ----- */
  function showAuto() {
    var pickRow = el('div', 'chips');
    [1, 2, 3, 4].forEach(function (u) {
      pickRow.appendChild(button(u + '. ' + UNIT_NAMES[u], 'chip' + (T.auto.unit === u ? ' open' : ''), function () { T.auto.unit = u; render(); }));
    });
    root.appendChild(pickRow);
    var stageRow = el('div', 'chips group');
    [1, 2].forEach(function (s) {
      stageRow.appendChild(button(STAGE_NAMES[s], 'chip' + (T.auto.stage === s ? ' open' : ''), function () { T.auto.stage = s; render(); }));
    });
    stageRow.appendChild(button('새로 뽑기', 'chip', render));
    root.appendChild(stageRow);
    root.appendChild(el('div', 'small', '유형마다 한 문제씩 예시예요. 이 문제들은 컴퓨터가 만들어서 여기서 고칠 수 없어요.'));
    GENERATORS[T.auto.unit][T.auto.stage].forEach(function (gen) {
      root.appendChild(el('div', 'review', questionView(gen(Math.random))));
    });
  }

  var token = loadToken(session, local);
  if (!token) showLogin();
  else {
    root.innerHTML = '로그인 확인 중…';
    connect(token, function () {}, function (err) {
      if (err.code === 'auth') clearToken(session, local);
      showLogin(ERROR_TEXT[err.code] || ERROR_TEXT.network);
    });
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', function () {
    var root = document.getElementById('teacher');
    if (root) startTeacher(root);
  });
}
