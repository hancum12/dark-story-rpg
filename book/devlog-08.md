# 개발 로그 08-A — 몬스터 약점 · 브레이크 게이지 · 전술 스탠스 (Ch.08-A)

- **날짜**: 2026-12-29
- **챕터**: Ch.08-A
- **오늘의 목표**: 7장-B까지의 기능(전투·치명타 15%/1.6배·스킬 3종·동료 2마리·시너지 3종·포획 4상태 버튼·로그 `×N`·기록 시트·클램프·`lite`·`#saveSheet`·초기화 모달·효과음 7종·`soundMuted` 토글·Safe Area 56px)을 그대로 둔 채, ① **몬스터 약점·속성 상성**(`game/weakness.js` — 속성 4종 · 약점 1.35x/일반 1.0x/비약점 0.85x · 이름표 옆 약점 배지 1개), ② **브레이크 게이지**(`game/breakGauge.js` — 0~maxBreak 누적 · 100% 도달 시 `BREAK!` 4초 · 받는 피해 +30% · 적 반격 주기 지연 · **포획 확률 보정 없음(+0%)**), ③ **자동 사냥 전술 스탠스 3종**(`game/stancePolicy.js` — 균형·보존·공세 + 전투 화면 3분할 세그먼트·한 줄 요약·세이브 `tacticalStance`)을 구현·검증·문서화하고 GitHub `main`에 올린다.
- **사용자 확정 결정(중요)**: **1차 커밋(`Ch.08-A`)에는 브레이크 중 포획 확률 보정(`+15%`)을 넣지 않는다** — 게이지·상성·스탠스 회귀부터 깔끔하게 고정하고, 보정은 추후 별도 옵션으로 추가한다.

---

## 작업 내용 (Ch.08-A)

| 번호 | 작업 | 결과 |
|---|---|---|
| 1 | `game/weakness.js` (신규) — 순수 계산 모듈 `DSWeakness` (`DS.Weakness`) · 속성 4종 `physical` 물리 / `fire` 화염 / `water` 수 / `earth` 대지 · 배율 상수 **1.35 / 1.0 / 0.85** | ✅ |
| 2 | `weakness.js` — 공격 속성: 기사 기본 타격=`physical` · `강타`=`physical` · `화염 베기`=`fire` · `heal`=null · 동료 공격=그 몬스터의 `element` (`companionAttribute`) | ✅ |
| 3 | `weakness.js` — 몬스터 상성표 `MONSTER_AFFINITY`(속성·weakTo·resist 7종) · `multiplier(attr, id)` · `verdict`(`weak`/`resist`/`neutral`) · `isWeak` · `badgeOf(id)`(약점 배지 1개) | ✅ |
| 4 | `game/breakGauge.js` (신규) — 순수 모듈 `DSBreakGauge` (`DS.BreakGauge`) · `MAX_BREAK_NORMAL 100` · `MAX_BREAK_ELITE 160` · `MAX_BREAK_BY_MONSTER { mudgolem:160, seahorse:160 }` · `GAINS { basic:20, companion:14, strike:60, flame:50 }` · `WEAK_GAIN_BONUS 1.5` | ✅ |
| 5 | `breakGauge.js` — `accumulate(gauge, gain, maxBreak)` → `{ gauge, broke }`(클램프 · 이미 가득 차면 `broke:false`) · `damageMultiplier(breakMs)` ×1.3 · `advance(breakMs, dt)` · `delaysCounterattack` · `percent` · **`CAPTURE_BONUS 0`** · `captureBonus()` | ✅ |
| 6 | `game/stancePolicy.js` (신규) — 순수 정책 모듈 `DSStancePolicy` (`DS.StancePolicy`) · `STANCES ['balanced','conserve','aggressive']` · `RULES`(치유 임계 0.45/0.55/0.30 · autoCapture true/false/true · 요약·규칙 문구) · `normalizeStance` · `decideAutoAction(ctx)` · `shouldAutoCapture(stance, ctx)` | ✅ |
| 7 | `game/sound.js` — `SOUND_EVENTS` 7종 → **9종**(`break_hit` 쿨다운 **100ms**, `break_stun` **200ms**) + `synthBreakHit`(음 3+노이즈 1) · `synthBreakStun`(음 5+노이즈 1) · `soundMuted` 가드·마스터 Gain 그대로 | ✅ |
| 8 | `game/index.html` — 타이틀·메타 `Ch.08-A` · 몬스터 이름표에 `#monWeakBadge`(약점 배지) · `#monBreakBar/#monBreakFill`(얇은 브레이크 바) · `#monBreakBadge`(BREAK!) · `.battle-controls` 아래 `#stanceBar`(3분할 `#stanceSeg` + `#stanceSummary`) · 스크립트 순서 `data.js → sound.js → weakness.js → breakGauge.js → stancePolicy.js → game.js` | ✅ |
| 9 | `game/game.js` — 모듈 참조(`Weakness`/`BreakGauge`/`StancePolicy`, 로드 안 되면 안전 기본값) · 헬퍼 `resolveWeakness` · `weakSuffix` · `popupKindFor` · `logClassFor` · `breakDamageMult` | ✅ |
| 10 | `game/game.js` — `basicAttack()` · `useSkill()` · `companionAttack()` 에 약점 배율 `* wk.mult` · 브레이크 배율 `* breakDamageMult(m)` · 약점 로그 `[약점]`/`[비약점]` · 팝업 `.popup.weak/.resist/.crit.weak/.comp.weak` · `break_hit` 소리 · 적중 뒤 `applyBreakOnHit(m, kind, weak)` | ✅ |
| 11 | `game/game.js` — `spawn()` 이 몬스터마다 `gauge:0 · maxBreak:BreakGauge.maxBreakFor(def) · breakMs:0` 초기화 · `triggerBreak(m)`(게이지 가득·4초·`RT.acc.mon=0`·`break_stun`·`battleShake`·`[브레이크] … BREAK! 4초간 받는 피해 +30%` 로그·`BREAK!` 팝업) · `endBreak(m)`(게이지 0·해제 로그) | ✅ |
| 12 | `game/game.js` — `tick()` 브레이크 타이머 진행(`BreakGauge.advance`)·종료 시 `endBreak` · **브레이크 중 적 반격 주기 지연**(`RT.acc.mon` 을 올리지 않음) | ✅ |
| 13 | `game/game.js` — `autoAttack()` 을 `StancePolicy.decideAutoAction` 으로 분기(균형=기존 4장-B 우선순위 그대로) · `autoCaptureReady()` → `StancePolicy.shouldAutoCapture`(보존 항상 false) · `updateCaptureBtn()` 의 `autoWaitNoNet` 에 `!stanceAutoCapture()` 추가 | ✅ |
| 14 | `game/game.js` — `renderWeakBadge()`(배지 문구·data-attr·title) · `renderBreak()`(바 `data-gauge/max/broken/break-ms`·fill %·BREAK! 배지·`.is-broken`) · `renderBars()` 끝에서 호출 | ✅ |
| 15 | `game/game.js` — `renderStance()`(세그먼트 `is-on`/`aria-pressed` · 요약 · `#app[data-stance]`) · `setStance(id)`(저장·토스트·사냥 탭 규칙 갱신) · `bindEvents()` `#stanceSeg` 클릭 · `panelHunt()` 규칙 안내를 `StancePolicy.noteOf()` 로 스탠스별 표시 | ✅ |
| 16 | `game/game.js` — 세이브: `defaultState().tacticalStance = 'balanced'` · `SAVE_KNOWN_KEYS` 추가 · `validateSaveData()` 문자열 검사(`전술 스탠스(tacticalStance) 항목의 타입이 올바르지 않습니다`) · `normalizeSaveData()` 정규화 · `saveCorrections()` 누락 목록 제외(구버전 미리보기 노이즈 0) + 모르는 값 보정 문장 · `applyState()`/`init()` 에서 `renderStance()` | ✅ |
| 17 | `game/game.js` — `DS.Weakness` · `DS.BreakGauge` · `DS.StancePolicy` · `DS.STANCE_IDS` · `DS.STANCE_RULES` 공개 | ✅ |
| 18 | `game/style.css` — `.weak-badge[data-attr]` · `.breakbar(.broken)`+`breakPulse` · `.break-badge`+`breakBadge` · `.stance-bar/.stance-seg/.stance-btn(.is-on · data-stance 색)/.stance-summary` · `.popup.weak/.resist/.break` + `::after`('약점'/'비약점') · `li.weak/.resist/.break` · 몬스터 태그 146px · `#panel` 21dvh · `@media (max-height:820px)` 스프라이트 25vw | ✅ |
| 19 | Playwright 검증 — Ch.07-B 회귀 **360** 이식(의도적 변경 15곳 + 픽스처 1) + Ch.08-A 신규 **43**(T33~T38) = **403 / 403 통과**, 콘솔·페이지 에러 0건 | ✅ |
| 20 | 캡처 2장 (360×780 DPR 2 = 720×1560) → `assets/ch08a-weakness-break-battle.png` · `ch08a-stance-segments.png` | ✅ |
| 21 | `book/chapter-08.md`(8.A 절) · `book/devlog-08.md`(이 문서) · `README.md` 갱신(이 문서 커밋) | ✅ |
| 22 | 커밋·푸시 — 본 구현 `5ee1d13` · 문서 커밋(이 커밋, `origin/main` HEAD) | ✅ |

