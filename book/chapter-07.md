# 7장. 동료 시너지 & 속도형 체감 확장 — 두 마리의 조합이 전투를 바꾼다 (Ch.07-A)

> 6장까지 동료는 두 마리까지 파티에 들어와 각자 공격했지만, **누구와 누구를 같이 넣느냐**는 전투에 아무 차이가 없었습니다. `[동료]` 탭에서 보이는 것도 카드마다 따로 계산한 공격력·주기·치명 확률뿐이었고요. 그래서 2층 `운디네 해안`에서 속도형 늑대를 두 마리 넣든, 공격형 슬라임과 섞든 체감이 거의 같았습니다.
>
> 이번 장(`Ch.07-A`)에서는 파티 **2마리의 역할 조합**(공격형 `atk` · 속도형 `spd`)에 따라 켜지는 **2인 조합 시너지**를 넣고, **속도형 동료의 치명타**가 한눈에 보이도록 전용 팝업·로그·번쩍임을 붙입니다. 시너지 수치는 **파티와 동료 목록만 받는 순수 함수** 한 곳에서 계산해, 전투·타이머·`[동료]` 탭 미리보기·헤더 배지가 모두 같은 값을 씁니다.
>
> 마지막으로 360×780 화면에서 세로를 많이 잡아먹지 않도록, `[동료]` 탭 **헤더에 현재 활성 시너지 배지 한 줄**만 추가합니다.

> **이 장에서 만드는 것**
> 6장까지의 기능(전투·치명타 15%/1.6배·스킬 3종·동료 참전·성장·포획 35%/그물/조각/환급/3초 쿨타임·자동 사냥 스킬 우선순위·자동 포획 가드레일·운디네 해안 - 2층 동기화·로그 `×N` 묶음과 기록 시트·팝업/이펙트 클램프·이펙트 밀도·초기화 2단계 모달·세이브 요약 카드·`#saveSheet` 바텀시트·`validateSaveData()`/`normalizeSaveData()`/`applyState()`/`importSaveJson()` 공용 함수·5개 탭·Safe Area 56px)은 **그대로 두고**, 세 가지를 더합니다.
> ① **2인 조합 시너지(순수 함수 `getPartySynergy` · `effectiveCompanionStats`)** — 0~1마리는 없음(기존 그대로), `atk+atk` **공쌍**(동료 공격력 +15%), `spd+spd` **속쌍**(주기 -0.3초 · 치명 +10%), `atk+spd` **균형**(공격력 +8% · 주기 -0.2초 · 치명 +6%). 주기 하한 **1.8초** · 치명 상한 **40%** 는 시너지를 더한 뒤에도 항상 다시 조입니다.
> ② **속도형(`spd`) 치명타 체감 강화** — 일반 동료 타격(민트 12px `3`)과 뚜렷이 다른 **시안~금색 `⚡27!` 팝업(18px · `compCritPop`)**, **`[동료⚡] 숲 늑대(Lv.6)가 27 데미지! [치명타]` 로그**(`data-k="compcrit"`), 동료 스프라이트의 **0.38초 번쩍임**(`.critflash`). `lite` 밀도·클램프·이름표 회피는 그대로입니다.
> ③ **`[동료]` 탭 헤더 시너지 배지 한 줄** — 예: `균형 시너지 · ATK +8% · 주기 -0.2s · 치명 +6%`, `쌍둥이 시너지 · 속쌍 · 주기 -0.3s · 치명 +10%`, 파티가 0~1마리면 `시너지 없음 · 2마리 편성 시 활성`. 파티를 넣고 빼는 즉시 바뀝니다.

![Ch.07-A [동료] 탭 — 균형 시너지 배지 한 줄](../assets/ch07a-companion-synergy.png)

<sub>▲ Ch.07-A `[동료]` 탭 — 헤더 아래 **`균형 시너지 · ATK +8% · 주기 -0.2s · 치명 +6%`** 배지 한 줄. 슬라임(Lv.2 · 공격형)은 `공격력 8 · 보너스 +3 · 2.4초 · 치명 6%`, 숲 늑대(Lv.2 · 속도형)는 `공격력 11 · 보너스 +5 · 3.0초 · 치명 11%` — 미리보기 수치가 시너지를 반영한다 (360×780)</sub>

![Ch.07-A 운디네 해안 - 2층 속도형 동료 치명타](../assets/ch07a-spd-crit-battle.png)

<sub>▲ Ch.07-A `운디네 해안 - 2층` — 속쌍(숲 늑대 Lv.6)이 심연 해마에게 **`⚡27!`** 시안~금색 치명타 팝업과 **`[동료⚡] 숲 늑대(Lv.6)가 27 데미지! [치명타]`** 로그로 번쩍인다 (360×780)</sub>

---

## 학습 목표

- **규칙을 함수 하나로 모은다** — 파티와 동료 목록만 받아 시너지를 돌려주는 **순수 함수**를 만들면, 전투·타이머·화면 표시가 같은 값을 쓰게 되어 "표기와 실제가 다르다"는 버그가 원천적으로 사라진다.
- **보정을 더한 뒤에도 안전장치를 다시 건다** — 시너지로 주기를 줄이고 치명 확률을 올린 **다음에** `Math.max(하한, …)` · `Math.min(상한, …)`으로 조인다. 순서가 반대면 고레벨에서 1.8초·40%를 뚫는다.
- **같은 색(`class="crit"`) 안에서도 전용 톤을 만든다** — `data-k` 같은 표식을 붙여 기존 기능(기사 치명타·기록 시트)을 깨지 않고 연출만 갈라 준다.
- **작은 패널의 헤더는 한 줄만 늘린다** — 360×780의 `[동료]` 탭에 배지를 넣을 때는 `flex-wrap` 한 줄짜리 전용 요소로 얹어, 기존 카드의 가로 넘침·서브텍스트 한 줄 규칙을 지킨다.

