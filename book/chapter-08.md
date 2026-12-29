# 8.A 몬스터 약점 · 브레이크 게이지 · 전술 스탠스 (Ch.08-A)

> 7장까지의 전투는 **어떤 스킬을 언제 써도 똑같은 숫자**가 나왔습니다. `강타`는 늘 2.2배, `화염 베기`는 늘 3.2배, 몬스터는 늘 같은 속도로 때렸고, 자동 사냥의 규칙도 **`HP 45% 이하 치유 → 화염 베기 → 강타`** 한 가지뿐이었습니다. 그래서 "이 몬스터에게는 무엇이 잘 듣는지", "자동 사냥을 조금 아끼게 하려면" 같은 **전술의 선택**이 없었지요.
>
> 이번 절(`Ch.08-A`)에서는 세 가지를 더합니다. ① 몬스터마다 **속성과 약점**을 두고, 기사·스킬·동료의 공격에 속성을 붙여 **약점 1.35배 · 일반 1.0배 · 비약점 0.85배**로 계산합니다. ② 적위에 **브레이크 게이지**를 두어, 기본 타격·동료·스킬(특히 `강타`·`화염 베기`)을 쌓아 **100%에 닿으면 4초짜리 `BREAK!`** — 그동안 받는 피해 **+30%**, 적 반격 주기는 **지연**됩니다. ③ 자동 사냥에 **전술 스탠스 3종(균형 · 보존 · 공세)** 세그먼트를 붙여, 치유 시점·스킬 소비·자동 포획 여부를 고를 수 있게 합니다.
>
> 중요한 결정 하나: **브레이크 중 포획 확률 보정은 넣지 않았습니다(+0%).** 포획 성공률 공식은 4장 이후 그대로이고, 브레이크는 "피해 +30% · 반격 지연"만 줍니다. 그래서 이번 장의 테스트는 브레이크 중에도 확률이 **원래 공식 그대로(0.44)** 인지 경계값으로 확인합니다.

![Ch.08-A 운디네 해안 - 2층 — 약점 배지 · 브레이크(BREAK!) · 로그 동기화](../assets/ch08a-weakness-break-battle.png)

<sub>▲ Ch.08-A `운디네 해안 - 2층` — 이름표 옆 **`약점 흙`** 배지, HP 바 아래 **얇은 브레이크 바**(가득 차 분홍으로 번쩍 = `.broken`), 이름표 위 **`BREAK!`** 배지, 붉은 `BREAK!` 팝업, 3줄 로그의 **`[브레이크] 운디네 정령 BREAK! 4초간 받는 피해 +30%`**, 포획 버튼은 `지금 포획 가능!` (360×780)</sub>

![Ch.08-A 전술 스탠스 — 3분할 세그먼트와 한 줄 요약 (보존 활성)](../assets/ch08a-stance-segments.png)

<sub>▲ Ch.08-A 전투 창 — 자동 사냥 버튼 바로 아래 **3분할 세그먼트 `균형` · `보존` · `공세`** 와 현재 스탠스의 **한 줄 요약**. 여기서는 **`보존`** 활성(하늘색) — `HP 55% 이하 선제 치유 · 강타 위주 · 자동 포획 보류`, 사냥 탭 규칙 안내도 보존 규칙으로 함께 바뀐다 (360×780)</sub>

---

## 학습 목표

- **규칙은 순수 모듈로 뺀다** — 속성 배율(`weakness.js`), 브레이크 게이지(`breakGauge.js`), 스탠스 정책(`stancePolicy.js`)을 DOM·게임 상태를 모르는 **순수 모듈**로 만들면, 게임 코드·UI·테스트가 **같은 함수**를 쓰게 되어 표기와 실제가 어긋나지 않는다.
- **배율은 한 줄로 계산한다** — `공격 속성 × 몬스터 상성표` 하나만 보고 `1.35 / 1.0 / 0.85` 를 돌려주는 함수 `weaknessMultiplier`(모듈에서는 `multiplier`)를 쓰면, 새 몬스터·새 스킬이 늘어도 전투식은 손대지 않는다.
- **"이미 쓰러진 대상"과 "임계값을 넘긴 일격"을 구분한다** — 게이지가 100%를 넘겨도 **처치 일격이면 브레이크는 걸리지 않는다**. 누적은 타격 뒤에, 대상이 살아 있을 때만 한다.
- **360×780의 세로 예산을 지킨다** — 스탠스 줄(41px)과 약점 배지·브레이크 바를 넣느라 **패널 높이(24dvh→21dvh)와 820px 이하 스프라이트(25vw)**를 조금 줄여, 새 요소를 더해도 문서 스크롤·겹침이 0이 되게 맞춘다.

---

## 8.A.1 이 절을 마치면 할 수 있는 것

| 할 수 있는 것 | 어디서 확인하나요? |
|---|---|
| 속성 4종(`physical` 물리 · `fire` 화염 · `water` 수 · `earth` 대지)과 **약점 1.35x · 일반 1.0x · 비약점 0.85x** 배율이 계산된다 | `DS.Weakness.multiplier(attr, monsterId)` · `verdict(attr, id)` → `'weak'` / `'neutral'` / `'resist'` |
| 몬스터마다 **약점 배지 1개**가 이름표 옆에 보인다 — 슬라임·산호 게·운디네·심연 해마 `약점 흙`, 독버섯·숲 늑대·머드 골렘 `약점 불` | `#monWeakBadge` (`data-attr` · 배지 문구는 `DS.Weakness.badgeOf(id).label`) |
| 기사 기본 타격=`physical` · `강타`=`physical` · `화염 베기`=`fire` · 동료 공격=**그 몬스터의 속성** | `DS.Weakness.attributeForHit(kind)` · `companionAttribute(monsterId)` |
| 약점을 맞히면 **데미지 ×1.35 · 게이지 ×1.5 · 로그 `[약점]` · 팝업 `.popup.weak` · `break_hit` 소리**가 함께 난다 | `basicAttack()` · `useSkill()` · `companionAttack()` · `resolveWeakness()` |
| 비약점(저항)을 맞히면 **데미지 ×0.85 · 로그 `[비약점]` · 팝업 `.popup.resist`** | `weakSuffix()` · `popupKindFor()` |
| 적에게 **브레이크 게이지(0~maxBreak)** 가 쌓이고, 100%면 **`BREAK!` 상태 4초**(받는 피해 +30% · 반격 주기 지연)에 들어간다 | `DS.BreakGauge.accumulate()` · `triggerBreak()` · `endBreak()` · `renderBreak()` |
| 보스/네임드(`머드 골렘 ★` · `심연 해마 ★`)는 **maxBreak 160**, 일반 몹은 **100** | `DS.BreakGauge.maxBreakFor(def)` · `MAX_BREAK_BY_MONSTER` |
| 브레이크 중 **포획 확률 보정은 0%** — 기존 `0.35 + (0.35 - HP비율) × 0.9` 공식 그대로 | `DS.BreakGauge.captureBonus() === 0` · T35.7/35.8 경계값 검증 |
| 자동 사냥 **전술 스탠스 3종**을 세그먼트로 고르고, 한 줄 요약·사냥 탭 규칙이 즉시 바뀐다 | `#stanceSeg` (`[data-stance]`) · `#stanceSummary` · `#app[data-stance]` · `DS.StancePolicy` |
| 스탠스 선택은 세이브 **`tacticalStance`**(기본 `'balanced'`)로 저장·복원되고, Ch.01~07B 구버전 세이브도 호환된다 | `normalizeSaveData()` · `validateSaveData()` · `saveCorrections()` · 최상위 **19키** |
| `break_hit`(≥100ms) · `break_stun`(≥200ms) 소리 훅이 생기고, `soundMuted:true` 면 조용히 건너뛴다 | `DS.SOUND_EVENTS`(9종) · `DS.sound.stats().perEvent.break_stun` |

---

## 8.A.2 이번에 바꾼 파일

