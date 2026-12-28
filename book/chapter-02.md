# 2장. 전투 손맛 강화 — 배경 대비, 치명타, 스킬 이펙트

> 방치형 RPG에서 초반 이탈을 막는 건 거창한 엔드콘텐츠가 아니라 1초 단위의 피드백이다. 같은 18 데미지라도 배경 대비가 살아 있고, 치명타가 터질 때 색과 흔들림이 다르면 플레이어는 "내 캐릭터가 세지고 있다"는 감각을 훨씬 빨리 얻는다.

> **이 장에서 만드는 것**
> 1장에서 만든 전투·포획·저장·5개 탭은 **그대로 두고**, 전투 화면의 **손맛**만 끌어올립니다. 배경 위에 어두운 톤 한 겹을 얹어 캐릭터와 숫자를 또렷하게 만들고, 치명타(15% · 1.6배)가 터지면 주황~금색 `29!` 팝업과 금색 `[CRIT]` 로그가 뜹니다. 스킬 3종에는 전용 이펙트가 붙고, 강타·화염 베기·치명타가 터질 때는 **전투 창만** 120ms 미세하게 흔들립니다. 쿨타임 숫자는 0.1초 단위로 줄어들고, MP가 모자라거나 쿨타임 중이면 스킬 버튼이 어두운 비활성 톤으로 바뀝니다.

![치명타 · 화염 베기 미리보기](../assets/ch02-crit-preview.png)

<sub>▲ 2장 실제 플레이 화면 (390×844, DPR 3) — 화염 베기 치명타 `98!`, 대각선 화염 참격과 불티, 금색 `[CRIT]` 로그, `쿨타임 7.6` 배지</sub>

---

## 학습 목표

- 화면 위에 **레이어(겹)를 하나 더 얹어** 배경과 캐릭터의 대비를 조절한다. (`rgba` 반투명 오버레이)
- 같은 규칙(치명타 확률·배율)을 **상수 한 곳**으로 모아 기본 공격과 스킬이 똑같이 쓰게 한다.
- JavaScript로 **이펙트 요소를 만들어 붙이고, 몇 백 ms 뒤 스스로 지워지게** 한다. (CSS 애니메이션 + `setTimeout`)
- "**전투 창만** 흔들린다"처럼 범위를 좁히는 규칙을 **CSS 선택자 하나(`#battle.shake`)**로 지킨다.

---

## 2.1 이 장을 마치면 할 수 있는 것

| 할 수 있는 것 | 어디서 확인하나요? |
|---|---|
| 어두워진 배경 위에서 기사·몬스터·데미지 숫자가 또렷하게 보인다 | 전투 창 바닥 타일 위 `.bg-dim` 한 겹 |
| 치명타가 터지면 큰 주황~금색 `29!` 팝업이 뜬다 | 몬스터 머리 위 `.popup.crit` |
| 치명타가 터지면 로그에 `[CRIT] 슬라임에게 29 데미지!`가 금색으로 남는다 | 전투 로그 3줄의 `li.crit` |
| 강타(플래시+충격파 링)·화염 베기(참격선+불티)·치유의 숨결(상승 오라+힐 파티클)이 보인다 | 하단 스킬 3칸을 누르면 전투 창에 `.fx-*` |
| 강타·화염 베기·치명타 때 **전투 창만** 120ms 흔들린다 | 상단 바·상태 바·패널·탭 바는 가만히 |
| 쿨타임 숫자가 0.1초씩 줄고, MP 부족·쿨타임 중에는 버튼이 어두워진다 | 하단 스킬 버튼 `.cooling` / `.nomp` |

---

## 2.2 이번 장에서 바꾼 파일

```text
dark-story-rpg/
├── game/
│   ├── index.html   ← .bg-dim / #fxLayer / #popupLayer 세 겹 추가, 타이틀 Ch.02
│   ├── style.css    ← 오버레이·치명타 팝업·이펙트·셰이크·스킬 비활성 톤 스타일
│   ├── data.js      ← (변경 없음) 스킬 수치·몬스터·스프라이트 데이터
│   └── game.js      ← 치명타 상수 통일, [CRIT] 로그, skillFx(), battleShake(), updateSkills()
├── assets/
│   └── ch02-crit-preview.png   ← 이 장의 화면 캡처
└── book/
```

- 1장의 **4단 고정 레이아웃, Safe Area 56px, 32×32 도트 스프라이트, 50:50 버튼, 5개 탭, `localStorage` 저장**은 손대지 않았습니다.
- `data.js`의 스킬 이름·MP·쿨타임 수치도 그대로입니다. 이번 장은 **보이는 것(연출)**만 바꿉니다.

---

## 2.3 구현 기능

