아래는 중3 「제곱근과 실수」 숙제용 웹 페이지에 문제를 3배로 늘리고 기초 유형·읽을거리를 더하는 "구현 계획"입니다. 설계는 확정했습니다.
학생 흐름: 소단원별 ①기본·②보충(자동 생성, 3연속 정답이면 통과) → ③고난도(9문제 중 3문제) → 중단원 점검(36문제 중 칸별 12문제, 개념 지도) → 마무리 읽을거리

수학 교사와 웹 개발자의 눈으로 다음을 "문제점 → 이유 → 고치는 방법"으로, 중요한 것부터 적어 주세요.
1. 내 수학 수업에 맞는가, 빠진 것
2. 학생이 막힐 곳
3. 수학적으로 틀린 곳 — 특히 Task 4 표의 정답 규칙(가장 작은 자연수 x, 개수 세기 공식)
4. 채점이 이상해질 곳 (무작위 뽑기, 예전 기록 처리)

---

# 문제 3배 · 기초 유형 보강 · 읽을거리 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. **서브에이전트·worktree 없이** 이 폴더에서 구현합니다.

**Goal:** 고난도 9문제 중 3문제, 점검 36문제 중 칸별 12문제를 무작위로 내고, 기초 9유형과 읽을거리·생각해 볼 것·참고 논문을 더합니다.

**Architecture:** 뽑기 규칙은 `script.js`의 순수 함수(`pickHard`, `pickTest`)로 두고, 화면은 뽑힌 번호만 씁니다. 새 문제와 읽을거리는 모두 `content.js`(교사 화면에서 고칠 수 있음)에, 기초 유형은 `questions.js` 생성기에 넣습니다.

**Tech Stack:** 클래식 `<script src>` JavaScript, KaTeX(포함됨), 검사는 `bash tests/run.sh`

**Spec:** `docs/superpowers/specs/2026-12-14-more-questions-design.md`

## Global Constraints
- 더블클릭으로 열림 유지(ES 모듈·로컬 fetch 금지). 폭 360px에서 가로 스크롤 없음.
- 수식 표기: `√(…)`, `{분자/분모}`, `²`, `−`. 문제는 교과서 문장을 베끼지 않고 새로 씁니다.
- 개수: 고난도 소단원마다 **9**, 점검 **36**(소단원×수준 12칸 × 3), 읽을거리 **11**, 생각해 볼 것 **6**.
- 점검 순서 규칙: `unitTest[i]`의 소단원 = `floor(i/9)+1`, 수준 = `['기본','발전','고난도'][floor(i/3)%3]`.
- 논문은 설계안 7절에서 확인한 것만. 저자 미확인 논문(2017 교사지식)은 **넣지 않음**(선생님 확인 전).
- push는 선생님 확인 후.

## Review Focus
1. 예전 방식으로 저장된 점검 기록(불리언 12개 배열) → 첫 화면·「지난 점검 결과 보기」가 오류 없이 개념 지도만 보임 (Task 1)
2. 고난도 9개 중 3개 → 바로 전 조합과 다름, 9개보다 적을 때도 동작 (Task 1)
3. 교사가 점검 문제를 다른 칸으로 옮기거나 개수를 바꿈 → 저장 막힘 (Task 2·3)
4. 새 기초 유형의 정답 계산(가장 작은 x, 개수 세기)이 경계값에서 맞음 (Task 4)
5. 논문 링크·읽을거리 글이 태그로 해석되지 않음 (Task 5)

## 파일 구조
| 파일 | 바뀌는 것 |
|---|---|
| `script.js` | `pickHard`, `pickTest`, 기록 형식, `showHard`·`showTest`·`showResult`·`showExtras` |
| `content.js` | 고난도 36, 점검 36, 읽을거리 11, `thinks` 6, `papers` 7 |
| `questions.js` | 기초 생성기 9개, `GENERATORS`에 등록 |
| `teacher.js` | 개수·칸 검사, 점검 칸별 보기, 「생각해 볼 것」「참고 논문」 편집·보기 |
| `tests/tests.js` | 아래 각 Task의 검사 |

---

### Task 1: 뽑기와 기록 형식
**Files:** `script.js`, `tests/tests.js`
**Produces:**
- `pickHard(count, last, rng) -> number[3]` (서로 다른 번호, 오름차순; `count > 3`이면 `last`와 같은 조합 피함)
- `pickTest(list, rng) -> number[12]` (칸마다 `unit·level`이 맞는 문제 중 하나)
- 기록: `progress.test = { picks: number[12], results: boolean[12] }`, `progress.hardLast = { [unit]: number[3] }`
- `testRecord(progress) -> { picks: number[]|null, results: boolean[] } | null` (예전 배열이면 `picks: null`)

- [ ] 실패하는 검사: ① `pickHard(9, [0,1,2], rng)` 200번 → 항상 3개, 서로 다름, `[0,1,2]` 아님 ② `pickHard(3, [0,1,2], rng)` → `[0,1,2]` ③ `pickTest`가 고른 12문제의 `unit+level`이 12칸에 하나씩 ④ `testRecord({test:[true,…]})` → `picks: null` ⑤ `testRecord({test:null})` → `null`
- [ ] 구현: `showHard`는 뽑힌 3문제로, 끝나면 `hardLast` 저장. `showTest`는 `pickTest` 12문제로, 결과를 새 형식으로 저장. 「두 번째부터는 같은 문제」 안내를 「다시 볼 때마다 다른 문제가 나와요」로 바꿈. `showResult(results, answers, picks)`는 `picks`가 없으면 개념 지도와 추천만 보이고 "예전 기록이라 문제별 풀이는 없어요" 표시.
- [ ] 전부 통과, 지금 내용(3·12)으로 브라우저에서 고난도·점검·지난 결과 확인 → 커밋 `feat: 고난도·점검 무작위 뽑기`

