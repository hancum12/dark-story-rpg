# 7장. 동료 시너지 & 속도형 체감 확장 — 두 마리의 조합이 전투를 바꾼다 (Ch.07-A)

> **7.B 절 추가 (Ch.07-B)** — 같은 7장 뒤에 **효과음(SFX) · 음소거 토글** 절(`7.B`)이 이어집니다. 7장-A만 볼 때는 7.15 회고까지 읽고, 소리는 아래 `7.B` 로 넘어가면 됩니다.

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

---

# 7.B 효과음(SFX) — Web Audio 순수 합성 + 음소거 토글 (Ch.07-B)

> 7장-A까지 게임은 **소리가 하나도 없었습니다**. 화염 베기가 터져도, 치명타 `⚡27!` 이 뜨고 포획에 성공해도, 화면만 조용히 움직였지요. 소리를 넣으려면 MP3·WAV 파일을 구해 넣어야 한다고 생각하기 쉬운데, 브라우저에 이미 들어 있는 **Web Audio API** 로 **필요한 순간에 바로 합성**하면 외부 음원 파일이 **0개**여도 됩니다.
>
> 이번 절(`Ch.07-B`)에서는 ① `game/sound.js` 에 **Web Audio 효과음 엔진**을 따로 만들어 두고, ② 게임의 타격·치명타·포획·레벨업·스킬·치유 순간에 **이벤트 7종**을 부르며, ③ `[설정]` 탭에 **효과음(SFX) 토글 한 줄**과 세이브 필드 **`soundMuted`** 를 더합니다.
>
> 소리는 **없어도 게임이 절대 멈추면 안 되는 기능**입니다. 그래서 이 엔진의 설계 목표는 소리를 "잘 내는 것"보다 먼저 **"어떤 환경에서도 예외 없이 조용히 건너뛰는 것"** 입니다 — 제스처 전 · `suspended` · 미지원 브라우저 · 음소거 상태에서도 전투 틱과 자동 사냥은 그대로 돌아갑니다.

![Ch.07-B [설정] 탭 효과음(SFX) 켜짐](../assets/ch07b-settings-sound.png)

<sub>▲ Ch.07-B `[설정]` 탭 — 수동 저장·초기화 바로 아래 **효과음(SFX) 토글 한 줄**. 기본값은 **`● 켜짐`**(금빛 · `aria-checked="true"`) (360×780)</sub>

![Ch.07-B [설정] 탭 효과음(SFX) 꺼짐](../assets/ch07b-settings-sound-off.png)

<sub>▲ Ch.07-B 토글을 한 번 누르면 **`● 꺼짐`**(보라 회색) + 토스트 `효과음: 꺼짐`. 이 순간 마스터 `GainNode.gain` 이 **0** 이 되어 재생 중이던 꼬리음까지 즉시 끊기고, `localStorage` 에 `soundMuted:true` 가 저장된다 (360×780)</sub>

---

## 7.B.1 이 절을 마치면 할 수 있는 것

| 할 수 있는 것 | 어디서 확인하나요? |
|---|---|
| 외부 MP3/WAV 없이 **7종 효과음**이 난다 — `hit` · `crit` · `capture_ok` · `capture_fail` · `level_up` · `heal` · `skill` | `game/sound.js` → `DS.sound.play('hit')` |
| 첫 **사용자 제스처**(탭·클릭·키)에서 소리 잠금이 풀린다 | `sound.unlock()` · `bindEvents()` 의 document capture 리스너 |
| 제스처 전 · `suspended` · 미지원 브라우저 · 음소거에서도 **예외 0** 으로 조용히 건너뛴다 | `DS.sound.stats()` → `skippedNoCtx` · `skippedSuspended` · `skippedMuted` |
| 아무리 빨리 연타해도 소리가 찢어지지 않는다 | 이벤트별 **쿨다운** — `DS.SOUND_COOLDOWNS` (`hit` 80ms · `crit` 120ms …) |
| `[설정]` 탭 **효과음(SFX)** 토글로 즉시 켜고 끌 수 있다 | `#sfxRow` · `#sfxToggle` (`role="switch"` · `data-act="sfx-toggle"`) |
| 음소거는 **마스터 `GainNode.gain` = 0** 으로 재생 중인 꼬리음까지 바로 끊는다 | `toggleSoundMute()` → `applySoundState()` → `sound.setMuted()` |
| 음소거 상태는 **세이브**(`soundMuted`)에 저장되어 새로고침 후에도 유지된다 | `normalizeSaveData()` · `localStorage` 최상위 18키 |
| Ch.01~07A 구버전 세이브·백업 JSON은 **켜짐(`false`)** 으로 자동 보정되고, 미리보기 문구는 늘지 않는다 | `saveCorrections()` 제외 규칙 · `#saveSheet` |