| 번호 | 기능 | 설명 |
|---|---|---|
| 1 | 배경 대비 보정 | 바닥 타일 위에 `rgba(10, 14, 22, 0.28)` 어두운 한 겹(`.bg-dim`) — 기사·몬스터·데미지 숫자 가독성 UP |
| 2 | 치명타 확률·배율 통일 | 기본 **15%(`0.15`)**, 배율 **1.6배(`1.6`)** — 기본 공격·스킬이 같은 상수 사용 |
| 3 | 치명타 팝업 | 일반은 흰색~연노랑 숫자, 치명타는 **주황~금색 26px 큰 글씨 + 느낌표**(`29!`)와 `critPop` 팝업 애니메이션 |
| 4 | `[CRIT]` 로그 | `[CRIT] 슬라임에게 29 데미지!` 형식 + 금색 굵은 글씨(`li.crit`) |
| 5 | 강타 이펙트 | 짧은 타격 플래시(`.fx-flash`) + 충격파 링 2겹(`.fx-ring`, 두 번째는 0.06초 늦게) |
| 6 | 화염 베기 이펙트 | 대각선 화염 참격선 SVG 2겹(`.fx-slash`) + 주황 불티 파티클 12개(`.fx-ember`) |
| 7 | 치유의 숨결 이펙트 | 초록 상승 오라(`.fx-heal-aura`) + `+` 모양 힐 파티클 10개(`.fx-heal-particle`) |
| 8 | 회복 숫자 구분 | `+66` 초록 큰 글씨(19px) + ` HP` 꼬리표, 로그도 초록(`li.heal`) |
| 9 | 전투 창 전용 셰이크 | 강타·화염 베기·치명타 적중 시 `#battle.shake` 120ms — 상단 바·상태 바·패널·탭 바는 고정 |
| 10 | 쿨타임 피드백 | 남은 초를 **0.1초 단위**(`(rem/1000).toFixed(1)`)로 표시 + 게이지 오버레이가 0.1초마다 부드럽게 감소 |
| 11 | MP·쿨타임 비활성 톤 | `.cooling`(어두운 회색 + "쿨타임" 배지), `.nomp`(붉은 테두리 + "MP 부족" 배지) — 누르면 차단 안내 토스트 |
| 12 | 팝업 전용 레이어 | 데미지 팝업을 `#popupLayer`(이펙트보다 위)로 옮겨, 화염 참격이 숫자를 가리지 않는다 |

---

## 2.4 배경 대비 보정 — 어두운 한 겹 얹기

전투 창에는 원래 픽셀 타일 바닥(`.bg-tiles`)과 가장자리 비네팅(`.bg-veil`)이 있습니다. 여기에 **화면 전체를 고르게 덮는 어두운 한 겹**을 더합니다.

```html
<!-- game/index.html — 전투 창 안 -->
<div class="bg-tiles" aria-hidden="true"></div>
<div class="bg-dim" aria-hidden="true"></div>   <!-- Ch.02 추가 -->
<div class="bg-veil" aria-hidden="true"></div>
```

```css
/* game/style.css */
.bg-dim {
  position: absolute;
  inset: 0;                 /* 전투 창 전체를 꽉 채운다 */
  z-index: 1;               /* 바닥 타일(0) 위, 캐릭터(2) 아래 */
  pointer-events: none;     /* 탭(공격)을 가로채지 않는다 */
  background-color: rgba(10, 14, 22, 0.28);  /* 짙은 남색 28% */
}
```

- **`rgba(10, 14, 22, 0.28)`** — 초록·갈색 타일의 채도를 살짝 죽이면서 밝은 스프라이트와 흰색·노란색 숫자가 튀게 만드는 값입니다.
- `pointer-events: none`이 없으면 이 겹이 클릭을 먹어 **전투 창 탭 공격**이 안 됩니다. 배경 레이어에는 항상 붙입니다.
- 비네팅(`.bg-veil`)보다 먼저 깔아 두어, 가장자리 어둠과 겹쳐도 가운데가 너무 어두워지지 않습니다.

---

## 2.5 치명타 시스템 — 15% · 1.6배로 통일

### (1) 상수 두 개로 모으기

1장에는 치명타 규칙이 두 군데에 흩어져 있었습니다. 기본 공격은 `12% · 1.85배`, 스킬은 `12% · 1.7배`로 **서로 다른 값**이었습니다.

```js
// 1장 (기본 공격) — 0.12 + st.fx.crit, 1.85배
// 1장 (스킬)     — 0.12 + st.fx.crit, 1.7배
```

2장에서는 **화면 어디서 터지든 같은 느낌**이 나도록 파일 맨 위 상수 두 개로 모읍니다.