### Task 2: 고난도 36문제
**Files:** `content.js`, `teacher.js`, `tests/tests.js`
- [ ] 검사 변경 → 실패 확인: 소단원마다 9문제, 정답은 정답 처리, 소단원 안에서 `prompt` 중복 없음. `validateContent`는 9개가 아니면 오류.
- [ ] 설계안 3절 표의 유형으로 소단원마다 6문제씩 추가(유형 겹치지 않게). 각 문제에 `hint`·`solution`. 문제 표기는 `√(…)`, 직접 입력 정답은 `grade`가 읽는 형식.
- [ ] 교사 화면의 고난도 목록이 9개씩 보임 → 커밋 `feat: 고난도 문제 36개`

### Task 3: 점검 36문제
**Files:** `content.js`, `teacher.js`, `tests/tests.js`
- [ ] 검사 변경 → 실패 확인: 36문제, 순서 규칙(Global Constraints) 지킴, 같은 칸 3문제의 `prompt`가 서로 다름. `validateContent`의 점검 검사를 같은 규칙으로.
- [ ] 칸마다 기존 1문제 + 새 2문제(같은 개념, 다른 유형). 교사 화면 점검 탭은 "소단원 · 수준" 제목 아래 3문제씩 묶어 보이기.
- [ ] 커밋 `feat: 점검 문제 36개`

### Task 4: 기초 유형 9개
**Files:** `questions.js`, `tests/tests.js`
**Produces:** 생성기 9개(키 이름은 아래), `GENERATORS`에 단계대로 등록

| 키 | 단계 | 내용 · 정답 규칙 |
|---|---|---|
| `u1-pick-noroot` | 1-① | 보기 5개(`√(제곱수)`, `√(분수 제곱)`, `−√(제곱수)`, 비제곱수 근호 2개) 중 근호 없이 나타낼 수 있는 것 모두 (multi) |
| `u1-zero-neg` | 1-① | "0의 제곱근", "−a의 제곱근" 등 옳은 설명 고르기 (choice) |
| `u1-pythag` | 1-② | 두 변(빗변 또는 두 직각변)이 주어진 직각삼각형의 나머지 변을 근호로 (input, 정답 `√(c²−a²)` 또는 `√(a²+b²)`, 결과가 제곱수가 아닌 경우만) |
| `u2-min-natural` | 2-② | `√(a·x)` 또는 `√(a/x)`가 자연수가 되는 가장 작은 자연수 x (input). 정답 = a의 소인수 중 지수가 홀수인 것들의 곱 / 나눗셈형은 a의 약수 조건 |
| `u2-range-natural` | 2-② | `√x < n`(또는 `m < √x < n`)을 만족하는 자연수 x의 개수 (input, `n²−1` / `n²−m²−1`) |
| `u3-count-irr` | 3-② | 1부터 N(10~50)까지 중 √n이 무리수가 되는 n의 개수 (input, `N − ⌊√N⌋`) |
| `u3-length` | 3-① | 넓이 k인 정사각형의 한 변 / 지름 d인 바퀴 둘레 등 → 유리수/무리수 (choice) |
| `u4-between` | 4-① | 두 정수(또는 √a, √b) 사이에 있는 수 모두 고르기 (multi) |
| `u4-extreme` | 4-② | 수 4개 중 가장 큰 수 / 가장 작은 수 (choice; 정수·근호·`정수±근호` 섞기) |

- [ ] 실패하는 검사: 각 유형을 1000번 만들어 `ORACLE`(검사 쪽에서 따로 계산)과 정답이 같음. 경계값: `u2-min-natural`에 a = 12 → 3, 18 → 2, 48 → 3, 나눗셈형 48 → 3; `u3-count-irr` N = 16 → 12, N = 10 → 7. 보기 중복 없음, 정답 보기 1개 이상.
- [ ] 구현 → 통과 → 브라우저에서 각 단계 연습에 새 유형이 나옴 → 커밋 `feat: 교과서 대조로 기초 유형 9개 추가`

### Task 5: 읽을거리·생각해 볼 것·참고 논문
**Files:** `content.js`, `script.js`, `teacher.js`, `style.css`, `tests/tests.js`
**Produces:** `content.thinks: [{question, guide}]`(6), `content.papers: [{cite, url, note}]`(7, `url`은 `https://`로 시작)

- [ ] 실패하는 검사: `extras` 11개, `thinks` 6개, `papers` 7개; `validateContent`가 빈칸·`https://`가 아닌 링크를 막음; `papers` 링크가 화면에 `rel="noopener"`와 이스케이프된 글자로 나옴.
- [ ] 읽을거리 6개 추가(설계안 6절). 각 200~400자, 학생 말투, 수학 내용 검토.
- [ ] 마무리 화면: 「생각해 볼 것」 — 질문 → 「내 생각을 적어 보기」 칸(저장 안 함) → 「생각 길잡이 보기」.
- [ ] 교사 화면: 「읽기 자료」 탭에 생각해 볼 것 포함, 새 탭 「참고 논문」(보기·고치기)
- [ ] 커밋 `feat: 읽을거리·생각해 볼 것·참고 논문`

### 마지막
- [ ] `bash tests/run.sh` 전부 통과, 360px에서 모든 화면 확인, 콘솔 오류 없음
- [ ] 직접 검토(설계안 10절 성공 기준), 구현 결과 검토 프롬프트 작성
- [ ] 선생님께 여쭌 뒤 push