---

## 속성·약점 매핑 표 (weakness.js)

### 속성 4종 · 배율

| 속성 | 정식 이름 | 배지 | 강한 상대(약점 1.35x) | 약한 상대(비약점 0.85x) |
|---|---|---|---|---|
| `physical` | 물리 | 물리 | 몬스터 표에 명시된 경우만 | 몬스터 표에 명시된 경우만 |
| `fire` | 화염 | 불 | 대지 `earth` | 수 `water` |
| `water` | 수 | 물 | 화염 `fire` | 대지 `earth` |
| `earth` | 대지 | 흙 | 수 `water` | 화염 `fire` |

- 3속성 사이클: **화염 → 대지 → 수 → 화염** · `physical` 은 사이클 밖 기본 속성.
- **기사 공격 속성**: 기본 타격 `physical` · 강타 `physical` · 화염 베기 `fire` · 치유의 숨결 (없음).
- **동료 공격 속성** = 그 몬스터의 `element`.

### 몬스터 상성표

| 몬스터 | element | weakTo (1.35x) | resist (0.85x) | 배지 |
|---|---|---|---|---|
| 슬라임 `slime` | `water` | **`earth`** | `fire` | `약점 흙` |
| 독버섯 `mushroom` | `earth` | **`fire`** | `water` | `약점 불` |
| 숲 늑대 `wolf` | `physical` | **`fire`** | `physical` | `약점 불` |
| 머드 골렘 ★ `mudgolem` | `earth` | **`fire`** | — | `약점 불` |
| 산호 게 `crab` | `water` | **`earth`** | `fire` | `약점 흙` |
| 운디네 정령 `undine` | `water` | **`earth`** | `fire` | `약점 흙` |
| 심연 해마 ★ `seahorse` | `water` | **`earth`** | `fire` | `약점 흙` |

- 전수 28쌍: **약점 7쌍 · 비약점 6쌍 · 일반 15쌍** (T33.2).
- 기존 테스트가 쓰는 조합(물리 기본 타격 vs 전 몬스터, 슬라임 동료(수) vs 슬라임(수)=중립, 독버섯 동료(대지) vs 골렘(대지)=중립, 늑대 동료(물리) vs 골렘=중립)을 피해 짜서, 기존 360항목 중 **실제 데미지가 바뀌는 곳은 화염 vs 머드 골렘(약점)** 뿐이다.

---

## 일반/보스 `maxBreak` · 브레이크 수치 표 (breakGauge.js)

| 구분 | 값 | 비고 |
|---|---|---|
| `maxBreak` 일반 몹 | **100** | 슬라임·독버섯·숲 늑대·산호 게·운디네 정령 |
| `maxBreak` ★ 네임드 | **160** | `mudgolem` · `seahorse` (`MAX_BREAK_BY_MONSTER`, `elite:true` 기본값도 160) |
| 누적 — 기본 타격 `basic` | **20** | 약점 ×1.5 → 30 |
| 누적 — 동료 공격 `companion` | **14** | 약점 ×1.5 → 21 |
| 누적 — 강타 `strike` | **60** | 약점 ×1.5 → 90 |
| 누적 — 화염 베기 `flame` | **50** | 약점 ×1.5 → 75 |
| 필요 타격 수(강타만) | 일반 **2회** / ★ **3회** | 60×2=120≥100 · 60×3=180≥160 |
| 필요 타격 수(기본만) | 일반 **5회** / ★ **8회** | 20×5=100 · 20×8=160 |
| 브레이크 지속 | **4000ms (4초)** | `BREAK_MS` |
| 브레이크 중 받는 피해 | **×1.3 (+30%)** | `BREAK_DAMAGE_AMP` |
| 브레이크 중 적 반격 | **주기 지연(타이머 정지)** | `triggerBreak` 에서 `RT.acc.mon=0`, `tick` 에서 더하지 않음 |
| 브레이크 종료 | 게이지 **0** 으로 초기화·해제 | `endBreak()` · 로그 `이름 브레이크 해제 — 게이지 초기화` |
| 브레이크 중 포획 확률 보정 | **0 (+0%)** | `CAPTURE_BONUS = 0` — `tryCapture()` 공식 `clamp(def.capture + (0.35 - ratio)*0.9, 0.1, 0.95)` 그대로 |
| 처치 일격 | 게이지가 넘겨도 **브레이크 없음** | `applyBreakOnHit` 의 `RT.monster !== m` 가드 |

**소리 훅 (sound.js · 총 9종)**

| 이벤트 | 시점 | 합성 | 쿨다운 |
|---|---|---|---|
| `break_hit` | 약점 적중 타격 · 브레이크 중 아무 타격 | square 880→660Hz 80ms + triangle 1320Hz 60ms + sawtooth 220→110Hz 120ms + highpass 1400Hz 노이즈 60ms | **100ms** |
| `break_stun` | 브레이크 발동(`triggerBreak`) | sawtooth 660→520Hz + 520→390Hz + sine 1568Hz + triangle 2093Hz + sine 110→55Hz + bandpass 2400→500Hz 노이즈 | **200ms** |

---

## 스탠스 3종 규칙 표 (stancePolicy.js)

| 스탠스 | 치유의 숨결 임계치 | 스킬 우선순위 | 일반 몹 화염 베기 | 자동 포획(HP≤35%·그물 보유) | 요약 문구 |
|---|---|---|---|---|---|
| **균형** `balanced` (기본 · 4장-B 그대로) | HP **≤ 45%** | 치유 → **화염 베기** → 강타 → 기본 | 쓴다 | **한다** | `HP 45% 이하 치유 · 화염→강타 · 35% 그물 자동 포획` |
| **보존** `conserve` | HP **≤ 55%** (선제) | 치유 → **강타 위주**(★네임드만 화염 허용) → 기본 | **아낀다(안 씀)** | **항상 보류** — 수동 클릭 대기(골드·그물 소모 0) | `HP 55% 이하 선제 치유 · 강타 위주 · 자동 포획 보류` |
| **공세** `aggressive` | HP **≤ 30%** (지연) | 치유 → **약점 화염이면 화염 먼저**, 아니면 **강타 먼저** → 기본 | 쓴다 | **한다** | `HP 30% 이하 치유 · 화염·강타 총력 · 35% 그물 자동 포획` |

- 세이브: `tacticalStance`(문자열, 기본 `'balanced'`) — 최상위 **19키**. 모르는 값은 `'balanced'` 로 정규화, 구버전 세이브 미리보기 `보정 없음` 유지.
- `updateCaptureBtn()`: 보존에서는 그물이 있어도 `.auto-wait .is-wait`(활성 · `35% 이하 가능`)로 **수동 클릭 대기**.

---

## 커밋 (Ch.08-A)