```js
// game/game.js
var CRIT_CHANCE = 0.15;         // Ch.02: 기본 치명타 확률 15% (기본 공격·스킬 공통)
var CRIT_MULT = 1.6;            // Ch.02: 치명타 배율 1.6배 (기본 공격·스킬 공통)
var BATTLE_SHAKE_MS = 120;      // Ch.02: 전투 창 전용 셰이크 지속(80~140ms)
```

| 항목 | 1장 | 2장 | 왜 바꿨나? |
|---|---|---|---|
| 기본 치명타 확률 | 12% | **15% (`0.15`)** | 사냥 중 몇 초 안에 한 번은 `!` 팝업을 보도록. 룬워드 `사냥꾼의 눈`(+10%)은 그대로 더해진다 |
| 치명타 배율 | 기본 1.85배 / 스킬 1.7배 | **1.6배 (`1.6`)** | 기본 공격과 스킬의 차이를 없애 "같은 규칙"으로 통일. 스킬에까지 치명타가 붙어 과하게 강해지던 것도 완화 |

> 룬워드 보너스는 **확률에만** 더해집니다. (`CRIT_CHANCE + st.fx.crit`) 장비를 갖출수록 치명타가 잦아지는 빌드가 됩니다.

### (2) 기본 공격 — 치명타면 `!` 팝업 + `[CRIT]` 로그 + 셰이크

```js
function basicAttack() {
  /* ... 생략 ... */
  lunge('hero');
  var crit = Math.random() < (CRIT_CHANCE + st.fx.crit);
  var raw = st.atk * (0.9 + Math.random() * 0.22) * (crit ? CRIT_MULT : 1);
  var dmg = Math.max(1, Math.round(raw - m.def.def * 0.5));
  if (crit) {
    pushLog('[CRIT] ' + m.def.name + '에게 ' + dmg + ' 데미지!', 'crit');  // 금색 로그
    battleShake();                                                       // 전투 창만 흔들림
    damageMonster(dmg, 'crit', dmg + '!');                               // "29!" 팝업
  } else {
    pushLog(m.def.name + '에게 ' + dmg + ' 데미지!');
    damageMonster(dmg, 'normal', String(dmg));                           // "18" 팝업
  }
}
```

스킬(강타·화염 베기)도 똑같이 `CRIT_CHANCE` / `CRIT_MULT`를 쓰고, 치명타면 `[CRIT] 화염 베기! 머드 골렘에게 98 데미지!`처럼 로그가 남습니다.

### (3) 팝업 색과 애니메이션

```css
/* 일반 데미지: 흰색~연노랑 */
.popup { color: #fff5d2; text-shadow: 0 2px 0 #000, 0 0 10px rgba(255, 245, 210, .55); }
.popup.normal { color: #fff5d2; }

/* 치명타: 주황~금색 큰 글씨 + 느낌표(29!) */
.popup.crit {
  font-size: 26px;
  font-weight: 700;
  color: #ffb52e;
  -webkit-text-stroke: .5px #ff7a1a;
  text-shadow: 0 2px 0 #3a1500, 0 0 10px rgba(255, 170, 40, .95), 0 0 22px rgba(255, 110, 0, .7);
  animation: critPop .98s cubic-bezier(.2, .8, .3, 1) forwards;
}
@keyframes critPop {
  0%   { opacity: 0; transform: translate(-50%, 12px) scale(.5) rotate(-6deg); }
  15%  { opacity: 1; transform: translate(-50%, -4px) scale(1.28) rotate(-3deg); } /* 쾅! 커졌다가 */
  35%  { transform: translate(-50%, -6px) scale(1); }
  65%  { opacity: 1; transform: translate(-50%, -10px) scale(1.03); }
  100% { opacity: 0; transform: translate(-50%, -30px) scale(.95); }
}
```

- 일반 숫자(15px 연노랑)와 치명타(26px 주황금)는 **크기·색·움직임** 세 가지가 동시에 다릅니다. 그래서 한눈에 구분됩니다.
- 치유 숫자는 따로 초록 19px에 ` HP` 꼬리표를 붙였습니다. (`+66 HP`)

```css
.popup.heal { color: #86ffb8; font-size: 19px; text-shadow: 0 2px 0 #052b17, 0 0 10px rgba(90, 255, 160, .85); }
.popup.heal::after { content: " HP"; font-size: 10px; letter-spacing: 1px; opacity: .9; }
```

### (4) `[CRIT]` 로그 강조

```css
#battleLog li.crit {
  color: #ffb43a;
  font-weight: 700;
  letter-spacing: .2px;
  text-shadow: 0 0 6px rgba(255, 150, 40, .6);
}
```

로그는 3줄만 남기므로, 치명타 로그를 **먼저** 쌓고 그다음에 `damageMonster()`(처치·드롭 로그)를 부릅니다. "때렸다 → 죽었다 → 루팅" 순서가 화면에서도 시간 순서대로 읽힙니다.