---

## 7.1 이 장을 마치면 할 수 있는 것

| 할 수 있는 것 | 어디서 확인하나요? |
|---|---|
| 파티 **2마리의 역할 조합**에 따라 시너지가 켜진다 — 공쌍 / 속쌍 / 균형 | `DS.getPartySynergy(party, companions)` · `SYNERGY_RULES` |
| 0~1마리는 시너지 없음 — 기존 단일 보너스·스탯 그대로 | `getPartySynergy` → `id: 'none'` · `badge: '시너지 없음 · 2마리 편성 시 활성'` |
| 동료의 실제 공격력·주기·치명 확률이 시너지까지 반영돼 계산된다 | `DS.effectiveCompanionStats(c, syn)` → `{ atk, intervalMs, critChance, role, synergy }` |
| 고레벨에서도 주기 **1.8초 미만** · 치명 **40% 초과**가 되지 않는다 | `COMP_INTERVAL_FLOOR = 1800` · `COMP_CRIT_CAP = 0.40` (시너지 계산 뒤 clamp) |
| `[동료]` 탭 헤더에 **활성 시너지 배지 한 줄**이 보이고, 편성·해제 즉시 바뀐다 | `#synergyBadge` (`data-synergy` · `.is-on`) · `updateSynergyBadge()` |
| `[동료]` 카드의 `공격력 · 주기 · 치명` 미리보기가 **실제 전투와 같은 값**이다 | `panelAllies()` → `effectiveCompanionStats(c, syn)` |
| 속도형 동료의 치명타가 **전용 팝업 `⚡N!` · 전용 로그 `[동료⚡]` · 스프라이트 번쩍**으로 구분된다 | `.popup.comp.crit` · `li.crit[data-k="compcrit"]` · `.ally-unit.critflash` |
| 동료 치명타도 **클램프 · 이름표 회피 · `lite` 팝업 상한(4개)** 을 지킨다 | `popup()` 그대로 · `POPUP_MAX_LITE` |
| 세이브 스키마는 **그대로**(시너지는 저장하지 않고 파티에서 매번 계산)이고, Ch.01~06 세이브도 자동으로 시너지가 켜진다 | `localStorage` 최상위 17키(`savedAt` 포함 — 6장 문서의 '16키'와 같은 키 집합) 그대로 · `normalizeSaveData()` |

---

## 7.2 이번 장에서 바꾼 파일

```text
dark-story-rpg/
├── game/
│   ├── index.html   ← 타이틀·메타 Ch.07-A, .panel-head 안에 시너지 배지 한 줄(#synergyBadge, hidden) 추가
│   ├── style.css    ← .synergy-badge(.is-on · data-synergy 색), .popup.comp.crit + compCritPop,
│   │                   li.crit[data-k="compcrit"] 전용 로그 색, .ally-unit.critflash + allyCritFlash, .panel-head flex-wrap
│   └── game.js      ← SYNERGY_RULES · getPartySynergy() · effectiveCompanionStats() · synergyForState()
│                       · companionIntervalMs()/companionCritChance() 위임 · companionAttack(치명 전용 톤 · allyCritFlash)
│                       · updateSynergyBadge() · panelAllies() 시너지 반영 · tick() 시너지 1회 계산
│                       · pushLog(text, cls, k)/logGroups/logItemHtml data-k 지원 · toggleParty 시너지 활성/해제 로그
│                       · DS.getPartySynergy / DS.effectiveCompanionStats / DS.SYNERGY_RULES 공개
├── assets/
│   ├── ch07a-companion-synergy.png  ← [동료] 탭 헤더 배지 한 줄 + 시너지 반영 카드 2장 (360×780)
│   └── ch07a-spd-crit-battle.png    ← 운디네 해안 - 2층 속도형 동료 치명타 팝업·로그 순간 (360×780)
└── book/
    ├── chapter-07.md   ← 지금 보고 있는 원고
    └── devlog-07.md    ← 같은 번호의 개발 로그
```

- 이 장은 **한 개의 구현 커밋**(`0200474`)과 **문서 커밋**으로 올렸습니다. 구현 커밋 SHA와 문서 커밋(`origin/main` HEAD)은 `devlog-07.md`의 커밋 표에 적어 두었습니다.
- 6장까지의 4단 고정 레이아웃, Safe Area 56px, 32×32 도트, 5개 탭, `localStorage` 키(`dark_story_rpg_save_v1`), **세이브 스키마**(최상위 17키 · `savedAt` 포함, 6장 문서의 '16키'와 같은 키 집합), 공용 함수 4개는 **손대지 않았습니다.** 시너지는 **저장할 값이 아니라 파티에서 매번 계산하는 값**이라 세이브에 새 키가 늘지 않습니다.
- 추가된 공개 함수는 테스트·문서 검증용으로 `window.DS`에 붙인 **순수 함수 두 개**(`DS.getPartySynergy` · `DS.effectiveCompanionStats`)와 규칙 표(`DS.SYNERGY_RULES`)뿐입니다.

---

## 7.3 구현 기능