```text
dark-story-rpg/
├── game/
│   ├── weakness.js     ← (신규) 몬스터 약점 · 속성 상성 (순수 계산 모듈 — DS.Weakness)
│   ├── breakGauge.js   ← (신규) 브레이크 게이지 (순수 계산 모듈 — DS.BreakGauge)
│   ├── stancePolicy.js ← (신규) 자동 사냥 전술 스탠스 정책 (순수 모듈 — DS.StancePolicy)
│   ├── sound.js        ← 이벤트 9종으로 확장 — break_hit(쿨다운 100ms) · break_stun(200ms) 합성 레시피 추가
│   ├── index.html      ← 타이틀·메타 Ch.08-A, 약점 배지(#monWeakBadge) · 브레이크 바(#monBreakBar) · BREAK! 배지(#monBreakBadge)
│   │                       · 전술 스탠스 3분할 세그먼트(#stanceBar/#stanceSeg/#stanceSummary) 추가
│   │                       · data.js → sound.js → weakness.js → breakGauge.js → stancePolicy.js → game.js 순서 로드
│   ├── style.css       ← .weak-badge[data-attr] · .breakbar(.broken) · .break-badge · .stance-bar/.stance-seg/.stance-btn(.is-on)/
│   │                       .stance-summary · .popup.weak/.resist/.break + ::after · li.weak/.resist/.break
│   │                       · 몬스터 태그 146px · 패널 21dvh · 820px 이하 스프라이트 25vw
│   └── game.js         ← defaultState/검증/정규화/보정에 tacticalStance · 약점 배율·브레이크 게이지·스탠스 정책 연결
│                           (resolveWeakness · applyBreakOnHit · triggerBreak · endBreak · renderWeakBadge · renderBreak · renderStance · setStance)
│                           · autoAttack()/autoCaptureReady()/updateCaptureBtn() 스탠스 분기 · tick() 브레이크 타이머·반격 지연
│                           · DS.Weakness / DS.BreakGauge / DS.StancePolicy / DS.STANCE_IDS / DS.STANCE_RULES 공개
├── assets/
│   ├── ch08a-weakness-break-battle.png  ← 운디네 해안 - 2층 — 약점 배지 · BREAK! · 로그 동기화 (360×780 DPR 2)
│   └── ch08a-stance-segments.png        ← 3분할 스탠스 세그먼트 + '보존' 활성 한 줄 요약 (360×780 DPR 2)
└── book/
    ├── chapter-08.md   ← 지금 보고 있는 8.A 절
    └── devlog-08.md    ← 같은 번호의 개발 로그 ([Ch.08-A])
```

- 이번 절은 **한 개의 구현 커밋**(`5ee1d13`)과 **문서 커밋**으로 올렸습니다. 구현 커밋 SHA와 문서 커밋(`origin/main` HEAD)은 `devlog-08.md`의 커밋 표에 있습니다.
- 7장까지의 기능(전투·치명타 15%/1.6배·스킬 3종·동료 2마리·시너지 3종·포획 4상태 버튼·로그 `×N`·기록 시트·클램프·`lite`·`#saveSheet`·초기화 모달·효과음 7종·`soundMuted` 토글·Safe Area 56px)은 **그대로 두었습니다.** 약점·브레이크·스탠스는 기존 계산식 옆에 **배율 한 겹**을 곱하고, 자동 사냥의 분기 하나만 정책 모듈로 옮긴 것입니다.
- 세이브 스키마에는 **`tacticalStance` 한 키**만 늘었습니다(최상위 18키 → **19키**). 브레이크 게이지는 몬스터마다 새로 생겼다 사라지는 **전투 중 임시값**이라 저장하지 않습니다.

---

## 8.A.3 구현 기능

| 번호 | 기능 | 어디에 |
|---|---|---|
| 1 | 속성 4종 · 배율 상수(1.35 / 1.0 / 0.85) | `weakness.js` → `ATTRIBUTES` · `WEAK_MULT` · `NEUTRAL_MULT` · `RESIST_MULT` |
| 2 | 몬스터 상성표(속성·약점·비약점)와 약점 배지 정보 | `MONSTER_AFFINITY` · `badgeOf(monsterId)` |
| 3 | 공격 속성 판정 — 기본 타격/강타=물리 · 화염 베기=화염 · 동료=몬스터 속성 | `attributeForHit(kind)` · `companionAttribute(id)` |
| 4 | 약점/비약점 배율을 기본 타격·스킬·동료 공격에 곱함 | `resolveWeakness()` → `basicAttack()` · `useSkill()` · `companionAttack()` |
| 5 | 약점/비약점 로그 꼬리표·팝업 클래스·로그 색 | `weakSuffix()` · `popupKindFor()` · `logClassFor()` · `.popup.weak/.resist` |
| 6 | 브레이크 게이지 누적(기본 20 · 동료 14 · 강타 60 · 화염 50 · 약점 ×1.5) | `breakGauge.js` → `GAINS` · `gainFor(kind, weak)` |
| 7 | 100% 도달 → 4초 브레이크(피해 ×1.3 · 반격 주기 정지) · 종료 시 게이지 초기화 | `accumulate()` · `triggerBreak()` · `endBreak()` · `tick()` |
| 8 | 보스/네임드 maxBreak 160 · 일반 100 | `MAX_BREAK_BY_MONSTER` · `maxBreakFor(def)` |
| 9 | 브레이크 중 포획 확률 보정 **없음(+0%)** | `CAPTURE_BONUS = 0` · `captureBonus()` — `tryCapture()` 공식 그대로 |
| 10 | 이름표 옆 약점 배지 1개 · HP 바 아래 얇은 브레이크 바 · BREAK! 배지 · 팝업·로그 | `#monWeakBadge` · `#monBreakBar` · `#monBreakBadge` · `.popup.break` · `li.break` |
| 11 | 자동 사냥 전술 스탠스 3종(균형·보존·공세) 정책 | `stancePolicy.js` → `decideAutoAction(ctx)` · `shouldAutoCapture(stance, ctx)` |
| 12 | 전투 화면 3분할 세그먼트 + 현재 스탠스 한 줄 요약 + 사냥 탭 규칙 안내 연동 | `#stanceBar` · `#stanceSummary` · `renderStance()` · `setStance()` · `panelHunt()` |
| 13 | 효과음 훅 `break_hit`(100ms) · `break_stun`(200ms) — `soundMuted` 가드 그대로 | `sound.js` → `synthBreakHit/Stun()` · `SOUND_EVENTS`(9종) |
| 14 | 세이브 `tacticalStance` 정규화·검증·미리보기 무보정·왕복 보존 | `defaultState()` · `SAVE_KNOWN_KEYS` · `validateSaveData()` · `normalizeSaveData()` · `saveCorrections()` |

---

## 8.A.4 속성·약점 상성 — `game/weakness.js`

### (1) 속성 4종과 배율

| 속성 | 정식 이름 | 배지 한 글자 | 강한 상대(약점 1.35x) | 약한 상대(비약점 0.85x) |
|---|---|---|---|---|
| `physical` | 물리 | 물리 | 몬스터 표에 명시된 경우만(숲 늑대) | 몬스터 표에 명시된 경우만(숲 늑대) |
| `fire` | 화염 | 불 | **대지** (`earth`) | **수** (`water`) |
| `water` | 수 | 물 | **화염** (`fire`) | **대지** (`earth`) |
| `earth` | 대지 | 흙 | **수** (`water`) | **화염** (`fire`) |

세 속성은 **화염 → 대지 → 수 → 화염** 사이클을 이룹니다. 불은 흙(대지)을 태우고, 흙은 물을 막고, 물은 불을 끕니다. `physical`(물리)은 상성 사이클 밖의 **기본 속성**이라, 몬스터 표에 `weakTo`/`resist`로 적어 둔 경우(숲 늑대 = 물리 0.85x)에만 배율이 달라지고 나머지는 늘 1.0x입니다.

### (2) 몬스터 상성표

