# 1장. 첫 번째 동작 버전 — 기사와 슬라임, 그리고 금빛 포획 버튼

> **이 장에서 만드는 것**
> `game/index.html`을 열면 **클레이 숲**에서 기사가 슬라임을 자동으로 공격하고, HP를 **30% 이하**로 떨어뜨리면 **[포획 시도]** 버튼이 금빛으로 켜집니다. 새로고침해도 레벨·골드·가방·동료는 그대로 남습니다.

![모바일 세로 화면 미리보기](../assets/ch01-mobile-preview.png)

---

## 학습 목표

- HTML·CSS·JavaScript **세 파일만으로** 모바일 세로형(최대 440px) 게임 화면을 만든다.
- `setInterval` **게임 루프**로 "보고만 있어도 돌아가는" 자동 전투를 만든다.
- `localStorage`(브라우저에 데이터를 저장해 두는 작은 창고)로 진행 상황을 **자동 저장·복원**한다.
- "HP가 30% 이하일 때만"처럼 **조건에 따라 버튼이 켜지는** 규칙을 코드로 옮긴다.

---

## 1.1 이 장을 마치면 할 수 있는 것

| 할 수 있는 것 | 어디서 확인하나요? |
|---|---|
| 자동 사냥을 켜 두고 손을 떼도 EXP·골드가 쌓인다 | 전투 창 아래 `[자동 사냥 ON]` |
| 전투 창을 직접 탭해 한 대씩 때린다 | 전투 창 아무 곳이나 터치 |
| 몬스터 HP를 30% 이하로 만들고 포획한다 | 금빛으로 켜지는 `[포획 시도]` |
| 스킬 3종을 쿨타임·MP와 함께 쓴다 | 하단 `강타`·`화염 베기`·`치유의 숨결` |
| 지역을 옮기고, 아이템을 팔고, 동료를 2마리까지 데리고 다닌다 | 하단 5개 탭 |
| 앱을 껐다 켜도 진행이 남는다 | 새로고침 후 상단 `Lv.`·골드·무게 |

---

## 1.2 파일 구조

```text
dark-story-rpg/
├── game/
│   ├── index.html   ← 화면의 뼈대 (상단 바 / 전투 창 / 상태 바 / 탭)
│   ├── style.css    ← 다크 판타지 도트 감성, 4단 고정 레이아웃
│   ├── data.js      ← 숫자와 그림 (스킬·아이템·몬스터·지역·도트 스프라이트)
│   └── game.js      ← 규칙 (전투 루프·포획·가방·저장)
├── assets/
│   └── ch01-mobile-preview.png   ← 이 장의 화면 캡처
└── book/
```

**왜 `data.js`와 `game.js`를 나눌까요?**
밸런스(데미지·HP·확률)를 고칠 때는 `data.js`만, 규칙을 고칠 때는 `game.js`만 열면 됩니다. 나중에 몬스터를 100종으로 늘려도 전투 코드는 한 줄도 건드리지 않습니다.

### 실행 방법

1. **가장 간단한 방법** — `game/index.html` 파일을 브라우저로 엽니다. (설치·빌드 없음)
2. **권장 방법(휴대폰 테스트)** — `game` 폴더에서 작은 서버를 띄웁니다.

```bash
cd dark-story-rpg/game
python3 -m http.server 8000
```

- PC: `http://localhost:8000/index.html`
- 같은 와이파이의 휴대폰: `http://<PC의 IP>:8000/index.html` (예: `http://192.168.0.12:8000/index.html`)

3. **GitHub Pages를 켠 경우** — `https://hancum12.github.io/dark-story-rpg/game/index.html`
   (저장소 설정 → Pages → Branch `main`, 폴더 `/ (root)`로 지정하면 위 주소에서 바로 열립니다. 이 주소는 `game/` 폴더의 `index.html`을 가리킵니다.)

> 저장 데이터는 브라우저마다 따로 저장됩니다. PC에서 하던 진행이 휴대폰에 자동으로 넘어가지는 않습니다.

---

## 1.3 화면은 4단 고정 구조

스크롤 없이 한 손으로 조작할 수 있도록 화면을 위에서 아래로 **네 칸**으로 나눕니다.

