아래는 제가 중학교 3학년 수학 수업에 쓰려는 웹 학습 자료의 "구현 계획"입니다. 설계안은 이미 확정했고, 이 계획대로 곧 만들 예정입니다.

[자료의 목적]
중3 「제곱근과 실수」 중단원 1(소단원 1 제곱근의 뜻, 2 제곱근의 성질, 3 무리수와 실수, 4 실수의 대소 관계)을
학생이 스스로 반복 학습하고, 자기 개념이 어디까지 완성됐는지 확인하게 하는 것입니다.

[학생 흐름]
첫 화면(핵심 질문: 넓이를 2배로 확대 복사하는데 왜 200%가 아니라 141.4%일까?)
→ 소단원 선택 → 개념 카드 → ① 기본(자동 생성, 3회 연속 정답이면 통과)
→ ② 보충(자동 생성, 더 어렵게, 3회 연속 정답이면 통과)
→ ③ 고난도(직접 작성한 3문제)
→ 3회 연속 오답이면 개념 카드 + 도움말을 보며 3문제 연습 후 다시 시작
→ 4개 소단원의 ②를 모두 통과하면 중단원 점검 12문제(소단원 × 기본·발전·고난도) → 나의 개념 지도
→ 마무리: 읽기 자료, 고등학교 연결, 실생활, 지오지브라로 √2를 수직선에 찍기

수학 교사의 입장에서 특히 다음을 봐 주세요.
1. 내 수학 수업(중3 교육과정)에 맞는가
2. 빠진 것
3. 학생이 막힐 곳
4. 수학적으로 틀린 곳 — 특히 Task 3·4의 문제 유형과 숫자 범위, Task 5의 고난도·점검 문제의 정답
5. 채점이 이상한 곳 — Task 1의 답 입력 규칙(같은 값의 다른 표기, 근호를 남긴 답 등)
6. 각 문제의 난이도가 기본/발전/고난도에 맞게 배치되었는지

각 지적마다 "문제점 → 이유 → 고치는 방법"으로, 중요한 것부터 적어 주세요.

---

# 「제곱근과 실수」 중단원 1 학습 페이지 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans 로 작업을 순서대로 구현합니다. **서브에이전트와 worktree 는 쓰지 않습니다**(선생님 지시). 마지막 코드 검토도 구현자가 직접 합니다. 단계는 체크박스(`- [ ]`)로 관리합니다.

**Goal:** 중3 학생이 소단원 1~4를 ①기본 → ②보충 → ③고난도로 반복 학습하고 중단원 점검으로 자기 개념을 확인하는 정적 웹 페이지를 만듭니다.

**Architecture:** 서버 없는 HTML/CSS/JS 입니다. `questions.js`에는 문제(자동 생성기와 직접 작성한 문제), `script.js`에는 채점·규칙·진행 저장·화면이 들어갑니다. 채점과 규칙은 화면과 분리한 함수로 만들어 `tests/tests.html`에서 검사합니다.

**Tech Stack:** HTML, CSS, 클래식 `<script src>` JavaScript. 라이브러리 없음(소단원 4의 지오지브라만 외부). 검사는 브라우저에서 합니다(PC에 Node 없음, Python 있음).

**Spec:** `docs/superpowers/specs/2026-12-14-square-roots-design.md` (함께 읽습니다)

## Global Constraints

- 첫 화면 파일은 `index.html`. 더블클릭으로 열려야 합니다. ES 모듈·로컬 `fetch` 금지.
- 파일: `index.html`, `style.css`, `script.js`, `questions.js`.
- 화면 문구는 모두 한국어. 휴대전화 폭 360px에서 가로 스크롤이 없어야 합니다.
- 교과서 PDF·본문·문제를 저장소에 넣지 않습니다. `.gitignore`에 `*.pdf`.
- 통과: **3회 연속 정답**. **3회 연속 오답** → 개념 카드 → 도움말이 보이는 연습 3문제(통과 횟수 제외) → 연속 기록 0에서 다시 시작.
- ③과 점검 문제는 직접 작성. ③은 문제당 2번 시도, 점검은 1번.
- 점검(12문제)은 소단원 4개의 ②를 모두 통과하면 열립니다.
- 핵심 질문 문구: "넓이를 2배로 확대 복사하는데 왜 200%가 아니라 141.4%일까?"