---

## 7.B.2 이번에 바꾼 파일

```text
dark-story-rpg/
├── game/
│   ├── sound.js     ← (신규) Web Audio 효과음 엔진 — DSSound.create() · 이벤트 7종 합성 레시피 · 쿨다운 · 마스터 GainNode
│   ├── index.html   ← 타이틀·메타 Ch.07-B, data.js 와 game.js 사이에 <script src="sound.js"> 추가
│   ├── style.css    ← .sfx-row · .sfx-label · .sfx-toggle(.is-on) · .sfx-dot (토글 한 줄, 높이 28px)
│   └── game.js      ← defaultState/검증/정규화에 soundMuted · 사운드 엔진 연결 sfx() · 각 전투 순간에 sfx() 호출
│                       · panelSettings() 효과음 토글 한 줄 · toggleSoundMute()/applySoundState()
│                       · 첫 제스처 unlock 리스너 · DS.sound / DS.SOUND_EVENTS / DS.SOUND_COOLDOWNS 공개
├── assets/
│   ├── ch07b-settings-sound.png      ← [설정] 탭 효과음(SFX) "● 켜짐" (360×780)
│   └── ch07b-settings-sound-off.png  ← 토글 클릭 직후 "● 꺼짐" + 토스트 (360×780)
└── book/
    ├── chapter-07.md   ← 지금 보고 있는 7.B 절
    └── devlog-07.md    ← [Ch.07-B] 기록 추가
```

- 이번 절은 **한 개의 구현 커밋**(`5e1d08c`)과 **문서 커밋**으로 올렸습니다. 구현 커밋 SHA와 문서 커밋(`origin/main` HEAD)은 `devlog-07.md`의 `[Ch.07-B]` 커밋 표에 있습니다.
- 7장-A까지의 기능(4단 고정 레이아웃 · Safe Area 56px · 5개 탭 · 시너지 3종 · 치명타 연출 · 포획 4상태 버튼 · 로그 `×N` · `#logSheet` · 클램프 · `lite` · `#saveSheet` · 초기화 모달)은 **손대지 않았습니다.** 효과음은 기존 계산·렌더링에 아무 값도 돌려주지 않는 **부수 호출**로만 붙습니다.

---

## 7.B.3 효과음 엔진 `game/sound.js` — "소리가 없어도 절대 안 멈춘다"

### (1) 왜 따로 뺐나

`game.js`는 전투 규칙·렌더링·세이브가 한 파일에 꽉 차 있습니다. 소리 합성은 규칙과 아무 상관이 없으니 **별도 파일 `game/sound.js`** 로 빼 두면, 게임 코드는 `sfx('hit')` 한 줄만 부르면 되고, 테스트에서는 **가짜 `AudioContext` 와 가짜 시계**를 넣어 `DSSound.create({ ... })` 를 새로 만들어 쿨다운·음소거·미지원 환경을 마음대로 검증할 수 있습니다.

```html
<script src="data.js"></script>
<!-- Ch.07-B: Web Audio 효과음 엔진(외부 음원 없음 · game.js 보다 먼저 로드) -->
<script src="sound.js"></script>
<script src="game.js"></script>
```

### (2) 엔진 하나의 모양 — `DSSound.create(options)`

