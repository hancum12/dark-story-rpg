# 4장. 동료 성장과 포획 비용 — 조각·골드로 강화하고, 35%에서 잡는다 (Ch.04-A)

> 1~3장에서 동료는 **포획하면 끝**이었습니다. 같은 몬스터를 또 잡으면 그 동료의 레벨이 하나 올랐지만, 조각·골드로 직접 키우는 길은 없었습니다. 이번 장에서는 동료마다 **역할(공격형·속도형)** 을 정하고, 포획으로 모은 **조각**과 **골드**로 **`[동료]` 탭에서 강화**합니다. 포획은 **HP 35% 이하**로 통일하고, **포획 그물(아이템) → 골드** 순서로 비용을 내며, 실패하면 **50%를 환급**하고 **3초 뒤**에 다시 시도합니다. 이미 가진 종을 또 잡으면 새 칸을 늘리지 않고 **조각으로 바꿔 줍니다.**

> **이 장에서 만드는 것**
> 1~3장의 기능(전투·치명타 15%/1.6배·스킬 이펙트 3종·전투 창 전용 셰이크·쿨타임 `7.6s` 중앙 표시·동료 2마리 참전·`localStorage` 저장·5개 탭·Safe Area 56px·32×32 도트·50:50 버튼)은 **그대로 두고**, 네 가지를 더합니다. ① **동료 성장 모델(`Ch.04-A`)** — `normalizeCompanion()`으로 옛 세이브를 새 구조(`level`·`shards`·`role`·`baseIntervalMs`)로 바꾸고, 승급 비용은 **`level × 3` 조각 + `level × 80` 골드**입니다. ② **포획 35%·비용·중복 조각** — HP **35% 이하**에서만 포획하고, **가방의 포획 그물을 골드보다 먼저** 씁니다(일반 **60 G** / ★보스 **150 G**). 중복이면 **조각 +2**(★보스 **+4**), 실패하면 **50% 환급 + 3초 재시도 쿨타임**. ③ **`[동료]` 탭 성장 카드** — 카드마다 **`Lv.`**, **`조각 2/3`**, **`골드 80`**, **`강화` 버튼**을 한눈에 보여 줍니다. ④ **동료 공격 로그에 레벨 표기** — `[동료] 슬라임(Lv.2)이 5 데미지!`

![Ch.04-A 동료 성장 · 중복 조각 미리보기](../assets/ch04-growth-preview.png)

> **Ch.04-B 추가분 (이 장 끝 `4.13` 절)** — 자동 사냥이 **치유의 숨결 → 화염 베기 → 강타** 우선순위로 스킬을 쓰고, **포획 그물이 있을 때만** 자동 포획합니다(그물이 없으면 골드를 쓰지 않고 수동 클릭 대기). 또 **운디네 해안 - 2층** 이동 때 전투 대상·로그·배경 타일·저장(`currentFloor`)을 완전히 동기화합니다.

<sub>▲ 4장 실제 플레이 화면 (390×844, DPR 3) — 슬라임을 중복 포획해 `[포획] 슬라임 중복 → 조각 +2` 로그가 남고, `[동료]` 탭 카드에 **Lv.1 · 공격형 · 조각 3/3 · 골드 80 · 강화** 버튼이 준비된 모습. 상단 골드가 `310 G → 250 G`로 줄었다(일반 포획 비용 60 G)</sub>

---

## 학습 목표

- **옛 데이터를 깨뜨리지 않고 구조를 바꾸는 법** — `normalizeCompanion()` 하나로 `lv → level`, `shards: 0`, `role`, `baseIntervalMs`를 기본값까지 채워 넣는다.
- **\"조건이 모자라면 못 누르게\" 대신 \"누르면 이유를 알려 주게\"** — `disabled`는 클릭 자체가 막혀 안내가 불가능하다. `aria-disabled` + `.off`(흐린 톤)만 주고, 클릭하면 부족한 항목을 토스트로 알려 준다.
- **비용을 내는 순서와 실패 환급 규칙을 한 함수 안에** — 아이템 우선 소모 → 골드 차감 → 판정 → 성공(중복이면 조각) / 실패(50% 환급 + 3초 쿨타임).
- **역할별로 다르게 자라는 맛** — 공격형(`atk`)은 공격력이 크게, 속도형(`spd`)은 공격 주기가 조금 짧아지고 치명 확률이 붙는다. 속도 단축에는 **안전 하한선(1.8초)** 을 둔다.

---

## 4.1 이 장을 마치면 할 수 있는 것

| 할 수 있는 것 | 어디서 확인하나요? |
|---|---|
| 몬스터 HP가 **36%** 면 포획 버튼이 잠겨 있고, **35% 이하**에서 금빛 **`지금 포획 가능!`** 이 뜬다 | 전투 창 `[포획 시도]` 버튼 |
| 가방에 **포획 그물**이 있으면 골드보다 먼저 소모되고, 없을 때만 **60 G**(★보스 150 G)가 나간다 | 가방 `[포획 그물]` · 상단 골드 칩 |
| 이미 보유한 종을 또 잡으면 새 동료가 늘지 않고 **조각 +2** (★보스 **+4**)가 쌓이고 **`[포획] 슬라임 중복 → 조각 +2`** 로그가 남는다 | 전투 로그(보라색 `li.cap`) |
| 포획에 실패하면 비용의 **50%** 가 돌아오고 **3초 뒤**에 다시 시도할 수 있다 | 실패 로그 · 버튼의 `재시도 2.4초` |
| `[동료]` 탭 카드에서 **Lv. · 역할 · 조각/필요량 · 골드 비용 · 강화 버튼**을 보고, 조건이 차면 **강화**가 누른다 | `[동료]` 탭 `.ally` 카드 |
| 강화하면 레벨이 오르고(비용 `level×3` 조각 + `level×80` 골드) 새로고침 뒤에도 유지된다 | `localStorage` `dark_story_rpg_save_v1` |
| 동료가 막타를 쳐도 상단 **골드·EXP 칩이 그 순간** 바뀐다 (3장 회귀) | 전투 창 처치 순간 |

---

## 4.2 이번 장에서 바꾼 파일

```text
dark-story-rpg/
├── game/
│   ├── index.html   ← 타이틀·메타 Ch.04-A, 포획 버튼 기본 안내 "35% 이하 가능"
│   ├── style.css    ← Ch.04-A 동료 성장 카드(.lvtag·.roletag·.growth·.gcell·.mini.off), 포획 쿨타임 톤
│   ├── data.js      ← 포획 그물 아이템(capture_net) + 아이콘(i-net) + 몬스터별 role + 드롭표
│   └── game.js      ← normalizeCompanion(), COMP_ROLES, 성장 비용, 포획 35%·비용·조각·환급/쿨타임, panelAllies() 성장 UI
├── assets/
│   └── ch04-growth-preview.png   ← 이 장의 화면 캡처 (390×844, DPR 3 = 1170×2532)
└── book/
    ├── chapter-04.md   ← 지금 보고 있는 원고
    └── devlog-04.md    ← 같은 번호의 개발 로그
```

- 1~3장의 **4단 고정 레이아웃, Safe Area 56px, 32×32 도트, 50:50 버튼, 5개 탭, `localStorage` 저장, 동료 참전 연출**은 손대지 않았습니다.

---

## 4.3 구현 기능

| 번호 | 기능 | 설명 |
|---|---|---|
| 1 | `normalizeCompanion(entry)` | `level`·`shards`·`role`·`baseIntervalMs` 기본값 주입. 옛 `lv`는 `level`로 흡수 (Ch.01~03 세이브 100% 호환) |
| 2 | 성장 비용 | `needShards = level × 3`, `needGold = level × 80` — **둘 다** 있어야 승급 |
| 3 | 역할 `atk`(공격형) | 기본 주기 **2.6초**, 레벨업 시 공격력 `max(atk+2, round(atk×1.30))` — 뚜렷하게 상승 |
| 4 | 역할 `spd`(속도형) | 기본 주기 **3.3초**, 레벨마다 **−90ms**(하한 1800ms) + **치명 +5%/레벨**(상한 40%) + 공격력 `max(atk+1, round(atk×1.12))` |
| 5 | 몬스터별 역할 매핑 | `data.js`의 몬스터 `role` — 슬라임·독버섯·머드 골렘·산호 게 = `atk`, 숲 늑대·운디네 정령·심연 해마 = `spd` |
| 6 | 포획 판정 35% | `CAPTURE_LINE = 0.35` — 기존 30% 문구·로직·버튼 안내 모두 35%로 통일 |
| 7 | 포획 비용 우선순위 | 가방의 **포획 그물** 우선 차감 → 없을 때만 골드 차감 (일반 **60 G** / ★보스 **150 G**) |
| 8 | 중복 조각 변환 | 이미 보유한 종이면 슬롯 없이 `shards` 증가 (일반 **+2** / ★보스 **+4**), 로그 `[포획] 슬라임 중복 → 조각 +2` |
| 9 | 실패 50% 환급 | 골드로 냈으면 절반(일반 30 G / ★보스 75 G) 환급. 아이템으로 냈으면 그물은 사라지고 같은 금액을 골드로 보전 |
| 10 | 3초 재시도 쿨타임 | `RT.captureCd = 3000` — 버튼 비활성 + `재시도 2.4초` 표시, 재클릭 차단 |
| 11 | `[동료]` 성장 카드 | `Lv.` 태그, 역할 태그, `조각 2/3`·`골드 80`·`강화` 버튼, 공격력·보너스·주기(·치명) 한 줄 표시 |
| 12 | 강화 버튼 상태 | 조건 충족 = 금빛 `강화`, 미충족 = `.off` 흐린 톤 + `aria-disabled`, 클릭 시 `강화 불가 — 조각 0/3 부족` 토스트 |
| 13 | 동료 공격 로그·치명 | `[동료] 슬라임(Lv.2)이 5 데미지!` · 속도형 치명타는 `[치명타]` 표기 + `li.crit`·`.popup.crit` |
| 14 | 동료 막타 골드/EXP 즉시 갱신 | `gainExp()`의 `renderTop()`·`renderVitals()` 경로 유지 (회귀 검증) |