## Review Focus

1. 같은 답의 다른 표기(`±7` / `7,−7` / `-7, 7`, 하이픈과 `−`, 공백) → 모두 정답 (Task 1)
2. 빈칸·`√`만·`1/0`·`7,,` → "다시 써 주세요", 연속 기록 불변, 오류 없음 (Task 1)
3. 확인 버튼 두 번 누르기 / Enter 연타 → 한 번만 채점 (Task 2)
4. 저장소 사용 불가(사생활 보호 모드)·깨진 저장값 → 처음 상태로 정상 작동 (Task 2)
5. 오래 반복해 새 숫자가 바닥남 → 멈추지 않고 직전 문제만 피해서 계속 출제 (Task 2)

## 파일 구조

| 파일 | 역할 |
|---|---|
| `index.html` | `<main id="app">` 하나와 스타일·스크립트 연결 |
| `style.css` | 화면 모양, 근호·분수 표시 |
| `questions.js` | 생성기, ③ 문제, 점검 문제, 개념 카드, 읽기 자료 |
| `script.js` | 수식 표시, 답 해석·채점, 규칙, 저장, 화면. `#app`이 있을 때만 화면 시작 |
| `tests/tests.html`, `tests/tests.js` | 브라우저 검사 |
| `.claude/launch.json` | 검사용 정적 서버 (`python -m http.server 8000`) |

## 공통 형식

```js
// 문제 한 개
{ type: 'u1-root-int',      // 유형 id
  key: 'u1-root-int:7',     // 중복 판정용
  params: { n: 7 },         // 검사에서 정답을 따로 계산하는 재료
  prompt: '49의 제곱근을 구하시오.',
  figure: '<svg…>',         // 선택
  kind: 'input' | 'choice' | 'multi' | 'compare',
  choices: ['…'],           // choice, multi 만
  answer: '±7' | 1 | [0, 2] | '<',
  noRoot: true,             // input 만: 근호 없이 써야 함
  hint: '음의 제곱근도 있어요.',
  solution: '7² = 49, (−7)² = 49' }
```

수식 표기: 근호 `√(…)`, 분수 `{분자/분모}`, 제곱 `²`, 빼기 `−`.

---

### Task 1: 답 해석·채점·수식 표시

**Files:** Create `script.js`, `tests/tests.html`, `tests/tests.js`, `.claude/launch.json`, `.gitignore`

**Interfaces — Produces:**
- `parseAnswer(str) -> { values: number[], hasRoot: boolean } | null`
- `grade(q, response) -> 'correct' | 'wrong' | 'retype'` (response: input은 문자열, choice는 번호, multi는 번호 배열, compare는 `'<' '=' '>'`)
- `renderMath(text) -> string` (HTML, 특수문자 이스케이프)

답 문법: `목록 := 식 (',' 식)*`, `식 := ['±'] 항 (('+'|'−') 항)*`, `항 := ['−'] 인수 ['/' 인수]`, `인수 := 수 | [수] '√' 인수 | '(' 식 ')'` (괄호 안 `±` 없음). 값 비교는 순서 무관 집합, 오차 1e-9.

- [ ] **Step 1: 검사 틀과 실패하는 검사 작성** — `tests/tests.js`에 `test(name, fn)`, `eq(actual, expected)`를 두고 화면에 `통과 N / 실패 M`을 표시합니다.