| 순서 | 커밋 메시지 | 링크 | 내용 |
|---|---|---|---|
| 1 (본 구현) | `[Ch.08-A] 몬스터 약점·브레이크 게이지·전술 스탠스 — weakness/breakGauge/stancePolicy 순수 모듈·BREAK 4초·3분할 스탠스 UI 구현` | [`5ee1d13`](https://github.com/hancum12/dark-story-rpg/commit/5ee1d13cd7f3dd8634011900ca773633d88addd2) | `game/weakness.js` · `game/breakGauge.js` · `game/stancePolicy.js`(신규) · `game/game.js` · `game/index.html` · `game/sound.js` · `game/style.css` + 캡처 2장 — 9파일 +896/−54 |
| 2 (문서) | `[Ch.08-A] 8장-A 원고·개발 로그·README 정리` | 이 커밋 (`origin/main` HEAD) | `book/chapter-08.md` · `book/devlog-08.md` · `README.md` 갱신 |

---

## 테스트 검증 결과 (Ch.08-A)

**환경**: 자체 호스팅 `python3 -m http.server` + Chromium(Playwright, headless), 모바일 에뮬레이션(터치)
**뷰포트**: 390×844 DPR 3 (Ch.01~06 회귀), 360×780 DPR 2 (Ch.07~08 본 검증·캡처)
**테스트 스크립트**: `/workspace/tmp/ch08a_test.py` (Ch.07-B 스위트 360항목 이식 + T33~T38 신규 43항목) · **캡처 스크립트**: `/workspace/tmp/ch08a_capture.py` (저장소에는 넣지 않음 — 문서에 결과만 기록)

### A. Ch.01~07B 회귀 360항목 — 의도적 기대값 변경 목록 (15곳) + 픽스처 1

기존 `ch07b_test.py`의 360항목을 그대로 이식했습니다. 아래 **15곳만** 기대값을 새 버전·스키마·소리 이벤트·약점 배율에 맞췄고, 항목 수(360)와 검증 의도는 그대로입니다. 또 현재 스키마 대표 세이브 픽스처 `rich` 에 새 필드 `"tacticalStance": "balanced"` 를 더했습니다(16번 — 단언문은 그대로).

| # | 항목 | 7장-B 기대값 | 8장-A 기대값 | 이유 |
|---|---|---|---|---|
| 1 | T1.1 타이틀 | `Ch.07-B` | `Ch.08-A` | 버전 표기 |
| 2 | T12.3c 자동 화염 베기(머드 골렘=약점) | `66 데미지` · popup `.normal "66"` | `90 데미지 [약점]` · popup `.weak "90"` | 골렘 약점 1.35x — 21×3.2×1.35×1.01−1.5 = 90 |
| 3 | T12.3g 치명 화염 베기(약점) | `98 데미지` · `98!` · `47/145` | `133 데미지 [약점]`(li.crit weak) · `133!` · `12/145` | 같은 1.35x(치명 1.6배) |
| 4 | T26.1 세이브 스키마 | 최상위 키 18개 | 최상위 키 **19개**(`tacticalStance`) | Ch.08-A 스탠스 필드 추가 |
| 5 | T27.1 소리 이벤트 목록·쿨다운 표 | 7종 · cooldowns 7개 | **9종**(`break_hit` 100 · `break_stun` 200) | Ch.08-A SFX 훅 2종 |
| 6 | T27.2 미지원 환경 | `[False]*7` · skippedNoCtx 8 · calls 9 | `[False]*9` · 10 · 11 | 이벤트 9종 |
| 7 | T27.4 GainNode 음소거 | 7종 · played 7 · lastEvent `skill` · calls 14/7 | 9종 · played 9 · lastEvent `break_stun` · calls 18/9 | 이벤트 9종(마지막이 `break_stun`) |
| 8 | T27.5 쿨다운 경계 | 7종 · skippedCooldown 7 · played 22 · per 7종 | 9종 · 9 · 28 · per 9종(`break_hit` 3 · `break_stun` 3) | 이벤트 9종 |
| 9 | T29.2 구버전 저장 → 수동 저장 키 수 | 18키 | **19키** | 스키마 |
| 10 | T29.3 토글 저장 키 수 | 18키 | **19키** | 스키마 |
| 11 | T29.4 음소거 중 차단 | 7종 · `[False]*7` · skippedMuted 7 | **9종** · `[False]*9` · 9 | 이벤트 9종 |
| 12 | T30.1 내보내기 키 수 | 18키 | **19키** | 스키마 |
| 13 | T30.5 구버전 복원 키 수 | 18키 | **19키** | 스키마 |
| 14 | T32.2 음소거 자동 전투 첫 화염 베기 | 81 데미지 · 145→64 | **110 데미지**(약점 1.35x · 파티 보너스) · 145→**35** | 골렘 약점 ×1.35 |
| 15 | T32.3 음소거 중 탭 공격 | 64→40 | 35→**11** | 위 데미지 변화의 연쇄 |
| 16 | (픽스처) T15·T18 `rich` 세이브 | `tacticalStance` 없음 | `"tacticalStance": "balanced"` 포함 | 현재 스키마 대표 픽스처 — 내보내기 JSON == localStorage 비교. 단언문·의도 변경 없음 |

나머지 회귀 항목(T1~T32 중 위 15곳과 `rich` 픽스처를 쓰는 T15·T18 항목을 뺀 전부)은 **모두 그대로 통과**했습니다. 특히 `T10 [Ch.01·02 회귀]` · `T11 포획 4상태/성장` · `T12.1/12.2 자동 포획 가드레일` · `T13 버튼 대비` · `T14 로그·클램프·lite` · `T20 미리보기(구버전 보정 5항목 유지 · 보정 없음)` · `T24·T25 시너지·속도형 치명타` · `T31 소리 이벤트 매핑` 은 손대지 않고 통과했습니다(예: T24.9 공쌍 실전 슬라임 4·독버섯 6 데미지 그대로 — 슬라임=수·독버섯=대지 vs 골렘=중립이 되도록 상성표를 짰다).

### B. Ch.08-A 신규 43항목 (T33~T38)

| 묶음 | 검증 항목 (수) | 방법 | 결과 |
|---|---|---|---|
| **T33. 순수 모듈 단위 (9)** | Weakness 공개·속성 4종(물리·화염·수·대지)·상수 1.35/1.0/0.85·기본 타격/스킬/동료 속성 | 단위 | 통과 |
| | 28쌍 배율 전수 — 약점 7 · 비약점 6 · 일반 15 · 판정 weak/resist/neutral · 모르는 속성·몬스터 1.0/null | 단위 | 통과 |
| | 약점 배지 7종(슬라임 약점 흙 / 독버섯·늑대·골렘 약점 불 / 게·운디네·해마 약점 흙) · fullLabel 에 1.35 · 모르는 몬스터 null | 단위 | 통과 |
| | BreakGauge 상수(일반 100·★160·4000ms·1.3·1.5·보정 0) · `maxBreakFor` 8케이스 · `gainFor` 10케이스(약점 30/21/90/75) | 단위 | 통과 |
| | `accumulate` 11케이스(클램프·broke·이미 가득) · 필요 타격 수 [2,3,5,8] · `damageMultiplier` · `advance` · `delaysCounterattack` · `percent` · `captureBonus()===0` | 단위 | 통과 |
| | StancePolicy 구조(3종·라벨·치유 임계·자동 포획 허용·요약/규칙 문구·정규화·isValidStance) | 단위 | 통과 |
| | `decideAutoAction` 규칙 행렬 — 균형 7 · 보존 8 · 공세 9 케이스 | 단위 | 통과 |
| | `shouldAutoCapture` 행렬 — 균형 8케이스 · 보존 2(항상 false) · 공세 2 · 모르는 스탠스 2 | 단위 | 통과 |
| | 콘솔/페이지 에러 0건 | — | 통과 |
| **T34. 실브라우저 약점 배지·약점/비약점 타격 (8)** | 머드 골렘 무대 — 배지 `약점 불`(data-attr=fire · title 화염·1.35) · 이름→배지→HP 순서 한 줄(같은 중심선) · 태그 146px · 바 4px `data-max 160` · BREAK! 숨김 · 스크롤 0 | DOM·rect | 통과 |
| | 기본 타격(물리 1.0x) — 20 데미지(꼬리표 없음 · `.popup.normal`) · 게이지 20/160 · fill 12.5% · hit 1 · break_hit 0 | 실플레이 | 통과 |
| | 화염 베기(약점 1.35x) — 90 데미지 `[약점]`(li.weak) · `.popup.weak` 금빛 17px · `::after` 약점 · 게이지 95 · skill 1 · break_hit 1 · 125→35 | 실플레이 | 통과 |
| | 처치 일격(강타 45 ≥ 35) — `쓰러짐` · `[브레이크]`·BREAK! 0 · 게이지 바 0/160 · break_stun 0 | 실플레이 | 통과 |
| | 게이지 100% 넘기는 처치 일격(슬라임 · 기본 10×5) — 4대 5/45·80/100 → 5대 처치, 브레이크 없음 | 실플레이 | 통과 |
| | 슬라임 무대 — 배지 `약점 흙` · `data-max 100`(일반 < ★ 160) | DOM | 통과 |
| | 동료 독버섯(대지) 약점 타격 — `[동료] 독버섯(Lv.1)이 8 데미지! [약점]`(comp weak) · `.popup.comp.weak` 8 · 기사 24+동료 8=45→13 · 게이지 41 · break_hit ≥1 | 실플레이 | 통과 |
| | 화염 베기 vs 슬라임(비약점 0.85x) — 66 데미지 `[비약점]`(li.resist) · `.popup.resist` 비약점 · break_hit 추가 없음 | 실플레이 | 통과 |
| **T35. 브레이크 실전 · 해제 · 포획 보정 0 (8)** | 무대·직전 — 산호 게 100/100(약점 흙·maxBreak 100) · 강타 21→79(게이지 60) · 기본 9→70(80) | 실플레이 | 통과 |
| | 100% → `BREAK!` — 로그 `[브레이크] 산호 게 BREAK! 4초간 받는 피해 +30%`(li.break rgb 255,157,226) · `.popup.break` · 바 `.broken` 100% · BREAK! 배지 · `.is-broken` · break_stun 1 · 61/100 불변 | 실플레이 | 통과 |
| | 브레이크 중 기본 타격 — 9→12(+30%) · break_hit ≥1 · 1.9초 경과에도 broken 1 · 남은 시간 1200~2900ms · 기사 HP 100/100(반격 0) | 실플레이 | 통과 |
| | 브레이크 중 25/100 → 포획 버튼 `is-ready` `지금 포획 가능!` · 게이지 100 · 기사 HP 100/100 | 실플레이 | 통과 |
| | 해제(약 4초) — `산호 게 브레이크 해제 — 게이지 초기화`(li.warn) · broken 0 · gauge 0 · fill 0% · 배지 숨김 · 기사 HP 100/100 | 실플레이 | 통과 |
| | 해제 뒤 반격 재개 — 1.9초 주기 풀려 기사 HP 100→89/100 · 에러 0 | 실플레이 | 통과 |
| | **포획률 보정 0 — 성공 경계**: 브레이크 중 25/100(확률 0.44 기존 공식) · rand 0.439 → 성공 · 동료 1(산호 게) · 250 G · capture_ok 1 · 바 초기화 | 실플레이 | 통과 |
| | **포획률 보정 0 — 실패 경계**: rand 0.441 → 실패(+15% 보정이면 0.59 가 되어 성공했을 값) · 동료 0 · 310−60+30=280 G · capture_fail 1 · 생존 25/100 | 실플레이 | 통과 |
| **T36. 전술 스탠스 UI · 세이브 (8)** | 기본 — `.battle-controls` 바로 아래·`#battleLog` 바로 위 3분할(균형·보존·공세) · 균형 is-on/pressed=true · 같은 줄 균등 폭 · 요약 한 줄(≤14px·넘침 0) · data-stance=balanced · 사냥 규칙 `자동 사냥 규칙 · 균형` · 스크롤 0 | DOM·rect | 통과 |
| | 보존 클릭 — is-on 이동 · 요약 `HP 55% 이하 선제 치유 · 강타 위주 · 자동 포획 보류` · 저장 `conserve` · 토스트 `전술 스탠스: 보존` · 사냥 규칙 55%·보류 갱신 · 높이 불변(41px) · 스크롤 0 | 실브라우저 | 통과 |
| | 공세 클릭 — 요약 `HP 30% 이하 치유 · 화염·강타 총력 · 35% 그물 자동 포획` · 저장 `aggressive` · 토스트 · 규칙 30% 갱신 | 실브라우저 | 통과 |
| | 새로고침 유지 — 공세 is-on · 요약·규칙 그대로 · 저장 aggressive | reload | 통과 |
| | `#saveSheet` 왕복 — JSON `tacticalStance:"aggressive"`(19키) → `보정 없음`·보정 0줄 → 복원 뒤 aggressive 유지 | 시트 | 통과 |
| | Ch.07-B 구버전 JSON(`tacticalStance` 없음) — `보정 없음`·보정 0줄·본문에 `tacticalStance`/`누락` 없음 → 복원 시 `balanced` 자동 보정(19키) · 균형 is-on · Lv.4·222 G 유지 | 시트 | 통과 |
| | 타입 오류(숫자 5) — `.err` `전술 스탠스(tacticalStance) 항목의 타입이 올바르지 않습니다` · 미리보기 숨김 · 복원 비활성 · 기존 세이브 그대로 | 검증 | 통과 |
| | 모르는 값 `turbo` — 미리보기 보정 목록 `전술 스탠스 보정 (turbo → balanced)` → 적용 시 balanced · 에러 0 | 검증 | 통과 |
| **T37. 스탠스별 자동 사냥 동작 (8)** | 보존 · HP 80/188(42.6% — 균형 치유 조건 45% 밖): 1.3초 치유 선제 `+66` → 2.6초 강타 45 → 3.9초 기본 20(강타 쿨타임에도 화염 대신 기본) · 화염 0건 · 130/188 · 35/100 | 실플레이 | 통과 |
| | 보존 · 자동 ON · 그물 1개 · 슬라임 15/45(33%): 자동 포획 보류 — 그물·골드 310·동료 0·`[포획]` 0 · 버튼 `.auto-wait .is-wait` 활성 · `35% 이하 가능` | 실플레이 | 통과 |
| | 1.2초 더(5/45 · 11%)도 보류 — 변동 0 · 대기 유지 | 실플레이 | 통과 |
| | 직접 클릭 → 그물 1개 소모 · 골드 310 유지 · 동료 1(슬라임) · capture_ok 1 · 에러 0 | 실플레이 | 통과 |
| | 공세 · HP 70/188(37.2% · 적 1격 뒤 60/188=31.9%): 치유 안 함 · 약점 화염 골렘 → 화염 90 `[약점]` → 강타 45 · 게이지 75→135 · 145→10/145 | 실플레이 | 통과 |
| | 공세 · HP 50/188(26.6% ≤ 30%): 1.3초 치유 +66 → 116/188 | 실플레이 | 통과 |
| | 공세 · 약점 화염이 아닌 산호 게: 강타 먼저(45) → 화염 비약점 56 `[비약점]` → 처치 · 게이지 60 · 에러 0 | 실플레이 | 통과 |
| | 공세 · 그물 1개 자동 ON: HP 35% 이하 자동 포획 유지 — 슬라임 영입 · 그물 소모 · 골드 310 · (제스처 전이라 `played 0`·`hasContext false`) | 실플레이 | 통과 |
| **T38. `soundMuted:true` 가드 (2)** | 강타+기본2 브레이크 진입: played 0 · skippedMuted ≥4(skill·hit·hit·break_stun) · perEvent 전부 0 · gain 0 · ctxState running · lastSkipEvent `break_stun` · UI 정상(BREAK! 팝업·배지·바 broken) | 실브라우저 | 통과 |
| | 브레이크 중 타격(break_hit 경로): played 0 유지 · skippedMuted 증가 · break_hit 0 · 61→49(12) · 에러 0 | 실브라우저 | 통과 |

**합계: 403 / 403 통과 (회귀 360 + 신규 43) · 콘솔/페이지 에러 0건**

**캡처 (모두 360×780 · DPR 2 = 720×1560 px, `assets/`)** — 파일 크기는 아래 표 참고

| 파일 | 크기 | 내용 |
|---|---|---|
| `ch08a-weakness-break-battle.png` | 434,543 B | `운디네 해안 - 2층` — 운디네 정령 `약점 흙` 배지 · HP 39/125 · 브레이크 바 100%(`.broken` 분홍) · 이름표 위 `BREAK!` 배지 · 붉은 `BREAK!` 팝업 · 로그 `강타! 운디네 정령에게 46 데미지!` / `운디네 정령에게 20 데미지! ×2` / `[브레이크] 운디네 정령 BREAK! 4초간 받는 피해 +30%` · 포획 버튼 `지금 포획 가능!` · 균형 스탠스 |
| `ch08a-stance-segments.png` | 381,279 B | `운디네 해안 - 2층` — 3분할 세그먼트 **`보존` 활성**(하늘색) · 요약 `HP 55% 이하 선제 치유 · 강타 위주 · 자동 포획 보류` · 사냥 탭 규칙 `자동 사냥 규칙 · 보존 …` · 산호 게 `약점 흙` 배지 · 브레이크 바 0% |

시각적 특이사항: ① 1번 캡처에서 `BREAK!` 팝업이 스프라이트 머리 위에 살짝 걸치며 약 1초 뒤 사라진다(브레이크 4초 중 0.23초 시점을 잡음). ② 2번 캡처의 기사 HP 가 142/188 인 것은 스탠스 클릭 뒤 토스트가 사라지길 기다리는 2.2초 동안 산호 게가 1대 때렸기 때문(의도된 대기). ③ 두 캡처 모두 360×780 문서 스크롤 0·가로 넘침 0.

---

## 수정 사항 (Ch.08-A 개발 중 잡은 문제)

| 번호 | 수정 전 | 수정 후 | 이유 |
|---|---|---|---|
| 1 | `.popup.weak` 규칙이 `.popup.crit` 뒤에 있어 **치명+약점** 팝업이 17px·금빛 약점 색으로 덮였다(T12.3g 실패) | `.popup.crit.weak` · `.popup.comp.crit.weak` 규칙을 추가해 **26px·18px 치명타 모션 유지** | 약점 꼬리표만 붙이고 치명타의 크기·모션·색은 그대로여야 한다 |
| 2 | `#battleLog li.weak`(뒤에 정의)가 **치명타+약점 로그 색**(#ffb43a)을 덮어 rgb(255,217,138) 로 바뀜(T12.3g 실패) | `#battleLog li.crit.weak { color: #ffb43a }` 명시 | 치명타 로그 금색 유지 |
| 3 | 스탠스 줄 41px 추가로 360×780 fighters 가 153px→이름표 38px+스프라이트 108px(153px+)와 겹칠 뻔 | `#panel` 24dvh→21dvh · 820px 이하 스프라이트 30vw→25vw · controls 아래 여백 4→2px | 세로 예산: 282→306px 확보, 스프라이트 108→90px, 문서 스크롤 0 |
| 4 | 약점 배지·이름·HP 세 요소를 기존 116px 태그에 넣으면 넘침 | 몬스터 태그만 **146px** 로 넓히고 `.who` 말줄임 | 360px 에서도 이름·배지·HP 한 줄 유지 |
| 5 | (테스트) 브레이크 무대를 "강타×2" 로 짜 2번째 강타가 4초 쿨타임에 막혔다 | "강타 1 + 기본 타격 2"(게이지 60+20+20=100) 로 무대 재구성 | **스킬 쿨타임**을 잊은 테스트 설계 실수 — `강타` cd 4000ms |
| 6 | (테스트) 공세 HP 60/188 테스트에서 2.4초 적의 1격(-11) 뒤 HP 49/188(26%) ≤ 30% 가 되어 치유가 발동 | 시작 HP 를 70/188 로 올려 1격 뒤에도 60/188(31.9%) > 30% 유지 | 스탠스 차이(30% vs 45%)를 분리하려면 적 1격 뒤에도 임계치 밖이어야 했다 |
| 7 | (테스트) 보존 테스트를 머드 골렘(★)으로 짜서 **보존이 화염 베기를 사용**(★네임드 허용) | 일반 몹 산호 게(2층)로 교체 | 보존의 "일반 몹 화염 아낌"을 검증하려면 일반 몹이어야 한다 |
| 8 | (테스트) 브레이크 중 포획 확률 경계를 0.359(34/100)로 계산 → 실제 25/100(3대 타격 뒤) · 0.44 | 무대 HP 에 맞춰 경계값 0.439 / 0.441 로 수정 | 브레이크 중 기본 타격 3대(12×3)로 61→25 |
| 9 | (테스트) 자동 포획 시 `capture_ok` 이벤트 0 — 공세 테스트 | 제스처 전 자동 사냥은 컨텍스트가 없어 `skippedNoCtx`(played 0) 로 건너뛴다 → 기대에서 제외하고 `hasContext false` 로 확인 | Ch.07-B 설계(첫 제스처 전엔 소리 없음) 그대로 |
| 10 | (테스트) 음소거 브레이크 테스트도 "강타×2" 로 짜 2번째 강타가 쿨타임에 막혔다 | 강타+기본2 · 브레이크 중 타격은 클릭 간격 280ms 가드를 피해 160ms 대기 추가 | 5번과 같은 원인 + 연타 제한(0.28초) |
| 11 | 캡처 1차 후 CSS(치명 weak 색) 수정 | 최종 CSS 로 **두 장 다시 촬영** | 캡처가 최종 코드와 일치하도록 |

---

## 배운 점 · 메모 (Ch.08-A)

- **배율은 "곱하는 자리"를 정하는 게 일이다** — 속성·브레이크·치유 같은 새 규칙을 넣을 때 어디에 곱할지 세 곳(기본 타격·스킬·동료)만 고치면 나머지(팝업·로그·치명타)는 그대로 따라온다. 반대로 `damageMonster()` 처럼 여러 곳이 공유하는 함수는 건드리지 않는 게 안전했다.
- **상성표 설계가 곧 회귀 안전성이다** — 약점·저항을 몬스터별 표로 두면, 기존 테스트가 쓰는 조합을 피해서 짤 수 있다. 이번엔 "기본 타격=물리 항상 1.0 · 동료 슬라임(수) vs 슬라임 1.0 · 독버섯(대지) vs 골렘 1.0" 을 지켜 실제 기대값 변경을 **화염 vs 머드 골렘 한 조합**으로 좁혔다.
- **처치 일격 가드는 "누적 시점" 하나로** — 데미지를 먼저 적용하고(`damageMonster` → 처치 시 `RT.monster=null`) **그 다음에** 누적하면, 처치 일격은 `RT.monster !== m` 한 줄로 자동으로 걸러진다. "게이지 100% 를 넘기는 일격이 처치 일격이면?" 을 따로 분기할 필요가 없다(T34.5).
- **보정 없음도 테스트해야 한다** — "브레이크 중 포획률 +0%" 는 상수 하나로는 증명이 안 된다. 같은 무대에서 경계값 두 개(0.439 / 0.441)로 실패·성공을 갈라 보여야, 나중에 누가 실수로 보너스를 넣으면 테스트가 먼저 깨진다.
- **스킬 쿨타임·연타 제한은 테스트 시나리오의 숨은 제약** — 새 테스트 3개가 "강타 두 번 연속"·"300ms 이내 두 번 클릭" 으로 실패했다. 게임 규칙(강타 cd 4s · 기본 공격 lastTap 280ms)을 시나리오에 먼저 반영해야 한다.
- **360×780은 더 이상 "남는 땅"이 없다** — 새 UI 줄을 넣을 때마다 패널 높이·스프라이트 크기를 함께 조정해야 문서 스크롤 0이 유지된다. 이번엔 패널 24→21dvh · 820px 이하 스프라이트 30→25vw 로 정리했다.

---

## 모바일 테스트 피드백 (기태 · Ch.08-A)

| 번호 | 날짜 | 느낀 점 | 반영 |
|---|---|---|---|
| 1 | 2026-12-29 | (Ch.08-A 기능 전달 후 실기기 테스트 대기 중 — 약점 배지 가독성 · 브레이크 4초 체감 · `break_hit`/`break_stun` 소리 크기 · 스탠스 세그먼트 탭감) | — |

---

## 다음 할 일 (Ch.08-A 뒤)

- [ ] **8장-B 후보 — 브레이크 중 포획 확률 보정(+15%)** 을 별도 옵션/스탠스로 (1차 `Ch.08-A` 에서는 `CAPTURE_BONUS = 0` 유지 — 사용자 확정)
- [ ] 실기기 피드백 반영 — 약점 배지 글자 크기(8px) · 브레이크 4초의 체감 길이 · `break_hit`(100ms)/`break_stun`(200ms) 소리 크기·음색
- [ ] 브레이크 게이지 밸런스 조정 — 현재 일반 3~4대(강타 기준 2회) · ★ 5~6대 수준. 실기기에서 너무 잦거나 드문지 확인
- [ ] 약점 표시 확장 — `[사냥]` 탭 몬스터 태그에 약점 속성 표시, 기록 시트에서 약점/브레이크 줄 강조
- [ ] 새 스킬 후보 — 대지 속성 공격(기사의 약점 커버리지: 슬라임·운디네 계열), 브레이크 게이지 추가 누적 스킬
- [ ] 동료 HP·피격·쓰러짐 (지금은 기사만 맞고 동료는 무적)
- [ ] 가방에서 장비 비교(현재 장비 vs 후보 장비 능력치 차이)
- [ ] 룬워드 조합 규칙(같은 룬 3개 → 새로운 룬워드)
- [ ] 3층 이후 던전·보스, 층별 첫 클리어 보상
- [ ] BGM — 층별 배경 음악 루프와 `[설정]` 볼륨/음소거
- [ ] GitHub Pages 켜기(폰에서 바로 열기) — 12-28 선택 카드 답 대기 중

---

# 개발 로그 08-UI — 1차 UI 스킨·레이아웃 리팩토링 (Ch.08-UI)

- **날짜**: 2026-12-29
- **챕터**: Ch.08-UI (8장-A 완료 직후, 기능 변경 0 · 시각·레이아웃 스킨만)
- **오늘의 목표**: 기존 **403/403 테스트·모든 DOM ID/셀렉터·세이브 스키마(최상위 19키)·`Ch.08-A` 약점/브레이크/스탠스·`Ch.07-B` Web Audio·`Ch.07-A` 시너지 로직을 100% 보존**한 채, "HTML 카드 나열" 느낌을 걷어내는 **1차 UI 스킨·레이아웃 리팩토링**을 한다 — ① 전투 무대 풀블리드화(지역 배너·VS 배경 통합 · 발밑 바닥선/그림자) ② HUD 슬림화(얇은 트랙 · 명도/톤 위계 · MP 부족 모서리 배지) ③ 스킬 & 조작 Dock 재구성(`360×780` 최적화 · 인라인 SVG 엠블럼 · 쿨타임 숫자+진행 바 · 포획 4상태 유지) ④ 모션·피드백 플래시 훅(치명타·포획 판정·브레이크 · `lite` 존중) + **Ch.07-B 토스트가 `[설정]` 탭 통계 카드를 덮던 버그 수정(상단 안전 오프셋)** ⑤ 회귀 403 + 신규 17 = **420/420** 검증·문서·캡처·푸시.

## 작업 내용 (Ch.08-UI)

| 번호 | 작업 | 결과 |
|---|---|---|
| 1 | `game/index.html` — 타이틀·메타 `Ch.08-UI` · `#battle` 안에 풀블리드 무대 레이어 추가: `.stage-sky` · `.stage-banner`(`#stageBannerMain`/`#stageBannerSub` = 지역 배너 워터마크) · `.bg-veil` 앞에 배치 | ✅ |
| 2 | `game/index.html` — `.fighters` 안에 `.stage-far`(원경 실루엣 인라인 SVG — `.far-forest` 언덕+먼 소나무 2겹+가까운 소나무 / `.far-coast` 달·달무리·해안 절벽 2겹·파도 2겹) · `.stage-floor`+`.floor-line`(발밑 접지선/바닥면) 추가. 순서: stage-far → stage-floor → allyLayer → 기사/몬스터 → vs | ✅ |
| 3 | `game/index.html` — `#flashLayer.flash-layer`(모션·피드백 플래시 레이어, `#popupLayer` 다음 z5) · Dock 엠블럼 자리: 자동 사냥 버튼 `.auto-ico[data-ico=auto]` + `.auto-label`(텍스트는 그대로 `자동 사냥 ON/OFF`), 포획 버튼 `.cap-ico[data-ico=capture]`, 스탠스 3버튼 `.st-ico[data-ico=balanced/conserve/aggressive]`(텍스트 `균형·보존·공세` 그대로) | ✅ |
| 4 | `game/game.js` — `DOCK_ICONS` 8종 인라인 미니 SVG(24×24 viewBox · `currentColor` · `<text>` 없음 → 버튼 `textContent` 불변) + `init()` 에서 `[data-ico]` 채움 · `buildSkills()` 마크업을 `.s-ico`(엠블럼) + `.s-body`(`.sname`+`.smeta`) 구조로 변경(`.cd`·`.cdnum` 구조 유지) | ✅ |
| 5 | `game/game.js` — `renderTop()` 이 `#stageBannerMain`/`#stageBannerSub` 를 지역 라벨(`클레이 숲 - 1층` → `클레이 숲` / `1층`)로 갱신 · `renderAuto()` 는 `.auto-label` 만 교체(엠블럼 유지, 버튼 전체 `textContent` 는 기존과 동일) | ✅ |
| 6 | `game/game.js` — `stageFlash(kind)` + `FLASH_MS = { crit:320, break:520, 'cap-ok':460, 'cap-fail':420 }` · `#flashLayer` 에 `is-crit`/`is-break`/`is-cap-ok`/`is-cap-fail` 클래스 토글 · `S.fxDensity === 'lite'` 면 바로 `false` · 훅 위치: `damageMonster()`(종류에 `crit` 포함 → `crit`·`comp crit` 공통), `triggerBreak()`, `tryCapture()` 성공/실패 | ✅ |
| 7 | `game/game.js` — `popup()` 좌표 계산 보정: 임시 측정 시 `d.style.bottom = 'auto'`(실제 글자 높이 측정 — 기존엔 `.popup` 의 `bottom: calc(100% - 6px)` 때문에 상자 높이가 6px 로 잡혔다) · 이름표 **위**로 보내는 조건에 여유 8px(`tagTop >= dh + POPUP_RISE + 8`) | ✅ |
| 8 | `game/game.js` — `DS.stageFlash` · `DS.FLASH_MS` · `DS.DOCK_ICONS` 공개(테스트·문서 검증용). **세이브 스키마 변경 0건(19키 그대로)** · 기존 함수·이벤트·셀렉터 변경 0 | ✅ |
| 9 | `game/style.css` — 상단 배너 `#topbar`(박스 테두리 제거 → 부드러운 배너 스트립 + 금빛 헤어라인 · 다이아 점 · 캡슐 칩 · 높이 `34px` 정수 고정) | ✅ |
| 10 | `game/style.css` — 무대: `.stage-sky`(지역별 하늘빛/달빛 그라데이션) · `.stage-banner`(21px 워터마크) · `.stage-far`(`.far-*` 색, 지역별 표시 전환) · `.stage-floor`/`.floor-line`(발밑 지평선 발광) · `.fighter .sprite-wrap::before`(발밑 접지 광원 — 기사 금빛/몬스터 보라/브레이크 분홍) · `.vs`(27px 반투명 워터마크, z0 < fighter z1) | ✅ |
| 11 | `game/style.css` — 무대 위 표시: `.unit-tag` 둥근 유리판(7px · 146px 유지) · `.weak-badge` 둥근 속성 배지(999px) · `.breakbar` 테두리 0 캡슐(높이 4px 유지) · `.break-badge`(top −17px · 9px) · 브레이크 중 몬스터 발밑 광원 분홍 | ✅ |
| 12 | `game/style.css` — HUD 슬림: `.vitals` 3열 한 줄 그리드(각 칸 = 라벨+숫자 한 줄 + 5px 테두리 없는 캡슐 트랙, 라벨 HP 빨강/MP 파랑/EXP 초록, 숫자 10px 굵게) → 상태 바 99px → **80px** | ✅ |
| 13 | `game/style.css` — 스킬 Dock: `.skill` 유리판 버튼(44px · 둥근 11px) + `.s-ico` 22px 엠블럼(속성별 금/주황/초록) + `.s-body` 2줄(이름 11px·MP 8.5px) · 쿨타임 중 `.s-ico`/`.sname`/`.smeta` opacity 0 + `.cdnum` 정중앙 + `.cd` 위 모서리 금빛 1px + 그라데이션(배경색 `rgba(4,3,9,.8)` 유지) · `MP 부족` → 오른쪽 위 모서리 배지(`::after` top −3/right −2 · 7px) | ✅ |
| 14 | `game/style.css` — 조작 Dock: `.btn` 둥근 모서리 12px · 자동 사냥 ON 금빛 그라데이션/원형 엠블럼 · 포획 버튼 12px · `.cap-ico`(상태색 `var(--cap-fg)` 상속) · 스탠스 세그먼트 어두운 트랙 + 활성 조각 글로우 + `.st-ico`(11px 미니 SVG) · 전투 로그 유리 콘솔(높이 54px·내용칸 52px 유지, 왼쪽 금빛 3px) | ✅ |
| 15 | `game/style.css` — 패널·카드·탭바 같은 결의 유리판(둥근 10px · 테두리 rgba(110,92,160,.24)) · `#tabbar` 상단 헤어라인 | ✅ |
| 16 | `game/style.css` — **토스트 위치 수정**: `#toast` 를 `bottom: calc(safe + 76px)` → **`top: calc(var(--safe-top) + 34px)`(360×780 에서 y 90~119)** · 한 줄 캡슐(`nowrap` · 높이 29px · `max-width: calc(100% - 24px)` · z 96) → 하단 통계 카드·바텀시트·탭바를 덮지 않는다 | ✅ |
| 17 | `game/style.css` — `.flash-layer` 플래시 애니메이션 3종(`stageFlashCrit` 0.32s · `stageFlashBreak` 0.52s · `stageFlashCap` 0.46s/0.42s · `mix-blend-mode: screen`) · `#app[data-fx-density="lite"] .flash-layer { display: none; }` | ✅ |
| 18 | 회귀·신규 검증 — 기존 403(Ch.01~08-A) + 신규 **17**(T39.1~T39.15) = **420 / 420 통과**, 콘솔·페이지 에러 0건 | ✅ |
| 19 | 캡처 2장(360×780 · DPR 2 = 720×1560) → `assets/ch08ui-main-stage.png` · `assets/ch08ui-settings-toast.png` | ✅ |
| 20 | `book/devlog-08.md`(이 `[Ch.08-UI]` 절) · `README.md` 갱신 | ✅ |
| 21 | 커밋·푸시 — 본 구현 `7014fb4` · 문서 커밋(이 커밋, `origin/main` HEAD) | ✅ |

---

## 스킨·레이아웃 변경 요약 (Ch.08-UI)

### ① 풀블리드 전투 무대
- **지역 배너 통합**: 상단 바(`#regionName`)는 그대로 두고, `#battle` 안에 `.stage-banner` 워터마크(`클레이 숲 · 1층` / `운디네 해안 · 2층`, 21px · 알파 0.23)를 배경 레이어로 깔았다. `renderTop()` 이 지역 라벨을 `" - "` 로 갈라 두 요소를 갱신한다.
- **VS 통합**: `VS` 표찰을 27px 반투명 워터마크(`rgba(198,190,238,.14)`, −6° 회전)로 키우고 z-index 를 스프라이트(1)보다 아래(0)로 내려 무대 중앙 배경으로 녹였다.
- **원경 실루엣**: `.stage-far`(`.fighters` 안 · 풀블리드 360px)에 인라인 SVG 두 벌 — 숲(언덕 + 먼 소나무 20그루 + 가까운 소나무 18그루)과 해안(달·달무리·절벽 2겹·파도 2겹). `#app[data-region="undine-coast"]` 로 표시가 전환된다.
- **바닥선·그림자**: `.stage-floor` + `.floor-line` 의 지평선이 **기사·몬스터 스프라이트 bottom 과 같은 y**(360×780: 265.7px)에 놓이고, `.sprite-wrap::before` 발밑 접지 광원(기사 금빛 · 몬스터 보라 · 브레이크 중 분홍)과 `.shadow` 가 그 위에 겹친다 → "박스 안 이미지"가 아니라 **같은 바닥에 서 있는 무대**.
- **Ch.08-A 표시 가독성**: 이름표를 둥근 유리판으로, 약점 배지를 속성빛 둥근 배지(999px)로, 브레이크 바를 테두리 없는 4px 캡슐로, `BREAK!` 배지를 이름표 위 −17px(9px)로 정돈 — 치수(146px 태그 · 4px 바 · 같은 줄 중심선)는 그대로.

### ② HUD 슬림화 & 위계 분리
| 항목 | 변경 전 (360×780) | 변경 후 (360×780) |
|---|---|---|
| 상단 바 | 36px · 박스 테두리 | **34px**(정수 고정) · 배너 스트립 + 금빛 헤어라인 · 캡슐 칩 |
| 전투 무대 `#battle` | 306px | **326px (+20px · +6.5%)** |
| 상태 바 `#statusbar` | 99px | **80px (−19px)** |
| `.vitals` | 세로 3줄 39px · 8px 박스형 트랙 | **한 줄 3분할 18px** · 5px 테두리 0 캡슐 트랙 |
| 스킬 줄 | 42px · 텍스트만 | **44px** · 22px 엠블럼 + 2줄 |
| 토스트 | 하단 `bottom: safe+76px`(y 630~666, 통계 카드 603~684 덮음) | **상단 `top: safe+34px`(y 90~119)** |
| 무대 레이어 | 타일·비네트만 | 하늘빛 + 원경 실루엣 + 배너 워터마크 + 바닥선 + 접지 광원 |

- 직사각형 테두리를 대폭 줄이고 **명도·톤 차이**(깊은 배경 vs 활성 금빛/시안/에메랄드 강조)로 시선을 유도.
- `MP 부족` 은 스킬 슬롯 **오른쪽 위 모서리 배지**로 통일(`::after` top −3px/right −2px · 7px — 스킬명 글자를 가리지 않게).

### ③ 스킬 & 조작 Dock (`360×780` 최적화)
- **엠블럼 8종 인라인 SVG**(외부 이미지 0개 · `<img>` 0개 · `url(http)` 0개): `strike`(검) · `flame`(불꽃) · `heal`(십자) · `auto`(순환 화살표) · `capture`(그물 다이아) · `balanced`(반달) · `conserve`(방패) · `aggressive`(번개).
- **스킬 3칸**: `[엠블럼 22px][이름 11px / MP·초 8.5px]` 2열 유리판. 쿨타임 중에는 엠블럼·이름·MP 가 모두 opacity 0(숫자·진행 바와 절대 겹치지 않음) → `.cdnum` 정중앙(오차 0px) + `.cd` 위 모서리 금빛 1px + 그라데이션. 종료 후 MP 부족이면 모서리 배지 + 필터(`saturate(.5) brightness(.74)`).
- **자동 사냥 · 포획 시도(50:50 · 46px 유지)**: 12px 둥근 모서리, 왼쪽 원형 엠블럼 + 가운데 라벨. 포획 4상태(`is-ready`/`is-wait`/`is-cooling`/`is-locked`)의 `--cap-*` 색·대비·`color` 트랜지션 없음 그대로 유지(엠블럼은 `var(--cap-fg)` 상속).
- **전술 스탠스**: 어두운 트랙 위 3분할(높이 23px·요약 13px 그대로) + 미니 아이콘 · 활성 조각만 금빛/하늘/주황 글로우.

### ④ 모션 & 피드백 레이어 + 토스트 겹침 버그 수정
- `#flashLayer`(z5 · `mix-blend-mode: screen` · `pointer-events: none`)에 **CSS 클래스 토글**로 분리: `is-crit`(치명타 — 기사 `[CRIT]`·동료 `[동료⚡]` 공통) · `is-break`(브레이크 발동) · `is-cap-ok`/`is-cap-fail`(포획 판정). `#battle.shake`(120ms)와 다른 레이어라 상·하단 UI 는 흔들리지 않는다.
- **`lite` 이펙트 밀도 존중**: `stageFlash()` 가 `S.fxDensity === 'lite'` 이면 즉시 `false`, CSS 도 `.flash-layer { display: none; }`.
- **Ch.07-B 토스트 버그 수정**: `[설정]` 탭에서 `효과음: 꺼짐` 토스트가 하단 통계 카드(`.stat-grid`, y 603~684)를 덮던 문제 → 토스트를 `top: calc(var(--safe-top) + 34px)`(360×780 에서 **y 90~119**) 한 줄 캡슐로 고정. 통계 카드·세이브 요약 카드·탭바·패널과 **bbox 겹침 0**, 바텀시트(`#saveSheet` top ≈ 125)와도 **겹침 0**(토스트 bottom 119 < 시트 top 125). `pointer-events: none` 유지로 [닫기] 버튼 클릭 간섭 0.

---

## 커밋 (Ch.08-UI)

| 구분 | 커밋 | 내용 |
|---|---|---|
| 본 구현 | `7014fb4` | `[Ch.08-UI] 1차 UI 스킨·레이아웃 리팩토링 — 풀블리드 전투 무대·슬림 HUD·엠블럼 Dock·플래시 훅·토스트 상단 고정` (`game/index.html` · `game/game.js` · `game/style.css` · `assets/ch08ui-*.png`) |
| 문서 | 이 커밋 (`origin/main` HEAD) | `[Ch.08-UI] 8장-UI 개발 로그·README 정리` (`book/devlog-08.md` · `README.md`) |

---

## 테스트 검증 결과 (Ch.08-UI)

- 실행: Playwright(Chromium headless) — `ch08ui_test.py`(= Ch.08-A `ch08a_test.py` 403항목 + 신규 T39 17항목)
- **결과: 420 / 420 통과 · 콘솔/페이지 에러 0건**
- **의도적 기대값 변경: 1곳** — 그 외 402항목은 단언문·픽스처 **무변경**으로 통과.

### A. 기존 403항목 — 의도적 기대값 변경 목록 (1곳)

| 번호 | 항목 | 변경 전 | 변경 후 | 이유 |
|---|---|---|---|---|
| 1 | T1.1 타이틀 | `'Ch.08-A' in title` | `'Ch.08-UI' in title` | 화면 타이틀·메타·`<title>` 을 `Ch.08-UI` 로 올림(나머지 스크롤 조건 동일) |

> `T10.1`(어두운 배경 오버레이 `rgba(10,14,22,.28)`·레이어 순서 2<3<4) · `T10.3`(전투 창 전용 셰이크 120ms) · `T12.4g`(`#battle` 배경색 `rgb(11,20,16)`/`rgb(10,21,32)` · `.bg-tiles` 지역 전환) · `T13`(포획 4상태 대비·높이 46) · `T14.1b`(로그 54/52px) · `T14.3`(팝업 클램프·이름표 회피) · `T14.4`(`lite`) · `T24.1`(시너지 배지) · `T36`(스탠스 UI) 는 **한 줄도 고치지 않고 통과**했다.

### B. Ch.08-UI 신규 17항목 (T39.1~T39.15)

| 묶음 | 검증 항목 (수) | 방법 | 결과 |
|---|---|---|---|
| **T39.1~3. 무대 풀블리드 (3)** | 클레이 숲 — `.stage-sky` 가 `#battle` 전체(360×326) · `.stage-far` 가 `.fighters` 안 풀블리드(폭 360) · 먼 숲 실루엣 3겹 표시/해안 숨김 · `.stage-floor` 안 `.floor-line`(1px) y = 기사 스프라이트 bottom ±2px · 기사·몬스터 `::before` 접지 광원(radial-gradient) + `.shadow` · `.vs` 워터마크 z0<z1·27px·반투명 · 배너 "클레이 숲 · 1층"(이름표 위) · 레이어 z 1<2<3<4<5 · `#battle` 배경색 불변 · 스크롤 0 | DOM·rect·computed | 통과 |
| | 운디네 해안 이동 — 배너 "운디네 해안 · 2층"·색 변화 · 먼 숲 숨김/해안(달·절벽·파도 4겹) 표시 · 바닥선·하늘빛 색 전환 · 콘솔 에러 0 | 실브라우저 | 통과 |
| | 무대 위 표시 — 이름표 7px 둥근 유리판 · 약점 배지 999px · 브레이크 바 테두리 0·4px · `BREAK!` 배지가 전투 창 안·이름표 **위**(bottom ≤ tag top+2) · 약점 배지 유지 | 실플레이 | 통과 |
| **T39.5~7. HUD·Dock (4)** | HUD 슬림 — HP·MP·EXP 한 줄(같은 top·좌→우)·높이 ≤20 · 트랙 5px·테두리 0·999px 캡슐 · 숫자 10px 굵게·값 일치 · 라벨 색 3종 구분 · 상태 바 ≤86px(80) · 스킬 줄 42~46px(44) · 스크롤 0 | DOM·rect·computed | 통과 |
| | 스킬 Dock — 3칸 인라인 SVG(24×24·22px·버튼 안·이름/MP 겹침 0·넘침 0) · 높이 44 · `<img>` 0·`url(http)` 0 · 쿨타임: 이름/MP/엠블럼 opacity 0·숫자 정중앙(dx/dy 0)·`.cd` 금빛 1px+그라데이션(배경색 `rgba(4,3,9,.8)` 유지) · 종료 후 MP 부족 모서리 배지(음수 top/right)·필터·원복 | 실브라우저 | 통과 |
| | 조작 Dock — 자동 사냥 `textContent` 그대로 "자동 사냥 ON" + 엠블럼(라벨과 겹침 0)·금빛·12px · 포획 12px·엠블럼(라벨/안내 겹침 0·버튼 안)·46px·`color` 트랜지션 없음·`--cap-fg` 상속·잠김 상태 · 스탠스 3분할(+아이콘·균등 폭·23px·요약 13px·트랙) · 스크롤 0 | DOM·rect | 통과 |
| **T39.8~9. 토스트 위치 (2)** | `[설정]` SFX 토글 → `효과음: 꺼짐` 토스트가 y 90~119(상단 Safe Area 아래)·한 줄(높이 29 ≤34)·폭 ≤336 · `.stat-grid`(603~684)·세이브 요약 카드·`#tabbar`·`#panel` 과 **겹침 0** · 스크롤 0 | rect overlap | 통과 |
| | 토스트 표시 중 [백업·복원 열기] → 시트(toast bottom ≤ sheet top · 겹침 0) · 토스트 `pointer-events:none` · 시트 하단 Safe Area 패딩 56 · 높이 78~90% · [닫기] 버튼이 `elementFromPoint` 로 최상단(간섭 0) → 정상 닫힘 | 실브라우저 | 통과 |
| **T39.10~13. 모션 훅 (4)** | 치명타(rand 0.01) → `#flashLayer.is-crit` · `stageFlashCrit` 0.32s · z5 · `pointer-events:none` · `#battle.shake` 동시 · 상·하단 UI `none|none` 불변 · 0.42초 뒤 클래스 해제 · `DS.FLASH_MS.crit=320` | 실브라우저 | 통과 |
| | 브레이크(강타+기본×2) → `.is-break` · `stageFlashBreak` 0.52s · `BREAK!` 배지·팝업·바 broken=1 · 0.64초 뒤 해제 | 실브라우저 | 통과 |
| | 포획 판정 — 슬라임 3/45 + rand 0.01 → `.is-cap-ok`(0.46s)·동료 1마리 · rand 0.99 → `.is-cap-fail`(0.42s)·실패 토스트 | 실브라우저 | 통과 |
| | `lite` 밀도 — 자동 판정 중 플래시 없음 · `.flash-layer display:none` · `DS.stageFlash('crit'/'break'/'nope')` 모두 `false`·클래스 미부착 · 셰이크 없음 | 실브라우저 | 통과 |
| **T39.14~15. 반응형·정적 (4)** | 360×780 / 390×844 / 430×932 — 가로 넘침 0 · 문서 스크롤 0 · 주요 컨테이너 뷰포트 안 · 먼 실루엣/바닥선 폭=화면 폭 · 스킬 3칸 넘침 0 · 스탠스 한 줄 · Dock 엠블럼 8개 · 콘솔 에러 0 (각 1항목) | rect sweep | 통과 |
| | 정적 점검 — `DS.DOCK_ICONS` 8종 모두 인라인 SVG(24×24·`<text>` 없음) · `<img>` 0 · 외부 http 링크·스크립트 0 · 무대/플래시 요소 7개 · `DS.stageFlash` 함수 · `FLASH_MS` 4종(320/520/460/420) · 자동 버튼 자식 2개 · 배너 "클레이 숲 1층" | DOM | 통과 |

**합계: 420 / 420 통과 (기존 403 + 신규 17) · 콘솔/페이지 에러 0건**

**캡처 (모두 360×780 · DPR 2 = 720×1560 px, `assets/`)**

| 파일 | 크기 | 내용 |
|---|---|---|
| `ch08ui-main-stage.png` | 596,802 B | `운디네 해안 - 2층` [사냥] 메인 — 풀블리드 무대(달무리·해안 절벽·파도·바닥선 발광) · 기사/운디네 정령 발밑 접지 광원 · 둥근 이름표에 `약점 흙` + 100% 분홍 브레이크 바 + `BREAK!` 배지 + `BREAK!` 팝업 · `강타` 쿨타임 `2.5s`(금빛 진행 바) · 슬림 HUD 한 줄(HP 120/188 · MP 39/46 · EXP 20/95) · 엠블럼 Dock(자동 사냥 OFF · `지금 포획 가능!` 금빛 포획 · 균형/보존/공세) |
| `ch08ui-settings-toast.png` | 501,301 B | `[설정]` 탭 — `효과음: 꺼짐` 토스트가 **상단(y 90~119)** 캡슐로 떠 있고, 하단 통계 카드(처치한 몬스터 12 · 포획 성공 5)와 탭바를 전혀 덮지 않는다(Ch.07-B 버그 수정 증거). 클레이 숲 무대(먼 소나무 실루엣 · 동료 2마리 · `약점 불` 배지) |

시각적 특이사항: ① 1번 캡처의 `BREAK!` 팝업은 이름표 바로 아래·스프라이트 머리 위에 뜨고 약 1초 뒤 사라진다(4초 브레이크 중 0.23초 시점). ② 1번 캡처에서 `강타` 슬롯은 쿨타임(2.5s)이라 엠블럼·이름이 숨고 숫자+진행 바만 보인다 — 의도된 쿨타임 규칙 그대로. ③ 두 캡처 모두 문서 스크롤 0·가로 넘침 0·콘솔 에러 0.

---

## 수정 사항 (Ch.08-UI 개발 중 잡은 문제)

| 번호 | 수정 전 | 수정 후 | 이유 |
|---|---|---|---|
| 1 | 무대가 20px 커지자 `T14.3a/b`·`T25.8` 실패 — 팝업이 이름표 **위**로 뒤집힘 | `popup()` 임시 측정 시 `bottom:auto`(실제 글자 높이 dh) + 위로 보내는 조건 `tagTop >= dh + POPUP_RISE + 8` | 원래 `.popup` 은 `bottom: calc(100% - 6px)` + 인라인 `top:0` 이라 **상자 높이가 6px** 로 잡혔다. 이름표 위 여유(46px)가 6+34 를 넘는 순간 뒤집혔다. 실제 높이를 재고 여유 8px 를 더해 360×780 에서는 항상 이름표 아래, 390×844 이상에서는 위로 가게 정리 |
| 2 | `.far-coast` 가 숲에서도 `display:block` | `.stage-far .far-coast { display:none }` 등 선택자 구체성 보정 | `.stage-far .far { display:block }` 이 더 구체적이라 `.far-coast` 규칙이 밀렸다 |
| 3 | 쿨타임 중인데 엠블럼이 `opacity .38` 로 남음(MP 부족과 동시 상태) | `.skill.cooling .s-ico, .skill.cooling.nomp .s-ico { opacity:0; filter:none }` 추가 | `.skill.nomp .s-ico`(뒤)가 `.skill.cooling .s-ico`(앞)를 덮었다 — 쿨타임 숫자만 선명하게 |
| 4 | `BREAK!` 배지가 이름표 위 2px 겹침 | `top: -14px → -17px` | 이름표를 둥근 유리판으로 바꾸며 여백을 다시 맞춤 |
| 5 | `MP 부족` 모서리 배지가 스킬명 글자 윗부분을 가림 | `top:-3px right:-2px · 7px/9px · padding 1px 4px` | 배지가 글자 위가 아니라 모서리 리본처럼 붙어 이름을 가리지 않는다 |
| 6 | (테스트) T39.6 `h: NaN`·`content: "normal"` | rect 헬퍼의 필드명(`r.h`) · 의사요소 헬퍼 `getComputedStyle(el, pseudo)` 수정 | 테스트 작성 실수(단일 인자 헬퍼) |
| 7 | (테스트) T39.7 자동 사냥 버튼이 "자동 사냥 OFF" | 픽스처 `auto=True` | 자동 ON 금빛 상태를 검증하려면 ON 세이브여야 했다 |
| 8 | `T14.3a` 가 한 번 실패(통과→실패) — `battleTop 90` · `battleH 328` · `statusTop 416` 로 반올림이 어긋남 | `#topbar { height: 34px; padding: 0 10px }` 정수 높이 고정 | 상단 바 높이를 폰트 줄높이에 두어 33.59px 처럼 소수점이 됐고, `Math.round` 로 비교하는 `statusTop >= battleTop + battleH - 1.5` 가 0.5px 차이로 흔들렸다. 정수 높이로 고정해 결정적으로 통과 |

---

## 배운 점 · 메모 (Ch.08-UI)

- **스킨 리팩토링의 안전망은 "치수·색·문턱값"을 읽는 테스트다** — 403 테스트는 높이 46·로그 54/52·쿨타임 숫자 중앙(오차 1px)·`.bg-dim` 색·`#battle` 배경색·스탠스 23px/요약 ≤14px 처럼 화면의 "숫자"를 많이 읽는다. 이번엔 CSS 를 **덮어쓰기(override) 섹션 하나로 모으고** 그 값들을 건드리지 않아, 단언문 변경을 **타이틀 1곳**으로 끝냈다.
- **레이아웃 여유를 늘리면 숨은 전제가 깨질 수 있다** — 세로 20px 를 확보하자 팝업의 "이름표 위/아래" 분기가 뒤집혔다. 항상 6px 이던 팝업 상자 높이(bottom 고정 + top 인라인)가 원인이었다. **픽셀 측정이 틀려 있으면 조건도 틀린다** — 이번에 함께 고쳤다.
- **버그 수정도 같은 자리에서 증명한다** — 토스트를 상단으로 옮기는 것만으로 끝내지 않고, `[설정]` 통계 카드·탭바·바텀시트와의 **bbox 겹침 0**(T39.8~9), 바텀시트 [닫기] 버튼 `elementFromPoint` 간섭 0 까지 자동으로 잡아 두었다.
- **인라인 SVG 는 `textContent` 를 건드리지 않는다** — `<text>` 없는 SVG 는 버튼 `textContent` 에 섞이지 않아, `autoBtn.textContent === '자동 사냥 ON'` 같은 기존 단언을 그대로 지킬 수 있었다(`renderAuto()` 는 `.auto-label` 만 갱신).
- **360×780은 HUD 한 줄이면 20px 이 남는다** — 세로 3줄 HP/MP/EXP 를 한 줄 3분할 얇은 트랙으로 바꾸니 상태 바가 99→80px 로 줄어 전투 무대가 306→326px 로 커졌다. 무대 비중은 "새 요소"가 아니라 "HUD 압축"에서 나온다.

---

## 다음 할 일 (Ch.08-UI 뒤)

- [ ] 실기기 피드백 반영 — 새 스킨의 터치감(포획 버튼 12px 둥근 모서리 · 스탠스 23px 높이) · 상단 토스트 위치가 상태 바/노치와 겹치지 않는지(iPhone safe-area)
- [ ] 2차 UI 후보 — 몬스터 등장 시 원경 실루엣 패럴랙스 · 포획 성공 시 무대 파티클 · `[가방]/[동료]/[장비]` 탭 카드 스킨 통일
- [ ] 8장-B 후보 — 브레이크 중 포획 확률 보정(+15%) 옵션/스탠스 (1차 `Ch.08-A` 는 `CAPTURE_BONUS = 0` 유지 — 사용자 확정)
- [ ] 실기기 피드백 반영 — 약점 배지 글자 크기 · 브레이크 4초 체감 길이 · `break_hit`/`break_stun` 소리 크기·음색
- [ ] 새 스킬 후보 — 대지 속성 공격, 브레이크 게이지 추가 누적 스킬 · 동료 HP·피격·쓰러짐 · 가방 장비 비교 · 룬워드 조합 규칙
- [ ] 3층 이후 던전·보스, 층별 첫 클리어 보상 · BGM(층별 루프 · `[설정]` 볼륨) · GitHub Pages 켜기(폰에서 바로 열기)