---

## 2.6 스킬 이펙트 3종과 전투 창 전용 셰이크

### (1) 겹(layer) 순서 정하기

전투 창 안에 레이어를 두 겹 더했습니다.

```text
#battle
 ├─ .bg-tiles / .bg-dim / .bg-veil / .bg-mist / .bg-dust   z-index 0~1  (배경)
 ├─ .fighters                                              z-index 2    (기사·몬스터·이름표)
 ├─ #fxLayer                                                z-index 3    (스킬 이펙트) ← Ch.02
 ├─ #popupLayer                                             z-index 4    (데미지 팝업) ← Ch.02
 ├─ .battle-controls / #battleLog                           z-index 3    (버튼·로그, DOM이 뒤라 위에 그림)
```

- 이펙트는 **캐릭터 위**에 그려야 참격선이 몬스터를 가로지르는 게 보입니다. (처음엔 캐릭터 아래에 두었다가 이펙트가 스프라이트에 가려 보이지 않았습니다 — 개발 로그 참고)
- 하지만 이펙트보다 **데미지 숫자가 위**여야 숫자를 읽을 수 있습니다. 그래서 팝업만 `#popupLayer`로 한 층 더 올렸습니다.

```js
// game/game.js — 팝업을 전용 레이어에 띄우기
function popup(target, text, kind) {
  var layer = $('popupLayer');
  if (!layer) return;
  var el = $(target === 'mon' ? 'monSprite' : 'heroSprite');
  var b = $('battle').getBoundingClientRect();
  var r = el.getBoundingClientRect();
  var d = document.createElement('div');
  d.className = 'popup ' + (kind || 'normal');
  d.textContent = text;
  d.style.left = (r.left - b.left + r.width / 2 + (Math.random() * 68 - 34)) + 'px';
  d.style.bottom = (b.bottom - r.top + 34 + Math.round(Math.random() * 8)) + 'px';
  layer.appendChild(d);
  setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 950);
}
```

### (2) `skillFx(kind, target)` — 이펙트 하나 만들고 스스로 지우기

스킬을 쓰면 전투 창의 **대상 스프라이트 위치를 재서**, 그 자리에 이펙트 상자를 붙입니다.

```js
function fxCenter(el) {
  var b = $('battle').getBoundingClientRect();
  var r = el.getBoundingClientRect();
  return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2 };
}

function addFx(node, ttl) {
  var layer = $('fxLayer');
  if (!layer) return;
  layer.appendChild(node);
  setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, ttl || 800);
}

function skillFx(kind, target) {
  var el = $(target === 'mon' ? 'monSprite' : 'heroSprite');
  var p = fxCenter(el);
  var box = document.createElement('div');
  box.className = 'fx fx-' + kind;
  box.setAttribute('data-fx', kind);
  box.style.left = p.x + 'px';
  box.style.top = p.y + 'px';
  /* kind === 'strike' → 플래시 + 링 2겹
     kind === 'flame'  → 참격 SVG + 불티 12개
     kind === 'heal'   → 오라 + 힐 파티클 10개 */
  addFx(box, /* 이펙트마다 520 ~ 940ms */);
}
```

_(보기 쉽게 가운데 `strike`·`flame`·`heal` 본문을 줄여 적었습니다. 실제 코드는 바로 아래 세 토막과 같습니다.)_

**① 강타 — 짧은 타격 플래시 + 충격파 링**

```js
if (kind === 'strike') {
  box.innerHTML = '<i class="fx-flash"></i><i class="fx-ring"></i><i class="fx-ring r2"></i>';
  addFx(box, 520);
  return;
}
```

```css
.fx-strike { width: 132px; height: 132px; }
.fx-flash { /* 가운데가 흰색인 원형 섬광 */ animation: fxFlash .22s ease-out forwards; }
.fx-ring  { border: 3px solid #ffe3a6; border-radius: 50%;
            box-shadow: 0 0 14px rgba(255, 213, 120, .85);
            animation: fxRing .42s cubic-bezier(.15, .75, .3, 1) forwards; }
.fx-ring.r2 { animation-delay: .06s; opacity: 0; }   /* 반 박자 늦은 두 번째 파문 */
@keyframes fxRing { 0% { opacity: .95; transform: scale(.35); } 100% { opacity: 0; transform: scale(1.85); } }
```

**② 화염 베기 — 대각선 화염 참격선 + 주황 불티**

