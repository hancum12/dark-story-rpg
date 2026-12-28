# 3장. 포획 동료 전투 참전 — 쿨타임 가독성 수정과 동료 파티

> 1장·2장에서 동료는 "공격력 보너스 + 숫자로만 오가는 공격"이었습니다. 3장에서는 포획한 동료가 **전투 창에 직접 서서** 제자리에서 튀어 나가 몬스터를 때립니다. 그리고 2장에서 마음에 걸렸던 **쿨타임 숫자 겹침**도 이번 장에서 깔끔하게 정리합니다.

> **이 장에서 만드는 것**
> 1장·2장의 기능(전투·치명타 15%/1.6배·스킬 이펙트 3종·전투 창 전용 셰이크·포획·`localStorage` 저장·5개 탭·Safe Area 56px·32×32 도트·50:50 버튼)은 **그대로 두고**, 두 가지를 더합니다. ① **쿨타임 가독성 수정(`Ch.02-Fix`)** — 스킬이 쿨타임 중이면 스킬명·MP 글자를 숨기고, 어두운 오버레이 정중앙에 **`7.6s`** 처럼 남은 시간만 크고 선명하게 보여 줍니다. ② **동료 파티 전투 참전(`Ch.03`)** — `[동료]` 탭에서 편성한 동료(최대 2마리)가 전투 창 기사 옆에 32×32 도트 스프라이트로 서서, 2.6초·3.3초 간격으로 스스로 몬스터를 공격합니다. 동료 공격은 민트색 미니 데미지 팝업과 **`[동료] 슬라임이 9 데미지!`** 로그로 구분됩니다.

![Ch.03 동료 참전 · 쿨타임 수정 미리보기](../assets/ch03-companion-preview.png)

<sub>▲ 3장 실제 플레이 화면 (390×844, DPR 3) — 기사 옆에 나란히 선 슬라임·숲 늑대, 민트색 미니 데미지 `3`, `[동료] 슬라임이 3 데미지!` 로그, 겹침 없이 정중앙에 뜬 **`6.6s`** 쿨타임, 금빛 `지금 포획 가능!`</sub>

---

## 학습 목표

- **같은 버튼 안에서 글자가 서로 겹칠 때** — 상태에 따라 어떤 글자를 숨기고(`opacity: 0`) 무엇만 남길지 CSS로 정리한다.
- 절대 좌표(`position: absolute` + `left: 50%`, `bottom`)로 **캐릭터를 겹치지 않는 자리에** 놓고, 브라우저에서 실제 좌표(`getBoundingClientRect`)를 재어 확인한다.
- **게임 루프(`tick`)의 누적 시간**으로 "2.6초마다 공격" 같은 주기 행동을 만들고, 슬롯마다 다른 주기를 줘 동시 겹침을 피한다.
- 화면과 저장 데이터를 **함께 설계**한다. 새 값(`party`)이 없던 옛 저장 데이터도 기본값으로 되살린다.

---

## 3.1 이 장을 마치면 할 수 있는 것

| 할 수 있는 것 | 어디서 확인하나요? |
|---|---|
| 쿨타임 중인 스킬은 스킬명·MP가 사라지고, **`7.6s`** 형태의 남은 시간만 버튼 정중앙에 선명하게 보인다 | 하단 스킬 버튼 `.cooling` |
| 쿨타임이 끝나고 MP가 모자라면 예전처럼 붉은 **`MP 부족`** 배지와 어두운 톤이 된다 | 하단 스킬 버튼 `.nomp` |
| `[동료]` 탭에서 편성한 동료(최대 2마리)가 전투 창 **기사 옆에 나란히** 32×32 스프라이트로 선다 | `.fighters` 안 `#allyLayer` |
| 동료가 2.6초·3.3초 간격으로 몬스터를 공격하며 제자리에서 앞으로 튀어 나가고, **민트색 작은 숫자**와 **`[동료] … 데미지!`** 로그가 뜬다 | 자동 사냥 중 또는 전투 창/스킬로 수동 공격 시 |
| 동료가 0마리면 예전과 **똑같은 기사 단독 구도**다 | `[동료]` 탭에서 모두 해제 |
| 편성/해제가 전투 화면에 **즉시**, 새로고침 후에도 `localStorage`에서 **자동 복원**된다 | `dark_story_rpg_save_v1` |

---

## 3.2 이번 장에서 바꾼 파일

```text
dark-story-rpg/
├── game/
│   ├── index.html   ← .fighters 안에 #allyLayer 추가, 타이틀·메타 Ch.03
│   ├── style.css    ← 쿨타임(cooling) 가독성 수정 + 동료 레이어·런지·미니 팝업·[동료] 로그 색
│   ├── data.js      ← (변경 없음) 몬스터·스킬·스프라이트 데이터
│   └── game.js      ← COMP_INTERVALS, RT.engaged, companionAttack(), allyLunge(), renderAllies(), load() 정리
├── assets/
│   └── ch03-companion-preview.png   ← 이 장의 화면 캡처 (390×844, DPR 3 = 1170×2532)
└── book/
    ├── chapter-03.md   ← 지금 보고 있는 원고
    └── devlog-03.md    ← 같은 번호의 개발 로그
```