```js
var e = DSSound.create({
  muted: false,          // 음소거로 시작할지
  volume: 0.45,          // 마스터 GainNode 기본 볼륨 (SOUND_MASTER_VOLUME)
  clock: fn,             // 테스트용 가짜 시계(ms) — 기본은 performance.now()
  AudioContext: Ctor,    // 테스트용 가짜 컨텍스트 — 기본은 window.AudioContext
  cooldowns: { ... }     // 필요하면 간격을 덮어쓴다
});
```

돌려주는 객체: `unlock()` · `play(name, opts)` · `setMuted(bool)` · `isMuted()` · `gain()` · `contextState()` · `cooldownOf(name)` · `stats()` · `resetStats()`.

게임에서는 `game.js` 맨 위에서 **한 개만** 만들어 씁니다.

```js
var sound = (window.DSSound && typeof window.DSSound.create === 'function')
  ? window.DSSound.create({ muted: false })
  : null;
function sfx(name, opts) {
  if (!sound) return false;
  try { return sound.play(name, opts); } catch (e) { return false; }   /* 어떤 일이 있어도 게임을 막지 않는다 */
}
```

### (3) `play(name)` 의 안전 흐름 — 위에서부터 조용히 걸러 낸다

```text
play(name)
  ├─ 모르는 이름?              → false (unknown +1)
  ├─ muted?                    → false (skippedMuted +1)     ← Gain 이 이미 0 이라 소리도 안 난다
  ├─ 컨텍스트가 아직 없음?      → false (skippedNoCtx +1)     ← 첫 제스처 전
  ├─ state 가 running 이 아님? → false (skippedSuspended +1) ← suspended 면 resume() 만 살짝 예약
  ├─ 같은 이벤트가 쿨다운 안?   → false (skippedCooldown +1)  ← 소리 찢어짐 방지
  └─ 합성(synth) → true (played +1 · perEvent[name] +1 · lastEvent = name)
```

- **AudioContext 는 첫 사용자 제스처(`unlock()`)에서만 만듭니다.** 페이지가 열리자마자 만들면 모바일 브라우저가 `suspended` 로 막아 둔 채 경고를 남기기 때문입니다.
- `unlock()` 은 컨텍스트를 만들고 `master.gain` 을 맞춘 뒤, `suspended`/`interrupted` 면 `resume()` 을 부릅니다. `resume()` 이 던지거나 거부돼도 `.catch()` 로 삼켜 **에러 0건**입니다.
- `play()` 의 모든 합성은 `safeCall(function () { synth(...); })` 안에서 돌기 때문에, 합성 도중 무슨 일이 나도 `false` 를 돌려주고 끝납니다. 전투 틱·자동 사냥은 `sfx()` 의 반환값을 아예 보지 않습니다.

### (4) 첫 제스처에서 잠금 해제 — `bindEvents()`

```js
['pointerdown', 'touchstart', 'click', 'keydown'].forEach(function (evt) {
  document.addEventListener(evt, function () { if (sound) { try { sound.unlock(); } catch (e) {} } }, { capture: true, passive: true });
});
```

`capture: true` 라서 **모든 버튼 처리보다 먼저** 돕니다. 자동 사냥 버튼 · 스킬 · 포획 · 탭 전환 · 전투 창 탭 · 키보드 `Space` 어느 것이든 첫 입력에서 잠금이 풀립니다. 자동 사냥(제스처 없이 시작)은 그 전까지 `skippedNoCtx` 로 조용히 지나가고 **전투는 그대로 진행**합니다.

### (5) 마스터 `GainNode` 하나로 볼륨·음소거를 즉시 반영

```js
function applyMasterGain() {
  if (!ctx || !master) return;
  var target = muted ? 0 : volume;
  var g = master.gain;
  var t = ctx.currentTime;
  g.cancelScheduledValues(t);
  g.value = target;
  g.setValueAtTime(target, t);
}
```

모든 소리(음 하나하나의 봉투 GainNode, 노이즈 GainNode)는 **마스터 GainNode 하나**를 거쳐 `ctx.destination` 으로 나갑니다. 그래서 토글을 누르면:

- `sound.setMuted(true)` → 마스터 `gain = 0` → **지금 울리고 있던 0.55초짜리 치유 화음의 꼬리까지** 같은 순간에 끊깁니다.
- `sound.setMuted(false)` → 마스터 `gain = 0.45` → 바로 다시 들립니다.

### (6) 한 음의 봉투 — 빠른 어택 + 부드러운 지수 페이드아웃

```js
gain.setValueAtTime(0.0001, t0);                 // 0 에서 시작(딸깍 소리 방지)
gain.linearRampToValueAtTime(vol, t0 + attack);  // 5ms 안에 피크
gain.setValueAtTime(vol, holdEnd);               // 잠깐 유지
gain.exponentialRampToValueAtTime(0.0001, t0 + dur);   // 지수로 부드럽게 사라짐
osc.start(t0); osc.stop(t0 + dur + 0.02);
```

노이즈(타격의 둔탁함 · 화염 스윕)는 `createBuffer` 로 만든 짧은 버퍼를 **고정 씨앗 LCG** 로 채워 씁니다. `Math.random()` 을 쓰지 않으므로 **게임의 난수 흐름(치명타·포획 판정)을 건드리지 않습니다.** (테스트가 `Math.random` 을 고정 값으로 바꿔 놓아도 소리 쪽이 그 값을 가져가지 않는다)

---

## 7.B.4 이벤트 7종 · 쿨다운 · 합성 레시피

| 이벤트 | 언제 | 소리(합성) | 최소 간격 |
|---|---|---|---|
| `hit` | 기사 **일반 타격** · 동료 일반 타격 | 저중음 펄스(150→62Hz · 82→46Hz) + 45ms 저역 노이즈 | **80ms** |
| `crit` | 기사·동료 **치명타** (`⚡` 피드백) | 1.25kHz 클릭 + 540→1180Hz 상승 피치 + 1568/2093Hz 고음 | **120ms** |
| `capture_ok` | **포획 성공** · 중복 조각 변환 | C5–E5–G5–C6 밝게 올라가는 4음 아르페지오 | **120ms** |
| `capture_fail` | **포획 실패** · 환급 | 330→220Hz · 247→165Hz 내려가는 두 음 + 저음 | **120ms** |
| `level_up` | **레벨업** (`LEVEL UP!`) | C5–E5–G5–C6–E6 한 옥타브 더 올라가는 5음 아르페지오 | **200ms** |
| `heal` | **치유의 숨결** | A4–C#5–E5 장3화음, 50~70ms 느린 어택 · 0.55초 감쇠 | **100ms** |
| `skill` | **화염 베기** · **강타** | 밴드패스 스윕 + 톱니 저음(화염: 1800→320Hz 스윕 · 강타: 700→300Hz + 190→70Hz) | **100ms** |

- 쿨다운은 **이벤트마다 따로** 셉니다. `hit` 과 `crit` 은 서로 막지 않고, 스킬이 치명타로 터지면 `skill`(100ms)과 `crit`(120ms)이 **겹쳐서** 납니다.
- 동료 주기가 빨라져도(하한 1.8초 + 기사/스킬 중첩) 80ms 안에 같은 타격음이 두 번 나지 않으니 소리가 찢어지지 않습니다.
- 합성 레시피는 `game/sound.js` 의 `synthHit` · `synthCrit` · `synthCaptureOk` · `synthCaptureFail` · `synthLevelUp` · `synthHeal` · `synthSkill` 에 함수로 나뉘어 있습니다. 숫자만 바꾸면 음색이 바뀝니다.

---

## 7.B.5 게임 코드에서 어디서 부르나

| 게임 동작 | 위치 (`game/game.js`) | 부르는 소리 |
|---|---|---|
| 기사 수동·자동 기본 공격 | `basicAttack()` | `sfx(crit ? 'crit' : 'hit')` |
| 동료 공격 | `companionAttack(c, syn)` | 치명타 `sfx('crit')` · 일반 `sfx('hit')` |
| 치유의 숨결 | `useSkill()` 치유 갈래 | `sfx('heal')` |
| 화염 베기 · 강타 | `useSkill()` 공격 갈래 | `sfx('skill', { variant: 'flame' | 'strike' })` (+ 치명타면 `sfx('crit')`) |
| 포획 성공 / 실패 | `tryCapture()` | `sfx('capture_ok')` / `sfx('capture_fail')` |
| 레벨업 | `gainExp(n)` (levels > 0) | `sfx('level_up')` |
| 세이브 복원·초기화 | `applyState()` · `performReset()` · `init()` | `applySoundState()` → `sound.setMuted(S.soundMuted)` |
| `[설정]` 토글 | `toggleSoundMute()` | `applySoundState()` · `save()` · `renderPanel(true)` · 토스트 |