```js
const q = { kind: 'input', answer: '±7', noRoot: true };
test('같은 답의 표기', () => ['±7', '7,−7', ' -7 , 7 '].forEach(a => eq(grade(q, a), 'correct')));
test('양수만 쓰면 오답', () => eq(grade(q, '7'), 'wrong'));
test('근호를 남기면 다시 쓰기', () => eq(grade(q, '±√49'), 'retype'));
test('틀린 값은 근호가 있어도 오답', () => eq(grade(q, '±√7'), 'wrong'));
test('읽을 수 없는 입력', () => ['', '√', '1/0', '7,,', '(2'].forEach(a => eq(grade(q, a), 'retype')));
test('분수=소수', () => eq(grade({ kind: 'input', answer: '3/5' }, '0.6'), 'correct'));
test('어림값은 근호와 다름', () => eq(grade({ kind: 'input', answer: '√5' }, '2.236'), 'wrong'));
test('계수와 덧셈', () => {
  eq(grade({ kind: 'input', answer: '√20' }, '2√5'), 'correct');
  eq(grade({ kind: 'input', answer: '1−√5' }, '−√5+1'), 'correct');
  eq(grade({ kind: 'input', answer: '−√(2/5)' }, '-√(2/5)'), 'correct');
});
test('multi 순서 무관', () => eq(grade({ kind: 'multi', answer: [0, 2] }, [2, 0]), 'correct'));
test('multi 빈 선택', () => eq(grade({ kind: 'multi', answer: [0] }, []), 'retype'));
test('부등호', () => {
  eq(grade({ kind: 'compare', answer: '<' }, '<'), 'correct');
  eq(grade({ kind: 'compare', answer: '<' }, '>'), 'wrong');
  eq(grade({ kind: 'compare', answer: '<' }, ''), 'retype');
});
test('수식 표시', () => {
  eq(renderMath('√(5)').includes('class="root"'), true);
  eq(renderMath('{3/5}').includes('class="frac"'), true);
  eq(renderMath('a<b').includes('<b'), false);
});
```

- [ ] **Step 2: 실행해 실패 확인** — 정적 서버를 띄우고 `http://localhost:8000/tests/tests.html`. Expected: 모든 검사 실패(함수 없음).
- [ ] **Step 3: `script.js`에 세 함수 구현** — `eval` 없이 작은 재귀 해석기로 만듭니다.
- [ ] **Step 4: 실행해 전부 통과 확인**
- [ ] **Step 5: 커밋** — `feat: 답 해석과 채점`

### Task 2: 풀이 규칙·출제·저장

**Files:** Modify `script.js`, `tests/tests.js`

**Interfaces — Produces:**
- `createStage() -> { streak, wrong, retryLeft, passed }`
- `applyResult(state, correct: boolean) -> { state, event: 'pass' | 'retry-start' | 'retry-end' | null }`
- `createSession(generators, rng) -> { question(), state(), submit(response) -> { result, event } | null, next() }` — `generators`는 `(rng) => 문제` 배열. 유형을 차례로 돌리고, 쓴 `key`를 피하되 50번 안에 새 것이 없으면 직전 `key`만 피합니다. 이미 채점한 문제에 `submit`하면 `null`, `retype`은 채점으로 치지 않습니다.
- `loadProgress(storage) -> progress`, `saveProgress(storage, progress)`, `isUnlocked(progress, unit, stage) -> boolean`, `isTestUnlocked(progress) -> boolean`. 저장 키 `sqrt-unit1-v1`, 형식 `{ units: { '1': { '1': true } }, test: null | boolean[12] }`.

- [ ] **Step 1: 실패하는 검사 작성**