| 몬스터 | 속성(동료가 되면 공격 속성) | 약점 (1.35x) | 비약점 (0.85x) | 이름표 배지 |
|---|---|---|---|---|
| 슬라임 `slime` | 수 `water` | **대지 `earth`** | 화염 `fire` | `약점 흙` |
| 독버섯 `mushroom` | 대지 `earth` | **화염 `fire`** | 수 `water` | `약점 불` |
| 숲 늑대 `wolf` | 물리 `physical` | **화염 `fire`** | 물리 `physical` | `약점 불` |
| 머드 골렘 ★ `mudgolem` | 대지 `earth` | **화염 `fire`** | — | `약점 불` |
| 산호 게 `crab` | 수 `water` | **대지 `earth`** | 화염 `fire` | `약점 흙` |
| 운디네 정령 `undine` | 수 `water` | **대지 `earth`** | 화염 `fire` | `약점 흙` |
| 심연 해마 ★ `seahorse` | 수 `water` | **대지 `earth`** | 화염 `fire` | `약점 흙` |

- **왜 이렇게 짰나요?** 1층 `클레이 숲`에서 기사의 두 공격(물리 `강타`·화염 `화염 베기`)이 갈리도록 했습니다. 독버섯·숲 늑대·머드 골렘에게는 **화염 베기가 1.35배**, 슬라임에게는 **화염 베기가 0.85배**(물이 불을 끈다)이고 대신 **대지 속성 동료**(독버섯·머드 골렘을 포획해 편성)의 공격이 슬라임에게 1.35배가 됩니다. 2층은 산호 게만 화염 약점, 운디네·심연 해마는 **대지 약점**이라 대지 동료를 데려가는 것이 유리합니다.
- **전수 28쌍(4속성 × 7몬스터)**에서 나오는 값은 `1.35` 7쌍 · `0.85` 6쌍 · `1.0` 15쌍 뿐입니다(T33.2).

### (3) 모듈 코드 — 규칙 표와 순수 함수

```js
var WEAK_MULT = 1.35;
var NEUTRAL_MULT = 1.0;
var RESIST_MULT = 0.85;

var ATTRIBUTES = {
  physical: { id: 'physical', label: '물리', short: '물리' },
  fire:     { id: 'fire',     label: '화염', short: '불' },
  water:    { id: 'water',    label: '수',   short: '물' },
  earth:    { id: 'earth',    label: '대지', short: '흙' }
};

var BASIC_ATTRIBUTE = 'physical';
var SKILL_ATTRIBUTES = { strike: 'physical', flame: 'fire' };

var MONSTER_AFFINITY = {
  slime:    { element: 'water',    weakTo: 'earth', resist: 'fire' },
  mushroom: { element: 'earth',    weakTo: 'fire',  resist: 'water' },
  wolf:     { element: 'physical', weakTo: 'fire',  resist: 'physical' },
  mudgolem: { element: 'earth',    weakTo: 'fire',  resist: null },      // ★ 네임드
  crab:     { element: 'water',    weakTo: 'earth', resist: 'fire' },
  undine:   { element: 'water',    weakTo: 'earth', resist: 'fire' },
  seahorse: { element: 'water',    weakTo: 'earth', resist: 'fire' }     // ★ 네임드
};

/* 속성 × 몬스터 → 피해 배율 (1.35 / 1.0 / 0.85) — 순수 함수 */
function multiplier(attribute, monsterId) {
  var a = affinityOf(monsterId);
  if (!a || !ATTRIBUTES[attribute]) return NEUTRAL_MULT;
  if (a.weakTo && a.weakTo === attribute) return WEAK_MULT;
  if (a.resist && a.resist === attribute) return RESIST_MULT;
  return NEUTRAL_MULT;
}
```

`game/weakness.js`는 `(function (global) { ... })(typeof window !== 'undefined' ? window : this)` 꼴의 IIFE로 감싸 `window.DSWeakness` 와 `window.DS.Weakness` 를 동시에 노출합니다. **DOM·게임 상태(S)·`data.js` 를 전혀 읽지 않습니다.**

```html
<script src="data.js"></script>
<!-- Ch.07-B: Web Audio 효과음 엔진(외부 음원 없음 · game.js 보다 먼저 로드) -->
<script src="sound.js"></script>
<!-- Ch.08-A: 순수 계산 모듈 — 약점·상성 / 브레이크 게이지 / 전술 스탠스 정책 (game.js 보다 먼저 로드) -->
<script src="weakness.js"></script>
<script src="breakGauge.js"></script>
<script src="stancePolicy.js"></script>
<script src="game.js"></script>
```

### (4) 게임 코드에서 쓰는 법 — `resolveWeakness` 한 줄

`game.js`는 공격 속성과 현재 몬스터만 넘겨 배율·약점 여부를 받습니다. **기본 타격·스킬·동료 공격 셋 다 같은 헬퍼**를 씁니다.

```js
/* 공격 속성 × 현재 몬스터 → { mult, weak, verdict } */
function resolveWeakness(attribute, m) {
  if (!Weakness || !m || !attribute) return { mult: 1, weak: false, verdict: 'neutral' };
  var mult = Weakness.multiplier(attribute, m.id);
  return { mult: mult, weak: mult > Weakness.NEUTRAL_MULT, verdict: Weakness.verdict(attribute, m.id) };
}
function weakSuffix(wk) {
  if (wk.weak) return ' [약점]';
  if (wk.verdict === 'resist') return ' [비약점]';
  return '';
}
```

데미지 식은 기존 식에 **`* wk.mult * breakDamageMult(m)`** 두 배율만 곱한 모양 그대로입니다.

```js
var wk = resolveWeakness(Weakness ? Weakness.attributeForHit(sk.id) : 'physical', m);
var raw = st.atk * mult * (0.92 + Math.random() * 0.18) * (crit ? CRIT_MULT : 1) * wk.mult * breakDamageMult(m);
var dmg = Math.max(1, Math.round(raw - m.def.def * 0.5));
```

- **로그**: 약점이면 문장 끝에 ` [약점]`, 비약점이면 ` [비약점]` 이 붙습니다 — 예: `화염 베기! 머드 골렘에게 90 데미지! [약점]`, `화염 베기! 슬라임에게 66 데미지! [비약점]`.
- **팝업**: `.popup.weak`(금빛 17px, `::after` 로 `약점` 꼬리표) · `.popup.resist`(파란 회색 14px, `비약점`) · 치명타+약점은 `.popup.crit.weak` — **치명타의 26px·`critPop` 모션을 그대로 유지**하고 색만 금빛으로 맞춥니다.
- 동료 공격은 `Weakness.companionAttribute(c.monsterId)` 로 그 몬스터의 속성을 씁니다 — 파티에 **독버섯(대지)** 이 있으면 슬라임에게 `[동료] 독버섯(Lv.1)이 8 데미지! [약점]` 이 뜹니다(T34.7).

---

## 8.A.5 브레이크 게이지 — `game/breakGauge.js`

### (1) 수치 표

| 항목 | 값 | 설명 |
|---|---|---|
| `maxBreak` — 일반 몹 | **100** | 슬라임·독버섯·숲 늑대·산호 게·운디네 정령 |
| `maxBreak` — ★ 네임드 | **160** | `MAX_BREAK_BY_MONSTER = { mudgolem: 160, seahorse: 160 }` (표에 없어도 `elite:true` 면 160) |
| 누적 — 기사 기본 타격 | **20** | `GAINS.basic` |
| 누적 — 동료 공격 | **14** | `GAINS.companion` |
| 누적 — 강타 | **60** | `GAINS.strike` (스킬은 추가 브레이크) |
| 누적 — 화염 베기 | **50** | `GAINS.flame` (스킬은 추가 브레이크) |
| 약점 적중 보너스 | **×1.5** (반올림) | 20→30 · 14→21 · 60→90 · 50→75 (`WEAK_GAIN_BONUS = 1.5`) |
| 브레이크 지속 | **4000ms (4초)** | `BREAK_MS` |
| 브레이크 중 받는 피해 | **×1.3 (+30%)** | `BREAK_DAMAGE_AMP = 1.3` |
| 브레이크 중 적 반격 | **주기 지연(타이머 정지)** | `tick()` 이 `RT.acc.mon` 을 올리지 않는다 · `triggerBreak()` 에서 `RT.acc.mon = 0` |
| 브레이크 중 포획 확률 보정 | **0 (+0%)** | `CAPTURE_BONUS = 0` — 기존 공식 유지 |

