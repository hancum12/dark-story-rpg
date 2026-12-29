/* ============================================================
   다크 스토리 RPG — 몬스터 약점 · 속성 상성 (Ch.08-A)
   ------------------------------------------------------------
   · 순수 계산 모듈 — DOM · 게임 상태(S) · data.js 를 전혀 모른다.
     (game.js 보다 먼저 로드되고, 테스트용 DS.Weakness 로도 노출된다)
   · 속성 4종: physical(물리) · fire(화염) · water(수) · earth(대지)
   · 배율: 약점 적중 1.35x / 일반 1.0x / 비약점 0.85x
   · 상성 사이클(3속성): 화염 → 대지 → 수 → 화염
       · 화염은 대지에 강하고(1.35x) 수에 약하다(0.85x)
       · 대지는 수에 강하고(1.35x) 화염에 약하다(0.85x)
       · 수는 화염에 강하고(1.35x) 대지에 약하다(0.85x)
     physical(물리)은 몬스터 표에 명시된 경우에만 상성을 탄다
     (숲 늑대: 물리 0.85x — 야수의 가죽이 둔기를 흘려낸다).
   ============================================================ */
(function (global) {
  'use strict';

  var WEAK_MULT = 1.35;
  var NEUTRAL_MULT = 1.0;
  var RESIST_MULT = 0.85;

  /* 속성 4종 — label 은 문서·툴팁용 정식 이름, short 는 이름표 배지용 한 글자 */
  var ATTRIBUTES = {
    physical: { id: 'physical', label: '물리', short: '물리' },
    fire:     { id: 'fire',     label: '화염', short: '불' },
    water:    { id: 'water',    label: '수',   short: '물' },
    earth:    { id: 'earth',    label: '대지', short: '흙' }
  };

  /* 공격 속성 — 기사 기본 타격 · 스킬(강타/화염 베기) */
  var BASIC_ATTRIBUTE = 'physical';
  var SKILL_ATTRIBUTES = {
    strike: 'physical',   // 강타 — 둔기 계열 물리
    flame: 'fire'         // 화염 베기 — 화염
  };

  /* 몬스터 상성 표
     element : 몬스터의 속성 — 동료가 되어 공격할 때의 속성
     weakTo  : 약점 속성 → 1.35x
     resist  : 비약점(저항) 속성 → 0.85x (없으면 null) */
  var MONSTER_AFFINITY = {
    slime:    { element: 'water',    weakTo: 'earth', resist: 'fire' },
    mushroom: { element: 'earth',    weakTo: 'fire',  resist: 'water' },
    wolf:     { element: 'physical', weakTo: 'fire',  resist: 'physical' },
    mudgolem: { element: 'earth',    weakTo: 'fire',  resist: null },      // ★ 네임드
    crab:     { element: 'water',    weakTo: 'earth', resist: 'fire' },
    undine:   { element: 'water',    weakTo: 'earth', resist: 'fire' },
    seahorse: { element: 'water',    weakTo: 'earth', resist: 'fire' }     // ★ 네임드
  };

  function attributeOf(attr) {
    return ATTRIBUTES[attr] || null;
  }

  /* 타격 종류 → 속성 ('basic' = 기사 기본 타격, 'strike'/'flame' = 스킬)
     동료 공격은 몬스터별 속성이라 companionAttribute(monsterId) 를 쓴다 */
  function attributeForHit(kind) {
    if (kind === 'basic') return BASIC_ATTRIBUTE;
    if (kind === 'strike' || kind === 'flame') return SKILL_ATTRIBUTES[kind];
    return null;
  }

  function affinityOf(monsterId) {
    return MONSTER_AFFINITY[monsterId] || null;
  }

  /* 동료 공격 속성 = 그 몬스터의 속성 (슬라임=수 · 독버섯=대지 · 숲 늑대=물리 …) */
  function companionAttribute(monsterId) {
    var a = affinityOf(monsterId);
    return a ? a.element : 'physical';
  }

  /* 속성 × 몬스터 → 피해 배율 (1.35 / 1.0 / 0.85) — 순수 함수 */
  function multiplier(attribute, monsterId) {
    var a = affinityOf(monsterId);
    if (!a || !ATTRIBUTES[attribute]) return NEUTRAL_MULT;
    if (a.weakTo && a.weakTo === attribute) return WEAK_MULT;
    if (a.resist && a.resist === attribute) return RESIST_MULT;
    return NEUTRAL_MULT;
  }

  /* 배율 판정: 'weak' | 'resist' | 'neutral' */
  function verdict(attribute, monsterId) {
    var m = multiplier(attribute, monsterId);
    if (m > NEUTRAL_MULT) return 'weak';
    if (m < NEUTRAL_MULT) return 'resist';
    return 'neutral';
  }

  function isWeak(attribute, monsterId) {
    return verdict(attribute, monsterId) === 'weak';
  }

  /* 이름표 옆에 노출할 약점 배지 1개 — label 은 '약점 흙'처럼 짧게, fullLabel 은 툴팁·문서용 */
  function badgeOf(monsterId) {
    var a = affinityOf(monsterId);
    if (!a || !a.weakTo || !ATTRIBUTES[a.weakTo]) return null;
    var w = ATTRIBUTES[a.weakTo];
    return {
      attr: w.id,
      label: '약점 ' + w.short,
      fullLabel: '약점: ' + w.label + ' (피해 ×' + WEAK_MULT + ')',
      element: a.element,
      weakTo: a.weakTo,
      resist: a.resist || null
    };
  }

  global.DSWeakness = {
    ATTRIBUTES: ATTRIBUTES,
    BASIC_ATTRIBUTE: BASIC_ATTRIBUTE,
    SKILL_ATTRIBUTES: SKILL_ATTRIBUTES,
    MONSTER_AFFINITY: MONSTER_AFFINITY,
    WEAK_MULT: WEAK_MULT,
    NEUTRAL_MULT: NEUTRAL_MULT,
    RESIST_MULT: RESIST_MULT,
    attributeOf: attributeOf,
    attributeForHit: attributeForHit,
    affinityOf: affinityOf,
    companionAttribute: companionAttribute,
    multiplier: multiplier,
    verdict: verdict,
    isWeak: isWeak,
    badgeOf: badgeOf
  };
  if (global.DS) global.DS.Weakness = global.DSWeakness;
})(typeof window !== 'undefined' ? window : this);