- 1장의 **4단 고정 레이아웃, Safe Area 56px, 32×32 도트 스프라이트, 50:50 버튼, 5개 탭, `localStorage` 저장**은 손대지 않았습니다.
- 2장의 **배경 오버레이·치명타 15%/1.6배·스킬 이펙트·셰이크**도 그대로입니다. 바뀐 것은 **스킬 버튼이 쿨타임일 때 보이는 글자**뿐입니다.

---

## 3.3 구현 기능

| 번호 | 기능 | 설명 |
|---|---|---|
| 1 | 쿨타임 중 스킬명·MP 숨김 (`Ch.02-Fix`) | `.skill.cooling .sname, .skill.cooling .smeta { opacity: 0 }` — 글자 겹침 제거 |
| 2 | 남은 시간 `7.6s` 단독 표시 | `(rem / 1000).toFixed(1) + 's'` · 16px 굵게 · `tabular-nums` · 버튼 정중앙 |
| 3 | 쿨타임 중 필터·배지 정리 | 버튼 필터를 꺼 숫자가 어둡게 죽지 않게, 상단 "쿨타임" 배지도 제거 |
| 4 | MP 부족 톤 유지 | 쿨타임이 끝나고 MP가 부족하면 `.nomp` + 붉은 "MP 부족" 배지 그대로 |
| 5 | 동료 레이어 `#allyLayer` | `.fighters` 안, 기사(`z-index: 1`) 아래(`z-index: 0`) — 전투 창의 기사 옆에 최대 2마리 |
| 6 | 동료 32×32 스프라이트 | `DS.spriteSvg(몬스터 sprite)` + 발밑 타원 그림자 + 3.4초 호흡(`breathe`) |
| 7 | 슬롯별 공격 주기 | 슬롯 0 = **2.6초**, 슬롯 1 = **3.3초** (`COMP_INTERVALS`) — 0.7초 어긋나 동시 겹침 방지 |
| 8 | 교전 규칙 | 자동 사냥 ON이면 항상, OFF면 플레이어가 **수동 공격(전투 창 탭·공격 스킬)** 한 뒤부터 |
| 9 | 동료 런지 모션 | `.ally-unit.attack` → `allyLunge .36s` — 오른쪽(몬스터 쪽)으로 42% 튀어 나갔다 복귀 |
| 10 | 미니 데미지 팝업 | `.popup.comp` — 민트/하늘 `#7fe3e0`, 12px(일반 15px·치명타 26px보다 작게), `compPop .82s` |
| 11 | `[동료]` 로그 | `[동료] 슬라임이 9 데미지!` (받침에 따라 이/가) + 민트색 `li.comp` |
| 12 | 처치 연동 | 동료 막타 → 기존 `onMonsterDead()` → EXP·골드·드롭·1.4초 뒤 다음 몬스터 |
| 13 | 편성 즉시 반영 | `toggleParty()` → `renderAll()` → `renderAllies()` (편성이 같으면 애니메이션 유지) |
| 14 | 저장·복원·호환 | `party`·`companions`를 `dark_story_rpg_save_v1`에 저장, 옛 저장값은 기본값으로 정규화 |

---

## 3.4 [Ch.02-Fix] 스킬 쿨타임 겹침 수정

### (1) 무엇이 문제였나

2장의 스킬 버튼은 쿨타임 중일 때 **한 칸(약 121×42px) 안에 네 가지가 동시에** 들어 있었습니다.

```text
┌──────────────────────────┐
│ 강타            [쿨타임] │  ← 스킬명(.sname) · MP(.smeta) · 배지(::after)
│ MP 8 · 4초               │
│          3.7             │  ← 남은 시간(.cdnum)이 가운데를 가로질러 겹침
└──────────────────────────┘
```

게다가 버튼에 걸린 `filter: saturate(.45) brightness(.74)`가 **숫자까지 어둡게** 만들어, 정작 중요한 남은 시간이 가장 안 읽혔습니다.

### (2) 해결 — 쿨타임 중에는 "남은 시간 하나"만

```css
/* game/style.css — Ch.02-Fix */

/* 스킬명·MP 글자는 자리만 남기고 투명하게(opacity: 0) — 누를 때 레이아웃이 흔들리지 않는다 */
.skill.cooling .sname,
.skill.cooling .smeta { opacity: 0; }

/* 게이지 오버레이를 조금 더 어둡게 — 그 위 숫자가 또렷하게 */
.skill.cooling .cd { background: rgba(4, 3, 9, .8); }
.skill.cooling .cdnum { color: #ffe9b0; }

/* 버튼 필터는 쿨타임 중에는 끈다(숫자가 어두워지지 않게). MP 부족일 때만 기존 필터 유지 */
.skill.cooling,
.skill.cooling.nomp { filter: none; }

/* 상단 "쿨타임" 배지도 뺀다 — 중앙의 7.6s 하나로 충분하다 */
.skill.cooling::after,
.skill.cooling.nomp::after { content: none; }
```

```css
/* 남은 시간 숫자 — 16px 굵게, 숫자 폭 고정(tabular-nums), 버튼 정중앙 */
.skill .cdnum {
  position: absolute;
  inset: 0;                       /* 버튼 전체를 덮는 투명한 상자 */
  display: flex;
  align-items: center;            /* 가로·세로 모두 가운데 */
  justify-content: center;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: .2px;
  font-variant-numeric: tabular-nums;   /* 0.1초마다 줄어도 폭이 흔들리지 않는다 */
  color: #ffedb8;
  text-shadow: 0 1px 0 #000, 0 0 10px rgba(255, 205, 115, .65);
  pointer-events: none;
  z-index: 2;                     /* 게이지 오버레이(.cd) 위 */
}
```