| 단 | 이름 | 들어 있는 것 | 높이 |
|---|---|---|---|
| ① | 상단 바 | 지역명 · `Lv.` · 골드 · 소지 무게 | 고정 (약 37px) |
| ② | 전투 창 | 내 캐릭터 vs 몬스터, HP 바, 데미지 팝업, 로그 3줄, 자동 사냥·포획 버튼 | 남는 공간 전부 |
| ③ | 상태 바 | HP·MP·EXP 바 + 스킬 퀵슬롯 3칸 | 고정 (약 104px) |
| ④ | 탭 패널 + 탭 바 | 사냥·가방·동료·장비·설정 패널 / 5개 탭 | 고정 (약 210px + 48px) |

CSS는 이렇게 "고정할 것은 고정, 남는 곳은 전투 창"으로 잡았습니다.

```css
#app {
  height: 100dvh;
  max-width: 440px;
  display: flex;
  flex-direction: column;   /* 위에서 아래로 쌓기 */
}
#battle { flex: 1 1 auto; min-height: 0; }   /* 남는 공간을 전투 창이 가져간다 */
#panel  { height: clamp(148px, 25vh, 236px); }
```

`min-height: 0`이 핵심입니다. 플렉스 박스에서 자식이 내용만큼 커지려는 성질을 꺾어야, 전투 창이 화면 밖으로 밀려나지 않고 **안에서** 줄어듭니다.

---

## 1.4 구현 기능

| 번호 | 기능 | 설명 |
|---|---|---|
| 1 | 도트 스프라이트 | 16×16 글자판을 SVG 사각형으로 칠해 기사·슬라임·골렘·늑대·정령 등을 그림 (이모지 아님) |
| 2 | 자동 전투 | 1.3초마다 자동 공격, 몬스터는 자기 주기(1.8~2.4초)마다 반격 |
| 3 | 데미지 팝업 | 일반·치명타·동료·회복·피격·포획 성공을 색으로 구분해 떠오름 |
| 4 | 전투 로그 | 최근 3줄만 남기고 자동 저장 |
| 5 | 포획 | 몬스터 HP 30% 이하일 때만 버튼 활성화, 성공하면 동료 목록에 추가 |
| 6 | 동료 파티 | 최대 2마리 동행, 공격력 절반만큼 내 공격력 보너스 + 2.4초마다 스스로 공격 |
| 7 | 스킬 3종 | 강타(쿨 4초/MP 8), 화염 베기(8초/MP 15), 치유의 숨결(10초/MP 12) |
| 8 | 가방 | 드롭 아이템 목록, 무게 합계, 장착·판매, **무게 100 초과 방지** |
| 9 | 장비·룬워드 | 무기·방어구 능력치와 장비에 붙은 룬워드 효과 표시 |
| 10 | 지역 2곳 | 1층 클레이 숲 / 2층 운디네 해안, 등장 몬스터·권장 레벨 표시 |
| 11 | 레벨업 | 필요 EXP 달성 시 최대 HP·MP 증가, HP·MP 일부 회복 |
| 12 | 쓰러짐·부활 | HP 0이면 2.6초 뒤 HP 60%로 부활, 골드 5% 손실 |
| 13 | 자동 저장 | 전투·레벨업·획득·장착·판매·포획·파티·지역 변경·수동 저장 + 5초마다 |
| 14 | 설정 | 수동 저장(토스트 알림), 초기화(두 번 눌러 확인) |

---

## 1.5 핵심 코드 설명

### (1) 글자판으로 도트 캐릭터 그리기 — `data.js`

도트 그림은 **16줄 × 16칸의 글자판**으로 적었습니다. `.`은 투명, 나머지 글자는 색 이름입니다.

```js
knight: {
  w: 16, h: 16, pal: { P: '#c0392b', H: '#9aa3b5', h: '#616979', d: '#3a4050', G: '#d4a84b', C: '#6b2436', B: '#1f2330' },
  rows: [
    '......oPPo......',
    '.....oPPPPo.....',
    '....oPHHHHPo....',
    '....oHHHHHHo....',
    '....oHGooGHo....',
    '....oHHHHHHo....',
    '.....ohHHho.....',
    '...oCohHHhoCo...',
    '..oCCGGGGGGCCo..',
    '..oChHHHHHHhCo..',
    '..oChHGGGGHhCo..',
    '...ohHGGGGHho...',
    '...ohhhoohhho...',
    '...ohdooddho....',
    '...oddsodsdo....',
    '..oBBBo.oBBBo...'
  ]
}
```

