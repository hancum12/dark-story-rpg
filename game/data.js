/* ============================================================
   다크 스토리 RPG — 데이터 정의 (Ch.01)
   ------------------------------------------------------------
   · 이 파일에는 "숫자와 그림"만 담습니다. (스킬, 아이템, 몬스터, 지역, 도트 스프라이트)
   · 게임의 규칙(전투 계산, 저장 등)은 game.js 에 있습니다.
   · 스프라이트는 32×32(아이콘 8×8) 고밀도 글자판을 색으로 칠해 SVG로 그립니다.
     '.' 은 투명, 나머지 글자는 팔레트(pal)의 색을 뜻합니다.
   ============================================================ */
(function (global) {
  'use strict';

  var OUTLINE = '#12101a';

  /* ---------- 도트 스프라이트 (32×32 고밀도 픽셀 아트) ---------- */
  var SPRITES = {
    /* 모험가 기사 — 2등신 투구·붉은 깃털·바이저 눈빛·붉은 망토·검·방패 */
    knight: {
      w: 32, h: 32,
      pal: { P: '#e5584c', p: '#a52f38', e: '#ff8f74', S: '#dde6f2', M: '#9aa8bf', D: '#5b6880', y: '#f4f8ff', G: '#e8be5e', g: '#9a7a2c', C: '#bf3a40', c: '#7e2130', V: '#1a1c2c', E: '#ffb84a', B: '#2b3046', H: '#6d4a30', N: '#2e4a74', n: '#1e3556', w: '#aebbd0', W: '#eef4ff' },
      rows: [
        '..............ooooooo...........',
        '............ooPPePPPPoo.....o...',
        '...........oPPeeeeePPPPoo..oWo..',
        '...........oPPPeeePPPPPPPo.oWo..',
        '...........oSPPPPPPPPPPPPooWwWo.',
        '.........ooyyyyPPPppppppppowwWo.',
        '........oSSyyyyySMMMppppppowwWo.',
        '........oSSyyyyySMMMMMoooooWwWo.',
        '.......oSSSSSSSyyMMMMMMo..oWwWo.',
        '.......ogGGGGGGyyGGGGGGo..oWwWo.',
        '.......oGgGGGGGyyGGGGGgo..oWwWo.',
        '.......oMVVVVVVVVVVVVVVo..oWwWo.',
        '.......oSVMeEEVVVVeEEVVSo.oWwWo.',
        '.......oMVMEEEVVVVEEEVVo..oWwWo.',
        '.......oMVVVVVVVVVVVVVVo..oWwWo.',
        '.....ooSSMMMMMDDDDDDDDDDo.oWwWo.',
        '...ooGGGSSMMMMMDDDDDDDDDMooWwWo.',
        '..oGGyGGGSMMMMMDDDDDDDDDMMoWwWo.',
        '..oGyNNNGGDMSSMMMDDDDDDDDMCWwWo.',
        '.oGgNNGNNGDDSGGgGGGMMDDDDgGGGGGo',
        '.oGNNNGnNGGSSGGGgGGMMMDDDSSGGgGo',
        '.oGNGGGGGGGSSSSGGMDDDMCDMSSMHoo.',
        '.oGNGGGGGGGSSSSGGDDDDDDcDMMHHo..',
        '.oGNNnGnnGGSSSSDDDDDDDDDcccGGo..',
        '.oGGNnGnnGHHHHHGGHHHHHDDCcGGGGo.',
        '..oGNnGnGGHHHHHGGHHHHHDDCCoGGo..',
        '..oGGGNGGDDMMMMMDDDDDDDccCooo...',
        '...ooGGGBDDBBMMMMMDDDBBccco.....',
        '....occBDDDDBBBcBDDDDBBBcco.....',
        '.....ocBBBBBBBBoBBBBBBBBCo......',
        '......ooBBBBBBo.oBBBBBBooco.....',
        '........oooooo...oooooo..o......'
      ]
    },
    /* 슬라임 — 반투명 옥색 젤리, 다단계 청록 음영과 하이라이트, 귀여운 눈 */
    slime: {
      w: 32, h: 32,
      pal: { G: '#7fe6b6', g: '#45b98a', d: '#2a8068', D: '#1c5a4e', h: '#c6ffe4', H: '#ffffff', e: '#102a2a', b: '#ff9fb2', m: '#163834', s: '#a8f5d2' },
      rows: [
        '................................',
        '................................',
        '................................',
        '................................',
        '................................',
        '................................',
        '................................',
        '................................',
        '................................',
        '........oo..oo.o................',
        '......ooHHoohhoGooooo...........',
        '.....oHHHHHhhhGGGGGggoo.........',
        '.....oHHHHHHhhGsGGGGgggo........',
        '......ohHHhhhhGGsGGGggggo.......',
        '.....oGGhhhGGGGGGGGGgghhgo......',
        '....oGGGGGGGGGGGsssssshhggo.....',
        '...ogGGGGGGGGGssssssssssgggo....',
        '...oggGsGGHeGssssssHesssssgo....',
        '...oggggseHeegggggeHeesssggo....',
        '..oggggggeeeegggggeeeessssggo...',
        '..oggggggeeeegggggeeeessssggo...',
        '..ogggggggeeHgmggmgeeHssssggo...',
        '...ogbbbbggddddmmddddgbbbbgo....',
        '..oggggddddddddddddddddddgggo...',
        '..ogggdddddddddddddddddddggggo..',
        '..ogggdddddddddddddddddddggggo..',
        '..ogggdddddddddddddddddddggggo..',
        '...ogdddddddddddddddddddddggo...',
        '...oDDDddddddddddddddddddDDDo...',
        '...oDDDDDDDddddddddddDDDDDDDo...',
        '....oooooooooooDoooooooooooo....',
        '...............o................'
      ]
    },
    /* 독버섯 — 보랏빛 갓과 밝은 반점, 붉게 빛나는 눈 */
    mushroom: {
      w: 32, h: 32,
      pal: { C: '#8f44b8', c: '#5c2579', L: '#c68be8', l: '#f2d6ff', S: '#f0e3c8', s: '#bfa886', h: '#fff8e8', E: '#ff5555', e: '#ffb0a0', d: '#6e5a44', m: '#3a2c22', b: '#ff9db0', w: '#ffffff' },
      rows: [
        '................................',
        '...............o................',
        '..........oooooCooooo...........',
        '.......ooolllLLLLCCCCooo........',
        '......olllllllLLLLCCCCCCo.......',
        '.....olllllllLLLLLLCCCCCCo......',
        '....oLLLLLLLLLLLLLLLCCCCCCo.....',
        '...oLLLLLLLLLLLLLLLlllCCCCCo....',
        '..oCCLLLLLLLLLLLLLClllCCCCCCo...',
        '..oCCCLLLLLLLLLLLCClllCCCCCCo...',
        '..oCCCCllCCLCCCCCCCCCCCCCCCCo...',
        '.oCCCCllllCCCCCCCCCCCCCCCCCCCo..',
        '..oCCCllllCCCCCCCCCCCCCCCCCCo...',
        '..oCCCCllCCCCCccccccclllCCCCo...',
        '..oCCCCCCCCccllccccclllllccCo...',
        '...oCLLLCccccllccccclllllcco....',
        '...oCLLLCccccllcccccclllcccco...',
        '...oCCCCCccccccccccccccccccco...',
        '...oCCCCCccccccccccccccccccco...',
        '...occcccccccccccccccccccccco...',
        '....ooooooccccccccccccoooooo....',
        '.........ohEEEhSsEEEsSo.........',
        '......oo.ohEwEhssEwEssooo.......',
        '.....oSSoohEEehssEeEssoSSo......',
        '....oShSSbbEEmSssEmEbbShSSo.....',
        '.....oSSobbSSSssssssbboSSo......',
        '......oo.oSSSSSmmsssssooo.......',
        '.........oSSSSmssmsssso.........',
        '........ossddSSsssssddo.........',
        '.......oddddddSSsddddddo........',
        '........oddddoooooddddo.........',
        '.........oooo.....oooo..........'
      ]
    },
    /* 숲 늑대 — 푸른 회색 털, 뾰족 귀, 노란 눈, 복슬 가슴털 */
    wolf: {
      w: 32, h: 32,
      pal: { W: '#7f8ca0', w: '#a9b6ca', d: '#556074', D: '#39424f', L: '#d6dee9', G: '#f2c84b', g: '#b98a22', e: '#1a1e28', P: '#3a404e', n: '#1b1e26', r: '#c96a6a' },
      rows: [
        '................................',
        '....ooooooo..........ooooooo....',
        '...oWWWWWWWo........oWWWWWWWo...',
        '...oWWWwWWWo...o....oWWWwWWWo...',
        '....oWPPWWoooooWoooo.oWWPPWo....',
        '....oWPPWwowwwwWWWWWooWWPPWo....',
        '.....oWwwwwwwwwwwWWWWWoPPWo.....',
        '.....oWwwwwwwwwwwWWWWWWPPWo.....',
        '......owwwwwwwwwwwWWWWWoWo......',
        '......owwddwwwwwwWWWddWWWo......',
        '......owwGGdwwwwwWWdGGWWo.......',
        '.....oWWWGweGwwWWWGweGWWWo......',
        '.....oWWWGGeGWWWWWGGeGWWWo......',
        '.....oWWWGGeWWLLLddGeGddWo......',
        '.....ooWWWWWLLLnnLLdddddo.o.....',
        '....oWoWWWWLLLLnnLLLddddooWo....',
        '...oWwooWWWLLLLLLLLLdddo.owWo...',
        '....oo.oWWWLLLnnnnLLdddooowwo...',
        '........oWWWLWWnnWLdddooddwwwo..',
        '........oWWWWWWWWWddddoddwwwwo..',
        '.......oWWWWLLLWLdddddddWwwwwo..',
        '.......oWWWLLLLLLLLLdWWWWWwwWo..',
        '......oWWWWLLLLLLLLLWWWWWWWWWo..',
        '......oWWWWLLLLLLLLLddddWdddWo..',
        '......oWWWWLLLLLLLLLdddddddddo..',
        '......oWWWWLLLLwLLLLddddddddo...',
        '.......oWWWWLwwwwwLdddddddddo...',
        '.......oWWwwwwwwwwwwwddodddo....',
        '........owwwwwwwwwwwwwo.ooo.....',
        '........oLdLdLWwdLdLdLo.........',
        '........oLLLLLWWdLLLLLo.........',
        '.........ooooooooooooo..........'
      ]
    },
    /* 머드 골렘 — 점토 거인, 갈라진 틈으로 금빛, 이끼 */
    mudgolem: {
      w: 32, h: 32,
      pal: { R: '#8f6f4c', r: '#604a32', d: '#3e2e20', h: '#c29b6b', H: '#dfba8a', G: '#f0a53c', e: '#ffe08a', E: '#ffbf55', M: '#4f7d45', m: '#33582f', s: '#a9b0a0' },
      rows: [
        '......ooo............ooo........',
        '.....orrro..........orhho.......',
        '.....orhho.....o...orhrrro......',
        '....orhrrroooooRoooorrrrro......',
        '....orrrrroMMhRRdRRrrrrrrro.....',
        '...orrrrrmMdMHHHRRRrrrrrrro.....',
        '...orrrrrrrHHHHHhRrdrrrrrrro....',
        '....oooohhhhhhhhhRrrrrrrrrro....',
        '.....odhhhhhhhhhhRRRMMMModo.....',
        '......odhhhhhhhhhRRRMMMMdo......',
        '.....oRGhhEEEhhhRREEERRRGo......',
        '.....oRRdEeEEERRREeEEERdRo......',
        '.....oRRdEEeeERRrEEeeErdRo......',
        '......oRRREEERRrrrEEErrro.......',
        '......oRdRRRRdRrrrdrrrrdo.......',
        '.......oRdRRRRrrrrrrrrdo........',
        '...oooooRRRRddRrrdddrrro.oooo...',
        '..orrrRooRRRRrrrrrrrrro.orrrro..',
        '.orhhrrRhhhRrrdrrdrrrrrorrhhrro.',
        '.orrrrrhhhhhhrrrrrRRRRRRRrrrrho.',
        'oRhhrhhhhhhhhhehhRRRRRRRRhrrhhRo',
        'oRhhhhhhhhhhhhhehhRRRRRRRhhhhhRo',
        'oRRRRRRhhhhhhhhhGRRRRRRRRRRRRRRo',
        'oRRRRRRhhhhhhhherrrrrrrrRrRRRRRo',
        'oRRRrrRRhhhhhherrrrrrrrrrrrrRRRo',
        '.oRrrrRRRhhhhGrrrrrrrrrrrrrrrRo.',
        '..orrrrRRRRRRreGrrrrrrrrrrrrro..',
        '...orrrRRRRRRRrrGrrrrrrrorrro...',
        '....ooooRRRRRRrrrrrrrrrroooo....',
        '.......oddRRRRRRrrrrrrrro.......',
        '......odddddRRRRRRRdddddo.......',
        '.......oodddooooooodddoo........'
      ]
    },
    /* 운디네 정령 — 물결 머리, 금빛 머리띠, 옥빛 몸과 물방울 */
    undine: {
      w: 32, h: 32,
      pal: { A: '#8fe0ff', a: '#43a4d6', d: '#22648c', D: '#173f5e', h: '#e6fbff', H: '#ffffff', G: '#e8be5e', g: '#9a7a2c', e: '#183b58', b: '#ffa8c0', C: '#6ff0ff' },
      rows: [
        '................................',
        '................................',
        '...............o................',
        '..........oooooaooooo...........',
        '.........oaaaaaaaaaaao..........',
        '.......ooahhahAAAAaaaaoo........',
        '......oahhhhhhhhAaaaaaaao.......',
        '.....oaaaahhaahhaaaaaaaaao......',
        '.....oaaaGGGGGGCCGGGGGGaao......',
        '....oaaaGGgGGGGCCGGGGgGGaao.....',
        '..ooaaaahhhhhhhhhAAAAAAaaaao....',
        '.oCoAAaaAhHeeAAAAAeHeAAaAAao....',
        'oCCCAAaaAeHeeAAAAAeHeeAaAAaaoo..',
        'oCCCAAaaAeeeeAAAAAeeeedaAAaaCCo.',
        '.oCaaaaaAAeeHAAAAAeeeHdaaaaaCCo.',
        '..oaaaabbAAAAAAAAAAAAdbbaaaaCCo.',
        '.oaaaaabbAAAAAAeeAAAAdbbaaaaao..',
        '.oaaaaaaaAAAAAAAAAAAdddaaaaaaao.',
        '.oaaaaaaaaaAAAAAAAdddddaaaaaaao.',
        '.oaaaaahaaaaAAAAAdddddaahaaaaao.',
        '.oaaaaaaaaaAAAAAaaaaaaaaaaaaaao.',
        '.oaaaaaooaaAAAAAaaaaaaooaaaaaao.',
        '.oaaaaao.oAAAAAAAaaaao.oaaaaaao.',
        '.oaddaao.oaAAAAAaaaaao..oadddo..',
        '.oddddo..oaAAAAddddddo..odddddo.',
        'oddddddo.oaaaAdddddddo..odddddo.',
        '.oddddo...oaaaddddddo...odddddo.',
        '..oddo....oaaaddddddo....odddo..',
        '...oo......oaaaaaado......ooo...',
        '..oCo......oaaaaaao........oCo..',
        '...oCo.....oaaaAAao.......oCAo..',
        '....o.......oooooo.........oo...'
      ]
    },
    /* 산호 게 — 주황 껍질, 집게발, 꼬마 눈 */
    crab: {
      w: 32, h: 32,
      pal: { R: '#e6653f', r: '#a83f24', d: '#6e2614', h: '#ffa878', H: '#ffd0b0', L: '#ff8a5a', W: '#f4efe2', e: '#1a1418', m: '#5a1c10', b: '#ffc2a0' },
      rows: [
        '................................',
        '................................',
        '................................',
        '................................',
        '.ooo....oooo.......oo.oo....ooo.',
        'oRHRo..oHRWWo.....oWWoRHo..oRHRo',
        'oRhHo..oRWWwWo...oWWwWRho..oHRRo',
        'ohhho..oRWeeWo...oWeeWhho..oRRRo',
        'orRRRooRRWeeWo...oWeeWRRRooRRRro',
        'RRRRRooRRRWWRoooo.oWWrRRRooRRRRR',
        'RRRRRdorRRoRRohHhooRRoRRRodrrrRR',
        'oRRrrrhhHhohhhhhhRRRRohHRrrrrrro',
        'oRRrrrhhhhHHHhhhhRRRRhhhhrrrrrro',
        '.oRRRrhHHHHHHhhhhhRRRRhhRRRrrro.',
        '..oRRRhhhhhhhhhhhhRRRRRRRRRRoo..',
        '..oRRRhhhhhhhhhhhhRRRRRRRRRRo...',
        '..oRRRRhhhhhhhhhhRRRRRRRRRRRo...',
        '..oRRRRRRRhhhhRRRRRRRRRRRRRRo...',
        '..oRRRRRRRRRRRRrrrrrrrrRRRRRo...',
        '..oRRRRRRRRRrbbbbbrrrrrrrrRRo...',
        '...oRRRRRRRrbbbbbbbbrrrrrrro....',
        '....ooRRRRRbbbmbbmbbrrrrroo.....',
        '.....oRRRRRrbbbmmbbrrrrrro......',
        '.....ooRRRRrdbbbbbdrrrrro.o.....',
        '....oroooRdddddddddddrooooro....',
        '...oroorooodddddddddoo.orooro...',
        '..orooro.orooooooooooro.orooro..',
        '.oRRooro.oro........oro.orooRRo.',
        '..oooro.oro..........oro.orooo..',
        '....odo.oro..........oro.odo....',
        '.....o..oRRo........oRRo..o.....',
        '.........oo..........oo.........'
      ]
    },
    /* 심연 해마 — 보랏빛 몸, 청록 발광 점과 지느러미, 말린 꼬리 */
    seahorse: {
      w: 32, h: 32,
      pal: { P: '#9b6cf0', p: '#5f36b0', d: '#3d2180', h: '#d9c8ff', H: '#f2eaff', w: '#ffffff', G: '#7fe3e0', g: '#3fc0c0', e: '#191430', E: '#ffffff', F: '#5fd8e4', f: '#2f95b0', s: '#c9b0ff', b: '#ffa8c8' },
      rows: [
        '................................',
        '....................o...........',
        '............ooooo.ooGoo.........',
        '..........ooPPPPPoGFGGGo........',
        '.........oHhhhPPFFFFGGGo........',
        '........oHHHhhhPPPFFGGGGo.......',
        '.......ohHHhhhhhPPFFFooo........',
        '.......ohhhhEhhhPPPPPo..........',
        '...ooooPhhhEeEhPPPPPPPo.........',
        '..oPhhhhPhEeEeEPPPPPPPo.........',
        '.oPPhhhhPPEeeeEPpppppPo.........',
        'oPsssPPPPPPEeePpppppppo.........',
        'osdpppppPbbPPPpppppppo..........',
        '.odpppppPbbPPPppppppppoo........',
        '..odoooooPPPPPpppppppppGo.......',
        '...o...oFsPPPPPppppoppGFFo......',
        '......oFFFpGgPPPpppppGGFGo......',
        '......oFGFssppppPPPPFGFFFo......',
        '......oFFFppsssPPPPPFFFFFo......',
        '......oFFFsspGgppppPFFFFFo......',
        '.......oFpppssspppppoFFFo.......',
        '.......oPsssppppppppoooo........',
        '.......oPppGgspppppGgPoo........',
        '........oPPspppppppppPPPo.......',
        '........opppPPGgpppppPPPo.......',
        '.........oPPppppppopPPPPPo......',
        '..........opPPPPpooppPGgPo......',
        '..........oPpppppppdpppPo.......',
        '..........oPPPPPpGgppppo........',
        '...........ooPPPppppppo.........',
        '.............oooPPpppo..........',
        '................ooooo...........'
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
    /* Ch.04-A: 포획 그물 아이콘 (그물망) */
    'i-net': {
      w: 8, h: 8, pal: { A: '#d4a84b', B: '#8a6b25' },
      rows: ['oooooooo', 'oAoAoAAo', 'oAoAoAAo', 'oBBBBBBo', 'oAoAoAAo', 'oAoAoAAo', 'oooooooo', '........']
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
    /* Ch.04-A: 포획 아이템 — 가방에 있으면 골드보다 먼저 소모된다 */
    capture_net: { id: 'capture_net', name: '포획 그물', type: 'capture', weight: 1, sell: 12, desc: '몬스터에게 던져 포획을 시도한다. 가방에 있으면 골드보다 먼저 소모된다' },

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
    /* Ch.04-A: role — atk(공격형 · 2.6초 축) / spd(속도형 · 3.3초 축) */
    slime: {
      id: 'slime', name: '슬라임', sprite: 'slime', hp: 45, atk: 5, def: 0, exp: 15, gold: 10,
      interval: 2100, capture: 0.5, role: 'atk',
      drops: [{ id: 'slime_jelly', chance: 0.6 }, { id: 'capture_net', chance: 0.12 }]
    },
    mushroom: {
      id: 'mushroom', name: '독버섯', sprite: 'mushroom', hp: 62, atk: 7, def: 1, exp: 22, gold: 14,
      interval: 2000, capture: 0.45, role: 'atk',
      drops: [{ id: 'bog_spore', chance: 0.55 }, { id: 'slime_jelly', chance: 0.15 }, { id: 'capture_net', chance: 0.10 }]
    },
    wolf: {
      id: 'wolf', name: '숲 늑대', sprite: 'wolf', hp: 88, atk: 11, def: 2, exp: 34, gold: 20,
      interval: 1800, capture: 0.34, role: 'spd',
      drops: [{ id: 'wolf_fang', chance: 0.5 }, { id: 'capture_net', chance: 0.14 }]
    },
    mudgolem: {
      id: 'mudgolem', name: '머드 골렘', sprite: 'mudgolem', hp: 145, atk: 15, def: 3, exp: 55, gold: 35,
      interval: 2400, capture: 0.22, elite: true, role: 'atk',
      drops: [{ id: 'clay_core', chance: 0.45 }, { id: 'clay_blade', chance: 0.12 }, { id: 'capture_net', chance: 0.20 }]
    },
    crab: {
      id: 'crab', name: '산호 게', sprite: 'crab', hp: 100, atk: 13, def: 3, exp: 40, gold: 26,
      interval: 1900, capture: 0.35, role: 'atk',
      drops: [{ id: 'coral_shard', chance: 0.5 }, { id: 'coral_mail', chance: 0.1 }, { id: 'capture_net', chance: 0.12 }]
    },
    undine: {
      id: 'undine', name: '운디네 정령', sprite: 'undine', hp: 125, atk: 18, def: 2, exp: 60, gold: 38,
      interval: 1800, capture: 0.3, role: 'spd',
      drops: [{ id: 'undine_tear', chance: 0.45 }, { id: 'tide_sword', chance: 0.1 }, { id: 'capture_net', chance: 0.14 }]
    },
    seahorse: {
      id: 'seahorse', name: '심연 해마', sprite: 'seahorse', hp: 175, atk: 24, def: 4, exp: 90, gold: 55,
      interval: 2000, capture: 0.24, elite: true, role: 'spd',
      drops: [{ id: 'abyss_scale', chance: 0.5 }, { id: 'abyss_mail', chance: 0.08 }, { id: 'capture_net', chance: 0.20 }]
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