```js
const run = seq => seq.reduce((a, c) => applyResult(a.state, c), { state: createStage() });
test('3연속 정답 통과', () => eq(run([true, true, true]).event, 'pass'));
test('오답은 연속 기록 초기화', () => eq(run([true, true, false, true]).state.streak, 1));
test('3연속 오답', () => eq(run([false, false, false]).event, 'retry-start'));
test('연습 3문제는 통과에 안 들어감', () => {
  const r = run([false, false, false, true, true, true]);
  eq([r.event, r.state.streak, r.state.passed], ['retry-end', 0, false]);
});
const one = () => ({ type: 't', key: 't:1', kind: 'input', answer: '1' });
test('두 번 제출은 한 번만', () => {
  const s = createSession([one], Math.random);
  eq(s.submit('1').result, 'correct'); eq(s.submit('1'), null); eq(s.state().streak, 1);
});
test('새 문제가 없어도 멈추지 않음', () => {
  const s = createSession([one], Math.random);
  for (let i = 0; i < 5; i++) { s.submit('0'); s.next(); }
  eq(s.question().key, 't:1');
});
test('깨진 저장값', () => eq(loadProgress({ getItem: () => '{oops' }), { units: {}, test: null }));
test('저장소 사용 불가', () => {
  const bad = { getItem() { throw 1; }, setItem() { throw 1; } };
  eq(loadProgress(bad), { units: {}, test: null }); saveProgress(bad, { units: {}, test: null });
});
test('잠금', () => {
  const p = { units: { 1: { 1: true } }, test: null };
  eq([isUnlocked(p, 1, 2), isUnlocked(p, 1, 3), isUnlocked(p, 2, 1), isTestUnlocked(p)], [true, false, true, false]);
});
```

- [ ] **Step 2: 실패 확인** → **Step 3: 구현** → **Step 4: 전부 통과 확인**
- [ ] **Step 5: 커밋** — `feat: 풀이 규칙과 진행 저장`

### Task 3: 소단원 1·2 생성기

**Files:** Create `questions.js`; Modify `tests/tests.js`, `tests/tests.html`

**Interfaces — Consumes:** `grade`, `parseAnswer`. **Produces:** `GENERATORS[unit][stage]` (unit 1~4, stage 1·2), 각 항목은 `(rng) => 문제`, `rng()`는 0 이상 1 미만.

| type | 문제 | 숫자 범위 / 정답 |
|---|---|---|
| `u1-root-int` | n²의 제곱근 | n 2~15 / `±n` |
| `u1-noroot` | ±√(n²)을 근호 없이 | n 2~15 |
| `u1-radical-sign` | a의 양(음)의 제곱근을 근호로 | a 2~50 중 제곱수 아닌 수 |
| `u1-root-frac` | 분수·소수의 제곱근 | p/q (p≠q, 1~9의 제곱 비), 0.01~1.44의 제곱수 |
| `u1-which` | "a의 제곱근" / "제곱근 a" 고르기 (choice 4개: ±√a, √a, −√a, a²) | a 2~30 비제곱수 |
| `u1-root-of-root` | √(k⁴)의 제곱근 (예: √81) | k 2~6 / `±k` |
| `u2-sq-pos` | (√a)² | a 2~30, 분수 포함 |
| `u2-sq-neg` | (−√a)², −(√a)² | 〃 |
| `u2-root-sq` | √(a²), −√(a²) | a 2~30, 소수 포함 |
| `u2-root-negsq` | √((−a)²), −√((−a)²) | 〃 |
| `u2-addsub` | √(a²) ± √((−b)²) | a, b 2~15 |
| `u2-muldiv` | √((−a)²) × (√(b/a))², √((−a)²) ÷ √(b²) | 답이 정수나 간단한 분수 |
| `u2-cmp-roots` | √a ○ √b (분수 포함) | a≠b |
| `u2-cmp-mixed` | n ○ √a | n 2~9, a는 n²−5~n²+5 (n² 제외) |

소단원 1 ①: 앞 3개, ②: 다음 3개. 소단원 2 ①: `u2-sq-*`·`u2-root-*` 4개, ②: 나머지 4개. 유형마다 `hint`, `solution`을 붙입니다.

- [ ] **Step 1: 실패하는 검사 작성** — `ORACLE[type](params)`가 생성기와 **따로** 정답 응답을 계산합니다(`Math.sqrt` 사용).