```js
// game/game.js — updateSkills() 안
if (cooling) {
  numEl.style.display = 'flex';
  /* Ch.02-Fix: 스킬명·MP는 숨기고(..cooling) 남은 시간만 '7.6s' 형태로 중앙에 선명하게 */
  numEl.textContent = (rem / 1000).toFixed(1) + 's';
} else {
  numEl.style.display = 'none';
}
```

### (3) 세 가지 상태를 한눈에 정리

| 상태 | 클래스 | 스킬명·MP | 가운데 숫자 | 배지 | 필터 |
|---|---|---|---|---|---|
| 평소 | (없음) | 보임 (`opacity: 1`) | 숨김 | 없음 | 없음 |
| **쿨타임 중** | `.cooling` | **투명 (`opacity: 0`)** | **`7.6s`** (16px 금색) | 없음 | **끔** |
| 쿨타임 종료 + MP 부족 | `.nomp` | 보임 | 숨김 | **`MP 부족`** (붉은색) | `saturate(.5) brightness(.74)` |

- 쿨타임 중에는 MP가 모자라도(`.cooling.nomp`) **중앙 숫자가 우선**입니다. 쿨타임이 끝나는 순간 숫자가 사라지고 스킬명·MP가 돌아오며, 그때 MP가 부족하면 예전의 붉은 `MP 부족` 배지가 나타납니다.
- 게이지 오버레이(`.cd`)의 높이는 예전처럼 `rem / sk.cd * 100%`로 0.1초마다 줄어듭니다. **"줄어드는 막대 + 정중앙의 남은 초"** 두 가지로 쿨타임을 보여 줍니다.
- 숫자를 숨길 때 `display: none`이 아니라 `opacity: 0`을 쓴 이유: 글자가 차지하던 공간을 그대로 둬서, 쿨타임이 시작·종료될 때 버튼 안쪽 정렬이 흔들리지 않습니다.

---

## 3.5 동료 레이어 — 어디에, 어떻게 서나

### (1) HTML — `.fighters` 안에 레이어 하나 추가

```html
<!-- game/index.html — 전투 창 안 -->
<div class="fighters">
  <!-- Ch.03: 편성된 동료(최대 2마리)가 기사 뒤/옆에 서는 레이어. .fighters 안, 기사(z1)보다 아래(z0) -->
  <div id="allyLayer" aria-hidden="true"></div>
  <div class="fighter hero" id="heroFighter"> … </div>
  <div class="fighter monster" id="monFighter"> … </div>
  <div class="vs" aria-hidden="true">VS</div>
</div>
```

`.fighters`는 `position: relative`이고 기사·몬스터(`.fighter`)는 `z-index: 1`입니다. 동료 레이어는 `z-index: 0`이라 **그려지는 순서가 기사 뒤**가 되고, `pointer-events: none`이라 전투 창 탭(수동 공격)을 가로채지 않습니다.

### (2) 좌표 — 기사·몬스터 사이 "빈 기둥"의 중앙

```css
/* game/style.css — Ch.03 */
#allyLayer {
  position: absolute;
  inset: 0;
  z-index: 0;              /* .fighter(z-index 1)보다 아래 → 기사 뒤에 그려진다 */
  pointer-events: none;
}
.ally-unit {
  position: absolute;
  width: 32px;
  height: 32px;
  /* 기사·몬스터와 같은 발밑 라인( fighters 안쪽 아래 2px ) — 두 캐릭터 사이 빈 기둥의 중앙에 나란히 */
  bottom: 2px;
}
.ally-unit.slot-0 { left: 50%; margin-left: -33px; }   /* 화면 가운데에서 왼쪽 32px + 간격 2px */
.ally-unit.slot-1 { left: 50%; margin-left: 1px; }     /* 화면 가운데에서 오른쪽 32px */
```

**왜 이 자리인가?** 전투 창은 화면을 46% : 46%로 나눠 왼쪽에 기사, 오른쪽에 몬스터를 두고, 가운데에 약 **화면 폭의 20%**(390px에서 80px, 360px에서 74px)짜리 빈 기둥이 남습니다.

| 뷰포트 | 기사 스프라이트 | 빈 기둥 | 동료 2마리 | 몬스터 스프라이트 |
|---|---|---|---|---|
| 390×844 | x 37.7 ~ 154.7 | 154.7 ~ 235.3 (80.6px) | **162 ~ 194 · 196 ~ 228** | 235.3 ~ 352.3 |
| 360×780 | x 35.3 ~ 143.3 | 143.3 ~ 216.7 (73.4px) | **147 ~ 179 · 181 ~ 213** | 216.7 ~ 324.7 |