`sfx()` 는 **값을 돌려주지 않고 게임 상태를 건드리지 않습니다.** 그래서 기존 전투 데미지·난수 소비 순서·로그·팝업·세이브 타이밍이 하나도 달라지지 않습니다.

---

## 7.B.6 `[설정]` 탭 효과음(SFX) 토글 한 줄 (UI · 접근성)

`panelSettings()` 의 **수동 저장·초기화 바로 아래, 통계 그리드 위**에 한 줄만 넣었습니다. 360×780에서 세로를 거의 먹지 않도록 **행 높이 28px · 한 줄 고정(nowrap)** 입니다.

```js
'<div class="setrow sfx-row" id="sfxRow">' +
'<span class="sfx-label" id="sfxLabel">효과음(SFX)</span>' +
'<button type="button" class="sfx-toggle' + (S.soundMuted ? '' : ' is-on') + '" id="sfxToggle" data-act="sfx-toggle" role="switch" aria-checked="' + (S.soundMuted ? 'false' : 'true') + '" aria-label="효과음(SFX) 토글">' +
'<span class="sfx-dot" aria-hidden="true"></span><span class="sfx-state">' + (S.soundMuted ? '꺼짐' : '켜짐') + '</span>' +
'</button>' +
'</div>' +
```

- `role="switch"` + `aria-checked` 는 **"켜짐"이 `true`** 입니다. 화면 글씨도 `켜짐` / `꺼짐` 두 글자로 상태를 분명히 보여 줍니다.
- CSS: `.sfx-row`(양끝 정렬) · `.sfx-label`(11.5px · `white-space: nowrap` · 넘치면 말줄임) · `.sfx-toggle`(최소 82×28px · `is-on` 이면 금빛 배경 + 어두운 글씨) · `.sfx-dot`(7px 점).
- 클릭은 기존 `onPanelClick` 의 `data-act` 분기에 한 줄을 더했습니다: `if (act === 'sfx-toggle') { toggleSoundMute(); return; }`

```js
function toggleSoundMute() {
  S.soundMuted = !S.soundMuted;
  applySoundState();                          /* 마스터 Gain 즉시 0 또는 0.45 */
  save();                                     /* localStorage 에 soundMuted 기록 */
  if (UI.tab === 'settings') renderPanel(true);
  toast(S.soundMuted ? '효과음: 꺼짐' : '효과음: 켜짐');
}
```

---

## 7.B.7 세이브 스키마 `soundMuted` — 정규화 · 복원 · 미리보기

| 곳 | 바뀐 내용 |
|---|---|
| `defaultState()` | `soundMuted: false` (기본 켜짐) — 최상위 키 **17 → 18** |
| `SAVE_KNOWN_KEYS` | `'soundMuted'` 추가 |
| `validateSaveData()` | `soundMuted` 가 있으면 **boolean** 이어야 함 — 아니면 `효과음 설정(soundMuted) 항목의 타입이 올바르지 않습니다` |
| `normalizeSaveData()` | `d.soundMuted = d.soundMuted === true;` — 없음 · `null` · 구버전 세이브는 **false(켜짐)** |
| `applyState()` | 끝에 `applySoundState()` — 불러온 세이브의 음소거를 마스터 Gain 에 바로 반영 |
| `saveCorrections()` | `soundMuted` 는 `v`·`savedAt` 처럼 **누락 보정 목록에서 제외** — 설정 기본값이라 구버전 세이브 미리보기에 `누락 항목 … soundMuted` 줄이 끼지 않습니다 |
| `#saveSheet` 미리보기 | 줄 구성은 그대로(`레벨 · 골드 · 동료 · 현재 층`) — 내보내기 JSON 에는 `soundMuted` 가 포함되고, 불러오기 미리보기에는 불필요한 줄이 늘지 않습니다 |