| 번호 | 기능 | 어디에 |
|---|---|---|
| 1 | 2인 조합 시너지 규칙 표(공쌍 · 속쌍 · 균형) | `SYNERGY_RULES` · `synergyBadgeText()` |
| 2 | 파티(0~2마리) → 시너지 상태 순수 함수 | `getPartySynergy(party, companions)` |
| 3 | 동료 1마리의 실제 수치(공격력 · 주기 · 치명) 순수 함수 | `effectiveCompanionStats(c, syn)` |
| 4 | 전투 타이머·공격력·치명 확률에 같은 시너지 반영 | `tick()` · `companionAttack(c, syn)` |
| 5 | `[동료]` 탭 카드 미리보기도 같은 함수 재사용 | `panelAllies()` |
| 6 | `[동료]` 탭 헤더 시너지 배지 한 줄 · 편성 즉시 갱신 | `#synergyBadge` · `updateSynergyBadge()` |
| 7 | 속도형 동료 치명타 전용 팝업(⚡N! · 시안~금색 18px · compCritPop) | `.popup.comp.crit` · `companionAttack()` |
| 8 | 속도형 동료 치명타 전용 로그(`[동료⚡] … [치명타]` · `data-k="compcrit"`)와 기록 시트 색 | `pushLog(text, cls, k)` · `logGroups()` · `logItemHtml()` |
| 9 | 동료 치명타 순간 스프라이트 번쩍(0.38초) | `allyCritFlash()` · `.ally-unit.critflash` |
| 10 | 파티 편성/해제 시 시너지 변화 로그 | `toggleParty()` |

---

## 7.4 2인 조합 시너지 — 규칙 표

시너지는 **파티에 정확히 2마리가 들어 있고**, 두 마리의 역할이 `atk`(공격형) / `spd`(속도형)일 때만 켜집니다. 0마리·1마리이거나, 편성 uid가 유령이거나 중복이면 시너지가 없습니다.

| 조합 | 시너지 | 동료 공격력 | 타격 주기 | 치명 확률 | 배지 한 줄 |
|---|---|---|---|---|---|
| 0~1마리 | `none` 시너지 없음 | — | — | — | `시너지 없음 · 2마리 편성 시 활성` |
| `atk + atk` | `twin_atk` **쌍둥이 시너지 · 공쌍** | **+15%** (반올림) | — | — | `쌍둥이 시너지 · 공쌍 · ATK +15%` |
| `spd + spd` | `twin_spd` **쌍둥이 시너지 · 속쌍** | — | **-0.3초** | **+10%** | `쌍둥이 시너지 · 속쌍 · 주기 -0.3s · 치명 +10%` |
| `atk + spd` | `balance` **균형 시너지** | **+8%** (반올림) | **-0.2초** | **+6%** | `균형 시너지 · ATK +8% · 주기 -0.2s · 치명 +6%` |

> **왜 이 수치인가요?** 2층 `운디네 해안`의 동료(늑대 Lv.1~6, 슬라임 Lv.1~2)에서 바로 체감이 나야 합니다. 공쌍 +15%는 슬라임 공격력 4→5 · 늑대 9→10처럼 **한두 점이 눈에 보이고**, 속쌍 -0.3초 · 치명 +10%는 속도형 Lv.1이 3.3초→3.0초 · 치명 0→10%가 되어 "빠르게 번쩍인다"는 느낌이 납니다. 균형은 세 보정을 조금씩 나눠 공쌍·속쌍 어느 쪽도 되지 않을 때의 기본값이 됩니다.

### 규칙 표를 코드로

`game/game.js`의 `COMP_ROLES` 바로 아래에 시너지 규칙을 표로 둡니다. 숫자를 바꾸고 싶으면 **이 표 한 곳만** 고치면 됩니다.

```js
/* Ch.07-A: 2인 조합 시너지 — 파티 2마리의 역할 조합(atk/spd)으로 정해지는 순수 규칙 표
   · 공쌍(atk+atk) : 동료 공격력 +15%
   · 속쌍(spd+spd) : 타격 주기 -0.3초 · 치명 확률 +10%
   · 균형(atk+spd) : 동료 공격력 +8% · 타격 주기 -0.2초 · 치명 확률 +6%
   ※ 주기 하한 1.8초(COMP_INTERVAL_FLOOR) · 치명 상한 40%(COMP_CRIT_CAP)는 시너지 계산 뒤에도 항상 강제한다 */
var SYNERGY_RULES = {
  none:     { id: 'none',     kind: 'none',    label: '시너지 없음',          atkPct: 0,    intervalCutMs: 0,   critAdd: 0 },
  twin_atk: { id: 'twin_atk', kind: 'twin',    label: '쌍둥이 시너지 · 공쌍',  atkPct: 0.15, intervalCutMs: 0,   critAdd: 0 },
  twin_spd: { id: 'twin_spd', kind: 'twin',    label: '쌍둥이 시너지 · 속쌍',  atkPct: 0,    intervalCutMs: 300, critAdd: 0.10 },
  balance:  { id: 'balance',  kind: 'balance', label: '균형 시너지',          atkPct: 0.08, intervalCutMs: 200, critAdd: 0.06 }
};
var SYNERGY_NONE_BADGE = '시너지 없음 · 2마리 편성 시 활성';
```

---

## 7.5 순수 함수 — 파티를 넣으면 시너지가 나온다

### (1) `getPartySynergy(party, companions)`

이 함수는 게임 상태(`S`)도, 화면(DOM)도, 난수(`Math.random`)도 **읽지 않습니다.** 받은 배열 두 개만 보고 결과 객체를 돌려줍니다. 그래서 브라우저 콘솔이나 자동 테스트에서 그대로 불러 검증할 수 있습니다.

```js
function getPartySynergy(party, companions) {
  var list = Array.isArray(companions) ? companions : [];
  var uids = Array.isArray(party) ? party : [];
  var picked = [];
  for (var i = 0; i < uids.length && picked.length < 2; i++) {
    var u = uids[i];
    var c = null;
    for (var j = 0; j < list.length; j++) {
      var x = list[j];
      if (!x) continue;
      if (x === u || x.uid === u) { c = x; break; }
    }
    if (c && picked.indexOf(c) < 0) picked.push(c);
  }
  var roles = picked.map(function (c) {
    return COMP_ROLES[c.role] ? c.role : defaultRoleOf(c.monsterId);
  });
  var id = 'none';
  if (roles.length === 2) {
    if (roles[0] === 'atk' && roles[1] === 'atk') id = 'twin_atk';
    else if (roles[0] === 'spd' && roles[1] === 'spd') id = 'twin_spd';
    else id = 'balance';
  }
  var r = SYNERGY_RULES[id];
  return {
    id: r.id, kind: r.kind, label: r.label, active: r.id !== 'none',
    count: picked.length, roles: roles,
    atkPct: r.atkPct, intervalCutMs: r.intervalCutMs, critAdd: r.critAdd,
    badge: synergyBadgeText(r.id)
  };
}
```

