# 5장. 모바일 UX와 세이브 안전화 — 버튼 대비·로그·백업·초기화 (Ch.05-B)

> 4장-B에서 **운디네 해안 - 2층**이 열리고 자동 사냥이 스킬을 쓰며 **2층 파밍 루프**가 길어졌습니다. 그러자 작은 화면(360×780)에서 평소에는 잘 안 보이던 문제들이 드러났습니다. ① 금빛 `[포획 시도]` 버튼 글씨가 순간적으로 **옅게(흰색에 가깝게)** 보이고, ② 같은 데미지 로그가 세 줄을 가득 채워 **로그가 멈춘 것처럼 깜빡**이며, ③ 데미지 팝업이 위로 떠오르다 **전투 창 위쪽에서 잘리고** 단위 이름표(HP 바)와 겹치고, ④ 세이브는 브라우저 하나에만 있어 **백업할 방법이 없고**, ⑤ 초기화는 "한 번 더 누르기"뿐이라 **손가락이 미끄러지면 그대로 날아갑니다**. 이번 장은 이 다섯 가지를 정리합니다.

> **이 장에서 만드는 것**
> 4장까지의 기능(전투·치명타 15%/1.6배·스킬 3종·동료 2마리·자동 사냥 스킬 우선순위·자동 포획 가드레일·운디네 해안 - 2층 동기화·동료 성장·포획 35%·5개 탭·Safe Area 56px)은 **그대로 두고**, 네 가지를 더합니다.
> ① **포획 시도 버튼 대비 고정 & 상태 클래스 분리(선행 픽스)** — 상태마다 `is-ready` · `is-wait` · `is-cooling` · `is-locked` 클래스를 붙이고, `--cap-*` 색 변수로 **글자·안내 대비를 WCAG AA(4.5:1) 이상으로 고정**합니다. 색 트랜지션을 없애 상태가 바뀌는 **그 순간부터** 최종 대비로 보입니다.
> ② **전투 로그 가독성** — 최근 3줄 창은 **높이 54px 고정**으로 두고, 연속으로 같은 로그는 **`×N` 배지**로 묶어 보여 줍니다. 로그 창을 탭하면 **전체 전투 기록 시트**(최근 30줄)가 열리고, 맨 아래에 고정(pinned)되어 새 기록을 따라가며, 위로 올린 상태에서는 **스크롤 위치를 지키고 '새 기록' 배지**만 띄웁니다.
> ③ **데미지 팝업·스킬 이펙트 좌표 클램프 & 이펙트 밀도 옵션** — 팝업과 이펙트 상자를 전투 창 안으로 잘라 넣고, 팝업은 **단위 이름표(HP 바)를 가리키지 않게** 배치합니다. `[설정]` 탭에 **이펙트 밀도: 기본 / 간소화** 토글을 두고 `fxDensity`로 저장·정규화합니다.
> ④ **세이브 백업·복원 + 초기화 2단계 확인 모달** — `[설정]` 탭에서 **JSON 내보내기 · 복사(클립보드 폴백) · 파일로 저장 · 붙여넣기/파일 불러오기**를 지원하고, **깨진 JSON·잘못된 타입**은 기존 세이브를 건드리지 않고 오류만 알립니다. 초기화는 **`window.confirm` 대신 앱 안 모달**로, 경고 문구 → **확인 체크** → **2차 확인 버튼**의 2단계를 거칩니다.

![Ch.05-B 포획 시도 버튼 상태별 대비](../assets/ch05b-capture-btn-preview.png)

<sub>▲ Ch.05-B 선행 픽스 — 360×780에서 네 상태(활성 `is-ready` · 수동 대기 `is-wait` · 잠김 `is-locked` · 쿨타임 `is-cooling`)의 배경·글자·안내 대비를 한눈에. 모든 상태에서 글자/안내 대비가 **4.5:1 이상**이다</sub>

| 활성 (그림 보유 · 수동 즉시 가능) | 수동 대기 (자동 ON · 그물 0개) |
|---|---|
| ![활성](../assets/ch05b-capture-ready.png) | ![수동 대기](../assets/ch05b-capture-wait.png) |

<sub>▲ 왼쪽: 금빛 바탕 + **진한 다크 글자 `#16120b`** · 오른쪽: 호박색 바탕 + **밝은 금빛 글자 `#ffe6a8`** (360×780). 두 화면 모두 로그 오른쪽에 `×3` 묶음 배지가 보인다</sub>

---

## 학습 목표

- **색 대비를 숫자로 확인하는 법** — 두 색의 상대 휘도(relative luminance)로 **WCAG 대비비**를 계산해 4.5:1 이상인지 검사한다.
- **상태를 클래스 하나로 정리하는 법** — 자바스크립트는 `is-ready` / `is-wait` / `is-cooling` / `is-locked` 중 **하나만** 붙이고, 색은 CSS 변수(`--cap-*`)가 담당한다.
- **데이터는 그대로, 화면만 바꾸는 법** — 로그의 연속 중복은 `S.log` 데이터를 건드리지 않고 **그릴 때만 묶는다**(`logGroups()`). 저장 형식과 기존 테스트가 그대로 산다.
- **돌이킬 수 없는 일에는 두 단계를** — 내보내기/불러오기는 **검증 → 정규화 → 적용**, 실패하면 아무것도 바꾸지 않는다. 초기화는 **모달 + 확인 체크 + 2차 버튼**.
- **클립보드가 막히는 곳을 대비하는 법** — `navigator.clipboard` 실패 → `document.execCommand('copy')` → **텍스트 영역 전체 선택 + 직접 복사 안내** 순서의 폴백.

---

## 5.1 이 장을 마치면 할 수 있는 것

| 할 수 있는 것 | 어디서 확인하나요? |
|---|---|
| 그물이 있고 HP 35% 이하이면 `[포획 시도]`가 **금빛 바탕 + 진한 글씨**(`지금 포획 가능!`)로 바뀐다 | 전투 창 `[포획 시도]` 버튼 `.is-ready` |
| 자동 사냥 중 그물이 없으면 같은 버튼이 **호박색 바탕 + 밝은 금빛 글씨**(`35% 이하 가능`)로 바뀌어 수동 클릭을 기다린다 | `.is-wait` (`.ready.auto-wait`) |
| 실패 직후 3초 동안은 **보라빛 어두운 바탕**(`재시도 2.8초`, `.is-cooling`), HP가 35%를 넘으면 **어두운 회색**(`.is-locked`) | 상태마다 배경·글자·테두리가 다르고 대비 ≥ 4.5:1 |
| 같은 데미지가 연속되면 로그 오른쪽에 **`×3`** 처럼 묶이고, 로그 창 높이는 그대로다 | 전투 창 아래 로그(`#battleLog`) |
| 로그 창을 **탭하면 전체 전투 기록 시트**가 열려 최근 30줄을 스크롤로 본다. 맨 아래에 있으면 새 기록을 따라가고, 위로 올리면 스크롤이 튀지 않고 **`새 기록`** 배지가 뜬다 | `#logSheet` · `#logSheetNew` |
| 데미지 팝업·스킬 이펙트가 **상단 바·단위 이름표(HP 바)·하단 HP/MP 게이지를 가리지 않는다** | 전투 창 안 좌표 클램프 |
| `[설정]` 탭에서 **이펙트 밀도: 기본 / 간소화**를 고르고, 새로고침 뒤에도 유지된다 | `data-fx-density` · 저장 `fxDensity` |
| `[설정]` 탭에서 **JSON 내보내기 → 복사/파일로 저장 → 붙여넣기/파일로 불러오기**로 진행을 **무손실**로 옮길 수 있다 | `#saveExportText` · `#saveImportText` · `#saveImportFile` |
| 깨진 JSON이나 잘못된 타입을 불러오면 **오류 안내만 뜨고 기존 세이브·화면은 그대로**다 | `#importMsg` (`.err`) |
| 초기화는 **모달 → 경고 → 확인 체크 → `모두 지우기`** 2단계를 지나야 실행된다. 취소·배경 탭·Esc는 아무것도 지우지 않는다 | `#resetModal` |