- **내보내기/복원 왕복**: `soundMuted:true` 로 저장한 세이브 JSON 을 그대로 불러오면 미리보기는 `보정 없음` 이고, 복원 뒤에도 `soundMuted:true` · Gain 0 · 토글 `꺼짐` 이 유지됩니다.
- **구버전(Ch.01~07A) JSON**: `soundMuted` 키가 없어도 `보정 없음` 으로 보이고, 복원하면 자동으로 `false`(켜짐)가 됩니다.

---

## 7.B.8 `DS.sound` — 콘솔에서 상태 확인하기

```js
DS.SOUND_EVENTS      // ['hit','crit','capture_ok','capture_fail','level_up','heal','skill']
DS.SOUND_COOLDOWNS   // { hit: 80, crit: 120, capture_ok: 120, capture_fail: 120, level_up: 200, skill: 100, heal: 100 }
DS.SOUND_MASTER_VOLUME   // 0.45

DS.sound.stats()
// → { muted, volume, ctxState: 'none'|'running'|'suspended', hasContext, gain,
//     calls, played, skippedMuted, skippedCooldown, skippedNoCtx, skippedSuspended, unknown,
//     lastEvent, lastAt, lastSkip, lastSkipEvent, perEvent: { hit: 0, crit: 0, … } }

DS.sound.play('hit')     // 실제로 났으면 true, 건너뛰었으면 false
DS.sound.setMuted(true)  // 토글과 같은 동작(마스터 Gain 0) — 콘솔에서 바로 시험
DS.sound.unlock()        // AudioContext 생성 + resume()
```

---

## 7.B.9 이번 절의 수치·규격 정리

| 항목 | 값 | 이유 |
|---|---|---|
| 마스터 볼륨 | **0.45** (`SOUND_MASTER_VOLUME`) | 작은 폰 스피커에서도 과하지 않고 겹쳐도 찢어지지 않는 선 |
| `hit` 쿨다운 | **80ms** | 기사(1.3초) + 동료(≥1.8초) + 스킬 중첩이 가장 잦은 소리 |
| `crit` 쿨다운 | **120ms** | `⚡` 피드백(팝업·로그·번쩍)과 한 박자로 |
| `capture_ok` · `capture_fail` | **120ms** | 성공(올라감) / 실패(내려감)로 방향이 반대라 귀로 바로 구분 |
| `level_up` | **200ms** | 가장 긴 아르페지오(0.44초)가 겹치지 않게 |
| `skill` · `heal` | **100ms** | 스킬 버튼·자동 스킬 우선순위와 함께 |
| 토글 행 높이 / 버튼 | **28px 한 줄 / 82×28px** | 360×780 설정 탭 세로 압박 최소화 |
| 토글 글자 | **11px**(`켜짐`/`꺼짐`) · 라벨 11.5px | 한 줄 유지 + 상태 판독 |
| 해금 | 첫 `pointerdown` · `touchstart` · `click` · `keydown` | 어떤 입력이든 한 번이면 소리 잠금 해제 |
| 세이브 스키마 | **18키** (`soundMuted` 추가) | 기존 17키 + 음소거 설정 1키 |
| 효과음 파일 | **0개** | 전부 Web Audio 합성 — 용량 0, offline 동작 |

---

## 7.B.10 직접 해 보기