- `P`는 투구 깃과 망토의 진홍색, `H`·`h`·`d`는 갑옷의 밝은·중간·어두운 회색, `G`는 금색 장식입니다.
- 글자판에만 있고 팔레트에 없는 **`o`는 테두리색**(`OUTLINE = '#12101a'`)으로 자동 처리됩니다. 실루엣에 1픽셀 테두리를 두르면 도트가 훨씬 또렷해집니다.
- `....oHGooGHo....` 부분이 **투구 틈으로 빛나는 금빛 눈**입니다.

이 글자판을 SVG로 바꾸는 함수가 `spriteSvg`입니다. 같은 색이 옆으로 이어지면 **사각형 하나로 합쳐서** DOM을 가볍게 만듭니다.

```js
function spriteSvg(name, cls) {
  var sp = SPRITES[name];
  if (!sp) return '';
  var out = [];
  for (var y = 0; y < sp.rows.length; y++) {
    var row = sp.rows[y];
    var x = 0;
    while (x < row.length) {
      var ch = row.charAt(x);
      var len = 1;
      while (x + len < row.length && row.charAt(x + len) === ch) len++;
      if (ch !== '.') {
        var color = sp.pal[ch] || OUTLINE;
        out.push('<rect x="' + x + '" y="' + y + '" width="' + len + '" height="1" fill="' + color + '"/>');
      }
      x += len;
    }
  }
  return (
    '<svg class="pxsprite ' + (cls || '') + '" viewBox="0 0 ' + sp.w + ' ' + sp.h + '" ' +
    'shape-rendering="crispEdges" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">' +
    out.join('') +
    '</svg>'
  );
}
```

- `shape-rendering="crispEdges"` — 사각형 경계를 흐리게 섞지 않고 **칼같이** 그립니다. 도트 느낌의 핵심입니다.
- 그림은 SVG라서 확대해도 깨지지 않고, 파일을 따로 내려받을 필요도 없습니다.
- 흔들림·깜빡임·숨쉬기는 CSS가 맡습니다.

```css
.fighter .sprite svg { animation: breathe 3.2s ease-in-out infinite; }
.sprite.hit svg      { animation: hitShake .24s steps(3) 1; }   /* 맞으면 깜빡 + 흔들림 */
.sprite.attack svg   { animation: lunge .3s ease-out 1; }        /* 공격하면 앞으로 */
```

### (2) 게임 루프 — "0.1초마다 세상에 시간이 흐른다"

게임은 **100ms마다 한 번** 도는 함수 하나로 움직입니다. 이 함수가 시간을 재고, 때가 되면 공격하고, 화면을 갱신합니다.

```js
function tick() {
  var dt = TICK;                                   // 100ms

  for (var k in RT.cds) {                          // ① 스킬 쿨타임 줄이기
    if (RT.cds[k] > 0) RT.cds[k] = Math.max(0, RT.cds[k] - dt);
  }

  if (!RT.dead) {
    var st = stats();
    RT.acc.mp += dt;                               // ② MP 자연 회복 (1.2초에 1)
    if (RT.acc.mp >= MP_REGEN) {
      RT.acc.mp -= MP_REGEN;
      if (S.mp < st.maxMp) S.mp += 1;
    }

    if (RT.monster) {
      st.party.forEach(function (c) {               // ③ 동료 공격 (2.4초마다)
        var t = (RT.compAcc[c.uid] || 0) + dt;
        if (t >= COMP_INTERVAL) { t = 0; companionAttack(c); }
        RT.compAcc[c.uid] = t;
      });

      if (RT.monster && S.auto) {                   // ④ 자동 사냥 (1.3초마다)
        RT.acc.player += dt;
        if (RT.acc.player >= AUTO_INTERVAL) basicAttack();
      }

      if (RT.monster) {                             // ⑤ 몬스터 반격
        RT.acc.mon += dt;
        if (RT.acc.mon >= RT.monster.def.interval) monsterAttack();
      }
    } else {
      RT.acc.respawn -= dt;                         // ⑥ 죽은 몬스터 자리에 새 몬스터
      if (RT.acc.respawn <= 0) spawn();
    }

    RT.acc.save += dt;                              // ⑦ 5초마다 자동 저장
    if (RT.acc.save >= AUTOSAVE_INTERVAL) {
      RT.acc.save = 0;
      save();
    }
  }

  if (RT.monster) renderBars();
  renderVitals();
  updateSkills();
  updateCaptureBtn();
}
```