---

## 5.2 이번 장에서 바꾼 파일

```text
dark-story-rpg/
├── game/
│   ├── index.html   ← 타이틀·메타 Ch.05-B, 전체 기록 시트(#logSheet), 초기화 모달(#resetModal) 마크업
│   ├── style.css    ← --cap-* 상태별 색, 로그 묶음 배지·기록 시트, 설정(세그먼트·textarea·msg), 모달
│   └── game.js      ← 상태 클래스, 로그 묶음·기록 시트, 팝업/이펙트 클램프, 밀도 옵션,
│                       validateSaveData()·normalizeSaveData()·applyState(), 내보내기/복사/파일 저장/불러오기, 초기화 모달
├── assets/
│   ├── ch05b-capture-btn-preview.png   ← 네 상태 버튼 대비 비교 카드 (360×780)
│   ├── ch05b-capture-ready.png         ← 활성 상태 전투 화면 (360×780)
│   ├── ch05b-capture-wait.png          ← 수동 대기 상태 전투 화면 (360×780)
│   ├── ch05b-capture-locked.png / ch05b-capture-cooling.png
│   ├── ch05b-settings-save-preview.png ← [설정] JSON 백업·복원 UI (360×780)
│   ├── ch05b-settings-import-preview.png / ch05b-settings-fx-preview.png
│   ├── ch05b-reset-modal-preview.png   ← 초기화 2단계 확인 모달 (360×780)
│   └── ch05b-log-sheet-preview.png     ← 전체 전투 기록 시트 (360×780)
└── book/
    ├── chapter-05.md   ← 지금 보고 있는 원고
    └── devlog-05.md    ← 같은 번호의 개발 로그
```

- 이 장은 **두 개의 커밋**으로 나눠 올렸습니다. ① **선행 픽스** `[Ch.05-B] 금빛 포획 시도 버튼 텍스트 대비 고정 및 상태별 스타일 분리` (`7eed97e`) ② **본 구현** `[Ch.05-B] 전투 로그 묶음·기록 시트, 이펙트 클램프·밀도 옵션 및 세이브 백업·복원·초기화 모달 구현` (`d7343aa`).
- 4장까지의 **4단 고정 레이아웃, Safe Area 56px, 32×32 도트, 50:50 버튼, 5개 탭, `localStorage` 키(`dark_story_rpg_save_v1`), 기존 저장 형식**은 손대지 않았습니다. 새 필드는 `fxDensity` 하나뿐이고, 없으면 `full`로 채웁니다.

---

## 5.3 구현 기능

| 요구사항 | 실제 구현 | 파일 / 함수 |
|---|---|---|
| ① 버튼 대비 & 상태 고정 (**선행 픽스**) | 상태 4종 클래스 · `data-capture-state` · `--cap-*` 변수 · `color` 트랜지션 제거 | `game.js` `updateCaptureBtn()` · `style.css` `.btn.capture.is-*` |
| ② 로그 가독성 | 3줄 고정 창 · 연속 같은 로그 `×N` 묶음 · 전체 기록 시트(최대 30줄) · pinned 스크롤 · `새 기록` 배지 | `game.js` `logGroups()`·`logItemHtml()`·`renderLog()`·`renderLogSheet()`·`openLogSheet()` · `style.css` `#battleLog`, `.log-sheet` |
| ② 팝업·이펙트 클램프 | 팝업 좌우/상하 클램프 + **이름표(HP 바) 회피**(위 공간 있으면 위, 없으면 이름표 아래) · 이펙트 상자 클램프 | `game.js` `popup()` · `skillFx()` |
| ② 이펙트 밀도 옵션 | `[설정]` 세그먼트 토글(기본/간소화) · `S.fxDensity` 저장·정규화 · 간소화: 불티 3 · 치유 3 · 강타 링 1 · 셰이크 끔 · 팝업 680ms/최대 4 · 먼지 애니 끔 | `game.js` `setFxDensity()`·`popup()`·`skillFx()`·`battleShake()`·`normalizeSaveData()` · `style.css` `#app[data-fx-density="lite"]` |
| ③ JSON 내보내기·복사·파일 저장 | `JSON.stringify(S, null, 2)` → 읽기 전용 textarea · 클립보드 → `execCommand` → 직접 복사 폴백 · `Blob` + `<a download>` | `game.js` `buildSaveJson()`·`doExport()`·`doCopyExport()`·`doDownload()` |
| ③ 불러오기 안전성 | `validateSaveData()` → `normalizeSaveData()`(기존 정규화 재사용) → `applyState()` → `resetRuntimeForNewState()` → `spawn()` → `renderAll()` → `save()` | `game.js` `importSaveJson()`·`doImportFromTextarea()`·`handleImportFile()` |
| ③ 초기화 2단계 확인 모달 | 앱 안 모달(`role="dialog"`) · 경고 문구 · 확인 체크 · `모두 지우기`(체크 전 비활성) · 취소/배경/Esc 닫기 · `window.confirm` 미사용 | `index.html` `#resetModal` · `game.js` `openResetModal()`·`closeResetModal()`·`confirmReset()`·`performReset()` |

---

## 5.4 선행 픽스 — `[포획 시도]` 버튼 대비와 상태 클래스

### (1) 왜 금빛 버튼 위 글씨가 옅어 보였을까

4장-B의 포획 버튼은 `.ready` 클래스 **하나**로 "지금 가능 · 수동 대기 · 쿨타임"을 모두 표현했습니다. 그리고 버튼에는 이런 규칙이 있었습니다.

```css
/* 4장-B까지의 방식 (요약) */
.btn { transition: transform .08s, box-shadow .08s, background .2s, color .2s; }
.btn.capture { color: #c2b9d4; background: linear-gradient(180deg, #1c182a, #12101b); }
.btn.capture.ready { color: #1a1408; background: linear-gradient(180deg, #ffe9a8, #d4a84b 60%, #b98a2c); }
```

- `background`의 **그라데이션은 애니메이션(중간값)이 없어 즉시** 금빛으로 바뀝니다.
- 반면 `color`는 글자색이라 **0.2초에 걸쳐 서서히** 바뀝니다. 그래서 상태가 바뀐 **직후 잠깐 동안** 금빛 바탕 위에 이전 글자색 `#c2b9d4`(옅은 보라)가 남아 "흰 글씨처럼" 보였습니다. 4장-B 미리보기 캡처가 바로 그 순간을 잡아 두었고, 기태님이 "금빛 포획 시도 버튼 대비 문제"로 짚어 주셨습니다.

**해결은 두 가지를 함께** 합니다. ① 상태를 **명시적인 클래스**로 나누고 ② 버튼의 색은 **상태별 CSS 변수(`--cap-*`)로 고정**, `color` 트랜지션은 **없앱니다**.

### (2) 상태 네 가지 — 무엇이 다르고, 왜 다른가