- 두 동료의 가로 폭 합은 32 + 2 + 32 = 66px. 빈 기둥 가운데에 놓으면 390px에서 양쪽 6px씩, 360px에서 3px씩 여유가 생깁니다.
- 처음에는 기사 **머리 위 왼쪽**(이름표 위)에 놓아 봤는데, 390×844에서는 잘 맞았지만 **360×780에서는 이름표 위 빈 공간이 24px뿐**이라 32px 스프라이트가 상단 바를 침범했습니다. 그래서 두 화면 모두 여유가 있는 **기사 옆 빈 기둥**으로 옮겼습니다.
- `bottom: 2px`은 `.fighters` 안쪽 아래 여백과 같은 값이라, 동료의 발이 **기사·몬스터와 정확히 같은 발밑 선**에 놓입니다. (검증: 동료 박스 바닥 = 기사 스프라이트 바닥, 오차 0px)
- 2마리일 때는 `left: 50%` 기준 **가운데에서 좌우로 대칭**(−33px, +1px)이라 어느 쪽으로도 치우치지 않습니다. 1마리일 때는 `slot-0` 하나만 그려져 기사 바로 옆에 섭니다.

### (3) 스프라이트·그림자·호흡·런지

```js
// game/game.js — renderAllies()
function renderAllies() {
  var layer = $('allyLayer');
  if (!layer) return;
  var st = stats();
  var party = st.party.slice(0, 2);
  var sig = party.map(function (c) { return c.uid + ':' + c.monsterId; }).join('|');
  if (layer.getAttribute('data-sig') === sig) return;   /* 같은 편성이면 호흡 애니메이션을 끊지 않는다 */
  layer.setAttribute('data-sig', sig);
  layer.innerHTML = party.map(function (c, slot) {
    var def = MONSTERS[c.monsterId];
    return (
      '<div class="ally-unit slot-' + slot + '" data-uid="' + escapeHtml(c.uid) + '" data-monster="' + c.monsterId + '">' +
      '<div class="shadow" aria-hidden="true"></div>' +
      '<div class="ally-sprite">' + DS.spriteSvg(def.sprite) + '</div>' +
      '</div>'
    );
  }).join('');
}
```

- 스프라이트는 포획한 몬스터의 **기존 32×32 도트**(`DS.spriteSvg(def.sprite)`)를 그대로 씁니다. 새 그림을 그리지 않습니다.
- `data-sig`에 현재 편성(`uid:monsterId` 목록)을 적어 두고, 바뀐 게 없으면 DOM을 다시 만들지 않습니다. 매 틱 `renderAll()`이 불려도 **호흡 애니메이션이 처음부터 다시 시작되지 않습니다.**

```css
/* 발밑 그림자와 호흡 — 기존 .shadow / @keyframes breathe를 그대로 재사용 */
.ally-unit .shadow { bottom: -2px; width: 84%; height: 7px; animation-duration: 3.4s; }
.ally-unit .ally-sprite svg { width: 100%; height: 100%; display: block;
                              animation: breathe 3.4s ease-in-out infinite; transform-origin: 50% 100%; }
.ally-unit.slot-1 .ally-sprite svg { animation-delay: -1.3s; }   /* 두 마리의 호흡을 어긋나게 */
.ally-unit.slot-1 .shadow { animation-delay: -1.3s; }

/* 동료 공격 — 제자리에서 몬스터 쪽(오른쪽)으로 짧게 튀어나갔다 돌아온다 */
.ally-unit.attack .ally-sprite svg { animation: allyLunge .36s ease-out 1; }
@keyframes allyLunge {
  0%   { transform: translate(0, 0) scale(1); }
  35%  { transform: translate(42%, -20%) scale(1.08); }   /* 앞으로 쏙 + 살짝 뜨는 느낌 */
  65%  { transform: translate(26%, -8%) scale(1.04); }
  100% { transform: translate(0, 0) scale(1); }
}
```

- 런지 거리 `42%`는 32px의 42% ≈ **13px**. 작은 몸집이 몬스터 쪽으로 확 다가갔다 돌아오는 짧은 움직임입니다.
- `animation-delay: -1.3s`는 **음수 지연**으로, 두 번째 동료의 호흡을 중간부터 시작시켜 두 마리가 로봇처럼 같이 숨 쉬지 않게 합니다.

---

## 3.6 동료 자동 공격 — 주기·런지·팝업·로그

### (1) 주기와 교전 규칙

```js
// game/game.js — 상수
var AUTO_INTERVAL = 1300;          // 자동 사냥 공격 간격
var COMP_INTERVALS = [2600, 3300]; // Ch.03: 동료 공격 주기 — 슬롯별로 다르게(2.6초·3.3초) 해 동시 겹침 방지
```

2장까지는 `COMP_INTERVAL = 2400` 하나로 두 동료가 **같은 순간에** 공격했습니다. 3장에서는 슬롯 0이 2.6초, 슬롯 1이 3.3초로 0.7초 어긋나게 해서 팝업과 로그가 번갈아 뜹니다.

```js
// game/game.js — tick() 안 (100ms마다)
if (RT.monster) {
  /* Ch.03: 자동 사냥 중이거나 플레이어가 수동 공격한 교전에서만 동료가 공격한다 */
  if (S.auto || RT.engaged) {
    st.party.forEach(function (c, slot) {
      var iv = COMP_INTERVALS[slot] || COMP_INTERVALS[COMP_INTERVALS.length - 1];
      var t = (RT.compAcc[c.uid] || 0) + dt;
      if (t >= iv) { t = 0; companionAttack(c, slot); }
      RT.compAcc[c.uid] = t;
    });
  }
  …
}
```