---

## 4.4 세이브 정규화와 동료 성장 모델

### (1) 동료 한 마리의 새 모양

3장까지 동료는 `{ uid, monsterId, name, atk, lv }` 다섯 칸이었습니다. 4장부터는 아래처럼 바뀝니다.

```js
/* Ch.04-A 동료 한 마리 (localStorage에 저장되는 모양) */
{
  uid: 'cslime1',          // 고유 번호 (파티 편성은 이 값으로)
  monsterId: 'slime',      // 어떤 몬스터였는지
  name: '슬라임',
  atk: 4,                  // 현재 공격력 (강화할 때 갱신)
  level: 1,                // ← 옛 lv를 level로 통일
  shards: 0,               // ← 새 값: 같은 종을 중복 포획해 모은 조각
  role: 'atk',             // ← 새 값: 'atk'(공격형) / 'spd'(속도형)
  baseIntervalMs: 2600     // ← 새 값: 역할의 기본 공격 주기(ms)
}
```

### (2) `normalizeCompanion(entry)` — 무엇이 들어와도 이 모양으로

```js
// game/game.js — Ch.04-A
function defaultRoleOf(monsterId) {
  var def = MONSTERS[monsterId];
  var r = def && def.role;
  return COMP_ROLES[r] ? r : 'atk';
}

/* 구버전(Ch.01~03) 동료의 lv·누락 필드까지 흡수해 새 모델(level·shards·role·baseIntervalMs)로 정규화 */
function normalizeCompanion(entry) {
  if (!entry || !entry.uid || !MONSTERS[entry.monsterId]) return null;
  var def = MONSTERS[entry.monsterId];
  var roleId = COMP_ROLES[entry.role] ? entry.role : defaultRoleOf(entry.monsterId);
  var role = COMP_ROLES[roleId];
  var lvRaw = (entry.level !== undefined && entry.level !== null) ? entry.level : entry.lv;
  var level = Math.max(1, Math.floor(lvRaw) || 1);
  var shards = Math.max(0, Math.floor(entry.shards) || 0);
  var atk = Math.max(1, Math.floor(entry.atk) || Math.round(def.atk * 0.8));
  var baseIv = (typeof entry.baseIntervalMs === 'number' && isFinite(entry.baseIntervalMs))
    ? clamp(Math.round(entry.baseIntervalMs), 1000, 6000)
    : role.baseIntervalMs;
  return {
    uid: String(entry.uid),
    monsterId: entry.monsterId,
    name: entry.name || def.name,
    atk: atk,
    level: level,
    shards: shards,
    role: roleId,
    baseIntervalMs: baseIv
  };
}
```

- `load()`에서는 `d.companions = Array.isArray(d.companions) ? d.companions.map(normalizeCompanion).filter(Boolean) : []` 한 줄로 바뀌었습니다. **없는 항목·없는 몬스터는 `null`이 되어 걸러지고**, 살아남은 동료는 모두 새 구조로 채워집니다.
- **옛 `lv` → `level`**: `entry.level`이 없으면 `entry.lv`를 읽어 옮깁니다. 3장에서 레벨 2였던 슬라임은 그대로 **Lv.2**로 열립니다.
- **`shards` 없음 → 0**, **`role` 없음 → 몬스터 표(`data.js`의 `role`)대로**, **`baseIntervalMs` 없음 → 역할 기본값(2600/3300)**.
- 새로 포획한 동료도 `normalizeCompanion({ uid, monsterId, name, atk, level: 1, shards: 0 })`로 만들어 **한 가지 길**로만 생성됩니다.

### (3) 역할 두 가지 — 같은 레벨업이라도 다르게 자란다

```js
// game/game.js — Ch.04-A
var COMP_ROLES = {
  atk: { id: 'atk', label: '공격형', baseIntervalMs: 2600, atkGain: 1.30, atkFlat: 2, critGain: 0,    intervalStep: 0  },
  spd: { id: 'spd', label: '속도형', baseIntervalMs: 3300, atkGain: 1.12, atkFlat: 1, critGain: 0.05, intervalStep: 90 }
};
var COMP_INTERVAL_FLOOR = 1800; // 속도형 공격 주기 안전 하한선(ms) — 이보다 빠르지 않다
var COMP_CRIT_CAP = 0.40;       // 속도형 치명 확률 상한
var GROWTH_SHARDS_PER_LV = 3;   // needShards = level * 3
var GROWTH_GOLD_PER_LV = 80;    // needGold = level * 80
```

| 구분 | 공격형 `atk` | 속도형 `spd` |
|---|---|---|
| 어떤 몬스터 | 슬라임 · 독버섯 · 머드 골렘 · 산호 게 | 숲 늑대 · 운디네 정령 · 심연 해마 |
| 기본 공격 주기 | **2.6초** (`2600ms`) | **3.3초** (`3300ms`) |
| 레벨업 공격력 | `max(atk + 2, round(atk × 1.30))` — 뚜렷하게 상승 | `max(atk + 1, round(atk × 1.12))` — 완만하게 |
| 레벨업 주기 | 변화 없음 | 레벨마다 **−90ms**, **하한 1.8초** (`max(1800, base − (level−1)×90)`) |
| 레벨업 치명 | 없음 (0%) | 레벨마다 **+5%**, **상한 40%** (`min(0.40, (level−1)×0.05)`) |

```js
/* 공격 주기(ms) — 역할 기본값에서 레벨만큼 미세 단축, 안전 하한선 유지 */
function companionIntervalMs(c) {
  var role = companionRole(c);
  return Math.max(COMP_INTERVAL_FLOOR, c.baseIntervalMs - (c.level - 1) * role.intervalStep);
}

/* 속도형 치명 확률 보정 — 레벨당 +5%, 상한 40% (공격형은 0) */
function companionCritChance(c) {
  var role = companionRole(c);
  return role.critGain ? Math.min(COMP_CRIT_CAP, (c.level - 1) * role.critGain) : 0;
}

/* 성장 비용 — needShards = level * 3, needGold = level * 80 (둘 다 충족 시 승급) */
function needShards(level) { return level * GROWTH_SHARDS_PER_LV; }
function needGold(level) { return level * GROWTH_GOLD_PER_LV; }
```

- **왜 하한선인가?** 속도형 주기를 레벨마다 줄이기만 하면 높은 레벨에서 0.3초마다 때리는 기계가 됩니다. `Math.max(1800, …)`로 막아 두면 Lv.17부터는 더 빨라지지 않고, 대신 치명 확률이 계속 오릅니다.
- 3장의 슬롯별 주기(`COMP_INTERVALS = [2600, 3300]`)는 없어지고 **역할의 `baseIntervalMs`** 가 주기가 됩니다. 슬라임(2.6초)·늑대(3.3초) 조합은 3장과 똑같이 0.7초 어긋나서 움직입니다.

---

## 4.5 포획 판정 35% · 비용 처리 · 중복 조각 · 환급/쿨타임

### (1) 바뀐 상수 한 자리

```js
// game/game.js — Ch.04-A
var CAPTURE_LINE = 0.35;        // 포획 가능 HP 비율 35% (기존 30% → 35% 통일)
var CAPTURE_RETRY_MS = 3000;    // 포획 실패 후 재시도 쿨타임 3초
var CAPTURE_REFUND_RATE = 0.5;  // 포획 실패 시 비용 50% 환급
var CAPTURE_GOLD = { normal: 60, elite: 150 };    // 일반 60 G / ★보스 150 G
var CAPTURE_SHARDS = { normal: 2, elite: 4 };     // 중복 조각 일반 +2 / ★보스 +4
var CAPTURE_ITEM_ID = 'capture_net';              // 가방의 포획 아이템(골드보다 우선 소모)
```

- ★보스는 `data.js`에서 `elite: true`가 붙은 몬스터입니다(머드 골렘 ★, 심연 해마 ★).
- 30%였던 글자도 전부 35%로 바꿨습니다: 버튼 기본 안내 `35% 이하 가능`, 토스트 `HP 35% 이하일 때만 포획할 수 있다`, `[동료]` 탭 빈 안내 문구.

### (2) 버튼 상태 — HP 조건 + 3초 쿨타임을 함께 본다

```js
function updateCaptureBtn() {
  var btn = $('captureBtn');
  var hint = $('captureHint');
  var m = RT.monster;
  var inRange = !!(m && !RT.dead && m.hp / m.maxHp <= CAPTURE_LINE);
  var cooling = RT.captureCd > 0;
  var ready = inRange && !cooling;
  btn.disabled = !ready;
  btn.classList.toggle('ready', ready);
  btn.classList.toggle('cooling', inRange && cooling);
  if (inRange && cooling) {
    hint.textContent = '재시도 ' + (RT.captureCd / 1000).toFixed(1) + '초';
  } else {
    hint.textContent = ready ? '지금 포획 가능!' : '35% 이하 가능';
  }
  hint.classList.toggle('on', ready);
}
```

| 상태 | 버튼 | 안내 문구 |
|---|---|---|
| HP 35% 초과 | 잠김 | `35% 이하 가능` |
| HP 35% 이하 · 쿨타임 없음 | **금빛 `.ready`** | `지금 포획 가능!` |
| HP 35% 이하 · 3초 쿨타임 중 | 잠김 `.cooling` | `재시도 2.4초` |

### (3) `tryCapture()` — 비용 → 판정 → 성공/실패

