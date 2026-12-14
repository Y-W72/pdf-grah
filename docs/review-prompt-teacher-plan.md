아래는 중3 「제곱근과 실수」 학습 페이지(GitHub Pages)에 교사용 보기·편집 화면을 추가하는 "구현 계획"입니다. 설계는 확정했습니다.
학생 흐름은 소단원별 ①기본·②보충 → ③고난도 → 중단원 점검이며 이미 작동합니다.

수학 교사와 웹 개발자의 눈으로 다음을 봐 주세요.
1. 수업에서 쓰기에 빠진 것
2. 선생님(개발 비전문가)이 막힐 곳
3. 고친 뒤 채점이 이상해지거나 학생 화면이 망가지는 경우
4. 보안(토큰 보관·권한)

각 지적마다 "문제점 → 이유 → 고치는 방법"으로, 중요한 것부터 적어 주세요.

---

# 교사용 보기·편집 화면 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. **서브에이전트·worktree 없이** 이 폴더에서 구현하고, 마지막 검토도 직접 합니다.

**Goal:** 선생님이 GitHub 토큰으로 로그인해 문제를 보고 고쳐 저장하면 학생 화면에 반영되게 합니다.

**Architecture:** 고칠 수 있는 내용을 `content.js` 하나에 JSON 모양으로 모읍니다. `teacher.html`이 GitHub API로 그 파일을 읽고, 검사를 통과하면 파일 전체를 다시 씁니다. 검사·직렬화·API 호출은 화면과 분리한 함수로 만들어 `tests/tests.html`에서 검사합니다.

**Tech Stack:** HTML, CSS, 클래식 `<script src>` JavaScript, GitHub REST API, KaTeX(이미 포함)

**Spec:** `docs/superpowers/specs/2026-12-14-teacher-page-design.md`

## Global Constraints
- ES 모듈·로컬 `fetch` 금지. 학생 화면은 더블클릭으로 열려야 합니다.
- 저장소 `Y-W72/pdf-grah`, 브랜치 `main`, 쓰는 파일은 `content.js` 하나.
- 토큰은 `api.github.com` 외에 보내지 않고, 파일·로그·화면 글자에 남기지 않습니다. 검사에는 가짜 토큰과 가짜 `fetch`만 씁니다.
- 문제 개수 고정: 고난도 4×3, 점검 12(소단원×수준 유지), 카드 4, 읽기 자료 5.
- 화면 문구는 한국어, 폭 360px에서 가로 스크롤 없음.
- push는 선생님 확인 후.

## Review Focus
1. 저장 버튼 두 번 누르기 → 저장은 한 번 (Task 4)
2. 문제 글에 `<`, `>`, 따옴표, 줄바꿈, `;` 입력 → 저장 후 그대로 읽히고 태그로 해석되지 않음 (Task 2)
3. 만료·잘못된 토큰, 쓰기 권한 없는 토큰 → 원인을 알려 주고 입력 내용 유지 (Task 3)
4. 저장 안 한 채 창 닫기·탭 이동 → 확인 창 (Task 4)
5. 종류를 바꾼 문제(입력→고르기)에 이전 정답이 남음 → 저장 막힘 (Task 2)

## 파일 구조
| 파일 | 역할 |
|---|---|
| `content.js` (새) | `var CONTENT = {hard, unitTest, cards, keyAnswer, extras};` 와 기존 전역 이름 연결 |
| `questions.js` | 생성기와 `GGB_STEPS`만 남김 |
| `teacher.js` (새) | 검사, 직렬화, API, 토큰, 교사 화면. `#teacher`가 있을 때만 시작 |
| `teacher.html` (새) | `<main id="teacher">` |
| `index.html`, `script.js`, `style.css` | 연결, 「교사용」 링크, 제목 이스케이프, 모양 |

---

### Task 1: 내용을 `content.js`로 옮기기
**Files:** Create `content.js`; Modify `questions.js`, `index.html`, `tests/tests.html`, `tests/tests.js`
**Produces:** 전역 `CONTENT`, `HARD`, `UNIT_TEST`, `CARDS`, `KEY_ANSWER`, `EXTRAS` (모양은 지금과 같음). 파일 형식: 머리말 주석, `var CONTENT = <JSON>;`, `// END CONTENT`, 전역 이름 연결 줄. 읽는 순서는 `questions.js` → `content.js` → `script.js`.

- [ ] 검사 추가 → 실패 확인: 고정 정답 목록(`HARD_RESPONSES`, `TEST_RESPONSES`)을 `test('각 문제의 정답은 정답 처리')`로 바꿉니다. 입력형 `grade(q, q.answer)`, 나머지 `grade(q, q.answer)`가 `'correct'`. `eq(HARD, CONTENT.hard)` 추가.
- [ ] 옮기기 전 `JSON.stringify([HARD, UNIT_TEST, CARDS, KEY_ANSWER, EXTRAS])`를 임시로 저장해 두고, 옮긴 뒤 같은지 비교(글자 하나 안 바뀜).
- [ ] 전부 통과, `index.html` 확인 → 커밋 `refactor: 고칠 수 있는 내용을 content.js로 분리`

### Task 2: 내용 검사와 직렬화
**Files:** Create `teacher.js`; Modify `tests/tests.html`, `tests/tests.js`
**Consumes:** `grade`, `parseAnswer`
**Produces:**
- `validateContent(content) -> string[]` (빈 배열이면 통과, 문구 예: `'고난도 1-2: 정답을 읽을 수 없어요.'`)
- `serializeContent(content) -> string`, `parseContent(text) -> content` (`var CONTENT = `와 `;\n// END CONTENT` 사이를 `JSON.parse`, `eval` 금지, 형식이 다르면 throw)

