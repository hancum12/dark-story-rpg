/* ============================================================
   다크 스토리 RPG — 게임 규칙 (Ch.01)
   ------------------------------------------------------------
   · 전투 루프 / 포획 / 가방 / 동료 / 장비 / localStorage 저장
   · 데이터(수치·그림)는 data.js 에 있습니다.
   ============================================================ */
(function () {
  'use strict';

  var DS = window.DS;
  var SKILLS = DS.SKILLS;
  var ITEMS = DS.ITEMS;
  var MONSTERS = DS.MONSTERS;
  var REGIONS = DS.REGIONS;
  var RUNEWORDS = DS.RUNEWORDS;
  var SAVE_KEY = DS.SAVE_KEY;
  var MAX_WEIGHT = DS.MAX_WEIGHT;

  /* Ch.07-B: 효과음 엔진(game/sound.js · Web Audio 순수 합성) — 로드되지 않았으면 no-op 으로 조용히 지나간다.
     sfx() 는 어떤 상황에서도 throw 하지 않아 전투 틱·자동 사냥을 절대 막지 않는다. */
  var sound = (window.DSSound && typeof window.DSSound.create === 'function')
    ? window.DSSound.create({ muted: false })
    : null;
  function sfx(name, opts) {
    if (!sound) return false;
    try { return sound.play(name, opts); } catch (e) { return false; }
  }

  /* Ch.08-A: 순수 계산 모듈(weakness.js · breakGauge.js · stancePolicy.js) — 로드되지 않아도 기본값으로 동작한다 */
  var Weakness = window.DSWeakness || null;
  var BreakGauge = window.DSBreakGauge || {
    MAX_BREAK_NORMAL: 100, MAX_BREAK_ELITE: 160, BREAK_MS: 4000, BREAK_DAMAGE_AMP: 1.3,
    maxBreakFor: function () { return 100; },
    gainFor: function () { return 0; },
    accumulate: function (g) { return { gauge: g, broke: false }; },
    damageMultiplier: function () { return 1; },
    advance: function (b, dt) { return Math.max(0, (b || 0) - (dt || 0)); },
    percent: function () { return 0; }
  };
  var StancePolicy = window.DSStancePolicy || null;
  function stanceOf() {
    return StancePolicy ? StancePolicy.normalizeStance(S.tacticalStance) : 'balanced';
  }

  var TICK = 100;                 // 게임 루프 간격(ms)
  var AUTO_INTERVAL = 1300;       // 자동 사냥 공격 간격
  var MP_REGEN = 1200;            // MP 1 회복 간격
  var RESPAWN_DELAY = 1400;       // 몬스터 재등장
  var CAPTURE_LINE = 0.35;        // Ch.04-A: 포획 가능 HP 비율 35% (기존 30% → 35% 통일)
  var CAPTURE_RETRY_MS = 3000;    // Ch.04-A: 포획 실패 후 재시도 쿨타임 3초
  var CAPTURE_REFUND_RATE = 0.5;  // Ch.04-A: 포획 실패 시 비용 50% 환급
  var AUTO_HEAL_LINE = 0.45;      // Ch.04-B: 자동 사냥 스킬 우선순위 — 기사 HP 45% 이하이면 치유의 숨결 최우선
  var CAPTURE_GOLD = { normal: 60, elite: 150 };    // 일반 60 G / ★보스 150 G
  var CAPTURE_SHARDS = { normal: 2, elite: 4 };     // 중복 조각 일반 +2 / ★보스 +4
  var CAPTURE_ITEM_ID = 'capture_net';              // 가방의 포획 아이템(골드보다 우선 소모)
  var AUTOSAVE_INTERVAL = 5000;
  var CRIT_CHANCE = 0.15;         // Ch.02: 기본 치명타 확률 15% (기본 공격·스킬 공통)
  var CRIT_MULT = 1.6;            // Ch.02: 치명타 배율 1.6배 (기본 공격·스킬 공통)
  var BATTLE_SHAKE_MS = 120;      // Ch.02: 전투 창 전용 셰이크 지속(80~140ms)

  /* Ch.08-UI: Dock 아이콘 — 외부 이미지 0개, 인라인 미니 SVG(24×24 viewBox · currentColor).
     자동 사냥·포획·전술 스탠스·스킬 3칸의 엠블럼으로 쓴다. <text> 요소가 없어 버튼 textContent 에는 섞이지 않는다. */
  var DOCK_ICONS = {
    strike: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5l2.6 2.6v8.4l-2.6 2.6-2.6-2.6V5.1z" fill="currentColor"/><path d="M6.5 15.2h11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 15.2v5.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M9.4 21h5.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    flame: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12.6 2.2c.7 3.8 4.8 5.4 4.8 10a5.4 5.4 0 0 1-10.8 0c0-2.1 1-3.4 2.1-4.5.3 1.5 1 2.4 1.8 2.9-.2-3.1.9-6 2.1-8.4z" fill="currentColor"/><path d="M12 14.2c1.3.9 1.9 1.9 1.9 3a1.9 1.9 0 0 1-3.8 0c0-1.1.7-2.1 1.9-3z" fill="rgba(0,0,0,.35)"/></svg>',
    heal: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9.6 3.6h4.8v6h6v4.8h-6v6H9.6v-6h-6V9.6h6z" fill="currentColor"/></svg>',
    auto: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19.4 12a7.4 7.4 0 1 1-2.2-5.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M19.6 4.2v5.2h-5.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 8.2l3.4 6.2h-6.8z" fill="currentColor"/></svg>',
    capture: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.6l8.6 9.4-8.6 9.4-8.6-9.4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M7.2 9.3l9.6 5.4M16.8 9.3l-9.6 5.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    balanced: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.4a8.6 8.6 0 0 1 0 17.2z" fill="currentColor"/></svg>',
    conserve: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.8l7.4 3v6.1c0 4.2-3.1 7.4-7.4 9.2-4.3-1.8-7.4-5-7.4-9.2V5.8z" fill="currentColor"/><path d="M12 7.2v9" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2" stroke-linecap="round"/></svg>',
    aggressive: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M13.4 2.2L4.8 13.4h5.7l-1 8.4 8.7-11.8h-5.8z" fill="currentColor"/></svg>'
  };

  /* Ch.05-B: 모바일 UX — 전투 로그 · 팝업/이펙트 좌표 클램프 · 이펙트 밀도 */
  var LOG_MAX = 30;               // 메모리·저장에 남기는 최근 로그 수 (전체 기록 시트에서 스크롤해 본다)
  var LOG_LINES = 3;              // 전투 창 아래에 늘 보이는 최근 로그 줄 수(고정 높이 유지)
  var POPUP_EDGE = 6;             // 팝업이 전투 창 가장자리에서 최소한 띄울 여백(px)
  var POPUP_RISE = 34;            // 팝업이 떠오르며 올라가는 최대 높이 + 여유(상단 바를 넘지 않게)
  var POPUP_MAX = 14;             // 기본 모드에서 동시에 남기는 최대 팝업 수
  var POPUP_MAX_LITE = 4;         // 간소화 모드에서 동시에 남기는 최대 팝업 수
  var FX_DENSITY_MODES = ['full', 'lite'];   // 이펙트 밀도 옵션(기본 · 간소화)

  /* Ch.06: 세이브 백업·복원 바텀시트 */
  var BACKUP_AT_KEY = 'dark_story_rpg_last_backup_v1';   // 마지막 백업 시각(ms) — 세이브 스키마와 분리해 따로 저장
  var SAVE_SHEET_TABS = ['export', 'import'];           // 바텀시트 탭(내보내기 · 불러오기)

  /* Ch.04-A: 동료 역할별 성장 모델
     · atk(공격형 · 슬라임 계열 등) : 기본 2.6초 축, 레벨업 시 공격력이 뚜렷하게 상승
     · spd(속도형 · 늑대 계열 등)   : 기본 3.3초 축, 레벨업 시 공격 주기 미세 단축(하한선 유지) + 치명 확률 보정 */
  var COMP_ROLES = {
    atk: { id: 'atk', label: '공격형', baseIntervalMs: 2600, atkGain: 1.30, atkFlat: 2, critGain: 0, intervalStep: 0 },
    spd: { id: 'spd', label: '속도형', baseIntervalMs: 3300, atkGain: 1.12, atkFlat: 1, critGain: 0.05, intervalStep: 90 }
  };
  var COMP_INTERVAL_FLOOR = 1800; // 속도형 공격 주기 안전 하한선(ms) — 이보다 빠르지 않다
  var COMP_CRIT_CAP = 0.40;       // 속도형 치명 확률 상한
  var GROWTH_SHARDS_PER_LV = 3;   // needShards = level * 3
  var GROWTH_GOLD_PER_LV = 80;    // needGold = level * 80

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
  var SYNERGY_NONE_BADGE = '시너지 없음 · 2마리 편성 시 활성';   // 0~1마리일 때 헤더 배지 문구

  var $ = function (id) { return document.getElementById(id); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------------- 저장 데이터 ---------------- */
  function defaultState() {
    return {
      v: 1,
      level: 1,
      exp: 0,
      hp: 100,
      mp: 30,
      gold: 0,
      region: 'clay-forest',
      currentFloor: 1,       // Ch.04-B: 현재 층 — 지역(region)의 floor 와 항상 짝이 맞게 정규화
      auto: true,
      fxDensity: 'full',     // Ch.05-B: 이펙트 밀도 — 'full'(기본) | 'lite'(간소화)
      soundMuted: false,     // Ch.07-B: 효과음(SFX) 음소거 — 기본값 false(켜짐)
      tacticalStance: 'balanced',   // Ch.08-A: 자동 사냥 전술 스탠스 — 'balanced'(균형) | 'conserve'(보존) | 'aggressive'(공세)
      bag: [],
      equipped: { weapon: 'rusty_sword', armor: 'leather_vest' },
      companions: [],
      party: [],
      log: [],
      stats: { kills: 0, captures: 0, deaths: 0 },
      savedAt: 0
    };
  }

  var S = defaultState();
  /* Ch.05-B: UI 상태 — 탭 · 기록 시트 · 초기화 모달 · 백업/복원 입력값(패널을 다시 그려도 보존)
     Ch.06: 백업·복원 바텀시트 상태(saveSheet · saveTab)와 실시간 검증 결과(importValid · importInfo) 추가 */
  var UI = {
    tab: 'hunt',
    logOpen: false,
    logForceBottom: false,
    resetModal: false,
    exportText: '',
    exportMsg: '',
    exportErr: false,
    saveSheet: false,
    saveTab: 'export',
    backupAt: 0,
    importText: '',
    importMsg: '',
    importErr: false,
    importValid: false,
    importInfo: null
  };

  /* Ch.06: 바텀시트 히스토리 연동 — 열 때 history 한 칸을 쌓고, 모바일 뒤로가기(popstate)로 시트만 닫는다 */
  var sheetHistoryPushed = false;
  var sheetBackPending = false;

  var RT = {
    monster: null,
    gen: 0,           // Ch.04-B: 전투 대상 세대 — 이전 대상의 지연 타이머를 무효화하는 표식
    acc: { player: 0, mon: 0, mp: 0, respawn: 0, save: 0 },
    cds: {},
    compAcc: {},
    engaged: false,   // Ch.03: 이번 몬스터와 교전 중인가(수동 공격 한 번 이상) — 자동 사냥 중이면 항상 true
    captureCd: 0,     // Ch.04-A: 포획 재시도 쿨타임(ms)
    lastTap: 0,
    dead: false
  };

  /* ---------------- 계산 ---------------- */
  function expNeed(lv) { return 20 + lv * 15; }

  /* ---------------- Ch.04-A: 동료 정규화 · 성장 모델 ---------------- */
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

  function companionRole(c) { return COMP_ROLES[c.role] || COMP_ROLES[defaultRoleOf(c.monsterId)]; }

  /* ---------------- Ch.07-A: 2인 조합 시너지 (순수 함수) ---------------- */
  /* 시너지 배지 한 줄 문구 — active: '균형 시너지 · ATK +8% · 주기 -0.2s · 치명 +6%', none: '시너지 없음 · 2마리 편성 시 활성' */
  function synergyBadgeText(id) {
    var r = SYNERGY_RULES[id] || SYNERGY_RULES.none;
    if (r.id === 'none') return SYNERGY_NONE_BADGE;
    var parts = [r.label];
    if (r.atkPct) parts.push('ATK +' + Math.round(r.atkPct * 100) + '%');
    if (r.intervalCutMs) parts.push('주기 -' + (r.intervalCutMs / 1000).toFixed(1) + 's');
    if (r.critAdd) parts.push('치명 +' + Math.round(r.critAdd * 100) + '%');
    return parts.join(' · ');
  }

  /* 편성 파티(party: uid 배열, 최대 2마리)와 보유 동료 목록(companions)을 받아 현재 시너지 상태를 돌려주는 순수 함수.
     · 0~1마리               → none (기존 단일 보너스/스탯 그대로)
     · atk+atk               → twin_atk (공쌍)
     · spd+spd               → twin_spd (속쌍)
     · atk+spd (순서 무관)    → balance (균형)
     게임 상태(S) · DOM · 난수를 전혀 건드리지 않는다. 전투·타이머·미리보기·배지가 모두 이 결과 하나를 재사용한다. */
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

  /* 동료 1마리의 실제 전투 수치(공격력 · 주기 · 치명 확률)를 시너지까지 반영해 돌려주는 순수 함수.
     syn 을 주지 않으면 효과 없음(none) 기준 — 순수성을 지키기 위해 S 를 읽지 않는다.
     가드레일: 주기 >= 1.8초, 치명 <= 40% (시너지를 더한 뒤에도 항상 다시 조인다) */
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

  /* 현재 세이브의 편성(S.party)으로 시너지 상태를 계산한다 */
  function synergyForState() {
    return getPartySynergy(S.party, S.companions);
  }

  /* 공격 주기(ms) — 역할 기본값에서 레벨만큼 미세 단축 + 시너지 단축, 안전 하한선 유지 */
  function companionIntervalMs(c, syn) {
    return effectiveCompanionStats(c, syn || synergyForState()).intervalMs;
  }

  /* 치명 확률 — 속도형 레벨 보정(+5%/Lv) + 시너지 보정, 상한 40% (공격형도 시너지 보정만 받는다) */
  function companionCritChance(c, syn) {
    return effectiveCompanionStats(c, syn || synergyForState()).critChance;
  }

  /* 성장 비용 — needShards = level * 3, needGold = level * 80 (둘 다 충족 시 승급) */
  function needShards(level) { return level * GROWTH_SHARDS_PER_LV; }
  function needGold(level) { return level * GROWTH_GOLD_PER_LV; }

  function stats() {
    var lv = S.level;
    var weapon = S.equipped.weapon && ITEMS[S.equipped.weapon] ? ITEMS[S.equipped.weapon] : null;
    var armor = S.equipped.armor && ITEMS[S.equipped.armor] ? ITEMS[S.equipped.armor] : null;
    var party = S.party.map(function (uid) {
      return S.companions.filter(function (c) { return c.uid === uid; })[0];
    }).filter(Boolean);
    var partyBonus = party.reduce(function (a, c) { return a + Math.floor(c.atk / 2); }, 0);
    var runes = [];
    if (weapon && weapon.runeword) runes.push(RUNEWORDS[weapon.runeword]);
    if (armor && armor.runeword) runes.push(RUNEWORDS[armor.runeword]);
    var fx = { fire: 0, crit: 0, guard: 0, heal: 0 };
    runes.forEach(function (r) {
      if (!r || !r.fx) return;
      for (var k in r.fx) { if (fx[k] !== undefined) fx[k] += r.fx[k]; }
    });
    return {
      maxHp: 100 + (lv - 1) * 22,
      maxMp: 30 + (lv - 1) * 4,
      baseAtk: 8 + lv * 2,
      atk: 8 + lv * 2 + (weapon ? weapon.atk : 0) + partyBonus,
      baseDef: 2 + lv,
      def: 2 + lv + (armor ? armor.def : 0),
      partyBonus: partyBonus,
      party: party,
      weapon: weapon,
      armor: armor,
      runes: runes,
      fx: fx,
      expNeed: expNeed(lv)
    };
  }

  function weightUsed() {
    return S.bag.reduce(function (a, slot) {
      var it = ITEMS[slot.id];
      return a + (it ? it.weight : 0) * slot.qty;
    }, 0);
  }

  function regionOf(id) {
    return REGIONS.filter(function (r) { return r.id === id; })[0] || REGIONS[0];
  }

  function weightedPick(list) {
    var total = list.reduce(function (a, x) { return a + x.weight; }, 0);
    var roll = Math.random() * total;
    for (var i = 0; i < list.length; i++) {
      roll -= list[i].weight;
      if (roll <= 0) return list[i].id;
    }
    return list[list.length - 1].id;
  }

  /* ---------------- 저장 / 불러오기 ---------------- */
  function save(manual) {
    S.savedAt = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(S));
    } catch (e) {
      toast('저장 실패 — 브라우저 저장 공간을 쓸 수 없습니다');
      return;
    }
    if (manual) {
      toast('저장 완료 · Lv.' + S.level + ' / ' + S.gold + ' G');
      renderPanel();
    }
  }

  /* ---------------- Ch.05-B: 세이브 검증 · 정규화 (load 와 불러오기 공용) ---------------- */
  var SAVE_NUM_KEYS = ['v', 'level', 'exp', 'hp', 'mp', 'gold', 'currentFloor', 'savedAt'];
  var SAVE_ARR_KEYS = ['bag', 'companions', 'party', 'log'];
  var SAVE_OBJ_KEYS = ['equipped', 'stats'];
  var SAVE_KNOWN_KEYS = SAVE_NUM_KEYS.concat(SAVE_ARR_KEYS, SAVE_OBJ_KEYS, ['region', 'auto', 'fxDensity', 'soundMuted', 'tacticalStance']);

  /* 들어온 JSON 이 세이브 모양인지 검증한다. 잘못된 타입이면 이유 문자열을, 괜잖으면 '' 를 돌려준다. */
  function validateSaveData(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return '세이브 JSON이 아닙니다 (객체가 아님)';
    var hasKnown = SAVE_KNOWN_KEYS.some(function (k) { return data[k] !== undefined; });
    if (!hasKnown) return '다크 스토리 RPG 세이브 형식이 아닙니다 (아는 항목이 없음)';
    var i, k;
    for (i = 0; i < SAVE_NUM_KEYS.length; i++) {
      k = SAVE_NUM_KEYS[i];
      if (data[k] !== undefined && (typeof data[k] !== 'number' || !isFinite(data[k]))) return '숫자여야 할 항목(' + k + ')의 타입이 올바르지 않습니다';
    }
    for (i = 0; i < SAVE_ARR_KEYS.length; i++) {
      k = SAVE_ARR_KEYS[i];
      if (data[k] !== undefined && !Array.isArray(data[k])) return '목록이어야 할 항목(' + k + ')의 타입이 올바르지 않습니다';
    }
    for (i = 0; i < SAVE_OBJ_KEYS.length; i++) {
      k = SAVE_OBJ_KEYS[i];
      if (data[k] !== undefined && (typeof data[k] !== 'object' || data[k] === null || Array.isArray(data[k]))) return '객체여야 할 항목(' + k + ')의 타입이 올바르지 않습니다';
    }
    if (data.region !== undefined && typeof data.region !== 'string') return '지역(region) 항목의 타입이 올바르지 않습니다';
    if (data.auto !== undefined && typeof data.auto !== 'boolean') return '자동 사냥(auto) 항목의 타입이 올바르지 않습니다';
    if (data.fxDensity !== undefined && typeof data.fxDensity !== 'string') return '이펙트 밀도(fxDensity) 항목의 타입이 올바르지 않습니다';
    if (data.soundMuted !== undefined && typeof data.soundMuted !== 'boolean') return '효과음 설정(soundMuted) 항목의 타입이 올바르지 않습니다';
    if (data.tacticalStance !== undefined && typeof data.tacticalStance !== 'string') return '전술 스탠스(tacticalStance) 항목의 타입이 올바르지 않습니다';
    return '';
  }

  /* 저장 객체를 항상 현재 스키마로 정규화한다(구버전 키 · 누락 필드 흡수).
     반환: { ok:true, state } 또는 { ok:false, error } — 실패 시 현재 S 는 건드리지 않는다. */
  function normalizeSaveData(data) {
    var err = validateSaveData(data);
    if (err) return { ok: false, error: err };

    var d = defaultState();
    for (var k in d) {
      if (data[k] !== undefined && data[k] !== null) d[k] = data[k];
    }
    /* 저장값 검증 — 깨진 값이 들어와도 게임이 멈추지 않게 */
    d.level = Math.max(1, Math.floor(d.level) || 1);
    d.exp = Math.max(0, Math.floor(d.exp) || 0);
    d.gold = Math.max(0, Math.floor(d.gold) || 0);
    d.bag = Array.isArray(d.bag) ? d.bag.filter(function (s) { return s && ITEMS[s.id] && s.qty > 0; }) : [];
    d.companions = Array.isArray(d.companions) ? d.companions.map(normalizeCompanion).filter(Boolean) : [];
    d.party = Array.isArray(d.party) ? d.party.filter(function (uid, i, arr) {
      return arr.indexOf(uid) === i && d.companions.some(function (c) { return c.uid === uid; });
    }).slice(0, 2) : [];
    d.equipped = (d.equipped && typeof d.equipped === 'object') ? d.equipped : { weapon: null, armor: null };
    ['weapon', 'armor'].forEach(function (slot) {
      var id = d.equipped[slot];
      if (id && (!ITEMS[id] || ITEMS[id].type !== slot)) d.equipped[slot] = null;
    });
    /* Ch.04-B: 층 정보(currentFloor)와 지역 ID(region)를 항상 짝이 맞게 정규화한다.
       · region 이 유효하면 그 지역의 floor 로 currentFloor 를 맞춘다(지역이 우선).
       · region 이 없거나 깨졌으면 currentFloor 로 지역을 찾고, 그것도 없으면 1층(클레이 숲). */
    var floorRaw = Math.floor(Number(d.currentFloor));
    var regionValid = REGIONS.some(function (r) { return r.id === d.region; });
    if (!regionValid) {
      var byFloor = REGIONS.filter(function (r) { return r.floor === floorRaw; })[0];
      d.region = byFloor ? byFloor.id : REGIONS[0].id;
    }
    d.currentFloor = regionOf(d.region).floor;
    d.log = Array.isArray(d.log) ? d.log.filter(function (l) { return l && typeof l.t === 'string'; }).slice(-LOG_MAX) : [];
    var stRaw = (d.stats && typeof d.stats === 'object' && !Array.isArray(d.stats)) ? d.stats : {};
    d.stats = {
      kills: Math.max(0, Math.floor(Number(stRaw.kills)) || 0),
      captures: Math.max(0, Math.floor(Number(stRaw.captures)) || 0),
      deaths: Math.max(0, Math.floor(Number(stRaw.deaths)) || 0)
    };
    /* Ch.04-B: 자동 사냥 옵션 기본값은 ON — 저장에 없거나 깨졌으면 켜진 상태로 복원 */
    d.auto = d.auto !== false;
    /* Ch.05-B: 이펙트 밀도 정규화 — 'lite' 만 간소화, 나머지(없음·오타·구버전)는 기본 'full' */
    d.fxDensity = FX_DENSITY_MODES.indexOf(d.fxDensity) >= 0 ? d.fxDensity : 'full';
    /* Ch.07-B: 효과음 음소거 정규화 — true 만 음소거, 없음·구버전(Ch.01~07A)·null 은 기본값 false(켜짐) */
    d.soundMuted = d.soundMuted === true;
    /* Ch.08-A: 전술 스탠스 정규화 — 'balanced' | 'conserve' | 'aggressive', 없음·구버전(Ch.01~07B)·모르는 값은 기본 'balanced' */
    d.tacticalStance = StancePolicy ? StancePolicy.normalizeStance(d.tacticalStance) : 'balanced';
    return { ok: true, state: d };
  }

  /* 정규화된 상태를 현재 게임에 앉힌다(HP·MP 범위 보정 포함) */
  function applyState(d) {
    S = d;
    var st = stats();
    S.hp = clamp(Math.round(S.hp) || st.maxHp, 0, st.maxHp);
    S.mp = clamp(Math.round(S.mp) || 0, 0, st.maxMp);
    if (S.hp <= 0) S.hp = Math.round(st.maxHp * 0.6);
    applySoundState();   /* Ch.07-B: 불러온 세이브의 soundMuted 를 마스터 Gain 에 즉시 반영 */
    renderStance();      /* Ch.08-A: 불러온 세이브의 tacticalStance 를 세그먼트·요약에 즉시 반영 */
  }

  /* 상태를 통째로 갈아 끼운 뒤(불러오기 · 초기화) 전투 진행 중 임시값을 모두 비운다 */
  function resetRuntimeForNewState() {
    clearBattleTransient();
    RT.monster = null;
    RT.cds = {};
    RT.compAcc = {};
    RT.engaged = false;
    RT.captureCd = 0;
    RT.dead = false;
    RT.lastTap = 0;
    RT.acc = { player: 0, mon: 0, mp: 0, respawn: 0, save: 0 };
    $('heroSprite').classList.remove('dead');
    $('monSprite').classList.remove('dead');
  }

  function load() {
    var raw = null;
    try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { raw = null; }
    if (!raw) return false;
    var data = null;
    try { data = JSON.parse(raw); } catch (e) { return false; }
    var res = normalizeSaveData(data);
    if (!res.ok) return false;
    applyState(res.state);
    return true;
  }

  /* ---------------- 전투 ---------------- */
  function spawn() {
    RT.gen += 1;          // Ch.04-B: 새 전투 대상 — 이전 대상의 지연된 연출 타이머를 무효화
    var region = regionOf(S.region);
    var id = weightedPick(region.spawn);
    var def = MONSTERS[id];
    var hp = Math.round(def.hp * (0.92 + Math.random() * 0.16));
    /* Ch.08-A: 브레이크 게이지 상태 — 새 몬스터와 함께 0으로 초기화(보스/네임드 maxBreak 높음) */
    RT.monster = { id: id, def: def, hp: hp, maxHp: hp, gauge: 0, maxBreak: BreakGauge.maxBreakFor(def), breakMs: 0 };
    RT.acc.mon = 0;
    RT.acc.player = 0;
    RT.acc.respawn = 0;
    RT.engaged = false;   // Ch.03: 새 몬스터 — 수동 공격으로 교전을 시작해야 동료가 달려든다
    RT.compAcc = {};      // 동료 공격 타이머도 새 몬스터와 함께 초기화
    RT.captureCd = 0;     // Ch.04-A: 새 몬스터와 함께 포획 재시도 쿨타임 초기화
    renderMonster(true);
    if (def.elite) pushLog(def.name + '이(가) 모습을 드러냈다. 강적이다!', 'warn');
  }

  function basicAttack() {
    if (RT.dead) return;
    var m = RT.monster;
    if (!m) return;
    var now = Date.now();
    if (now - (RT.lastTap || 0) < 280) return;
    RT.lastTap = now;
    RT.engaged = true;   // Ch.03: 플레이어가 수동 공격하면 동료들도 함께 달려든다
    var st = stats();
    RT.acc.player = 0;
    lunge('hero');
    /* Ch.08-A: 기본 타격 = 물리 속성 — 약점/비약점 배율 × 브레이크 중 받는 피해 +30% */
    var wk = resolveWeakness(Weakness ? Weakness.attributeForHit('basic') : 'physical', m);
    var breaking = m.breakMs > 0;
    var crit = Math.random() < (CRIT_CHANCE + st.fx.crit);
    var raw = st.atk * (0.9 + Math.random() * 0.22) * (crit ? CRIT_MULT : 1) * wk.mult * breakDamageMult(m);
    var dmg = Math.max(1, Math.round(raw - m.def.def * 0.5));
    sfx(crit ? 'crit' : 'hit');   /* Ch.07-B: 일반 타격 hit · 치명타는 crit(상승 피치) */
    if (wk.weak || breaking) sfx('break_hit');   /* Ch.08-A: 약점·브레이크 타격 전용 훅 */
    var suffix = weakSuffix(wk);
    if (crit) {
      pushLog('[CRIT] ' + m.def.name + '에게 ' + dmg + ' 데미지!' + suffix, logClassFor('crit', wk));
      battleShake();
      damageMonster(dmg, popupKindFor('crit', wk), dmg + '!');
    } else {
      pushLog(m.def.name + '에게 ' + dmg + ' 데미지!' + suffix, logClassFor('', wk));
      damageMonster(dmg, popupKindFor('normal', wk), String(dmg));
    }
    applyBreakOnHit(m, 'basic', wk.weak);
  }

  /* ---------------- Ch.08-A: 약점·브레이크 계산 헬퍼 (순수 모듈과 게임 로직 연결) ---------------- */
  /* 공격 속성 × 현재 몬스터 → { mult, weak, verdict } */
  function resolveWeakness(attribute, m) {
    if (!Weakness || !m || !attribute) return { mult: 1, weak: false, verdict: 'neutral' };
    var mult = Weakness.multiplier(attribute, m.id);
    return { mult: mult, weak: mult > Weakness.NEUTRAL_MULT, verdict: Weakness.verdict(attribute, m.id) };
  }
  /* 로그 꼬리표 — 약점은 ' [약점]', 비약점은 ' [비약점]', 일반은 '' */
  function weakSuffix(wk) {
    if (wk.weak) return ' [약점]';
    if (wk.verdict === 'resist') return ' [비약점]';
    return '';
  }
  /* 데미지 팝업 종류 — 기본 종류에 약점/비약점 클래스를 덧붙인다 (예: 'crit weak', 'comp weak', 'weak', 'resist') */
  function popupKindFor(base, wk) {
    var b = base === 'normal' ? 'normal' : base;
    if (wk.weak) return b === 'normal' ? 'weak' : (b + ' weak');
    if (wk.verdict === 'resist') return b === 'normal' ? 'resist' : (b + ' resist');
    return b;
  }
  /* 로그 색 class — 약점('weak') · 비약점('resist')은 전용 색, 일반은 기본 */
  function logClassFor(base, wk) {
    var cls = base || '';
    if (wk.weak) return (cls + ' weak').trim();
    if (wk.verdict === 'resist') return (cls + ' resist').trim();
    return cls;
  }
  /* 브레이크 중 받는 피해 배율 (4초간 +30%, 그 외 1.0) */
  function breakDamageMult(m) {
    if (!m) return 1;
    return BreakGauge.damageMultiplier(m.breakMs || 0);
  }
  /* 타격 적중 → 브레이크 게이지 누적. 100% 도달 시 triggerBreak(). 몬스터가 쓰러졌거나 이미 브레이크 중이면 누적하지 않는다 */
  function applyBreakOnHit(m, kind, weak) {
    if (!m || RT.monster !== m) return;
    if (m.breakMs > 0) return;
    var gain = BreakGauge.gainFor(kind, weak);
    if (gain <= 0) return;
    var res = BreakGauge.accumulate(m.gauge, gain, m.maxBreak);
    m.gauge = res.gauge;
    if (res.broke) triggerBreak(m);
  }
  /* 브레이크 발동 — 4초간 받는 피해 +30% · 적 반격 주기 정지 · 전용 팝업/로그/SFX */
  function triggerBreak(m) {
    m.gauge = m.maxBreak;
    m.breakMs = BreakGauge.BREAK_MS;
    RT.acc.mon = 0;   /* 반격 타이머를 비우고 브레이크 동안 멈춘다(지연) */
    sfx('break_stun');   /* Ch.08-A: 브레이크 발동 전용 훅(쿨다운 200ms) */
    battleShake();
    stageFlash('break');   /* Ch.08-UI: 브레이크 발동 플래시 훅 */
    pushLog('[브레이크] ' + m.def.name + ' BREAK! 4초간 받는 피해 +30%', 'break');
    popup('mon', 'BREAK!', 'break');
    renderBars();
  }
  /* 브레이크 종료 — 게이지 초기화·해제 */
  function endBreak(m) {
    if (!m) return;
    m.breakMs = 0;
    m.gauge = 0;
    RT.acc.mon = 0;
    pushLog(m.def.name + ' 브레이크 해제 — 게이지 초기화', 'warn');
    renderBars();
  }

  function damageMonster(dmg, kind, text, quietLog) {
    var m = RT.monster;
    if (!m) return;
    if (String(kind || '').indexOf('crit') >= 0) stageFlash('crit');   /* Ch.08-UI: 치명타 순간 플래시 훅(기사·동료 공통) */
    m.hp = Math.max(0, m.hp - dmg);
    popup('mon', text || String(dmg), kind);
    shake('mon');
    renderBars();
    updateCaptureBtn();
    if (m.hp <= 0) onMonsterDead(quietLog);
  }

  function onMonsterDead() {
    var m = RT.monster;
    if (!m) return;
    var def = m.def;
    S.stats.kills += 1;
    S.gold += def.gold;
    pushLog(def.name + ' 처치! +' + def.exp + ' EXP, +' + def.gold + ' 골드', 'kill');
    dropLoot(def);
    RT.monster = null;
    RT.acc.respawn = RESPAWN_DELAY;
    RT.engaged = false;   /* Ch.03: 새 몬스터와는 다시 교전 시작(수동 공격)이 필요 */
    var el = $('monSprite');
    el.classList.add('dead');
    renderBars();
    updateCaptureBtn();
    gainExp(def.exp);
    save();
  }

  function dropLoot(def) {
    (def.drops || []).forEach(function (d) {
      if (Math.random() > d.chance) return;
      var it = ITEMS[d.id];
      if (!it) return;
      var w = weightUsed();
      if (w + it.weight > MAX_WEIGHT) {
        pushLog('무게 초과! ' + it.name + '을(를) 버렸다 (' + w + '/' + MAX_WEIGHT + ')', 'warn');
        toast('가방이 무겁다 — ' + it.name + '을(를) 버렸다');
        return;
      }
      addItem(d.id, 1);
      pushLog(it.name + ' 획득 (무게 +' + it.weight + ')', 'drop');
    });
  }

  function addItem(id, qty) {
    var slot = S.bag.filter(function (s) { return s.id === id; })[0];
    if (slot) slot.qty += qty;
    else S.bag.push({ id: id, qty: qty });
  }

  function removeItem(id, qty) {
    for (var i = 0; i < S.bag.length; i++) {
      if (S.bag[i].id !== id) continue;
      S.bag[i].qty -= qty;
      if (S.bag[i].qty <= 0) S.bag.splice(i, 1);
      return true;
    }
    return false;
  }

  function monsterAttack() {
    var m = RT.monster;
    if (!m || RT.dead) return;
    var st = stats();
    RT.acc.mon = 0;
    var raw = m.def.atk * (0.9 + Math.random() * 0.22) * (1 - st.fx.guard);
    var dmg = Math.max(1, Math.round(raw - st.def * 0.6));
    S.hp = Math.max(0, S.hp - dmg);
    popup('hero', '-' + dmg, 'hurt');
    shake('hero');
    renderVitals();
    renderBars();
    if (S.hp <= 0) onHeroDown();
  }

  /* Ch.03: 동료 공격 — 런지 모션 + [동료] 로그 + 민트색 미니 데미지 팝업
     Ch.04-A: 레벨 표기 로그([동료] 슬라임(Lv.2)이 5 데미지!) · 속도형은 치명 확률 보정
     Ch.07-A: 시너지 반영 공격력(effectiveCompanionStats) · 치명타는 전용 톤([동료⚡] 로그 · 시안~금색 ⚡N! 팝업 · 짧은 번쩍) */
  function companionAttack(c, syn) {
    var m = RT.monster;
    if (!m || RT.dead) return;
    var eff = effectiveCompanionStats(c, syn || synergyForState());
    allyLunge(c.uid);
    /* Ch.08-A: 동료 공격 속성 = 그 몬스터의 속성(슬라임=수 · 독버섯=대지 · 숲 늑대=물리 …) */
    var wk = resolveWeakness(Weakness ? Weakness.companionAttribute(c.monsterId) : 'physical', m);
    var breaking = m.breakMs > 0;
    var crit = Math.random() < eff.critChance;
    var dmg = Math.max(1, Math.round(eff.atk * (0.85 + Math.random() * 0.3) * (crit ? CRIT_MULT : 1) * wk.mult * breakDamageMult(m) - m.def.def * 0.5));
    var tag = c.name + '(Lv.' + c.level + ')' + subjectParticle(c.name);
    var suffix = weakSuffix(wk);
    if (crit) {
      sfx('crit');   /* Ch.07-B: 동료 치명타도 crit 소리(쿨다운 120ms 가 연속 타격을 묶는다) */
      if (wk.weak || breaking) sfx('break_hit');
      allyCritFlash(c.uid);
      pushLog('[동료⚡] ' + tag + ' ' + dmg + ' 데미지! [치명타]' + suffix, 'crit', 'compcrit');
      damageMonster(dmg, wk.weak ? 'comp crit weak' : 'comp crit', '⚡' + dmg + '!', true);
    } else {
      sfx('hit');
      if (wk.weak || breaking) sfx('break_hit');
      pushLog('[동료] ' + tag + ' ' + dmg + ' 데미지!' + suffix, wk.weak ? 'comp weak' : (wk.verdict === 'resist' ? 'comp resist' : 'comp'));
      damageMonster(dmg, wk.weak ? 'comp weak' : (wk.verdict === 'resist' ? 'comp resist' : 'comp'), String(dmg), true);
    }
    applyBreakOnHit(m, 'companion', wk.weak);
  }

  /* 받침 유무에 따라 '이' 또는 '가'를 돌려준다 — 슬라임이 / 늑대가 */
  function subjectParticle(name) {
    var s = String(name || '');
    if (!s) return '이(가)';
    var code = s.charCodeAt(s.length - 1);
    if (code < 0xAC00 || code > 0xD7A3) return '이(가)';
    return (code - 0xAC00) % 28 > 0 ? '이' : '가';
  }

  function withSubjectParticle(name) { return String(name || '') + subjectParticle(name); }

  function allyLunge(uid) {
    var el = document.querySelector('.ally-unit[data-uid="' + uid + '"]');
    if (!el) return;
    el.classList.remove('attack');
    void el.offsetWidth;
    el.classList.add('attack');
    setTimeout(function () { el.classList.remove('attack'); }, 380);
  }

  /* Ch.07-A: 동료 치명타 순간 짧은 번쩍 — 스프라이트에 시안~금색 글로우가 0.36초 스친다 */
  function allyCritFlash(uid) {
    var el = document.querySelector('.ally-unit[data-uid="' + uid + '"]');
    if (!el) return;
    el.classList.remove('critflash');
    void el.offsetWidth;
    el.classList.add('critflash');
    setTimeout(function () { el.classList.remove('critflash'); }, 380);
  }

  function gainExp(n) {
    S.exp += n;
    var levels = 0;
    while (S.exp >= expNeed(S.level)) {
      S.exp -= expNeed(S.level);
      S.level += 1;
      levels += 1;
      var st = stats();
      S.hp = Math.min(st.maxHp, S.hp + 40);
      S.mp = st.maxMp;
      pushLog('LEVEL UP! Lv.' + S.level + ' — HP·MP가 회복되었다', 'gold');
      popup('hero', 'LEVEL UP', 'level');
      toast('레벨 업! Lv.' + S.level);
    }
    if (levels > 0) sfx('level_up');   /* Ch.07-B: 레벨업 — 짧은 상승 아르페지오(쿨다운 200ms) */
    if (levels > 0) renderAll();
    else { renderTop(); renderVitals(); }   /* Ch.03: 동료 막타로 처치해도 골드 칩이 바로 반영된다 */
  }

  function onHeroDown() {
    if (RT.dead) return;
    RT.dead = true;
    S.stats.deaths += 1;
    RT.acc.player = 0;
    RT.acc.mon = 0;
    $('heroSprite').classList.add('dead');
    pushLog('…쓰러졌다. 어둠이 시야를 덮는다.', 'warn');
    renderVitals();
    updateSkills();
    save();
    var st = stats();
    setTimeout(function () {
      if (!RT.dead) return;
      RT.dead = false;
      var lost = Math.floor(S.gold * 0.05);
      S.gold = Math.max(0, S.gold - lost);
      S.hp = Math.round(st.maxHp * 0.6);
      $('heroSprite').classList.remove('dead');
      pushLog('간신히 일어섰다.' + (lost > 0 ? ' 골드 -' + lost : ''), 'warn');
      toast('부활했다' + (lost > 0 ? ' · 잃은 골드 ' + lost : ''));
      renderAll();
      save();
    }, 2600);
  }

  /* ---------------- 포획 ---------------- */
  function captureTier(def) { return def && def.elite ? 'elite' : 'normal'; }
  function captureGoldCost(def) { return CAPTURE_GOLD[captureTier(def)]; }
  function captureShardGain(def) { return CAPTURE_SHARDS[captureTier(def)]; }
  function captureItemQty() {
    var slot = S.bag.filter(function (s) { return s.id === CAPTURE_ITEM_ID; })[0];
    return slot ? slot.qty : 0;
  }

  function updateCaptureBtn() {
    var btn = $('captureBtn');
    var hint = $('captureHint');
    var m = RT.monster;
    var inRange = !!(m && !RT.dead && m.hp / m.maxHp <= CAPTURE_LINE);
    var cooling = RT.captureCd > 0;
    var ready = inRange && !cooling;
    /* Ch.04-B: 자동 사냥 중 그물이 없으면 자동 포획을 건너뛰고, 버튼은 "35% 이하 가능" 안내로 수동 클릭을 기다린다 */
    var autoWaitNoNet = ready && S.auto && (captureItemQty() <= 0 || !stanceAutoCapture());
    /* Ch.05-B: 버튼 상태를 클래스로 명시한다 — 활성(is-ready) · 수동 대기(is-wait) · 쿨타임(is-cooling) · 잠김(is-locked).
       글자색·배경·테두리 대비는 style.css 의 --cap-* 변수로 상태별로 고정한다(상태 전환 순간에도 흐려지지 않게 color 트랜지션 제거). */
    var capState = (inRange && cooling) ? 'cooling' : (ready && !autoWaitNoNet) ? 'ready' : (autoWaitNoNet ? 'wait' : 'locked');
    btn.disabled = !ready;
    btn.classList.toggle('ready', ready);
    btn.classList.toggle('cooling', inRange && cooling);
    btn.classList.toggle('auto-wait', autoWaitNoNet);
    btn.classList.toggle('is-ready', capState === 'ready');
    btn.classList.toggle('is-wait', capState === 'wait');
    btn.classList.toggle('is-cooling', capState === 'cooling');
    btn.classList.toggle('is-locked', capState === 'locked');
    btn.setAttribute('data-capture-state', capState);
    if (inRange && cooling) {
      hint.textContent = '재시도 ' + (RT.captureCd / 1000).toFixed(1) + '초';
    } else if (autoWaitNoNet) {
      hint.textContent = '35% 이하 가능';
    } else {
      hint.textContent = ready ? '지금 포획 가능!' : '35% 이하 가능';
    }
    hint.classList.toggle('on', ready && !autoWaitNoNet);
  }

  function tryCapture(autoOnly) {
    var isAuto = autoOnly === true;   /* Ch.04-B: 자동 포획 판정(그물 전용) — 버튼 클릭 이벤트는 이 값이 true 가 아니다 */
    var m = RT.monster;
    if (!m || RT.dead) return false;
    if (RT.captureCd > 0) {
      if (!isAuto) toast('포획 재시도까지 ' + (RT.captureCd / 1000).toFixed(1) + '초 남았다');
      return false;
    }
    var ratio = m.hp / m.maxHp;
    if (ratio > CAPTURE_LINE) {
      if (!isAuto) toast('HP 35% 이하일 때만 포획할 수 있다');
      return false;
    }
    var def = m.def;
    var costG = captureGoldCost(def);
    var netQty = captureItemQty();
    /* Ch.04-B: 자동 포획 가드레일 — 그물이 없으면 건너뛴다. 자동 사냥은 절대 골드를 차감하지 않는다 */
    if (isAuto && netQty <= 0) return false;
    /* 비용 우선순위: 가방의 포획 아이템 우선 차감 → 없을 때만 골드 차감 */
    var usedItem = netQty > 0;
    if (usedItem) {
      removeItem(CAPTURE_ITEM_ID, 1);
    } else {
      if (S.gold < costG) {
        if (!isAuto) toast('골드가 부족하다 (포획 비용 ' + costG + ' G)');
        return false;
      }
      S.gold -= costG;
    }
    RT.captureCd = CAPTURE_RETRY_MS;   /* 성공·실패 모두 3초 재시도 쿨타임 */
    renderTop();
    var chance = clamp(def.capture + (CAPTURE_LINE - ratio) * 0.9, 0.1, 0.95);

    if (Math.random() < chance) {
      sfx('capture_ok');   /* Ch.07-B: 포획 성공·중복 조각 변환 — 상승 아르페지오 */
      stageFlash('cap-ok');   /* Ch.08-UI: 포획 성공 판정 플래시 훅 */
      var name = def.name;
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
        popup('hero', '포획 성공!', 'cap');
        toast(name + ' 포획 성공!');
        if (S.party.length < 2) {
          S.party.push(uid);
          pushLog(name + '이(가) 파티에 합류했다', 'cap');
        }
      }
      S.stats.captures += 1;
      S.exp += Math.round(def.exp * 0.5);
      RT.monster = null;
      RT.acc.respawn = 1200;
      $('monSprite').classList.add('dead');
      renderBars();
      updateCaptureBtn();
      gainExp(0);
      renderAll();
      save();
    } else {
      sfx('capture_fail');   /* Ch.07-B: 포획 실패·환급 — 내려가는 두 음 */
      stageFlash('cap-fail');   /* Ch.08-UI: 포획 실패 판정 플래시 훅 */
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

  /* ---------------- 스킬 ---------------- */
  function useSkill(id) {
    if (RT.dead) return;
    var sk = SKILLS.filter(function (s) { return s.id === id; })[0];
    if (!sk) return;
    if ((RT.cds[id] || 0) > 0) {
      toast('쿨타임 중이다 (' + (RT.cds[id] / 1000).toFixed(1) + '초 남음)');
      return;
    }
    var st = stats();
    if (sk.type === 'damage' && !RT.monster) {
      toast('공격할 대상이 없다');
      return;
    }
    if (S.mp < sk.mp) {
      toast('MP가 부족하다 (필요 MP ' + sk.mp + ')');
      return;
    }
    if (sk.type === 'heal' && S.hp >= st.maxHp) {
      toast('HP가 이미 가득하다');
      return;
    }

    S.mp -= sk.mp;
    RT.cds[id] = sk.cd;
    flashSkill(id);

    if (sk.type === 'heal') {
      var amount = Math.round(st.maxHp * sk.heal * (1 + st.fx.heal));
      S.hp = Math.min(st.maxHp, S.hp + amount);
      skillFx('heal', 'hero');
      sfx('heal');   /* Ch.07-B: 치유의 숨결 — 부드러운 장3화음 */
      popup('hero', '+' + amount, 'heal');
      pushLog('치유의 숨결 — HP +' + amount, 'heal');
    } else {
      var m = RT.monster;
      RT.engaged = true;   // Ch.03: 공격 스킬을 쓰면 동료들도 함께 달려든다
      lunge('hero');
      /* Ch.08-A: 스킬 속성(강타=물리 · 화염 베기=화염) × 약점 배율 × 브레이크 피해 +30% */
      var wk = resolveWeakness(Weakness ? Weakness.attributeForHit(sk.id) : 'physical', m);
      var breaking = m.breakMs > 0;
      var crit = Math.random() < (CRIT_CHANCE + st.fx.crit);
      var mult = sk.mult * (sk.id === 'flame' ? (1 + st.fx.fire) : 1);
      var raw = st.atk * mult * (0.92 + Math.random() * 0.18) * (crit ? CRIT_MULT : 1) * wk.mult * breakDamageMult(m);
      var dmg = Math.max(1, Math.round(raw - m.def.def * 0.5));
      skillFx(sk.id, 'mon');
      sfx('skill', { variant: sk.id === 'flame' ? 'flame' : 'strike' });   /* Ch.07-B: 화염 베기·강타 차별화된 스킬 타격음 */
      if (wk.weak || breaking) sfx('break_hit');   /* Ch.08-A: 약점·브레이크 타격 전용 훅 */
      battleShake();
      var suffix = weakSuffix(wk);
      if (crit) {
        sfx('crit');   /* 치명타 강조 — skill(100ms)과 별도 쿨다운이라 겹쳐도 서로 막지 않는다 */
        pushLog('[CRIT] ' + sk.name + '! ' + m.def.name + '에게 ' + dmg + ' 데미지!' + suffix, logClassFor('crit', wk));
        damageMonster(dmg, popupKindFor('crit', wk), dmg + '!');
      } else {
        pushLog(sk.name + '! ' + m.def.name + '에게 ' + dmg + ' 데미지!' + suffix, logClassFor('', wk));
        damageMonster(dmg, popupKindFor('normal', wk), String(dmg));
      }
      applyBreakOnHit(m, sk.id, wk.weak);   /* Ch.08-A: 강타·화염 베기 추가 브레이크 수치 누적 */
    }
    renderVitals();
    updateSkills();
    save();
  }

  /* ---------------- Ch.04-B: 자동 사냥 스킬 우선순위 · 자동 포획 가드레일 ---------------- */
  /* 스킬을 지금 쓸 수 있는가 — 쿨타임 0 · MP 충분 (치유는 HP가 가득 차지 않았을 때만) */
  function skillReady(id, st) {
    var sk = SKILLS.filter(function (s) { return s.id === id; })[0];
    if (!sk) return false;
    if ((RT.cds[id] || 0) > 0) return false;
    if (S.mp < sk.mp) return false;
    if (sk.type === 'heal' && S.hp >= st.maxHp) return false;
    return true;
  }

  /* 자동 공격 타이밍(AUTO_INTERVAL)마다 호출 — Ch.08-A: 전술 스탠스 정책(StancePolicy)에 따라 행동을 고른다.
     · 균형(기본 · Ch.04-B 그대로): HP 45% 이하 치유 → 화염 베기 → 강타 → 기본 공격
     · 보존: HP 55% 이하 치유 선제 → 강타 위주(일반 몹은 화염 베기 아낌) → 기본 공격
     · 공세: HP 30% 이하 치유 → 약점 화염이면 화염 베기 · 아니면 강타 먼저 → 기본 공격
     ※ useSkill()을 그대로 호출하므로 이펙트·셰이크·치명타(15%·1.6배)·쿨타임 표시가 기존 그대로 연동된다. */
  function autoAttack() {
    if (RT.dead) return;
    var st = stats();
    var hpRatio = S.hp / st.maxHp;
    var m = RT.monster;
    var decision;
    if (StancePolicy) {
      decision = StancePolicy.decideAutoAction({
        stance: S.tacticalStance,
        hpRatio: hpRatio,
        elite: !!(m && m.def && m.def.elite),
        weakFlame: !!(m && Weakness && Weakness.isWeak(Weakness.attributeForHit('flame'), m.id)),
        ready: { heal: skillReady('heal', st), flame: skillReady('flame', st), strike: skillReady('strike', st) }
      });
    } else {
      decision = { action: 'basic' };
      if (hpRatio <= AUTO_HEAL_LINE && skillReady('heal', st)) decision.action = 'heal';
      else if (skillReady('flame', st)) decision.action = 'flame';
      else if (skillReady('strike', st)) decision.action = 'strike';
    }
    var action = decision.action;
    if (action === 'heal' || action === 'flame' || action === 'strike') {
      RT.acc.player = 0;
      useSkill(action);
      return;
    }
    basicAttack();   /* 통과하면 basicAttack 이 RT.acc.player 를 0으로 되돌린다 */
  }

  /* 자동 포획 발동 조건 — Ch.08-A: 전술 스탠스 정책(StancePolicy.shouldAutoCapture)을 따른다.
     · 균형·공세: S.auto && 몬스터 HP <= 35% && 그물 > 0 && 쿨타임 만료
     · 보존: 그물이 있어도 항상 보류(false) — 수동 클릭 대기(골드·그물 소모 0) */
  function autoCaptureReady() {
    if (!S.auto || RT.dead) return false;
    var m = RT.monster;
    if (!m) return false;
    if (m.hp / m.maxHp > CAPTURE_LINE) return false;
    if (RT.captureCd > 0) return false;
    if (captureItemQty() <= 0) return false;
    if (StancePolicy) {
      return StancePolicy.shouldAutoCapture(S.tacticalStance, {
        auto: S.auto, dead: RT.dead, monsterAlive: true,
        hpRatio: m.hp / m.maxHp, captureLine: CAPTURE_LINE, captureCd: RT.captureCd, netQty: captureItemQty()
      });
    }
    return true;
  }

  /* 현재 스탠스가 자동 포획을 허용하는가 — 보존(conserve)은 항상 보류 */
  function stanceAutoCapture() {
    if (!StancePolicy) return true;
    return StancePolicy.ruleOf(S.tacticalStance).autoCapture !== false;
  }

  /* ---------------- 렌더 ---------------- */
  function renderAll() {
    renderTop();
    renderBars();
    renderAllies();
    renderVitals();
    updateSkills();
    renderLog();
    updateCaptureBtn();
    renderStance();   /* Ch.08-A: 전술 스탠스 세그먼트·요약 */
    renderPanel();
  }

  function renderTop() {
    var r = regionOf(S.region);
    $('regionName').textContent = r.label;
    /* Ch.08-UI: 지역 배너 워터마크 — "클레이 숲 - 1층" → 무대 배경의 큰 제목(클레이 숲) + 부제(1층) */
    var bm = $('stageBannerMain'), bs = $('stageBannerSub');
    if (bm && bs) {
      var parts = String(r.label).split(' - ');
      var mainTxt = parts[0] || r.label;
      var subTxt = parts.length > 1 ? parts.slice(1).join(' ') : '';
      if (bm.textContent !== mainTxt) bm.textContent = mainTxt;
      if (bs.textContent !== subTxt) bs.textContent = subTxt;
    }
    $('app').setAttribute('data-region', S.region);
    $('app').setAttribute('data-floor', String(r.floor));   /* Ch.04-B: 층(지역) 전환 동기화 표식 */
    $('app').setAttribute('data-fx-density', S.fxDensity === 'lite' ? 'lite' : 'full');   /* Ch.05-B: 이펙트 밀도 표식(간소화 CSS) */
    $('lvChip').textContent = 'Lv.' + S.level;
    $('goldChip').textContent = S.gold + ' G';
    var w = weightUsed();
    var chip = $('weightChip');
    chip.textContent = '무게 ' + w + '/' + MAX_WEIGHT;
    chip.classList.toggle('full', w >= MAX_WEIGHT);
  }

  function renderBars() {
    var st = stats();
    var hpPct = clamp((S.hp / st.maxHp) * 100, 0, 100);
    var heroFill = $('heroHpFill');
    heroFill.style.width = hpPct + '%';
    heroFill.classList.toggle('low', hpPct <= 30);
    $('heroHpText').textContent = Math.max(0, S.hp) + '/' + st.maxHp;

    var m = RT.monster;
    var monFill = $('monHpFill');
    if (m) {
      var pct = clamp((m.hp / m.maxHp) * 100, 0, 100);
      monFill.style.width = pct + '%';
      monFill.classList.toggle('low', pct <= 30);
      $('monHpText').textContent = m.hp + '/' + m.maxHp;
      $('monName').textContent = m.def.name;
    } else {
      monFill.style.width = '0%';
      monFill.classList.remove('low');
      $('monHpText').textContent = '쓰러짐';
    }
    renderWeakBadge();
    renderBreak();
  }

  /* ---------------- Ch.08-A: 약점 배지 · 브레이크 게이지 UI ---------------- */
  /* 적 이름표 옆 약점 배지 1개 — 예: '약점 불', '약점 흙' */
  function renderWeakBadge() {
    var badge = $('monWeakBadge');
    if (!badge) return;
    var m = RT.monster;
    var info = (m && Weakness) ? Weakness.badgeOf(m.id) : null;
    if (!info) {
      if (!badge.hidden) badge.hidden = true;
      if (badge.textContent) badge.textContent = '';
      badge.removeAttribute('data-attr');
      return;
    }
    if (badge.hidden) badge.hidden = false;
    if (badge.getAttribute('data-attr') !== info.attr) {
      badge.textContent = info.label;
      badge.setAttribute('data-attr', info.attr);
      badge.setAttribute('title', info.fullLabel);
    }
  }

  /* 브레이크 게이지 바(얇은 1줄) + BREAK! 배지 — 남은 시간·게이지는 data-* 로도 읽을 수 있다 */
  function renderBreak() {
    var bar = $('monBreakBar'), fill = $('monBreakFill'), badge = $('monBreakBadge');
    if (!bar || !fill) return;
    var m = RT.monster;
    var broken = !!(m && m.breakMs > 0);
    var pct = m ? BreakGauge.percent(m.gauge || 0, m.maxBreak || BreakGauge.MAX_BREAK_NORMAL) : 0;
    fill.style.width = pct.toFixed(1) + '%';
    bar.classList.toggle('broken', broken);
    bar.setAttribute('data-gauge', String(m ? Math.round(m.gauge || 0) : 0));
    bar.setAttribute('data-max', String(m ? (m.maxBreak || BreakGauge.MAX_BREAK_NORMAL) : BreakGauge.MAX_BREAK_NORMAL));
    bar.setAttribute('data-broken', broken ? '1' : '0');
    bar.setAttribute('data-break-ms', String(m ? Math.round(m.breakMs || 0) : 0));
    if (badge) badge.hidden = !broken;
    var fighter = $('monFighter');
    if (fighter) fighter.classList.toggle('is-broken', broken);
  }

  /* 전술 스탠스 UI — 3분할 세그먼트(균형 · 보존 · 공세) + 현재 스탠스 한 줄 요약 */
  function renderStance() {
    var stance = stanceOf();
    var seg = $('stanceSeg');
    if (seg) {
      seg.querySelectorAll('[data-stance]').forEach(function (b) {
        var on = b.getAttribute('data-stance') === stance;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    var sum = $('stanceSummary');
    if (sum && StancePolicy) {
      var text = StancePolicy.summaryOf(stance);
      if (sum.textContent !== text) sum.textContent = text;
    }
    var app = $('app');
    if (app) app.setAttribute('data-stance', stance);
  }

  /* 스탠스 버튼 클릭 — 저장 · UI 즉시 반영 · 토스트(사냥 탭 규칙 안내도 같은 스탠스로 갱신) */
  function setStance(id) {
    if (StancePolicy && !StancePolicy.isValidStance(id)) return;
    var prev = stanceOf();
    S.tacticalStance = StancePolicy ? StancePolicy.normalizeStance(id) : 'balanced';
    renderStance();
    save();
    if (UI.tab === 'hunt') renderPanel(true);
    toast('전술 스탠스: ' + (StancePolicy ? StancePolicy.labelOf(S.tacticalStance) : '균형'));
  }

  function renderMonster(isNew) {
    renderBars();
    if (!isNew) return;
    var m = RT.monster;
    var el = $('monSprite');
    el.innerHTML = m ? DS.spriteSvg(m.def.sprite) : '';
    el.classList.remove('dead', 'hit', 'attack');
    if (m) {
      var gen = RT.gen;
      el.classList.add('spawn');
      /* Ch.04-B: 대상이 바뀐 뒤 도착한 이전 타이머는 새 몬스터의 등장 연출을 건드리지 않는다 */
      setTimeout(function () { if (RT.gen === gen) el.classList.remove('spawn'); }, 400);
    }
  }

  /* Ch.03: 편성된 동료(최대 2마리)를 전투 창 기사 옆(기사·몬스터 사이)에 32×32 스프라이트로 그린다 */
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

  function renderVitals() {
    var st = stats();
    var hpPct = clamp((S.hp / st.maxHp) * 100, 0, 100);
    var mpPct = clamp((S.mp / st.maxMp) * 100, 0, 100);
    var expPct = clamp((S.exp / st.expNeed) * 100, 0, 100);
    $('hpFill').style.width = hpPct + '%';
    $('mpFill').style.width = mpPct + '%';
    $('expFill').style.width = expPct + '%';
    $('hpNum').textContent = Math.max(0, S.hp) + '/' + st.maxHp;
    $('mpNum').textContent = S.mp + '/' + st.maxMp;
    $('expNum').textContent = S.exp + '/' + st.expNeed;
  }

  function buildSkills() {
    var bar = $('skillBar');
    /* Ch.08-UI: 스킬 슬롯 = 엠블럼(인라인 SVG) + 이름/MP 2줄 조합의 Dock 버튼. 쿨타임 오버레이(.cd)·숫자(.cdnum) 구조는 그대로 */
    bar.innerHTML = SKILLS.map(function (sk) {
      return (
        '<button type="button" class="skill" data-skill="' + sk.id + '" title="' + sk.desc + '">' +
        '<span class="s-ico" aria-hidden="true">' + (DOCK_ICONS[sk.id] || '') + '</span>' +
        '<span class="s-body">' +
        '<span class="sname">' + sk.name + '</span>' +
        '<span class="smeta"><span class="mp">MP ' + sk.mp + '</span> · ' + (sk.cd / 1000) + '초</span>' +
        '</span>' +
        '<span class="cd" style="height:0%"></span>' +
        '<span class="cdnum" style="display:none">0</span>' +
        '</button>'
      );
    }).join('');
    bar.querySelectorAll('[data-skill]').forEach(function (btn) {
      btn.addEventListener('click', function () { useSkill(btn.getAttribute('data-skill')); });
    });
  }

  function updateSkills() {
    SKILLS.forEach(function (sk) {
      var btn = document.querySelector('[data-skill="' + sk.id + '"]');
      if (!btn) return;
      var rem = RT.cds[sk.id] || 0;
      var cdEl = btn.querySelector('.cd');
      var numEl = btn.querySelector('.cdnum');
      var pct = rem > 0 ? (rem / sk.cd) * 100 : 0;
      cdEl.style.height = pct + '%';
      var cooling = rem > 0;
      var nomp = S.mp < sk.mp;
      if (cooling) {
        numEl.style.display = 'flex';
        /* Ch.02-Fix: 스킬명·MP는 숨기고(..cooling) 남은 시간만 '7.6s' 형태로 중앙에 선명하게 */
        numEl.textContent = (rem / 1000).toFixed(1) + 's';
      } else {
        numEl.style.display = 'none';
      }
      btn.classList.toggle('cooling', cooling);
      btn.classList.toggle('nomp', nomp);
      btn.setAttribute('aria-disabled', (cooling || nomp || RT.dead) ? 'true' : 'false');
      btn.disabled = RT.dead;
    });
  }

  function flashSkill(id) {
    var btn = document.querySelector('[data-skill="' + id + '"]');
    if (!btn) return;
    btn.classList.remove('flash');
    void btn.offsetWidth;
    btn.classList.add('flash');
  }

  /* ---------------- Ch.05-B: 전투 로그 2.0 — 3줄 고정 창 + 전체 기록 시트 ---------------- */
  /* 연속으로 똑같은 로그(같은 문장·같은 색)를 하나로 묶는다. S.log 데이터는 그대로 두고 화면에서만 합친다. */
  function logGroups(entries) {
    var groups = [];
    (entries || []).forEach(function (l) {
      if (!l || typeof l.t !== 'string') return;
      var c = l.c || '';
      var k = l.k || '';   /* Ch.07-A: 같은 색(crit)이라도 전용 톤(data-k="compcrit")이 다르면 따로 묶는다 */
      var last = groups[groups.length - 1];
      if (last && last.t === l.t && last.c === c && last.k === k) last.n += 1;
      else groups.push({ t: l.t, c: c, k: k, n: 1 });
    });
    return groups;
  }

  /* 합친 줄은 data-repeat="×N" 으로 횟수 배지를 붙인다(::after 로 그려서 textContent 는 한 줄 그대로) */
  function logItemHtml(g) {
    return '<li class="' + escapeHtml(g.c) + '"' +
      (g.k ? ' data-k="' + escapeHtml(g.k) + '"' : '') +
      (g.n > 1 ? ' data-repeat="×' + g.n + '"' : '') +
      '>' + escapeHtml(g.t) + '</li>';
  }

  function isLogPinned(el) {
    return !el || (el.scrollTop + el.clientHeight >= el.scrollHeight - 4);
  }

  function renderLog() {
    var ul = $('battleLog');
    if (!ul) return;
    /* 최근 LOG_LINES(3)개 '묶음'만 보여 준다 — 높이 고정·연속 중복은 ×N 배지로 합침 */
    ul.innerHTML = logGroups(S.log).slice(-LOG_LINES).map(logItemHtml).join('');
    if (UI.logOpen) renderLogSheet();
  }

  /* 전체 기록 시트: S.log(최대 30줄)을 전부 그리고, 맨 아래에 고정(pinned)되어 있으면 새 로그를 따라간다.
     사용자가 위로 스크롤해 올린 상태에서는 스크롤 위치를 그대로 두고 '새 기록' 배지만 알린다(튐 방지). */
  function renderLogSheet() {
    var list = $('logSheetList');
    if (!list) return;
    var pinned = UI.logForceBottom || isLogPinned(list);
    var prevTop = list.scrollTop;
    var groups = logGroups(S.log);
    list.innerHTML = groups.length
      ? groups.map(logItemHtml).join('')
      : '<li class="empty">아직 전투 기록이 없다.</li>';
    if (pinned) {
      list.scrollTop = list.scrollHeight;
      hideLogNew();
    } else {
      list.scrollTop = prevTop;
      if (UI.logOpen) showLogNew();
    }
  }

  function showLogNew() { var n = $('logSheetNew'); if (n) n.hidden = false; }
  function hideLogNew() { var n = $('logSheetNew'); if (n) n.hidden = true; }

  function openLogSheet() {
    UI.logOpen = true;
    UI.logForceBottom = true;
    var sheet = $('logSheet');
    if (sheet) sheet.hidden = false;
    renderLogSheet();
    UI.logForceBottom = false;
  }

  function closeLogSheet() {
    UI.logOpen = false;
    var sheet = $('logSheet');
    if (sheet) sheet.hidden = true;
  }

  function onLogSheetScroll() {
    var list = $('logSheetList');
    if (!list) return;
    if (isLogPinned(list)) hideLogNew();
  }

  function pushLog(text, cls, k) {
    var entry = { t: text, c: cls || '' };
    if (k) entry.k = k;   /* 선택 항목 — 예: 동료 치명타 전용 톤 'compcrit' (기존 로그 항목 모양은 그대로) */
    S.log.push(entry);
    if (S.log.length > LOG_MAX) S.log = S.log.slice(-LOG_MAX);
    renderLog();
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* ---------------- 연출 ---------------- */
  /* Ch.05-B: 데미지 팝업 — 전투 창(#battle) 안으로 좌표를 클램프하고 단위 이름표(HP 바 포함)를 가리지 않는다.
     · 좌우: 팝업 폭 절반까지 계산해 전투 창 밖으로 잘리지 않게
     · 위: 이름표 위로 모두 띄울 공간이 있으면 그 위(떠오른 뒤에도 전투 창 안) · 없으면(360×780처럼 좁으면) 이름표 바로 아래
       → 상단 바·단위 HP 바·하단 HP/MP 게이지를 절대 가리지 않는다
     · 간소화(lite) 모드: 동시 팝업을 POPUP_MAX_LITE(4)개로 제한하고 보여 주는 시간을 짧게 */
  function popup(target, text, kind) {
    /* Ch.02: 팝업은 전용 레이어(#popupLayer, 이펙트보다 위)에 띄운다 */
    var layer = $('popupLayer');
    if (!layer) return;
    var lite = S.fxDensity === 'lite';
    var maxPop = lite ? POPUP_MAX_LITE : POPUP_MAX;
    while (layer.children.length >= maxPop) layer.removeChild(layer.firstChild);   /* 오래된 팝업부터 치우기 */
    var el = $(target === 'mon' ? 'monSprite' : 'heroSprite');
    var b = $('battle').getBoundingClientRect();
    var r = el.getBoundingClientRect();
    var fighter = el.closest ? el.closest('.fighter') : null;
    var tagEl = fighter ? fighter.querySelector('.unit-tag') : null;
    var d = document.createElement('div');
    d.className = 'popup ' + (kind || 'normal');
    d.textContent = text;
    d.style.visibility = 'hidden';
    d.style.left = '0px';
    d.style.top = '0px';
    d.style.bottom = 'auto';   /* Ch.08-UI: bottom 고정(.popup 의 calc(100% - 6px))을 풀어 실제 글자 높이를 잰다 — 예전엔 상자 높이가 6px 으로 잡혀 이름표 위/아래 판단이 부정확했다 */
    layer.appendChild(d);
    var dw = d.offsetWidth, dh = d.offsetHeight;
    var cx = (r.left - b.left) + r.width / 2 + (Math.random() * 48 - 24);
    cx = clamp(cx, POPUP_EDGE + dw / 2, Math.max(POPUP_EDGE + dw / 2, b.width - POPUP_EDGE - dw / 2));
    var tagTop = tagEl ? (tagEl.getBoundingClientRect().top - b.top) : (r.top - b.top - 4);
    var tagBottom = tagEl ? (tagEl.getBoundingClientRect().bottom - b.top) : (r.top - b.top);
    var top;
    /* Ch.08-UI: 실제 글자 높이(dh)를 재므로 이름표 위로 띄울 여유가 "떠오르는 거리 + 8px" 만큼 있을 때만 위로 보낸다 — 없으면 이름표 바로 아래 */
    if (tagTop >= dh + POPUP_RISE + 8) {
      top = tagTop - dh - 2;                                    /* 이름표 바로 위 */
    } else {
      top = tagBottom + 2;                                      /* 이름표 바로 아래(스프라이트 머리 위) */
    }
    top = clamp(top, 2, Math.max(2, b.height - dh - 2));        /* 전투 창 안으로 최종 클램프 */
    d.style.left = cx + 'px';
    d.style.top = top + 'px';
    d.style.visibility = '';
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, lite ? 680 : 950);
  }

  function shake(who) {
    var el = $(who === 'mon' ? 'monSprite' : 'heroSprite');
    var gen = RT.gen;
    el.classList.remove('hit');
    void el.offsetWidth;
    el.classList.add('hit');
    setTimeout(function () { if (who !== 'mon' || RT.gen === gen) el.classList.remove('hit'); }, 300);
  }

  function lunge(who) {
    var el = $(who === 'mon' ? 'monSprite' : 'heroSprite');
    var gen = RT.gen;
    el.classList.remove('attack');
    void el.offsetWidth;
    el.classList.add('attack');
    setTimeout(function () { if (who !== 'mon' || RT.gen === gen) el.classList.remove('attack'); }, 320);
  }

  /* ---------------- Ch.02: 전투 손맛 연출 ---------------- */
  /* 전투 창(#battle)만 120ms 미세 셰이크. 상단 바·상태 바·패널·탭 바는 건드리지 않는다. */
  var battleShakeTimer = 0;
  function battleShake() {
    if (S.fxDensity === 'lite') return;   /* Ch.05-B: 간소화 모드에서는 화면 흔들림을 끈다 */
    var el = $('battle');
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    clearTimeout(battleShakeTimer);
    battleShakeTimer = setTimeout(function () { el.classList.remove('shake'); }, BATTLE_SHAKE_MS + 10);
  }

  /* ---------------- Ch.08-UI: 모션·피드백 플래시 훅 ----------------
     치명타(crit) · 브레이크(break) · 포획 판정(cap-ok / cap-fail) 순간 #flashLayer 에 CSS 클래스를 토글한다.
     셰이크(#battle.shake)와 분리된 레이어라 상·하단 UI 는 그대로 고정된다. 간소화(lite) 밀도에서는 끈다. */
  var FLASH_MS = { crit: 320, break: 520, 'cap-ok': 460, 'cap-fail': 420 };
  var flashTimer = 0;
  function stageFlash(kind) {
    if (S.fxDensity === 'lite') return false;
    var layer = $('flashLayer');
    if (!layer || !FLASH_MS[kind]) return false;
    layer.classList.remove('is-crit', 'is-break', 'is-cap-ok', 'is-cap-fail');
    void layer.offsetWidth;
    layer.classList.add('is-' + kind);
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { layer.classList.remove('is-' + kind); }, FLASH_MS[kind]);
    return true;
  }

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

  /* Ch.05-B: 이펙트 상자를 전투 창 안으로 클램프 — 상단 바·상태 바(HP/MP 게이지)는 전투 창 밖이라 침범할 수 없다.
     간소화(lite) 모드에서는 파티클 수를 줄이고(불티 12→3 · 치유 10→3) 충격파 링을 한 겹만 그린다. */
  function skillFx(kind, target) {
    var el = $(target === 'mon' ? 'monSprite' : 'heroSprite');
    var p = fxCenter(el);
    var b = $('battle').getBoundingClientRect();
    var lite = S.fxDensity === 'lite';
    var halfW = kind === 'flame' ? 78 : 66;               /* .fx-flame 156px · .fx-strike/.fx-heal 132px */
    var halfH = kind === 'heal' ? 72 : kind === 'flame' ? 78 : 66;
    p.x = clamp(p.x, halfW + 2, Math.max(halfW + 2, b.width - halfW - 2));
    p.y = clamp(p.y, halfH + 2, Math.max(halfH + 2, b.height - halfH - 2));
    var box = document.createElement('div');
    box.className = 'fx fx-' + kind;
    box.setAttribute('data-fx', kind);
    box.style.left = p.x + 'px';
    box.style.top = p.y + 'px';

    if (kind === 'strike') {
      /* 강타: 짧은 타격 플래시 + 충격파 링 2겹(간소화: 1겹) */
      box.innerHTML = '<i class="fx-flash"></i><i class="fx-ring"></i>' + (lite ? '' : '<i class="fx-ring r2"></i>');
      addFx(box, 520);
      return;
    }

    if (kind === 'flame') {
      /* 화염 베기: 대각선 화염 참격선 + 주황 불티 파티클 */
      box.innerHTML =
        '<svg class="fx-slash" viewBox="0 0 120 120" aria-hidden="true" focusable="false">' +
        '<path class="s1" d="M14 100 Q56 12 108 20"/>' +
        '<path class="s2" d="M20 102 Q60 22 106 26"/>' +
        '</svg>';
      var emberCount = lite ? 3 : 12;
      for (var i = 0; i < emberCount; i++) {
        var em = document.createElement('i');
        em.className = 'fx-ember';
        var ang = Math.random() * Math.PI * 2;
        var dist = 34 + Math.random() * 46;
        em.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
        em.style.setProperty('--dy', (Math.sin(ang) * dist - 24).toFixed(1) + 'px');
        em.style.left = (50 + (Math.random() * 44 - 22)) + '%';
        em.style.top = (50 + (Math.random() * 44 - 22)) + '%';
        em.style.animationDelay = (Math.random() * 0.06).toFixed(2) + 's';
        box.appendChild(em);
      }
      addFx(box, 760);
      return;
    }

    if (kind === 'heal') {
      /* 치유의 숨결: 초록 상승 오라 + 힐 파티클(+ 모양) */
      box.innerHTML = '<i class="fx-heal-aura"></i>';
      var healCount = lite ? 3 : 10;
      for (var j = 0; j < healCount; j++) {
        var hp = document.createElement('i');
        hp.className = 'fx-heal-particle';
        hp.textContent = '+';
        hp.style.setProperty('--dx', (Math.random() * 56 - 28).toFixed(1) + 'px');
        hp.style.setProperty('--dy', (-(52 + Math.random() * 46)).toFixed(1) + 'px');
        hp.style.left = (28 + Math.random() * 44) + '%';
        hp.style.animationDelay = (Math.random() * 0.14).toFixed(2) + 's';
        box.appendChild(hp);
      }
      addFx(box, 940);
      return;
    }
  }

  var toastTimer = 0;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 1900);
  }

  /* ---------------- 패널 ---------------- */
  var TAB_INFO = {
    hunt: ['사냥', '지역을 골라 사냥터를 옮깁니다'],
    bag: ['가방', '획득한 아이템 · 장착과 판매'],
    allies: ['동료', '포획한 마수 · 최대 2마리 동행'],
    gear: ['장비', '무기 · 방어구와 룬워드'],
    settings: ['설정', '저장과 초기화']
  };

  /* Ch.07-A: [동료] 탭 헤더 — 현재 활성 시너지 배지 한 줄(다른 탭에서는 숨김). 편성·해제 즉시 renderAll → renderPanel 로 갱신된다 */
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

  function renderPanel(force) {
    var info = TAB_INFO[UI.tab];
    $('panelTitle').textContent = info[0];
    $('panelSub').textContent = info[1];
    updateSynergyBadge();
    document.querySelectorAll('#tabbar .tab').forEach(function (t) {
      t.classList.toggle('active', t.getAttribute('data-tab') === UI.tab);
    });
    var body = $('panelBody');
    /* Ch.05-B: 설정 탭의 입력칸(textarea/input)에 포커스가 있으면 자동 갱신으로 패널을 다시 그리지 않는다(입력·붙여넣기 중단 방지).
       값은 UI.importText · UI.exportText 에 저장되므로 강제로 다시 그려도 남는다. */
    var ae = document.activeElement;
    if (!force && UI.tab === 'settings' && ae && (ae.tagName === 'TEXTAREA' || ae.tagName === 'INPUT') && body.contains(ae)) return;
    var scroll = body.scrollTop;
    body.innerHTML = ({
      hunt: panelHunt,
      bag: panelBag,
      allies: panelAllies,
      gear: panelGear,
      settings: panelSettings
    }[UI.tab])();
    body.scrollTop = scroll;
  }

  function panelHunt() {
    /* Ch.04-B: 자동 사냥 규칙을 사냥 탭 맨 위에 짧게 안내 — Ch.08-A: 현재 전술 스탠스 규칙을 그대로 보여 준다 */
    var stance = stanceOf();
    var label = StancePolicy ? StancePolicy.labelOf(stance) : '균형';
    var ruleNote = StancePolicy ? StancePolicy.noteOf(stance)
      : 'HP 45% 이하 <b>치유의 숨결</b> → <b>화염 베기</b> → <b>강타</b> 순서로 발동<br>HP 35% 이하에서 <b>포획 그물</b>이 있으면 자동 포획 · 그물이 없으면 골드를 쓰지 않고 수동 클릭 대기';
    var note =
      '<div class="hunt-note" id="huntNote">' +
      '<b>자동 사냥 규칙 · ' + escapeHtml(label) + '</b> · ' + ruleNote +
      '</div>';
    return note + REGIONS.map(function (r) {
      var cur = r.id === S.region;
      var mons = r.spawn.map(function (s) {
        var d = MONSTERS[s.id];
        return '<span class="mtag' + (d.elite ? ' elite' : '') + '">' + d.name + (d.elite ? ' ★' : '') + '</span>';
      }).join('');
      return (
        '<div class="card' + (cur ? ' active' : '') + '">' +
        '<div class="card-title"><span>' + r.label + '</span>' +
        (cur ? '<span class="tag">현재</span>' : '<span class="tag danger">권장 Lv.' + r.rec + '</span>') +
        '</div>' +
        '<div class="card-desc">' + r.desc + ' · 권장 Lv.' + r.rec + '</div>' +
        '<div class="monlist">' + mons + '</div>' +
        '<div class="row" style="margin-top:7px">' +
        (cur
          ? '<button class="mini" type="button" disabled>사냥 중</button>'
          : '<button class="mini gold" type="button" data-act="region" data-id="' + r.id + '">이 지역으로 이동</button>') +
        '<span class="tiny muted">몬스터 ' + r.spawn.length + '종</span>' +
        '</div></div>'
      );
    }).join('');
  }

  function panelBag() {
    var w = weightUsed();
    var pct = clamp((w / MAX_WEIGHT) * 100, 0, 100);
    var head =
      '<div class="row" style="margin-bottom:7px">' +
      '<span class="tiny muted">무게</span>' +
      '<span class="bar-line grow"><i style="width:' + pct + '%"></i></span>' +
      '<span class="tiny' + (w >= MAX_WEIGHT ? '' : ' muted') + '">' + w + '/' + MAX_WEIGHT + '</span>' +
      '</div>';

    if (!S.bag.length) {
      return head + '<div class="item empty"><span class="tiny muted">가방이 비어 있다. 몬스터를 처치해 재료를 모으자.</span></div>';
    }

    var order = { weapon: 0, armor: 1, capture: 2, material: 3 };
    var list = S.bag.slice().sort(function (a, b) {
      return order[ITEMS[a.id].type] - order[ITEMS[b.id].type];
    });

    return head + list.map(function (slot) {
      var it = ITEMS[slot.id];
      var icon = it.type === 'weapon' ? 'i-sword' : it.type === 'armor' ? 'i-shield' : it.type === 'capture' ? 'i-net' : 'i-gem';
      var stat = it.type === 'weapon' ? '공격력 +' + it.atk
        : it.type === 'armor' ? '방어력 +' + it.def
        : it.type === 'capture' ? '포획 아이템 · 골드보다 우선 소모'
        : '재료';
      var rw = it.runeword ? ' · ' + RUNEWORDS[it.runeword].name.replace('룬워드 · ', '') : '';
      var equipBtn = (it.type === 'weapon' || it.type === 'armor')
        ? '<button class="mini" type="button" data-act="equip" data-id="' + it.id + '">장착</button>' : '';
      return (
        '<div class="item">' +
        '<span class="ico">' + DS.spriteSvg(icon) + '</span>' +
        '<span class="grow">' +
        '<span class="nm">' + it.name + (slot.qty > 1 ? ' <span class="qty">×' + slot.qty + '</span>' : '') + '</span>' +
        '<span class="sub" style="display:block">' + stat + ' · 무게 ' + it.weight + ' · ' + it.sell + ' G' + rw + '</span>' +
        '</span>' +
        '<span class="acts">' +
        equipBtn +
        '<button class="mini' + (it.type === 'material' || it.type === 'capture' ? '' : ' gold') + '" type="button" data-act="sell" data-id="' + it.id + '">판매</button>' +
        '</span></div>'
      );
    }).join('');
  }

  function panelAllies() {
    var st = stats();
    var syn = synergyForState();   /* Ch.07-A: 미리보기 수치도 전투와 같은 순수 함수(effectiveCompanionStats)로 계산 */
    var head =
      '<div class="card" style="margin-bottom:7px">' +
      '<div class="card-title"><span>파티 편성 ' + S.party.length + '/2</span>' +
      '<span class="tag">공격력 보너스 +' + st.partyBonus + '</span></div>' +
      '<div class="card-desc">편성 동료는 기사 옆에서 스스로 공격한다(공격형 2.6초 · 속도형 3.3초). 2마리 조합 시너지가 켜진다. 강화에는 조각(레벨×3)과 골드(레벨×80)가 든다.</div>' +
      '</div>';

    if (!S.companions.length) {
      return head + '<div class="item empty"><span class="tiny muted">아직 동료가 없다. 몬스터 HP를 35% 이하로 만든 뒤 [포획 시도]를 눌러 보자.</span></div>';
    }

    return head + S.companions.map(function (c) {
      var inParty = S.party.indexOf(c.uid) >= 0;
      var def = MONSTERS[c.monsterId];
      var role = companionRole(c);
      var ns = needShards(c.level);
      var ng = needGold(c.level);
      var canUp = c.shards >= ns && S.gold >= ng;
      var eff = effectiveCompanionStats(c, syn);
      var ivSec = (eff.intervalMs / 1000).toFixed(1);
      var crit = eff.critChance;
      var critTxt = crit > 0 ? ' · 치명 ' + Math.round(crit * 100) + '%' : '';
      return (
        '<div class="ally' + (inParty ? ' inparty' : '') + '" data-uid="' + escapeHtml(c.uid) + '">' +
        '<span class="pic">' + DS.spriteSvg(def.sprite) + '</span>' +
        '<span class="grow">' +
        '<span class="nm">' + c.name +
        ' <span class="lvtag">Lv.' + c.level + '</span>' +
        ' <span class="roletag ' + role.id + '">' + role.label + '</span></span>' +
        '<span class="sub" style="display:block">공격력 <span class="atk">' + eff.atk + '</span> · 보너스 +' + Math.floor(c.atk / 2) + ' · ' + ivSec + '초' + critTxt + '</span>' +
        '<span class="growth">' +
        '<span class="gcell shardc' + (c.shards >= ns ? ' ok' : '') + '">조각 <b>' + c.shards + '/' + ns + '</b></span>' +
        '<span class="gcell goldc' + (S.gold >= ng ? ' ok' : '') + '">골드 <b>' + ng + '</b></span>' +
        '<button class="mini up gold' + (canUp ? '' : ' off') + '" type="button" data-act="promote" data-id="' + escapeHtml(c.uid) + '" aria-disabled="' + (canUp ? 'false' : 'true') + '">강화</button>' +
        '</span>' +
        '</span>' +
        '<button class="mini' + (inParty ? '' : ' gold') + '" type="button" data-act="party" data-id="' + escapeHtml(c.uid) + '"' +
        (!inParty && S.party.length >= 2 ? ' disabled' : '') + '>' + (inParty ? '파티 해제' : '파티 편성') + '</button>' +
        '</div>'
      );
    }).join('');
  }

  function panelGear() {
    var st = stats();
    var slots = [
      { key: 'weapon', label: '무기', icon: 'i-sword', item: st.weapon, stat: st.weapon ? '공격력 +' + st.weapon.atk : '공격력 +0' },
      { key: 'armor', label: '방어구', icon: 'i-shield', item: st.armor, stat: st.armor ? '방어력 +' + st.armor.def : '방어력 +0' }
    ];
    var html = slots.map(function (s) {
      var rw = s.item && s.item.runeword ? RUNEWORDS[s.item.runeword] : null;
      return (
        '<div class="gearslot">' +
        '<span class="pic">' + DS.spriteSvg(s.icon) + '</span>' +
        '<span class="grow">' +
        '<span class="slotname">' + s.label + '</span>' +
        '<div class="gname">' + (s.item ? s.item.name : '비어 있음') + '</div>' +
        '<div class="gstat">' + s.stat + '</div>' +
        (rw ? '<div class="runeword"><b>' + rw.name + '</b><br>' + rw.desc + '</div>' : '') +
        '</span>' +
        (s.item ? '<button class="mini" type="button" data-act="unequip" data-id="' + s.key + '">해제</button>' : '') +
        '</div>'
      );
    }).join('');

    return html +
      '<div class="stat-grid">' +
      '<div class="cell">공격력<b>' + st.atk + '</b></div>' +
      '<div class="cell">방어력<b>' + st.def + '</b></div>' +
      '<div class="cell">최대 HP<b>' + st.maxHp + '</b></div>' +
      '<div class="cell">동행 보너스<b>+' + st.partyBonus + '</b></div>' +
      '</div>';
  }

  /* Ch.06: [설정] 탭 — 수동 저장·초기화 + 이펙트 밀도(기본/간소화) + 세이브 요약 카드와 [백업·복원 열기] 버튼.
     Ch.05-B 의 인라인 JSON textarea · 버튼 4개는 바텀시트(#saveSheet)로 옮겼다(탭이 좁아 스크롤이 길던 문제 해소). */
  function fmtClock(ms) {
    if (!ms) return '없음';
    var d = new Date(ms);
    var now = new Date();
    var hm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    var sameDay = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
    return sameDay ? hm : ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) + ' ' + hm;
  }

  function fmtSavedAt(ms) {
    if (!ms) return '아직 없음';
    var d = new Date(ms);
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2);
  }

  function panelSettings() {
    var time = fmtSavedAt(S.savedAt);
    var lite = S.fxDensity === 'lite';
    var r = regionOf(S.region);
    return (
      '<div class="setrow">' +
      '<button class="mini gold" type="button" data-act="save" style="flex:1">수동 저장</button>' +
      '<button class="mini danger" type="button" data-act="reset" style="flex:1">초기화</button>' +
      '</div>' +
      /* Ch.07-B: 효과음(SFX) 토글 한 줄 — 기본 켜짐(false) · role=switch 의 aria-checked 는 '켜짐' 이 true */
      '<div class="setrow sfx-row" id="sfxRow">' +
      '<span class="sfx-label" id="sfxLabel">효과음(SFX)</span>' +
      '<button type="button" class="sfx-toggle' + (S.soundMuted ? '' : ' is-on') + '" id="sfxToggle" data-act="sfx-toggle" role="switch" aria-checked="' + (S.soundMuted ? 'false' : 'true') + '" aria-label="효과음(SFX) 토글">' +
      '<span class="sfx-dot" aria-hidden="true"></span><span class="sfx-state">' + (S.soundMuted ? '꺼짐' : '켜짐') + '</span>' +
      '</button>' +
      '</div>' +
      '<div class="stat-grid">' +
      '<div class="cell">처치한 몬스터<b>' + (S.stats.kills || 0) + '</b></div>' +
      '<div class="cell">포획 성공<b>' + (S.stats.captures || 0) + '</b></div>' +
      '<div class="cell">쓰러진 횟수<b>' + (S.stats.deaths || 0) + '</b></div>' +
      '<div class="cell">마지막 저장<b id="lastSavedCell">' + time + '</b></div>' +
      '</div>' +
      '<div class="card-desc" style="margin-top:7px">전투 창 아래 로그를 탭하면 최근 30줄의 전체 전투 기록이 열린다. 진행 상황은 바뀔 때마다 자동으로 저장된다. 저장 위치는 이 브라우저의 localStorage(‘' + SAVE_KEY + '’)이다.</div>' +
      '<div class="set-sec" id="fxDensitySec">' +
      '<div class="set-sec-title">이펙트 밀도</div>' +
      '<div class="seg" role="group" aria-label="이펙트 밀도">' +
      '<button type="button" class="seg-btn' + (!lite ? ' is-on' : '') + '" data-act="fx-density" data-density="full" aria-pressed="' + (!lite ? 'true' : 'false') + '">기본</button>' +
      '<button type="button" class="seg-btn' + (lite ? ' is-on' : '') + '" data-act="fx-density" data-density="lite" aria-pressed="' + (lite ? 'true' : 'false') + '">간소화</button>' +
      '</div>' +
      '<div class="card-desc">간소화: 불티·치유 파티클을 줄이고 화면 흔들림을 꺼 팝업이 겹쳐도 시야가 깔끔하다.</div>' +
      '</div>' +
      '<div class="set-sec" id="saveBackupSec">' +
      '<div class="set-sec-title">세이브 백업 · 복원</div>' +
      '<div class="save-summary" id="saveSummaryCard">' +
      '<div class="ss-head">' +
      '<span class="ss-lv" id="saveSummaryLv">Lv.' + S.level + '</span>' +
      '<span class="ss-gold" id="saveSummaryGold">' + S.gold + ' G</span>' +
      '<span class="ss-allies" id="saveSummaryAllies">동료 ' + S.companions.length + '마리</span>' +
      '</div>' +
      '<div class="ss-row"><span class="ss-k">현재 층</span><span class="ss-v" id="saveSummaryFloor">' + escapeHtml(r.label) + '</span></div>' +
      '<div class="ss-row"><span class="ss-k">최종 저장</span><span class="ss-v" id="saveSummarySavedAt">' + time + '</span></div>' +
      '<div class="ss-row"><span class="ss-k">최종 백업</span><span class="ss-v" id="saveSummaryBackupAt">' + escapeHtml(fmtClock(UI.backupAt)) + '</span></div>' +
      '</div>' +
      '<button class="mini gold ss-open-btn" type="button" id="openSaveSheetBtn" data-act="open-save-sheet">백업·복원 열기</button>' +
      '</div>'
    );
  }

  /* ---------------- Ch.05-B: 설정 동작 (이펙트 밀도 · 백업/복원 · 초기화 모달) ---------------- */
  function renderMsg(id, msg, isErr) {
    var el = $(id);
    if (!el) return;
    el.textContent = msg || '';
    el.classList.toggle('err', !!isErr);
  }

  function setFxDensity(mode) {
    var next = FX_DENSITY_MODES.indexOf(mode) >= 0 ? mode : 'full';
    if (S.fxDensity === next) return;
    S.fxDensity = next;
    renderTop();
    save();
    renderPanel(true);
    toast(next === 'lite' ? '이펙트 밀도: 간소화' : '이펙트 밀도: 기본');
  }

  /* ---------------- Ch.07-B: 효과음(SFX) — 음소거 토글 & 상태 동기화 ---------------- */
  /* 세이브의 soundMuted 를 엔진에 즉시 반영한다(마스터 GainNode.gain = 0 또는 기본 볼륨 · 재생 중 꼬리음도 차단) */
  function applySoundState() {
    if (!sound) return;
    try { sound.setMuted(S.soundMuted === true); } catch (e) {}
  }

  /* [설정] 탭 효과음 토글 — 상태 저장(localStorage) · 마스터 Gain 즉시 반영 · 패널 갱신 · 토스트 */
  function toggleSoundMute() {
    S.soundMuted = !S.soundMuted;
    applySoundState();
    save();
    if (UI.tab === 'settings') renderPanel(true);
    toast(S.soundMuted ? '효과음: 꺼짐' : '효과음: 켜짐');
  }

  /* 현재 세이브를 JSON 문자열로 (2칸 들여쓰기로 읽기 쉽게) */
  function buildSaveJson() { return JSON.stringify(S, null, 2); }

  function fileStamp() {
    var d = new Date();
    var p = function (n) { return ('0' + n).slice(-2); };
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
  }

  /* ---------------- Ch.06: 세이브 백업·복원 바텀시트 ---------------- */
  /* 마지막 백업 시각 — 세이브 스키마(localStorage dark_story_rpg_save_v1)와 분리된 보조 키에 저장한다 */
  function readBackupAt() {
    try {
      var v = Number(localStorage.getItem(BACKUP_AT_KEY));
      return isFinite(v) && v > 0 ? v : 0;
    } catch (e) { return 0; }
  }

  function exportMetaText() {
    return '현재 세이브 · Lv.' + S.level + ' · ' + S.gold + ' G · 동료 ' + S.companions.length + '마리 · ' + regionOf(S.region).label;
  }

  function refreshExportMeta() {
    var meta = $('exportMeta');
    if (meta) meta.textContent = exportMetaText() + ' · 최종 백업 ' + fmtClock(UI.backupAt);
  }

  /* 복사·파일 저장에 성공하면 마지막 백업 시각을 기록한다(설정 요약 카드에 표시) */
  function markBackup() {
    UI.backupAt = Date.now();
    try { localStorage.setItem(BACKUP_AT_KEY, String(UI.backupAt)); } catch (e) {}
    refreshExportMeta();
    if (UI.tab === 'settings') renderPanel(true);
  }

  /* 내보내기 탭을 열 때마다 현재 세이브로 JSON 뷰어를 새로 채운다 */
  function refreshExportView() {
    UI.exportText = buildSaveJson();
    var ta = $('saveExportText');
    if (ta) ta.value = UI.exportText;
    refreshExportMeta();
    UI.exportMsg = '';
    UI.exportErr = false;
    renderMsg('exportMsg', '', false);
  }

  /* ----- 실시간 스키마 검증 · 미리보기 ----- */
  /* normalizeSaveData() 가 원래 JSON 과 달라지게 한 부분(구버전 보정)을 사람이 읽는 문장으로 모은다 */
  function saveCorrections(raw, d) {
    var out = [];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    var defaults = defaultState();
    var missing = Object.keys(defaults).filter(function (k) {
      /* Ch.07-B: soundMuted 는 설정 기본값(켜짐)이라 구버전 세이브 보정 목록에 넣지 않는다(미리보기 노이즈 방지)
         Ch.08-A: tacticalStance 도 설정 기본값(균형)이라 같은 이유로 제외 */
      return k !== 'v' && k !== 'savedAt' && k !== 'soundMuted' && k !== 'tacticalStance' && (raw[k] === undefined || raw[k] === null);
    });
    if (missing.length) out.push('누락 항목 ' + missing.length + '개를 기본값으로 채움 (' + missing.join(', ') + ')');

    if (Array.isArray(raw.companions)) {
      var legacyLv = 0, patched = 0, dropped = 0;
      raw.companions.forEach(function (c) {
        if (!c || !c.uid || !MONSTERS[c.monsterId]) { dropped += 1; return; }
        if (c.level === undefined && c.lv !== undefined) legacyLv += 1;
        var lacks = ['shards', 'role', 'baseIntervalMs', 'name'].filter(function (k) { return c[k] === undefined; });
        if (lacks.length || (c.role !== undefined && !COMP_ROLES[c.role])) patched += 1;
      });
      if (legacyLv) out.push('동료 옛 형식(lv → level) ' + legacyLv + '마리 보정');
      if (patched) out.push('동료 누락 항목(역할·주기·조각·이름) ' + patched + '마리 기본값 보정');
      if (dropped) out.push('잘못된 동료 항목 ' + dropped + '개 제외');
    }

    var regionValid = REGIONS.some(function (r) { return r.id === raw.region; });
    if (raw.region !== undefined && raw.region !== null && !regionValid) out.push('알 수 없는 지역 → 클레이 숲');
    if (raw.region === undefined || raw.region === null) {
      var alt = regionOf(d.region);
      if (alt.id !== 'clay-forest') out.push('층 정보로 지역 보정 → ' + alt.label);
    }
    if (raw.currentFloor !== undefined && raw.currentFloor !== null && Math.floor(Number(raw.currentFloor)) !== d.currentFloor) {
      out.push('층 정보 보정 → ' + regionOf(d.region).label);
    }
    if (raw.fxDensity !== undefined && raw.fxDensity !== null && FX_DENSITY_MODES.indexOf(raw.fxDensity) < 0) {
      out.push('이펙트 밀도 보정 (' + String(raw.fxDensity) + ' → ' + d.fxDensity + ')');
    }
    if (raw.tacticalStance !== undefined && raw.tacticalStance !== null && raw.tacticalStance !== d.tacticalStance) {
      out.push('전술 스탠스 보정 (' + String(raw.tacticalStance) + ' → ' + d.tacticalStance + ')');
    }
    if (Array.isArray(raw.party)) {
      var uids = d.companions.map(function (c) { return c.uid; });
      var cleaned = raw.party.filter(function (uid, i, arr) { return arr.indexOf(uid) === i && uids.indexOf(uid) >= 0; });
      if (cleaned.length !== raw.party.length || raw.party.length > 2) out.push('파티 정리 (' + raw.party.length + ' → ' + d.party.length + '명)');
    }
    if (Array.isArray(raw.bag) && raw.bag.length !== d.bag.length) out.push('잘못된 가방 항목 ' + (raw.bag.length - d.bag.length) + '개 제외');
    if (raw.equipped && typeof raw.equipped === 'object' && !Array.isArray(raw.equipped)) {
      var eqBad = 0;
      ['weapon', 'armor'].forEach(function (slot) {
        var id = raw.equipped[slot];
        if (id && (!ITEMS[id] || ITEMS[id].type !== slot)) eqBad += 1;
      });
      if (eqBad) out.push('잘못된 장비 ' + eqBad + '개 해제');
    }
    if (raw.stats && typeof raw.stats === 'object' && !Array.isArray(raw.stats)) {
      var st = raw.stats;
      if (!(Number(st.kills) >= 0) || !(Number(st.captures) >= 0) || !(Number(st.deaths) >= 0)) out.push('전투 통계 보정');
    }
    if (Array.isArray(raw.log)) {
      var kept = raw.log.filter(function (l) { return l && typeof l.t === 'string'; }).length;
      if (kept !== raw.log.length) out.push('잘못된 로그 ' + (raw.log.length - kept) + '줄 제외');
      if (kept > LOG_MAX) out.push('로그 최근 ' + LOG_MAX + '줄로 정리 (원래 ' + kept + '줄)');
    }
    if (raw.level !== undefined && raw.level !== null && raw.level !== d.level) out.push('레벨 보정 (' + raw.level + ' → ' + d.level + ')');
    if (raw.gold !== undefined && raw.gold !== null && raw.gold !== d.gold) out.push('골드 보정 (' + raw.gold + ' → ' + d.gold + ')');
    if (raw.exp !== undefined && raw.exp !== null && raw.exp !== d.exp) out.push('경험치 보정 (' + raw.exp + ' → ' + d.exp + ')');
    return out;
  }

  /* JSON 문자열 → { ok, empty, message, norm, preview, corrections } — 화면·세이브는 전혀 건드리지 않는다 */
  function inspectSaveInput(raw) {
    var text = String(raw == null ? '' : raw).trim();
    if (!text) {
      return { ok: false, empty: true, message: '비어 있다 — 백업 JSON을 붙여넣거나 파일을 선택하세요', norm: null, preview: null, corrections: [] };
    }
    var data;
    try { data = JSON.parse(text); }
    catch (e) {
      return { ok: false, empty: false, message: 'JSON 읽기 실패 — 깨진 JSON이다', norm: null, preview: null, corrections: [] };
    }
    var res = normalizeSaveData(data);   /* validateSaveData() 를 포함해 검증 → 정규화 */
    if (!res.ok) {
      return { ok: false, empty: false, message: res.error, norm: null, preview: null, corrections: [] };
    }
    var corrections = saveCorrections(data, res.state);
    var r = regionOf(res.state.region);
    return {
      ok: true, empty: false, message: '', norm: res.state, corrections: corrections,
      preview: {
        level: res.state.level,
        gold: res.state.gold,
        allies: res.state.companions.length,
        floor: res.state.currentFloor,
        floorLabel: r.label,
        auto: res.state.auto,
        fx: res.state.fxDensity
      }
    };
  }

  function importPreviewHtml(pv, corrections) {
    var rows =
      '<div class="pv-grid">' +
      '<div class="pv-cell"><span>레벨</span><b id="pvLevel">Lv.' + pv.level + '</b></div>' +
      '<div class="pv-cell"><span>골드</span><b id="pvGold">' + pv.gold + ' G</b></div>' +
      '<div class="pv-cell"><span>동료</span><b id="pvAllies">' + pv.allies + '마리</b></div>' +
      '</div>' +
      '<div class="pv-floor"><span>현재 층</span><b id="pvFloor">' + escapeHtml(pv.floorLabel) + '</b></div>';
    var corr;
    if (!corrections.length) {
      corr = '<div class="pv-corr none" id="pvCorrections"><span class="pv-badge ok">보정 없음</span>현재 스키마와 같다</div>';
    } else {
      corr = '<div class="pv-corr" id="pvCorrections">' +
        '<div class="pv-corr-head"><span class="pv-badge legacy">구버전 보정 ' + corrections.length + '항목</span>정규화해서 복원한다</div>' +
        '<ul class="pv-corr-list">' + corrections.map(function (c) { return '<li>' + escapeHtml(c) + '</li>'; }).join('') + '</ul>' +
        '</div>';
    }
    return '<div class="pv-title">복원 미리보기</div>' + rows + corr +
      '<div class="pv-warn">복원하면 지금 세이브(Lv.' + S.level + ' · ' + S.gold + ' G)가 이 세이브로 바뀐다.</div>';
  }

  /* 검증 결과를 화면에 반영 — 상태 한 줄 · 요약 미리보기 · [복원 적용] 활성/비활성 */
  function setImportStatus(info) {
    UI.importInfo = info;
    UI.importValid = !!info.ok;
    UI.importMsg = info.ok ? '유효한 세이브 JSON — 복원할 수 있다' : (info.message || '');
    UI.importErr = !info.ok && !info.empty;
    var st = $('importValidate');
    if (st) {
      st.textContent = UI.importMsg;
      st.classList.toggle('ok', !!info.ok);
      st.classList.toggle('err', UI.importErr);
    }
    var pv = $('importPreview');
    if (pv) {
      if (info.ok) { pv.innerHTML = importPreviewHtml(info.preview, info.corrections); pv.hidden = false; }
      else { pv.innerHTML = ''; pv.hidden = true; }
    }
    var btn = $('importApplyBtn');
    if (btn) btn.disabled = !info.ok;   /* 안전장치: 유효한 JSON 일 때만 복원 적용 버튼이 열린다 */
  }

  function validateImportLive() {
    var ta = $('saveImportText');
    var raw = ta ? ta.value : UI.importText;
    UI.importText = raw;
    var info = inspectSaveInput(raw);
    setImportStatus(info);
    return info;
  }

  /* ----- 시트 열기 · 탭 전환 · 닫기 (닫기 버튼 · 백드롭 · ESC · 모바일 뒤로가기) ----- */
  function setSaveTab(tab) {
    UI.saveTab = SAVE_SHEET_TABS.indexOf(tab) >= 0 ? tab : 'export';
    var exp = $('sheetExportPane'), imp = $('sheetImportPane');
    if (exp) exp.hidden = UI.saveTab !== 'export';
    if (imp) imp.hidden = UI.saveTab !== 'import';
    var te = $('saveTabExport'), ti = $('saveTabImport');
    if (te) { te.classList.toggle('is-on', UI.saveTab === 'export'); te.setAttribute('aria-selected', UI.saveTab === 'export' ? 'true' : 'false'); }
    if (ti) { ti.classList.toggle('is-on', UI.saveTab === 'import'); ti.setAttribute('aria-selected', UI.saveTab === 'import' ? 'true' : 'false'); }
    if (UI.saveTab === 'export') refreshExportView();
    var ta = $('saveImportText');
    if (ta) ta.value = UI.importText;
    validateImportLive();
    var body = $('saveSheetBody');
    if (body) body.scrollTop = 0;
  }

  function openSaveSheet(tab) {
    if (UI.saveSheet) { if (tab) setSaveTab(tab); return; }
    UI.saveSheet = true;
    UI.saveTab = tab === 'import' ? 'import' : 'export';
    var back = $('saveSheetBackdrop'), sheet = $('saveSheet');
    if (back) back.hidden = false;
    if (sheet) sheet.hidden = false;
    var app = $('app');
    if (app) app.classList.add('sheet-open');
    setSaveTab(UI.saveTab);
    /* 포커스를 시트로 옮긴다 — 뒤의 패널 버튼이 Space 로 눌리지 않게 */
    if (sheet && sheet.focus) { try { sheet.focus({ preventScroll: true }); } catch (e) {} }
    /* 모바일 뒤로가기로 시트만 닫히도록 히스토리 한 칸을 쌓는다 */
    try {
      history.pushState({ dsSaveSheet: true }, '');
      sheetHistoryPushed = true;
    } catch (e) { sheetHistoryPushed = false; }
  }

  function closeSaveSheet(fromPop) {
    if (!UI.saveSheet) return;
    UI.saveSheet = false;
    var back = $('saveSheetBackdrop'), sheet = $('saveSheet');
    if (back) back.hidden = true;
    if (sheet) sheet.hidden = true;
    var app = $('app');
    if (app) app.classList.remove('sheet-open');
    if (!fromPop && sheetHistoryPushed) {
      sheetHistoryPushed = false;
      sheetBackPending = true;
      try { history.back(); } catch (e) { sheetBackPending = false; }
    } else {
      sheetHistoryPushed = false;
    }
    if (UI.tab === 'settings') renderPanel(true);
  }

  /* 클립보드 API 실패(모바일 웹뷰·인앱) 시 텍스트 영역을 전체 선택해 두고 execCommand('copy') → 그것도 안 되면 직접 복사 안내 */
  function doCopyExport() {
    var ta = $('saveExportText');
    if (!ta || !ta.value) {
      UI.exportMsg = '내보낼 세이브가 없다 — 시트를 다시 열어 달라';
      UI.exportErr = true;
      renderMsg('exportMsg', UI.exportMsg, true);
      return;
    }
    var text = ta.value;
    var fallback = function () {
      var selected = false;
      try {
        ta.focus();
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        selected = true;
      } catch (e) { selected = false; }
      var ok = false;
      try { ok = !!(document.execCommand && document.execCommand('copy')); } catch (e) { ok = false; }
      if (ok) {
        UI.exportMsg = '복사되었다 (텍스트 영역 폴백)';
        markBackup();
      } else {
        UI.exportMsg = '클립보드를 쓸 수 없다 — 선택된 텍스트 영역을 길게 눌러 직접 복사해 달라';
      }
      UI.exportErr = false;
      renderMsg('exportMsg', UI.exportMsg, false);
      toast(ok ? '복사 완료 (폴백)' : '텍스트 영역을 직접 복사해 주세요');
      return selected;
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        UI.exportMsg = '세이브 JSON을 클립보드에 복사했다';
        UI.exportErr = false;
        markBackup();
        renderMsg('exportMsg', UI.exportMsg, false);
        toast('복사 완료 · 최종 백업 ' + fmtClock(UI.backupAt));
      }).catch(fallback);
    } else {
      fallback();
    }
  }

  /* JSON 파일로 내려받기(Blob + <a download>) */
  function doDownload() {
    var json = buildSaveJson();
    var name = 'dark-story-save-' + fileStamp() + '.json';
    UI.exportText = json;
    UI.exportErr = false;
    var ta = $('saveExportText');
    if (ta) ta.value = json;
    try {
      var blob = new Blob([json], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        if (a.parentNode) a.parentNode.removeChild(a);
        try { URL.revokeObjectURL(url); } catch (e) {}
      }, 0);
      UI.exportMsg = '세이브 파일을 내려받았다: ' + name;
      markBackup();
      renderMsg('exportMsg', UI.exportMsg, false);
      toast('세이브 파일 저장: ' + name);
    } catch (e) {
      UI.exportMsg = '파일 저장을 쓸 수 없다 — [복사]를 이용해 달라';
      UI.exportErr = true;
      renderMsg('exportMsg', UI.exportMsg, true);
      toast('파일 저장 불가 — 텍스트 복사를 이용해 주세요');
    }
  }

  /* 붙여넣은/파일에서 읽은 JSON 문자열을 검증 → 정규화 → 적용. 실패하면 기존 세이브·화면을 전혀 건드리지 않는다.
     Ch.06: 바텀시트 [복원 적용] 이 이 공용 함수를 부른다 — 실시간 검증(inspectSaveInput)과 같은 규칙을 다시 확인하는 이중 가드. */
  function importSaveJson(raw) {
    var info = inspectSaveInput(raw);
    if (!info.ok) {
      setImportStatus(info);
      return false;
    }
    applyState(info.norm);
    resetRuntimeForNewState();
    UI.exportText = '';
    UI.exportMsg = '';
    UI.exportErr = false;
    UI.importText = '';
    var ta = $('saveImportText');
    if (ta) ta.value = '';
    validateImportLive();
    spawn();
    renderAuto();
    renderAll();
    save();
    closeSaveSheet();
    toast('세이브 복원 완료 — Lv.' + S.level + ' · ' + S.gold + ' G · 동료 ' + S.companions.length + '마리');
    return true;
  }

  function applyImportFromSheet() {
    var ta = $('saveImportText');
    return importSaveJson(ta ? ta.value : UI.importText);
  }

  function handleImportFile(file) {
    if (!file) return;
    if (file.size > 1024 * 200) {
      setImportStatus({ ok: false, empty: false, message: '파일이 너무 크다 — 세이브 JSON(보통 수 KB)을 골라 달라', norm: null, preview: null, corrections: [] });
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      UI.importText = String(reader.result || '');
      var ta = $('saveImportText');
      if (ta) ta.value = UI.importText;
      validateImportLive();
    };
    reader.onerror = function () {
      setImportStatus({ ok: false, empty: false, message: '파일을 읽지 못했다. 기존 세이브는 그대로 둔다', norm: null, preview: null, corrections: [] });
    };
    reader.readAsText(file);
  }

  /* 바텀시트 안 [data-act] 클릭 처리 */
  function onSaveSheetClick(e) {
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    if (act === 'copy-export') { doCopyExport(); return; }
    if (act === 'download') { doDownload(); return; }
    if (act === 'import-apply') { applyImportFromSheet(); return; }
    if (act === 'clear-import') {
      UI.importText = '';
      var ta = $('saveImportText');
      if (ta) ta.value = '';
      var fi = $('saveImportFile');
      if (fi) fi.value = '';
      validateImportLive();
      return;
    }
  }

  /* 초기화 2단계 확인 모달 — window.confirm 대신 앱 안 모달(경고 + 확인 체크 + 2차 확인 버튼) */
  function openResetModal() {
    UI.resetModal = true;
    var back = $('modalBackdrop'), m = $('resetModal'), chk = $('resetConfirmCheck'), ok = $('resetConfirmBtn');
    if (chk) chk.checked = false;
    if (ok) ok.disabled = true;
    if (back) back.hidden = false;
    if (m) m.hidden = false;
    var app = $('app');
    if (app) app.classList.add('modal-open');
  }

  function closeResetModal() {
    UI.resetModal = false;
    var back = $('modalBackdrop'), m = $('resetModal');
    if (back) back.hidden = true;
    if (m) m.hidden = true;
    var app = $('app');
    if (app) app.classList.remove('modal-open');
  }

  function confirmReset() {
    var chk = $('resetConfirmCheck');
    if (!chk || !chk.checked) return;   /* 확인 체크 전에는 절대 실행하지 않는다 */
    closeResetModal();
    performReset();
  }

  function performReset() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    S = defaultState();
    applySoundState();   /* Ch.07-B: 초기화 뒤 효과음은 기본값(켜짐) */
    resetRuntimeForNewState();
    UI.exportText = ''; UI.exportMsg = ''; UI.exportErr = false;
    UI.importText = ''; UI.importMsg = ''; UI.importErr = false; UI.importValid = false; UI.importInfo = null;
    pushLog('모든 기록을 지우고 처음부터 시작한다.', 'gold');
    spawn();
    renderAuto();
    renderAll();
    save();
    toast('초기화 완료');
  }

  /* ---------------- 패널 동작 ---------------- */
  function onPanelClick(e) {
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    var id = btn.getAttribute('data-id');

    if (act === 'region') { changeRegion(id); return; }
    if (act === 'equip') { equipItem(id); return; }
    if (act === 'unequip') { unequipItem(id); return; }
    if (act === 'sell') { sellItem(id); return; }
    if (act === 'party') { toggleParty(id); return; }
    if (act === 'promote') { promoteCompanion(id); return; }
    if (act === 'save') { save(true); return; }
    if (act === 'reset') { openResetModal(); return; }   /* Ch.05-B: 2단계 확인 모달 */
    if (act === 'fx-density') { setFxDensity(btn.getAttribute('data-density')); return; }
    if (act === 'sfx-toggle') { toggleSoundMute(); return; }   /* Ch.07-B: 효과음(SFX) 음소거 토글 */
    if (act === 'open-save-sheet') { openSaveSheet('export'); return; }   /* Ch.06: 백업·복원 바텀시트 */
  }

  /* Ch.04-B: 층(지역) 전환 준비 — 이전 전투 대상의 팝업·이펙트·타이머·교전 상태를 모두 비운다 */
  function clearBattleTransient() {
    ['fxLayer', 'popupLayer'].forEach(function (id) {
      var layer = $(id);
      if (layer) layer.innerHTML = '';
    });
    RT.acc.player = 0;
    RT.acc.mon = 0;
    RT.acc.respawn = 0;
    RT.engaged = false;
    RT.compAcc = {};
    RT.captureCd = 0;
    RT.lastTap = 0;
    var monEl = $('monSprite');
    if (monEl) monEl.classList.remove('hit', 'attack', 'spawn');
  }

  function changeRegion(id) {
    var r = regionOf(id);
    if (S.region === r.id) return;
    S.region = r.id;
    S.currentFloor = r.floor;           /* Ch.04-B: 지역과 층 정보를 항상 함께 갱신 */
    clearBattleTransient();             /* 이전 대상의 팝업·이펙트·타이머·교전·포획 쿨타임 초기화 */
    RT.monster = null;
    S.log = [];                         /* 이전 층 대상 이름이 새 층 로그에 남지 않는다 */
    pushLog(r.label + '에 들어섰다.' + (S.level < r.rec ? ' (권장 Lv.' + r.rec + ')' : ''), 'gold');
    spawn();                            /* 새 층 몬스터로 이름·스프라이트·HP 바·타일 배경까지 한 번에 동기화 */
    renderAll();
    save();
    toast(r.label + '으로 이동' + (S.level < r.rec ? ' · 권장 Lv.' + r.rec : ''));
  }

  function equipItem(id) {
    var it = ITEMS[id];
    if (!it || (it.type !== 'weapon' && it.type !== 'armor')) return;
    var slot = it.type;
    var prev = S.equipped[slot];
    if (!removeItem(id, 1)) return;
    S.equipped[slot] = id;
    if (prev) {
      var prevItem = ITEMS[prev];
      if (weightUsed() + prevItem.weight <= MAX_WEIGHT) {
        addItem(prev, 1);
      } else {
        pushLog('무게 초과로 ' + prevItem.name + '을(를) 버렸다', 'warn');
      }
    }
    pushLog(it.name + ' 장착! ' + (it.type === 'weapon' ? '공격력 +' : '방어력 +') + (it.atk || it.def), 'gold');
    var st = stats();
    S.hp = clamp(S.hp, 0, st.maxHp);
    S.mp = clamp(S.mp, 0, st.maxMp);
    renderAll();
    save();
  }

  function unequipItem(slot) {
    var id = S.equipped[slot];
    if (!id) return;
    var it = ITEMS[id];
    if (weightUsed() + it.weight > MAX_WEIGHT) {
      toast('무게가 가득 차 해제할 수 없다');
      return;
    }
    S.equipped[slot] = null;
    addItem(id, 1);
    pushLog(it.name + ' 해제', 'warn');
    var st = stats();
    S.hp = clamp(S.hp, 0, st.maxHp);
    S.mp = clamp(S.mp, 0, st.maxMp);
    renderAll();
    save();
  }

  function sellItem(id) {
    var it = ITEMS[id];
    if (!it) return;
    if (!removeItem(id, 1)) return;
    S.gold += it.sell;
    pushLog(it.name + ' 판매 +' + it.sell + ' 골드', 'gold');
    renderAll();
    save();
  }

  function toggleParty(uid) {
    var idx = S.party.indexOf(uid);
    var c = S.companions.filter(function (x) { return x.uid === uid; })[0];
    if (!c) return;
    var beforeSyn = synergyForState();   /* Ch.07-A: 편성 전후 시너지 변화를 로그로 알린다 */
    if (idx >= 0) {
      S.party.splice(idx, 1);
      pushLog(c.name + '을(를) 파티에서 뺐다');
    } else {
      if (S.party.length >= 2) {
        toast('동행은 최대 2마리까지 가능하다');
        return;
      }
      S.party.push(uid);
      pushLog(c.name + '이(가) 파티에 합류했다 (공격력 보너스 +' + Math.floor(c.atk / 2) + ')', 'cap');
    }
    var afterSyn = synergyForState();
    if (afterSyn.id !== beforeSyn.id) {
      if (afterSyn.active) pushLog('파티 시너지 활성 — ' + afterSyn.badge, 'gold');
      else if (beforeSyn.active) pushLog('파티 시너지 해제', 'warn');
    }
    renderAll();
    save();
  }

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

  /* Ch.05-B: 예전 '한 번 더 누르기' 대신 앱 안 2단계 확인 모달을 연다 */
  function handleReset() {
    openResetModal();
  }

  /* ---------------- 게임 루프 ---------------- */
  function tick() {
    var dt = TICK;

    for (var k in RT.cds) {
      if (RT.cds[k] > 0) RT.cds[k] = Math.max(0, RT.cds[k] - dt);
    }
    if (RT.captureCd > 0) RT.captureCd = Math.max(0, RT.captureCd - dt);

    if (!RT.dead) {
      var st = stats();
      RT.acc.mp += dt;
      if (RT.acc.mp >= MP_REGEN) {
        RT.acc.mp -= MP_REGEN;
        if (S.mp < st.maxMp) S.mp += 1;
      }

      if (RT.monster) {
        /* Ch.08-A: 브레이크 타이머 진행 — 종료되면 게이지 초기화·해제. 브레이크 동안 적 반격 주기는 멈춘다(지연) */
        if (RT.monster.breakMs > 0) {
          RT.monster.breakMs = BreakGauge.advance(RT.monster.breakMs, dt);
          if (RT.monster.breakMs <= 0) endBreak(RT.monster);
        }
        /* Ch.03: 자동 사냥 중이거나 플레이어가 수동 교전한 교전에서만 동료가 공격한다 */
        if (S.auto || RT.engaged) {
          var syn = synergyForState();   /* Ch.07-A: 이번 틱의 시너지 — 주기·공격력·치명 확률을 한 번에 계산 */
          st.party.forEach(function (c) {
            var iv = effectiveCompanionStats(c, syn).intervalMs;   /* Ch.04-A + Ch.07-A: 역할 주기 · 레벨 단축 · 시너지 단축 · 하한 1.8초 */
            var t = (RT.compAcc[c.uid] || 0) + dt;
            if (t >= iv) { t = 0; companionAttack(c, syn); }
            RT.compAcc[c.uid] = t;
          });
        }

        if (RT.monster && S.auto) {
          RT.acc.player += dt;
          if (RT.acc.player >= AUTO_INTERVAL) autoAttack();   /* Ch.04-B: 스킬 우선순위 → 기본 공격 (Ch.08-A: 스탠스 적용) */
        }

        /* Ch.04-B: 자동 포획 — 위 공격으로 HP가 35% 이하가 되면 같은 틱에 그물 1개로 판정(그물 없으면 건너뜀) */
        if (RT.monster && autoCaptureReady()) tryCapture(true);

        if (RT.monster) {
          /* Ch.08-A: 브레이크 중에는 적 반격 주기를 지연한다(타이머 정지) */
          if (!(RT.monster.breakMs > 0)) {
            RT.acc.mon += dt;
            if (RT.acc.mon >= RT.monster.def.interval) monsterAttack();
          }
        }
      } else {
        RT.acc.respawn -= dt;
        if (RT.acc.respawn <= 0) spawn();
      }

      RT.acc.save += dt;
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

  /* ---------------- 초기화 ---------------- */
  function bindEvents() {
    $('battle').addEventListener('click', function (e) {
      /* Ch.05-B: 버튼 · 기록 시트 안은 전투 탭으로 치지 않는다. 기록 창(#battleLog)을 탭하면 전체 기록 시트를 연다 */
      if (e.target.closest('button, #logSheet')) return;
      if (e.target.closest('#battleLog')) { openLogSheet(); return; }
      basicAttack();
    });
    var logClose = $('logSheetClose');
    if (logClose) logClose.addEventListener('click', function () { closeLogSheet(); });
    var logList = $('logSheetList');
    if (logList) logList.addEventListener('scroll', onLogSheetScroll, { passive: true });
    $('autoBtn').addEventListener('click', function () {
      S.auto = !S.auto;
      renderAuto();
      pushLog(S.auto ? '자동 사냥을 켰다.' : '자동 사냥을 껐다. 전투 창을 탭해 직접 공격하자.');
      save();
    });
    $('captureBtn').addEventListener('click', tryCapture);
    /* Ch.07-B: 첫 사용자 제스처(탭·클릭·키)에서 효과음 AudioContext 잠금 해제 — capture 단계라 모든 버튼 처리보다 먼저 돈다 */
    ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(function (evt) {
      document.addEventListener(evt, function () { if (sound) { try { sound.unlock(); } catch (e) {} } }, { capture: true, passive: true });
    });
    $('panelBody').addEventListener('click', onPanelClick);
    /* Ch.08-A: 전술 스탠스 세그먼트(균형 · 보존 · 공세) 클릭 → 즉시 저장·반영 */
    var stanceSeg = $('stanceSeg');
    if (stanceSeg) {
      stanceSeg.addEventListener('click', function (e) {
        var b = e.target.closest('[data-stance]');
        if (!b) return;
        setStance(b.getAttribute('data-stance'));
      });
    }
    /* Ch.06: 세이브 백업·복원 바텀시트 — 클릭 · 입력(실시간 검증) · 파일 선택 */
    var saveSheet = $('saveSheet');
    if (saveSheet) {
      saveSheet.addEventListener('click', onSaveSheetClick);
      saveSheet.addEventListener('input', function (e) {
        if (e.target && e.target.id === 'saveImportText') {
          UI.importText = e.target.value;
          validateImportLive();   /* 입력하는 즉시 스키마 검증 → 미리보기 · 버튼 상태 갱신 */
        }
      });
      saveSheet.addEventListener('change', function (e) {
        if (e.target && e.target.id === 'saveImportFile') handleImportFile(e.target.files && e.target.files[0]);
      });
    }
    var sheetClose = $('saveSheetClose');
    if (sheetClose) sheetClose.addEventListener('click', function () { closeSaveSheet(); });
    var sheetBack = $('saveSheetBackdrop');
    if (sheetBack) sheetBack.addEventListener('click', function (e) { if (e.target === sheetBack) closeSaveSheet(); });
    var tabExport = $('saveTabExport'), tabImport = $('saveTabImport');
    if (tabExport) tabExport.addEventListener('click', function () { setSaveTab('export'); });
    if (tabImport) tabImport.addEventListener('click', function () { setSaveTab('import'); });
    /* Ch.06: 모바일 뒤로가기 — 시트를 열 때 쌓은 히스토리로 돌아오면 시트만 닫는다 */
    window.addEventListener('popstate', function () {
      if (sheetBackPending) { sheetBackPending = false; return; }
      if (UI.saveSheet) { sheetHistoryPushed = false; closeSaveSheet(true); return; }
      if (UI.resetModal) closeResetModal();
    });
    /* Ch.05-B: 초기화 2단계 확인 모달 */
    var back = $('modalBackdrop');
    if (back) back.addEventListener('click', function (e) { if (e.target === back) closeResetModal(); });
    var cancelBtn = $('resetCancelBtn');
    if (cancelBtn) cancelBtn.addEventListener('click', closeResetModal);
    var confirmBtn = $('resetConfirmBtn');
    if (confirmBtn) confirmBtn.addEventListener('click', confirmReset);
    var resetChk = $('resetConfirmCheck');
    if (resetChk) resetChk.addEventListener('change', function () {
      var ok = $('resetConfirmBtn');
      if (ok) ok.disabled = !resetChk.checked;   /* 체크해야만 '모두 지우기' 버튼이 열린다 */
    });
    document.querySelectorAll('#tabbar .tab').forEach(function (t) {
      t.addEventListener('click', function () {
        UI.tab = t.getAttribute('data-tab');
        renderPanel(true);
      });
    });
    document.addEventListener('keydown', function (e) {
      if (UI.resetModal) {
        if (e.code === 'Escape') closeResetModal();
        return;
      }
      if (UI.saveSheet) {
        if (e.code === 'Escape') closeSaveSheet();
        return;   /* 시트가 열려 있으면 Space 로 공격하지 않는다 */
      }
      if (e.code === 'Space') { e.preventDefault(); basicAttack(); }
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) save();
    });
    window.addEventListener('beforeunload', function () { save(); });
  }

  function renderAuto() {
    var btn = $('autoBtn');
    /* Ch.08-UI: 버튼 안에 엠블럼(.auto-ico)이 있으므로 라벨만 갈아 끼운다 — textContent 는 그대로 '자동 사냥 ON/OFF' */
    var label = btn.querySelector('.auto-label');
    var txt = S.auto ? '자동 사냥 ON' : '자동 사냥 OFF';
    if (label) label.textContent = txt;
    else btn.textContent = txt;
    btn.classList.toggle('on', S.auto);
    btn.setAttribute('aria-pressed', S.auto ? 'true' : 'false');
  }

  function init() {
    var restored = load();
    applySoundState();   /* Ch.07-B: 세이브의 soundMuted 를 엔진에 반영(복원 없음 → 기본 켜짐) */
    renderStance();      /* Ch.08-A: 세이브의 tacticalStance(없으면 균형)를 세그먼트·요약에 반영 */
    UI.backupAt = readBackupAt();   /* Ch.06: 마지막 백업 시각 불러오기 */
    document.querySelectorAll('[data-icon]').forEach(function (el) {
      el.innerHTML = DS.spriteSvg(el.getAttribute('data-icon'));
    });
    /* Ch.08-UI: Dock 엠블럼(자동 사냥·포획·스탠스) 인라인 SVG 채우기 */
    document.querySelectorAll('[data-ico]').forEach(function (el) {
      var key = el.getAttribute('data-ico');
      if (DOCK_ICONS[key]) el.innerHTML = DOCK_ICONS[key];
    });
    $('heroSprite').innerHTML = DS.spriteSvg('knight');
    buildSkills();
    bindEvents();
    if (!restored) {
      pushLog('클레이 숲에 발을 들였다. 자동 사냥이 시작된다.', 'gold');
    }
    renderAuto();
    renderAll();
    if (!RT.monster) spawn();
    renderAll();
    setInterval(tick, TICK);
  }

  /* Ch.07-A: 순수 시너지 함수를 DS 에 공개한다 — 게임 규칙의 단일 출처를 단위 테스트·문서 검증에서 그대로 쓴다 */
  DS.getPartySynergy = getPartySynergy;
  DS.effectiveCompanionStats = effectiveCompanionStats;
  DS.SYNERGY_RULES = SYNERGY_RULES;
  DS.COMP_INTERVAL_FLOOR = COMP_INTERVAL_FLOOR;
  DS.COMP_CRIT_CAP = COMP_CRIT_CAP;

  /* Ch.07-B: 효과음 엔진 인스턴스와 규칙 표 공개(테스트·문서 검증용 — DS.sound.stats() · DS.sound.play() 등) */
  DS.sound = sound;
  DS.SOUND_EVENTS = (window.DSSound && window.DSSound.EVENTS) ? window.DSSound.EVENTS : [];
  DS.SOUND_COOLDOWNS = (window.DSSound && window.DSSound.COOLDOWNS) ? window.DSSound.COOLDOWNS : {};
  DS.SOUND_MASTER_VOLUME = (window.DSSound && window.DSSound.MASTER_VOLUME) || 0;

  /* Ch.08-A: 순수 계산 모듈·전술 스탠스 표를 DS 에도 노출(단위 테스트·문서 검증용) */
  DS.Weakness = window.DSWeakness || null;
  DS.BreakGauge = window.DSBreakGauge || null;
  DS.StancePolicy = window.DSStancePolicy || null;
  /* Ch.08-UI: 모션·피드백 플래시 훅 공개(테스트·문서 검증용) */
  DS.stageFlash = stageFlash;
  DS.FLASH_MS = FLASH_MS;
  DS.DOCK_ICONS = DOCK_ICONS;
  DS.STANCE_IDS = (window.DSStancePolicy && window.DSStancePolicy.STANCES) ? window.DSStancePolicy.STANCES.slice() : ['balanced'];
  DS.STANCE_RULES = (window.DSStancePolicy && window.DSStancePolicy.RULES) ? window.DSStancePolicy.RULES : {};

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