```js
function tryCapture() {
  var m = RT.monster;
  if (!m || RT.dead) return;
  if (RT.captureCd > 0) {
    toast('포획 재시도까지 ' + (RT.captureCd / 1000).toFixed(1) + '초 남았다');
    return;
  }
  var ratio = m.hp / m.maxHp;
  if (ratio > CAPTURE_LINE) {
    toast('HP 35% 이하일 때만 포획할 수 있다');
    return;
  }
  var def = m.def;
  var costG = captureGoldCost(def);
  /* 비용 우선순위: 가방의 포획 아이템 우선 차감 → 없을 때만 골드 차감 */
  var usedItem = captureItemQty() > 0;
  if (usedItem) {
    removeItem(CAPTURE_ITEM_ID, 1);
  } else {
    if (S.gold < costG) {
      toast('골드가 부족하다 (포획 비용 ' + costG + ' G)');
      return;
    }
    S.gold -= costG;
  }
  RT.captureCd = CAPTURE_RETRY_MS;   /* 성공·실패 모두 3초 재시도 쿨타임 */
  renderTop();
  var chance = clamp(def.capture + (CAPTURE_LINE - ratio) * 0.9, 0.1, 0.95);

  if (Math.random() < chance) {
    /* … 성공: 중복이면 조각, 처음이면 동료 등록 … */
  } else {
    /* 실패: 비용 50% 환급 — 골드로 냈으면 골드 절반, 아이템으로 냈으면 같은 금액을 골드로 보전 */
    var refund = Math.floor(costG * CAPTURE_REFUND_RATE);
    S.gold += refund;
    var failMsg = usedItem
      ? '포획 실패… ' + withSubjectParticle(def.name) + ' 날뛴다! 그물 소모 · ' + refund + ' G 보전'
      : '포획 실패… ' + withSubjectParticle(def.name) + ' 날뛴다! ' + refund + ' G 환급';
    pushLog(failMsg, 'warn');
    toast('포획 실패 — ' + refund + ' G 환급 · 3초 뒤 재시도');
    popup('mon', '포획 실패', 'miss');
    renderTop();
    save();
    monsterAttack();
    updateCaptureBtn();
  }
}
```

**성공 갈래 — 중복이면 조각**

```js
var existing = S.companions.filter(function (c) { return c.monsterId === def.id; })[0];
if (existing) {
  /* Ch.04-A: 이미 보유한 종이면 새 슬롯을 늘리지 않고 조각으로 변환 (일반 +2 · ★보스 +4) */
  var gain = captureShardGain(def);
  existing.shards += gain;
  pushLog('[포획] ' + name + ' 중복 → 조각 +' + gain, 'cap');
  popup('hero', '조각 +' + gain, 'cap');
  toast(name + ' 중복 — 조각 +' + gain);
} else {
  var uid = 'c' + Date.now().toString(36) + Math.floor(Math.random() * 999);
  var comp = normalizeCompanion({ uid: uid, monsterId: def.id, name: name, atk: Math.round(def.atk * 0.8), level: 1, shards: 0 });
  S.companions.push(comp);
  pushLog('[포획] ' + name + ' 영입 → 동료 등록 (Lv.1 · ' + companionRole(comp).label + ')', 'cap');
  /* … 파티에 빈자리가 있으면 자동 합류 … */
}
```

**규칙을 표로 정리**

| 항목 | 일반 몬스터 | ★보스 (`elite: true`) |
|---|---|---|
| 포획 가능 HP | **35% 이하** (`hp / maxHp ≤ 0.35`) | 동일 |
| 비용 (아이템 없을 때) | **60 G** | **150 G** |
| 가방에 포획 그물이 있으면 | 그물 1개 소모 · **골드 0 G** | 동일 |
| 처음 잡은 종 | 동료 등록 (Lv.1 · 역할 자동) | 동일 |
| 중복 포획 | **조각 +2** · `[포획] 슬라임 중복 → 조각 +2` | **조각 +4** · `[포획] 머드 골렘 중복 → 조각 +4` |
| 실패 · 골드 사용 | **30 G** 환급 (60의 50%) | **75 G** 환급 (150의 50%) |
| 실패 · 아이템 사용 | 그물 소모 · **30 G** 보전 | 그물 소모 · **75 G** 보전 |
| 재시도 | **3초** 뒤 (성공·실패 모두) | 동일 |

> **아이템 사용 시 실패 규칙은 왜 이렇게 했나요?** 그물은 반 개로 돌려받을 수 없습니다. 그래서 **그물은 소모하되, 골드로 냈을 때와 같은 금액의 절반을 골드로 보전**합니다. \"골드로 낼 때의 절반\"이라는 50% 환급 원칙 하나로 두 경우가 일치합니다.

### (4) 포획 그물 — 새 아이템 하나

```js
// game/data.js — Ch.04-A
var ITEMS = {
  /* Ch.04-A: 포획 아이템 — 가방에 있으면 골드보다 먼저 소모된다 */
  capture_net: { id: 'capture_net', name: '포획 그물', type: 'capture', weight: 1, sell: 12, desc: '몬스터에게 던져 포획을 시도한다. 가방에 있으면 골드보다 먼저 소모된다' },
  /* … 기존 재료·무기·방어구 … */
};
```

- 몬스터 드롭표에 `{ id: 'capture_net', chance: 0.10~0.20 }`을 넣어 사냥하다 보면 가끔 떨어집니다.
- 가방(`panelBag`)의 정렬 순서에 `capture: 2`가 들어가고, 포획 그물은 `i-net`(그물망 8×8 도트) 아이콘과 **\"포획 아이템 · 골드보다 우선 소모\"** 설명을 보여 줍니다. 무기가 아니므로 `장착` 버튼은 붙지 않습니다.
- 3초 쿨타임은 `tick()`에서 `if (RT.captureCd > 0) RT.captureCd = Math.max(0, RT.captureCd - dt);`로 줄어들고, 새 몬스터가 등장(`spawn()`)하면 `RT.captureCd = 0`으로 초기화됩니다.

---

## 4.6 `[동료]` 탭 성장 카드 UI

### (1) 카드 한 장에 네 가지 정보를 한 줄씩

```js
// game/game.js — panelAllies() 안 (동료 한 마리 분)
'<div class="ally' + (inParty ? ' inparty' : '') + '" data-uid="' + escapeHtml(c.uid) + '">' +
'<span class="pic">' + DS.spriteSvg(def.sprite) + '</span>' +
'<span class="grow">' +
  '<span class="nm">' + c.name +
  ' <span class="lvtag">Lv.' + c.level + '</span>' +
  ' <span class="roletag ' + role.id + '">' + role.label + '</span></span>' +
  '<span class="sub" style="display:block">공격력 <span class="atk">' + c.atk + '</span> · 보너스 +' + Math.floor(c.atk / 2) + ' · ' + ivSec + '초' + critTxt + '</span>' +
  '<span class="growth">' +
  '<span class="gcell shardc' + (c.shards >= ns ? ' ok' : '') + '">조각 <b>' + c.shards + '/' + ns + '</b></span>' +
  '<span class="gcell goldc' + (S.gold >= ng ? ' ok' : '') + '">골드 <b>' + ng + '</b></span>' +
  '<button class="mini up gold' + (canUp ? '' : ' off') + '" type="button" data-act="promote" data-id="' + escapeHtml(c.uid) + '" aria-disabled="' + (canUp ? 'false' : 'true') + '">강화</button>' +
  '</span>' +
'</span>' +
'<button class="mini' + (inParty ? '' : ' gold') + '" type="button" data-act="party" data-id="' + escapeHtml(c.uid) + '"' +
(!inParty && S.party.length >= 2 ? ' disabled' : '') + '>' + (inParty ? '파티 해제' : '파티 편성') + '</button>' +
'</div>'
```

```text
┌──────────────────────────────────────────────────────────┐
│ [그림]  슬라임  [Lv.1] [공격형]              [파티 해제] │  ← 이름 · 레벨 · 역할
│         공격력 4 · 보너스 +2 · 2.6초                    │  ← 현재 성장 결과
│         조각 3/3   골드 80   [강화]                      │  ← 다음 승급 조건 + 버튼
└──────────────────────────────────────────────────────────┘
```

- **`조각 3/3`** 은 `c.shards / needShards(level)`, **`골드 80`** 은 `needGold(level)`입니다. 충족하면 초록·금색(`.ok`), 부족하면 붉은 기운입니다.
- **속도형**은 `· 3.1초 · 치명 10%`처럼 달라지는 주기와 치명 확률이 뒤에 붙습니다(치명 0%일 때는 숨김).
- `[동료]` 탭 머리 카드 설명도 4장 기준으로 바꿨습니다: \"편성 동료는 기사 옆에서 스스로 공격한다(공격형 2.6초 · 속도형 3.3초). 강화에는 조각(레벨×3)과 골드(레벨×80)가 든다.\"

### (2) \"비활성 톤인데 누르면 이유를 알려 준다\" — `disabled` 대신 `.off`

```css
/* game/style.css — Ch.04-A */
.ally .lvtag {
  display: inline-block; font-size: 9.5px; line-height: 12px; padding: 0 3px;
  color: #ffd98a; background: #171207; border: 1px solid #5c4a1c; vertical-align: 1px;
}
.ally .roletag {
  display: inline-block; font-size: 9px; line-height: 12px; padding: 0 3px;
  color: #a9c8ff; background: #0d0b16; border: 1px solid #353058; vertical-align: 1px;
}
.ally .roletag.spd { color: #7fe3e0; border-color: #24525a; }

.ally .growth { display: flex; align-items: center; gap: 5px; margin-top: 3px; }
.ally .gcell { font-size: 9.5px; color: #8c84a0; white-space: nowrap; font-variant-numeric: tabular-nums; }
.ally .gcell b { font-weight: 400; color: #ff9a9a; }
.ally .gcell.shardc.ok b { color: #9be6b8; }
.ally .gcell.goldc b { color: #ffb3b6; }
.ally .gcell.goldc.ok b { color: #ffd98a; }
.ally .growth .mini { padding: 2px 6px; font-size: 9.5px; line-height: 1.15; box-shadow: 0 1px 0 #08060d; }
.ally .growth .mini.off { opacity: .42; filter: saturate(.45) brightness(.8); }
```