- **`RT.engaged`(교전 중)** — 자동 사냥이 OFF일 때는 플레이어가 그 몬스터를 **한 번이라도 때려야** 동료가 달려듭니다. `basicAttack()`과 공격 스킬(`useSkill`의 피해 스킬)이 `RT.engaged = true`를 켭니다.
- 새 몬스터가 등장하거나(`spawn()`), 몬스터가 죽으면(`onMonsterDead()`) `RT.engaged = false`로 돌아가고 `RT.compAcc = {}`(누적 시간)도 초기화됩니다. 자동 사냥 중(`S.auto`)이면 이 조건과 상관없이 항상 공격합니다.
- 누적 시간은 100ms `tick`에서 `dt`를 더하는 방식이라, 실제 공격 간격은 2.6초·3.3초에 `tick` 한 칸(0.1초) 오차 안에서 맞습니다.

### (2) 공격 한 번 = 런지 + 로그 + 미니 팝업

```js
// game/game.js — companionAttack()
function companionAttack(c, slot) {
  var m = RT.monster;
  if (!m || RT.dead) return;
  allyLunge(c.uid);
  var dmg = Math.max(1, Math.round(c.atk * (0.85 + Math.random() * 0.3) - m.def.def * 0.5));
  pushLog('[동료] ' + withSubjectParticle(c.name) + ' ' + dmg + ' 데미지!', 'comp');
  damageMonster(dmg, 'comp', String(dmg), true);
}

/* 받침 유무에 따라 '이' 또는 '가'를 붙인다 — 슬라임이 / 늑대가 */
function withSubjectParticle(name) {
  var s = String(name || '');
  if (!s) return '';
  var code = s.charCodeAt(s.length - 1);
  if (code < 0xAC00 || code > 0xD7A3) return s + '이(가)';
  return s + ((code - 0xAC00) % 28 > 0 ? '이' : '가');
}

function allyLunge(uid) {
  var el = document.querySelector('.ally-unit[data-uid="' + uid + '"]');
  if (!el) return;
  el.classList.remove('attack');
  void el.offsetWidth;                      /* 애니메이션 재시작 관용구 */
  el.classList.add('attack');
  setTimeout(function () { el.classList.remove('attack'); }, 380);
}
```

- **데미지 계산식**은 1·2장의 동료 공격과 같습니다: `동료 공격력 × 0.85~1.15 − 몬스터 방어력 × 0.5` (최소 1). 예) 공격력 4인 슬라임이 방어력 3인 머드 골렘을 치면 `4×1.0 − 1.5 = 2.5 → 3`.
- 로그 문구는 **`[동료] 슬라임이 9 데미지!`** 형식입니다. 받침이 있으면 `이`(슬라임이·독버섯이), 없으면 `가`(숲 늑대가·운디네가)를 붙여 어색한 `이(가)`를 피했습니다.
- 로그를 먼저 쌓고 `damageMonster()`를 부르므로, 막타가 나면 `[동료] … 데미지!` → `… 처치! +15 EXP, +10 골드` 순서로 두 줄이 이어집니다.
- `damageMonster(dmg, 'comp', …)`의 `'comp'`가 팝업 종류를 정합니다.

```css
/* game/style.css — 동료의 미니 데미지 팝업 */
.popup.comp {
  /* Ch.03: 동료의 미니 데미지 — 일반/크리와 구분되는 민트·하늘 톤의 작은 숫자 */
  color: #7fe3e0;
  font-size: 12px;                 /* 일반 15px · 치명타 26px보다 작다 */
  font-weight: 700;
  letter-spacing: .3px;
  text-shadow: 0 1px 0 #04363a, 0 0 8px rgba(110, 235, 240, .85);
  animation: compPop .82s cubic-bezier(.2, .8, .3, 1) forwards;
}
@keyframes compPop {
  0%   { opacity: 0; transform: translate(-50%, 6px) scale(.6); }
  20%  { opacity: 1; transform: translate(-50%, -2px) scale(1.08); }
  60%  { opacity: 1; transform: translate(-50%, -6px) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -18px) scale(.92); }
}

#battleLog li.comp { color: #7fe3e0; }   /* [동료] 로그도 같은 민트색 */
```

| 팝업 종류 | 클래스 | 색 | 크기 | 애니메이션 |
|---|---|---|---|---|
| 일반 데미지 | `.popup.normal` | 연노랑 `#fff5d2` | 15px | `popUp .92s` |
| 치명타 | `.popup.crit` | 주황금 `#ffb52e` | 26px + `!` | `critPop .98s` |
| **동료** | **`.popup.comp`** | **민트 `#7fe3e0`** | **12px** | **`compPop .82s`** |
| 치유 | `.popup.heal` | 초록 `#86ffb8` | 19px + `HP` | `popUp .92s` |

### (3) 처치하면 보상 흐름도 그대로

동료 막타도 `damageMonster()` → `onMonsterDead()`를 그대로 타기 때문에 **EXP·골드·드롭·1.4초 뒤 다음 몬스터**가 기존과 똑같이 흘러갑니다. 다만 2장까지는 골드 칩이 레벨업 전까지 갱신되지 않았는데, 3장에서는 `gainExp()`에서 `renderTop()`을 불러 **동료가 막타를 쳐도 상단 골드가 바로** 바뀝니다.

