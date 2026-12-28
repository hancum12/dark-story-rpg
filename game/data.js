/* ============================================================
   다크 스토리 RPG — 데이터 정의 (Ch.01)
   ------------------------------------------------------------
   · 이 파일에는 "숫자와 그림"만 담습니다. (스킬, 아이템, 몬스터, 지역, 도트 스프라이트)
   · 게임의 규칙(전투 계산, 저장 등)은 game.js 에 있습니다.
   · 스프라이트는 16×16(아이콘 8×8) 글자판을 색으로 칠해 SVG로 그립니다.
     '.' 은 투명, 나머지 글자는 팔레트(pal)의 색을 뜻합니다.
   ============================================================ */
(function (global) {
  'use strict';

  var OUTLINE = '#12101a';

  /* ---------- 도트 스프라이트 ---------- */
  var SPRITES = {
    /* 모험가 기사 — 투구 깃털, 금색 장식, 크림슨 망토 */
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
    },
    /* 슬라임 — 반투명 옥색 젤리 */
    slime: {
      w: 16, h: 16, pal: { G: '#7fe3b0', g: '#45b07c', d: '#25795a', h: '#c6ffe4', e: '#123028' },
      rows: [
        '................',
        '................',
        '......oooo......',
        '....oohhGGoo....',
        '...ohhGGGGGGo...',
        '..ohhGGGGGGGGo..',
        '..ohGGGGGGGGGo..',
        '.ohGGGGGGGGGGGo.',
        '.oGGeeGGGGeeGGo.',
        '.oGGeeGGGGeeGGo.',
        '.oGGGGGGGGGGGGo.',
        '.oGGGGGGGGGGGGo.',
        '..oGGGGGGGGGGo..',
        '..oGGGGGGGGGGo..',
        '...oooooooooo...',
        '................'
      ]
    },
    /* 머드 골렘 — 점토 거인, 갈라진 틈으로 금빛 */
    mudgolem: {
      w: 16, h: 16, pal: { R: '#8a6b4a', r: '#5e4630', d: '#3a2a1c', h: '#b08a5f', G: '#f0a53c', e: '#ffd27a' },
      rows: [
        '................',
        '.....oooooo.....',
        '....oRRRRRRo....',
        '...oRhRRRRhRo...',
        '...oRGoRRGoRo...',
        '...oRRRRRRRRo...',
        '....orrrrrro....',
        '..ooRRrrrrRRoo..',
        '.oRRhRrrrrRhRRo.',
        '.oRRRrrGGrrRRRo.',
        '.oRRRrrGGrrRRRo.',
        '.oRRrrrrrrrrRRo.',
        '..orrrooorrro...',
        '...orroo.orro...',
        '...orro...orro..',
        '..oddo.....oddo.'
      ]
    },
    /* 독버섯 — 보랏빛 갓, 붉게 빛나는 눈 */
    mushroom: {
      w: 16, h: 16, pal: { C: '#8a3fb0', c: '#5e2680', L: '#f2d6ff', S: '#e8d9c0', s: '#b8a68a', e: '#ff5f5f' },
      rows: [
        '................',
        '......oooo......',
        '....ooCCCCoo....',
        '...oCLCCCLCCo...',
        '..oCLCCCCCCCCo..',
        '..oCCCCCCCCCCo..',
        '..oCCCCLCCCCCo..',
        '...occcccccco...',
        '....oosSSsoo....',
        '.....oSSSSo.....',
        '.....oeSSeo.....',
        '.....oeSSeo.....',
        '.....oSSSSo.....',
        '....oosSSsoo....',
        '...oSSSSSSSSo...',
        '...oooooooooo...'
      ]
    },
    /* 숲 늑대 — 푸른 회색 털, 노란 눈 */
    wolf: {
      w: 16, h: 16, pal: { W: '#7c8798', w: '#4b5566', d: '#2b3340', G: '#f0c14b', R: '#a63a3a' },
      rows: [
        '................',
        '.oo..........oo.',
        '.oWo........oWo.',
        '.oWWo......oWWo.',
        '.oWWWWooooWWWWo.',
        '.oWWWWWWWWWWWWo.',
        '.oWWGWWWWWWGWWo.',
        '.oWWWWWWWWWWWWo.',
        '.oWWWWddddWWWWo.',
        '.oWWWdWWWWdWWWo.',
        '..oWWWWddWWWWo..',
        '...oWWWWWWWWo...',
        '..oWWWWWWWWWWo..',
        '.oWWWo....oWWWo.',
        '.owwo......owwo.',
        '..oo........oo..'
      ]
    },
    /* 운디네 정령 — 물결 머리, 옥빛 몸 */
    undine: {
      w: 16, h: 16, pal: { A: '#8fdcff', a: '#3f9fd0', d: '#1e5f86', h: '#e6fbff', G: '#d4a84b' },
      rows: [
        '................',
        '......oooo......',
        '.....ohhAAho....',
        '....ohAAAAAAo...',
        '....oAeAAeAAo...',
        '....oAAAAAAAo...',
        '.....oaAAao.....',
        '...ooaAAAAaoo...',
        '..ohAAaAAaAAho..',
        '..oAAaAAAAaAAo..',
        '..oAaaAAAAaaAo..',
        '...oaAAAAAAao...',
        '....oaaAAaao....',
        '...oAaao.oAaao..',
        '..oAao....oaAo..',
        '..oo........oo..'
      ]
    },
    /* 산호 게 — 주황 껍질, 집게발 */
    crab: {
      w: 16, h: 16, pal: { R: '#e2623c', r: '#a83f24', d: '#6e2614', h: '#ffb489' },
      rows: [
        '................',
        '................',
        '.oo..........oo.',
        'oRRo........oRRo',
        'oRRRo......oRRRo',
        'oRRRRo....oRRRRo',
        '.oRRRRooooRRRRo.',
        '..oRRRRRRRRRRo..',
        '..oRReeRRReeRo..',
        '..oRRRRddRRRRo..',
        '..oRRRRRRRRRRo..',
        '...orrrrrrrro...',
        '....oooooooo....',
        '..oo..o..o..oo..',
        '.oRo..o..o..oRo.',
        '.oo..oo..oo..oo.'
      ]
    },
    /* 심연 해마 — 보랏빛 몸, 청록 발광 점 */
    seahorse: {
      w: 16, h: 16, pal: { P: '#9b6cf0', p: '#5f36b0', G: '#7fe3e0', h: '#dcd0ff' },
      rows: [
        '................',
        '....ooo.........',
        '...oPPPo........',
        '..oPPPPPoo......',
        '.ooPPPPPPPo.....',
        'oPoPPpPPPPo.....',
        '.oPPpPPPPPGo....',
        '..oPpPPPPGGo....',
        '...oPPPPPPo.....',
        '...oPPpPPPo.....',
        '...oPpPPPPo.....',
        '....oPPPpPo.....',
        '....oPPPPPo.....',
        '..ooPPPPPPo.....',
        '.oPPPPPPPo......',
        '..ooooooo.......'
      ]
    },

    /* ---------- 작은 아이콘 (8×8) ---------- */
    'i-sword': {
      w: 8, h: 8, pal: { A: '#d4a84b', B: '#8a6b25' },
      rows: ['..ooo...', '..oAo...', '..oAo...', '..oAo...', 'ooooooo.', '.oBBBo..', '..oBo...', '..ooo...']
    },
    'i-bag': {
      w: 8, h: 8, pal: { A: '#d4a84b', B: '#8a6b25' },
      rows: ['..oooo..', '.oA..Ao.', 'oAAAAAAo', 'oABBBBAo', 'oAAAAAAo', 'oABBBBAo', 'oAAAAAAo', '.oooooo.']
    },
    'i-heart': {
      w: 8, h: 8, pal: { A: '#d4a84b' },
      rows: ['.AA..AA.', 'AAAAAAAA', 'AAAAAAAA', 'AAAAAAAA', '.AAAAAA.', '..AAAA..', '...AA...', '........']
    },
    'i-shield': {
      w: 8, h: 8, pal: { A: '#d4a84b', B: '#8a6b25' },
      rows: ['oooooooo', 'oAAAAAAo', 'oAAAAAAo', 'oAABBAAo', '.oAAAAo.', '.oAAAAo.', '..oAAo..', '...oo...']
    },
    'i-gem': {
      w: 8, h: 8, pal: { A: '#d4a84b', a: '#f6e2a8' },
      rows: ['........', '..oooo..', '.oAAAAo.', 'oAaaAAo.', 'oAaaAAo.', '.oAAAAo.', '..oAAo..', '...oo...']
    },
    'i-gear': {
      w: 8, h: 8, pal: { A: '#d4a84b' },
      rows: ['..o..o..', '.ooAAoo.', 'oAAAAAAo', '.AA..AA.', '.AA..AA.', 'oAAAAAAo', '.ooAAoo.', '..o..o..']
    }
  };

  /**
   * 글자판 → SVG 문자열
   * 같은 색이 이어지는 구간은 <rect> 하나로 합쳐서 DOM을 가볍게 유지합니다.
   */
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

  /* ---------- 스킬 (하단 퀵슬롯 3칸) ---------- */
  var SKILLS = [
    { id: 'strike', name: '강타', mp: 8, cd: 4000, type: 'damage', mult: 2.2, desc: '묵직한 일격으로 공격력의 2.2배 피해' },
    { id: 'flame', name: '화염 베기', mp: 15, cd: 8000, type: 'damage', mult: 3.2, desc: '불꽃을 두른 베기, 공격력의 3.2배 피해' },
    { id: 'heal', name: '치유의 숨결', mp: 12, cd: 10000, type: 'heal', heal: 0.35, desc: '최대 HP의 35%를 회복' }
  ];

  /* ---------- 룬워드 (장비에 붙은 스킬) ---------- */
  var RUNEWORDS = {
    flame_mark: { id: 'flame_mark', name: '룬워드 · 불꽃 각인', desc: '화염 베기 피해 +25%', fx: { fire: 0.25 } },
    hunter_eye: { id: 'hunter_eye', name: '룬워드 · 사냥꾼의 눈', desc: '치명타 확률 +10%', fx: { crit: 0.1 } },
    iron_ward: { id: 'iron_ward', name: '룬워드 · 무쇠 수호', desc: '받는 피해 -15%', fx: { guard: 0.15 } },
    life_bloom: { id: 'life_bloom', name: '룬워드 · 생명의 꽃', desc: '치유의 숨결 회복량 +40%', fx: { heal: 0.4 } }
  };

  /* ---------- 아이템 ---------- */
  var ITEMS = {
    /* 재료 */
    slime_jelly: { id: 'slime_jelly', name: '슬라임 점액', type: 'material', weight: 2, sell: 4, desc: '말랑하고 미끌거리는 젤리 조각' },
    bog_spore: { id: 'bog_spore', name: '독버섯 포자', type: 'material', weight: 1, sell: 6, desc: '숨을 막히게 하는 보랏빛 가루' },
    wolf_fang: { id: 'wolf_fang', name: '늑대 송곳니', type: 'material', weight: 2, sell: 9, desc: '아직 따뜻한 날카로운 이빨' },
    clay_core: { id: 'clay_core', name: '점토 심장', type: 'material', weight: 6, sell: 25, desc: '골렘의 몸속에서 맥동하던 핵' },
    coral_shard: { id: 'coral_shard', name: '산호 파편', type: 'material', weight: 3, sell: 12, desc: '깨진 산호의 뾰족한 조각' },
    undine_tear: { id: 'undine_tear', name: '운디네의 눈물', type: 'material', weight: 1, sell: 22, desc: '물속에서도 마르지 않는 방울' },
    abyss_scale: { id: 'abyss_scale', name: '심연 비늘', type: 'material', weight: 4, sell: 30, desc: '빛을 삼키는 짙보라 비늘' },

    /* 무기 */
    rusty_sword: { id: 'rusty_sword', name: '녹슨 장검', type: 'weapon', weight: 6, sell: 15, atk: 3, desc: '손잡이에 흙이 굳어 있다' },
    clay_blade: { id: 'clay_blade', name: '클레이메어', type: 'weapon', weight: 9, sell: 70, atk: 8, runeword: 'flame_mark', desc: '골렘의 핵으로 벼린 검' },
    tide_sword: { id: 'tide_sword', name: '조류검', type: 'weapon', weight: 8, sell: 120, atk: 13, runeword: 'hunter_eye', desc: '파도 소리가 검날을 타고 흐른다' },

    /* 방어구 */
    leather_vest: { id: 'leather_vest', name: '가죽 웃옷', type: 'armor', weight: 5, sell: 12, def: 1, desc: '누가 입었는지 모를 낡은 옷' },
    coral_mail: { id: 'coral_mail', name: '산호 갑주', type: 'armor', weight: 10, sell: 90, def: 5, runeword: 'iron_ward', desc: '산호를 엮어 만든 단단한 껍질' },
    abyss_mail: { id: 'abyss_mail', name: '심연 비늘갑', type: 'armor', weight: 12, sell: 150, def: 8, runeword: 'life_bloom', desc: '해마의 비늘을 이어 붙인 갑옷' }
  };

  /* ---------- 몬스터 ---------- */
  var MONSTERS = {
    slime: {
      id: 'slime', name: '슬라임', sprite: 'slime', hp: 45, atk: 5, def: 0, exp: 15, gold: 10,
      interval: 2100, capture: 0.5,
      drops: [{ id: 'slime_jelly', chance: 0.6 }]
    },
    mushroom: {
      id: 'mushroom', name: '독버섯', sprite: 'mushroom', hp: 62, atk: 7, def: 1, exp: 22, gold: 14,
      interval: 2000, capture: 0.45,
      drops: [{ id: 'bog_spore', chance: 0.55 }, { id: 'slime_jelly', chance: 0.15 }]
    },
    wolf: {
      id: 'wolf', name: '숲 늑대', sprite: 'wolf', hp: 88, atk: 11, def: 2, exp: 34, gold: 20,
      interval: 1800, capture: 0.34,
      drops: [{ id: 'wolf_fang', chance: 0.5 }]
    },
    mudgolem: {
      id: 'mudgolem', name: '머드 골렘', sprite: 'mudgolem', hp: 145, atk: 15, def: 3, exp: 55, gold: 35,
      interval: 2400, capture: 0.22, elite: true,
      drops: [{ id: 'clay_core', chance: 0.45 }, { id: 'clay_blade', chance: 0.12 }]
    },
    crab: {
      id: 'crab', name: '산호 게', sprite: 'crab', hp: 100, atk: 13, def: 3, exp: 40, gold: 26,
      interval: 1900, capture: 0.35,
      drops: [{ id: 'coral_shard', chance: 0.5 }, { id: 'coral_mail', chance: 0.1 }]
    },
    undine: {
      id: 'undine', name: '운디네 정령', sprite: 'undine', hp: 125, atk: 18, def: 2, exp: 60, gold: 38,
      interval: 1800, capture: 0.3,
      drops: [{ id: 'undine_tear', chance: 0.45 }, { id: 'tide_sword', chance: 0.1 }]
    },
    seahorse: {
      id: 'seahorse', name: '심연 해마', sprite: 'seahorse', hp: 175, atk: 24, def: 4, exp: 90, gold: 55,
      interval: 2000, capture: 0.24, elite: true,
      drops: [{ id: 'abyss_scale', chance: 0.5 }, { id: 'abyss_mail', chance: 0.08 }]
    }
  };

  /* ---------- 지역 ---------- */
  var REGIONS = [
    {
      id: 'clay-forest', floor: 1, name: '클레이 숲', label: '클레이 숲 - 1층',
      rec: 1, desc: '축축한 점토와 이끼가 뒤덮인 숲. 첫 사냥터.',
      spawn: [{ id: 'slime', weight: 44 }, { id: 'mushroom', weight: 30 }, { id: 'wolf', weight: 20 }, { id: 'mudgolem', weight: 6 }]
    },
    {
      id: 'undine-coast', floor: 2, name: '운디네 해안', label: '운디네 해안 - 2층',
      rec: 5, desc: '물안개가 짙게 깔린 해안. 발밑이 미끄럽다.',
      spawn: [{ id: 'crab', weight: 45 }, { id: 'undine', weight: 35 }, { id: 'seahorse', weight: 20 }]
    }
  ];

  global.DS = {
    SAVE_KEY: 'dark_story_rpg_save_v1',
    MAX_WEIGHT: 100,
    SPRITES: SPRITES,
    spriteSvg: spriteSvg,
    SKILLS: SKILLS,
    RUNEWORDS: RUNEWORDS,
    ITEMS: ITEMS,
    MONSTERS: MONSTERS,
    REGIONS: REGIONS
  };
})(window);