여기서 꼭 봐야 할 두 가지:

- **`if (RT.monster)`를 두 번 확인합니다.** ④에서 공격해 몬스터가 죽으면 `RT.monster`가 `null`이 됩니다. 그대로 ⑤로 넘어가면 "없는 몬스터의 공격 주기"를 읽다가 게임이 멈춥니다. (실제로 이 장을 만들다 이 버그로 화면이 얼어붙어, 검사 두 줄을 넣어 고쳤습니다.)
- **`setInterval`을 쓰는 이유** — 프레임(60fps) 단위로 그릴 필요가 없는 방치형 게임이라, 0.1초 단위면 충분하고 휴대폰 배터리도 아낍니다.

### (3) 데미지와 치명타 — `basicAttack`

```js
function basicAttack() {
  if (RT.dead) return;
  var m = RT.monster;
  if (!m) return;
  var now = Date.now();
  if (now - (RT.lastTap || 0) < 280) return;        // 연타 제한 (마구 두드리기 방지)
  RT.lastTap = now;
  var st = stats();
  RT.acc.player = 0;
  lunge('hero');
  var crit = Math.random() < (0.12 + st.fx.crit);   // 기본 12% + 룬워드 보너스
  var raw = st.atk * (0.9 + Math.random() * 0.22) * (crit ? 1.85 : 1);
  var dmg = Math.max(1, Math.round(raw - m.def.def * 0.5));
  damageMonster(dmg, crit ? 'crit' : 'normal', crit ? '치명타! ' + dmg : String(dmg));
  pushLog(m.def.name + '에게 ' + dmg + ' 데미지!' + (crit ? ' (치명타)' : ''));
}
```

- `0.9 ~ 1.12` 사이의 **흔들림**을 곱해 같은 공격도 숫자가 조금씩 다르게 나옵니다. 그래야 "때리는 맛"이 납니다.
- 치명타는 1.85배, 확률은 12%에서 시작합니다.
- `Math.max(1, ...)` — 방어력이 아무리 높아도 **최소 1**은 들어갑니다. 0 데미지가 반복되면 게임이 멈춘 것처럼 보이기 때문입니다.

### (4) HP 30% 이하에서만 열리는 포획 버튼

버튼의 상태는 **매 틱** 다시 계산합니다. 전투가 진행되면서 HP가 줄면 저절로 켜지고, 몬스터가 바뀌면 저절로 꺼집니다.

```js
function updateCaptureBtn() {
  var btn = $('captureBtn');
  var hint = $('captureHint');
  var m = RT.monster;
  var ready = !!(m && !RT.dead && m.hp / m.maxHp <= CAPTURE_LINE);   // CAPTURE_LINE = 0.3
  btn.disabled = !ready;
  btn.classList.toggle('ready', ready);
  hint.textContent = ready ? '지금 포획 가능!' : '30% 이하 가능';
  hint.classList.toggle('on', ready);
}
```

```css
.btn.capture.ready {
  color: #1a1408;
  background: linear-gradient(180deg, #ffe9a8, #d4a84b 60%, #b98a2c);
  animation: readyGlow 1.6s ease-in-out infinite;   /* 금빛으로 숨쉬듯 빛난다 */
}
```

실제 포획 확률은 **몬스터마다 다른 기본 확률 + HP가 낮을수록 보너스**입니다.

```js
function tryCapture() {
  var m = RT.monster;
  if (!m || RT.dead) return;
  var ratio = m.hp / m.maxHp;
  if (ratio > CAPTURE_LINE) {                       // 30% 초과면 아예 막는다
    toast('HP 30% 이하일 때만 포획할 수 있다');
    return;
  }
  var chance = clamp(m.def.capture + (CAPTURE_LINE - ratio) * 0.9, 0.1, 0.95);
  // … 아래에서 확률을 뽑아 성공하면 동료 추가, 실패하면 몬스터가 즉시 반격
}
```

슬라임은 기본 50%, 머드 골렘은 22%입니다. 같은 HP라도 **흔한 몬스터가 잡기 쉽고, 강한 몬스터일수록 어렵습니다.**

포획에 성공하면 같은 몬스터를 또 잡았을 때 **동료가 강화**됩니다(공격력 +25%, Lv +1). 중복이 버려지지 않게 한 장치입니다.