1. **소리 켜기** — 페이지를 열고(제스처 전에는 소리가 나지 않는다) 전투 창을 한 번 탭한다. 그 뒤 자동 사냥이 기본 공격·화염 베기·치유의 숨결을 쓸 때마다 `hit` · `skill` · `heal` 이 들린다.
2. **치명타 소리** — 전투 창을 연타해 치명타를 내면 일반 타격(`hit`)과 다른, 피치가 올라가는 `crit` 소리가 난다.
3. **포획 성공/실패** — HP 35% 이하에서 `포획 시도`. 성공하면 올라가는 4음, 실패하면 내려가는 두 음이 난다.
4. **토글 끄기** — `[설정]` 탭 → `효과음(SFX)` 를 누르면 `● 꺼짐` + 토스트 `효과음: 꺼짐`. 이 상태에서 전투를 지켜보면 소리는 한 번도 나지 않는데 전투 로그·데미지는 그대로 흐른다.
5. **새로고침** — 꺼 둔 채로 새로고침해도 `● 꺼짐` 이 유지된다.
6. **콘솔** — `DS.sound.stats()` 를 찍어 보면 `played` · `skippedMuted` · `skippedCooldown` · `lastEvent` 를 볼 수 있다.

---

## 7.B.11 테스트 체크리스트 (휴대폰에서 직접 — 6가지)

- [ ] 페이지를 처음 열었을 때 자동 사냥이 **소리 없이도** 로그·데미지·HP 가 정상적으로 흐른다.
- [ ] 전투 창을 한 번 탭한 뒤부터 타격·스킬 소리가 난다(기사 기본 공격 = 둔탁한 펄스, 치명타 = 올라가는 날카로운 소리).
- [ ] 포획 성공과 실패의 소리가 방향(올라감/내려감)으로 구분된다.
- [ ] `[설정]` 탭에 **효과음(SFX)** 토글 한 줄이 한 줄로 깔끔하게 있고, `켜짐`/`꺼짐` 이 분명히 보인다.
- [ ] 토글을 끄는 순간 소리가 즉시 멈추고(꼬리음 포함), 전투는 계속 돌아간다.
- [ ] 꺼 둔 채 새로고침해도 `꺼짐` 이 유지되고, 다시 켜면 소리가 돌아온다.

---

## 7.B.12 자주 막히는 부분

| 증상 | 원인 | 해결 |
|---|---|---|
| 페이지를 열자마자 소리가 안 난다 | 모바일 브라우저는 사용자 제스처 전 `AudioContext` 를 막아 둔다 | 탭·클릭·키 입력 한 번이면 `unlock()` 이 `resume()` 을 불러 준다(설계된 동작) |
| 소리 쪽 때문에 `Math.random` 고정 테스트가 깨진다 | 노이즈 합성에 `Math.random()` 을 썼다 | `sound.js` 는 **고정 씨앗 LCG** 로만 노이즈를 만든다 — 게임 난수를 소비하지 않는다 |
| 토글을 껐는데 0.5초짜리 치유 소리가 끝까지 들린다 | 음소거를 "다음 소리부터 재생 안 함" 으로만 처리했다 | 모든 소리가 거치는 **마스터 `GainNode.gain`** 을 0 으로 즉시 바꾼다(재생 중 꼬리음까지 차단) |
| 음소거 해제 뒤에도 소리가 안 난다 | Gain 을 0 으로 둔 채 복원을 안 했다 | `setMuted(false)` → `applyMasterGain()` 이 `volume(0.45)` 으로 되돌린다 |
| 연타하면 소리가 찢어지거나 기계음처럼 겹친다 | 같은 소리를 간격 없이 계속 낸다 | 이벤트별 쿨다운(`hit` 80ms …)으로 최소 간격을 지킨다 |
| 불러오기 미리보기에 `누락 항목 1개(soundMuted)` 줄이 늘어났다 | `defaultState()` 에 키를 더하고 `saveCorrections()` 의 누락 목록에서 빼지 않았다 | `soundMuted` 는 `v`·`savedAt` 처럼 누락 보정 목록에서 제외한다 |
| 구버전 세이브를 불러왔더니 소리가 꺼져 있다 | `normalizeSaveData()` 가 `soundMuted` 를 `true` 로 채웠다 | `d.soundMuted = d.soundMuted === true;` — 없으면 `false`(켜짐) |
| 오디오를 지원하지 않는 브라우저에서 전투가 멈춘다 | `new AudioContext()` 예외를 잡지 않았다 | `ensure()` · `unlock()` · `play()` 모두 `try/catch` — 미지원이면 조용히 `false` 로 건너뛴다 |