```js
if (kind === 'flame') {
  box.innerHTML =
    '<svg class="fx-slash" viewBox="0 0 120 120" aria-hidden="true" focusable="false">' +
    '<path class="s1" d="M14 100 Q56 12 108 20"/>' +   /* 두꺼운 주황 몸통 */
    '<path class="s2" d="M20 102 Q60 22 106 26"/>' +   /* 가는 금빛 심 */
    '</svg>';
  for (var i = 0; i < 12; i++) {
    var em = document.createElement('i');
    em.className = 'fx-ember';
    var ang = Math.random() * Math.PI * 2;              /* 사방으로 흩어지게 */
    var dist = 34 + Math.random() * 46;
    em.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
    em.style.setProperty('--dy', (Math.sin(ang) * dist - 24).toFixed(1) + 'px');  /* 살짝 위로 */
    em.style.left = (50 + (Math.random() * 44 - 22)) + '%';
    em.style.top = (50 + (Math.random() * 44 - 22)) + '%';
    box.appendChild(em);
  }
  addFx(box, 760);
  return;
}
```

```css
.fx-slash { filter: drop-shadow(0 0 8px rgba(255, 130, 30, .9)) drop-shadow(0 0 18px rgba(255, 90, 10, .55));
            animation: fxSlash .36s cubic-bezier(.15, .8, .3, 1) forwards; }
.fx-slash path { fill: none; stroke-linecap: round; }
.fx-slash .s1 { stroke: #ff6a1a; stroke-width: 11; }
.fx-slash .s2 { stroke: #ffe7a0; stroke-width: 4.5; }
@keyframes fxSlash {
  0% { opacity: 0; transform: rotate(-34deg) scale(.72); }
  15% { opacity: 1; transform: rotate(-18deg) scale(1.06); }
  100% { opacity: 0; transform: rotate(-4deg) scale(1.22); }
}
.fx-ember { width: 5px; height: 5px; border-radius: 50%; background: #ffb347;
            box-shadow: 0 0 8px #ff8a2a, 0 0 3px #fff0b0;
            animation: fxEmber .56s ease-out forwards; }
@keyframes fxEmber {
  0% { opacity: 1; transform: translate(0, 0) scale(1.1); }
  100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(.25); }
}
```

**③ 치유의 숨결 — 초록 상승 오라 + 힐 파티클** (`target`이 몬스터가 아니라 **기사**입니다)

```js
if (kind === 'heal') {
  box.innerHTML = '<i class="fx-heal-aura"></i>';
  for (var j = 0; j < 10; j++) {
    var hp = document.createElement('i');
    hp.className = 'fx-heal-particle';
    hp.textContent = '+';                               /* + 모양이 위로 떠오른다 */
    hp.style.setProperty('--dx', (Math.random() * 56 - 28).toFixed(1) + 'px');
    hp.style.setProperty('--dy', (-(52 + Math.random() * 46)).toFixed(1) + 'px');
    hp.style.left = (28 + Math.random() * 44) + '%';
    hp.style.animationDelay = (Math.random() * 0.14).toFixed(2) + 's';
    box.appendChild(hp);
  }
  addFx(box, 940);
  return;
}
```

```css
.fx-heal-aura { background: radial-gradient(60% 55% at 50% 78%, rgba(120, 255, 180, .55), rgba(80, 230, 150, .22) 48%, rgba(60, 220, 140, 0) 74%);
                animation: fxHealAura .7s ease-out forwards; }
@keyframes fxHealAura { 0% { opacity: 0; transform: translateY(14px) scale(.65); }
                        30% { opacity: 1; }
                        100% { opacity: 0; transform: translateY(-26px) scale(1.08); } }
```

- 이펙트 요소는 **CSS 애니메이션이 끝나면 JS가 DOM에서 지웁니다.**(`addFx`의 `setTimeout`) 지우지 않으면 버튼을 누를 때마다 요소가 쌓입니다.
- `--dx` / `--dy`는 CSS **사용자 지정 속성(변수)**입니다. 자바스크립트가 매번 다른 방향·거리를 넣어 주면, 같은 CSS 애니메이션으로도 불티가 매번 다르게 흩어집니다.

### (3) 전투 창만 흔드는 `battleShake()`

```js
var battleShakeTimer = 0;
function battleShake() {
  var el = $('battle');
  el.classList.remove('shake');
  void el.offsetWidth;            // 강제로 다시 그려 애니메이션을 처음부터 재생
  el.classList.add('shake');
  clearTimeout(battleShakeTimer);
  battleShakeTimer = setTimeout(function () { el.classList.remove('shake'); }, BATTLE_SHAKE_MS + 10);
}
```

```css
#battle.shake { animation: battleShake 120ms linear 1; }
@keyframes battleShake {
  0%, 100% { transform: translate(0, 0); }
  20% { transform: translate(-3px, 2px); }
  40% { transform: translate(3px, -2px); }
  60% { transform: translate(-2px, 1px); }
  80% { transform: translate(2px, -1px); }
}
```