### (5) 스킬 쿨타임과 MP

```js
S.mp -= sk.mp;                 // MP 먼저 빼고
RT.cds[id] = sk.cd;            // 쿨타임 시작 (밀리초)
flashSkill(id);                // 버튼이 한 번 번쩍
```

쿨타임은 게이지로 **아래에서 위로 차오릅니다.** 남은 초는 숫자로 보여 줍니다.

```js
var rem = RT.cds[sk.id] || 0;
var pct = rem > 0 ? (rem / sk.cd) * 100 : 0;
cdEl.style.height = pct + '%';
numEl.textContent = Math.ceil(rem / 1000);
```

HP가 가득 찼을 때 치유 스킬을 누르면 **MP를 쓰지 않고** 안내만 뜨게 했습니다. 헛돈(헛MP)이 나가면 플레이어가 억울해집니다.

### (6) 5개 탭 = 패널 하나를 갈아 끼우기

탭마다 화면을 새로 만들지 않고, **같은 패널의 내용만** 바꿉니다.

```js
function renderPanel() {
  var info = TAB_INFO[UI.tab];
  $('panelTitle').textContent = info[0];
  $('panelSub').textContent = info[1];
  var body = $('panelBody');
  var scroll = body.scrollTop;           // 스크롤 위치 기억
  body.innerHTML = ({
    hunt: panelHunt, bag: panelBag, allies: panelAllies, gear: panelGear, settings: panelSettings
  }[UI.tab])();
  body.scrollTop = scroll;               // 다시 붙인다
}
```

각 패널 함수는 **HTML 문자열**을 돌려줍니다. 버튼에는 `data-act`(무엇을 할지)와 `data-id`(무엇에 대해)를 붙여 두고, 클릭 한 곳에서 모두 처리합니다.

```html
<button class="mini" data-act="equip" data-id="clay_blade">장착</button>
<button class="mini gold" data-act="sell" data-id="slime_jelly">판매</button>
```

```js
function onPanelClick(e) {
  var btn = e.target.closest('[data-act]');
  if (!btn) return;
  var act = btn.getAttribute('data-act');
  var id = btn.getAttribute('data-id');
  if (act === 'region') { changeRegion(id); return; }
  if (act === 'equip')  { equipItem(id); return; }
  if (act === 'sell')   { sellItem(id); return; }
  /* ... */
}
```

### (7) 저장과 복원 — `localStorage`

게임 상태는 **객체 하나(`S`)**에 다 들어 있습니다. 그래서 저장은 `JSON.stringify` 한 줄입니다.

```js
var SAVE_KEY = 'dark_story_rpg_save_v1';

function save(manual) {
  S.savedAt = Date.now();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(S));
  } catch (e) {
    toast('저장 실패 — 브라우저 저장 공간을 쓸 수 없습니다');
    return;
  }
  if (manual) toast('저장 완료 · Lv.' + S.level + ' / ' + S.gold + ' G');
}
```

불러올 때는 **저장값을 그대로 믿지 않습니다.** 예전 버전의 저장이나 손상된 값이 들어와도 게임이 멈추지 않도록 한 번 걸러 냅니다.

```js
d.bag = Array.isArray(d.bag)
  ? d.bag.filter(function (s) { return s && ITEMS[s.id] && s.qty > 0; })
  : [];
d.companions = Array.isArray(d.companions)
  ? d.companions.filter(function (c) { return c && c.uid && MONSTERS[c.monsterId]; })
  : [];
d.party = Array.isArray(d.party)
  ? d.party.filter(function (uid) {
      return d.companions.some(function (c) { return c.uid === uid; });
    }).slice(0, 2)
  : [];
```

_(보기 쉽게 줄을 나눠 적었습니다. 판정 내용은 `game.js`의 `load()`와 같습니다.)_

저장 항목은 다음과 같습니다.

| 항목 | 예 | 왜 필요한가 |
|---|---|---|
| `level` `exp` | `5`, `78` | 성장 상태 |
| `hp` `mp` | `188`, `46` | 껐다 켜도 이어서 싸우도록 |
| `gold` | `246` | 아이템 판매 대금 |
| `region` | `clay-forest` | 어디서 사냥 중이었는지 |
| `auto` | `true` | 자동 사냥 설정 |
| `bag` | `[{id:'clay_core', qty:1}]` | 가방·무게 계산 |
| `equipped` | `{weapon:'clay_blade', armor:null}` | 장비와 룬워드 효과 |
| `companions` `party` | `[{uid,monsterId,atk,lv}]`, `['c1','c2']` | 수집·편성 |
| `log` | 최근 3줄 | 껐다 켜도 전투 맥락 유지 |
| `stats` | `{kills, captures, deaths}` | 설정 탭의 기록 |