> **왜 이 수치인가요?** `강타` 60 · `화염 베기` 50 은 **게이지의 절반 이상**이라 "스킬을 아껴서 브레이크 직전에 털어 넣는다"는 타이밍이 생깁니다. 일반 몹(100)은 화염 약점이면 `화염 베기`(75)+기본 타격(20)+동료(21) 정도로, 아니면 `강타`(60)+기본 20×2 로 3~4대 안에 한 번 브레이크를 볼 수 있습니다. ★ 네임드(160)는 일반 몹보다 **1.6배**라 "강타 2회+화염 1회(60+60+75=195, 3타)"처럼 **스킬을 모아 써야** 차이가 납니다 — T33.5 에서 필요 타격 수(일반 강타 2회 vs ★ 3회 · 기본 5회 vs 8회)로 확인합니다.

### (2) 상태 전이

```text
[평소] gauge 0 .. maxBreak-1
   │ 타격 적중 ① 기본 ② 동료 ③ 스킬 → gain(약점이면 ×1.5) 누적
   │ 단, 이 타격으로 몬스터가 쓰러지면 누적하지 않는다(applyBreakOnHit 의 RT.monster !== m 가드)
   ▼ gauge + gain ≥ maxBreak
[BREAK 4초] gauge = maxBreak · breakMs = 4000
   · 받는 피해 ×1.3
   · 적 반격 타이머 정지 (RT.acc.mon = 0, tick 에서 더하지 않음)
   · 로그 "[브레이크] 이름 BREAK! 4초간 받는 피해 +30%" · 팝업 BREAK! · BREAK! 배지 · 바 .broken · sfx break_stun
   · 이 동안의 타격은 게이지를 더 쌓지 않고, break_hit 소리가 추가로 난다
   ▼ breakMs ≤ 0
[해제] gauge = 0 · breakMs = 0 · 로그 "이름 브레이크 해제 — 게이지 초기화" · 반격 타이머 0 에서 재시작
```

### (3) 순수 함수

```js
function accumulate(gauge, gain, maxBreak) {
  var max = (typeof maxBreak === 'number' && maxBreak > 0) ? maxBreak : MAX_BREAK_NORMAL;
  var cur = Number(gauge);
  if (!isFinite(cur) || cur < 0) cur = 0;
  cur = Math.min(max, cur);
  var add = Number(gain);
  if (!isFinite(add) || add < 0) add = 0;
  if (cur >= max) return { gauge: max, broke: false };   // 이미 가득(브레이크 중) → 그대로
  var next = cur + add;
  if (next >= max) return { gauge: max, broke: true };    // 100% 도달!
  return { gauge: next, broke: false };
}
function damageMultiplier(breakMs) { return (Number(breakMs) > 0) ? BREAK_DAMAGE_AMP : 1.0; }
function advance(breakMs, dt) { /* 0 아래로 내려가지 않게 dt 만큼 감소 */ }
function delaysCounterattack(breakMs) { return Number(breakMs) > 0; }
```

### (4) 게임 루프 연결 — `tick()` · `triggerBreak()` · `endBreak()`

```js
if (RT.monster) {
  /* Ch.08-A: 브레이크 타이머 진행 — 종료되면 게이지 초기화·해제. 브레이크 동안 적 반격 주기는 멈춘다(지연) */
  if (RT.monster.breakMs > 0) {
    RT.monster.breakMs = BreakGauge.advance(RT.monster.breakMs, dt);
    if (RT.monster.breakMs <= 0) endBreak(RT.monster);
  }
  /* ... 동료 공격 · 자동 공격 · 자동 포획 ... */
  if (RT.monster) {
    if (!(RT.monster.breakMs > 0)) {
      RT.acc.mon += dt;
      if (RT.acc.mon >= RT.monster.def.interval) monsterAttack();
    }
  }
}
```

```js
function applyBreakOnHit(m, kind, weak) {
  if (!m || RT.monster !== m) return;          // 이미 쓰러진 대상!
  if (m.breakMs > 0) return;                   // 이미 브레이크 중이면 누적하지 않는다
  var gain = BreakGauge.gainFor(kind, weak);
  if (gain <= 0) return;
  var res = BreakGauge.accumulate(m.gauge, gain, m.maxBreak);
  m.gauge = res.gauge;
  if (res.broke) triggerBreak(m);
}
function triggerBreak(m) {
  m.gauge = m.maxBreak; m.breakMs = BreakGauge.BREAK_MS;
  RT.acc.mon = 0;                              /* 반격 타이머를 비우고 브레이크 동안 멈춘다 */
  sfx('break_stun');
  battleShake();
  pushLog('[브레이크] ' + m.def.name + ' BREAK! 4초간 받는 피해 +30%', 'break');
  popup('mon', 'BREAK!', 'break');
  renderBars();
}
function endBreak(m) {
  if (!m) return;
  m.breakMs = 0; m.gauge = 0; RT.acc.mon = 0;
  pushLog(m.def.name + ' 브레이크 해제 — 게이지 초기화', 'warn');
  renderBars();
}
```

- **처치 일격은 브레이크를 걸지 않는다** — `damageMonster()` 가 몬스터 HP를 0으로 만들면 `onMonsterDead()` 가 `RT.monster = null` 로 비웁니다. 그 뒤에 부르는 `applyBreakOnHit()` 은 첫 줄 `RT.monster !== m` 에서 걸러집니다. 게이지가 100%를 넘기는 5번째 기본 타격이 처치 일격이어도 `BREAK!` 는 뜨지 않습니다(T34.5).
- **새 몬스터와 함께 초기화** — `spawn()` 에서 `RT.monster = { id, def, hp, maxHp, gauge: 0, maxBreak: BreakGauge.maxBreakFor(def), breakMs: 0 }` 로 새로 만듭니다. 그래서 층 이동·재등장·불러오기 뒤에도 브레이크 상태가 섞이지 않습니다.

### (5) 포획 확률은 그대로 — 보정 0

`tryCapture()` 의 확률 식은 4장 이후 **한 글자도 바꾸지 않았습니다**.

```js
var chance = clamp(def.capture + (CAPTURE_LINE - ratio) * 0.9, 0.1, 0.95);
if (Math.random() < chance) { /* 성공 */ } else { /* 실패 */ }
```

- `DS.BreakGauge.CAPTURE_BONUS === 0` · `captureBonus() === 0`.
- 테스트 T35.7/35.8 은 **브레이크 중 25/100(확률 0.44)** 인 산호 게에게 `rand 0.439`(성공) 와 `rand 0.441`(실패) 를 각각 넣어 **경계값이 기존 공식과 정확히 같다**는 것을 보입니다. 만약 +15% 보정이 있었다면 확률이 0.59 가 되어 0.441 로도 성공했을 거예요.

---

## 8.A.6 자동 사냥 전술 스탠스 — `game/stancePolicy.js`

### (1) 스탠스 3종 규칙 표

| 스탠스 | 치유의 숨결 임계치 | 스킬 우선순위 | 일반 몹 화염 베기 | 자동 포획 (HP≤35%·그물 보유) | 한 줄 요약 |
|---|---|---|---|---|---|
| **균형** `balanced` (기본 · 4장-B 그대로) | HP **≤ 45%** | 치유 → **화염 베기** → 강타 → 기본 | 쓴다 | **한다** | `HP 45% 이하 치유 · 화염→강타 · 35% 그물 자동 포획` |
| **보존** `conserve` (MP 절약) | HP **≤ 55%** (선제) | 치유 → **강타 위주** (★네임드만 화염 허용) → 기본 | **아낀다(안 씀)** | **항상 보류** — 수동 클릭 대기(골드·그물 소모 0) | `HP 55% 이하 선제 치유 · 강타 위주 · 자동 포획 보류` |
| **공세** `aggressive` (딜·브레이크 극대화) | HP **≤ 30%** (지연) | 치유 → 약점 화염이면 **화염 먼저**, 아니면 **강타 먼저** → 기본 | 쓴다 | **한다** | `HP 30% 이하 치유 · 화염·강타 총력 · 35% 그물 자동 포획` |