```js
test('생성 문제 정답 검산', () => {
  for (const unit of Object.keys(GENERATORS)) for (const stage of [1, 2])
    for (const gen of GENERATORS[unit][stage]) for (let i = 0; i < 500; i++) {
      const q = gen(Math.random);
      eq(grade(q, ORACLE[q.type](q.params)), 'correct');
      eq(Boolean(q.prompt && q.hint && q.solution && q.key), true);
    }
});
test('단계마다 유형 3개 이상', () => { for (const u of [1, 2]) for (const s of [1, 2]) eq(GENERATORS[u][s].length >= 3, true); });
```

- [ ] **Step 2: 실패 확인** → **Step 3: 구현** → **Step 4: 통과 확인**
- [ ] **Step 5: 커밋** — `feat: 소단원 1·2 문제 생성`

### Task 4: 소단원 3·4 생성기

**Files:** Modify `questions.js`, `tests/tests.js`

**Interfaces — Consumes:** Task 3의 `GENERATORS`, `ORACLE`.

| type | 문제 | 조건 |
|---|---|---|
| `u3-pick-irr` | 근호가 있는 수 4개 중 무리수 모두 | 정답 1~3개 |
| `u3-pick-rat` | π, 순환소수, 분수, 근호 섞은 4개 중 유리수 모두 | 정답 1~3개 |
| `u3-pick-dec` | 소수 표현 4개 중 무리수 모두 (순환/비순환을 말로 표시) | 정답 1~3개 |
| `u3-classify` | 수 하나가 속하는 것 모두: 정수, 유리수, 무리수, 실수 | |
| `u3-statements` | 설명 4개 중 옳은 것 모두 | 참·거짓 각 5문장 이상의 묶음에서 |
| `u3-table` | 제곱근표 한 줄을 보고 √x 어림값 | x 1.00~99.9, 표 값은 소수 셋째 자리 반올림 |
| `u4-cmp-int-root` | a ○ √b | 값이 같지 않게 |
| `u4-cmp-neg` | −√a ○ −√b, −n ○ −√a | |
| `u4-numberline` | 모눈 삼각형 그림(`figure`, 직각변 p·q)으로 점 P/Q의 수 | (p,q)∈{(1,1),(1,2),(1,3),(2,3)}, 중심 −4~4 / `k±√(p²+q²)` |
| `u4-cmp-shift` | k±√a ○ m | |
| `u4-cmp-both` | k+√a ○ k+√b, k−√a ○ k−√b | |
| `u4-count-int` | −√a 와 √b 사이 정수의 개수 | a, b 2~30 비제곱수 |

소단원 3 ①: `u3-pick-*`, ②: 나머지 3개. 소단원 4 ①: 앞 3개, ②: 나머지 3개.

- [ ] **Step 1:** 위 12개 type의 `ORACLE`을 추가하고 "유형 3개 이상" 검사를 소단원 3·4까지 넓힙니다. 그림 검사: `eq(q.figure.startsWith('<svg'), true)`.
- [ ] **Step 2: 실패 확인** → **Step 3: 구현** → **Step 4: 통과 확인**
- [ ] **Step 5: 커밋** — `feat: 소단원 3·4 문제 생성`

### Task 5: ③ 문제·점검 문제·개념 카드

**Files:** Modify `questions.js`, `tests/tests.js`

**Interfaces — Produces:** `HARD[unit]` (3문제), `UNIT_TEST` (12문제, 추가 필드 `unit` 1~4, `level` '기본'|'발전'|'고난도'), `CARDS[unit] = { title, points: string[] }`. 모두 공통 형식(`params` 제외).

**③ 고난도** (교과서 문제가 아닌 새 문제)