- `party`는 저장된 **uid 배열**입니다. `companions`에서 같은 uid를 찾아 실제 동료 객체로 바꿉니다. **같은 uid가 두 번 있거나 존재하지 않는 uid면** 세지 않습니다(`ghost`·`dup` 테스트).
- 역할(`role`)이 없는 구버전 동료 객체라도 `monsterId`로 기본 역할을 추론합니다(`wolf` → `spd`, `slime`/`mushroom` → `atk`).
- `roles[0]`이 `atk`이고 `roles[1]`이 `spd`든 그 반대든 결과는 **`balance`** 입니다(순서 무관).
- 시너지가 없을 때도 객체는 항상 같은 모양으로 돌아옵니다(`active: false`, 보정 0, `badge: '시너지 없음 · 2마리 편성 시 활성'`).

### (2) `effectiveCompanionStats(c, syn)` — 전투 수치의 유일한 계산기

시너지를 **어디에 얼마나** 더할지도 이 함수 한 곳에서 정합니다. `syn`을 주지 않으면 효과 없음(`none`) 기준으로 계산하므로, 이 함수 역시 순수합니다.

```js
function effectiveCompanionStats(c, syn) {
  var s = (syn && SYNERGY_RULES[syn.id]) ? SYNERGY_RULES[syn.id] : SYNERGY_RULES.none;
  var role = companionRole(c);
  var atk = Math.max(1, Math.round(c.atk * (100 + s.atkPct * 100) / 100));
  var intervalMs = c.baseIntervalMs - (c.level - 1) * role.intervalStep - s.intervalCutMs;
  intervalMs = Math.max(COMP_INTERVAL_FLOOR, intervalMs);
  var crit = role.critGain ? Math.min(COMP_CRIT_CAP, (c.level - 1) * role.critGain) : 0;
  crit = Math.min(COMP_CRIT_CAP, crit + s.critAdd);
  return { atk: atk, intervalMs: intervalMs, critChance: crit, role: role.id, synergy: s.id };
}
```

**순서가 중요합니다.** 주기와 치명은 `기본값 - 레벨 보정 - 시너지 보정`을 먼저 계산한 **뒤에** `Math.max(1800, …)` · `Math.min(0.40, …)`로 다시 조입니다. 그래서 속도형 Lv.20 늑대에 속쌍(-0.3초 · +10%)을 붙여도(원래 값이라면 1290ms · 105%!) 실제로는 **정확히 1800ms · 40%** 가 됩니다.

| 예시 (늑대 · 속도형) | 공격력 | 주기 | 치명 확률 |
|---|---|---|---|
| Lv.1 · 시너지 없음 | 9 | 3300ms | 0% |
| Lv.1 · 속쌍 | 9 | **3000ms** | **10%** |
| Lv.1 · 균형 | **10** (9×1.08 반올림) | **3100ms** | **6%** |
| Lv.5 · 속쌍 | 18 | **2640ms** (`2.6초` 표기) | **30%** |
| Lv.6 · 속쌍 | 20 | **2550ms** (`2.5초` 표기) | **35%** |
| Lv.20 · 속쌍 / 균형 | 40 / 43 | **1800ms** (하한) | **40%** (상한) |

기존 함수 `companionIntervalMs(c, syn)` · `companionCritChance(c, syn)`은 이제 이 함수에 위임합니다. `syn`을 넘기지 않으면 현재 세이브의 시너지(`synergyForState()`)를 자동으로 씁니다.

```js
function synergyForState() {
  return getPartySynergy(S.party, S.companions);
}
function companionIntervalMs(c, syn) {
  return effectiveCompanionStats(c, syn || synergyForState()).intervalMs;
}
function companionCritChance(c, syn) {
  return effectiveCompanionStats(c, syn || synergyForState()).critChance;
}
```

---

## 7.6 전투·타이머·미리보기가 같은 함수를 쓴다

### (1) 게임 루프 `tick()` — 시너지는 한 틱에 한 번만 계산

```js
if (S.auto || RT.engaged) {
  var syn = synergyForState();   /* Ch.07-A: 이번 틱의 시너지 — 주기·공격력·치명 확률을 한 번에 계산 */
  st.party.forEach(function (c) {
    var iv = effectiveCompanionStats(c, syn).intervalMs;   /* Ch.04-A + Ch.07-A: 역할 주기 · 레벨 단축 · 시너지 단축 · 하한 1.8초 */
    var t = (RT.compAcc[c.uid] || 0) + dt;
    if (t >= iv) { t = 0; companionAttack(c, syn); }
    RT.compAcc[c.uid] = t;
  });
}
```

### (2) `companionAttack(c, syn)` — 공격력·치명은 함수 결과, 치명타는 전용 톤

```js
function companionAttack(c, syn) {
  var m = RT.monster;
  if (!m || RT.dead) return;
  var eff = effectiveCompanionStats(c, syn || synergyForState());
  allyLunge(c.uid);
  var crit = Math.random() < eff.critChance;
  var dmg = Math.max(1, Math.round(eff.atk * (0.85 + Math.random() * 0.3) * (crit ? CRIT_MULT : 1) - m.def.def * 0.5));
  var tag = c.name + '(Lv.' + c.level + ')' + subjectParticle(c.name);
  if (crit) {
    allyCritFlash(c.uid);
    pushLog('[동료⚡] ' + tag + ' ' + dmg + ' 데미지! [치명타]', 'crit', 'compcrit');
    damageMonster(dmg, 'comp crit', '⚡' + dmg + '!', true);
  } else {
    pushLog('[동료] ' + tag + ' ' + dmg + ' 데미지!', 'comp');
    damageMonster(dmg, 'comp', String(dmg), true);
  }
}
```