---

## 7.B.13 자동 검증 결과 (Ch.07-B)

- **360 / 360 통과** — Ch.07-A까지의 회귀 **318**을 그대로 이식하고, Ch.07-B 신규 **42**항목(T27~T32)을 더했습니다. 콘솔·페이지 에러 0건.
- **의도적으로 바뀐 기대값**은 3곳입니다(7장-A→7장-B 버전 표기 1곳 + 세이브 키 17→18 1곳 + 7장-A의 치명타 샘플러 시각 하한 2200→2150ms 1곳 — 25ms 폴링 여유). 항목 수와 검증 의도는 그대로이고, 대표 세이브 픽스처 `rich` 에 현재 스키마 필드 `soundMuted:false` 만 더했습니다(단언문 변경 없음). 전체 표는 `devlog-07.md`에 있습니다.
- Ch.07-B 신규 42항목은 ①**엔진 단위**(가짜 AudioContext · 가짜 시계로 미지원 · suspended · 음소거 Gain 0 · 쿨다운 경계 `cd-1ms 차단 · cd 재생` · 합성 33음 + 노이즈 3 · 페이드아웃 봉투 · 예외 안전) ②**실브라우저**(제스처 전 전투 틱 비차단 · 첫 탭에서 running · 미지원 브라우저에서도 진행) ③**`[설정]` 토글**(한 줄 28px · 즉시 Gain 0 · 저장 · 재로드 유지 · 7종 차단) ④**`#saveSheet` 왕복**(soundMuted 보존 · 구버전 `보정 없음` · 타입 오류 거부) ⑤**실제 게임 동작 → 이벤트 매핑 7종**(`hit` · `crit` · `skill` · `heal` · `capture_ok` · `capture_fail` · `level_up`) ⑥**음소거 세이브로 3.4초 자동 전투**(played 0 · 전투 정상 진행) 입니다.

---

## 7.B.14 회고

- **"소리 실패"가 "게임 실패"가 되지 않게** — `play()` 의 맨 위에서 미초기화 · suspended · 음소거 · 쿨다운을 모두 조용히 `false` 로 걸러 내고, 합성 전체를 `safeCall` 로 감쌌습니다. 그래서 AudioContext 가 아예 없는 브라우저에서도 자동 사냥이 한 틱도 멈추지 않는다는 걸 테스트(T28.4·T28.5)로 확인했습니다.
- **잠금 해제는 첫 제스처 한 번이면 충분** — document capture 단계의 `pointerdown`·`touchstart`·`click`·`keydown` 네 리스너가 모든 버튼보다 먼저 돌아, 어떤 입력이든 한 번이면 `ctx.resume()` 이 불립니다.
- **음소거는 "안 부르기"가 아니라 "Gain 0"** — 호출 차단과 마스터 Gain 0 을 **둘 다** 해 두었습니다. 덕분에 토글을 누르는 순간 이미 울리고 있던 꼬리음까지 끊기고, 음소거 중에는 `play()` 가 합성조차 하지 않아 낭비도 없습니다.
- **노이즈도 난수를 소비하지 않게** — 게임 테스트는 `Math.random` 을 고정 값으로 바꿔 치명타·포획을 재현합니다. 소리 쪽이 `Math.random` 을 한 번이라도 부르면 그 순서가 어긋나 기존 318개가 깨질 뻔했습니다. LCG 고정 씨앗으로 노이즈를 만들어 이 위험을 원천 차단했습니다.
- **세이브 설정값 하나가 만든 미리보기 노이즈** — `defaultState()` 에 키를 더하면 구버전 세이브 미리보기에 `누락 항목` 줄이 따라 붙습니다. `soundMuted` 를 `saveCorrections()` 제외 목록에 넣어, 기능을 더해도 화면은 조용하게 두었습니다.
- **캡처 순간 고르기** — 꺼짐 상태 캡처는 자동 사냥을 끈 세이브로 새로 열어, 화염 참격·쿨타임 숫자가 끼지 않는 깔끔한 `● 꺼짐` + 토스트를 담았습니다.