검사 규칙: 문제·도움말·풀이 빈칸 금지 / `kind`는 `input|choice|multi|compare` / input은 `grade(q, q.answer) === 'correct'` / choice는 보기 2개 이상, 정답은 범위 안 정수 / multi는 정답 1개 이상, 중복 없음, 범위 안 / compare는 정답 `< = >`, 문제에 `○` / 개수 고정 / 카드 제목·요점, 읽기 자료 제목·본문, 핵심 답 빈칸 금지.

- [ ] 실패하는 검사 작성

```js
function copy() { return JSON.parse(JSON.stringify(CONTENT)); }
test('지금 내용은 통과', function () { eq(validateContent(copy()), []); });
test('읽을 수 없는 정답', function () { var c = copy(); c.hard[1][0].answer = '√'; eq(validateContent(c).length, 1); });
test('근호 없이 문제에 근호 정답', function () { var c = copy(); c.hard[1][1].answer = '√4'; eq(validateContent(c).length, 1); });
test('종류를 바꾸고 옛 정답', function () { var c = copy(); c.hard[1][0].kind = 'choice'; c.hard[1][0].choices = ['1', '2']; eq(validateContent(c).length, 1); });
test('왕복', function () { var c = copy(); c.hard[1][0].prompt = 'a<b "따옴표"\n;\n// END CONTENT'; eq(parseContent(serializeContent(c)), c); });
test('다른 형식', function () { var ok = false; try { parseContent('alert(1)'); } catch (e) { ok = true; } eq(ok, true); });
```
- [ ] 실패 확인 → 구현 → 통과 → 커밋 `feat: 교사 편집 내용 검사`

### Task 3: GitHub 연결과 토큰 보관
**Files:** Modify `teacher.js`, `tests/tests.js`
**Produces:**
- `createRepo(fetchFn, token) -> { verify(): Promise<{login}>, load(): Promise<{content, sha}>, save(content, sha): Promise<{sha}> }`
- 오류는 `{ code: 'auth'|'forbidden'|'conflict'|'network'|'format' }` (401 / 403·404 / 409·422 / 연결 실패 / 파싱 실패)
- `saveToken(token, remember, session, local)`, `loadToken(session, local) -> string|null`, `clearToken(session, local)`, 키 `sqrt-teacher-token`

`verify`는 `GET /user`의 `login`이 `Y-W72`가 아니면 `forbidden`. 헤더 `Authorization: Bearer`, `Accept: application/vnd.github+json`, `cache: 'no-store'`. 본문은 UTF-8 ↔ base64.

- [ ] 검사 틀에 `testAsync(name, fn)` 추가(모든 약속이 끝난 뒤 결과 표시)
- [ ] 실패하는 검사: 가짜 `fetch`로 ① 한글·순환마디 점이 load/save 왕복 ② 401→`auth`, 403→`forbidden`, 409→`conflict`, throw→`network` ③ 다른 계정→`forbidden` ④ 모든 요청 주소가 `https://api.github.com/`로 시작 ⑤ 기억 안 함이면 `local`에 없음, `clearToken` 후 `null`
- [ ] 실패 확인 → 구현 → 통과 → 커밋 `feat: GitHub 읽기·저장`

### Task 4: 교사 화면
**Files:** Create `teacher.html`; Modify `teacher.js`, `style.css`, `index.html`, `script.js`
**Consumes:** Task 2·3, `renderMath`, `mathBlock`, `el`, `button`, `escapeHtml`, `GENERATORS`

- 로그인(토큰 입력 `type="password"`, 「이 컴퓨터에 기억」, 토큰 만드는 방법: Fine-grained, 저장소 `pdf-grah`만, `Contents: Read and write`, 만료일)
- 탭 5개: 고난도 / 중단원 점검 / 개념 카드 / 읽기 자료 / 자동 문제 보기(소단원·단계 선택, 유형별 1문제, 「새로 뽑기」)
- 고치기: 한 번에 한 항목, 수식 넣기 버튼 `√( )` `{분/모}` `²` `±` `−`, 입력과 동시에 학생 화면 미리보기
- 저장: `validateContent` → 걸리면 목록 표시 → 확인 창(바뀌는 항목 이름) → `save` → "1~10분 뒤 반영". 저장 중 버튼 비활성. 실패해도 입력 유지, `conflict`는 「새로 불러오기」 안내
- 저장 안 한 변경이 있으면 `beforeunload`·탭 이동 때 확인
- `index.html` 첫 화면 맨 아래 「교사용」 링크. `script.js`의 카드 제목·읽기 자료 제목은 `escapeHtml`

- [ ] 검사 추가 → 실패 확인: `buildSaver(repo)`는 저장 중 다시 부르면 `null`
- [ ] 구현 → 통과
- [ ] 브라우저 확인: 가짜 `repo`를 콘솔에서 끼워 로그인 뒤 화면·고치기·미리보기·검사 실패 표시, 360px, 콘솔 오류 없음, 학생 화면이 전과 같음
- [ ] 커밋 `feat: 교사용 보기·편집 화면`

### 마지막: 직접 검토와 선생님 확인
- [ ] 설계안 9절 성공 기준 점검, 토큰 문자열이 저장소에 없는지 확인
- [ ] 선생님께 여쭌 뒤 push
- [ ] **실제 토큰 로그인과 저장은 선생님이 직접** 합니다(토큰은 제가 입력하지 않습니다): 고난도 도움말 한 곳을 고쳐 저장 → GitHub 기록과 학생 화면 반영 확인. 그 뒤 컴퓨터에서 `git pull`.
