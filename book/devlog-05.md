# 개발 로그 05 — 모바일 UX & 세이브 안전화 (Ch.05-B)

- **날짜**: 2026-12-29
- **챕터**: Ch.05-B
- **오늘의 목표**: 4장-B까지의 기능(전투·치명타 15%/1.6배·스킬 3종·쿨타임 중앙 표시·동료 2마리 참전·동료 성장·포획 35%/그물/조각/환급/3초 쿨타임·자동 사냥 스킬 우선순위·자동 포획 가드레일·운디네 해안 - 2층 동기화·`localStorage` 저장·5개 탭·Safe Area 56px)을 모두 유지한 채, ① **금빛 `[포획 시도]` 버튼 텍스트 대비 고정·상태별 클래스 분리(선행 픽스)**, ② **전투 로그 가독성**(3줄 고정·연속 동일 `×N` 묶음·전체 기록 시트 스크롤 고정), ③ **데미지 팝업·이펙트 좌표 클램프와 이펙트 밀도 옵션(기본/간소화)**, ④ **[설정] 탭 세이브 JSON 백업·복원 + 초기화 2단계 확인 모달**을 구현·검증·문서화하고 GitHub `main`에 올린다.

---

## 작업 내용 (Ch.05-B)

| 번호 | 작업 | 결과 |
|---|---|---|
| 1 | **선행 픽스** — `game/game.js` `updateCaptureBtn()`: 상태 4종 계산(`cooling` / `ready` / `wait` / `locked`) → `is-ready`·`is-wait`·`is-cooling`·`is-locked` 클래스 **하나만** 부여 + `data-capture-state` 속성 · 기존 `ready`·`cooling`·`auto-wait` 클래스 유지 | ✅ |
| 2 | **선행 픽스** — `game/style.css`: `.btn.capture` 에 `--cap-b1/b2/fg/hint/border` 변수 도입 · 상태별 색 고정(활성 금빛+`#16120b`, 대기 호박색+`#ffe6a8`, 쿨타임 보라+`#e6dcff`, 잠김 회색+`#d8d2e6`) · **`color` 트랜지션 제거** · `:disabled` `opacity: 1`(투명도로 대비 깎지 않음) · 라벨도 `var(--cap-fg)` · 빨간 점은 `.is-ready` 일 때만 | ✅ |
| 3 | `game/game.js` — 상수 `LOG_MAX 30`, `LOG_LINES 3`, `POPUP_EDGE 6`, `POPUP_RISE 34`, `POPUP_MAX 14`, `POPUP_MAX_LITE 4`, `FX_DENSITY_MODES ['full','lite']` · `defaultState()` 에 `fxDensity: 'full'` | ✅ |
| 4 | `game/game.js` — `logGroups(entries)`·`logItemHtml(g)`·`renderLog()`: 연속 같은 문장·같은 색을 묶어 `data-repeat="×N"` 배지(::after) · `pushLog()` 는 `LOG_MAX`(30)까지 저장, 3줄 창은 최근 3묶음만 | ✅ |
| 5 | `game/game.js` — 전체 기록 시트: `renderLogSheet()`(pinned 판정 → 맨 아래 추적 / 위로 올린 상태면 `scrollTop` 유지 + `새 기록` 배지) · `openLogSheet()`·`closeLogSheet()`·`onLogSheetScroll()` · `#battleLog` 탭으로 열기(공격 클릭과 분리) | ✅ |
| 6 | `game/index.html` — 타이틀·메타 `Ch.05-B` · `#logSheet`(헤더·`#logSheetNew`·`#logSheetClose`·`#logSheetList`) · `#modalBackdrop`/`#resetModal`(경고·`#resetConfirmCheck`·`#resetCancelBtn`·`#resetConfirmBtn`) | ✅ |
| 7 | `game/style.css` — `#battleLog` 높이/최대/최소 54px 고정 · `li[data-repeat]::after` 배지 · `.log-sheet*` (전투 창 안 68% 높이·목록만 스크롤·`overscroll-behavior: contain`) | ✅ |
| 8 | `game/game.js` — `popup()`: 좌우 클램프(팝업 폭 절반 계산) · **이름표 회피**(`tagTop >= dh + POPUP_RISE` 면 이름표 위, 아니면 이름표 바로 아래) · 전투 창 안 최종 클램프 · lite 모드 최대 4개·TTL 680ms(기본 14개·950ms) | ✅ |
| 9 | `game/game.js` — `skillFx()`: 이펙트 상자(강타·치유 132px / 화염 156px) 중심을 전투 창 안으로 클램프 · lite 모드 불티 12→3 · 치유 10→3 · 강타 링 2→1 · `battleShake()` lite에서 끔 | ✅ |
| 10 | `game/game.js` — `setFxDensity(mode)` · `renderTop()` 에 `#app[data-fx-density]` · `panelSettings()` 에 이펙트 밀도 세그먼트(`data-act="fx-density"`, `data-density`) · `style.css` `#app[data-fx-density="lite"] .bg-dust { animation:none }` | ✅ |
| 11 | `game/game.js` — `validateSaveData(data)`(객체/아는 키/숫자 8·목록 4·객체 2·문자·불리언 타입 검사) · `normalizeSaveData(data)`(4장-B `load()` 본문을 떼어 냄 + `fxDensity` 정규화 + `stats` 숫자 정리 + `log` 30줄) · `applyState(d)` · `resetRuntimeForNewState()` · `load()` 가 이 셋을 쓰도록 교체 | ✅ |
| 12 | `game/game.js` — `buildSaveJson()`·`doExport()`·`doCopyExport()`(clipboard → `execCommand` → 전체 선택+직접 복사 안내) · `doDownload()`(`Blob`+`<a download>` `dark-story-save-YYYYMMDD-HHmm.json`) · `clear-export` | ✅ |
| 13 | `game/game.js` — `importSaveJson(raw)`·`doImportFromTextarea()`·`handleImportFile(file)`·`importFailed(msg)`: 파싱→검증→정규화→적용→`resetRuntimeForNewState()`→`spawn()`→`renderAll()`→`save()` · 실패 시 `#importMsg.err` + 상태 보존 | ✅ |
| 14 | `game/game.js` — 초기화 모달: `openResetModal()`·`closeResetModal()`·`confirmReset()`(체크 가드)·`performReset()`(기존 `handleReset` 확정부 이전) · `handleReset()` 은 모달 열기만 · `window.confirm` 미사용 · 배경 클릭·Esc·취소 닫기 | ✅ |
| 15 | `game/game.js` — `panelSettings()` 재작성: 수동 저장·초기화 + 통계 + **이펙트 밀도** + **세이브 백업·복원(JSON)** 두 섹션 · `renderPanel(force)` 입력칸 포커스 가드 · `panelBody` `input`(=`UI.importText`)·`change`(파일) 위임 · `onPanelClick` 새 `data-act` 6종 | ✅ |
| 16 | `game/style.css` — `.set-sec`·`.seg-btn(.is-on)`·`.save-text`(`user-select:text`)·`.save-msg(.err)`·`.file-btn` · `#app textarea, #app input { user-select: text }` · `.modal-backdrop`/`.modal*` | ✅ |
| 17 | Playwright 검증 — 4장-B 회귀 **165** + Ch.05-B 신규 **68** = **233 / 233 통과**, 콘솔·페이지 에러 0건 (390×844 DPR 3 · 360×780 DPR 2 · 280×640 DPR 2) | ✅ |
| 18 | 캡처 10장 (모두 360×780 DPR 2 = 720×1560) → `assets/ch05b-*.png` | ✅ |
| 19 | `book/chapter-05.md`·`book/devlog-05.md`·`README.md` 갱신 (이 문서 커밋) | ✅ |
| 20 | 커밋·푸시 — 선행 픽스 `7eed97e` · 본 구현 `d7343aa` · 문서 커밋(이 커밋, `origin/main` HEAD) | ✅ |