- 흔들림은 **`#battle` 한 요소에만** 겁니다. 상단 바(`#topbar`)·하단 상태 바(`#statusbar`)·탭 패널(`#panel`)·하단 탭 바(`#tabbar`)는 형제 요소라 `transform`이 전혀 걸리지 않습니다. UI가 같이 흔들리면 글자가 읽히지 않고 멀미가 납니다.
- 지속 시간은 **120ms** — `80~140ms` 범위 안에서, 한 프레임(16ms) 기준 7~8프레임 정도의 "짧게 톡" 느낌입니다.
- `void el.offsetWidth;`는 **애니메이션 재시작 관용구**입니다. 클래스를 지우고 바로 다시 붙이면 브라우저가 변화를 합쳐 버려서, 연속으로 터질 때 두 번째부터 안 흔들립니다. 레이아웃 값을 한 번 읽어 강제로 다시 계산하게 합니다.
- **강타 → 흔들림 / 화염 베기 → 흔들림 / 기본 공격 치명타 → 흔들림 / 치유의 숨결 → 흔들림 없음**. 스킬이 치명타로 터져도 `battleShake()`는 한 번만 부릅니다.

---

## 2.7 쿨타임 · MP 피드백

### (1) 0.1초씩 부드럽게 줄어드는 숫자

```js
function updateSkills() {
  SKILLS.forEach(function (sk) {
    var btn = document.querySelector('[data-skill="' + sk.id + '"]');
    if (!btn) return;
    var rem = RT.cds[sk.id] || 0;
    var cdEl = btn.querySelector('.cd');
    var numEl = btn.querySelector('.cdnum');
    var pct = rem > 0 ? (rem / sk.cd) * 100 : 0;
    cdEl.style.height = pct + '%';            /* 게이지 오버레이 (CSS transition .1s linear) */
    var cooling = rem > 0;
    var nomp = S.mp < sk.mp;
    if (cooling) {
      numEl.style.display = 'flex';
      numEl.textContent = (rem / 1000).toFixed(1);   /* 1장: Math.ceil → 2장: 0.1초 단위 */
    } else {
      numEl.style.display = 'none';
    }
    btn.classList.toggle('cooling', cooling);
    btn.classList.toggle('nomp', nomp);
    btn.setAttribute('aria-disabled', (cooling || nomp || RT.dead) ? 'true' : 'false');
    btn.disabled = RT.dead;
  });
}
```

- 게임 루프(`tick`)가 **100ms마다** 쿨타임을 100씩 줄이므로, `(rem / 1000).toFixed(1)`은 정확히 **0.1초 단위**로 `4.0 → 3.9 → 3.8 …` 줄어듭니다. (1장의 `Math.ceil`은 `4 → 3 → 2`로 뚝뚝 끊겼습니다)
- `.cdnum`에 `font-variant-numeric: tabular-nums`를 주어 숫자 폭이 흔들리지 않게 했습니다.

### (2) 명확한 비활성 톤 + 클릭 차단 안내

```css
/* 쿨타임 중: 어두운 회색 + "쿨타임" 배지 */
.skill.cooling { border-color: #332c4a; filter: saturate(.45) brightness(.74); cursor: default; }
.skill.cooling::after { content: "쿨타임"; position: absolute; top: 3px; right: 4px; font-size: 8px;
                        color: #c9c2dc; background: rgba(20, 17, 32, .85); border: 1px solid #3a3352; }

/* MP 부족: 붉은 테두리 + "MP 부족" 배지 */
.skill.nomp { border-color: #4a2c3c; filter: saturate(.5) brightness(.74); cursor: default; }
.skill.nomp .sname { color: #b08a92; }
.skill.nomp .smeta .mp { color: #d16a82; }
.skill.nomp::after { content: "MP 부족"; position: absolute; top: 3px; right: 4px; font-size: 8px;
                     color: #ffb3c1; background: rgba(70, 20, 34, .85); border: 1px solid #6d2b3d; }
```

- 버튼은 `disabled`로 막지 않습니다. **막아 버리면 "왜 안 눌리지?" 하고 안내를 볼 수 없기 때문**입니다. 대신 `aria-disabled="true"`로 상태를 알리고, 눌리면 토스트로 이유를 말해 줍니다.

```js
if ((RT.cds[id] || 0) > 0) {
  toast('쿨타임 중이다 (' + (RT.cds[id] / 1000).toFixed(1) + '초 남음)');
  return;
}
/* ... */
if (S.mp < sk.mp) {
  toast('MP가 부족하다 (필요 MP ' + sk.mp + ')');
  return;
}
```

- 쿨타임 중 클릭 → `쿨타임 중이다 (3.4초 남음)` / MP 부족 클릭 → `MP가 부족하다 (필요 MP 8)` 토스트. MP·이펙트·쿨타임은 그대로입니다.
- `btn.disabled = RT.dead;` — 쓰러진 동안에만 버튼을 실제로 비활성화합니다.

