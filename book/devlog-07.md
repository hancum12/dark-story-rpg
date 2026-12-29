# 개발 로그 07 — 동료 시너지 & 속도형 체감 확장 (Ch.07-A) · 효과음·음소거 토글 (Ch.07-B)

- **날짜**: 2026-12-29
- **챕터**: Ch.07-A
- **오늘의 목표**: 6장까지의 기능(전투·치명타 15%/1.6배·스킬 3종·동료 2마리 참전·동료 성장·포획 35%/그물/조각/환급/3초 쿨타임·자동 사냥 스킬 우선순위·자동 포획 가드레일·운디네 해안 - 2층 동기화·로그 `×N` 묶음과 기록 시트·팝업/이펙트 클램프·이펙트 밀도·초기화 2단계 모달·세이브 요약 카드·`#saveSheet` 바텀시트·`validateSaveData()`/`normalizeSaveData()`/`applyState()`/`importSaveJson()` 공용 함수·5개 탭·Safe Area 56px·주기 하한 1.8초·치명 상한 40%)을 모두 유지한 채, ① **2인 조합 시너지**(순수 함수 `getPartySynergy`·`effectiveCompanionStats` — 공쌍/속쌍/균형, 0~1마리는 없음, 하한 1.8초·상한 40% 재적용), ② **속도형(`spd`) 치명타 체감**(전용 시안~금색 `⚡N!` 팝업·`[동료⚡]` 로그 `data-k="compcrit"`·스프라이트 번쩍임, `lite`·클램프·이름표 회피 유지), ③ **`[동료]` 탭 헤더 시너지 배지 한 줄**(편성·해제 즉시 갱신)을 구현·검증·문서화하고 GitHub `main`에 올린다.

---

## 작업 내용 (Ch.07-A)

| 번호 | 작업 | 결과 |
|---|---|---|
| 1 | `game/index.html` — 타이틀·메타 `Ch.06` → `Ch.07-A` | ✅ |
| 2 | `game/index.html` — `.panel-head` 안에 시너지 배지 한 줄 `#synergyBadge`(`data-synergy="none"` · 초기 `hidden`) 추가 | ✅ |
| 3 | `game/game.js` — `SYNERGY_RULES` 규칙 표(none / twin_atk / twin_spd / balance) · `SYNERGY_NONE_BADGE` · `synergyBadgeText(id)` | ✅ |
| 4 | `game/game.js` — **순수 함수** `getPartySynergy(party, companions)` — 0~1마리 none · atk+atk 공쌍 · spd+spd 속쌍 · atk+spd 균형(순서 무관) · 유령/중복 uid 무시 · `role` 누락 시 `monsterId` 로 추론 · 입력 불변 | ✅ |
| 5 | `game/game.js` — **순수 함수** `effectiveCompanionStats(c, syn)` — 공격력 `round(atk × (100 + pct×100)/100)`(≥1) · 주기 `max(1800, base - (lv-1)×step - cut)` · 치명 `min(0.40, levelCrit + add)` — **시너지를 더한 뒤에 하한·상한 재적용** | ✅ |
| 6 | `game/game.js` — `synergyForState()` · `companionIntervalMs(c, syn)`·`companionCritChance(c, syn)` 를 `effectiveCompanionStats` 위임으로 교체 | ✅ |
| 7 | `game/game.js` — `companionAttack(c, syn)` — 실제 공격력·치명 확률을 `effectiveCompanionStats` 에서 · 치명타 시 `allyCritFlash(uid)` · 로그 `[동료⚡] 이름(Lv.N)가 N 데미지! [치명타]`(`crit`, `k:'compcrit'`) · 팝업 `⚡N!`(`comp crit`) | ✅ |
| 8 | `game/game.js` — `allyCritFlash(uid)` — `.ally-unit.critflash` 380ms | ✅ |
| 9 | `game/game.js` — `tick()` — 틱마다 시너지 1회 계산(`synergyForState`), 동료별 주기 `effectiveCompanionStats(c, syn).intervalMs`, 공격 `companionAttack(c, syn)` | ✅ |
| 10 | `game/game.js` — `pushLog(text, cls, k)` 선택 항목 `k` · `logGroups()` 가 `k` 까지 같을 때만 묶음 · `logItemHtml()` 이 `data-k` 출력 | ✅ |
| 11 | `game/game.js` — `panelAllies()` — 카드 공격력·주기·치명을 `effectiveCompanionStats(c, syn)` 로 계산(전투와 동일 함수) · `보너스 +N` 은 기본 공격력 기준 유지 · 파티 카드 설명 2줄로 유지(2.6초 · 3.3초 포함) | ✅ |
| 12 | `game/game.js` — `updateSynergyBadge()` + `renderPanel()` 맨 위에서 호출([동료] 탭에서만 표시, `.is-on` · `data-synergy` · 문구) | ✅ |
| 13 | `game/game.js` — `toggleParty(uid)` — 편성 전후 시너지가 달라지면 `파티 시너지 활성 — {배지}`(gold) / `파티 시너지 해제`(warn) 로그 | ✅ |
| 14 | `game/game.js` — `DS.getPartySynergy` · `DS.effectiveCompanionStats` · `DS.SYNERGY_RULES` · `DS.COMP_INTERVAL_FLOOR` · `DS.COMP_CRIT_CAP` 공개(테스트·문서 검증용) | ✅ |
| 15 | `game/style.css` — `.popup.comp.crit`(18px · `#aef8ff` · 금색 테두리 · `compCritPop`) · `li.crit[data-k="compcrit"]`(`#9bf7ff` 발광, `#battleLog`·`#logSheetList`) · `.ally-unit.critflash` + `allyCritFlash` · `.panel-head` `flex-wrap`/`row-gap` · `.synergy-badge`(+`.is-on`·`data-synergy` 색) · `#panelSub min-width:0` | ✅ |
| 16 | Playwright 검증 — 6장 회귀 **273** 이식 + Ch.07-A 신규 **45**(T22~T26) = **318 / 318 통과**, 콘솔·페이지 에러 0건 (390×844 DPR 3 회귀 · 360×780 DPR 2 신규·캡처) | ✅ |
| 17 | 캡처 2장 (360×780 DPR 2 = 720×1560) → `assets/ch07a-companion-synergy.png` · `ch07a-spd-crit-battle.png` | ✅ |
| 18 | `book/chapter-07.md` · `book/devlog-07.md` · `README.md` 갱신(이 문서 커밋) | ✅ |
| 19 | 커밋·푸시 — 본 구현 `0200474` · 문서 커밋(이 커밋, `origin/main` HEAD) | ✅ |

---

## 시너지 3종 최종 수치

| 조합 | id | 라벨 | 동료 공격력 | 주기 | 치명 확률 | 배지 |
|---|---|---|---|---|---|---|
| 0~1마리 | `none` | 시너지 없음 | — | — | — | `시너지 없음 · 2마리 편성 시 활성` |
| atk + atk | `twin_atk` | 쌍둥이 시너지 · 공쌍 | **+15%** (반올림) | — | — | `쌍둥이 시너지 · 공쌍 · ATK +15%` |
| spd + spd | `twin_spd` | 쌍둥이 시너지 · 속쌍 | — | **-300ms** | **+10%** | `쌍둥이 시너지 · 속쌍 · 주기 -0.3s · 치명 +10%` |
| atk + spd | `balance` | 균형 시너지 | **+8%** (반올림) | **-200ms** | **+6%** | `균형 시너지 · ATK +8% · 주기 -0.2s · 치명 +6%` |

**가드레일 확인** (`effectiveCompanionStats` — 시너지를 더한 **뒤** clamp)

| 항목 | 상수 | 확인 결과 |
|---|---|---|
| 주기 하한 | `COMP_INTERVAL_FLOOR = 1800ms` | 레벨 1~50 × 역할 2 × 시너지 4 = **400조합 스위프 위반 0** · 최소 1800ms 도달 · Lv20 속쌍(원래 1290ms) → **1800ms** · `baseIntervalMs 1000` 극단값도 1800ms |
| 치명 상한 | `COMP_CRIT_CAP = 0.40` | 스위프 최대 0.40 · Lv20 속쌍(원래 105%) → **0.40** · Lv8 속쌍 40% · 실전 rand **0.45 → 비치명 / 0.39 → 치명** |
| 공격력 하한 | `Math.max(1, …)` | 스위프 최소 11 (≥1), 위반 0 |

