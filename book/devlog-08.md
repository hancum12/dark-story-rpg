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