---

## 1.6 밸런스 수치와 근거

숫자는 "느낌"이 아니라 **초반 30초의 경험**을 기준으로 잡았습니다.

| 항목 | 수치 | 근거 |
|---|---|---|
| 내 기본 공격력 | `8 + 레벨×2` | Lv.1에 10 → 슬라임(45)을 4대에 처치 |
| 최대 HP | `100 + (레벨-1)×22` | Lv.1 슬라임에게 20대 버틴다(죽지 않는다) |
| 필요 EXP | `20 + 레벨×15` | Lv.1→2가 슬라임 2~3마리, 약 15초 |
| 자동 공격 간격 | 1.3초 | 화면을 3초 이상 봐도 2대는 들어가야 "돌아간다"고 느낀다 |
| 동료 공격 간격 | 2.4초 | 내 공격과 겹치지 않게 반 박자 느리게 |
| MP 자연 회복 | 1.2초에 1 | 강타(8)를 10초에 한 번 남짓 — 아껴 쓰게 만든다 |
| 포획 문턱 | HP 30% | "죽이기 전에 잡는다"는 선택이 생기는 지점 |
| 최대 무게 | 100 | 재료를 팔지 않으면 금방 찬다 → 가방 탭을 보게 만든다 |

**몬스터 표 (1장 기준)**

| 몬스터 | 등장 | HP | 공격력 | EXP | 골드 | 포획률 | 드롭 |
|---|---|---|---|---|---|---|---|
| 슬라임 | 클레이 숲 | 45 | 5 | 15 | 10 | 50% | 슬라임 점액 |
| 독버섯 | 클레이 숲 | 62 | 7 | 22 | 14 | 45% | 독버섯 포자 |
| 숲 늑대 | 클레이 숲 | 88 | 11 | 34 | 20 | 34% | 늑대 송곳니 |
| 머드 골렘 ★ | 클레이 숲 | 145 | 15 | 55 | 35 | 22% | 점토 심장, 클레이메어(12%) |
| 산호 게 | 운디네 해안 | 100 | 13 | 40 | 26 | 35% | 산호 파편, 산호 갑주(10%) |
| 운디네 정령 | 운디네 해안 | 125 | 18 | 60 | 38 | 30% | 운디네의 눈물, 조류검(10%) |
| 심연 해마 ★ | 운디네 해안 | 175 | 24 | 90 | 55 | 24% | 심연 비늘, 심연 비늘갑(8%) |

★ = 강적. 나타나면 로그에 "모습을 드러냈다. 강적이다!"가 뜹니다. 2층은 권장 Lv.5 — Lv.1에 내려가면 산호 게에게 16초 만에 쓰러집니다.

---

## 1.7 직접 해 보기

1. **슬라임을 약하게** — `data.js`에서 `slime`의 `hp: 45`를 `30`으로 바꾸고 새로고침. 두 대에 죽는 것을 확인해 보세요.
2. **성장을 느리게** — `game.js`의 `expNeed`에서 `20 + lv * 15`를 `25 + lv * 20`으로. 레벨업이 얼마나 늦어지는지 체감해 보세요.
3. **새 몬스터 추가** — `MONSTERS`에 `shadow_bat`을 만들고 `sprite: 'wolf'`(그림 재사용)로 등록한 뒤, `REGIONS`의 `clay-forest.spawn`에 `{ id: 'shadow_bat', weight: 15 }`를 넣어 보세요. 그림을 새로 그리지 않아도 몬스터가 늘어납니다.
4. **포획을 쉽게** — `game.js`의 `CAPTURE_LINE = 0.3`을 `0.4`로. 버튼이 더 일찍 켜집니다.
5. **손맛 빠르게** — `AUTO_INTERVAL`을 `1300`에서 `900`으로. 전투가 얼마나 빨라지는지, MP가 모자라지는지 관찰해 보세요.

---

## 1.8 테스트 체크리스트 (휴대폰에서 직접)