| 상태 | 클래스 | 조건 | 바탕(위→아래) | 라벨 글자 | 안내 글자 | 버튼 |
|---|---|---|---|---|---|---|
| **활성** | `.is-ready` | HP 35% 이하 · 쿨타임 아님 · (그물 보유 또는 자동 OFF) | `#ffe9a8 → #b98a2c` (금빛) | `#16120b` **진한 다크** | `#2a1a02` | 누를 수 있음 · 빨간 점 ● |
| **수동 대기** | `.is-wait` | 위 조건 + **자동 ON · 그물 0개** | `#3a2d10 → #221a09` (호박색) | `#ffe6a8` 밝은 금빛 | `#ffd98a` | 누를 수 있음(수동 포획) · 점 없음 |
| **쿨타임** | `.is-cooling` | HP 35% 이하 · `RT.captureCd > 0`(실패 후 3초) | `#241c3a → #15101f` (보라) | `#e6dcff` | `#d7c7ff` | 비활성 · `재시도 N.N초` |
| **잠김** | `.is-locked` | HP 35% 초과 · 쓰러짐 | `#17131f → #100d17` (어두운 회색) | `#d8d2e6` | `#b3aac6` | 비활성 · `35% 이하 가능` |

- 활성과 수동 대기는 **둘 다 누를 수 있지만 다른 일이 일어납니다**(활성 = 자동/즉시 포획 가능, 대기 = 그물이 없어 손으로 눌러야 골드로 포획). 그래서 **바탕과 글자색을 모두** 다르게 했습니다. 활성은 금빛 바탕에 어두운 글씨, 대기는 차분한 호박색 바탕에 밝은 금빛 글씨입니다.
- 4장-B의 클래스(`ready` · `auto-wait` · `cooling`)는 **그대로 유지**합니다. 기존 코드·테스트와 호환을 위해서입니다. `is-*` 클래스는 그 위에 "지금 어떤 상태인가"를 하나만 붙입니다.

### (3) `updateCaptureBtn()` — 상태 하나를 골라 클래스로 붙인다

```js
function updateCaptureBtn() {
  var btn = $('captureBtn');
  var hint = $('captureHint');
  var m = RT.monster;
  var inRange = !!(m && !RT.dead && m.hp / m.maxHp <= CAPTURE_LINE);   // 35% 이하
  var cooling = RT.captureCd > 0;                                      // 실패 후 3초
  var ready = inRange && !cooling;
  var autoWaitNoNet = ready && S.auto && captureItemQty() <= 0;        // 자동 ON · 그물 0개
  /* Ch.05-B: 버튼 상태를 클래스로 명시한다 — 활성(is-ready) · 수동 대기(is-wait) · 쿨타임(is-cooling) · 잠김(is-locked). */
  var capState = (inRange && cooling) ? 'cooling' : (ready && !autoWaitNoNet) ? 'ready' : (autoWaitNoNet ? 'wait' : 'locked');
  btn.disabled = !ready;
  btn.classList.toggle('ready', ready);
  btn.classList.toggle('cooling', inRange && cooling);
  btn.classList.toggle('auto-wait', autoWaitNoNet);
  btn.classList.toggle('is-ready', capState === 'ready');
  btn.classList.toggle('is-wait', capState === 'wait');
  btn.classList.toggle('is-cooling', capState === 'cooling');
  btn.classList.toggle('is-locked', capState === 'locked');
  btn.setAttribute('data-capture-state', capState);
  if (inRange && cooling) hint.textContent = '재시도 ' + (RT.captureCd / 1000).toFixed(1) + '초';
  else if (autoWaitNoNet) hint.textContent = '35% 이하 가능';
  else hint.textContent = ready ? '지금 포획 가능!' : '35% 이하 가능';
  hint.classList.toggle('on', ready && !autoWaitNoNet);
}
```

### (4) CSS — 색은 `--cap-*` 변수가 담당한다

```css
.btn.capture {
  /* 기본값 = 잠김 상태 */
  --cap-b1: #17131f; --cap-b2: #100d17;
  --cap-fg: #d8d2e6; --cap-hint: #b3aac6; --cap-border: #4a3d70;
  border-color: var(--cap-border);
  color: var(--cap-fg);
  background: linear-gradient(180deg, var(--cap-b1), var(--cap-b2));
  transition: transform .08s, box-shadow .08s;   /* color 트랜지션 없음 → 바뀌는 순간부터 최종 대비 */
}
.btn.capture .cap-label { color: var(--cap-fg); }   /* 라벨도 변수를 그대로 쓴다 */
.capture-hint { color: var(--cap-hint); }

.btn.capture.is-ready {   /* 활성 — 금빛 바탕 + 진한 다크 글씨 */
  --cap-b1: #ffe9a8; --cap-b2: #b98a2c; --cap-fg: #16120b; --cap-hint: #2a1a02; --cap-border: #ffe9a8;
}
.btn.capture.is-wait {    /* 수동 대기 — 호박색 바탕 + 밝은 금빛 글씨 */
  --cap-b1: #3a2d10; --cap-b2: #221a09; --cap-fg: #ffe6a8; --cap-hint: #ffd98a; --cap-border: #d4a84b;
}
.btn.capture.is-cooling { /* 쿨타임 */
  --cap-b1: #241c3a; --cap-b2: #15101f; --cap-fg: #e6dcff; --cap-hint: #d7c7ff; --cap-border: #7a66c0;
}
.btn.capture.is-locked {  /* 잠김 */
  --cap-b1: #17131f; --cap-b2: #100d17; --cap-fg: #d8d2e6; --cap-hint: #b3aac6; --cap-border: #4a3d70;
}
.btn.capture:disabled { opacity: 1; }   /* 투명도로 흐리지 않는다 — 대비를 지키려고 */
```

- 예전에는 비활성 버튼에 `opacity: .85`가 붙어 글자 대비가 그만큼 깎였습니다. 이제 **투명도 대신 색**으로 "잠김"을 표현합니다.
- 라벨(12px)과 안내(9.5px)는 세로로 쌓인 두 줄이라 **서로 겹치지 않습니다**. 버튼 높이는 46px 그대로입니다.
- 빨간 점(`.capture-hint::before`)은 **활성(`.is-ready`)일 때만** 보이고, 수동 대기에서는 꺼집니다.

### (5) 대비비를 숫자로 확인하기 — WCAG AA는 4.5:1

두 색의 **상대 휘도 L**을 구해 `(밝은 L + 0.05) / (어두운 L + 0.05)`로 대비비를 계산합니다. 글자는 4.5:1 이상이면 WCAG AA를 넘습니다. 자동 테스트는 버튼의 `--cap-fg` / `--cap-hint`와 그라데이션 **양 끝 색(`--cap-b1`, `--cap-b2`)** 사이의 대비를 모두 계산해 4.5 이상인지 확인했습니다.

| 상태 | 라벨 글자 vs 밝은 끝 | vs 어두운 끝 | 최소 | 결과 |
|---|---|---|---|---|
| 활성 `is-ready` | `#16120b` vs `#ffe9a8` **15.53:1** | vs `#b98a2c` **5.98:1** | 안내 `#2a1a02` vs `#b98a2c` **5.40:1** | 통과 |
| 수동 대기 `is-wait` | `#ffe6a8` vs `#3a2d10` **10.97:1** | vs `#221a09` **14.05:1** | 안내 `#ffd98a` vs `#3a2d10` **9.95:1** | 통과 |
| 쿨타임 `is-cooling` | `#e6dcff` vs `#241c3a` **12.32:1** | vs `#15101f` **14.25:1** | 안내 `#d7c7ff` vs `#241c3a` **10.37:1** | 통과 |
| 잠김 `is-locked` | `#d8d2e6` vs `#17131f` **12.43:1** | vs `#100d17` **13.08:1** | 안내 `#b3aac6` vs `#100d17` **8.68:1** | 통과 |

