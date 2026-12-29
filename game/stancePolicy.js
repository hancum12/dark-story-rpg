/* ============================================================
   다크 스토리 RPG — 자동 사냥 전술 스탠스 (Ch.08-A)
   ------------------------------------------------------------
   · 순수 정책 모듈 — DOM · 게임 상태(S) · data.js 를 전혀 모른다.
     (game.js 보다 먼저 로드되고, 테스트용 DS.StancePolicy 로도 노출된다)
   · 스탠스 3종
       balanced(균형)     : 기존 Ch.04-B 우선순위 — HP 45% 이하 치유 → 화염 베기 → 강타
                            HP 35% 이하 + 그물 보유 시 자동 포획
       conserve(보존)     : MP 절약 — HP 55% 이하부터 치유의 숨결 선제, 일반 몹에서는
                            화염 베기를 아끼고 강타 위주(★ 네임드에게만 화염 허용),
                            HP 35% 이하라도 자동 포획은 항상 보류(수동 클릭 대기 · 골드/그물 소모 0)
       aggressive(공세)   : 딜·브레이크 극대화 — 치유 임계치 HP 30%,
                            약점 화염이면 화염 베기 · 아니면 브레이크 수치가 큰 강타를 먼저 소모,
                            HP 35% 이하 + 그물 보유 시 자동 포획 유지
   ============================================================ */
(function (global) {
  'use strict';

  var STANCES = ['balanced', 'conserve', 'aggressive'];

  var RULES = {
    balanced: {
      id: 'balanced', label: '균형',
      healLine: 0.45,
      useFlameOnNormal: true,
      autoCapture: true,
      summary: 'HP 45% 이하 치유 · 화염→강타 · 35% 그물 자동 포획',
      note: 'HP 45% 이하 <b>치유의 숨결</b> → <b>화염 베기</b> → <b>강타</b> 순서로 발동<br>HP 35% 이하에서 <b>포획 그물</b>이 있으면 자동 포획 · 그물이 없으면 골드를 쓰지 않고 수동 클릭 대기'
    },
    conserve: {
      id: 'conserve', label: '보존',
      healLine: 0.55,
      useFlameOnNormal: false,
      autoCapture: false,
      summary: 'HP 55% 이하 선제 치유 · 강타 위주 · 자동 포획 보류',
      note: 'HP 55% 이하 <b>치유의 숨결</b> 선제 → <b>강타</b> 위주(일반 몹에서는 <b>화염 베기</b> 아낌)<br>HP 35% 이하라도 자동 포획 보류 — <b>포획 그물</b>·골드를 쓰지 않고 수동 클릭 대기'
    },
    aggressive: {
      id: 'aggressive', label: '공세',
      healLine: 0.30,
      useFlameOnNormal: true,
      autoCapture: true,
      summary: 'HP 30% 이하 치유 · 화염·강타 총력 · 35% 그물 자동 포획',
      note: 'HP 30% 이하 <b>치유의 숨결</b> → <b>화염 베기</b>·<b>강타</b>를 브레이크 누적·폭딜 우선으로 소모<br>HP 35% 이하에서 <b>포획 그물</b>이 있으면 자동 포획'
    }
  };

  function isValidStance(value) {
    return STANCES.indexOf(value) >= 0;
  }

  /* 알 수 없는 값(구버전·오타·null)은 기본 'balanced' 로 */
  function normalizeStance(value) {
    return isValidStance(value) ? value : 'balanced';
  }

  function ruleOf(stance) {
    return RULES[normalizeStance(stance)];
  }

  function labelOf(stance) { return ruleOf(stance).label; }
  function summaryOf(stance) { return ruleOf(stance).summary; }
  function noteOf(stance) { return ruleOf(stance).note; }
  function healLineFor(stance) { return ruleOf(stance).healLine; }

  /* 자동 공격 1회의 행동 결정 — 순수 함수
     ctx: { stance, hpRatio, elite(★ 네임드 여부), weakFlame(몬스터가 화염에 약점인가),
            ready: { heal, flame, strike } }  ← ready 는 쿨타임·MP·대상 조건을 이미 반영한 bool
     반환: { action: 'heal' | 'flame' | 'strike' | 'basic', stance, healLine, autoCapture } */
  function decideAutoAction(ctx) {
    ctx = ctx || {};
    var stance = normalizeStance(ctx.stance);
    var r = RULES[stance];
    var ready = ctx.ready || {};
    var hp = (typeof ctx.hpRatio === 'number' && isFinite(ctx.hpRatio)) ? ctx.hpRatio : 1;
    var elite = !!ctx.elite;
    var weakFlame = !!ctx.weakFlame;
    var action = 'basic';

    if (ready.heal && hp <= r.healLine) {
      action = 'heal';
    } else if (stance === 'conserve') {
      /* 보존: 일반 몹에서는 화염 베기를 아끼고 강타 위주 — ★ 네임드에게만 화염 허용 */
      if (elite && ready.flame) action = 'flame';
      else if (ready.strike) action = 'strike';
      else action = 'basic';
    } else if (stance === 'aggressive') {
      /* 공세: 브레이크 누적·폭딜 우선 — 약점 화염이면 화염 베기, 아니면 브레이크 수치가 큰 강타 먼저 */
      if (weakFlame) action = ready.flame ? 'flame' : (ready.strike ? 'strike' : 'basic');
      else action = ready.strike ? 'strike' : (ready.flame ? 'flame' : 'basic');
    } else {
      /* 균형: 기존 Ch.04-B 우선순위 그대로 — 화염 베기 → 강타 → 기본 공격 */
      if (ready.flame) action = 'flame';
      else if (ready.strike) action = 'strike';
      else action = 'basic';
    }

    return { action: action, stance: stance, healLine: r.healLine, autoCapture: r.autoCapture };
  }

  /* 자동 포획 발동 여부 — 순수 함수
     ctx: { auto, dead, monsterAlive, hpRatio, captureLine, captureCd, netQty }
     · 보존(conserve)은 그물·골드·HP 와 무관하게 항상 false (수동 클릭 대기) */
  function shouldAutoCapture(stance, ctx) {
    var r = RULES[normalizeStance(stance)];
    if (!r.autoCapture) return false;
    if (!ctx) return false;
    if (!ctx.auto || ctx.dead || !ctx.monsterAlive) return false;
    var line = (typeof ctx.captureLine === 'number') ? ctx.captureLine : 0.35;
    var ratio = Number(ctx.hpRatio);
    if (!isFinite(ratio) || ratio > line) return false;
    var cd = Number(ctx.captureCd);
    if (isFinite(cd) && cd > 0) return false;
    var net = Number(ctx.netQty);
    if (!isFinite(net) || net <= 0) return false;
    return true;
  }

  global.DSStancePolicy = {
    STANCES: STANCES.slice(),
    RULES: RULES,
    isValidStance: isValidStance,
    normalizeStance: normalizeStance,
    ruleOf: ruleOf,
    labelOf: labelOf,
    summaryOf: summaryOf,
    noteOf: noteOf,
    healLineFor: healLineFor,
    decideAutoAction: decideAutoAction,
    shouldAutoCapture: shouldAutoCapture
  };
  if (global.DS) global.DS.StancePolicy = global.DSStancePolicy;
})(typeof window !== 'undefined' ? window : this);