- [ ] 화면이 위아래로 **스크롤되지 않고** 한 화면에 다 들어오는가?
- [ ] 자동 사냥을 켜 두면 데미지 팝업과 로그 3줄이 계속 흐르는가?
- [ ] 전투 창을 탭하면 **수동 공격**이 들어가는가?
- [ ] 몬스터 HP가 30% 이하가 되면 **[포획 시도]** 가 금빛으로 켜지고, 그 전에는 눌리지 않는가?
- [ ] 포획에 성공하면 **[동료]** 탭에 새 마수가 보이고, 파티에 넣으면 공격력 보너스가 오르는가?
- [ ] 스킬을 누르면 MP가 줄고, 버튼에 쿨타임 숫자와 어두운 게이지가 표시되는가?
- [ ] 5개 탭이 즉시 전환되고, 각 탭의 내용이 맞는가?
- [ ] 아이템을 팔면 골드가 오르고, 무게가 100에 가까우면 "무게 초과" 안내가 뜨는가?
- [ ] 새로고침해도 레벨·골드·가방·동료·층수가 그대로인가? (`localStorage` 자동 저장)

**개발 중 자동 검증 결과 (390×844 모바일 뷰포트)**

| 검증 항목 | 결과 |
|---|---|
| 콘솔 에러 | 0건 |
| 자동 전투 → 팝업 → 로그 3줄 | 통과 |
| HP 30% 이하 포획 버튼 활성화 → 포획 성공 → 동료 탭 반영 | 통과 |
| 스킬 발동 시 MP 감소·쿨타임 표시 | 통과 |
| 5개 탭 전환 | 통과 |
| 장비 장착 → 룬워드 표시 → 판매 | 통과 |
| 무게 99/100에서 드롭 → "무게 초과"로 버리기 | 통과 |
| HP 0 → 2.6초 뒤 부활·골드 5% 손실 | 통과 |
| 새로고침 후 진행 유지 | 통과 |
| 320×568·360×640·430×932 화면 | 스크롤 없음, 넘침 없음 |

---

## 1.9 자주 막히는 부분

| 증상 | 원인 | 해결 |
|---|---|---|
| 화면이 위아래로 스크롤된다 | `#app`에 `height`가 없거나, `#battle`에 `min-height: 0`이 빠짐 | `#app{height:100dvh}` + `#battle{min-height:0}` 확인 |
| 도트가 뿌옇게 보인다 | SVG에 `shape-rendering`이 없음 | `shape-rendering="crispEdges"` 추가 |
| 새로고침하면 처음부터 시작한다 | 브라우저가 `file://`에서 저장을 막았거나 시크릿 모드 | 로컬 서버(`http.server`)로 열기, 시크릿 모드 끄기 |
| 저장했는데 예전 데이터가 돌아온다 | 페이지를 떠날 때 `beforeunload`가 저장하면서 덮어씀 | 개발 중 데이터를 바꿀 때는 콘솔에서 `localStorage.clear()` 후 새로고침 |
| 전투가 갑자기 멈춘다 | 몬스터가 죽은 직후 `RT.monster`가 `null`인데 접근 | `if (RT.monster)` 검사를 공격 단계마다 넣기 |
| 소리가 안 난다 | 1장에는 **일부러 소리를 넣지 않았다** | 2장에서 효과음·BGM 추가 예정 |

---

## 1.10 회고

- **배운 것**
  - 게임은 "그림"보다 **시간표**다. 0.1초마다 무엇이 일어나는지 정리하면 나머지는 따라온다.
  - 상태를 객체 하나로 모아 두면 저장·복원이 거의 공짜가 된다.
  - 버튼의 켜짐/꺼짐을 **매 틱 계산**하면, 조건이 바뀔 때 따로 알려 줄 필요가 없다.
- **아쉬운 점**
  - 소리가 없다. (타격음·레벨업음이 있으면 손맛이 크게 달라진다)
  - 몬스터가 7종, 지역이 2곳뿐이라 30분이면 지루해질 수 있다.
  - 장비 비교(지금 장비 vs 가방 장비)가 한눈에 안 보인다.
- **다음 장 예고 (Ch.02)**
  - 효과음·BGM과 화면 흔들림으로 **타격감** 올리기
  - 장비 비교·자동 장착, 룬워드 조합 규칙
  - 3층 이후 던전과 보스, 층별 보상