- 일반 동료 공격 로그·팝업(`12px` 민트 `3`, `.popup.comp`)은 **6장과 똑같습니다.**
- 동료 치명타는 `.popup.comp.crit`(18px 시안~금색 `⚡27!`) · 로그 `[동료⚡]` · 스프라이트 번쩍으로 갈립니다.
- 기사(플레이어) 치명타(`.popup.crit` 26px 금색 `[CRIT]`)는 건드리지 않았습니다.

### (3) `panelAllies()` — 카드 미리보기도 같은 계산기

```js
function panelAllies() {
  var st = stats();
  var syn = synergyForState();   /* Ch.07-A: 미리보기 수치도 전투와 같은 순수 함수(effectiveCompanionStats)로 계산 */
  ...
  var eff = effectiveCompanionStats(c, syn);
  var ivSec = (eff.intervalMs / 1000).toFixed(1);
  var crit = eff.critChance;
  var critTxt = crit > 0 ? ' · 치명 ' + Math.round(crit * 100) + '%' : '';
  ...
  '<span class="sub" style="display:block">공격력 <span class="atk">' + eff.atk + '</span> · 보너스 +' + Math.floor(c.atk / 2) + ' · ' + ivSec + '초' + critTxt + '</span>' +
```

- 카드의 `공격력 · 주기 · 치명`은 **시너지가 반영된 실제 전투 수치**입니다.
- `보너스 +N`은 기사의 동행 보너스(동료 기본 공격력 ÷ 2)라서 **기본 공격력 기준 그대로**입니다. 시너지의 공격력 보정은 동료 본인의 공격에만 들어가고, 기사 공격력(`stats().partyBonus`)은 6장 규칙을 유지합니다.
- `[동료]` 탭의 파티 카드에는 2.6초·3.3초 기준 설명이 그대로 남아 있습니다.

---

## 7.7 `[동료]` 탭 헤더 시너지 배지 한 줄

### (1) 마크업 — `.panel-head` 안에 한 줄

```html
<div class="panel-head">
  <span id="panelTitle">사냥</span>
  <span id="panelSub">지역을 골라 사냥터를 옮깁니다</span>
  <!-- Ch.07-A: [동료] 탭 헤더 — 현재 활성 시너지 배지 한 줄(2마리 조합: 공쌍 · 속쌍 · 균형) -->
  <div class="synergy-badge" id="synergyBadge" data-synergy="none" hidden></div>
</div>
```

### (2) `renderPanel()`에서 탭에 맞춰 갱신

```js
function updateSynergyBadge() {
  var badge = $('synergyBadge');
  if (!badge) return;
  if (UI.tab !== 'allies') { badge.hidden = true; return; }
  var syn = synergyForState();
  badge.hidden = false;
  badge.className = 'synergy-badge' + (syn.active ? ' is-on' : '');
  badge.setAttribute('data-synergy', syn.id);
  badge.textContent = syn.badge;
}
```

- `renderPanel()`이 맨 위에서 이 함수를 부릅니다. 파티 편성/해제(`toggleParty`)는 `renderAll()` → `renderPanel()`을 거치므로 **즉시** 배지가 바뀝니다. `[사냥]`·`[가방]` 탭에서는 숨겨집니다.
- `toggleParty()`는 시너지가 켜지거나 꺼지는 순간 로그를 한 줄 남깁니다.

```js
var beforeSyn = synergyForState();
/* … 파티에 넣거나 빼고 … */
var afterSyn = synergyForState();
if (afterSyn.id !== beforeSyn.id) {
  if (afterSyn.active) pushLog('파티 시너지 활성 — ' + afterSyn.badge, 'gold');
  else if (beforeSyn.active) pushLog('파티 시너지 해제', 'warn');
}
```

### (3) CSS — 360px에서 줄바꿈·넘침 없이 한 줄

```css
.panel-head {
  flex: 0 0 auto;
  display: flex;
  flex-wrap: wrap;          /* Ch.07-A: [동료] 탭 시너지 배지 한 줄을 헤더 아래에 붙인다 */
  align-items: baseline;
  gap: 8px;
  row-gap: 3px;
  padding: 6px 10px 5px;
  border-bottom: 1px solid #221c34;
  background: linear-gradient(180deg, #16111f, #100d1a);
}
.synergy-badge {
  flex: 0 0 100%;
  min-width: 0;
  font-size: 10px;
  line-height: 14px;
  padding: 1px 6px;
  border: 1px solid #2e2744;
  background: #120f1e;
  color: #8a82a0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  letter-spacing: .1px;
}
.synergy-badge.is-on {
  border-color: #5c4a1c;
  background: linear-gradient(90deg, #1d1731, #1a1524);
  color: #ffd98a;
  box-shadow: inset 2px 0 0 #ffd98a;
}
.synergy-badge.is-on[data-synergy="twin_atk"] { box-shadow: inset 2px 0 0 #ffb45c; }
.synergy-badge.is-on[data-synergy="twin_spd"] { box-shadow: inset 2px 0 0 #7fe3e0; }
```

- 배지 높이는 **18px**(14px 줄 + 위아래 패딩·테두리) — 한 줄만 차지합니다. 360×780에서 가장 긴 `균형 시너지 · ATK +8% · 주기 -0.2s · 치명 +6%` 도 `scrollWidth ≤ clientWidth` 로 잘리지 않습니다.
- 활성 시너지가 없으면 회색 톤(`시너지 없음 · 2마리 편성 시 활성`)으로 다음에 무엇을 하면 되는지 알려 줍니다.