- HTML의 `disabled` 속성을 주면 브라우저가 **클릭 이벤트 자체를 막아** 토스트를 띄울 수 없습니다. 그래서 `disabled` 대신 `class="off"` + `aria-disabled="true"`만 주고, `onPanelClick`이 `data-act="promote"`를 받아 항상 `promoteCompanion()`까지 갑니다.
- `promoteCompanion()`은 맨 앞에서 비용을 다시 확인하고, 모자라면 **무엇이 얼마나 모자라는지** 토스트로 알려 줍니다: `강화 불가 — 조각 0/3 부족`, 둘 다 모자라면 `강화 불가 — 조각 0/3 · 골드 20/80 부족`.
- **360×780 기준 줄바꿈·넘침 최소화**: `.ally .sub`에 `white-space: nowrap; overflow: hidden; text-overflow: ellipsis`를 걸어 한 줄(13px)을 유지하고, 성장 줄(`.growth`)은 한 줄(17px)에 버튼까지 들어가게 했습니다. 가로 폭 344px에서 `공격력 10 · 보너스 +5 · 3.2초 · 치명 5%`까지 잘리지 않습니다(자동 검증 T11.7).

---

## 4.7 핵심 코드 — 강화·동료 공격·루프

### (1) `promoteCompanion(uid)` — 조건 → 차감 → 승급 → 성장

```js
/* Ch.04-A: 동료 강화 — needShards(level×3)·needGold(level×80) 둘 다 충족 시 승급 */
function promoteCompanion(uid) {
  var c = S.companions.filter(function (x) { return x.uid === uid; })[0];
  if (!c) return;
  var ns = needShards(c.level);
  var ng = needGold(c.level);
  var lacks = [];
  if (c.shards < ns) lacks.push('조각 ' + c.shards + '/' + ns);
  if (S.gold < ng) lacks.push('골드 ' + S.gold + '/' + ng);
  if (lacks.length) {
    toast('강화 불가 — ' + lacks.join(' · ') + ' 부족');
    return;
  }
  var role = companionRole(c);
  c.shards -= ns;
  S.gold -= ng;
  c.level += 1;
  var beforeAtk = c.atk;
  c.atk = Math.max(c.atk + role.atkFlat, Math.round(c.atk * role.atkGain));
  pushLog('[동료] ' + c.name + '(Lv.' + c.level + ') 강화! 공격력 ' + beforeAtk + '→' + c.atk, 'gold');
  toast(c.name + ' Lv.' + c.level + ' 강화 완료! 공격력 ' + c.atk);
  renderAll();
  save();
}
```

- 슬라임 Lv.1(공격력 4)에 조각 3 + 골드 80을 내면 → **Lv.2 · 공격력 6** (`max(4+2, round(4×1.3)=5)` = 6).
- 숲 늑대 Lv.1(공격력 9)에 조각 3 + 골드 80을 내면 → **Lv.2 · 공격력 10 · 주기 3.2초 · 치명 5%**.
- 다음 승급 비용은 `level × 3`, `level × 80` — Lv.2 → Lv.3은 조각 6 + 골드 160입니다. 카드의 `조각 0/6`, `골드 160`이 바로 바뀝니다.
- `renderAll()` → `renderPanel()`이 카드를 다시 그리고, `save()`가 `localStorage`에 바로 씁니다.

### (2) `companionAttack(c)` — 레벨이 붙은 짧은 로그, 속도형은 치명타

```js
/* Ch.03: 동료 공격 — 런지 모션 + [동료] 로그 + 민트색 미니 데미지 팝업
   Ch.04-A: 레벨 표기 로그([동료] 슬라임(Lv.2)이 5 데미지!) · 속도형은 치명 확률 보정 */
function companionAttack(c) {
  var m = RT.monster;
  if (!m || RT.dead) return;
  allyLunge(c.uid);
  var crit = Math.random() < companionCritChance(c);
  var dmg = Math.max(1, Math.round(c.atk * (0.85 + Math.random() * 0.3) * (crit ? CRIT_MULT : 1) - m.def.def * 0.5));
  var tag = c.name + '(Lv.' + c.level + ')' + subjectParticle(c.name);
  pushLog('[동료] ' + tag + ' ' + dmg + ' 데미지!' + (crit ? ' [치명타]' : ''), crit ? 'crit' : 'comp');
  damageMonster(dmg, crit ? 'crit' : 'comp', crit ? dmg + '!' : String(dmg), true);
}

/* 받침 유무에 따라 '이' 또는 '가'를 돌려준다 — 슬라임이 / 늑대가 */
function subjectParticle(name) {
  var s = String(name || '');
  if (!s) return '이(가)';
  var code = s.charCodeAt(s.length - 1);
  if (code < 0xAC00 || code > 0xD7A3) return '이(가)';
  return (code - 0xAC00) % 28 > 0 ? '이' : '가';
}
```

- 받침 검사는 **이름(`슬라임`·`숲 늑대`)에만** 하고 `(Lv.2)`는 뒤에 붙입니다. 그래야 `슬라임(Lv.2)이`, `숲 늑대(Lv.2)가`가 자연스럽습니다.
- 치명타가 터지면 로그 끝에 `[치명타]`가 붙고 `li.crit`(주황금)·`.popup.crit`(26px)로 표시됩니다. 일반 공격은 3장과 같은 민트 `li.comp`·`.popup.comp` 그대로입니다.

### (3) `tick()` — 역할 주기로 동료 타이머를 돌린다

```js
if (S.auto || RT.engaged) {
  st.party.forEach(function (c) {
    var iv = companionIntervalMs(c);   /* Ch.04-A: 역할 기본 주기(2.6초·3.3초)에서 속도형은 레벨만큼 단축 */
    var t = (RT.compAcc[c.uid] || 0) + dt;
    if (t >= iv) { t = 0; companionAttack(c); }
    RT.compAcc[c.uid] = t;
  });
}
```

- 3장의 `slot` 기준 주기 대신 **동료 자신의 `level`·`role`·`baseIntervalMs`** 로 주기를 계산합니다.
- 자동 사냥 ON이거나 수동 공격으로 교전(`RT.engaged`)한 뒤에만 돌아가는 규칙, 새 몬스터에서 타이머를 0으로 되돌리는 규칙은 3장 그대로입니다.

---

## 4.8 이번 장의 수치 정리

| 항목 | 수치 | 근거 |
|---|---|---|
| 포획 가능 HP | **35% 이하** | 3장 30%에서 상향 — 60 G를 내고 도전할 만한 여유를 주되, 마무리 직전 스킬 한 방에 죽지 않게 |
| 포획 비용 | 일반 **60 G** / ★보스 **150 G** | 일반 몬스터 처치 골드(10~26 G)의 몇 배, ★보스(35~55 G)는 더 큰 값 |
| 중복 조각 | 일반 **+2** / ★보스 **+4** | Lv.1→2에 조각 3이 필요 → 같은 종을 2번 잡으면 한 번은 강화 가능(★보스는 1번) |
| 승급 비용 | 조각 `level × 3` · 골드 `level × 80` | 레벨이 오를수록 선형으로 비싸진다 — 이후 레벨 값은 3, 6, 9… / 80, 160, 240… |
| 실패 환급 | 비용의 **50%** (30 G / 75 G) | 실패해도 절반은 돌아와 다음 도전이 가능 |
| 재시도 쿨타임 | **3초** | 실패 직후 연타로 골드만 날리지 않게, 몬스터의 한 번 공격(1.8~2.4초)보다 길게 |
| 공격형 성장 | `max(atk+2, round(atk×1.30))` | Lv.1 4 → Lv.2 6(×1.5) → Lv.3 8 → 뚜렷한 체감 |
| 속도형 성장 | 공격력 `max(atk+1, round(atk×1.12))` · 주기 **−90ms/레벨** · 치명 **+5%/레벨** | 주기는 3.3→3.21→3.12초처럼 미세하게, 대신 치명이 붙어 차이를 느낀다 |
| 주기 하한선 | **1800ms** | Lv.17 이후 더 빨라지지 않는다 (20레벨 1.8초) |
| 치명 확률 상한 | **40%** | Lv.9에서 도달 |
| 포획 그물 | 무게 1 · 판매 12 G · 드롭 10~20% | 골드 대신 쓰고 싶을 때 가방에서 먼저 나가는 아이템 |

---

## 4.9 직접 해 보기

1. **강화 비용 바꾸기** — `game.js`의 `GROWTH_SHARDS_PER_LV = 3`, `GROWTH_GOLD_PER_LV = 80`을 `1`, `20`으로 바꾸면 카드의 `조각 0/1`, `골드 20`이 바로 바뀌고 훨씬 빨리 강화됩니다.
2. **역할 바꾸기** — `data.js`의 `wolf`에 `role: 'atk'`를 넣으면 숲 늑대가 공격형이 됩니다. 옛 세이브에 이미 `role: 'spd'`가 저장된 늑대는 그대로 속도형으로 남습니다(세이브의 `role`이 우선).
3. **하한선 확인하기** — 숲 늑대를 Lv.20으로 강화해 보면 카드에 `1.8초 · 치명 40%`가 보입니다. `COMP_INTERVAL_FLOOR`를 지우면 1.6초대로 내려갑니다.
4. **환급률 바꾸기** — `CAPTURE_REFUND_RATE = 0.5`를 `0`으로 두면 실패 시 비용을 전부 잃습니다. 0.5와 비교해 보세요.
5. **포획 그물 꺼내 보기** — `slime`의 드롭표에서 `capture_net`의 `chance`를 `1`로 잠시 바꾸면 슬라임을 잡을 때마다 하나씩 떨어집니다. 가방에 쌓인 그물로 포획하면 골드가 그대로인지 확인해 보세요.

---