---

## 2.8 이번 장의 수치 정리

| 항목 | 수치 | 근거 |
|---|---|---|
| 배경 오버레이 | `rgba(10, 14, 22, 0.28)` | 타일을 완전히 덮지 않고(자연 배경 유지) 스프라이트·숫자 명도만 띄우는 농도 |
| 치명타 확률 | `0.15` (15%) | 자동 공격 1.3초 간격 → 평균 8~9초에 한 번 `!` 팝업. 룬워드(+10%)로 빌드 가능 |
| 치명타 배율 | `1.6` (1.6배) | 기본 공격·스킬 공통. 스킬(2.2~3.2배)에 붙어도 한 방에 몰살하지 않는 선 |
| 셰이크 지속 | `120ms` (80~140ms 범위) | 짧게 톡. 140ms를 넘으면 UI가 흔들리는 것처럼 느껴진다 |
| 셰이크 진폭 | 최대 `3px` | 글자·스프라이트가 겹쳐 깨져 보이지 않는 미세 진폭 |
| 강타 이펙트 | 플래시 .22s + 링 .42s(2겹) | 쿨타임 4초 안에 "묵직함"이 남는 길이 |
| 화염 베기 | 참격 .36s + 불티 .56s ×12 | 참격이 먼저 긋고 불티가 뒤따라 사라짐 |
| 치유의 숨결 | 오라 .7s + 파티클 .72s ×10 | 천천히 올라오는 초록 기운 = 회복의 방향(위) |
| 쿨타임 표시 | 0.1초 단위 (`toFixed(1)`) | 게임 루프 100ms와 정확히 같은 박자 |

---

## 2.9 직접 해 보기

1. **오버레이 농도 바꾸기** — `style.css`의 `.bg-dim`에서 `0.28`을 `0.45`로. 배경이 거의 사라지며 캐릭터만 남는지 확인해 보세요. `0.1`로 내리면 다시 타일이 시끄러워집니다.
2. **치명타 확률 체험** — `game.js`의 `CRIT_CHANCE`를 `1`로 두면 모든 공격이 치명타가 됩니다. `!` 팝업·`[CRIT]` 로그·셰이크가 매번 뜨는지 보세요. (확인 후 `0.15`로 되돌리기)
3. **셰이크 길이 바꾸기** — CSS `@keyframes battleShake`는 그대로 두고 `#battle.shake`의 `120ms`만 `80ms`·`140ms`로 바꿔 보며 느낌을 비교해 보세요. `BATTLE_SHAKE_MS`(JS)도 같이 맞춰 줍니다.
4. **불티 개수·색 바꾸기** — `skillFx`의 `i < 12`를 `24`로, `.fx-ember`의 `background`를 `#ffd24a`로 바꿔 보세요.
5. **새 스킬 이펙트 추가** — `skillFx`에 `kind === 'ice'` 갈래를 만들고 `.fx-ice` 스타일을 추가하면, `useSkill`의 `skillFx(sk.id, 'mon')`이 스킬 id를 그대로 넘겨 주므로 스킬만 추가하면 자동으로 이어집니다.

---

## 2.10 테스트 체크리스트 (휴대폰에서 직접 — 4가지)

- [ ] 전투 배경이 한 겹 어두워지면서 기사·슬라임·데미지 숫자가 더 또렷하게 보이는가?
- [ ] 치명타가 터지면 주황~금색 큰 숫자 **`29!`(느낌표)** 팝업과 금색 **`[CRIT] … 데미지!`** 로그가 보이는가?
- [ ] 강타(플래시+충격파 링)·화염 베기(대각선 참격+불티)·치유의 숨결(초록 상승 오라+파티클) 이펙트가 나오고, 화면 흔들림은 **전투 창만** 흔들리며 상단 바·하단 상태 바·탭 패널·탭 바는 가만히 있는가?
- [ ] 스킬 쿨타임 숫자가 **0.1초 단위**로 줄어들고, MP가 부족하거나 쿨타임 중일 때 버튼이 **어두운 비활성 톤**으로 바뀌며 누르면 안내가 뜨는가?

**개발 중 자동 검증 결과 (Playwright/Chromium · 390×844 DPR 3 · 360×780 DPR 2)**