---

## 7.8 속도형 치명타 체감 — 팝업 · 로그 · 번쩍임

### (1) 전용 팝업 `.popup.comp.crit`

`damageMonster(dmg, 'comp crit', '⚡' + dmg + '!', true)`로 띄우면 클래스가 `popup comp crit` 가 되어, 같은 `.popup` 이라도 전용 스타일이 적용됩니다.

```css
/* Ch.07-A: 동료 치명타 — 일반 동료(민트 12px)와 기사 치명타(금색 26px) 사이, 시안~금색으로 번쩍이는 전용 톤 + ⚡ 표시 */
.popup.comp.crit {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: .5px;
  color: #aef8ff;
  -webkit-text-stroke: .5px #ffcf5a;
  text-shadow: 0 2px 0 #062a33, 0 0 10px rgba(120, 240, 255, .95), 0 0 20px rgba(255, 200, 70, .8);
  animation: compCritPop .98s cubic-bezier(.2, .8, .3, 1) forwards;
}
```

| 팝업 | 클래스 | 색 | 크기 | 애니메이션 | 예시 |
|---|---|---|---|---|---|
| 기사 일반 | `.popup.normal` | 연노랑 | 15px | `popUp` | `33` |
| 기사 치명타 | `.popup.crit` | 주황금 `#ffb52e` | 26px | `critPop` | `98!` |
| 동료 일반 | `.popup.comp` | 민트 `#7fe3e0` | 12px | `compPop` | `3` |
| **동료 치명타** | `.popup.comp.crit` | **시안 `#aef8ff` + 금색 테두리** | **18px** | **`compCritPop`** | **`⚡27!`** |

`popup()` 함수의 클램프(전투 창 좌우 여백 · 위아래 안 · 몬스터 이름표 회피)와 `lite` 밀도 상한 4개(`POPUP_MAX_LITE`)는 **그대로 재사용**합니다.

### (2) 전용 로그 — `class="crit"` 은 유지하고 `data-k` 로 톤만 갈라 준다

기존 4장-A의 동료 치명타 로그는 `class="crit"` 이었습니다. 다른 기능(색·기록 시트)이 `li.crit` 을 찾을 수 있으므로 클래스는 그대로 두고, 선택 항목 `k` 를 로그 항목에 남깁니다.

```js
function pushLog(text, cls, k) {
  var entry = { t: text, c: cls || '' };
  if (k) entry.k = k;   /* 선택 항목 — 예: 동료 치명타 전용 톤 'compcrit' (기존 로그 항목 모양은 그대로) */
  S.log.push(entry);
  if (S.log.length > LOG_MAX) S.log = S.log.slice(-LOG_MAX);
  renderLog();
}
```

```js
function logItemHtml(g) {
  return '<li class="' + escapeHtml(g.c) + '"' +
    (g.k ? ' data-k="' + escapeHtml(g.k) + '"' : '') +
    (g.n > 1 ? ' data-repeat="×' + g.n + '"' : '') +
    '>' + escapeHtml(g.t) + '</li>';
}
```

```css
#battleLog li.crit[data-k="compcrit"], #logSheetList li.crit[data-k="compcrit"] {
  color: #9bf7ff;
  text-shadow: 0 0 6px rgba(120, 240, 255, .65), 0 0 12px rgba(255, 200, 70, .4);
}
```

- 로그 문구는 `[동료⚡] 숲 늑대(Lv.6)가 27 데미지! [치명타]` — 앞의 `⚡`와 색으로 한눈에 구분됩니다.
- `logGroups()` 는 같은 문장·같은 색(`c`)뿐 아니라 `k`(전용 톤)까지 같을 때만 `×N` 으로 묶습니다.
- 전체 기록 시트(`#logSheet`)에서도 같은 색으로 보입니다.

### (3) 짧은 번쩍임 — `.ally-unit.critflash`

```js
function allyCritFlash(uid) {
  var el = document.querySelector('.ally-unit[data-uid="' + uid + '"]');
  if (!el) return;
  el.classList.remove('critflash');
  void el.offsetWidth;
  el.classList.add('critflash');
  setTimeout(function () { el.classList.remove('critflash'); }, 380);
}
```

```css
.ally-unit.critflash .ally-sprite svg { animation: allyCritFlash .38s ease-out 1; }
@keyframes allyCritFlash {
  0% { transform: scale(1); filter: none; }
  30% { transform: scale(1.2); filter: drop-shadow(0 0 5px #9bf7ff) drop-shadow(0 0 12px #ffd25e); }
  100% { transform: scale(1); filter: none; }
}
```

속도형은 공격형(2.6초 묵직한 한 방)보다 주기가 길지만(3.3초 기본, 레벨·속쌍으로 단축) 치명 확률이 올라가므로, **치명타가 터지는 순간의 번쩍임**이 속도형의 정체성이 됩니다.

---

## 7.9 순수 함수를 테스트에서 불러 쓰기

`game.js`는 즉시 실행 함수(IIFE)라 안의 변수가 바깥에 보이지 않지만, **순수 함수 두 개만** `window.DS`에 붙여 두었습니다.

```js
/* Ch.07-A: 순수 시너지 함수를 DS 에 공개한다 — 게임 규칙의 단일 출처를 단위 테스트·문서 검증에서 그대로 쓴다 */
DS.getPartySynergy = getPartySynergy;
DS.effectiveCompanionStats = effectiveCompanionStats;
DS.SYNERGY_RULES = SYNERGY_RULES;
DS.COMP_INTERVAL_FLOOR = COMP_INTERVAL_FLOOR;
DS.COMP_CRIT_CAP = COMP_CRIT_CAP;
```

브라우저 개발자 도구(콘솔)에서 이렇게 확인할 수 있습니다.