## 4.10 테스트 체크리스트 (휴대폰에서 직접 — 5가지)

- [ ] 몬스터 HP를 36% 정도로 두면 포획 버튼이 잠겨 있고 **`35% 이하 가능`**, 35% 아래로 내려가면 금빛 **`지금 포획 가능!`** 이 되는가?
- [ ] 가방에 **포획 그물**이 있을 때 포획하면 그물이 먼저 줄고 **골드는 그대로**인가? 그물이 없을 때는 **60 G**(★보스 150 G)가 나가는가?
- [ ] 이미 가진 몬스터를 또 잡으면 동료 수가 늘지 않고 카드의 **조각이 +2**(★보스 +4) 늘고 **`[포획] … 중복 → 조각 +2`** 로그가 보이는가?
- [ ] 포획에 실패하면 **50% 환급** 로그가 뜨고 버튼에 **`재시도 2.N초`** 가 보이다가 3초 뒤 다시 눌리는가?
- [ ] `[동료]` 탭서 **조각과 골드가 조건을 채운 동료**의 `강화`가 금빛으로 바뀌고, 누르면 Lv.과 공격력이 오르며 새로고침 뒤에도 유지되는가? 조건이 모자란 동료의 `강화`를 누르면 부족한 항목이 토스트로 알려 오는가?

**개발 중 자동 검증 결과 (Playwright/Chromium · 390×844 DPR 3 · 360×780 DPR 2 — 115항목 전부 통과 · 콘솔/페이지 에러 0건)**

3장 회귀 76항목(제목 `Ch.04-A`·로그 레벨 표기 등 바뀐 기대값 반영)은 모두 통과했고, 새로 넣은 Ch.04-A 검증 39항목은 아래와 같습니다.

| 검증 항목 | 결과 |
|---|---|
| 산호 게 100 HP → **36/100(36%)** 에서 버튼 비활성 · `35% 이하 가능` · 강제 클릭도 토스트로 차단(골드·동료 변화 0) | 통과 |
| 같은 몬스터 **35/100(정확히 35%)** → `지금 포획 가능!` · 판정 실행 · 골드 60 G 차감(310→250) · 신규 동료 정규화(`level 1 · shards 0 · role atk · baseIntervalMs 2600`) | 통과 |
| 슬라임 3/45에서 포획 → **포획 그물 먼저 소모**(가방에 슬라임 점액만 남음) · 골드 310 G 그대로 · 신규 동료 등록 | 통과 |
| 슬라임 중복 포획 → `companions` 1마리 유지 · **shards 0→2** · `[포획] 슬라임 중복 → 조각 +2`(`li.cap`) · 일반 비용 60 G(310→250) | 통과 |
| ★보스 머드 골렘 중복 → **조각 +4** · 비용 150 G(310→160) · `[포획] 머드 골렘 중복 → 조각 +4` | 통과 |
| `[동료]` 카드: `Lv.1` · `공격형/속도형` · `조각 3/3` · `골드 80` · `강화` 버튼(충족=금빛/미충족=.off opacity 0.42) | 통과 |
| 조건 미충족 강화 클릭 → `강화 불가 — 조각 0/3 부족` 토스트 · 상태 불변 | 통과 |
| 조건 충족 강화 → 슬라임 Lv.1→2 · 공격력 4→6 · 조각 3/3 소모 · 골드 100→20 · `[동료] 슬라임(Lv.2) 강화! 공격력 4→6` · 카드 `조각 0/6 · 골드 160` | 통과 |
| 새로고침 후 localStorage에서 **Lv.2 · 공격력 6 · shards 0** 유지 | 통과 |
| 속도형 늑대 Lv.1(3.3초)→Lv.2: 공격력 9→10 · **3.2초**(90ms 단축) · **치명 5%** · `role spd · baseIntervalMs 3300` | 통과 |
| 속도형 Lv.6 실전: 첫 공격 **2874ms**(2.85초 주기) · 치명 25% 보정으로 `[동료] 숲 늑대(Lv.6)가 27 데미지! [치명타]`(`li.crit`) | 통과 |
| 속도형 Lv.20: 주기 하한 **1.8초** · 치명 상한 **40%** · 비용 `조각 0/60 · 골드 1600` | 통과 |
| 구버전 Ch.03 세이브(`lv`만 있음) → `level 2/1 · shards 0 · role atk/spd · baseIntervalMs 2600/3300` 자동 보정 · 카드 `Lv.2 · 조각 0/6 · 골드 160` | 통과 |
| 동료 막타 순간: `[동료] 슬라임(Lv.1)이 30 데미지!` → `슬라임 처치! +15 EXP, +10 골드` 와 **같은 샘플**에서 골드 `310→320 G` · EXP `12→27/95` 즉시 반영 | 통과 |
| 포획 실패(머드 골렘, 150 G) → **75 G 환급**(310−150+75=235 G) · `포획 실패… 머드 골렘이 날뛴다! 75 G 환급` | 통과 |
| 실패 직후 **3초 쿨타임**: 버튼 잠김 · `재시도 2.N초` · 재클릭 시 `포획 재시도까지 N초 남았다` · 3초 뒤 `.ready` 복귀 | 통과 |
| 아이템 사용 실패: 그물 소모 · **75 G 골드 보전**(310→385 G) · `그물 소모 · 75 G 보전` | 통과 |
| 360×780 `[동료]` 카드 2마리: 가로 넘침 0 · 서브텍스트 한 줄(13px) · 성장 줄 한 줄(17px) · 버튼이 패널 안 | 통과 |
| 390×844 · 360×780 콘솔/페이지 에러 **0건** | 통과 |

**캡처**: [`assets/ch04-growth-preview.png`](../assets/ch04-growth-preview.png) — 390×844, DPR 3 (1170×2532).
시나리오: 슬라임 45 HP를 기본 공격 2번(20+20)으로 **5/45(11%)** → `[포획 시도]` → 중복 포획 성공(`조각 +2`, 골드 310→250 G) → 다음 몬스터 등장 후 `[동료]` 탭. 화면에는 **전투 로그 `[포획] 슬라임 중복 → 조각 +2`**, **`Lv.1` · `공격형` · `조각 3/3`(초록) · `골드 80`(금색) · `강화`(금빛 활성)** 카드, 상단 **`250 G`** 가 함께 보입니다.

---

## 4.11 자주 막히는 부분

| 증상 | 원인 | 해결 |
|---|---|---|
| 옛 세이브를 불러왔더니 동료 카드가 비어 있거나 오류가 난다 | 3장 동료에는 `level`·`shards`·`role`이 없다 | `load()`에서 `normalizeCompanion()`을 거쳐 `lv → level`, 나머지 기본값을 채운다 |
| 늑대가 예전처럼 2.6초에 때린다 | 세이브에 `role: 'atk'`가 이미 들어가 있거나 몬스터 표의 `role`이 바뀜 | `data.js`의 `wolf.role`을 확인. 세이브의 `role`이 있으면 그것이 우선 |
| 강화 버튼을 눌러도 토스트가 안 뜬다 | HTML에 `disabled`를 줬다 | `disabled` 대신 `.off` + `aria-disabled="true"`만 주고 `data-act="promote"` 핸들러에서 비용을 검사하게 한다 |
| 포획 버튼이 금빛인데 눌러도 반응이 없다 | 3초 쿨타임이 남아 있음 | `updateCaptureBtn()`이 쿨타임 중에는 `ready`를 끄고 `재시도 N초`를 띄움 — `RT.captureCd` 확인 |
| 중복 포획했는데 동료가 두 마리가 된다 | 보유 여부를 `uid`로 비교함 | 종(`monsterId`)으로 비교해야 한다: `c.monsterId === def.id` |
| 실패했는데 골드가 그대로 빠졌다 | `refund` 추가를 빠뜨림 | 실패 갈래에서 `S.gold += Math.floor(costG * CAPTURE_REFUND_RATE)` 후 `renderTop()` |
| 360px에서 카드 설명이 두 줄로 넘친다 | `.sub`에 `nowrap`·글자 크기 조절 누락 | `.ally .sub { white-space: nowrap; overflow: hidden; text-overflow: ellipsis }`, `.growth`는 `flex` 한 줄 |
| 속도형 치명타가 로그에 안 보인다 | 확률이 0%이거나(`Lv.1`), 치명타 갈래에서 `comp` 클래스만 씀 | `companionCritChance(c)` 확인 · 치명타는 `li.crit` + `[치명타]` 표기 |

---

## 4.12 회고

- **배운 것**
  - **새 필드는 정규화 함수 하나로 들인다** — `normalizeCompanion()`이 옛 `lv`부터 빠진 `shards`까지 한 곳에서 메우니, 게임의 나머지 코드는 새 구조만 알면 된다.
  - **\"누르면 이유를 알려 주는 버튼\"** — `disabled`는 클릭을 막아 버려서 도움말을 줄 수 없다. 시각적 비활성(`.off`)과 기능적 차단(`promoteCompanion()` 첫머리의 비용 확인)을 나누면 UX가 좋아진다.
  - **비용 규칙은 한 함수 안에 순서대로** — (재시도 확인 → HP 35% 확인 → 아이템/골드 차감 → 판정 → 성공/환급·쿨타임). 순서가 눈에 보이면 시험이 쉽다.
  - **역할로 차이를 만든다** — 같은 \"레벨업\"이라도 공격형은 공격력, 속도형은 주기+치명으로 보상이 달라서 카드만 봐도 동료의 개성이 보인다. 대신 하한선·상한선으로 밸런스가 무너지지 않게 막는다.
- **아쉬운 점**
  - 동료에게 아직 HP·피격이 없다(기사만 맞고 동료는 무적).
  - 조각은 해당 종의 중복 포획으로만 모은다. 다른 재료로 조각을 바꾸는 길은 아직 없다.
  - 효과음(BGM·타격음·포획 성공음)은 여전히 없다.