| 소단원 | 문제 | 정답 |
|---|---|---|
| 1-1 | 정사각형 A의 넓이 9 cm². B의 한 변은 A의 4/3배, C의 넓이는 B의 5/4배. C의 한 변은? | `√20` |
| 1-2 | √81의 음의 제곱근을 a, (−5)²의 양의 제곱근을 b라 할 때 a+b | `2` |
| 1-3 | 직각삼각형의 빗변 9 cm, 한 변 5 cm. 나머지 변은? | `√56` |
| 2-1 | √(19−x)가 자연수가 되는 자연수 x의 개수 | `4` |
| 2-2 | √(3x) < 6 인 자연수 x의 개수 | `11` |
| 2-3 | a<0일 때 √(a²) + √((−3a)²) (choice: −4a, 4a, 2a, −2a) | −4a |
| 3-1 | a가 30 이하의 자연수일 때 √(2a)가 무리수인 a의 개수 | `27` |
| 3-2 | 무리수 모두: 넓이 8인 정사각형의 한 변 / 넓이 16인 정사각형의 둘레 / 지름 3인 원의 둘레 / 직각변 6, 8인 직각삼각형의 빗변 | 1·3번째 |
| 3-3 | 10<n<30인 자연수 n 중 √n이 무리수인 것의 개수 | `17` |
| 4-1 | √17의 정수 부분 a, 소수 부분 b일 때 a−b | `8−√17` |
| 4-2 | −√7, −2.5, 2, 1+√2, √6 중 수직선에서 왼쪽에서 두 번째 수 (choice) | −2.5 |
| 4-3 | −√11 과 1+√5 사이의 정수의 개수 | `7` |

**중단원 점검**

| 소단원·수준 | 문제 | 정답 |
|---|---|---|
| 1 기본 | 121의 제곱근 | `±11` (noRoot) |
| 1 발전 | √256의 음의 제곱근 | `−4` (noRoot) |
| 1 고난도 | 넓이 5, 12인 두 정사각형의 넓이의 합과 넓이가 같은 정사각형의 한 변 | `√17` |
| 2 기본 | (√11)² + √((−4)²) | `15` |
| 2 발전 | √(144) − √((−7)²) × (−√2)² | `−2` |
| 2 고난도 | 0<a<5일 때 √((a−5)²) + √(a²) | `5` |
| 3 기본 | 무리수 모두: √7, √36, π−1, 0.333…(순환) | 1·3번째 |
| 3 발전 | 옳은 것 모두: 무한소수는 모두 무리수다 / 근호를 써서 나타낸 수는 모두 무리수다 / 순환소수가 아닌 무한소수는 무리수다 / 유리수와 무리수의 합은 무리수다 | 3·4번째 |
| 3 고난도 | a가 50 이하의 자연수일 때 √(5a)가 무리수인 a의 개수 | `47` |
| 4 기본 | 4 ○ √15 | `>` |
| 4 발전 | 3+√5 ○ 5 | `>` |
| 4 고난도 | 5−√3의 정수 부분 a, 소수 부분 b일 때 a−b | `1+√3` |

**개념 카드 요점**
1. 제곱근: x²=a인 x / 양수는 ±√a 두 개, 0은 0 하나, 음수는 생각하지 않음 / "a의 제곱근"(±√a)과 "제곱근 a"(√a)는 다름
2. 성질 (a>0): (√a)²=(−√a)²=a / √(a²)=√((−a)²)=a / a<b이면 √a<√b
3. 무리수: 순환소수가 아닌 무한소수 / 근호 안이 유리수의 제곱이면 유리수 / 유리수+무리수=실수
4. 대소: 수직선에서 오른쪽이 큼 / a−b의 부호로 비교 / 음수끼리는 절댓값이 큰 수가 작음

- [ ] **Step 1: 실패하는 검사 작성** — 개수(③ 4×3, 점검 12, 소단원×수준이 한 번씩)와, 위 표의 정답을 검사 파일에 따로 적어 `grade`가 `'correct'`인지 확인합니다.
- [ ] **Step 2: 실패 확인** → **Step 3: 구현** → **Step 4: 통과 확인**
- [ ] **Step 5: 커밋** — `feat: 고난도·점검 문제와 개념 카드`

### Task 6: 첫 화면과 ①② 풀이 화면

**Files:** Create `index.html`, `style.css`; Modify `script.js`

**Interfaces — Consumes:** `createSession`, `GENERATORS`, `CARDS`, `renderMath`, 진행 저장 함수.
**Produces:** `showHome()`, `showCard(unit, next)`, `showPractice(unit, stage)`, `renderAnswerArea(question, onSubmit) -> HTMLElement` (Task 7에서 재사용).