**캡처 기준 예시** (공쌍 · 속쌍 · 균형)

| 조합 | 동료 | 공격력 | 주기 | 치명 | 비고 |
|---|---|---|---|---|---|
| 균형 | 슬라임 Lv.2 (기본 7) | **8** (7×1.08 = 7.56 → 8) | **2.4초** (2600-200) | **6%** | 캡처 `ch07a-companion-synergy.png` |
| 균형 | 숲 늑대 Lv.2 (기본 10) | **11** (10.8 → 11) | **3.0초** (3300-90-200 = 3010) | **11%** (5%+6%) | 캡처 `ch07a-companion-synergy.png` |
| 공쌍 | 슬라임 Lv.1 (기본 4) / 독버섯 Lv.1 (기본 6) | **5** / **7** | 2.6초 / 2.6초 | 0 / 0 | 실전 데미지 4 / 6 (T24.9) |
| 속쌍 | 숲 늑대 Lv.6 (기본 20) / Lv.5 (기본 18) | 20 / 18 | **2.55초**(`2.5초` 표기) / **2.64초**(`2.6초`) | **35%** / **30%** | T24.10 · T25 |
| 속쌍 | 숲 늑대 Lv.20 ×2 (기본 40) | 40 / 40 | **1.8초** | **40%** | 하한·상한 (T23.1~23.5) |

---

## 커밋 (Ch.07-A)