> **공세의 "약점 화염이면 화염 먼저, 아니면 강타 먼저"** — 화염 베기는 약점을 맞히면 게이지가 75(50×1.5)로 가장 크고, 아니면 50 이라 강타(60)보다 작습니다. 그래서 공세는 `weakFlame`(몬스터가 화염 약점인가)을 보고 **브레이크 누적이 큰 쪽**을 먼저 씁니다. T37.7 에서 산호 게(약점 흙)에게 공세가 `강타` → `화염 베기` 순으로 쓰는 것을 확인합니다.

### (2) 순수 정책 함수

```js
function decideAutoAction(ctx) {
  /* ctx: { stance, hpRatio, elite(★ 여부), weakFlame, ready: { heal, flame, strike } } */
  var stance = normalizeStance(ctx.stance);
  var r = RULES[stance];
  var ready = ctx.ready || {};
  var hp = (typeof ctx.hpRatio === 'number' && isFinite(ctx.hpRatio)) ? ctx.hpRatio : 1;
  var action = 'basic';
  if (ready.heal && hp <= r.healLine) action = 'heal';
  else if (stance === 'conserve') {
    if (ctx.elite && ready.flame) action = 'flame';
    else if (ready.strike) action = 'strike';
    else action = 'basic';
  } else if (stance === 'aggressive') {
    if (ctx.weakFlame) action = ready.flame ? 'flame' : (ready.strike ? 'strike' : 'basic');
    else action = ready.strike ? 'strike' : (ready.flame ? 'flame' : 'basic');
  } else {
    if (ready.flame) action = 'flame';
    else if (ready.strike) action = 'strike';
    else action = 'basic';
  }
  return { action: action, stance: stance, healLine: r.healLine, autoCapture: r.autoCapture };
}
```

```js
function shouldAutoCapture(stance, ctx) {
  var r = RULES[normalizeStance(stance)];
  if (!r.autoCapture) return false;                    // 보존: 그물·골드·HP 와 무관하게 항상 false
  if (!ctx || !ctx.auto || ctx.dead || !ctx.monsterAlive) return false;
  if (!(Number(ctx.hpRatio) <= (ctx.captureLine || 0.35))) return false;
  if (Number(ctx.captureCd) > 0) return false;
  if (!(Number(ctx.netQty) > 0)) return false;
  return true;
}
```

### (3) 게임 코드는 정책을 **호출만** 한다

```js
function autoAttack() {
  if (RT.dead) return;
  var st = stats();
  var m = RT.monster;
  var decision = StancePolicy ? StancePolicy.decideAutoAction({
    stance: S.tacticalStance,
    hpRatio: S.hp / st.maxHp,
    elite: !!(m && m.def && m.def.elite),
    weakFlame: !!(m && Weakness && Weakness.isWeak(Weakness.attributeForHit('flame'), m.id)),
    ready: { heal: skillReady('heal', st), flame: skillReady('flame', st), strike: skillReady('strike', st) }
  }) : { action: 'basic' };
  var action = decision.action;
  if (action === 'heal' || action === 'flame' || action === 'strike') { RT.acc.player = 0; useSkill(action); return; }
  basicAttack();
}
```

- **보존의 자동 포획 보류**는 두 겹으로 막습니다. ① `autoCaptureReady()` 가 `StancePolicy.shouldAutoCapture()` 를 따라 항상 `false` ② 그래도 버튼은 **수동 클릭 대기 상태**(`.auto-wait .is-wait`, `35% 이하 가능`, 활성)로 보여 사용자가 직접 누르면 기존 규칙대로 그물 1개(또는 골드)로 포획됩니다. `updateCaptureBtn()` 의 `autoWaitNoNet` 조건에 `!stanceAutoCapture()` 를 더해, 보존에서는 **그물이 있어도** 대기 표시가 뜹니다.
- **균형은 4장-B 와 100% 같습니다** — 기존 `AUTO_HEAL_LINE = 0.45` · `화염 → 강타` · `autoCaptureReady` 조건을 그대로 `RULES.balanced` 로 옮겨 적었기 때문에, 기본 스탠스에서는 기존 자동 사냥 회귀 테스트가 전부 그대로 통과합니다.

---

## 8.A.7 전투 화면 UI — 약점 배지 · 브레이크 바 · 3분할 스탠스

### (1) 몬스터 이름표 마크업

```html
<div class="fighter monster" id="monFighter">
  <div class="unit-tag">
    <!-- Ch.08-A: 브레이크 중 강조 배지(이름표 위 모서리) -->
    <span class="break-badge" id="monBreakBadge" hidden>BREAK!</span>
    <div class="nameplate">
      <span class="who" id="monName">슬라임</span>
      <!-- Ch.08-A: 약점 배지 1개(이름표 옆) · 예: 약점 불 / 약점 흙 -->
      <span class="weak-badge" id="monWeakBadge" hidden></span>
      <span class="hptext" id="monHpText">45/45</span>
    </div>
    <div class="hpbar mon-hp"><i id="monHpFill" style="width:100%"></i></div>
    <!-- Ch.08-A: 얇은 브레이크 게이지 바 1줄 -->
    <div class="breakbar" id="monBreakBar" data-gauge="0" data-max="100"><i id="monBreakFill"></i></div>
  </div>
  ...
```

- 몬스터 이름표(`.monster .unit-tag`)는 이름 + 배지 + HP 글자를 한 줄에 담느라 **146px**(기사 태그는 116px 그대로)로 조금 넓혔고, 이름이 길면 `.who` 가 말줄임됩니다. 배지는 **1개만** — `약점 흙` / `약점 불` (한 글자 속성 이름, 8px 색 배지).
- 브레이크 바는 **4px 얇은 1줄**이고, `data-gauge` · `data-max` · `data-broken` · `data-break-ms` 를 함께 적어 CSS·테스트가 같은 값을 읽습니다. 가득 차면 `.broken`(분홍 테두리·발광·깜빡임)으로 바뀌고 `#monBreakBadge` 의 `hidden` 이 풀립니다.

### (2) 스탠스 세그먼트 마크업

```html
<div class="battle-controls"> ... 자동 사냥 ON / 포획 시도 ... </div>

<!-- Ch.08-A: 자동 사냥 전술 스탠스 — 3분할 세그먼트(균형 · 보존 · 공세) + 현재 스탠스 한 줄 요약 -->
<div class="stance-bar" id="stanceBar" role="group" aria-label="전술 스탠스">
  <div class="stance-seg" id="stanceSeg">
    <button type="button" class="stance-btn is-on" data-stance="balanced" aria-pressed="true">균형</button>
    <button type="button" class="stance-btn" data-stance="conserve" aria-pressed="false">보존</button>
    <button type="button" class="stance-btn" data-stance="aggressive" aria-pressed="false">공세</button>
  </div>
  <div class="stance-summary" id="stanceSummary" aria-live="polite">HP 45% 이하 치유 · 화염→강타 · 35% 그물 자동 포획</div>
</div>

<ul id="battleLog" ...></ul>
```

- 세 버튼은 `grid-template-columns: 1fr 1fr 1fr` 한 줄 · 높이 **23px**, 요약은 9.5px 한 줄(`white-space: nowrap; text-overflow: ellipsis`)이라 **스탠스 줄 전체가 41px** 입니다. 활성 색으로 스탠스를 구분합니다 — 균형 금빛 · 보존 하늘색 · 공세 주황빛.
- `setStance(id)` 는 `S.tacticalStance` 를 바꾸고 → `renderStance()` → `save()` → 사냥 탭이면 `renderPanel(true)` → 토스트 `전술 스탠스: 보존`.
- 사냥 탭의 규칙 안내(`#huntNote`)도 `StancePolicy.noteOf(stance)` 를 그대로 보여 줍니다 — 스탠스를 바꾸면 규칙 문단이 통째로 그 스탠스 규칙으로 바뀝니다.

### (3) 360×780 세로 예산 맞추기

스탠스 줄 41px이 새로 들어오면 전투 창(`#battle`)이 그만큼 좁아져 이름표·스프라이트·버튼·로그가 겹칠 수 있습니다. 그래서 **세 곳**을 조금 줄였습니다.