```js
// game/game.js — gainExp() 끝부분
if (levels > 0) renderAll();
else { renderTop(); renderVitals(); }   /* Ch.03: 동료 막타로 처치해도 골드 칩이 바로 반영된다 */
```

---

## 3.7 편성 즉시 반영과 저장 구조

### (1) 편성/해제 → 전투 화면 즉시

```js
// game/game.js — toggleParty() 는 바뀐 파티를 저장하고 화면을 통째로 다시 그린다
S.party.push(uid);          /* 또는 splice로 해제 */
renderAll();                /* renderAll 안에 renderAllies()가 포함된다 */
save();
```

`renderAll()`에 `renderAllies()`를 한 줄 넣어 두었기 때문에 `[동료]` 탭의 **파티 편성/파티 해제**는 물론, 포획 성공으로 새 동료가 자동 합류할 때(`tryCapture`)와 초기화(`handleReset`)까지 전부 같은 길로 전투 화면이 갱신됩니다. 편성이 그대로면 `data-sig` 비교로 DOM을 건드리지 않습니다.

### (2) 저장 데이터 (`localStorage` · `dark_story_rpg_save_v1`)

```json
{
  "v": 1, "level": 5, "exp": 12, "hp": 120, "mp": 46, "gold": 310,
  "region": "clay-forest", "auto": false,
  "companions": [
    { "uid": "cslime1", "monsterId": "slime", "name": "슬라임", "atk": 4, "lv": 1 },
    { "uid": "cwolf1",  "monsterId": "wolf",  "name": "숲 늑대", "atk": 9, "lv": 1 }
  ],
  "party": ["cslime1", "cwolf1"],
  "bag": [{ "id": "slime_jelly", "qty": 2 }],
  "equipped": { "weapon": "rusty_sword", "armor": "leather_vest" },
  "log": [], "stats": { "kills": 4, "captures": 3, "deaths": 0 }, "savedAt": 0
}
```

- **`companions`**(보유 동료 목록)와 **`party`**(편성된 동료 uid, 최대 2개)는 1장 때부터 저장 구조에 자리만 잡아 두었던 키입니다. 3장에서 드디어 화면과 연결했습니다.
- 파티를 바꾸면 `save()`가 즉시 호출되고, 페이지를 새로고침하면 `load()`가 읽은 값을 `init()` → `renderAll()` → `renderAllies()`가 **바로** 전투 화면에 그립니다. (탭을 열 필요 없음)

### (3) 옛 저장 데이터도 깨지지 않게 — `load()` 정규화

```js
// game/game.js — load() 안
d.companions = Array.isArray(d.companions) ? d.companions.filter(function (c) { return c && c.uid && MONSTERS[c.monsterId]; }).map(function (c) {
  /* Ch.03: 이름·공격력·레벨이 빠진 옛 저장값도 기본값으로 되살린다 */
  return {
    uid: String(c.uid),
    monsterId: c.monsterId,
    name: c.name || MONSTERS[c.monsterId].name,
    atk: Math.max(1, Math.floor(c.atk) || Math.round(MONSTERS[c.monsterId].atk * 0.8)),
    lv: Math.max(1, Math.floor(c.lv) || 1)
  };
}) : [];
d.party = Array.isArray(d.party) ? d.party.filter(function (uid, i, arr) {
  return arr.indexOf(uid) === i && d.companions.some(function (c) { return c.uid === uid; });
}).slice(0, 2) : [];
```

- `companions`·`party` 키가 아예 없는 1·2장 저장은 `defaultState()`의 `[]`로 채워져 **오류 없이 기사 단독 구도**로 열립니다.
- 이름·공격력·레벨이 빠진 동료는 몬스터 기본 공격력의 80% (`Math.round(atk * 0.8)` — 포획 당시 공식과 같음)로 되살아납니다.
- `party`에서는 **없는 uid·중복·3마리 이상**을 걸러내 항상 "보유 동료 중 최대 2마리"만 남습니다.

---

## 3.8 이번 장의 수치 정리

| 항목 | 수치 | 근거 |
|---|---|---|
| 쿨타임 숫자 | `(rem / 1000).toFixed(1) + 's'` (16px 굵게) | 0.1초 단위로 줄어드는 박자를 읽기 쉽게, `s`를 붙여 "초"임을 한눈에 |
| 동료 공격 주기 | 슬롯 0 = **2600ms**, 슬롯 1 = **3300ms** | 요구 범위 2.5~3.5초 안, 0.7초 차이로 팝업·로그가 동시에 겹치지 않게 |
| 동료 스프라이트 | 32×32 박스 (기존 도트 그리기 재사용) | 1장 도트 스프라이트 규칙 유지. 기사(117px) 옆에서 작게 |
| 동료 배치 | `bottom: 2px`, 가운데 기준 `−33px` / `+1px` | 390·360 모두에서 기사·몬스터·이름표와 **겹침 0px** (양옆 3~6px 여유) |
| 런지 | `42%` 이동 · `.36s` · 살짝 뜸(−20%) | 32px의 42% ≈ 13px — "앞으로 톡" 느낌, 기사 공격(0.3s)과 비슷한 박자 |
| 미니 팝업 | 12px · `#7fe3e0` · `compPop .82s` | 일반 15px보다 작게, 민트/하늘 톤으로 "동료 공격"임을 색만으로 구분 |
| 동료 데미지 | `atk × 0.85~1.15 − def × 0.5` (최소 1) | 1·2장 공식 그대로 — 기존 밸런스 유지 |
| 교전 조건 | `S.auto \|\| RT.engaged` | 자동 사냥 중이거나, 이 몬스터를 플레이어가 한 번 때린 뒤 |
| 처치 후 | 1.4초 뒤 다음 몬스터 · `RT.engaged = false` | 1장의 `RESPAWN_DELAY` 그대로. 새 몬스터는 다시 교전 시작 |