```js
DS.getPartySynergy(['s', 'w'], [{ uid: 's', monsterId: 'slime', role: 'atk' }, { uid: 'w', monsterId: 'wolf', role: 'spd' }])
// → { id: 'balance', label: '균형 시너지', atkPct: 0.08, intervalCutMs: 200, critAdd: 0.06,
//     badge: '균형 시너지 · ATK +8% · 주기 -0.2s · 치명 +6%', … }

DS.effectiveCompanionStats({ monsterId: 'wolf', role: 'spd', level: 20, atk: 40, baseIntervalMs: 3300 },
                           DS.SYNERGY_RULES.twin_spd)
// → { atk: 40, intervalMs: 1800, critChance: 0.4, role: 'spd', synergy: 'twin_spd' }   ← 하한·상한
```

---

## 7.10 이번 장의 수치·규격 정리

| 항목 | 값 | 이유 |
|---|---|---|
| 공쌍 `atk+atk` | 동료 공격력 **+15%** (반올림) | 슬라임 4→5 · 늑대 9→10 — 작은 공격력에서도 한 점 이상 보임 |
| 속쌍 `spd+spd` | 주기 **-300ms** · 치명 **+10%** | Lv.1 늑대 3.3s→3.0s · 치명 10%, Lv.6 2.85s→2.55s · 35% |
| 균형 `atk+spd` | 공격력 **+8%** · 주기 **-200ms** · 치명 **+6%** | 섞었을 때 소폭 하이브리드 |
| 주기 하한 | **1800ms** (`COMP_INTERVAL_FLOOR`) | 시너지 계산 **뒤**에 `Math.max` — 1.8초 아래로 안 내려감 |
| 치명 상한 | **40%** (`COMP_CRIT_CAP`) | 시너지 계산 **뒤**에 `Math.min` — 공쌍은 0% 유지 |
| 공격력 하한 | **1** 이상 | 음수·0 방지 |
| 배지 글자 크기 / 높이 | **10px / 18px 한 줄** | 360px에서 `균형 시너지 · ATK +8% · 주기 -0.2s · 치명 +6%` 가 잘리지 않는 크기 |
| 동료 치명 팝업 | **18px 시안 `#aef8ff` + 금색 테두리 · `compCritPop` · `⚡N!`** | 일반 동료 12px 민트 · 기사 치명 26px 금색과 구분 |
| 동료 치명 로그 | **`[동료⚡] … [치명타]` · `class="crit"` · `data-k="compcrit"` · `#9bf7ff`** | 기존 `li.crit` 선택자를 깨지 않고 색만 분리 |
| 번쩍임 | **0.38초** `allyCritFlash` | 짧고 또렷하게 |
| 세이브 스키마 | **변경 없음** (최상위 17키 · `savedAt` 포함, 6장과 같은 키 집합) | 시너지는 파티에서 매번 계산 · 로그의 `k` 는 선택 항목 |

---

## 7.11 직접 해 보기

1. **시너지 켜고 끄기** — `[동료]` 탭에서 파티 2마리를 채우면 헤더 배지가 `균형 시너지 · …` 로 바뀌는지 본다. 한 마리를 빼면 `시너지 없음 · 2마리 편성 시 활성` 으로 돌아간다.
2. **공쌍 · 속쌍 바꿔 보기** — 공격형 둘(슬라임 · 독버섯)을 넣으면 `쌍둥이 시너지 · 공쌍 · ATK +15%`, 속도형 둘(숲 늑대 둘)을 넣으면 `쌍둥이 시너지 · 속쌍 · 주기 -0.3s · 치명 +10%` 가 뜨고, 카드의 `공격력 · 주기 · 치명` 숫자가 바로 바뀐다.
3. **콘솔에서 규칙 확인** — 개발자 도구에서 `DS.getPartySynergy([], [])` · `DS.effectiveCompanionStats({monsterId:'wolf', role:'spd', level:20, atk:40, baseIntervalMs:3300}, DS.SYNERGY_RULES.twin_spd)` 를 찍어 보면 하한 1800ms · 상한 0.4 가 나온다.
4. **수치 바꾸기** — `SYNERGY_RULES.balance.atkPct` 를 `0.08` → `0.10` 으로 바꾸고 저장하면, `[동료]` 탭 배지가 `ATK +10%` 로 바뀌고 같은 폴백 계산이 카드에도 적용된다.
5. **속도형 치명타 보기** — `운디네 해안 - 2층`에서 속도형 늑대 두 마리를 편성하고 전투를 지켜본다. 치명타가 터지는 순간 `⚡N!` 시안 팝업 · `[동료⚡]` 로그 · 스프라이트 번쩍임이 함께 나온다.

---

## 7.12 테스트 체크리스트 (휴대폰에서 직접 — 6가지)

- [ ] `[동료]` 탭을 열면 헤더에 **배지 한 줄**이 있고, 다른 탭에서는 안 보인다.
- [ ] 파티 2마리를 넣고 빼면 배지 문구가 **즉시** 바뀐다(균형 → 없음 → 공쌍 …).
- [ ] 공쌍일 때 동료 카드의 **공격력**이 기본값보다 올라가 있다.
- [ ] 속쌍일 때 동료 카드의 **주기·치명**이 줄고, Lv.20 늑대 두 마리라도 `1.8초 · 치명 40%` 아래로 내려가지 않는다.
- [ ] 전투 중 속도형 동료의 치명타가 `⚡N!` 시안~금색 팝업과 `[동료⚡]` 로그로 구분된다.
- [ ] 이펙트 밀도를 `간소화`로 해도 치명타 팝업·로그가 보이고, 팝업이 전투 창 밖·이름표를 가리지 않는다.

---

## 7.13 자주 막히는 부분