---

## 5.5 전투 로그 — 3줄 고정 창 + `×N` 묶음 + 전체 기록 시트

### (1) 길게 돌리는 2층 파밍에서 무슨 문제가 있었나

- 자동 사냥은 1.3초마다 공격하고 동료는 2.6·3.3초마다 칩니다. 같은 데미지가 연속으로 나오면 **최근 3줄 창이 똑같은 문장 세 줄**로 가득 차서, "로그가 멈춘 건가?" 싶게 보였습니다.
- 지난 로그를 다시 보고 싶어도 **3줄이 전부**라서 볼 방법이 없었습니다.

### (2) 해결 — 데이터는 그대로 두고, **그릴 때만** 묶는다

`S.log`에는 지금까지처럼 `{ t: 문장, c: 색 }`을 그대로 쌓습니다(최대 `LOG_MAX = 30`줄). 화면에 그릴 때 **연속으로 같은 문장(같은 색)**이면 하나로 묶고, 횟수는 `data-repeat="×N"` 속성으로 붙입니다. 횟자 배지는 CSS `::after { content: attr(data-repeat) }`가 그리므로 **`li.textContent`(문장 내용)는 한 줄 그대로**입니다. 저장 형식과 기존 테스트(`logs[i].t` 비교)가 그대로 살아남는 이유입니다.

```js
var LOG_MAX = 30;     // 메모리·저장에 남기는 최근 로그 수 (전체 기록 시트에서 스크롤해 본다)
var LOG_LINES = 3;    // 전투 창 아래에 늘 보이는 최근 로그 줄 수(고정 높이 유지)

/* 연속으로 똑같은 로그(같은 문장·같은 색)를 하나로 묶는다. S.log 데이터는 그대로 두고 화면에서만 합친다. */
function logGroups(entries) {
  var groups = [];
  (entries || []).forEach(function (l) {
    if (!l || typeof l.t !== 'string') return;
    var c = l.c || '';
    var last = groups[groups.length - 1];
    if (last && last.t === l.t && last.c === c) last.n += 1;
    else groups.push({ t: l.t, c: c, n: 1 });
  });
  return groups;
}

/* 합친 줄은 data-repeat="×N" 으로 횟수 배지를 붙인다(::after 로 그려서 textContent 는 한 줄 그대로) */
function logItemHtml(g) {
  return '<li class="' + escapeHtml(g.c) + '"' + (g.n > 1 ? ' data-repeat="×' + g.n + '"' : '') + '>' + escapeHtml(g.t) + '</li>';
}

function renderLog() {
  var ul = $('battleLog');
  if (!ul) return;
  /* 최근 LOG_LINES(3)개 '묶음'만 보여 준다 — 높이 고정·연속 중복은 ×N 배지로 합침 */
  ul.innerHTML = logGroups(S.log).slice(-LOG_LINES).map(logItemHtml).join('');
  if (UI.logOpen) renderLogSheet();
}

function pushLog(text, cls) {
  S.log.push({ t: text, c: cls || '' });
  if (S.log.length > LOG_MAX) S.log = S.log.slice(-LOG_MAX);
  renderLog();
}
```

```css
/* 로그 창은 높이 54px(max/min 포함)로 잠가 둔다 — 줄이 바뀌어도 레이아웃이 튀지 않는다 */
#battleLog { height: 54px; max-height: 54px; min-height: 54px; overflow: hidden; cursor: pointer; }
#battleLog li[data-repeat], #logSheetList li[data-repeat] { padding-right: 32px; }
#battleLog li[data-repeat]::after, #logSheetList li[data-repeat]::after {
  content: attr(data-repeat); position: absolute; right: 0; top: 0;
  font-size: 9px; color: #ffd98a; font-variant-numeric: tabular-nums;
}
```

### (3) 전체 전투 기록 시트 — 맨 아래 고정과 "스크롤 튐" 방지