| 바꾼 것 | 이전 | 이후 | 이유 |
|---|---|---|---|
| `#panel` 높이 | `clamp(150px, 24dvh, 222px)` | `clamp(140px, 21dvh, 214px)` | 780px 에서 187→164px, 전투 창 282→306px 확보(패널 본문은 스크롤 가능) |
| `.battle-controls` 아래 여백 | `padding: 2px 0 4px` | `2px 0 2px` | 2px 절약 |
| 820px 이하 스프라이트 | `clamp(96px, 30vw, 134px)` | `clamp(84px, 25vw, 104px)` (760px 이하 80~98px) | 360×780 에서 108→90px. 이름표 38px + 스프라이트 90px + 여백이 fighters 153px 안에 들어온다 |

결과: 360×780 에서 `scrollHeight == innerHeight == 780` · `scrollWidth == innerWidth == 360` — **문서 스크롤 0**, 기존 겹침 0 검사(T1.8·T9.2)도 그대로 통과합니다.

---

## 8.A.8 효과음 훅 `break_hit` · `break_stun` — Ch.07-B 연동

`game/sound.js` 의 `SOUND_EVENTS` 를 7종 → **9종**으로 늘렸습니다. 두 이벤트 모두 **기존 `soundMuted` 가드·쿨다운·마스터 Gain 을 그대로 따릅니다**.

| 이벤트 | 언제 | 합성(Web Audio) | 쿨다운 |
|---|---|---|---|
| `break_hit` | **약점 적중** 타격, 또는 **브레이크 중** 아무 타격 | square 880→660Hz 80ms + triangle 1320Hz 60ms + sawtooth 220→110Hz 120ms + highpass 1400Hz 노이즈 60ms | **100ms** (≥100) |
| `break_stun` | **브레이크 발동**(`triggerBreak`) | sawtooth 660→520Hz 220ms + sawtooth 520→390Hz 240ms(90ms 뒤) + sine 1568Hz 200ms + triangle 2093Hz 260ms(120ms 뒤) + sine 110→55Hz 280ms + bandpass 2400→500Hz 노이즈 220ms | **200ms** (≥200) |

- `basicAttack` · `useSkill` · `companionAttack` 모두 `if (wk.weak || m.breakMs > 0) sfx('break_hit');` 한 줄을 거칩니다. 즉 **일반 타격(neutral)도 브레이크 중이면 `break_hit`** 이 납니다.
- `triggerBreak()` 에서 `sfx('break_stun')`.
- `soundMuted:true` 세이브에서는 두 훅 모두 `skippedMuted` 로 조용히 빠집니다(T38.1: `lastSkipEvent = break_stun`, `played 0` · `perEvent.break_stun 0` · T38.2: 브레이크 중 타격의 `break_hit` 도 0).
- 합성 개수(단위 테스트에서 확인): `break_hit` 음 3개 + 노이즈 1, `break_stun` 음 5개 + 노이즈 1. 기존 7종의 합성·쿨다운 경계 테스트(T27)는 9종 기준으로 기대값만 갱신해 전부 통과합니다.

---

## 8.A.9 세이브 스키마 `tacticalStance`

| 항목 | 내용 |
|---|---|
| 키 | `tacticalStance` — `'balanced'` · `'conserve'` · `'aggressive'` (기본 `'balanced'`) |
| 위치 | `defaultState()` 의 `soundMuted` 바로 아래 · 최상위 **19키** (`savedAt`·`soundMuted`·`tacticalStance` 포함) |
| 타입 검증 | `typeof data.tacticalStance !== 'string'` → 오류 문장 `전술 스탠스(tacticalStance) 항목의 타입이 올바르지 않습니다` |
| 정규화 | `d.tacticalStance = StancePolicy.normalizeStance(d.tacticalStance)` — 모르는 문자열·옛 세이브(없음)는 `'balanced'` |
| 구버전 미리보기 | `saveCorrections()` 의 `missing` 제외 목록에 `tacticalStance` 를 넣어 **Ch.01~07B 세이브 미리보기에 노이즈 0줄**(`보정 없음` 유지) |
| 모르는 값을 넣은 JSON | 미리보기 보정 목록에 `전술 스탠스 보정 (turbo → balanced)` 한 줄 |
| 적용 지점 | `applyState()` 에서 `renderStance()`, `init()` 에서 `renderStance()` — 불러오기·초기화·초기 로드 모두 |

```js
/* defaultState() */
soundMuted: false,
tacticalStance: 'balanced',   // Ch.08-A: 'balanced'(균형) | 'conserve'(보존) | 'aggressive'(공세)
/* normalizeSaveData() */
d.soundMuted = d.soundMuted === true;
d.tacticalStance = StancePolicy ? StancePolicy.normalizeStance(d.tacticalStance) : 'balanced';
```

브레이크 게이지(`gauge` · `breakMs` · `maxBreak`)는 몬스터마다 새로 만드는 `RT.monster` 필드라 **세이브에 들어가지 않습니다**.

---

## 8.A.10 순수 모듈을 콘솔에서 확인하기

브라우저 개발자 도구 콘솔에서 그대로 쳐 보면 됩니다(게임을 열면 `window.DS` 가 만들어져 있습니다).

```js
DS.Weakness.multiplier('fire', 'mudgolem')   // 1.35  (약점)
DS.Weakness.multiplier('fire', 'slime')      // 0.85  (비약점)
DS.Weakness.multiplier('physical', 'slime')  // 1     (일반)
DS.Weakness.badgeOf('slime')                 // { attr: 'earth', label: '약점 흙', fullLabel: '약점: 대지 (피해 ×1.35)', ... }

DS.BreakGauge.gainFor('flame', true)         // 75  (50 × 1.5 약점)
DS.BreakGauge.maxBreakFor({ id: 'mudgolem', elite: true })  // 160
DS.BreakGauge.accumulate(60, 60, 100)        // { gauge: 100, broke: true }
DS.BreakGauge.captureBonus()                 // 0  (브레이크 중 포획 보정 없음)

DS.StancePolicy.decideAutoAction({ stance: 'conserve', hpRatio: 0.5, ready: { heal: true, flame: true, strike: true } })
// { action: 'heal', stance: 'conserve', healLine: 0.55, autoCapture: false }
DS.StancePolicy.shouldAutoCapture('conserve', { auto: true, monsterAlive: true, hpRatio: 0.1, captureLine: 0.35, captureCd: 0, netQty: 9 })  // false
```

---

## 8.A.11 이번 절의 수치·규격 정리

| 구분 | 값 |
|---|---|
| 속성 | `physical` 물리 · `fire` 화염 · `water` 수 · `earth` 대지 (4종) |
| 배율 | 약점 **1.35x** · 일반 **1.0x** · 비약점 **0.85x** |
| 기사 공격 속성 | 기본 타격 = 물리 · 강타 = 물리 · 화염 베기 = 화염 · 치유의 숨결 = (없음) |
| 동료 공격 속성 | 그 몬스터의 `element` — 슬라임·산호 게·운디네·심연 해마 `water` · 독버섯·머드 골렘 `earth` · 숲 늑대 `physical` |
| 약점 배지 | `약점 흙` · `약점 불` (한 글자, 8px, 속성별 색) — 이름표 옆 **1개** |
| maxBreak | 일반 **100** · ★네임드 **160** (머드 골렘·심연 해마) |
| 게이지 누적 | 기본 **20** · 동료 **14** · 강타 **60** · 화염 베기 **50** · 약점 적중 **×1.5**(30/21/90/75) |
| 브레이크 | 지속 **4000ms** · 받는 피해 **×1.3** · 적 반격 **주기 정지** · 종료 시 게이지 **0** |
| 브레이크 중 포획 보정 | **0 (+0%)** — `CAPTURE_BONUS = 0` |
| 소리 훅 | `break_hit` 쿨다운 **100ms** · `break_stun` **200ms** (총 9종) |
| 스탠스 | `balanced` 균형(치유 45%) · `conserve` 보존(치유 55% · 화염 아낌 · 자동 포획 보류) · `aggressive` 공세(치유 30% · 약점 화염/강타 우선) |
| 세이브 | 최상위 **19키** (`tacticalStance` 추가) · 구버전 자동 `balanced` |
| 레이아웃(360×780) | 스탠스 줄 **41px**(세그먼트 23px + 요약 13px) · 몬스터 태그 **146px** · 브레이크 바 **4px** · 문서 스크롤 0 |