| 증상 | 원인 | 해결 |
|---|---|---|
| 고레벨 속도형에 속쌍을 붙였더니 주기가 1.8초보다 빨라졌다 | 시너지를 **더한 뒤** 하한을 걸지 않고, 하한을 먼저 건 값에 시너지를 다시 뺐다 | `effectiveCompanionStats`에서 `기본 - 레벨 - 시너지` 를 먼저 계산하고 마지막에 `Math.max(COMP_INTERVAL_FLOOR, …)` |
| 속쌍·균형을 붙였더니 치명 확률이 100%가 됐다 | 레벨 보정 상한(40%) 뒤에 시너지 +10%를 더했다 | `crit + s.critAdd` 뒤에 `Math.min(COMP_CRIT_CAP, …)` 를 다시 적용 |
| `[동료]` 탭 카드 숫자와 실제 데미지가 다르다 | 미리보기는 `c.atk`·`companionIntervalMs` 를 따로 계산하고 전투는 다른 값을 썼다 | 미리보기(`panelAllies`)와 전투(`tick`·`companionAttack`) 모두 `effectiveCompanionStats(c, syn)` 하나만 쓰게 바꿈 |
| 동료 치명타 로그 색을 바꾸려고 클래스를 `compcrit` 로 바꿨더니 기존 `li.crit` 검사가 실패 | 기사 치명타와 같은 `crit` 클래스를 다른 기능이 찾고 있었다 | 클래스는 `crit` 유지, `data-k="compcrit"` 를 추가해 CSS 선택자 `li.crit[data-k="compcrit"]` 로 색만 분리 |
| 배지를 넣었더니 360px에서 두 줄로 접히거나 패널 카드가 밀렸다 | `.panel-head` 가 `flex-wrap` 이 아니었고 배지에 폭 제한이 없었다 | `.panel-head` 에 `flex-wrap: wrap; row-gap: 3px`, 배지에 `flex: 0 0 100%; min-width: 0; white-space: nowrap; text-overflow: ellipsis` |
| 파티를 바꿨는데 배지가 그대로다 | 배지를 처음 그릴 때만 계산하고, `renderPanel()` 에서 다시 계산하지 않았다 | `renderPanel()` 맨 위에서 `updateSynergyBadge()` 호출 — `toggleParty` → `renderAll` → `renderPanel` 흐름에 자동으로 묶임 |
| 세이브를 불러왔더니 시너지가 안 켜진다 | 시너지를 세이브에 저장한다고 착각 | 시너지는 저장하지 않는다. `S.party` 와 `S.companions` 에서 매번 계산하므로 복원·새로고침 뒤에도 자동으로 켜진다 |

---

## 7.14 자동 검증 결과 (Ch.07-A)

- **318 / 318 통과** — Ch.06까지의 회귀 **273**을 그대로 이식하고, 7장-A 신규 **45**항목을 더했습니다. 콘솔·페이지 에러 0건.
- **의도적으로 바뀐 기대값**은 9곳입니다(6장→7장-A 버전 표기 1곳 + 균형 시너지·전용 치명 로그가 2마리 파티의 기존 수치·문구에 반영된 8곳). 항목 수와 검증 의도는 그대로이고, 값만 새 규칙에 맞췄습니다. 전체 표는 `devlog-07.md`에 있습니다.
- 7장-A 신규 45항목은 ①순수 시너지 함수 단위 검증(0/1/공쌍/속쌍/균형 · 역할 추론 · 순수성) ②가드레일(레벨 1~50 스위프 400조합 + Lv.20/40 + 실전 1.8초 하한·40% 상한 경험 검증) ③`[동료]` 헤더 배지·편성 즉시 갱신·미리보기 일치(공쌍 실전 포함) ④속도형 치명타 전용 팝업·로그·번쩍임·클램프·`lite` ⑤세이브 호환·스키마 불변·`#saveSheet` 복원·초기화 입니다.

---

## 7.15 회고

- **숫자를 만드는 곳을 하나로 줄이는 것이 가장 큰 이득이다** — 시너지 규칙이 전투 타이머·공격력·치명 확률·카드 미리보기·헤더 배지 다섯 군데로 흩어져 있었다면, 하나만 안 고쳐도 "카드에는 2.4초인데 전투는 2.6초" 같은 버그가 났을 겁니다. `getPartySynergy` 와 `effectiveCompanionStats` 두 순수 함수로 모으니, 테스트도 콘솔 검증도 쉬워졌습니다.
- **안전장치는 '더하기 전'이 아니라 '다 더한 뒤'에** — 하한·상한을 마지막에 조이는 위치가 곧 안전입니다. 이 순서를 테스트가 스위프(400조합)와 실전(rand 0.45 비치명 · 0.39 치명)으로 둘 다 붙잡아 줍니다.
- **기존 클래스를 깨지 않고 톤만 나누기** — `class="crit"` 을 유지하고 `data-k` 를 얹는 작은 절충 덕분에 4장-A의 치명타 테스트가 그대로 통과하면서 연출만 새로워졌습니다.
- **작은 패널에는 한 줄만** — 배지를 카드로 만들었다면 360×780에서 동료 카드가 더 밀려났을 겁니다. 헤더의 18px 한 줄로 얹어 세로 압박을 최소화했습니다.
- **실제 화면으로 다시 확인** — 캡처를 찍으며 ①기사 자동 공격 팝업(`33`)이 동료 치명타 `⚡27!`과 겹치는 것 ②자동 포획 그물이 30% 아래에서 발동해 `포획 성공!` 이 끼어드는 것을 보고, 캡처 상황(수동 교전 · 그물 없는 가방)을 조정해 깔끔한 순간을 잡았습니다.

**다음 장 예고** — 다음은 **동료 HP·피격·쓰러짐**, **효과음·BGM**, 가방의 **장비 비교**, 룬워드 조합 규칙, 3층 이후 던전·보스, 그리고 시너지를 더 확장(예: 속도형 + 방어형 등 새 역할)하는 쪽 중 이어서 다룹니다.