| 검증 항목 | 결과 |
|---|---|
| 콘솔 에러 · 페이지 에러 | **0건** (390×844 · 360×780) |
| `.bg-dim` 적용 `rgba(10, 14, 22, 0.28)` + 전투 창 전체 덮음 | 통과 |
| 치명타 팝업 `29!` (주황금 26px, `critPop`) + `[CRIT] 머드 골렘에게 29 데미지!` (금색) | 통과 |
| 일반 데미지 팝업 흰색/연노랑 `rgb(255, 245, 210)` | 통과 |
| 강타 `.fx-flash` 1 + `.fx-ring` 2 + 전투 창만 120ms `battleShake` | 통과 |
| 화염 베기 `.fx-slash` path 2겹 + `.fx-ember` 12개 + 치명타 `98!`·`[CRIT] 화염 베기!` | 통과 |
| 치유의 숨결 `.fx-heal-aura` + `.fx-heal-particle` 10개(`+`) + `+66 HP` 초록 팝업, 셰이크 없음 | 통과 |
| 상단 바·상태 바·탭 패널·탭 바 `transform: none`, `animationName: none` (셰이크 중) | 통과 |
| 쿨타임 4.0 → 3.7 감소(0.35초 사이), 게이지 100% → 92.5% | 통과 |
| 쿨타임 중 클릭 → "쿨타임 중이다 (3.4초 남음)", MP·이펙트 변화 없음 | 통과 |
| MP 부족(`2/46`) → 3개 버튼 모두 `.nomp` + 필터 + "MP 부족" 배지, 클릭 시 "MP가 부족하다" | 통과 |
| 새로고침 후 Lv·골드·HP·MP·가방·지역·로그 유지 (`localStorage`) | 통과 |
| 5개 탭 전환 · 50:50 버튼 · Safe Area 56px · 32×32 스프라이트 · 스크롤 없음 | 통과 |

---

## 2.11 자주 막히는 부분

| 증상 | 원인 | 해결 |
|---|---|---|
| 이펙트가 몬스터 뒤에 가려 안 보인다 | `#fxLayer`가 `.fighters`보다 **아래** 층이거나 DOM에서 먼저 나옴 | `#fxLayer`를 `.fighters` **뒤에** 두고 `z-index: 3` (fighters는 2) |
| 데미지 숫자가 이펙트에 가려 안 읽힌다 | 팝업이 이펙트와 같은 층 이하 | 팝업을 별도 `#popupLayer`(`z-index: 4`)에 띄우기 |
| 상단 바·탭 바까지 같이 흔들린다 | `#app`이나 `body`에 `shake` 클래스를 붙임 | **`#battle`에만** 클래스를 붙인다. 형제 요소는 건드리지 않는다 |
| 연속 치명타 때 두 번째부터 안 흔들린다 | 클래스를 지우고 바로 붙여 브라우저가 변화를 합침 | `void el.offsetWidth;`로 강제 재계산 후 다시 붙이기 |
| 이펙트를 탭해도 공격이 안 된다 | 이펙트가 클릭을 가로챔 | `#fxLayer`·`.fx`에 `pointer-events: none` |
| 쿨타임 버튼을 눌러도 안내가 안 뜬다 | 버튼을 `disabled`로 막아 클릭 자체가 안 됨 | `disabled`는 쓰러졌을 때만, 평소엔 `aria-disabled="true"` + 토스트 |
| 배경이 너무 어둡거나 캐릭터가 묻힌다 | 오버레이가 `z-index`로 캐릭터 위에 올라감 | `.bg-dim`은 `z-index: 1`(타일 0, 캐릭터 2)인지 확인 |

---

## 2.12 회고

- **배운 것**
  - 손맛은 새 기능이 아니라 **같은 숫자를 다르게 보여 주는 일**이다. 색·크기·움직임·소리(다음 장) 중 두세 가지만 달라도 "터졌다"는 느낌이 확 살아난다.
  - 규칙은 **상수 한 곳**으로 모아야 화면 어디서든 같은 느낌이 난다. (치명타 12%/1.85/1.7 → 15%/1.6)
  - 화면 효과는 **레이어 순서 게임**이다. 배경 → 캐릭터 → 이펙트 → 숫자 순으로 쌓아야 가리지 않는다.
  - "어디까지 흔들 것인가"는 CSS 선택자 하나(`#battle.shake`)로 정확히 표현된다.
- **아쉬운 점**
  - 아직 **소리**가 없다. 타격음·치명타음·힐 소리가 붙으면 손맛이 한 번 더 오른다.
  - 몬스터가 공격할 때는 스킬 이펙트급 연출이 없다. (피격 숫자와 스프라이트 흔들림뿐)
  - 치명타가 룬워드로 25%까지 오르면 화면이 다소 바빠진다. 다음 장에서 빈도 조절 옵션을 검토.
- **다음 장 예고 (Ch.03)**
  - **포획한 동료가 전투 화면에 등장하는 연출** — 지금은 동료가 공격력 보너스와 2.4초 자동 공격 수치로만 존재하지만, 다음 장에서는 전투 창에 동료 스프라이트가 등장하고 공격할 때마다 자기 자리에서 앞으로 튀어 나가게 만듭니다.