---

## 8.A.12 직접 해 보기

1. `game/weakness.js` 의 `MONSTER_AFFINITY` 에서 `slime` 의 `weakTo` 를 `'fire'` 로 바꿔 보세요. 슬라임에게 `화염 베기` 를 쓰면 로그에 `[약점]` 이 붙고 데미지가 1.35배가 됩니다. (되돌리려면 `'earth'` 로)
2. `game/breakGauge.js` 의 `GAINS.strike` 를 `60` → `30` 으로 줄이면 게이지가 천천히 차 오릅니다. 반대로 `maxBreak` 를 100→200으로 올리면 일반 몹도 ★처럼 오래 버팁니다.
3. 콘솔에서 `DS.BreakGauge.accumulate(50, 60, 100)` 을 쳐 보고, `{ gauge: 100, broke: true }` 가 나오는지 확인한 뒤 `accumulate(100, 60, 100)` 은 `broke: false`(이미 가득)인지 비교해 보세요.
4. `game/stancePolicy.js` 의 `RULES.conserve.healLine` 을 `0.55` → `0.7` 로 바꾸고 `보존` 스탠스로 자동 사냥을 켜 보세요. HP 70% 아래로 내려가면 바로 치유를 씁니다.
5. 브라우저 콘솔에서 `localStorage.setItem('dark_story_rpg_save_v1', JSON.stringify({ ...기존 세이브..., tacticalStance: 'turbo' }))` 를 넣고 새로고침 → 스탠스가 `균형` 으로 돌아오는지, `[설정] → 백업·복원 → 불러오기` 미리보기 보정 목록에 `전술 스탠스 보정 (turbo → balanced)` 이 뜨는지 확인해 보세요.

---

## 8.A.13 테스트 체크리스트 (휴대폰에서 직접 — 6가지)

- [ ] **약점 배지**: 몬스터 이름표 옆에 `약점 불`(독버섯·숲 늑대·머드 골렘) 또는 `약점 흙`(슬라임·산호 게·운디네 정령·심연 해마)이 **한 줄로** 보이고, 이름·배지·HP 글자가 겹치거나 줄바꿈되지 않는가?
- [ ] **약점 타격**: 머드 골렘에게 `화염 베기` → 로그 끝 `[약점]` · 금빛 팝업 `90 약점` · 데미지가 이전보다 크다(1.35배). 슬라임에게 `화염 베기` → 로그 `[비약점]` · 파란 팝업 · 데미지가 작다(0.85배).
- [ ] **브레이크**: 산호 게(2층)나 머드 골렘에게 `강타`·기본 타격을 3~5대 쌓으면 HP 바 아래 얇은 바가 차오르고, 100%에서 **`BREAK!` 팝업·`BREAK!` 배지·분홍 바·로그 `[브레이크] … 4초간 받는 피해 +30%`** 가 한꺼번에 뜨는가? 그 4초 동안 적이 때리지 않고, 내 타격 데미지가 1.3배로 보이며, 4초 뒤 게이지가 0으로 돌아가는가?
- [ ] **브레이크 중 포획**: 브레이크 중 HP 35% 이하에서 `포획 시도` — 성공 확률이 브레이크 전과 똑같이 `35% + (35%−HP비율)×0.9` 로 느껴지는가? (보너스 없음)
- [ ] **스탠스 전환**: 자동 사냥 버튼 아래 세그먼트에서 `보존` 을 누르면 하늘색으로 바뀌고 요약이 `HP 55% 이하 선제 치유 · 강타 위주 · 자동 포획 보류`, 사냥 탭 규칙 안내도 함께 바뀌는가? 새로고침 후에도 `보존` 이 유지되는가?
- [ ] **보존의 자동 포획 보류**: `보존` + 자동 사냥 ON + 그물 1개로 슬라임 HP를 35% 이하로 떨어뜨려도 **자동으로 포획되지 않고** 그물·골드가 그대로인가? 버튼을 직접 누르면 그때 포획되는가?
- [ ] **소리**: 약점 타격에서 맑게 튀는 `break_hit` 소리, 브레이크 발동에서 유리 깨지듯 내려가는 `break_stun` 소리가 나는가? `[설정] → 효과음 꺼짐` 으로 두면 두 소리 모두 나지 않고 전투는 그대로 돌아가는가?

---

## 8.A.14 자주 막히는 부분

| 증상 | 원인 | 해결 |
|---|---|---|
| 5대째 타격으로 게이지가 100%를 넘겼는데 `BREAK!` 가 안 뜬다 | 그 일격이 **처치 일격**이었다 | 정상입니다. `applyBreakOnHit()` 은 `RT.monster !== m`(이미 쓰러진 대상)이면 누적하지 않습니다 |
| 브레이크 4초 동안 적이 때리지 않는다 | 의도한 **반격 주기 지연** | `tick()` 이 브레이크 중 `RT.acc.mon` 을 더하지 않고, `triggerBreak()` 에서 타이머를 0으로 비웁니다. 해제 뒤 주기만큼 지나면 다시 공격합니다 |
| 보존 스탠스인데 머드 골렘(★)에게 `화염 베기` 를 쓴다 | 보존은 **일반 몹에서만** 화염 베기를 아낍니다 | ★네임드(`elite`)에게는 화염 베기를 허용합니다(강타가 쿨타임일 때). 일반 몹에서 아끼게 하려면 `RULES.conserve` 의 분기를 보세요 |
| 스탠스를 바꿨는데 예전 세이브를 불러오면 되돌아간다 | 불러온 세이브의 `tacticalStance` 가 적용된다 | 정상입니다. 세이브 시점의 스탠스가 함께 저장·복원됩니다 |
| 360×780에서 예전보다 스프라이트·패널이 조금 작다 | 스탠스 줄 41px을 넣기 위한 **세로 예산 조정** | `style.css` 의 `@media (max-height: 820px)` · `#panel` 의 `21dvh` 를 보세요(8.A.7 (3)표) |
| 콘솔에서 `DS.Weakness` 가 `undefined` | `weakness.js` 가 로드되지 않았다 | `index.html` 의 `<script src="weakness.js">` 순서(`sound.js` 뒤 · `game.js` 앞)를 확인하세요 |

---

## 8.A.15 자동 검증 결과 (Ch.08-A)

**환경**: 자체 호스팅 `python3 -m http.server` + Chromium(Playwright, headless), 모바일 에뮬레이션(터치)
**뷰포트**: 390×844 DPR 3 (Ch.01~06 회귀) · 360×780 DPR 2 (Ch.07~08 본 검증·캡처)
**테스트 스크립트**: `/workspace/tmp/ch08a_test.py` (Ch.07-B 스위트 360항목 이식 + T33~T38 신규 43항목) · **캡처 스크립트**: `/workspace/tmp/ch08a_capture.py` (저장소에는 넣지 않음)

- **합계: 403 / 403 통과 (기존 360 이식 + 신규 43) · 콘솔/페이지 에러 0건**
- 의도적 기대값 변경 **15곳 + 픽스처 1곳** — 전부 "약점 배율로 인한 실제 데미지 변화 · 스키마 19키 · 소리 이벤트 9종 · 타이틀" 때문이고 검증 의도는 그대로입니다. 자세한 표는 `devlog-08.md` 의 `### A.` 절.