로그 창(`#battleLog`)을 **탭하면** 전투 창(#battle) 안쪽 아래에서 **기록 시트(`#logSheet`)** 가 올라옵니다. 시트는 전투 창 높이의 약 68%만 차지하고, 목록(`#logSheetList`)만 스크롤합니다. 시트가 전투 창 **안에만** 있으므로 상단 바나 HP/MP 게이지를 가릴 수 없습니다.

```js
/* 전체 기록 시트: S.log(최대 30줄)을 전부 그리고, 맨 아래에 고정(pinned)되어 있으면 새 로그를 따라간다.
   사용자가 위로 스크롤해 올린 상태에서는 스크롤 위치를 그대로 두고 '새 기록' 배지만 알린다(튐 방지). */
function renderLogSheet() {
  var list = $('logSheetList');
  if (!list) return;
  var pinned = UI.logForceBottom || isLogPinned(list);   // scrollTop + clientHeight >= scrollHeight - 4
  var prevTop = list.scrollTop;
  var groups = logGroups(S.log);
  list.innerHTML = groups.length
    ? groups.map(logItemHtml).join('')
    : '<li class="empty">아직 전투 기록이 없다.</li>';
  if (pinned) {
    list.scrollTop = list.scrollHeight;   // 맨 아래로 — 부드러운 스크롤(애니메이션)이 아니라 즉시
    hideLogNew();
  } else {
    list.scrollTop = prevTop;             // 사용자가 보고 있던 위치 그대로
    if (UI.logOpen) showLogNew();         // "새 기록" 배지
  }
}
```

- `#battleLog`의 클릭은 `basicAttack()`(전투 탭 공격)보다 **먼저** 가로챕니다: `if (e.target.closest('#battleLog')) { openLogSheet(); return; }`.
- 시트 안을 눌러도 공격되지 않습니다(`if (e.target.closest('button, #logSheet')) return;`).
- 목록을 아래 끝까지 내리면(`scroll` 이벤트 → `onLogSheetScroll()`) `새 기록` 배지가 사라집니다.

![Ch.05-B 전체 전투 기록 시트](../assets/ch05b-log-sheet-preview.png)

<sub>▲ 로그 창을 탭해 연 **전체 전투 기록 시트** (360×780, 최근 9줄이 보이고 목록만 스크롤 · 맨 아래 고정)</sub>

---

## 5.6 데미지 팝업·스킬 이펙트 좌표 클램프 & 이펙트 밀도 옵션

### (1) 팝업이 어디에 떠야 하나

360×780에서 전투 창은 세로 282px뿐입니다. 화면을 재 보면(전투 창 기준 상대 좌표):

| 요소 | 360×780 | 390×844 |
|---|---|---|
| 단위 이름표(이름 + HP 바) `.unit-tag` | 위 28 ~ 59 | 위 68 ~ 99 |
| 스프라이트 `#heroSprite` · `#monSprite` | 위 62 ~ 170 | 위 102 ~ 219 |
| 버튼 `.battle-controls` | 위 172 ~ 224 | 위 221 ~ 273 |
| 로그 `#battleLog` | 위 224 ~ 278 | 위 273 ~ 327 |

- 4장까지의 팝업은 대상 머리 위 `스프라이트 top − 34px`에 떴습니다. 360×780에서는 그 자리가 **이름표 한가운데**이고, 치명타 팝업(26px, 높이 39px)은 위로 떠오르며 **전투 창 위쪽 밖(상단 바 방향)**으로 잘렸습니다(실측 top −9px).
- 그래서 두 가지를 정했습니다.
  1. **이름표 위로 모두 띄울 공간이 있으면**(390×844: 68px ≥ 팝업 높이 + 34px) 그 위에 → 떠오른 뒤에도 전투 창 안입니다.
  2. **공간이 없으면**(360×780: 28px < 39+34) 이름표 **바로 아래**(스프라이트 머리 위)에 → 이름표(HP 바 포함)를 가리지 않습니다.
  3. 좌우는 팝업 폭 절반을 계산해 전투 창 밖으로 잘리지 않게, 위아래는 전투 창 안으로 **최종 클램프**합니다.

```js
/* Ch.05-B: 데미지 팝업 — 전투 창(#battle) 안으로 좌표를 클램프하고 단위 이름표(HP 바 포함)를 가리지 않는다. */
function popup(target, text, kind) {
  var layer = $('popupLayer');
  if (!layer) return;
  var lite = S.fxDensity === 'lite';
  var maxPop = lite ? POPUP_MAX_LITE : POPUP_MAX;                    // 4 / 14
  while (layer.children.length >= maxPop) layer.removeChild(layer.firstChild);
  var el = $(target === 'mon' ? 'monSprite' : 'heroSprite');
  var b = $('battle').getBoundingClientRect();
  var r = el.getBoundingClientRect();
  var fighter = el.closest ? el.closest('.fighter') : null;
  var tagEl = fighter ? fighter.querySelector('.unit-tag') : null;
  var d = document.createElement('div');
  d.className = 'popup ' + (kind || 'normal');
  d.textContent = text;
  d.style.visibility = 'hidden'; d.style.left = '0px'; d.style.top = '0px';
  layer.appendChild(d);
  var dw = d.offsetWidth, dh = d.offsetHeight;                      // 먼저 붙여서 실제 크기를 잰다
  var cx = (r.left - b.left) + r.width / 2 + (Math.random() * 48 - 24);
  cx = clamp(cx, POPUP_EDGE + dw / 2, Math.max(POPUP_EDGE + dw / 2, b.width - POPUP_EDGE - dw / 2));
  var tagTop = tagEl ? (tagEl.getBoundingClientRect().top - b.top) : (r.top - b.top - 4);
  var tagBottom = tagEl ? (tagEl.getBoundingClientRect().bottom - b.top) : (r.top - b.top);
  var top;
  if (tagTop >= dh + POPUP_RISE) top = tagTop - dh - 2;   // 이름표 바로 위 (POPUP_RISE = 34)
  else top = tagBottom + 2;                               // 이름표 바로 아래(스프라이트 머리 위)
  top = clamp(top, 2, Math.max(2, b.height - dh - 2));    // 전투 창 안으로 최종 클램프
  d.style.left = cx + 'px';
  d.style.top = top + 'px';
  d.style.visibility = '';
  setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, lite ? 680 : 950);
}
```

### (2) 스킬 이펙트 상자도 전투 창 안으로

`skillFx()`는 이펙트 상자(강타·치유 132px, 화염 156px)의 중심을 전투 창 안으로 클램프합니다. 실측으로 360×780·280×640 모두 상자가 전투 창을 벗어나지 않았고, 상단 바·상태 바(HP/MP 게이지)는 전투 창 밖이라 원천적으로 침범할 수 없습니다.

```js
var halfW = kind === 'flame' ? 78 : 66;                 /* .fx-flame 156px · .fx-strike/.fx-heal 132px */
var halfH = kind === 'heal' ? 72 : kind === 'flame' ? 78 : 66;
p.x = clamp(p.x, halfW + 2, Math.max(halfW + 2, b.width - halfW - 2));
p.y = clamp(p.y, halfH + 2, Math.max(halfH + 2, b.height - halfH - 2));
```

### (3) 이펙트 밀도 옵션 — 기본 / 간소화

`[설정]` 탭의 **이펙트 밀도** 세그먼트 버튼(`data-act="fx-density"`, `data-density="full|lite"`)으로 바꿉니다. 값은 세이브의 **`fxDensity`** 에 저장되고, 없거나 이상한 값이면 `full`로 정규화됩니다.

| 항목 | 기본 `full` | 간소화 `lite` |
|---|---|---|
| 화염 베기 불티(`.fx-ember`) | 12개 | **3개** (참격선 2겹은 유지) |
| 치유의 숨결 파티클(`.fx-heal-particle`) | 10개 | **3개** (오라는 유지) |
| 강타 충격파 링(`.fx-ring`) | 2겹 | **1겹** |
| 전투 창 셰이크(`battleShake()`) | 120ms | **없음** |
| 동시 팝업 수 · 표시 시간 | 최대 14개 · 950ms | **최대 4개 · 680ms** |
| 떠도는 먼지(`.bg-dust`) | 천천히 흐름 | **정지**(`#app[data-fx-density="lite"]`) |

```js
function setFxDensity(mode) {
  var next = FX_DENSITY_MODES.indexOf(mode) >= 0 ? mode : 'full';
  if (S.fxDensity === next) return;
  S.fxDensity = next;
  renderTop();                       // #app[data-fx-density] 표식 갱신
  save();
  renderPanel(true);
  toast(next === 'lite' ? '이펙트 밀도: 간소화' : '이펙트 밀도: 기본');
}
```

![이펙트 밀도 토글](../assets/ch05b-settings-fx-preview.png)

<sub>▲ `[설정]` 탭의 **이펙트 밀도: 기본 / 간소화** 세그먼트 버튼 (360×780). 설정 패널은 스크롤되는 작은 영역이라 캡처도 그 부분으로 스크롤해 찍었다</sub>

---

## 5.7 세이브 백업·복원 — JSON 내보내기 / 복사 / 파일 저장 / 불러오기

### (1) `[설정]` 탭의 구조

![세이브 JSON 백업·복원](../assets/ch05b-settings-save-preview.png)

<sub>▲ `[설정]` 탭 — **세이브 백업·복원 (JSON)**: `JSON 내보내기` · `파일로 저장` → 읽기 전용 textarea(JSON) → `복사` · `지우기` → (아래로 스크롤) 붙여넣기 textarea → `불러오기` · `파일 선택` (360×780)</sub>

| 버튼 (`data-act`) | 하는 일 |
|---|---|
| `export` **JSON 내보내기** | 현재 세이브 `S`를 `JSON.stringify(S, null, 2)`로 만들어 **읽기 전용 textarea**(`#saveExportText`)에 채운다 |
| `download` **파일로 저장** | 같은 JSON을 `dark-story-save-YYYYMMDD-HHmm.json` 파일로 내려받는다(`Blob` + `<a download>`) |
| `copy-export` **복사** | `navigator.clipboard.writeText` → 실패하면 `document.execCommand('copy')` → 그것도 실패하면 **textarea 전체 선택 + "직접 복사해 달라" 안내** |
| `clear-export` **지우기** | 내보낸 textarea를 비운다 |
| `import` **불러오기** | 아래 textarea(`#saveImportText`)에 붙여넣은 JSON을 검증·정규화해 복원한다 |
| `파일 선택` (`#saveImportFile`) | 위에서 내려받은 `.json` 파일을 골라 같은 복원 경로로 보낸다 (`FileReader.readAsText`) |

### (2) 안전한 불러오기 — `validateSaveData()` → `normalizeSaveData()` → `applyState()`

4장-B까지의 `load()`는 `localStorage`에서 읽은 값을 그대로 정규화했습니다. 이번에는 **같은 정규화를 불러오기와 공유**하도록 떼어 냈습니다. `load()`도 이제 이 함수를 씁니다.

```js
/* 들어온 JSON 이 세이브 모양인지 검증한다. 잘못된 타입이면 이유 문자열을, 괜찮으면 '' 를 돌려준다. */
function validateSaveData(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return '세이브 JSON이 아닙니다 (객체가 아님)';
  var hasKnown = SAVE_KNOWN_KEYS.some(function (k) { return data[k] !== undefined; });
  if (!hasKnown) return '다크 스토리 RPG 세이브 형식이 아닙니다 (아는 항목이 없음)';
  // 숫자여야 할 항목: v, level, exp, hp, mp, gold, currentFloor, savedAt
  // 목록이어야 할 항목: bag, companions, party, log
  // 객체여야 할 항목: equipped, stats
  // 문자열/불리언: region(string), auto(boolean), fxDensity(string)
  ...
  return '';
}

/* 저장 객체를 항상 현재 스키마로 정규화한다(구버전 키 · 누락 필드 흡수).
   반환: { ok:true, state } 또는 { ok:false, error } — 실패 시 현재 S 는 건드리지 않는다. */
function normalizeSaveData(data) {
  var err = validateSaveData(data);
  if (err) return { ok: false, error: err };
  var d = defaultState();
  for (var k in d) { if (data[k] !== undefined && data[k] !== null) d[k] = data[k]; }
  d.level = Math.max(1, Math.floor(d.level) || 1);
  d.gold  = Math.max(0, Math.floor(d.gold) || 0);
  d.bag = Array.isArray(d.bag) ? d.bag.filter(function (s) { return s && ITEMS[s.id] && s.qty > 0; }) : [];
  d.companions = Array.isArray(d.companions) ? d.companions.map(normalizeCompanion).filter(Boolean) : [];
  d.party = Array.isArray(d.party) ? d.party.filter(...).slice(0, 2) : [];
  // … equipped · region ↔ currentFloor 짝 맞춤(4장-B 그대로) · stats 숫자 정리 · log slice(-LOG_MAX)
  d.auto = d.auto !== false;                                     // 기본값 ON
  d.fxDensity = FX_DENSITY_MODES.indexOf(d.fxDensity) >= 0 ? d.fxDensity : 'full';   // Ch.05-B
  return { ok: true, state: d };
}
```

- **파싱 실패**(`{broken`) · **비어 있음** · **배열/`null`/문자열** · **아는 항목이 없는 객체** · **타입 불일치**(`level: "abc"`, `bag: "oops"`, `auto: "yes"` …) → 모두 **이유 문구**와 함께 실패하고, `S`·`localStorage`·화면은 **아무것도 바꾸지 않습니다**.
- **누락 필드**(옛 Ch.01~04 세이브: `region`·`currentFloor`·`auto`·`fxDensity`·`equipped`·`stats`·`log` 없음, 동료에 `lv`만 있음)는 `defaultState()`와 `normalizeCompanion()`이 기본값으로 채워 **안전하게 복원**합니다.

```js
/* 붙여넣은 JSON 문자열을 검증 → 정규화 → 적용. 실패하면 기존 세이브·화면을 전혀 건드리지 않는다. */
function importSaveJson(raw) {
  var text = String(raw == null ? '' : raw).trim();
  UI.importErr = false;
  if (!text) return importFailed('붙여넣은 JSON이 비어 있다 — 백업 JSON을 붙여넣어 달라');
  var data;
  try { data = JSON.parse(text); }
  catch (e) { return importFailed('JSON 읽기 실패 — 깨진 JSON이다. 기존 세이브는 그대로 두었다'); }
  var res = normalizeSaveData(data);
  if (!res.ok) return importFailed('불러오기 실패 — ' + res.error + '. 기존 세이브는 그대로 두었다');
  applyState(res.state);            // S = 정규화 상태, HP·MP 범위 보정
  resetRuntimeForNewState();        // 팝업·타이머·쿨타임·교전 상태 초기화
  UI.importMsg = '불러오기 완료 — Lv.' + S.level + ' · ' + S.gold + ' G · 동료 ' + S.companions.length + '마리';
  UI.importErr = false;
  UI.exportText = ''; UI.exportMsg = '';
  spawn(); renderAuto(); renderAll(); save();
  renderMsg('importMsg', UI.importMsg, false);
  toast('세이브 불러오기 완료 — Lv.' + S.level);
  return true;
}
```

### (3) 클립보드가 막히는 모바일 웹뷰를 위한 폴백

```js
function doCopyExport() {
  var ta = $('saveExportText');
  if (!ta || !ta.value) { /* "먼저 [JSON 내보내기]를 눌러 주세요" */ return; }
  var text = ta.value;
  var fallback = function () {
    try { ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length); } catch (e) {}   // 전체 선택
    var ok = false;
    try { ok = !!(document.execCommand && document.execCommand('copy')); } catch (e) { ok = false; }
    UI.exportMsg = ok ? '복사되었다 (텍스트 영역 폴백)'
                      : '클립보드를 쓸 수 없다 — 선택된 텍스트 영역을 길게 눌러 직접 복사해 달라';
    renderMsg('exportMsg', UI.exportMsg, false);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () {
      UI.exportMsg = '세이브 JSON을 클립보드에 복사했다';
      renderMsg('exportMsg', UI.exportMsg, false);
    }).catch(fallback);
  } else fallback();
}
```

- `#app`은 게임 화면 선택을 막으려고 `user-select: none`을 쓰고 있었습니다. 그래서 설정 입력칸만 **`#app textarea, #app input { user-select: text }`** 로 풀어 둡니다. 안 그러면 모바일에서 textarea 글을 선택·복사할 수 없습니다.
- 설정 탭에는 입력칸이 있고, 자동 사냥 중에도 `renderAll()` → `renderPanel()`이 패널 HTML을 다시 그립니다. 그래서 ① 붙여넣은 글을 `UI.importText`에 저장해 두고, ② **입력칸에 포커스가 있으면 자동 갱신 때 패널을 다시 그리지 않습니다**(`renderPanel(force)`의 가드). 붙여넣는 도중에 글이 날아가지 않습니다.

---

## 5.8 초기화 2단계 확인 모달 — `window.confirm`을 쓰지 않는다

4장까지의 초기화는 버튼을 **3.5초 안에 두 번 누르면** 지워졌습니다. 손가락이 미끄러지거나 두 번 빠르게 눌리면 끝이었습니다. 이제는 **앱 안 모달**로 바꿉니다.

```html
<!-- Ch.05-B: 초기화 2단계 확인 모달 — window.confirm 대신 앱 안 모달(경고 + 확인 체크 + 2차 확인 버튼) -->
<div id="modalBackdrop" class="modal-backdrop" hidden>
  <div id="resetModal" class="modal" role="dialog" aria-modal="true" aria-labelledby="resetModalTitle" hidden>
    <div class="modal-title" id="resetModalTitle">정말 초기화할까요?</div>
    <div class="modal-desc">모든 진행(레벨·골드·동료·가방·장비·기록)이 사라지고 처음 상태로 돌아갑니다. 이 작업은 되돌릴 수 없습니다.</div>
    <label class="modal-check"><input type="checkbox" id="resetConfirmCheck"><span>되돌릴 수 없다는 것을 확인했습니다</span></label>
    <div class="modal-actions">
      <button type="button" class="mini" id="resetCancelBtn" data-act="reset-cancel">취소</button>
      <button type="button" class="mini danger" id="resetConfirmBtn" data-act="reset-confirm" disabled>모두 지우기</button>
    </div>
  </div>
</div>
```

![초기화 2단계 확인 모달](../assets/ch05b-reset-modal-preview.png)

<sub>▲ `[초기화]`를 누르면 뜨는 **2단계 확인 모달** (360×780) — 체크 전에는 `모두 지우기`가 비활성이다. 취소 · 배경 탭 · Esc로 닫힌다</sub>

```js
function openResetModal() {
  UI.resetModal = true;
  var back = $('modalBackdrop'), m = $('resetModal'), chk = $('resetConfirmCheck'), ok = $('resetConfirmBtn');
  if (chk) chk.checked = false;
  if (ok) ok.disabled = true;
  if (back) back.hidden = false;
  if (m) m.hidden = false;
}

function confirmReset() {
  var chk = $('resetConfirmCheck');
  if (!chk || !chk.checked) return;   /* 확인 체크 전에는 절대 실행하지 않는다 — 가드를 한 겹 더 */
  closeResetModal();
  performReset();
}

function performReset() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  S = defaultState();
  resetRuntimeForNewState();
  UI.exportText = ''; UI.exportMsg = ''; UI.exportErr = false;
  UI.importText = ''; UI.importMsg = ''; UI.importErr = false;
  pushLog('모든 기록을 지우고 처음부터 시작한다.', 'gold');
  spawn(); renderAuto(); renderAll(); save();
  toast('초기화 완료');
}
```

- **체크박스 `change`** → `resetConfirmBtn.disabled = !chk.checked` (1단계에서 버튼이 열림).
- **`confirmReset()`의 `checked` 검사** → 버튼이 강제로 눌려도 체크가 없으면 실행되지 않습니다(2겹 가드).
- **취소 버튼 · 배경(바깥) 클릭 · Esc 키** → 모달만 닫히고 아무것도 지우지 않습니다.
- `window.confirm` / `alert`는 **한 번도 쓰지 않습니다**. 자동 테스트는 두 함수를 가짜로 바꿔 두고 **호출 횟수 0**을 확인했습니다.

---

## 5.9 이번 장의 수치 정리

| 상수 / 값 | 수치 | 왜 |
|---|---|---|
| `LOG_MAX` | 30줄 | 기록 시트에서 스크롤해 되돌아볼 수 있는 양. 저장 용량은 1~2KB 수준 |
| `LOG_LINES` | 3줄 | 4장까지의 로그 창과 같은 크기(높이 54px · 짧은 화면 48px) |
| `POPUP_EDGE` | 6px | 팝업이 전투 창 가장자리에서 띄우는 여백 |
| `POPUP_RISE` | 34px | 팝업이 떠오르는 최대 높이 + 여유(이름표 위 공간 판단 기준) |
| `POPUP_MAX` / `POPUP_MAX_LITE` | 14 / 4개 | 기본은 넉넉히, 간소화는 4개로 제한 |
| 팝업 표시 시간 | 950ms / 간소화 680ms | 간소화에서 화면이 빨리 정리된다 |
| 버튼 최소 대비 | **4.5:1**(WCAG AA) | 활성 5.98~15.53 · 대기 9.95~14.05 · 쿨타임 10.37~14.25 · 잠김 8.68~13.08 |
| 버튼 높이 · 라벨 · 안내 | 46px · 12px · 9.5px | 기존 50:50 버튼 그대로 — 라벨/안내 세로 배치(겹침 0) |
| 기록 시트 높이 | 전투 창의 68% | 전투 창 안에만 뜨고, 목록만 스크롤 |
| `fxDensity` | `'full'`(기본) / `'lite'` | 옛 세이브·오타 값은 `'full'`로 정규화 |
| 간소화 파티클 | 불티 12→**3** · 치유 10→**3** · 강타 링 2→**1** | 팝업이 겹칠 때 시야를 가리지 않게 |
| 세이브 파일 이름 | `dark-story-save-YYYYMMDD-HHmm.json` | 언제 내려받았는지 파일 이름으로 구분 |

---

## 5.10 직접 해 보기

1. **버튼 색 바꿔 보기** — `style.css`의 `.btn.capture.is-wait`에서 `--cap-fg`를 `#ffffff`로 바꾸고, 대비비 공식을 손으로 계산해 4.5:1이 넘는지 확인해 보세요. `--cap-b1`(`#3a2d10`) 대비 `#ffffff`는 아슬아슬하게 통과하지만, `#ffe6a8`이 더 부드럽고 눈이 편합니다.
2. **로그 줄 수 늘리기** — `game.js`의 `LOG_LINES = 3`을 `4`로 바꾸면 로그 창(54px)에 4줄이 안 들어가 마지막 줄이 잘립니다. `#battleLog`의 `height/max-height/min-height`도 함께 `54px → 68px`로 바꿔 보세요. **높이와 줄 수는 한 쌍**이라는 걸 알 수 있습니다.
3. **간소화 모드 파티클 1개로** — `skillFx()`의 `var emberCount = lite ? 3 : 12;`에서 `3`을 `1`로 바꾸고 `[설정] → 간소화`로 바꿔 화염 베기를 써 보세요.
4. **내 세이브 백업 → 복원 왕복** — 게임을 조금 진행한 뒤 `[설정] → JSON 내보내기 → 복사`. 그다음 새로 시작(초기화)하고, 복사해 둔 JSON을 붙여넣어 `불러오기`. 레벨·골드·동료·가방·지역이 **그대로** 돌아오는지 확인해 보세요.
5. **모달 취소 vs 확정** — 초기화 모달을 열고 ① `취소` ② 배경 클릭 ③ `Esc` ④ 체크 후 `모두 지우기`를 차례로 해 보세요. 앞의 셋은 아무 일도 일어나지 않고, 마지막만 초기화됩니다.

---

## 5.11 테스트 체크리스트 (휴대폰에서 직접 — 6가지)

- [ ] HP 35% 이하에서 `[포획 시도]`가 **금빛 바탕에 진한 글씨**로 바뀌고 `지금 포획 가능!`이 읽힌다. 자동 사냥 ON·그물 0개이면 **호박색 바탕에 밝은 금빛 글씨**(`35% 이하 가능`)로 바뀐다.
- [ ] 포획 실패 직후 버튼이 **보라빛**으로 바뀌며 `재시도 2.9초`가 보인다. HP가 35%를 넘으면 **어두운 회색**이다.
- [ ] 같은 데미지가 연속되면 로그 오른쪽에 `×3` 같은 배지가 붙고, 로그 창 높이가 흔들리지 않는다. 로그 창을 **탭**하면 전체 전투 기록이 열리고, 위로 올린 채 새 기록이 와도 **스크롤이 튀지 않으며** `새 기록` 배지가 뜬다.
- [ ] 치명타를 내면 큰 숫자가 **상단 바나 몬스터 이름표(HP 바)를 가리지 않고** 전투 창 안에 뜬다.
- [ ] `[설정] → 이펙트 밀도 → 간소화`를 고르면 불티·치유 파티클이 줄고 화면 흔들림이 꺼진다. 새로고침해도 유지된다.
- [ ] `[설정] → JSON 내보내기 → 복사`가 된다(안 되면 텍스트 영역이 전체 선택되며 직접 복사 안내가 뜬다). 붙여넣어 `불러오기`로 **무손실 복원**되고, 일부러 `{`만 붙여넣으면 **오류만 뜨고 기존 세이브는 그대로**다. `초기화`는 모달에서 **체크해야만** `모두 지우기`가 열린다.

---

## 5.12 자주 막히는 부분

| 증상 | 원인 | 해결 |
|---|---|---|
| `복사`를 눌렀는데 "클립보드를 쓸 수 없다" | 인앱 브라우저(카톡·인스타 웹뷰)가 `navigator.clipboard`를 막음 | 안내대로 **선택된 텍스트 영역을 길게 눌러 복사**하거나 `파일로 저장` 사용. 코드는 이미 `execCommand` 폴백까지 시도한다 |
| `파일 선택`을 눌러도 아무 일도 없다 | 웹뷰가 `<input type=file>`을 막는 경우가 있다 | `JSON 내보내기` → `복사` → 붙여넣기 경로를 사용한다 |
| 붙여넣은 JSON이 "깨진 JSON"으로 나온다 | 메신저가 줄바꿈·따옴표를 바꿔 보냈다 | `파일로 저장`한 `.json` 파일을 그대로 `파일 선택`으로 불러오면 안전하다 |
| `불러오기` 뒤에 **레벨이 1로** 보인다 | 세이브가 아닌 JSON을 넣었다(`{"hello":1}`) | 오류 메시지에 "알 수 없는 항목"이라고 나온다. 기존 세이브는 그대로다 |
| 설정 탭에 붙여넣는 중에 글이 지워진다 | (이미 막아 두었다) 입력칸에 포커스가 있으면 패널을 다시 그리지 않는다 | 다른 곳을 눌렀다가 다시 시도 |
| `초기화` 버튼이 안 눌린다 | 모달의 `모두 지우기`는 **체크 전 비활성** | "되돌릴 수 없다는 것을 확인했습니다"를 먼저 체크한다 |
| 로그 창에 `×3` 배지가 안 보인다 | 연속된 로그가 **완전히 같은 문장·같은 색**일 때만 묶는다 | 데미지 숫자가 다르면 각각 따로 보이는 게 정상이다 |

---

## 5.13 자동 검증 결과 (Ch.05-B)

- **Playwright/Chromium**, 390×844 DPR 3 · 360×780 DPR 2 (좁은 화면 클램프 확인용 280×640 포함), 콘솔·페이지 에러 **0건**
- **총 233 / 233 통과** = 4장-B까지의 회귀 **165** + 이번 장 신규 **68** (`T13` 13 · `T14` 26 · `T15` 20 · `T16` 9)

| 묶음 | 확인한 것 | 결과 |
|---|---|---|
| **T13. 포획 버튼 상태** (13) | 잠김·활성·수동 대기·쿨타임의 클래스(`is-*`)와 `data-capture-state` · 각 상태 **대비 ≥ 4.5:1**(그라데이션 양 끝 포함) · **네 상태의 라벨 색이 모두 다름** · `color` 트랜지션 없음 · 라벨/안내 겹침 0 · 버튼 안 · 높이 46 · 활성 점은 활성에만 | 통과 |
| **T14. 로그·클램프·밀도** (26) | 연속 같은 데미지 → `×N` 묶음(배지 `::after`, `textContent`에 `×` 없음) · 로그 창 높이 54px 고정·위치 불변 · 기록 시트 열기/닫기·전투 창 안(약 68%)·목록만 스크롤 · **맨 아래 고정 시 자동 추적**( 넘침 없음) · **위로 올리면 위치 유지 + `새 기록` 배지** · 다시 내리면 배지 사라짐 · 치명타 팝업이 이름표를 가리지 않고 전투 창 안 · 이펙트 3종 상자 클램프(360×780·280×640) · 밀도 토글 저장·유지·정규화 · 간소화 동작(불티 3·치유 3·링 1·셰이크 없음·팝업 680ms) | 통과 |
| **T15. 세이브 백업·복원** (20) | 내보내기 JSON = 현재 세이브 · 읽기 전용 textarea · `user-select: text` · 복사 성공/거부(전체 선택+직접 복사 안내)/`execCommand` 폴백 · **파일 다운로드**(이름·내용) · **내보내기→가져오기 왕복 무손실**(savedAt 제외 전체 일치) · 화면 즉시 동기화 · 새로고침 유지 · **깨진 JSON 5종 + 타입 불일치 11종** 모두 오류 표시 + 기존 세이브 보존 · 오류 뒤 정상 복원 · **구버전/누락 JSON 정규화**(`lv→level`, 유령 uid·중복 party·잘못된 bag 제거, 기본값 채움) | 통과 |
| **T16. 초기화 모달** (9) | `[초기화]` → 모달(`role=dialog`·`aria-modal`)·경고 문구·체크 전 비활성 · 체크 없이 2차 버튼 강제 클릭해도 무시 · 취소/배경/Esc 닫힘 + 유지 · 체크 후 활성 → 확정 시 초기화(저장·화면·로그·토스트) · **`window.confirm`/`alert` 호출 0** | 통과 |
| **회귀 165** | 4장-B 스위트(`ch04b_test.py`) 그대로. **의도적으로 바뀐 기대값 1곳**: T1.1 타이틀 `Ch.04-B` → `Ch.05-B` | 통과 |

- 4장-B까지의 회귀 항목(치명타 15%/1.6배·스킬 이펙트·쿨타임 `7.6s` 중앙·동료 2마리 참전·성장·포획 35%/그물/조각/환급/쿨타임·자동 사냥 스킬 우선순위·자동 포획 가드레일·운디네 2층 동기화·세이브 정규화·360×780 레이아웃)은 **모두 그대로 통과**했습니다.

---

## 5.14 회고

- **"눈에 흐려 보인다"는 말에는 숫자가 있다** — 금빛 버튼 위 옅은 글씨는 `color` 트랜지션이 만든 중간 상태였고, 그 상태를 없애려면 클래스를 나누고 색을 변수로 고정하는 동시에 **트랜지션을 지워야** 했습니다. 대비비를 계산해 두면 "이 색이 괜찮은가"를 취향이 아니라 숫자로 확인할 수 있습니다.
- **데이터를 깨지 않고 화면만 바꾸면 회귀가 안전하다** — 로그 압축을 `S.log`가 아니라 그리는 단계(`logGroups`)에서 하니, 저장 형식·기존 165개 테스트·백업 JSON이 한 글자도 바뀌지 않았습니다.
- **좁은 화면의 좌표는 재 보면 답이 나온다** — 360×780은 이름표(28~59px) 위에 팝업(39px)이 들어갈 공간이 없습니다. "공간이 있으면 위, 없으면 아래"라는 두 줄 규칙으로 이름표·상단 바·게이트를 모두 피했습니다.
- **되돌릴 수 없는 일에는 모달과 이중 가드** — `disabled` 버튼 하나만 믿지 말고 `confirmReset()` 안에서도 `checked`를 한 번 더 확인합니다. `window.confirm`을 쓰지 않으니 디자인도 통일되고, 테스트로 "호출 0"을 증명할 수 있습니다.
- **불러오기는 '검증 → 정규화 → 적용' 순서** — 실패하면 아무것도 바꾸지 않고 이유만 돌려줍니다. 옛 세이브의 누락 필드는 4장에서 만든 정규화(`normalizeCompanion`, `currentFloor`·`auto`)를 **그대로 재사용**해 호환을 지켰습니다.

> **다음 장 예고** — 동료도 맞고 쓰러질 수 있게(동료 HP·피격·쓰러짐) 만들고, 타격음·레벨업·포획 성공/실패 **효과음과 BGM**을 붙이는 쪽이 자연스럽습니다. 그 밖에 가방의 장비 비교, 룬워드 조합 규칙, 3층 이후 던전·보스도 남아 있습니다.