---

## 커밋 (Ch.05-B)

| 순서 | 커밋 메시지 | 링크 | 내용 |
|---|---|---|---|
| 1 (선행 픽스) | `[Ch.05-B] 금빛 포획 시도 버튼 텍스트 대비 고정 및 상태별 스타일 분리` | [`7eed97e`](https://github.com/hancum12/dark-story-rpg/commit/7eed97e7b471ede271b5ba6d875c310e11383e9b) | `game/game.js`(상태 4종 클래스·`data-capture-state`) · `game/style.css`(`--cap-*` 색 고정·`color` 트랜지션 제거·`:disabled` opacity 1) — 2파일 +84/−18. 기존 165개 회귀 그대로 통과 |
| 2 (본 구현) | `[Ch.05-B] 전투 로그 묶음·기록 시트, 이펙트 클램프·밀도 옵션 및 세이브 백업·복원·초기화 모달 구현` | [`d7343aa`](https://github.com/hancum12/dark-story-rpg/commit/d7343aaf4cc60d8df3ce4f72f1c39aa3194a00cb) | `game/game.js`·`game/style.css`·`game/index.html` + 캡처 10장 — 13파일 +748/−73 |
| 3 (문서) | `[Ch.05-B] 5장 원고·개발 로그·README 정리` | 이 커밋 (`origin/main` HEAD) | `book/chapter-05.md`(신규) · `book/devlog-05.md`(신규) · `README.md` 갱신 |

---

## 테스트 검증 결과 (Ch.05-B)

**환경**: 자체 호스팅 `python3 -m http.server` + Chromium(Playwright, headless), 모바일 에뮬레이션(터치)
**뷰포트**: 390×844 DPR 3 (회귀 본 검증), 360×780 DPR 2 (Ch.05-B 본 검증·캡처), 280×640 DPR 2 (좁은 화면 클램프 확인)
**테스트 스크립트**: `/workspace/tmp/ch05b_test.py` (4장-B 스위트에 T13~T16 추가) · **캡처 스크립트**: `/workspace/tmp/ch05b_capture.py` (저장소에는 넣지 않음 — 문서에 결과만 기록)

### A. Ch.01~04-B 회귀 165항목

기존 `ch04b_test.py`의 165항목을 그대로 이식했습니다. **의도적으로 달라진 기대값은 한 곳**입니다.

| 바뀐 곳 | 4장-B 기대값 | 5장-B 기대값 | 이유 |
|---|---|---|---|
| T1.1 타이틀 | `Ch.04-B` | `Ch.05-B` | 버전 표기 |

나머지(치명타 15%/1.6배·스킬 이펙트 3종·전투 창 셰이크·쿨타임 `7.6s` 정중앙·동료 2마리 참전·편성/해제 즉시 반영·저장 복원·옛 저장 호환·36% 차단/35% 판정·그물 우선·중복 조각 +2/+4·50% 환급·3초 쿨타임·동료 성장 카드·자동 포획 가드레일·자동 스킬 우선순위·운디네 2층 동기화·타이머 초기화·`currentFloor`/`auto` 정규화·360×780 레이아웃)은 **모두 그대로 통과**했습니다.

### B. Ch.05-B 신규 68항목 (필수 4묶음 → 세부 68체크)

| 묶음 | 검증 항목 | 방법 | 결과 |
|---|---|---|---|
| **T13. 포획 버튼 상태·대비 (13)** | **잠김**(산호 게 100/100, 360×780): `.is-locked`·`data-capture-state=locked`·`disabled`·안내 `35% 이하 가능`·점 없음 · 대비 **12.43 / 13.08 / 8.25 / 8.68** (라벨·안내 vs 양 끝) | DOM·computed | 통과 |
| | 라벨 `포획 시도`·안내가 **겹치지 않고** 버튼 안(높이 46·넘침 0) | rect | 통과 |
| | **활성**(4번 클릭 → 20/100): `.ready.is-ready`·`state=ready`·`지금 포획 가능!`·빨간 점 · 라벨 **`#16120b`(= rgb(22,18,11))** 고정 · 그라데이션 양 끝 대비 **15.53 / 5.98**, 안내 **14.01 / 5.40** · **color 트랜지션 없음**(`transitionProperty = transform, box-shadow`) | DOM·computed | 통과 |
| | **수동 대기**(자동 ON·그물 0개): `.ready.auto-wait.is-wait`·`state=wait`·`disabled` 아님·`35% 이하 가능`·점 없음 · 라벨 **`#ffe6a8`** · 대비 **10.97 / 14.05**, 안내 **9.95 / 12.74** · 배경 `#3a2d10`·글자색이 활성과 **모두 다름** | DOM·computed | 통과 |
| | **쿨타임**(실패 직후): `.cooling.is-cooling`·`state=cooling`·`disabled`·`재시도 N.N초` · 라벨 **`#e6dcff`** · 대비 **12.32 / 14.25**, 안내 **10.37 / 11.99** · **네 상태 라벨 색 4종 모두 다름** | DOM·computed | 통과 |
| | 각 컨텍스트 콘솔/페이지 에러 0건 | — | 통과 |
| **T14. 로그·클램프·밀도 (26)** | 360×780 자동 사냥(MP 0) 연속 같은 데미지 → 한 줄 + `data-repeat="×N"`(N≥2) 배지 · `textContent` 에는 `×` 없음 · 줄 수 ≤ 3 | DOM | 통과 |
| | 로그 창 **바깥 높이 54px**(max/min 54px·내용칸 52px) · 위/아래 위치 불변 · 줄 수 ≤ 3 | rect·computed | 통과 |
| | 로그 창 탭 → 기록 시트 열림 · 전투 창 안(높이 약 68%) · 목록만 스크롤(`overflow-y:auto`) · 맨 아래 고정 상태에서 새 기록 추적(`scrollTop == sh − ch`) · **위로 올리면 `scrollTop 0` 유지 + `새 기록` 배지** · 맨 아래로 내리면 배지 사라짐 · 닫기 버튼 | DOM·스크롤 이벤트 | 통과 |
| | 치명타 팝업: **이름표 아래**(`styleTop ≥ mon 이름표 bottom` = 59) 또는 위, 전투 창 안 · 팝업 레이어 = 전투 창과 같은 영역(상단 바·상태 바 밖) · 좌우 전투 창 안 · 상단 바 아래·상태 바 위 | rect | 통과 |
| | 이펙트 3종(강타·화염·치유) 상자가 전투 창 안 · 280×640 좁은 화면에서 화염 이펙트 중심이 `폭 − 80` 로 클램프(우측 잘림 0) · 팝업도 창 안 | rect | 통과 |
| | 이펙트 밀도: 기본 `full`(기본 버튼 is-on·불티 12·셰이크 있음) → **간소화 클릭** → `data-fx-density=lite`·저장 `fxDensity=lite`·토스트 · 간소화: 강타 링 1겹·셰이크 없음·치유 3개·오라 유지 · 팝업 50ms 존재/0.85초 뒤 **사라짐**(680ms) · **새로고침 유지** · 간소화 세이브로 시작 시 불티 3개·참격선 2겹 | DOM·저장값 | 통과 |
| | 정규화: `fxDensity: "ultra-weird"` → 로드 시 `full`·수동 저장에도 `full` | 저장값 | 통과 |
| **T15. 세이브 백업·복원 (20)** | `[JSON 내보내기]` → 읽기 전용 textarea(JSON) · `user-select: text` · 안내 문구 · 내보낸 JSON = 현재 세이브(저장소 값·화면 HP 일치) · 필수 키 16개(`fxDensity` 포함) | DOM·저장값 | 통과 |
| | `[복사]` 정상(clipboard API) → 전체 JSON 복사+안내 · API 거부+`execCommand` 실패 → **textarea 전체 선택(focus·0..len) + "직접 복사"** · `execCommand` 성공 → "텍스트 영역 폴백" 안내 | DOM | 통과 |
| | `[파일로 저장]` → `dark-story-save-YYYYMMDD-HHmm.json` 다운로드 · 내용 = 현재 세이브(레벨·골드·동료·지역·파티) · textarea에도 채움 | download | 통과 |
| | 상태 변경(자동 사냥 ON) 뒤 내보낸 JSON을 붙여넣고 `[불러오기]` → **왕복 무손실**(savedAt 제외 전 필드 일치) · `불러오기 완료 — Lv.5 · 310 G · 동료 2마리` · 화면 즉시 동기화(Lv.5·310 G·운디네 해안 - 2층·data-floor 2·자동 사냥 OFF·동료 2마리·HP 120/188·MP 30/46) · 새로고침 유지 | 저장값·DOM·reload | 통과 |
| | **깨진 JSON 5종**(`{broken`·빈 문자열·`[]`·`null`·문자열) → `.err` 오류 안내 + 기존 세이브·화면(Lv·G·지역·동료) 불변 | DOM·저장값 | 통과 |
| | **타입 불일치 11종**(`level`·`gold` 숫자 아님, `bag`·`companions`·`party` 배열 아님, `auto`·`fxDensity`·`region`·`stats`·`equipped` 타입 불일치, `{"hello":1}`) → 어떤 항목이 문제인지 메시지 + 세이브 보존 · 오류 뒤 정상 JSON은 다시 복원 성공 | DOM·저장값 | 통과 |
| | **구버전/누락 JSON 정규화**: `region`·`currentFloor`·`auto`·`fxDensity`·`equipped`·`stats`·`log` 없음 → clay-forest/1층/ON/full/기본 장비/0/[] · 동료 `lv:3` → `level 3`·`shards 0`·`role atk`·`baseIntervalMs 2600`·`name 슬라임` · 잘못된 `ghost`·중복 party 제거 · 잘못된 bag 제거 · Lv.7·123 G·HP 100/232·동료 1마리 화면 동기화 | 저장값·DOM | 통과 |
| **T16. 초기화 2단계 모달 (9)** | `[초기화]` → 모달(`role=dialog`·`aria-modal=true`)·경고 문구("되돌릴 수 없다")·체크 없음·`모두 지우기` 비활성·취소 버튼·화면/저장 불변 | DOM·저장값 | 통과 |
| | 체크 없이 2차 버튼을 **강제로 눌러도** 초기화 안 됨(`confirmReset` 의 `checked` 가드) · 모달 유지 | DOM | 통과 |
| | `[취소]` → 모달·배경 닫힘 · 세이브/화면 유지 · **배경(바깥) 클릭·Esc** 로도 닫힘(초기화 안 됨) | DOM | 통과 |
| | 체크 전 버튼 비활성 → 체크하면 활성 → `[모두 지우기]` → 모달 닫힘 · 저장 Lv.1/0 G/exp 0/빈 companions·party·bag/clay-forest 1층/auto true/full/stats 0/HP 100/MP 30 · 화면 Lv.1·0 G·"클레이 숲 - 1층"·동료 0·"자동 사냥 ON"·로그 `모든 기록을 지우고 처음부터 시작한다.`·토스트 `초기화 완료` | DOM·저장값 | 통과 |
| | **`window.confirm` / `alert` 호출 0회**(가짜 함수로 계수) · 콘솔/페이지 에러 0건 | 계수 | 통과 |

**합계: 233 / 233 통과 (회귀 165 + 신규 68) · 콘솔/페이지 에러 0건**

**캡처 (모두 360×780 · DPR 2 = 720×1560 px, `assets/`)**

| 파일 | 크기 | 내용 |
|---|---|---|
| `ch05b-capture-btn-preview.png` | 370,219 B | 네 상태(활성·수동 대기·잠김·쿨타임) 버튼 대비 비교 카드 — 활성/대기는 실제 전투 화면에서 잘라 붙였다 |
| `ch05b-capture-ready.png` | 370,229 B | 활성(`is-ready`): 산호 게 16/100 · 금빛 바탕 `#16120b` · `지금 포획 가능!` · 로그 `산호 게에게 28 데미지! ×3` |
| `ch05b-capture-wait.png` | 370,567 B | 수동 대기(`is-wait`): `자동 사냥 ON`·그물 0개 · 호박색 바탕 `#ffe6a8` · `35% 이하 가능` |
| `ch05b-capture-locked.png` | 362,547 B | 잠김(`is-locked`): 산호 게 100/100 |
| `ch05b-capture-cooling.png` | 382,867 B | 쿨타임(`is-cooling`): 포획 실패 직후 `재시도 2.9초` |
| `ch05b-settings-save-preview.png` | 339,329 B | `[설정]` 탭 — 세이브 백업·복원(JSON): 내보내기·파일로 저장·textarea(JSON)·복사·지우기 |
| `ch05b-settings-import-preview.png` | 357,058 B | `[설정]` 탭 — 불러오기 textarea·`불러오기`·`파일 선택` |
| `ch05b-settings-fx-preview.png` | 357,250 B | `[설정]` 탭 — 이펙트 밀도: 기본 / 간소화 |
| `ch05b-reset-modal-preview.png` | 179,856 B | 초기화 2단계 확인 모달(체크 전 → `모두 지우기` 비활성) |
| `ch05b-log-sheet-preview.png` | 344,985 B | 전체 전투 기록 시트(9줄 · 맨 아래 고정 스크롤) |

---

## 수정 사항 (Ch.05-B 개발 중 잡은 문제)

| 번호 | 수정 전 | 수정 후 | 이유 |
|---|---|---|---|
| 1 | 4장-B 캡처에서 금빛 버튼의 `포획 시도`가 **옅은 보라(`#c2b9d4`)**로 보임 | 원인: `color .2s` 트랜지션이 상태 전환 직후 이전 색에서 출발(그라데이션 배경은 즉시 변경). 상태별 클래스 + `--cap-*` 색 고정, **트랜지션 제거** | 캡처가 트랜지션 중간 프레임을 잡은 것 + 실제로 상태 전환 순간엔 옅게 보이는 시간이 있었다. "눈에 흐려 보임"을 실제로 없앴다 |
| 2 | (1차 클램프) 팝업을 일률적으로 `top ≥ 34` 로만 제한 | 360×780 실측: 이름표가 `28~59px` 라 34는 **이름표 한가운데**. 규칙을 "이름표 위 공간(`>= dh + 34`)이 있으면 위, 없으면 **이름표 바로 아래**"로 바꿈(390×844는 위, 360×780은 아래) | 360×780 캡처에서 `28` 팝업이 `산호 게` 이름표·HP 바를 가리는 것을 보고 고쳤다. 고친 뒤 T14.3 테스트도 이름표 회피 기준으로 갱신 |
| 3 | T14.1b `clientHeight == 54` 실패(52) | 테스트를 "바깥 높이 54 · 내용칸 52 · max/min 54px" 로 수정 | `#battleLog` 테두리 1px×2 때문에 clientHeight는 52 — 게임 높이는 정상 |
| 4 | T14.3a `statusTop >= battleTop + battleH` 1px 차(374 vs 375) | 허용 오차 1.5px | rect 반올림(`Math.round`) 차이. 레이어는 전투 창과 정확히 같은 영역(`layerSame: true`) |
| 5 | T14.4d "0.85초 뒤 팝업 0개" 실패(`late=1`) | 새로 생긴 공격 팝업 노드만 추적(`window.__pop` 보관 → `document.body.contains`) | 그 사이 몬스터 공격의 `-N` hurt 팝업이 따로 떠 있었다. 팝업 수명 검증 대상을 공격 팝업 하나로 좁혔다 |
| 6 | 첫 설정 캡처에서 **토스트(`세이브 JSON 내보내기 완료`)가 `복사`/`지우기` 버튼 위에 겹침** | 토스트가 사라진 뒤 + `opacity .18s` 페이드가 끝나도록 420ms 더 기다리고 캡처 | `freeze()` 가 진행 중인 CSS 트랜지션까지 멈춰 반투명 토스트가 박혀 있었다 |
| 7 | T15.5·T16 의 `localStorage` 문자열 비교가 5초 자동 저장과 겹치면 실패할 수 있음 | `savedAt`·`hp`·`mp` 를 뺀 **핵심 필드**(level·exp·gold·companions·party·bag·region·currentFloor·auto·fxDensity·stats)로 비교 | 자동 저장(5초)이 몬스터 공격·MP 회복으로 바뀐 `S`를 쓸 수 있다 — 세이브 내용이 유지되는지를 보는 게 목적 |
| 8 | (검증 메모) 360×780 에서 팝업이 떠오르며 **이름표 아래쪽을 스쳐 지나간다** | 배치 시점은 이름표 아래(겹침 0) — 떠오르는 마지막 순간에 옅어지며 지나간다 | 이름표(28~59px) 위 공간이 28px뿐이라 26px 치명타 팝업(39px)을 위로 다 띄울 수 없다. 배치 시점 겹침 0이 최선 |

---

## 배운 점 · 메모 (Ch.05-B)

- **"흐려 보인다"는 말 뒤에 트랜지션이 숨어 있었다** — 배경 그라데이션은 즉시 바뀌고 글자색만 0.2초에 걸쳐 바뀌니, 그 사이 프레임이 금빛 위 옅은 글씨로 보였다. 상태를 클래스로 나누고 색을 변수로 고정한 뒤 **트랜지션을 지우자** 문제가 사라졌다. 대비를 숫자(WCAG)로 남겨 두면 이후 색을 바꿔도 기준이 흔들리지 않는다.
- **압축·정리는 '그리는 단계'에서** — 로그 묶음을 `S.log` 데이터가 아니라 `logGroups()`(그리기)에서 하니 저장 형식·백업 JSON·기존 165개 테스트가 한 글자도 바뀌지 않았다.
- **좌표 문제는 먼저 재 보면 규칙이 두 줄로 줄어든다** — 360×780과 390×844의 이름표/스프라이트/버튼/로그 위치를 재 보니 "이름표 위에 다 들어가면 위, 아니면 바로 아래"라는 규칙 하나로 정리됐다.
- **불러오기는 `검증 → 정규화 → 적용` 한 방향으로** — 실패하면 아무것도 바꾸지 않는다. 옛 세이브의 누락 필드는 4장에서 만든 `normalizeCompanion`·`currentFloor`·`auto` 정규화를 그대로 재사용해 호환을 지켰다.
- **`window.confirm` 대신 앱 안 모달** — 디자인이 통일되고, 테스트에서 가짜 함수로 **호출 0회**를 증명할 수 있다. 버튼 `disabled` 하나만 믿지 말고 `confirmReset()` 안에서도 `checked`를 한 번 더 확인하는 **이중 가드**를 두었다.
- **캡처도 검증의 일부** — 토스트가 버튼을 가린 첫 캡처, 팝업이 이름표를 가린 첫 구현을 캡처로 눈으로 보고 고쳤다. `freeze()` 는 CSS 트랜지션까지 멈춘다는 것도 기억해 둘 것.

---

## 모바일 테스트 피드백 (기태 · Ch.05-B)

| 번호 | 날짜 | 느낀 점 | 반영 |
|---|---|---|---|
| 1 | 2026-12-29 | (Ch.05-B 기능 전달 후 실기기 테스트 대기 중) | — |

---

## 다음 할 일 (Ch.05-B 뒤)

- [ ] **동료 HP·피격·쓰러짐** (지금은 기사만 맞고 동료는 무적)
- [ ] 효과음·BGM(타격음, 치명타음, 동료 공격음, 힐음, 레벨업, 포획 성공/실패) + 설정에 음량/켜기
- [ ] 가방에서 **장비 비교**(현재 장비 vs 후보 장비 능력치 차이)
- [ ] 룬워드 조합 규칙(같은 룬 3개 → 새로운 룬워드)
- [ ] 3층 이후 던전·보스, 층별 첫 클리어 보상
- [ ] 자동 포획 사용/끄기 옵션 검토(지금은 `S.auto` 하나로 함께 제어)
- [ ] GitHub Pages 켜기(폰에서 바로 열기) — 12-28 선택 카드 답 대기 중
- [ ] 기태님 실기기(Android) 테스트 피드백 반영 — 특히 `[설정]` 탭이 좁아 스크롤이 필요한 점(백업·복원 섹션을 별도 시트로 뺄지 검토)