---

## 3.9 직접 해 보기

1. **쿨타임 숫자 크기 바꾸기** — `style.css`의 `.skill .cdnum`에서 `font-size: 16px`을 `13px`·`20px`로 바꿔 보세요. `16px`은 121×42px 버튼에서 스킬명 없이도 편안하게 읽히는 크기입니다.
2. **주기를 더 벌려 보기** — `game.js`의 `COMP_INTERVALS = [2600, 3300]`을 `[2000, 3500]`으로. 두 동료가 더 자주 엇갈려 공격하는지 확인해 보세요.
3. **동료 위치 옮겨 보기** — `.ally-unit.slot-0`의 `margin-left: -33px`를 `-60px`로 바꾸면 동료가 기사 스프라이트와 겹치는 것을 직접 볼 수 있습니다. (`getBoundingClientRect`로 재어 보는 습관!)
4. **런지 모션 바꾸기** — `@keyframes allyLunge`의 `translate(42%, -20%)`를 `translate(70%, -35%)`로 키우면 더 과감하게 튀어 나갑니다.
5. **세 번째 동료 투입해 보기** — `renderAllies()`의 `st.party.slice(0, 2)`를 `slice(0, 3)`으로, `.ally-unit.slot-2 { left: 50%; margin-left: -66px; bottom: 8px; }` 스타일을 추가해 3마리 배치를 실험해 보세요. (360px 화면에서는 자리가 모자라 겹칠 것입니다 — 왜 2마리인지 알게 됩니다)

---

## 3.10 테스트 체크리스트 (휴대폰에서 직접 — 4가지)

- [ ] 스킬을 누른 직후 버튼을 보면 **`7.6s`** 처럼 남은 시간 하나만 뚜렷하게 보이고, 스킬명·MP 글자가 겹쳐 보이지 않는가?
- [ ] 쿨타임이 끝나고 MP가 모자라면 붉은 **`MP 부족`** 배지와 어두운 톤으로 바뀌는가?
- [ ] `[동료]` 탭에서 동료를 편성하면 전투 창 기사 옆에 **작은 스프라이트 2마리**가 바로 서고, 해제하면 바로 사라지는가?
- [ ] 자동 사냥 중(또는 수동 공격 후) 동료가 2.6~3.3초마다 앞으로 튀어 나가며 **민트색 숫자**와 **`[동료] … 데미지!`** 로그를 남기고, 동료가 막타를 쳐도 EXP·골드·다음 몬스터가 정상인가?
- [ ] 새로고침해도 편성한 동료가 전투 화면에 그대로 서 있는가?

**개발 중 자동 검증 결과 (Playwright/Chromium · 390×844 DPR 3 · 360×780 DPR 2 — 76항목 전부 통과 · 콘솔/페이지 에러 0건)**

| 검증 항목 | 결과 |
|---|---|
| `.cooling` 시 `.sname`·`.smeta` `opacity: 0`, 숫자 `4.0s` 형태·정중앙(dx/dy 0px)·16px/700·`tabular-nums`·필터 `none`·배지 `none` | 통과 |
| 0.38초 뒤 `4.0s → 3.6s`, 게이지 100% → 90% (0.1초 단위 감소) | 통과 |
| 쿨타임 종료 + MP 부족 → `.nomp`+`MP 부족` 배지+필터 유지, 스킬명 원복, 숫자 숨김 | 통과 |
| 동료 2마리 32×32 박스·`viewBox 0 0 32 32`·그림자·호흡(`breathe`/`shadowPulse`) | 통과 |
| 390×844 · 360×780 겹침 0 (기사·몬스터·이름표·HP 바·버튼·로그·패널·탭) | 통과 |
| 0마리 단독 구도(기사·몬스터 좌표 불변) · 편성/해제 즉시 반영 · 최대 2마리 제한 | 통과 |
| 자동 OFF: 수동 공격 전 침묵 → 공격 후 **2.56s**에 `[동료] 슬라임이 3 데미지!`, **3.26s**에 `[동료] 숲 늑대가 8 데미지!` (차이 0.70s) | 통과 |
| 미니 팝업 `.popup.comp` 민트 `rgb(127,227,224)` · 12px · `compPop` · 런지 `.attack`+`allyLunge` | 통과 |
| 몬스터 HP 흐름 `145 → 119(수동 26) → 116(동료 3) → 108(동료 8)` | 통과 |
| 동료 막타: `[동료] 슬라임이 30 데미지!` → `슬라임 처치! +15 EXP, +10 골드` · 골드 310→320 · EXP 12→27 · kills 4→5 · 1.4초 뒤 다음 몬스터 | 통과 |
| 자동 사냥 ON: 클릭 없이 2.6s·3.3s 공격 · 공격 스킬(수동)로도 교전 시작 | 통과 |
| 새로고침 후 `localStorage`의 `party`·`companions` 복원(전투 화면에 즉시 2마리) | 통과 |
| 옛 저장 호환: `companions`/`party` 없는 저장 · 이름/스탯 누락 · 유령 uid · 중복 · 3마리 → 정규화 | 통과 |
| 회귀: Safe Area 56px · 50:50 버튼 · 5탭 · 32×32 도트 · 치명타 15%/1.6배 `29!` · 셰이크 전용 · 스킬 이펙트 3종 · 포획 버튼 | 통과 |
| 360×780: 스크롤/가로 넘침 없음 · 동료 2마리 32×32 · 쿨타임 `4.0s` 중앙 · 동료 공격 2.55s | 통과 |