| 묶음 | 검증 항목 (수) | 방법 | 결과 |
|---|---|---|---|
| **T33. 순수 모듈 단위 (9)** | Weakness 공개·속성 4종·배율 상수·속성 판정·동료 속성 / 28쌍 배율 전수(약점 7·비약점 6·일반 15) · 판정·모르는 값 / 약점 배지 7종 / BreakGauge 상수·maxBreak(일반 100·★160)·누적량(약점 ×1.5) / 누적·클램프·broke·필요 타격 수(2/3/5/8)·피해 배율·타이머·반격 지연·퍼센트·포획 보정 0 / StancePolicy 구조·정규화 / `decideAutoAction` 3스탠스 행렬 / `shouldAutoCapture` 행렬 / 에러 0 | 단위 | 통과 |
| **T34. 실브라우저 약점 배지·약점/비약점 타격 (8)** | 머드 골렘 무대(약점 불 배지·한 줄·태그 146px·바 4px·data-max 160·BREAK! 숨김·스크롤 0) / 기본 타격(물리 1.0x 20 · 게이지 20/160 · hit 1 · break_hit 0) / 화염 베기(약점 1.35x 90 · `[약점]` · `.popup.weak` · 게이지 +75=95 · break_hit 1) / 처치 일격(강타 45 ≥ 35 → 브레이크 없음 · break_stun 0) / **게이지 100% 넘기는 처치 일격**(슬라임 10×5: 4대 80 → 5대 처치, 브레이크 없음) / 슬라임 무대(약점 흙·data-max 100) / 동료 독버섯(대지) 약점 8 데미지 `[동료] … [약점]` · 게이지 41 / 화염 베기 vs 슬라임(비약점 0.85x 66 · `.popup.resist`) | 실브라우저 | 통과 |
| **T35. 브레이크 실전·해제·포획 보정 0 (8)** | 무대·직전(강타 21→79·기본 9→70 · 게이지 60→80) / 100% → BREAK!(로그·팝업·배지·`.broken` 100%·break_stun 1·61/100 불변) / 브레이크 중 기본 타격 9→12(×1.3) · break_hit · 1.9초 뒤에도 유지·기사 HP 100/100(반격 0) / 25/100 → 포획 버튼 `is-ready` · 여전히 브레이크 / **약 4초 뒤 해제**(해제 로그·게이지 0·배지 숨김·기사 HP 100/100) / 해제 뒤 반격 재개(100→89) / **포획 성공 경계 0.439 < 0.44**(성공 · 250 G · capture_ok · 바 초기화) / **실패 경계 0.441 ≥ 0.44**(실패 · 280 G · 생존) | 실브라우저 | 통과 |
| **T36. 전술 스탠스 UI·세이브 (8)** | 기본(자동 버튼 바로 아래·로그 위 3분할 세그먼트 · 균형 is-on · 같은 줄·균등 폭 · 요약 한 줄 · 스크롤 0) / 보존 클릭(요약·저장·토스트·사냥 규칙 갱신·높이 불변) / 공세 클릭 / 새로고침 유지 / `#saveSheet` 왕복(`tacticalStance:aggressive` 보존 · 보정 없음) / Ch.07-B 구버전 JSON(보정 없음 → `balanced` 자동 보정 19키) / 타입 오류(숫자 5 → 오류 한 줄·비활성) / 모르는 값 `turbo`(보정 목록 `전술 스탠스 보정 (turbo → balanced)` → `balanced`) | 실브라우저 | 통과 |
| **T37. 스탠스별 자동 사냥 동작 (8)** | 보존 · HP 80/188(42.6%): 치유 선제 → 강타 → 기본(화염 0건) · 130/188 · 35/100 / 보존 · 그물 1개 · 15/45: 자동 포획 보류(그물·골드·동료 변동 0 · `.auto-wait .is-wait` 활성 대기) / 1.2초 더(5/45)도 보류 / 직접 클릭 → 그물 소모·동료 1·capture_ok / 공세 · HP 70/188(37.2%): 치유 안 함 · 약점 화염 → 화염(90)→강타(45) · 게이지 135 · 60/188 / 공세 · HP 50/188(26.6%): 치유 +66 → 116/188 / 공세 · 약점 화염 아닌 산호 게: 강타 먼저 → 화염 비약점 56 → 처치 / 공세 · 그물 1개: 자동 포획 유지(동료 1·그물 소모·골드 310) | 실브라우저 | 통과 |
| **T38. soundMuted:true 가드 (2)** | 강타+기본2 브레이크 진입: played 0 · skippedMuted ≥4(skill·hit·hit·break_stun) · perEvent 전부 0 · gain 0 · lastSkipEvent `break_stun` · UI 정상(BREAK!·배지·바) / 브레이크 중 타격(break_hit 경로): played 0 유지 · break_hit 0 · 61→49(12 데미지) · 에러 0 | 실브라우저 | 통과 |

**캡처 (모두 360×780 · DPR 2 = 720×1560 px, `assets/`)**

| 파일 | 크기 | 내용 |
|---|---|---|
| `ch08a-weakness-break-battle.png` | 434,543 B | `운디네 해안 - 2층` — 운디네 정령 `약점 흙` 배지 · HP 39/125 · 브레이크 바 100%(`.broken`) · `BREAK!` 배지·팝업 · 로그 `강타! 운디네 정령에게 46 데미지!` / `운디네 정령에게 20 데미지! ×2` / `[브레이크] 운디네 정령 BREAK! 4초간 받는 피해 +30%` · 포획 버튼 `지금 포획 가능!` |
| `ch08a-stance-segments.png` | 381,279 B | `운디네 해안 - 2층` — 3분할 세그먼트 **`보존` 활성**(하늘색) · 요약 `HP 55% 이하 선제 치유 · 강타 위주 · 자동 포획 보류` · 사냥 탭 규칙 안내 `자동 사냥 규칙 · 보존 …` · 산호 게 `약점 흙` 배지 |

---

## 8.A.16 회고

- **순수 모듈 셋을 앞에 두니 전투식이 얇아졌다** — 속성 배율·브레이크 누적·스탠스 결정이 모두 `(값) → (값)` 함수라, `basicAttack`·`useSkill`·`companionAttack` 은 기존 식에 **한 줄(`* wk.mult * breakDamageMult(m)`)** 씩만 더했습니다. 새 몬스터·새 스킬이 늘어도 전투식을 다시 쓰지 않습니다.
- **가장 조심할 곳은 "처치" 였다** — 게이지가 100%를 넘기는 순간이 처치 일격이면 브레이크를 걸면 안 됩니다(이미 없는 대상에게 상태를 붙이게 됨). 누적을 **타격 뒤에, 대상이 살아 있을 때만** 한 덕분에 이 경우가 자연스럽게 걸러집니다(T34.5). 반대로 "브레이크 중에는 누적하지 않고, 해제하면 0으로" 도 `accumulate()` 의 `cur >= max → broke:false` 한 줄로 끝납니다.
- **기존 360항목을 지키는 열쇠는 상성표 선택이었다** — 상성표를 먼저 짜고 기존 테스트가 쓰는 조합(기본 타격=물리, 슬라임 동료=수 vs 슬라임=중립, 독버섯 동료=대지 vs 골렘=중립 …)을 확인해, **실제로 바뀌어야 하는 것은 화염 vs 머드 골렘(약점)뿐**이 되게 했습니다. 그 결과 360항목 중 15곳(타이틀·스키마·소리 9종·그 화염 데미지)만 기대값을 고치고 전부 통과.
- **세로 예산은 "새 요소의 높이만큼 다른 곳을 줄인다"** — 스탠스 줄 41px·브레이크 바 4px·태그 너비 146px을 더하고, 패널(24→21dvh)과 820px 이하 스프라이트(30→25vw)를 줄여 360×780 문서 스크롤 0·겹침 0을 지켰습니다.
- **보정 없음을 테스트로 못 박다** — "브레이크 중 포획 보정 0" 은 코드 한 줄(`CAPTURE_BONUS = 0`)만으로는 부족해서, 같은 무대에서 `0.439`(성공) / `0.441`(실패) 두 번의 실제 포획 판정으로 **경계값이 기존 공식 그대로**임을 보였습니다(T35.7·T35.8).

> **다음 장 예고** — 8장-B 에서는 이번에 뺀 **브레이크 중 포획 확률 보정(+15%)을 별도 스탠스/옵션**으로 붙이고, 브레이크 게이지를 채우는 새 스킬·약점 표시 확장을 다룰 예정입니다. 그때까지 1차 `Ch.08-A` 는 "게이지·상성·스탠스" 세 축을 깔끔하게 고정해 둡니다.