- **다음 장 예고 (Ch.04-B)**
  - 가방의 **장비 비교**(현재 장비 vs 후보 장비 능력치 차이)와 **효과음**, 그리고 동료가 맞고 쓰러지는 전투를 이어 붙입니다.
  - *(실제 `Ch.04-B`는 아래 `4.13` 절의 **자동 사냥 포획 가드레일 · 스킬 우선순위 · 운디네 해안 2층 동기화**로 먼저 진행했습니다. 동료 HP·효과음·장비 비교는 다음 장으로 이어집니다.)*

---

## 4.13 [Ch.04-B] 자동 사냥 포획 가드레일 · 스킬 우선순위 · 운디네 해안 2층 동기화

![Ch.04-B 운디네 해안 - 2층 미리보기](../assets/ch04b-undine-preview.png)

<sub>▲ Ch.04-B 실제 플레이 화면 (390×844, DPR 3) — `운디네 해안 - 2층` 해안 타일, ★심연 해마(`16/175`, 금색 고리), 동료 슬라임·숲 늑대, `자동 사냥 ON`, 전투 로그 3줄 **`화염 베기! 심연 해마에게 92 데미지!` · `[동료] 슬라임(Lv.2)이 5 데미지!` · `강타! 심연 해마에게 62 데미지!`**, 사냥 탭의 `운디네 해안 - 2층` 현재 카드. 가방에 그물이 없어 포획 버튼은 `35% 이하 가능`(수동 클릭 대기) 상태다</sub>

> 4장-A까지 자동 사냥은 **기본 공격만** 반복했고, 포획은 항상 손으로 눌러야 했습니다. 4장-B에서는 ① 자동 사냥이 **스킬을 우선순위대로** 쓰게 하고, ② 자동 포획은 **포획 그물이 있을 때만** 돌아가게 막고(골드는 절대 자동으로 쓰지 않음), ③ **운디네 해안 - 2층**으로 옮길 때 이름·스프라이트·HP 바·로그·팝업·포획 상태·타일 배경이 한 번에 바뀌도록 맞춥니다.

### (1) 이번에 더한 규칙 세 가지

| 규칙 | 정확한 조건 | 결과 |
|---|---|---|
| **자동 포획** | `S.auto === true` **그리고** 몬스터 HP ≤ **35%** **그리고** 가방에 **포획 그물 ≥ 1** **그리고** 재시도 쿨타임(`RT.captureCd`) 만료 | 그물 **1개 차감 후** 기존 확률로 판정. 성공·중복은 기존 로그 그대로(`[포획] 슬라임 중복 → 조각 +2`), 실패는 기존 규칙 그대로(50% 골드 보전 · **3초 쿨타임**) |
| **그물 0개 가드레일** | 위 조건 중 그물이 0이면 **아무 일도 하지 않는다** | 골드 **변동 0**. 버튼은 `35% 이하 가능` 안내로 **수동 클릭 대기**(누르면 그때만 60 G/150 G 사용) |
| **자동 스킬 우선순위** | `S.auto === true`일 때 자동 공격 타이밍(**1.3초**)마다 위에서부터 확인 | ① 기사 HP **45% 이하** + `치유의 숨결` 준비 → **치유의 숨결** ② `화염 베기` ③ `강타` → 셋 다 안 되면 기본 공격 |

### (2) 자동 포획 가드레일 — `autoCaptureReady()` + `tryCapture(true)`

자동 포획은 새 함수를 또 만들지 않고, 손으로 누르는 `tryCapture()`에 **`autoOnly` 인자**를 하나 더해 같은 판정 코드를 씁니다. 대신 자동일 때는 **그물이 없으면 첫머리에서 즉시 `return false`** — 골드로 대신 내는 길을 아예 열어 두지 않습니다.

```js
/* 자동 포획 발동 조건: S.auto === true && 몬스터 HP <= 35% && 그물 > 0 && 재시도 쿨타임 만료 */
function autoCaptureReady() {
  if (!S.auto || RT.dead) return false;
  var m = RT.monster;
  if (!m) return false;
  if (m.hp / m.maxHp > CAPTURE_LINE) return false;   // 35% 초과
  if (RT.captureCd > 0) return false;                // 3초 쿨타임
  if (captureItemQty() <= 0) return false;           // 그물 0개 → 건너뜀(골드 금지)
  return true;
}
```

```js
function tryCapture(autoOnly) {
  var isAuto = autoOnly === true;      // 버튼 클릭 이벤트는 true 가 아니다
  ...
  var netQty = captureItemQty();
  /* Ch.04-B: 자동 포획은 그물이 있을 때만 — 그물이 없으면 골드로 대신하지 않고 건너뜀 */
  if (isAuto && netQty <= 0) return false;
  var usedItem = netQty > 0;
  if (usedItem) {
    removeItem(CAPTURE_ITEM_ID, 1);
  } else {
    if (S.gold < costG) { if (!isAuto) toast('골드가 부족하다 ...'); return false; }
    S.gold -= costG;
  }
  RT.captureCd = CAPTURE_RETRY_MS;     // 성공·실패 모두 3초
  // ↓ 이후 판정·성공(중복 조각)·실패(50% 보전·monsterAttack)는 4장-A 코드 그대로
}
```

`tick()`에서는 **플레이어 자동 공격 바로 다음, 몬스터 공격 바로 전**에 한 줄을 넣습니다. 그래서 이번 틱의 공격으로 HP가 35% 이하가 되면 **같은 틱에** 자동 판정이 이어집니다. 실패하면 `tryCapture()` 안에서 `monsterAttack()`이 불리고 몬스터 공격 타이머가 0으로 돌아가므로 같은 틱에 두 번 맞지 않습니다.

```js
if (RT.monster && S.auto) {
  RT.acc.player += dt;
  if (RT.acc.player >= AUTO_INTERVAL) autoAttack();      // Ch.04-B: 스킬 우선순위 → 기본 공격
}
if (RT.monster && autoCaptureReady()) tryCapture(true);   // Ch.04-B: 그물이 있을 때만 자동 포획
if (RT.monster) { RT.acc.mon += dt; if (RT.acc.mon >= RT.monster.def.interval) monsterAttack(); }
```

버튼 안내(`updateCaptureBtn()`)에는 **`auto-wait`** 상태를 하나 더했습니다. 자동 사냥 중에 HP가 35% 이하인데 그물이 없으면 버튼은 누를 수 있는(골드 수동 포획) 상태로 두되, 안내는 **`35% 이하 가능`** 으로 차분하게 보여 줍니다. 빨간 점(`.capture-hint.on`)과 빨간 준비 점(`::before`)은 이때 끕니다.

```js
var autoWaitNoNet = ready && S.auto && captureItemQty() <= 0;
btn.classList.toggle('auto-wait', autoWaitNoNet);
if (inRange && cooling) hint.textContent = '재시도 ' + (RT.captureCd / 1000).toFixed(1) + '초';
else if (autoWaitNoNet) hint.textContent = '35% 이하 가능';
else hint.textContent = ready ? '지금 포획 가능!' : '35% 이하 가능';
hint.classList.toggle('on', ready && !autoWaitNoNet);
```

### (3) 자동 사냥 스킬 우선순위 — `skillReady()` + `autoAttack()`

자동 공격 타이밍(`AUTO_INTERVAL = 1300ms`)에 `basicAttack()` 대신 `autoAttack()`을 부릅니다. `autoAttack()`은 위에서부터 **쓸 수 있는지**(쿨타임 0 · MP 충분 · 치유는 HP가 가득 차지 않았을 때) 확인하고, 되면 **기존 `useSkill()`을 그대로** 호출합니다. 그래서 스킬 이펙트 3종·전투 창 전용 셰이크·치명타(15% · 1.6배)·`7.6s` 중앙 쿨타임 표시가 손으로 쓸 때와 똑같이 따라옵니다.

```js
function skillReady(id, st) {
  var sk = SKILLS.filter(function (s) { return s.id === id; })[0];
  if (!sk) return false;
  if ((RT.cds[id] || 0) > 0) return false;   // 쿨타임
  if (S.mp < sk.mp) return false;            // MP
  if (sk.type === 'heal' && S.hp >= st.maxHp) return false;
  return true;
}

function autoAttack() {
  if (RT.dead) return;
  var st = stats();
  var hpRatio = S.hp / st.maxHp;
  if (hpRatio <= AUTO_HEAL_LINE && skillReady('heal', st)) { RT.acc.player = 0; useSkill('heal'); return; }   // ① HP 45% 이하
  if (skillReady('flame', st)) { RT.acc.player = 0; useSkill('flame'); return; }                             // ② 화염 베기
  if (skillReady('strike', st)) { RT.acc.player = 0; useSkill('strike'); return; }                           // ③ 강타
  basicAttack();   // 셋 다 안 되면 기본 공격(통과하면 basicAttack 이 acc.player 를 0으로)
}
```

| 순서 | 조건 | 스킬 | 4장-B 검증 장면(Lv.5 · 무기 녹슨 장검 · 머드 골렘 145 HP) |
|---|---|---|---|
| ① | 기사 HP **≤ 45%** 그리고 MP ≥ 12 · 쿨타임 0 | **치유의 숨결** | HP 80/188(42.6%) → 1.3초에 **`치유의 숨결 — HP +66`** (HP 146/188 · MP 46→34 · 셰이크 없음) |
| ② | MP ≥ 15 · 쿨타임 0 | **화염 베기** | 2.6초, HP 72%로 회복된 뒤 **`화염 베기! 머드 골렘에게 66 데미지!`** (MP 35→20 · 셰이크 · `.fx-flame`) |
| ③ | MP ≥ 8 · 쿨타임 0 | **강타** | 3.9초 **`강타! 머드 골렘에게 45 데미지!`** (MP 21→13 · 셰이크 · `.fx-strike`) |
| — | 셋 다 쿨타임/MP 부족 | 기본 공격 | 5.2초 **`머드 골렘에게 20 데미지!`** (스킬 쿨타임이 모두 돌고 있을 때) |

