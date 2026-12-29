/* ============================================================
   다크 스토리 RPG — 브레이크 게이지 (Ch.08-A)
   ------------------------------------------------------------
   · 순수 계산 모듈 — DOM · 게임 상태(S) · data.js 를 전혀 모른다.
     (game.js 보다 먼저 로드되고, 테스트용 DS.BreakGauge 로도 노출된다)
   · 0 ~ maxBreak 누적. 스킬(강타·화염 베기)과 약점 적중은 추가 브레이크 수치.
   · maxBreak 도달(100%) → BREAK 상태 4초:
       · 받는 피해 +30% (damageMultiplier)
       · 적 반격 주기 지연 — 브레이크 동안 반격 타이머가 멈춘다 (delaysCounterattack)
     타이머 종료 후 게이지 초기화·해제.
   · 보스/네임드(★: 머드 골렘 · 심연 해마)는 일반 몹보다 maxBreak 가 높다.
   · 브레이크 중 포획 확률 보정은 없다 (CAPTURE_BONUS = 0 · 기존 확률 유지).
   ============================================================ */
(function (global) {
  'use strict';

  var MAX_BREAK_NORMAL = 100;
  var MAX_BREAK_ELITE = 160;
  /* ★ 네임드 — 표에 있으면 elite 기본값보다 우선한다 */
  var MAX_BREAK_BY_MONSTER = { mudgolem: 160, seahorse: 160 };

  /* 타격 종류별 기본 브레이크 누적 */
  var GAINS = {
    basic: 20,       // 기사 기본 타격
    companion: 14,   // 동료 공격
    strike: 60,      // 강타 — 추가 브레이크
    flame: 50        // 화염 베기 — 추가 브레이크
  };
  var WEAK_GAIN_BONUS = 1.5;   // 약점 적중 시 누적 ×1.5 (반올림)

  var BREAK_MS = 4000;           // 브레이크 지속 4초
  var BREAK_DAMAGE_AMP = 1.3;    // 브레이크 중 받는 피해 +30%
  var CAPTURE_BONUS = 0;         // Ch.08-A 1차: 브레이크 중 포획 확률 보정 없음(기존 확률 유지)

  /* 몬스터 정의({id, elite}) → 그 몬스터의 maxBreak */
  function maxBreakFor(monster) {
    if (!monster) return MAX_BREAK_NORMAL;
    if (typeof monster.id === 'string' && MAX_BREAK_BY_MONSTER[monster.id]) return MAX_BREAK_BY_MONSTER[monster.id];
    if (monster.elite) return MAX_BREAK_ELITE;
    return MAX_BREAK_NORMAL;
  }

  /* 타격 종류 + 약점 여부 → 이번 타격의 브레이크 누적량 */
  function gainFor(kind, weak) {
    var base = GAINS[kind] || 0;
    if (!base) return 0;
    return weak ? Math.round(base * WEAK_GAIN_BONUS) : base;
  }

  /* 게이지 누적 — { gauge, broke }. maxBreak 도달 시 broke=true 이고 gauge 는 maxBreak 로 고정.
     이미 가득 찬(브레이크 중) 상태면 broke=false 로 그대로 둔다. */
  function accumulate(gauge, gain, maxBreak) {
    var max = (typeof maxBreak === 'number' && maxBreak > 0) ? maxBreak : MAX_BREAK_NORMAL;
    var cur = Number(gauge);
    if (!isFinite(cur) || cur < 0) cur = 0;
    cur = Math.min(max, cur);
    var add = Number(gain);
    if (!isFinite(add) || add < 0) add = 0;
    if (cur >= max) return { gauge: max, broke: false };
    var next = cur + add;
    if (next >= max) return { gauge: max, broke: true };
    return { gauge: next, broke: false };
  }

  /* 브레이크 중 받는 피해 배율 (남은 ms > 0 → 1.3, 아니면 1.0) */
  function damageMultiplier(breakMs) {
    return (Number(breakMs) > 0) ? BREAK_DAMAGE_AMP : 1.0;
  }

  /* 브레이크 남은 시간(ms) 진행 — dt 만큼 줄이고 0 아래로는 내려가지 않는다 */
  function advance(breakMs, dt) {
    var cur = Number(breakMs);
    if (!isFinite(cur) || cur < 0) cur = 0;
    var step = Number(dt);
    if (!isFinite(step) || step < 0) step = 0;
    return Math.max(0, cur - step);
  }

  /* 브레이크 중 적 반격 주기가 지연되는가 — 남은 시간이 있으면 반격 타이머를 멈춘다 */
  function delaysCounterattack(breakMs) {
    return Number(breakMs) > 0;
  }

  /* 게이지 퍼센트(UI 바 너비용) */
  function percent(gauge, maxBreak) {
    var max = (typeof maxBreak === 'number' && maxBreak > 0) ? maxBreak : MAX_BREAK_NORMAL;
    var cur = Number(gauge);
    if (!isFinite(cur) || cur < 0) cur = 0;
    return Math.max(0, Math.min(100, (cur / max) * 100));
  }

  /* 브레이크 중 포획 확률 보정 — 항상 0(보정 없음) */
  function captureBonus() { return CAPTURE_BONUS; }

  global.DSBreakGauge = {
    MAX_BREAK_NORMAL: MAX_BREAK_NORMAL,
    MAX_BREAK_ELITE: MAX_BREAK_ELITE,
    MAX_BREAK_BY_MONSTER: MAX_BREAK_BY_MONSTER,
    GAINS: GAINS,
    WEAK_GAIN_BONUS: WEAK_GAIN_BONUS,
    BREAK_MS: BREAK_MS,
    BREAK_DAMAGE_AMP: BREAK_DAMAGE_AMP,
    CAPTURE_BONUS: CAPTURE_BONUS,
    maxBreakFor: maxBreakFor,
    gainFor: gainFor,
    accumulate: accumulate,
    damageMultiplier: damageMultiplier,
    advance: advance,
    delaysCounterattack: delaysCounterattack,
    percent: percent,
    captureBonus: captureBonus
  };
  if (global.DS) global.DS.BreakGauge = global.DSBreakGauge;
})(typeof window !== 'undefined' ? window : this);