모양은 `docs/preview/mockup.html`을 따릅니다. 키패드: `0~9 . , √ ( ) + − / ±` 지우기. 입력한 식은 `renderMath`로 바로 보여 주고, PC 키보드 입력도 받습니다. 첫 화면에 핵심 질문, 소단원별 ①②③ 상태, 점검(잠김/열림), "처음부터"(한 번 더 확인).

- [ ] **Step 1: 세 화면 구현**
- [ ] **Step 2: 브라우저 확인** — `index.html`에서 ① 시작 → 일부러 3번 틀려 개념 카드와 연습 3문제(도움말 보임)가 나오는지 → 3번 연속 맞혀 ②가 열리는지 → 새로고침 후 유지되는지. 360px 폭에서 가로 스크롤 없음, 콘솔 오류 없음.
- [ ] **Step 3: 커밋** — `feat: 첫 화면과 반복 풀이 화면`

### Task 7: ③ 화면·중단원 점검·개념 지도

**Files:** Modify `script.js`, `style.css`

**Interfaces — Consumes:** `HARD`, `UNIT_TEST`, `renderAnswerArea`, `grade`. **Produces:** `showHard(unit)`, `showTest()`, `showResult(results: boolean[])`.

③: 2번째 오답 뒤 풀이 표시, 3문제를 마치면 완료 저장. 점검: 중간 채점 없이 12문제 → 결과 저장 → 소단원×수준 ○× 표, 틀린 곳마다 "○○ 소단원 ①/②/③ 다시 풀기" 안내(기본→①, 발전→②, 고난도→③), 문제별 내 답·정답·풀이. 다시 치면 "두 번째부터는 복습용" 표시.

- [ ] **Step 1: 구현**
- [ ] **Step 2: 브라우저 확인** — ③ 완료 표시, 4개 ② 통과 상태에서 점검 열림, 일부 틀렸을 때 안내가 맞는 소단원·단계를 가리키는지.
- [ ] **Step 3: 커밋** — `feat: 고난도와 중단원 점검`

### Task 8: 마무리 화면·지오지브라·전체 확인

**Files:** Modify `script.js`, `questions.js`, `style.css`

**Interfaces — Produces:** `EXTRAS` (읽기 자료), `showExtras()`, `showGeoGebra()`.

읽기 자료(새로 작성, 각 3~5문장): 히파수스와 √2("~로 알려져 있다"로 서술), 근호 기호의 유래, 고등학교 연결(음수의 제곱근과 허수 i, 세제곱근), 실생활(A4의 297÷210≈√2, 화면 대각선), 핵심 질문 답(길이 √2배 → 넓이 2배, 141.4%). 핵심 질문은 "답 보기"를 누르기 전에 학생이 먼저 생각하게 합니다.

지오지브라: 소단원 4에서 버튼을 누를 때만 `https://www.geogebra.org/apps/deployggb.js`를 불러 `geometry` 앱을 넣습니다. 안내: ① (0,0), (1,0), (1,1)에 점 ② 직각삼각형 그리기 ③ 원점 중심, 대각선 끝을 지나는 원 ④ 원과 가로축의 교점 확인. 불러오기 실패 시 `https://www.geogebra.org/geometry` 새 창 링크.

- [ ] **Step 1: 구현**
- [ ] **Step 2: 브라우저 확인** — 지오지브라가 열리는지, 인터넷 없이도 나머지가 작동하는지, `index.html` 더블클릭으로 열리는지, `tests.html` 전부 통과.
- [ ] **Step 3: 직접 코드 검토** — 설계안 11절 성공 기준을 하나씩 확인합니다.
- [ ] **Step 4: 커밋** — `feat: 마무리 자료와 지오지브라`

GitHub Pages 올리기는 이 계획에 넣지 않습니다. 구현 확인 후 따로 여쭙고 진행합니다.