> **치명타 연동 확인** — 자동 화염 베기에도 치명타(15% · 1.6배)가 그대로 붙습니다. 난수 0.05로 고정한 검증에서 **`[CRIT] 화염 베기! 머드 골렘에게 98 데미지!`**(금색 `li.crit`) · 26px `98!` 팝업(`critPop`) · 셰이크 · 화염 쿨타임 `8.0s` 표시가 확인됐습니다.

### (4) 운디네 해안 - 2층 연결과 대상 동기화

2층으로 옮기는 순간 어긋나기 쉬운 것들을 `clearBattleTransient()` 한 곳에서 모두 비우고, `changeRegion()`이 **새 층 안내 로그 → `spawn()` → `renderAll()` → `save()`** 순서로 다시 채웁니다.

```js
function clearBattleTransient() {
  ['fxLayer', 'popupLayer'].forEach(function (id) { var layer = $(id); if (layer) layer.innerHTML = ''; });
  RT.acc.player = 0; RT.acc.mon = 0; RT.acc.respawn = 0;   // 이전 대상 타이머
  RT.engaged = false;      // 교전 상태
  RT.compAcc = {};         // 동료 공격 타이머
  RT.captureCd = 0;        // 포획 재시도 쿨타임
  RT.lastTap = 0;
  $('monSprite').classList.remove('hit', 'attack', 'spawn');
}

function changeRegion(id) {
  var r = regionOf(id);
  if (S.region === r.id) return;
  S.region = r.id;
  S.currentFloor = r.floor;            // 지역과 층 정보를 항상 함께 갱신
  clearBattleTransient();              // 이전 대상의 팝업·이펙트·타이머·교전·포획 쿨타임 초기화
  RT.monster = null;
  S.log = [];                          // 이전 층 대상 이름이 새 층 로그에 남지 않는다
  pushLog(r.label + '에 들어섰다.' + (S.level < r.rec ? ' (권장 Lv.' + r.rec + ')' : ''), 'gold');
  spawn();                             // 새 층 몬스터로 이름·스프라이트·HP 바·타일 배경까지 한 번에 동기화
  renderAll();
  save();
  toast(r.label + '으로 이동' + (S.level < r.rec ? ' · 권장 Lv.' + r.rec : ''));
}
```

| 어긋나기 쉬운 것 | 4장-B에서 맞춘 방법 |
|---|---|
| 상단 바 지역 이름 | `renderTop()`이 `regionName` · `data-region` 과 함께 **`data-floor`**(`"1"`/`"2"`)도 써 둔다 |
| 전투 대상 이름·스프라이트·HP 바 | `spawn()`이 새 층 가중치로 뽑고 `renderMonster(true)`가 스프라이트를 갈아 끼우며 `dead`·`attack`을 지운다 |
| 이전 몬스터의 팝업·이펙트 | `clearBattleTransient()`가 `#popupLayer`·`#fxLayer`를 비운다 |
| 이전 몬스터의 지연 타이머 | `RT.gen`(대상 세대)을 `spawn()`마다 +1, `renderMonster`·`shake`·`lunge`의 `setTimeout`은 세대가 같을 때만 클래스를 지운다 |
| 이전 대상 타이머·교전 | `acc.player` · `acc.mon` · `acc.respawn` · `engaged` · `compAcc` · `captureCd` 초기화 → **이동 직후 1.0초 동안 새 몬스터·기사 HP 변화 0**, 첫 피해는 이동 **약 1.3초 뒤**(리셋 전이라면 ~0.3초에 터졌을 타이밍) |
| 로그 대상 이름 | 이동 시 `S.log = []` 후 새 층 안내 한 줄부터 시작 → `운디네 해안 - 2층에 들어섰다.` → 다음 공격부터 `산호 게에게 20 데미지!` |
| 포획 상태 | `captureCd = 0` → 이전 3초 쿨타임(`재시도 N.N초`)이 남지 않고, 새 몬스터 가득 찬 HP에 맞춰 비활성 `35% 이하 가능` |
| 타일 배경 | `renderTop()`이 바꾼 `data-region`으로 `#app[data-region="undine-coast"] #battle` · `.bg-tiles` 규칙이 적용된다(전투 창 `#0b1410` → `#0a1520`) |
| 권장 Lv.5 경고 | 사냥 탭 카드의 `.tag.danger` `권장 Lv.5` 유지 · Lv.5 미만이면 진입 로그 `(권장 Lv.5)` + 토스트 `운디네 해안 - 2층으로 이동 · 권장 Lv.5` |

### (5) 세이브 정규화 — `currentFloor` 와 `auto` 기본값

`defaultState()`에 **`currentFloor: 1`** 을 넣고, `load()`에서 **지역 ID(`region`)와 층(`currentFloor`)을 항상 짝이 맞게** 맞춥니다. 지역이 유효하면 지역이 우선이고, 지역이 없거나 깨졌으면 `currentFloor`로 지역을 찾고, 그것도 없으면 1층(클레이 숲)입니다. `auto`는 저장에 없거나 깨졌으면 **ON**(`d.auto !== false`)입니다.

```js
var floorRaw = Math.floor(Number(d.currentFloor));
var regionValid = REGIONS.some(function (r) { return r.id === d.region; });
if (!regionValid) {
  var byFloor = REGIONS.filter(function (r) { return r.floor === floorRaw; })[0];
  d.region = byFloor ? byFloor.id : REGIONS[0].id;
}
d.currentFloor = regionOf(d.region).floor;   // 지역이 우선 — 항상 짝이 맞는다
d.auto = d.auto !== false;                    // 자동 사냥 기본값 ON
```

| 들어온 세이브 | 결과 |
|---|---|
| Ch.04-A 세이브(`currentFloor` 없음 · `region: 'undine-coast'` · `auto: false`) | `currentFloor: 2` 보정 · 2층 화면 · `auto: false` 유지 |
| Ch.01 스타일(`region` · `currentFloor` · `auto` · `companions` 모두 없음) | `region: 'clay-forest'` · `currentFloor: 1` · `auto: true`(자동 사냥 ON 기본값) |
| `region: 'broken-region'` + `currentFloor: 2` | `currentFloor`로 지역 복원 → `region: 'undine-coast'` · 2층 |
| `region: 'clay-forest'` + `currentFloor: 2`(불일치) | **지역 우선** → 1층 · `currentFloor: 1`로 보정 |

### (6) 사냥 탭 자동 규칙 안내

사냥 탭(`panelHunt()`) 맨 위에 `.hunt-note` 한 칸을 두어 규칙을 짧게 보여 줍니다(가로 넘침 없이 360px에서도 한 줄씩 줄바꿈).

> **자동 사냥 규칙** · HP 45% 이하 **치유의 숨결** → **화염 베기** → **강타** 순서로 발동
> HP 35% 이하에서 **포획 그물**이 있으면 자동 포획 · 그물이 없으면 골드를 쓰지 않고 수동 클릭 대기

### (7) 이번에 더한 수치 (Ch.04-B)

| 항목 | 수치 | 근거 |
|---|---|---|
| 자동 스킬 확인 간격 | **1.3초** (`AUTO_INTERVAL`) | 4장-A까지의 자동 공격 타이밍 그대로 |
| 치유의 숨결 최우선 조건 | 기사 HP **≤ 45%** (`AUTO_HEAL_LINE`) | HP 절반이 무너지기 전에 챙기되, 스킬 낭비를 줄이는 선 |
| 자동 포획 HP 문턱 | **≤ 35%** (`CAPTURE_LINE`) | 손으로 누르는 포획과 같은 문턱 — 36%에서는 자동도 안 돈다 |
| 자동 포획 비용 | **포획 그물 1개만** (골드 0) | 그물이 0개면 아예 건너뛴다 — 골드는 사용자가 누를 때만 |
| 자동 포획 실패 | 기존 규칙 그대로 `50%` 골드 보전 · **3초** 쿨타임 | 그물로 냈으므로 `floor(비용×0.5)` G 보전(일반 30 G / ★보스 75 G) |
| 층(지역) 정보 | `currentFloor` = `region.floor` (1 / 2) | `load()`에서 항상 짝이 맞게 보정 · `#app[data-floor]`로 표시 |
| 2층 권장 레벨 | **Lv.5** (`REGIONS[].rec`) | 기존 경고 배지 `.tag.danger` · 진입 로그·토스트 문구 유지 |

### (8) 자동 검증 결과 (Ch.04-B)

**환경**: 자체 호스팅 `python3 -m http.server` + Chromium(Playwright, headless), 모바일 에뮬레이션(터치)
**뷰포트**: 390×844 DPR 3 · 360×780 DPR 2 — **165 / 165 통과 · 콘솔/페이지 에러 0건**
**테스트 스크립트**: `/workspace/tmp/ch04b_test.py` · **캡처 스크립트**: `/workspace/tmp/ch04b_capture.py` (저장소에는 넣지 않음)

- **Ch.01~04-A 회귀 115항목**: 모두 통과. 바뀐 기대값은 두 곳뿐입니다 — ① 타이틀 `Ch.04-A` → **`Ch.04-B`** ② 자동 사냥 회귀 **T5**는 자동 스킬(화염 베기→강타)이 먼저 나가면 2.6초에 머드 골렘이 죽어 숲 늑대(3.3초) 차례가 사라지므로, **MP 0**으로 고정해 기존 ‘기본 공격 자동 사냥’ 경로를 그대로 검증했습니다(게임 코드는 의도한 새 동작 그대로).
- **Ch.04-B 신규 50항목** 중 핵심 4종:

| 필수 | 검증 항목 | 결과 |
|---|---|---|
| **① 그물 0개 가드레일** | 자동 사냥 ON · 슬라임 15/45(33%) · 그물 0개 · 골드 310 → 자동 포획 로그 0 · 골드 **310 G 불변** · 버튼 `.ready.auto-wait` · `35% 이하 가능` · 1.3초 뒤 5/45에서도 그대로 | 통과 |
| | 그 상태에서 버튼을 **손으로** 누르면 그때만 골드 60 G 차감(310→250 G) · `[포획] 슬라임 영입 → 동료 등록 (Lv.1 · 공격형)` | 통과 |
| **② 그물 1개 자동 판정** | 자동 사냥 ON · HP≤35% · 그물 1개 → 클릭 없이 **그물 1개 차감 후 자동 판정** → `[포획] 슬라임 중복 → 조각 +2`(shards 0→2 · companions 1마리 유지) · **골드 310 G 변동 0** · 몬스터는 포획되어 `쓰러짐` | 통과 |
| | 신규 종 자동 포획 → 슬라임 Lv.1 · role atk · baseIntervalMs 2600 · shards 0 등록 · 파티 자동 합류 · captures 3→4 | 통과 |
| | 자동 포획 실패(0.99) → 그물 소모 · **30 G 보전**(310→340 G) · `포획 실패… 슬라임이 날뛴다! 그물 소모 · 30 G 보전` · `.cooling` `재시도 3.0초` · 실패 팝업 `.popup.miss` · 토스트 `3초 뒤 재시도` | 통과 |
| | 그물이 없어진 뒤에는 재시도 쿨타임이 지나도 **골드 자동 차감 없음** → 슬라임 처치(+10 G → 350 G) · captures 3 유지 · `[포획]` 로그 없음 | 통과 |
| **③ 스킬 우선순위** | HP 80/188(42.6% ≤45%) · MP 46 · 자동 ON → 첫 자동 공격 타이밍(로드 후 1.3초)에 첫 행동 **`치유의 숨결 — HP +66`** · `.fx-heal-aura` · `+66` 힐 팝업 · HP 146/188 · MP 34/46 · 셰이크 없음 · 치유 쿨타임 `10.0s` 중앙 표시 | 통과 |
| | 약 1.3초 간격으로 HP 72%로 회복된 뒤 **`화염 베기! 머드 골렘에게 66 데미지!`** (`.fx-flame` · 셰이크 · 66 팝업 · MP 35→20) → 그다음 **`강타! 머드 골렘에게 45 데미지!`** (`.fx-strike` · 셰이크 · 45 팝업 · MP 21→13) | 통과 |
| | 셋 다 쿨타임이면 기본 공격(`머드 골렘에게 20 데미지!`)으로 폴백 · HP가 45% 위로 오른 뒤 치유의 숨결 재발동 없음 | 통과 |
| | 자동 화염 베기 치명타(0.05) → `[CRIT] 화염 베기! 머드 골렘에게 98 데미지!` · 26px `98!` `critPop` · 셰이크 · 쿨타임 `8.0s` · HP 63.8%는 치유 조건 밖(치유 쿨타임 없음) | 통과 |
| | HP 42.6%라도 치유의 MP 부족(11<12)·화염 베기 MP 부족(11<15)이면 다음 순위 **`강타! 머드 골렘에게 45 데미지!`** 발동 · 치유 쿨타임 없음 | 통과 |
| **④ 2층 이동 동기화** | 클레이 숲에서 머드 골렘 45/145(31%) 포획 실패(75 G 환급 → 235 G · `재시도 2.8초` · 실패 팝업·`머드 골렘` 로그 남음) 직후 **운디네 해안 - 2층** 이동 | 통과 |
| | 직후: 상단 바 `운디네 해안 - 2층` · `data-region=undine-coast` · `data-floor=2` · **산호 게 100/100** · HP 바 100% · 산호 게 스프라이트(`DS.spriteSvg('crab')`와 일치) · `dead` 해제 | 통과 |
| | 팝업·이펙트 레이어 **0개** · 로그는 `운디네 해안 - 2층에 들어섰다.` 한 줄만(머드 골렘 없음) · 저장 `log`도 같은 한 줄 | 통과 |
| | 포획 상태 초기화: 이전 `.cooling` 해제 · 비활성 `35% 이하 가능` · 골드 235 G 유지 · 토스트 `운디네 해안 - 2층으로 이동` | 통과 |
| | 저장값 `region: 'undine-coast'` · `currentFloor: 2` · `gold: 235` · `auto: false` 유지 · captures 3 | 통과 |
| | 배경 타일이 클레이 숲과 다른 이미지로 바뀌고 운디네 해안 규칙 적용 · 전투 창 `rgb(10, 21, 32)`(클레이 숲 `rgb(11, 20, 16)`) | 통과 |
| | 이동 뒤 공격 로그 대상 일치 `산호 게에게 20 데미지!` → 80/100 · 이전 층 이름 없음 | 통과 |
| | **새로고침 복원**: `운디네 해안 - 2층` · `data-floor 2` · 2층 몬스터 `심연 해마 175/175`와 스프라이트 일치 · 타일·배경 유지 · 저장 `currentFloor 2` | 통과 |
| | **타이머 초기화**: 자동 사냥 중(자동 공격 1회 뒤) 이동 → 이동 직후 1.0초 동안 새 몬스터·기사 HP 변화 0 · 첫 피해 **1323ms** 뒤 `운디네 정령에게 22 데미지!` (리셋 전이라면 ~0.3초에 터졌을 타이밍) | 통과 |
| | Lv.3으로 진입: 사냥 탭 운디네 카드 `.tag.danger` `권장 Lv.5` · 로그 `… (권장 Lv.5)` · 토스트 `… · 권장 Lv.5` · 사냥 탭 자동 규칙 안내 노출 · 가로 넘침 0 | 통과 |
| **세이브 정규화** | Ch.04-A 세이브(`currentFloor` 없음 · `undine-coast` · `auto:false`) → `currentFloor 2` 보정 · `auto false` 유지 / 옛 세이브(지역·층·auto 없음) → 1층 · `auto true` / 깨진 region + `currentFloor 2` → 2층 복원 / region `clay-forest` + `currentFloor 2` → 지역 우선 1층 · `currentFloor 1` 보정 | 통과 |
| **360×780** | 사냥 탭 규칙 안내가 패널 안에 들어오고 가로 넘침 0 · 카드 2장 · 문서 스크롤 없음 · 2층 이동 후 `산호 게 100/100` · 자동 사냥으로 약 1.3초 뒤 `산호 게에게 22 데미지!` → 78/100 | 통과 |
| **에러** | 전 컨텍스트 `pageerror` / `console.error` 수집 | **0건** |

**캡처**: [`assets/ch04b-undine-preview.png`](../assets/ch04b-undine-preview.png) — 390×844, DPR 3 (1170×2532, 814,415 bytes).
시나리오: `운디네 해안 - 2층` · Lv.5 · 동료 슬라임(Lv.2)·숲 늑대(Lv.2) 편성 · `자동 사냥 ON` · 가방에 그물 없음 → ★심연 해마 175 HP 등장 → 1.3초 자동 `화염 베기! 심연 해마에게 92 데미지!` → 2.6초 `[동료] 슬라임(Lv.2)이 5 데미지!` → `강타! 심연 해마에게 62 데미지!`로 **16/175** → 그물이 없어 자동 포획은 건너뛰고 포획 버튼은 `35% 이하 가능` 수동 대기. 사냥 탭은 `운디네 해안 - 2층` 현재 카드가 보이도록 스크롤해 찍었습니다.

### (9) 직접 해 보기 · 자주 막히는 부분 (Ch.04-B)

1. **그물 자동 포획 꺼 보기** — `autoCaptureReady()`의 `if (captureItemQty() <= 0) return false;` 줄을 지우면 그물이 없어도 자동으로 골드가 나갑니다. 그물이 있을 때와 없을 때의 상단 골드 칩을 비교해 보세요.
2. **치유 문턱 바꾸기** — `AUTO_HEAL_LINE = 0.45`를 `0.7`로 올리면 HP가 70% 아래일 때마다 치유의 숨결이 먼저 나가 MP가 금방 바닥납니다. `0.3`으로 내리면 위험할 때만 씁니다.
3. **우선순위 바꾸기** — `autoAttack()` 안에서 `flame` 블록과 `strike` 블록의 순서를 바꾸면 강타가 화염 베기보다 먼저 나갑니다.
4. **2층 몬스터 바꾸기** — `data.js`의 `undine-coast.spawn` 가중치를 바꾸면 사냥 탭 카드의 `몬스터 3종` 목록과 2층 등장 확률이 함께 바뀝니다.

| 증상 | 원인 | 해결 |
|---|---|---|
| 자동 사냥인데 포획을 안 한다 | 그물이 0개이거나 HP가 35% 초과이거나 3초 쿨타임 중 | 자동 사냥은 **그물 전용** — 가방의 `포획 그물` 수량과 버튼 안내(`35% 이하 가능` / `재시도 N초`) 확인 |
| 그물이 있는데 골드가 줄었다 | 버튼을 직접 눌렀거나 실패 50% 보전이 골드로 들어온 것 | 자동 포획은 그물만 차감. 실패 시 `… 그물 소모 · N G 보전` 로그 확인 |
| 자동 사냥이 스킬을 안 쓴다 | MP 부족 · 쿨타임 중 · 치유 조건(HP≤45%) 밖 | `skillReady()` — MP·쿨타임·최대 HP를 셋 다 확인 |
| 2층으로 옮겼는데 옛 몬스터 이름이 로그에 남는다 | 이동 시 로그를 비우지 않음 | `changeRegion()`에서 `S.log = []` 후 새 층 안내 한 줄부터 |
| 옛 세이브를 불러왔는데 2층 대신 1층이 된다 | `region`이 없거나 깨진데 `currentFloor`만 있음 | `load()`가 지역이 없으면 `currentFloor`로 지역을 찾는다 — 저장에 `currentFloor`가 있는지 확인 |