**캡처**: [`assets/ch03-companion-preview.png`](../assets/ch03-companion-preview.png) — 390×844, DPR 3 (1170×2532).
기사 옆에 나란히 선 **슬라임·숲 늑대**, 슬라임이 앞으로 튀어 나가며 띄운 민트색 **`3`** 팝업, 전투 로그의 **`[동료] 슬라임이 3 데미지!`**, 화염 베기 버튼 정중앙의 **`6.6s`**(스킬명·MP 없이 겹침 없음), 금빛 **`지금 포획 가능!`**.

---

## 3.11 자주 막히는 부분

| 증상 | 원인 | 해결 |
|---|---|---|
| 동료 스프라이트가 보이지 않는다 | `#allyLayer`가 `.fighters` 밖에 있거나 `z-index`가 기사보다 위 | `.fighters` 안 첫 자식으로 두고 `#allyLayer { z-index: 0 }` (`.fighter`는 1) |
| 전투 창을 탭해도 공격이 안 된다 | 동료 레이어가 클릭을 가로챔 | `#allyLayer { pointer-events: none }` |
| 360px 화면에서 동료가 상단 바를 침범한다 | 이름표 위 빈 공간이 24px뿐인데 그 위에 배치 | `bottom: 2px` + 가운데 정렬(`left: 50%`)로 기사·몬스터 사이 기둥에 배치 |
| 동료가 계속 제자리에서 안 움직인다 | `renderAll()`이 매번 불려 DOM을 새로 만듦 → `attack` 클래스·애니메이션 초기화 | `data-sig`가 같으면 `renderAllies()`가 `return` |
| 동료가 공격을 안 한다 | 자동 사냥 OFF인데 몬스터를 한 번도 안 때림 | 전투 창을 탭하거나 공격 스킬 사용(→ `RT.engaged = true`) |
| 쿨타임 숫자가 흐릿하다 | 버튼에 걸린 `filter`가 자식 숫자까지 어둡게 함 | `.skill.cooling { filter: none }`으로 쿨타임 중에는 필터를 끔 |
| 쿨타임 숫자가 스킬명과 겹친다 | `.sname`·`.smeta`가 그대로 보임 | `.skill.cooling .sname, .skill.cooling .smeta { opacity: 0 }` |
| 로그에 `슬라임이(가)`처럼 어색하게 나온다 | 받침을 보지 않고 `이(가)`를 붙임 | `withSubjectParticle()`로 받침 검사(이/가) |

---

## 3.12 회고

- **배운 것**
  - **겹침은 "숨김"으로 푼다** — 같은 칸에 글자가 둘이면 크기를 줄이는 게 아니라, 상태에 따라 **무엇 하나만 남기는** 쪽이 읽기 쉽다. `opacity: 0`은 자리까지 지우지 않아 레이아웃이 흔들리지 않는다.
  - **필터는 자식에게도 걸린다** — 부모 버튼의 `filter`가 숫자까지 어둡게 만들었다. "비활성 톤"을 줄 때는 무엇을 어둡게 할지 요소 단위로 정해야 한다.
  - **배치는 눈이 아니라 좌표로 확인** — 브라우저의 `getBoundingClientRect()`로 실제 사각형을 재어 겹침 0을 확인하면, 화면 폭이 달라져도 어디가 문제인지 정확히 알 수 있다.
  - **주기를 어긋나게** — 같은 간격으로 두면 팝업·로그가 매번 겹친다. 슬롯마다 다른 간격(2.6s·3.3s)과 음수 `animation-delay`로 리듬을 나눴다.
  - **화면과 저장은 한 몸** — 새 값(`party`)을 저장 구조에 먼저 두고 화면을 붙이면, 새로고침·옛 데이터 호환이 훨씬 수월하다.
- **아쉬운 점**
  - 동료에게 HP·피격이 없다. 지금은 기사만 맞고 동료는 무적이다. 다음에는 동료 HP·쓰러짐을 넣을 수 있다.
  - 동료별 개성(공격 속도·속성)은 아직 없다. 지금은 공격력만 다르다.
  - 소리는 여전히 없다.
- **다음 장 예고 (Ch.04)**
  - **동료 HP·역할과 장비 비교** — 동료가 맞고 쓰러지는 전투, 가방의 후보 장비와 현재 장비를 나란히 비교하는 화면, 그리고 타격음·치명타음·힐음 같은 **효과음**으로 손맛을 마무리합니다.