| 순서 | 커밋 메시지 | 링크 | 내용 |
|---|---|---|---|
| 1 (본 구현) | `[Ch.07-A] 2인 조합 시너지·속도형 치명타 체감 확장 — 순수 시너지 함수·헤더 배지·전용 치명 연출 구현` | [`0200474`](https://github.com/hancum12/dark-story-rpg/commit/0200474ceb880d40a1246d5e92e8897016b639ae) | `game/game.js`·`game/index.html`·`game/style.css` + 캡처 2장 — 5파일 +216/−26 |
| 2 (문서) | `[Ch.07-A] 7장-A 원고·개발 로그·README 정리` | 이 커밋 (`origin/main` HEAD) | `book/chapter-07.md`(신규) · `book/devlog-07.md`(신규) · `README.md` 갱신 |

---

## 테스트 검증 결과 (Ch.07-A)

**환경**: 자체 호스팅 `python3 -m http.server` + Chromium(Playwright, headless), 모바일 에뮬레이션(터치)
**뷰포트**: 390×844 DPR 3 (Ch.01~06 회귀), 360×780 DPR 2 (Ch.07-A 본 검증·캡처)
**테스트 스크립트**: `/workspace/tmp/ch07a_test.py` (Ch.06 스위트 273항목 이식 + T22~T26 신규 45항목) · **캡처 스크립트**: `/workspace/tmp/ch07a_capture.py` (저장소에는 넣지 않음 — 문서에 결과만 기록)

### A. Ch.01~06 회귀 273항목 — 의도적 기대값 변경 목록 (9곳)

기존 `ch06_test.py`의 273항목을 그대로 이식했습니다. 2마리 파티(슬라임 atk + 숲 늑대 spd = **균형 시너지**)를 쓰는 기존 테스트는 새 규칙에 따라 수치·문구가 달라지므로, 아래 **9곳만** 기대값을 새 규칙에 맞췄습니다. 항목 수(273)와 검증 의도는 그대로입니다.

| # | 항목 | 6장 기대값 | 7장-A 기대값 | 이유 |
|---|---|---|---|---|
| 1 | T1.1 타이틀 | `Ch.06` | `Ch.07-A` | 버전 표기 |
| 2 | T3.3 늑대 Lv.1 첫 공격 | `8 데미지` · ~3.3초 | `9 데미지` · ~3.1초 | 균형 ATK +8% → 공격력 9→10(반올림) · 주기 -0.2s |
| 3 | T3.10 HP 흐름 | `… → 108(동료 8)` | `… → 107(동료 9)` | 위와 같은 데미지 변경 |
| 4 | T5.1 자동 사냥 첫 공격 시각 창 | 2200~3100 / 2900~3800ms | 1900~3100 / 2600~3800ms | 균형 주기 2.4s / 3.1s (t0 가 로드 후 ~250ms) |
| 5 | T8.3 깨진 값 보정 동료 표시 | 늑대 `공격력 9` | `공격력 10` · `3.1초` · `치명 6%` | 균형 시너지 반영 미리보기 |
| 6 | T9.4 360×780 슬라임 첫 공격 시각 하한 | 2350ms | 2200ms | 균형 주기 2.4s (실측 2349.7ms) |
| 7 | T11.4i 속도형 Lv.6 치명 로그 접두 | `[동료] 숲 늑대(Lv.6)…` | `[동료⚡] 숲 늑대(Lv.6)…` | 속도형 치명타 전용 로그 톤 (끝 `[치명타]`·`class="crit"` 유지) |
| 8 | T11.5a Ch.03 구세이브 2인 편성 sub | `2.6초` / `3.3초` | `2.4초` / `3.1초` | 균형 주기 -0.2s |
| 9 | T11.7 늑대 Lv.2 카드 sub | `공격력 10 · 보너스 +5 · 3.2초 · 치명 5%` | `공격력 11 · 보너스 +5 · 3.0초 · 치명 11%` | 균형 ATK +8%·주기 -0.2s·치명 +6% |

나머지 T1~T21(회귀 273 중 264)은 **모두 그대로 통과**했습니다. 특히 `T10.2 기사 치명타 26px 금색 critPop` · `T11.4g/k 단일 편성 속도형 성장·하한 1.8초/상한 40%` · `T12.3g 자동 화염 베기 기사 치명타` · `T14.3a 치명타 팝업 클램프` · `T15·T17~T21 세이브 바텀시트 60항목` 은 손대지 않고 통과했습니다.

### B. Ch.07-A 신규 45항목 (T22~T26)

| 묶음 | 검증 항목 (수) | 방법 | 결과 |
|---|---|---|---|
| **T22. 순수 시너지 함수 단위 (10)** | 0마리/1마리 → none · active=false · 보정 0 · 배지 `시너지 없음 · 2마리 편성 시 활성` · null 입력 안전 | `DS.getPartySynergy` | 통과 |
| | 공쌍(atk+atk) → twin_atk · ATK +15% · 주기/치명 0 · 배지 문구 · 같은 슬라임 2마리도 공쌍 | `DS.getPartySynergy` | 통과 |
| | 속쌍(spd+spd) → twin_spd · 주기 -300ms · 치명 +10% · ATK 0 · 배지 문구 | `DS.getPartySynergy` | 통과 |
| | 균형(atk+spd) → balance · 순서 무관(spd+atk 동일) · ATK +8%·-200ms·+6% · 객체 배열 입력 동일 | `DS.getPartySynergy` | 통과 |
| | 역할 누락 시 `monsterId` 추론(늑대×2 속쌍 · 슬라임+버섯 공쌍 · 슬라임+늑대 균형) · 유령/중복 uid 무시 · 두 번 호출 동일 · 입력·세이브 불변(순수) | `DS.getPartySynergy` | 통과 |
| | none 기준 수치 = 기존 그대로(슬라임 4·2.6s·0 / 늑대 9·3.3s·0 / 늑대Lv6 20·2.85s·25%) · `syn` 생략 시 효과 없음 | `DS.effectiveCompanionStats` | 통과 |
| | 공쌍 effective: 슬라임 4→5 · 독버섯 6→7 · 늑대 9→10 · 주기·치명 그대로 | `DS.effectiveCompanionStats` | 통과 |
| | 속쌍 effective: Lv1 3.0s·10% · Lv5 2.64s·30% · Lv6 2.55s·35% · 공격력 보정 없음 | `DS.effectiveCompanionStats` | 통과 |
| | 균형 effective: 슬라임 4·2.4s·6% · 늑대 10·3.1s·6% | `DS.effectiveCompanionStats` | 통과 |
| | 콘솔/페이지 에러 0건 | — | 통과 |
| **T23. 가드레일 (8)** | 레벨 1~50 × 역할 2 × 시너지 4 = **400조합 스위프** — 주기 <1.8s 0건 · 치명 >40% 0건 · 공격력 <1 0건 · 최소 1800ms · 최대 0.40 도달 | `DS.effectiveCompanionStats` | 통과 |
| | Lv20 속쌍(원래 1290ms·105%) → 정확히 1800ms·0.40 · Lv20 균형 1800·40 · Lv8 속쌍 2370·40 · Lv40 속쌍/균형 1800·40 · `baseIntervalMs 1000` 극단값 1800·40 | 단위 | 통과 |
| | UI(Lv20 늑대 2마리 속쌍) — 카드 2장 sub 모두 `1.8초 · 치명 40%` · 배지 속쌍(is-on · data-synergy=twin_spd) · 콘솔 0 | DOM | 통과 |
| | 실전(Lv20 속쌍 · 수동 교전) — 첫 `[동료]` 공격 1700~2150ms(실측 1774.6ms) · 1.7초 미만 선행 0건 · 콘솔 0 | 샘플링 | 통과 |
| | 실전 치명 상한 경험 검증 — rand **0.45 → `[동료⚡]` 0건 · 일반 `[동료]`만** / rand **0.39 → `[동료⚡]` 치명타**(저장 로그 `k=compcrit`) · 콘솔 0 | 샘플링·저장 로그 | 통과 |
| **T24. `[동료]` 헤더 배지·즉시 갱신·미리보기 일치 (12)** | 배지가 `.panel-head` 안 · `균형 시너지 · ATK +8% · 주기 -0.2s · 치명 +6%` · is-on · data-synergy=balance · 높이 18px(한 줄) · scrollWidth≤clientWidth · 헤더·360px 안 · 문서 스크롤 0 | DOM·rect | 통과 |
| | 미리보기 = 순수 함수와 100% 일치(슬라임 `4 · +2 · 2.4초 · 치명 6%` / 늑대 `10 · +4 · 3.1초 · 치명 6%` / 독버섯 `6 · +3 · 2.4초 · 치명 6%`) | DOM·비교 | 통과 |
| | `[사냥]` 탭에서는 배지 숨김 · `[동료]` 복귀 시 같은 배지 표시 | DOM | 통과 |
| | 늑대 해제 → 1마리: `시너지 없음 · 2마리 편성 시 활성`(is-on 해제 · none) · 슬라임 sub `공격력 4 · 보너스 +2 · 2.6초` 복귀(치명 표기 없음) · 로그 `파티 시너지 해제` | DOM·저장값 | 통과 |
| | 독버섯 편성 → 공쌍: 배지 `쌍둥이 시너지 · 공쌍 · ATK +15%` · 슬라임 `공격력 5 · 보너스 +2 · 2.6초` · 독버섯 `공격력 7 · 보너스 +3 · 2.6초` · 로그 `파티 시너지 활성 — 쌍둥이 시너지 · 공쌍 · ATK +15%` | DOM·저장값 | 통과 |
| | 편성 변경마다 즉시 갱신: 슬라임 해제 → none · 늑대 편성(독버섯 atk+늑대 spd) → 균형 복귀 · sub 재계산 | DOM | 통과 |
| | 파티 0마리: 없음 문구 · 한 줄 · 넘침 없음 · 전투 화면 동료 0마리 | DOM·rect | 통과 |
| | 콘솔/페이지 에러 0건 | — | 통과 |
| | 공쌍 실전 일치 — 미리보기 공격력 5·7 그대로 `[동료] 슬라임(Lv.1)이 4 데미지!` · `[동료] 독버섯(Lv.1)이 6 데미지!` · HP 145→120(수동 25)→110(같은 틱 4+6) | 샘플링 | 통과 |
| | 속쌍 UI(운디네 해안 2층) — 배지 속쌍 한 줄 · 늑대 Lv6 `공격력 20 · 보너스 +10 · 2.5초 · 치명 35%` · Lv5 `공격력 18 · 보너스 +9 · 2.6초 · 치명 30%` | DOM·rect | 통과 |
| **T25. 속도형 치명타 체감 (9)** | 무대: 운디네 해안 - 2층(data-floor=2) · 심연 해마 · 이펙트 full · 자동 사냥 ON · 속쌍 Lv6+Lv5 | DOM | 통과 |
| | 전용 팝업 `.popup.comp.crit` · `⚡N!` · 색 `rgb(174,248,255)` · 18px · `compCritPop` (일반 동료 민트 12px · 기사 26px 금색과 구분) | 샘플링(25ms) | 통과 |
| | 전용 로그 `[동료⚡] 숲 늑대(Lv.N)가 N 데미지! [치명타]` · `class="crit"` · `data-k="compcrit"` · 색 `rgb(155,247,255)` · 기사 `[CRIT]` 없음(rand 0.2>0.15) | 샘플링 | 통과 |
| | 치명 발생 ~2.55초(속쌍 주기) · `.ally-unit.critflash` 관측 · 전투 창 셰이크는 꺼짐(기사 치명타 전용) | 샘플링 | 통과 |
| | 팝업 클램프·이름표 회피 — 전투 창 좌우 여백 안 · 위아래 안 · 몬스터 이름표를 가리지 않음 | rect | 통과 |
| | 전체 기록 시트(`#logSheet`)에서도 `data-k="compcrit"` · `rgb(155,247,255)` 유지 | DOM·computed | 통과 |
| | 콘솔/페이지 에러 0건 | — | 통과 |
| | `lite` 밀도 — 같은 속쌍 치명타 팝업(18px · compCritPop · 클램프·이름표 회피)과 전용 로그 표시 · 동시 팝업 ≤4(POPUP_MAX_LITE) · data-fx-density=lite · 콘솔 0 | 샘플링 | 통과 |
| **T26. 세이브 호환·스키마 불변·`#saveSheet` 복원·초기화 (6)** | 스키마 불변 — 최상위 17키(`savedAt` 포함, 6장 문서의 '16키'와 같은 키 집합) 그대로 · 동료 항목 8키 그대로 · 시너지 관련 키 없음(파티에서 매번 계산) | 저장값 | 통과 |
| | Ch.01~06 구세이브(lv · 역할 · 주기 누락) 호환 — 정규화 뒤 균형 시너지 자동 활성 · 슬라임 `공격력 11 · 보너스 +5 · 2.4초 · 치명 6%` · 늑대 `공격력 10 · 보너스 +4 · 3.1초 · 치명 6%` · 오류 0 | DOM·저장값 | 통과 |
| | `#saveSheet` 복원(속쌍 Lv6+Lv5 · Lv8 · 777 G · 운디네 해안 2층) → 시트 닫힘 · `[동료]` 배지 즉시 속쌍 · 카드 `2.5초 · 치명 35%` / `2.6초 · 치명 30%` · 미리보기 유효·적용 활성 · 토스트 | DOM·저장값 | 통과 |
| | 새로고침 뒤 배지·sub 유지 · 내보내기 JSON 과 `localStorage` 핵심 필드 8종 일치 · 시너지 전용 키 없음 · 동료 항목 8키 | reload·비교 | 통과 |
| | 초기화(2단계 모달) 뒤 `[동료]` 탭 — 없음 문구 · 파티 0 · 동료 0 · Lv.1 · 0 G · 모달 닫힘 | DOM·저장값 | 통과 |
| | 콘솔/페이지 에러 0건 | — | 통과 |

**합계: 318 / 318 통과 (회귀 273 + 신규 45) · 콘솔/페이지 에러 0건**

**캡처 (모두 360×780 · DPR 2 = 720×1560 px, `assets/`)**

| 파일 | 크기 | 내용 |
|---|---|---|
| `ch07a-companion-synergy.png` | 387,742 B | `[동료]` 탭 — 헤더 배지 한 줄 `균형 시너지 · ATK +8% · 주기 -0.2s · 치명 +6%` + 시너지 반영 카드 2장(슬라임 Lv.2 `공격력 8 · 보너스 +3 · 2.4초 · 치명 6%`, 숲 늑대 Lv.2 `공격력 11 · 보너스 +5 · 3.0초 · 치명 11%`), 운디네 해안 - 2층 |
| `ch07a-spd-crit-battle.png` | 398,246 B | `운디네 해안 - 2층` 전투 — 속쌍 숲 늑대 Lv.6이 심연 해마에게 **`⚡27!`** 시안~금색 팝업 + **`[동료⚡] 숲 늑대(Lv.6)가 27 데미지! [치명타]`** 로그(같은 순간 Lv.6 늑대의 `.critflash` 번쩍임) |

---

## 수정 사항 (Ch.07-A 개발 중 잡은 문제)

| 번호 | 수정 전 | 수정 후 | 이유 |
|---|---|---|---|
| 1 | `panelAllies()` 파티 카드 설명에 시너지 3종 수치를 길게 적어 4줄이 됨 | "2마리 조합 시너지가 켜진다" 한 줄로 축약(2줄 유지) | 360×780 `[동료]` 탭에서 배지·카드가 덜 밀리게. 수치는 헤더 배지와 카드 sub 가 보여 준다 |
| 2 | 배지 `scrollWidth` 가 `균형 시너지 · …` 문구에서 338px = 가용 폭 338px 로 딱 맞음 | 10px 글자 · 18px 한 줄 · `min-width:0` · `text-overflow:ellipsis` 안전장치 유지(문구 길이 그대로) | 넘침 판정(`scrollWidth ≤ clientWidth`) 통과, 더 길어지면 말줄임 |
| 3 | (테스트) T22.8 치명 30% 비교 `0.30 == 0.30000000000000004` 실패 | `abs(crit − 0.30) < 1e-9` 로 비교 | 부동소수점(`(5-1)×0.05 + 0.10`) |
| 4 | (테스트) T23.1 스위프에서 최소 공격력 1 기대 → 실제 11 | 조건을 `minAtk ≥ 1`(위반 0)로 확인 | 스위프가 쓰는 공격력이 `10+lv` 라서 1 미만이 안 나온다. 하한 코드 자체는 유의미하므로 위반 0만 본다 |
| 5 | (테스트) T23.5 rand 0.39 치명 확인이 샘플에서 0건 | 저장 로그(`localStorage`의 `S.log`)에서 `[동료⚡]` 확인 | Lv20 속쌍이 머드 골렘을 치명타 2방으로 같은 틱에 처치해 `#battleLog`(최근 3묶음)에 치명 로그가 남기 전에 처치·드롭·레벨업으로 밀려남 |
| 6 | (테스트) T24.2/T24.6/T24.9/T24.10 기대값이 동료 목록 순서·같은 틱 합산 HP·`toFixed(1)` 반올림을 반영하지 못함 | sub 는 동료 배열 순서(`[슬라임, 늑대, 독버섯]`), HP 흐름은 같은 틱 합산(`145→120→110`), Lv6 속쌍 주기 표기는 `2.55s → 2.5초` 로 수정 | 실제 동작이 맞고 테스트 기대값이 틀렸다 |
| 7 | (테스트) T25.2 `KeyError: 'cls'` | 샘플에서 꺼낼 때 `crits25[0]['critPop']` 로 꺼냄 | 샘플 항목 전체가 아니라 팝업 dict 를 쓰도록 수정 |
| 8 | 캡처: 자동 사냥 중 기사 기본 공격 팝업 `33` 이 동료 치명타 `⚡27!` 과 같은 자리에 겹쳐 `⚡3?7!` 처럼 보임 | 캡처는 **수동 교전**으로 전환(0초 기사 팝업이 950ms 뒤 사라진 다음 2.55초 치명타만 남음) | 팝업 연출이 한눈에 읽히게 |
| 9 | 캡처: 자동 포획(그물 2개)이 HP 35% 이하에서 발동해 `포획 성공!` 팝업·몬스터 쓰러짐이 끼어듦 | 캡처 가방에서 그물을 빼고(Lv5 동료가 30% 아래로 못 내려가게 그물 0개 → 자동 포획 건너뜀) | 치명타 순간만 깔끔하게 담기게 |
| 10 | 캡처: 두 번째 속도형(Lv5)이 90ms 뒤 바로 치명타를 터뜨려 `⚡24!` 가 `⚡27!` 위에 겹침 | 두 번째 늑대의 `baseIntervalMs` 를 6000 으로 둔 캡처 전용 세이브(간격 5.5초) + `rand 0.15` 로 첫 늑대(Lv6)만 먼저 치명타 | 스크린샷 속도가 아니라 캡처 세이브만 조정(테스트는 3300 기준) |
| 11 | `[동료]` 탭 캡처에서 세 번째 동료(독버섯)까지 있어 3번째 카드가 잘려 보임 | 캡처 세이브는 균형 2마리만 두고 패널 본문을 첫 동료 카드 위로 살짝 스크롤 → 배지(헤더 고정) + 카드 2장이 다 보임 | 배지·카드 2장이 한 화면에 깔끔하게 |

---

## 배운 점 · 메모 (Ch.07-A)

- **규칙을 계산하는 곳을 하나로** — `getPartySynergy`(파티 → 시너지)와 `effectiveCompanionStats`(동료 + 시너지 → 실제 수치) 두 순수 함수로 모으니, 전투·타이머·카드 미리보기·헤더 배지가 **같은 함수를 그대로 불러** 쓸 수 있었다. "미리보기와 실제 전투가 100% 일치"가 테스트로 증명된다(`T24.2`, `T24.9`).
- **하한·상한은 마지막에** — 시너지를 더하기 전에 clamp 하면 Lv20 속쌍에서 1290ms·105%가 그대로 통과한다. `기본 - 레벨 - 시너지` → `Math.max(1800, …)`, `레벨 치명 + 시너지` → `Math.min(0.40, …)` 순서를 테스트(스위프 400조합 + 실전 rand 0.45/0.39)로 못 박았다.
- **기존 클래스는 두고 표식만 더한다** — 기사 치명타·기록 시트가 `li.crit` 을 찾고 있어, 동료 치명타 로그의 색을 바꾸려고 클래스명을 갈라 버리면 회귀가 깨진다. `class="crit"` 유지 + `data-k="compcrit"` 로 CSS 만 갈랐다.
- **세이브에 저장하지 않는 규칙** — 시너지는 `party` 와 `companions` 에서 언제든 다시 계산되는 값이라 스키마(17키)를 건드리지 않았다. 덕분에 구버전 세이브도, `#saveSheet` 복원·초기화 뒤에도 자동으로 맞는 시너지가 켜진다.
- **좁은 화면에선 헤더 한 줄** — 360×780에서 `[동료]` 탭 패널은 187px뿐. 배지를 카드로 만들면 동료 카드가 더 밀려난다. `flex-wrap` 한 줄(18px)로 얹고 패널 본문만 스크롤되게 두었다.
- **캡처는 '상황'을 고른다** — 자동 사냥·자동 포획이 켜져 있으면 여러 팝업이 같은 좌표에 겹쳐 숫자가 읽히지 않는다. 캡처 세이브(수동 교전·그물 없음·두 번째 동료 주기 6000)를 골라 "그 순간"만 담았다.

---

## 모바일 테스트 피드백 (기태 · Ch.07-A)

| 번호 | 날짜 | 느낀 점 | 반영 |
|---|---|---|---|
| 1 | 2026-12-29 | (Ch.07-A 기능 전달 후 실기기 테스트 대기 중) | — |

---

## 다음 할 일 (Ch.07-A 뒤)

- [ ] **동료 HP·피격·쓰러짐** (지금은 기사만 맞고 동료는 무적)
- [ ] 효과음·BGM(타격음, 치명타음, 동료 치명타음, 힐음, 레벨업, 포획 성공/실패) + 설정에 음량/켜기
- [ ] 가방에서 **장비 비교**(현재 장비 vs 후보 장비 능력치 차이)
- [ ] 룬워드 조합 규칙(같은 룬 3개 → 새로운 룬워드)
- [ ] 3층 이후 던전·보스, 층별 첫 클리어 보상
- [ ] 시너지 확장 검토 — 예: 새 역할(방어형·치유형) 추가 시 조합 표만 늘리면 되는 구조인지 확인
- [ ] 자동 포획 사용/끄기 옵션 검토(지금은 `S.auto` 하나로 함께 제어)
- [ ] GitHub Pages 켜기(폰에서 바로 열기) — 12-28 선택 카드 답 대기 중
- [ ] 기태님 실기기(Android) 테스트 피드백 반영 — 특히 `[동료]` 탭 헤더 배지의 한 줄 가독성·속도형 치명타 팝업의 체감

---

# 개발 로그 07-B — Web Audio 효과음(SFX) + 음소거 토글 (Ch.07-B)

- **날짜**: 2026-12-29
- **챕터**: Ch.07-B
- **오늘의 목표**: 7장-A까지의 기능(전투·치명타 15%/1.6배·스킬 3종·동료 2마리 참전·시너지 3종·속도형 치명타 연출·포획 4상태 버튼·로그 `×N`·기록 시트·클램프·`lite`·`#saveSheet`·초기화 모달·Safe Area 56px)을 그대로 둔 채, ① **외부 MP3/WAV 없는 Web Audio 효과음 엔진** `game/sound.js`(이벤트 7종 · 이벤트별 쿨다운 · 마스터 `GainNode` · 페이드아웃 · 첫 제스처 잠금 해제 · 미초기화/suspended/미지원/음소거에서 예외 없이 조용히 스킵), ② **`[설정]` 탭 효과음(SFX) 토글 한 줄**과 세이브 필드 **`soundMuted`**(기본 `false` 켜짐 · 즉시 Gain 0 · Ch.01~07A 호환), ③ 자동 테스트·캡처·문서를 구현·검증·문서화하고 GitHub `main`에 올린다.

---

## 작업 내용 (Ch.07-B)

| 번호 | 작업 | 결과 |
|---|---|---|
| 1 | `game/sound.js` (신규) — Web Audio 순수 합성 엔진 `DSSound` (`create` · `EVENTS` · `COOLDOWNS` · `MASTER_VOLUME`) | ✅ |
| 2 | `game/sound.js` — 이벤트 7종: `hit`(저중음 펄스 + 45ms 저역 노이즈) · `crit`(클릭 + 540→1180Hz 상승 피치 + 고음) · `capture_ok`(C5–E5–G5–C6 상승 4음) · `capture_fail`(330→220Hz 내려가는 두 음) · `level_up`(C5–E5–G5–C6–E6 5음) · `heal`(A4–C#5–E5 장3화음 0.55초) · `skill`(flame/strike 변형 — 밴드패스 스윕 + 톱니 저음) | ✅ |
| 3 | `game/sound.js` — 쿨다운 `hit 80` · `crit 120` · `capture_ok 120` · `capture_fail 120` · `level_up 200` · `skill 100` · `heal 100`ms (이벤트별 독립) | ✅ |
| 4 | `game/sound.js` — `play(name)` 안전 흐름: unknown → muted → noctx → suspended → cooldown → 합성, 모든 합성을 `safeCall` 로 감쌈(절대 throw 안 함) | ✅ |
| 5 | `game/sound.js` — `unlock()`: 첫 제스처에서 `new AudioContext()` + 마스터 `GainNode`(volume 0.45) 연결 + `suspended`/`interrupted` 면 `resume()`(`.catch` 삼킴) | ✅ |
| 6 | `game/sound.js` — 마스터 `GainNode` 음소거: `applyMasterGain()` 이 `cancelScheduledValues` → `value` → `setValueAtTime(target)` 으로 재생 중 꼬리음까지 즉시 0/0.45 | ✅ |
| 7 | `game/sound.js` — 한 음 봉투: `setValueAtTime(0.0001)` → `linearRampToValueAtTime(vol, attack)` → 유지 → `exponentialRampToValueAtTime(0.0001, dur)` + `osc.stop(dur+0.02)` | ✅ |
| 8 | `game/sound.js` — 노이즈는 `createBuffer` + **고정 씨앗 LCG** (Math.random 미사용 — 게임 난수 흐름 보존) | ✅ |
| 9 | `game/sound.js` — `stats()` 스냅샷(`calls`·`played`·`skippedMuted`·`skippedCooldown`·`skippedNoCtx`·`skippedSuspended`·`unknown`·`lastEvent`·`lastAt`·`lastSkip`·`perEvent`·`gain`·`ctxState`) · `resetStats()` · `cooldownOf()` · `gain()` · `contextState()` | ✅ |
| 10 | `game/index.html` — 타이틀·메타 `Ch.07-A` → `Ch.07-B`, `data.js` 와 `game.js` 사이에 `<script src="sound.js">` | ✅ |
| 11 | `game/game.js` — 엔진 인스턴스(`DSSound.create({muted:false})`, 로드 안 되면 null) + 래퍼 `sfx(name, opts)`(try/catch · 반환값 무시) | ✅ |
| 12 | `game/game.js` — 호출 지점: `basicAttack`(`crit`/`hit`) · `companionAttack`(`crit`/`hit`) · `useSkill` 치유(`heal`) · 공격 스킬(`skill` + variant `flame`/`strike`, 치명타면 `crit` 추가) · `tryCapture`(`capture_ok`/`capture_fail`) · `gainExp`(`level_up`) | ✅ |
| 13 | `game/game.js` — `defaultState().soundMuted = false` · `SAVE_KNOWN_KEYS` 에 `soundMuted` · `validateSaveData()` boolean 검사(`효과음 설정(soundMuted) 항목의 타입이 올바르지 않습니다`) · `normalizeSaveData()` `d.soundMuted = d.soundMuted === true` | ✅ |
| 14 | `game/game.js` — `applySoundState()` (세이브 → 엔진 `setMuted`) 를 `applyState()` · `performReset()` · `init()` 에서 호출 | ✅ |
| 15 | `game/game.js` — `saveCorrections()` 누락 목록에서 `soundMuted` 제외(구버전 세이브 미리보기에 노이즈 줄 없음 — `#saveSheet` 미리보기 줄 구성 그대로) | ✅ |
| 16 | `game/game.js` — `panelSettings()` 에 효과음(SFX) 토글 한 줄(`#sfxRow` · `#sfxLabel` · `#sfxToggle` role=switch · aria-checked · `.sfx-dot` · `.sfx-state` `켜짐`/`꺼짐`) 추가 | ✅ |
| 17 | `game/game.js` — `toggleSoundMute()` (상태 반전 → `applySoundState()` → `save()` → `renderPanel(true)` → 토스트 `효과음: 꺼짐/켜짐`), `onPanelClick` 에 `data-act="sfx-toggle"` 분기 | ✅ |
| 18 | `game/game.js` — `bindEvents()` 에 document capture 리스너 `pointerdown`·`touchstart`·`click`·`keydown` → `sound.unlock()` (passive) | ✅ |
| 19 | `game/game.js` — `DS.sound` · `DS.SOUND_EVENTS` · `DS.SOUND_COOLDOWNS` · `DS.SOUND_MASTER_VOLUME` 공개 | ✅ |
| 20 | `game/style.css` — `.sfx-row`(양끝 정렬) · `.sfx-label`(11.5px nowrap ellipsis) · `.sfx-toggle`(82×28 · `is-on` 금빛) · `.sfx-dot`(7px) | ✅ |
| 21 | Playwright 검증 — Ch.07-A 회귀 **318** 이식 + Ch.07-B 신규 **42**(T27~T32) = **360 / 360 통과**, 콘솔·페이지 에러 0건 (390×844 DPR 3 회귀 · 360×780 DPR 2 신규·캡처) | ✅ |
| 22 | 캡처 2장 (360×780 DPR 2 = 720×1560) → `assets/ch07b-settings-sound.png` · `ch07b-settings-sound-off.png` | ✅ |
| 23 | `book/chapter-07.md` (`7.B`절 추가) · `book/devlog-07.md`(`[Ch.07-B]` 추가) · `README.md` 갱신(이 문서 커밋) | ✅ |
| 24 | 커밋·푸시 — 본 구현 `5e1d08c` · 문서 커밋(이 커밋, `origin/main` HEAD) | ✅ |

---

## 효과음 이벤트 7종 · 쿨다운 · 합성

| 이벤트 | 발생 지점 | 합성(Web Audio) | 쿨다운 |
|---|---|---|---|
| `hit` | 기사 일반 타격 · 동료 일반 타격 | triangle 150→62Hz(0.11s · 0.30) + sine 82→46Hz(0.12s · 0.24) + lowpass 900Hz 노이즈 45ms | **80ms** |
| `crit` | 기사·동료 치명타 (`⚡N!`, `[CRIT]`, `[동료⚡]`) | square 1250Hz 클릭 35ms + sawtooth 540→1180Hz 0.17s + sine 1568Hz 0.20s + triangle 2093Hz 0.12s | **120ms** |
| `capture_ok` | 포획 성공 · 중복 조각 변환 | triangle C5·E5·G5·C6 (523.25/659.25/783.99/1046.5Hz) 60ms 간격 4음 + sine 1568Hz | **120ms** |
| `capture_fail` | 포획 실패 · 50% 환급 | sawtooth 330→220Hz 0.12s + square 247→165Hz 0.16s + triangle 110Hz 0.22s | **120ms** |
| `level_up` | `gainExp()` 로 레벨 상승 | triangle C5·E5·G5·C6·E6 (5음 · 60ms 간격) + 2배음 sine | **200ms** |
| `heal` | 치유의 숨결 | sine A4·C#5·E5 (440/554.37/659.25Hz) · attack 50~70ms · 0.55s 감쇠 + sine A5 0.45s | **100ms** |
| `skill` | 화염 베기(`variant:'flame'`) · 강타(`'strike'`) | flame: bandpass 1800→320Hz 스윕 노이즈 0.20s + sawtooth 320→110Hz 0.20s + triangle 130Hz · strike: bandpass 700→300Hz 노이즈 0.09s + sawtooth 190→70Hz 0.22s + sine 90→48Hz + square 420→260Hz 클릭 | **100ms** |

**마스터 규격**: `SOUND_MASTER_VOLUME = 0.45` · 마스터 `GainNode` 1개 · 모든 음·노이즈는 `exponentialRampToValueAtTime(0.0001)` 페이드아웃 봉투 · 음소거 시 `gain = 0`(재생 중 꼬리음 즉시 차단).

---

## 커밋 (Ch.07-B)

| 순서 | 커밋 메시지 | 링크 | 내용 |
|---|---|---|---|
| 1 (본 구현) | `[Ch.07-B] Web Audio 효과음 엔진·음소거 토글 — sound.js 순수 합성·이벤트 7종 쿨다운·설정 토글 구현` | [`5e1d08c`](https://github.com/hancum12/dark-story-rpg/commit/5e1d08ce2815127868e88e6edf610a7b3d631cdc) | `game/sound.js`(신규) · `game/game.js` · `game/index.html` · `game/style.css` + 캡처 2장 — 6파일 +481/−4 |
| 2 (문서) | `[Ch.07-B] 7장-B 원고·개발 로그·README 정리` | 이 커밋 (`origin/main` HEAD) | `book/chapter-07.md`(`7.B`절) · `book/devlog-07.md`(`[Ch.07-B]`) · `README.md` 갱신 |

---

## 테스트 검증 결과 (Ch.07-B)

**환경**: 자체 호스팅 `python3 -m http.server` + Chromium(Playwright, headless), 모바일 에뮬레이션(터치)
**뷰포트**: 390×844 DPR 3 (Ch.01~06 회귀), 360×780 DPR 2 (Ch.07-A/B 본 검증·캡처)
**테스트 스크립트**: `/workspace/tmp/ch07b_test.py` (Ch.07-A 스위트 318항목 이식 + T27~T32 신규 42항목) · **캡처 스크립트**: `/workspace/tmp/ch07b_capture.py` (저장소에는 넣지 않음 — 문서에 결과만 기록)

### A. Ch.01~07A 회귀 318항목 — 의도적 기대값 변경 목록 (3곳) + 픽스처 1

기존 `ch07a_test.py`의 318항목을 그대로 이식했습니다. 아래 **3곳만** 기대값을 새 버전·스키마·측정 여유에 맞췄고, 항목 수(318)와 검증 의도는 그대로입니다. 또 현재 스키마 대표 세이브 픽스처 `rich` 에 새 필드 `"soundMuted": false` 를 더했습니다(아래 4번 — 단언문은 그대로).

| # | 항목 | 7장-A 기대값 | 7장-B 기대값 | 이유 |
|---|---|---|---|---|
| 1 | T1.1 타이틀 | `Ch.07-A` | `Ch.07-B` | 버전 표기 |
| 2 | T26.1 세이브 스키마 | 최상위 키 17개 | 최상위 키 **18개**(`soundMuted` 포함) | Ch.07-B 음소거 설정 필드 추가 (동료 항목 8키·시너지 키 없음 그대로) |
| 3 | T25.4 속도형 치명타 발생 시각 창 | 하한 **2200ms** | 하한 **2150ms** | 샘플러가 25ms 간격 폴링이라 실측이 2199~2225ms 사이에서 흔들린다(7장-A에서도 2224.5ms 로 간신히 통과). 규칙(2.55초 주기)은 그대로, 측정 여유만 50ms 넓힘 |
| 4 | (픽스처) T15·T18 `rich` 세이브 | `soundMuted` 없음 | `"soundMuted": false` 포함 | 현재 스키마 대표 픽스처 갱신 — 내보내기 JSON == localStorage 비교가 새 스키마에서도 성립. 단언문·의도 변경 없음 |

나머지 회귀 항목(T1~T26 중 위 3곳과 `rich` 픽스처를 쓰는 T15·T18 항목을 뺀 전부)은 **모두 그대로 통과**했습니다. 특히 `T17 [설정] 탭 요약 카드·열기 버튼` · `T20 미리보기(구버전 보정 5항목 유지 · 보정 없음)` · `T21 복원 적용` · `T26 #saveSheet 복원·초기화` 는 손대지 않고 통과했습니다.

### B. Ch.07-B 신규 42항목 (T27~T32)

| 묶음 | 검증 항목 (수) | 방법 | 결과 |
|---|---|---|---|
| **T27. 엔진 단위 — 가짜 AudioContext + 가짜 시계 (9)** | 이벤트 7종·쿨다운 표(`hit 80 · crit 120 · capture_ok 120 · capture_fail 120 · level_up 200 · skill 100 · heal 100`)·마스터 볼륨 0.45·`DS.sound` API 공개 · 쿨다운 표 복사본(반환값 변조 무영향) | `DSSound` · `DS.sound` | 통과 |
| | **미지원** `AudioContext: null` — `unlock()` false · 7종 `play()` 모두 false · 예외 0 · `hasContext=false` · `ctxState=none` · `gain=null` · `skippedNoCtx 8` · `unknown 1(null)` · `calls 9` | 단위 | 통과 |
| | **suspended** — `unlock()` 이 `resume()` 1회 · 그 상태 `play()` 는 조용히 스킵(`played 0` · `skippedSuspended 1` · `lastSkip=suspended`) · resume 넛지 누적 2회 · running 된 뒤 재생 성공(`played 1` · gain 0.45) | 단위 | 통과 |
| | **마스터 GainNode 음소거** — 켜짐 gain 0.45 → 7종 재생(played 7 · perEvent 각 1 · lastEvent `skill`) → `setMuted(true)` 즉시 gain 0 → 7종 모두 차단(played 유지 · skippedMuted 7) → `resetStats` 뒤에도 7회 차단 → `setMuted(false)` gain 0.45 복원 · 재생 재개 | 단위 | 통과 |
| | **쿨다운 경계 정확** — 7종 각각 `cd-1ms 차단(false)` · `정확히 cd 재생(true)` (가짜 시계) · 같은 시각 서로 다른 이벤트 7종 동시 true · `flame` 변형 skill 재생 · skippedCooldown 7 · played 22 · perEvent `skill 4` 나머지 3 | 단위 | 통과 |
| | **합성·페이드아웃** — 컨텍스트 1회 생성 · 8회 재생(7종+flame) 모두 true · oscillator 33개 `start 36 = 33+노이즈3` / `stop 36` 짝 · GainNode 봉투 36개 모두 `exponentialRampToValueAtTime(0.0001)` · GainNode 총 37(봉투 36+마스터 1) · 마스터 `set:0.45` · 노이즈 버퍼 3·필터 3 | 단위 | 통과 |
| | **예외 안전** — 모르는 이벤트(`nope`·`undefined`·`''`) → false·unknown 3·played 0 · `AudioContext` 생성이 throw 하는 고장 환경도 unlock false·play false·예외 0·gain null | 단위 | 통과 |
| | **stats 스냅샷 복사본** — 반환값 변조가 엔진 내부·실제 `DS.sound` 에 영향 없음 | 단위 | 통과 |
| | 콘솔/페이지 에러 0건 | — | 통과 |
| **T28. 실브라우저 — 비차단·첫 제스처 잠금 해제·미지원 환경 (5)** | 제스처 전(hasContext=false · ctxState=none · gain=null)에도 자동 사냥 진행: 1.7초 안에 머드 골렘 145→125 로그 · played 0 · skippedNoCtx ≥1 · 직접 `play('hit')` 도 false(no throw) | 실브라우저 | 통과 |
| | 첫 탭(전투 창 클릭)에서 잠금 해제: `hasContext=true` · `ctxState=running` · `gain≈0.45` · 클릭 공격이 `hit`/`crit` 로 실제 재생(played ≥1 · lastEvent ∈ hit/crit) · 125→105 | 실브라우저 | 통과 |
| | 잠금 해제 뒤 자동 사냥 계속 → 1.5초 뒤 played 증가 · `sum(perEvent) == played` · 로그 누적 · 에러 0 | 실브라우저 | 통과 |
| | **미지원 브라우저**(`window.AudioContext = undefined`) — `unlock()` false · hasContext false · gain null · played 0 · skippedNoCtx ≥1 · 예외 0 · 자동 사냥 145→125 | 실브라우저 | 통과 |
| | 미지원 환경에서도 전투 창 탭·자동 사냥 계속(125 미만으로 감소) · played 0 유지 · skippedNoCtx 증가 · 에러 0 | 실브라우저 | 통과 |
| **T29. `[설정]` 토글 한 줄 · 즉시 Gain 반영 · 저장/재로드 (7)** | 토글 행이 패널 본문 안 · 수동 저장/초기화 바로 아래·통계 위 · 라벨 `효과음(SFX)` · `켜짐`(role=switch · aria-checked=true · is-on) · 행 높이 **28px**(24~34) 한 줄(중심선 일치·nowrap·넘침 0) · 패널 가로 넘침 0 · 문서 스크롤 0 · Ch.07-A 세이브(키 없음) 기본 켜짐 · 제스처 뒤 running · gain 0.45 | DOM·rect | 통과 |
| | Ch.07-A 구버전 세이브를 불러와 수동 저장 → localStorage 에 `soundMuted:false` 기록(최상위 18키) | 저장값 | 통과 |
| | 토글 클릭(켜짐→꺼짐): heal 꼬리음(0.55초) 재생 중(play true)이어도 마스터 gain 즉시 **0** · muted true · localStorage `soundMuted:true`(18키) · 버튼 `꺼짐`(aria-checked=false · is-on 해제) · 토스트 `효과음: 꺼짐` · 행 높이 그대로 28px | DOM·저장값 | 통과 |
| | 음소거 중 7종 모두 차단: play 전부 false · played 변화 없음 · skippedMuted 7 증가 · gain 0 유지 | 엔진 상태 | 통과 |
| | 토글 다시 클릭(꺼짐→켜짐): gain 0.45 복원 · muted false · localStorage `soundMuted:false` · `켜짐`(aria-checked=true · is-on) · 토스트 `효과음: 켜짐` · `play('hit')` 즉시 true | DOM·저장값 | 통과 |
| | 재로드 유지: 새로고침 직후(제스처 전) muted true · hasContext false · gain null · 저장값 true → [설정] 탭 탭(제스처)에서 컨텍스트 생성됐지만 gain 0 · 토글 `꺼짐` · play false | reload | 통과 |
| | 콘솔/페이지 에러 0건 | — | 통과 |
| **T30. `#saveSheet` 왕복 — soundMuted 보존·구버전·타입 오류 (7)** | 음소거 상태 내보내기 JSON 에 `soundMuted:true` 포함(18키) · 엔진 gain 0 · muted true | 내보내기 | 통과 |
| | 내보낸 JSON 왕복 미리보기: 유효 · `보정 없음` · 보정 목록 0줄 · 미리보기 줄 구성 그대로(`레벨·골드·동료·현재 층`) · [복원 적용] 활성 | 미리보기 | 통과 |
| | 복원 적용 → `soundMuted:true` 보존: localStorage true · 엔진 muted · gain 0 · 시트 닫힘 · 토글 `꺼짐`(aria false · is-on 해제) | 복원 | 통과 |
| | Ch.07-A 구버전 JSON(`soundMuted` 키 없음) 미리보기: 유효 · `보정 없음` · 보정 목록 0줄 · 미리보기 본문에 `soundMuted`/`누락` 문구 없음(노이즈 0) · [복원 적용] 활성 | 미리보기 | 통과 |
| | 구버전 복원 → `soundMuted:false` 자동 보정: localStorage false(18키) · muted false · gain 0.45 · Lv.4 · 222 G · 토글 `켜짐` | 복원 | 통과 |
| | `soundMuted:"yes"` 타입 오류 → 실시간 검증 오류 한 줄(`soundMuted` 포함 · `.err`) · 미리보기 숨김 · [복원 적용] 비활성 · 기존 세이브 그대로(Lv.4 · 222 G · false) | 검증 | 통과 |
| | 콘솔/페이지 에러 0건 | — | 통과 |
| **T31. 실제 게임 동작 → 이벤트 매핑 7종 (10)** | 무대: 머드 골렘 145/145 · 제스처 전 played 0 · muted false | DOM | 통과 |
| | 기사 일반 타격(20 데미지) → `hit` 1회 · lastEvent `hit` · 145→125 | 실플레이 | 통과 |
| | 기사 치명타(rand 0.01 · 29 데미지) → `crit` 1회 · lastEvent `crit` · `hit` 그대로 1(치명타는 hit 대신 crit) · 125→96 | 실플레이 | 통과 |
| | 강타(45 데미지) → `skill` 1회 · lastEvent `skill` · 96→51 | 실플레이 | 통과 |
| | 치유의 숨결(120→186) → `heal` 1회 · lastEvent `heal` · played 4 · 에러 0 | 실플레이 | 통과 |
| | 슬라임 두 대(21+21) → 3/45(6.7%) · 포획 버튼 `is-ready` · `hit` 2회 | 실플레이 | 통과 |
| | 포획 성공(rand 0.01 < 0.755) → `capture_ok` 1회 · lastEvent `capture_ok` · 동료 1마리 | 실플레이 | 통과 |
| | 재등장 독버섯(62 HP · 합류 슬라임 보너스 +2 → 기사 공격력 23) 두 대 → 16/62(25.8%) · 포획 버튼 `is-ready` · `hit` 4회 누적 | 실플레이 | 통과 |
| | 포획 실패(rand 0.99 > 0.533) → `capture_fail` 1회 · lastEvent `capture_fail` · 동료 1 유지 · 토스트 `포획 실패` · 에러 0 | 실플레이 | 통과 |
| | Lv.5 exp 94/95 에서 강타로 슬라임 처치 → `skill` 다음 `level_up`(lastEvent `level_up` · perEvent 각 1 · played 2) · Lv.6 · exp 14/110 | 실플레이 | 통과 |
| **T32. soundMuted:true 세이브 자동 전투 (4)** | 로드 직후(제스처 전): muted true · hasContext false · gain null · played 0 · 머드 골렘 145/145 | 저장값 | 통과 |
| | 제스처 전 1.5초 자동 전투: 첫 자동 공격(화염 베기 · 파티 보너스 포함 81 데미지) 모두 차단(played 0 · skippedMuted ≥1 · skippedNoCtx 0) · 전투 진행(145→64) | 실브라우저 | 통과 |
| | 전투 창 탭(제스처) → 컨텍스트는 생성되지만 음소거 세이브라 마스터 gain 0: hasContext true · running · gain 0 · muted true · played 0 유지 · 탭 공격 진행(64→40) | 실브라우저 | 통과 |
| | 3.4초 더 자동 전투(기사+동료 2): played 0 유지 · 모든 호출이 skippedMuted(calls==skippedMuted ≥4 · 쿨다운 스킵 0) · gain 0 유지 · 게임 정상 진행(처치·드롭·다음 몬스터) · 에러 0 | 실브라우저 | 통과 |

**합계: 360 / 360 통과 (회귀 318 + 신규 42) · 콘솔/페이지 에러 0건**

**캡처 (모두 360×780 · DPR 2 = 720×1560 px, `assets/`)** — 파일 크기는 아래 표 참고

| 파일 | 크기 | 내용 |
|---|---|---|
| `ch07b-settings-sound.png` | 348,488 B | `[설정]` 탭 — 수동 저장·초기화 아래 **효과음(SFX) `● 켜짐`**(금빛 · aria-checked=true) 한 줄, Lv.5 · 310 G · 처치 12 · 포획 성공 5 · 마지막 저장 14:12:00 |
| `ch07b-settings-sound-off.png` | 350,954 B | 토글 클릭 직후 — **`● 꺼짐`**(보라 회색) + 토스트 `효과음: 꺼짐`, 마스터 gain 0 · `soundMuted:true` 저장. 전투 이펙트가 끼지 않도록 자동 사냥 OFF 세이브로 새로 열어 캡처 |

---

## 수정 사항 (Ch.07-B 개발 중 잡은 문제)

| 번호 | 수정 전 | 수정 후 | 이유 |
|---|---|---|---|
| 1 | (테스트) T15.1b·T18.2 "내보내기 JSON == localStorage" 실패 | 대표 픽스처 `rich` 에 `"soundMuted": false` 추가 | 시드 세이브(17키)와 정규화된 현재 상태(18키)가 textarea↔저장소에서 한 키 달랐다. 픽스처를 현재 스키마로 맞추자 단언문은 그대로 통과 |
| 2 | (테스트) T25.4 속도형 치명타 시각이 2199.1ms / 2199.7ms 로 하한 2200ms 를 0.3~0.9ms 차로 실패 | 하한을 2150ms 로 50ms 완화 | 샘플러가 25ms 간격 폴링이라 2.55초 주기 실측이 2199~2225ms 로 흔들린다(7장-A에서도 2224.5ms 로 간신히 통과). 규칙·기대 의도는 그대로 |
| 3 | T27.2 음소거 세이브 테스트 세부: `resetStats` 가 카운터를 0으로 되돌려 확인 불가 | 테스트에서 `resetStats()` 제거, `calls 9` 기대 | 테스트 코드 실수 |
| 4 | T27.3 가짜 suspended 테스트가 `play()` 전에 `unlock()` 을 안 불러 `ctxState=none`·`skippedNoCtx` 로 실패 | 순서를 `unlock()` → `play()`(스킵) → state=running → `play()`(성공) 으로 수정 | 설계상 AudioContext 는 `unlock()` 에서 처음 만들어진다 — 제스처 전 호출은 `noctx`, 컨텍스트가 있는데 suspended 일 때가 `suspended` 스킵 |
| 5 | T27.6 `created` 가 0 · 페이드 봉투 개수 기대 33 | 가짜 AC 생성자에서 `created` 증가 · 봉투 개수 36(음 33+노이즈 3) | 노이즈 GainNode 도 같은 `exp:0.0001` 페이드 봉투를 쓴다 |
| 6 | T28.1 `'데미지' in logs[0]` 이 거짓(0번 로그가 강적 등장 로그) | `any('데미지' in l …)` | 로그 첫 줄은 "머드 골렘이(가) 모습을 드러냈다. 강적이다!" |
| 7 | T28.5 미지원 환경 탭 뒤 HP 기대 `105/145` → 실측 `85/145`(자동 공격 1회 더) | "125 미만이면 통과"로 확인 | 탭 시각에 따라 자동 공격 횟수가 1회 달라질 수 있다 |
| 8 | T30.4 구버전 픽스처 `make_save` 에 `currentFloor`·`fxDensity` 까지 없어 "구버전 보정 1항목(누락 항목 2개: currentFloor, fxDensity)" 이 떴음 | `currentFloor`·`fxDensity` 를 가진 **Ch.07-A 풀 스키마**(`soundMuted` 만 없음)로 픽스처 수정 → `보정 없음` | 검증 대상은 "`soundMuted` 누락이 미리보기 노이즈를 만들지 않는다" |
| 9 | T31.7 독버섯 두 대 기대 `20/62` → 실측 `16/62` | 기대값 `16/62` · 설명 "포획으로 파티에 합류한 슬라임 보너스 +2 → 기사 공격력 23 → 23+23=46" | 포획 성공 시 슬라임이 파티에 자동 합류(파티 2마리 미만)해 기사 공격력이 21→23 으로 올랐다 — 게임 규칙이 맞고 테스트 계산이 틀렸다 |
| 10 | T32.2/3 HP 기대 82/63 → 실측 64/40 | 기대값 64/145 · 40/145, 설명 "파티 보너스 포함 81 데미지" | 같은 이유(편성 2마리 보너스 +6 → 기사 공격력 27) |
| 11 | T32.4 skippedMuted 기대 ≥6 → 실측 5 | `calls == skippedMuted ≥4` · `skippedCooldown == 0` 로 확인 | 3.4초 안에 자동 공격 1~2회·동료 2회·탭 공격 1회가 원소거돼 5회 |
| 12 | 캡처 `ch07b-settings-sound-off.png` 에 자동 공격(화염 참격·쿨타임 `7.9s`)이 끼어 지저분 | 꺼짐 캡처는 자동 사냥 OFF 세이브로 새 컨텍스트에서 다시 촬영 | 토글 `● 꺼짐` + 토스트만 깔끔하게 담기게 |

---

## 배운 점 · 메모 (Ch.07-B)

- **부수 기능은 실패해도 조용해야 한다** — `play()` 의 첫 다섯 관문(미지원·미초기화·suspended·음소거·쿨다운)이 모두 `false` 로 조용히 빠지고, 합성을 `safeCall` 로 감싸 `sfx()` 는 어떤 경우도 throw 하지 않는다. "소리 때문에 전투가 멈췄다"는 일이 구조적으로 불가능하다(T28.1·T28.4·T28.5).
- **AudioContext 는 제스처 안에서만** — 페이지 로드 시 만들면 모바일은 `suspended` 로 막아 두고 경고도 남긴다. document capture 단계의 `pointerdown`·`touchstart`·`click`·`keydown` 리스너 하나면 어떤 입력이든 먼저 `unlock()` 이 돈다.
- **"안 부르기"와 "Gain 0" 둘 다** — 호출을 차단하면 낭비가 없고, 마스터 Gain 을 0 으로 즉시 바꾸면 이미 울리는 꼬리음까지 끊긴다. 두 겹으로 두어 토글이 "즉시" 체감된다(T29.3).
- **소리가 게임의 난수를 먹으면 안 된다** — 노이즈도 고정 씨앗 LCG 로 생성해 `Math.random` 을 한 번도 쓰지 않는다. 덕분에 치명타·포획 판정을 고정 난수로 재현하는 기존 300여 항목이 소리 추가 뒤에도 그대로 통과했다.
- **설정 키 하나가 미리보기를 어지럽히지 않게** — `defaultState()` 에 필드를 더하면 구버전 세이브 미리보기의 `누락 항목` 목록이 길어진다. `soundMuted` 는 `saveCorrections()` 제외 목록에 넣어 화면은 그대로 두고, `normalizeSaveData()` 에서만 기본값 `false` 로 채운다(T30.4).
- **테스트 픽스처도 스키마의 일부** — 시드 세이브와 정규화 상태의 키가 다르면 "내보내기 == 저장소" 비교가 깨진다. 키를 더할 때는 픽스처·정규화·미리보기·`localStorage` 네 곳을 함께 본다.

---

## 모바일 테스트 피드백 (기태 · Ch.07-B)

| 번호 | 날짜 | 느낀 점 | 반영 |
|---|---|---|---|
| 1 | 2026-12-29 | (Ch.07-B 기능 전달 후 실기기 테스트 대기 중) | — |

---

## 다음 할 일 (Ch.07-B 뒤)

- [ ] **BGM** — 층별(클레이 숲 · 운디네 해안) 배경 음악 루프와 `[설정]` 볼륨/음소거(지금 `soundMuted` 토글은 효과음 전용 — BGM 도 같은 마스터 Gain 아래 둘지 검토)
- [ ] 효과음 피드백 반영 — 실기기에서 소리 크기(0.45)·음색·쿨다운(80/120/200ms)이 과하지 않은지 확인해 수치 조정
- [ ] **동료 HP·피격·쓰러짐** (지금은 기사만 맞고 동료는 무적)
- [ ] 가방에서 **장비 비교**(현재 장비 vs 후보 장비 능력치 차이)
- [ ] 룬워드 조합 규칙(같은 룬 3개 → 새로운 룬워드)
- [ ] 3층 이후 던전·보스, 층별 첫 클리어 보상
- [ ] 시너지 확장 검토 — 새 역할(방어형·치유형) 추가 시 조합 표만 늘리면 되는 구조인지 확인
- [ ] 자동 포획 사용/끄기 옵션 검토(지금은 `S.auto` 하나로 함께 제어)
- [ ] GitHub Pages 켜기(폰에서 바로 열기) — 12-28 선택 카드 답 대기 중
- [ ] 기태님 실기기(Android) 테스트 피드백 반영 — 효과음 `[설정]` 토글 위치·한 줄 가독성·소리 체감
