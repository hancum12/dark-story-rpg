/* ============================================================
   다크 스토리 RPG — 효과음(SFX) 엔진 (Ch.07-B)
   ------------------------------------------------------------
   · 외부 MP3/WAV 없이 Web Audio API 로 그 자리에서 합성한다.
   · 첫 사용자 제스처(unlock)에서 AudioContext 를 만들고 resume() 한다.
   · 미초기화 · suspended · 미지원 환경, 음소거 상태에서는 예외 없이 조용히 건너뛴다
     (전투 틱·자동 사냥은 소리 때문에 절대 막히지 않는다).
   · 이벤트별 최소 간격(쿨다운)으로 빠른 연속 타격에도 소리가 찢어지지 않게 한다.
   · master GainNode 하나로 볼륨·음소거를 즉시 반영한다(재생 중인 꼬리음까지 바로 차단).
   · Math.random() 을 쓰지 않는다 — 노이즈도 고정 씨앗 LCG 로 만들어
     게임의 난수 흐름(치명타·포획 판정)을 건드리지 않는다.
   ============================================================ */
(function (global) {
  'use strict';

  var SOUND_MASTER_VOLUME = 0.45;   // 마스터 GainNode 기본 볼륨(0~1)

  /* 효과음 이벤트 9종 — play(name) 에 넘길 수 있는 이름
     Ch.08-A: break_hit(약점/브레이크 타격 · >=100ms) · break_stun(브레이크 발동 · >=200ms) 추가 */
  var SOUND_EVENTS = ['hit', 'crit', 'capture_ok', 'capture_fail', 'level_up', 'heal', 'skill', 'break_hit', 'break_stun'];

  /* 이벤트별 최소 간격(ms) — 같은 이벤트가 이 간격 안에 다시 오면 조용히 건너뛴다 */
  var SOUND_COOLDOWNS = {
    hit: 80,
    crit: 120,
    capture_ok: 120,
    capture_fail: 120,
    level_up: 200,
    skill: 100,
    heal: 100,
    break_hit: 100,
    break_stun: 200
  };

  function nowMs() {
    if (global.performance && typeof global.performance.now === 'function') return global.performance.now();
    return Date.now();
  }

  function safeCall(fn) {
    try { return fn(); } catch (e) { return undefined; }
  }

  /* 한 음 — oscillator 하나 + 전용 GainNode 봉투(빠른 어택 → 부드러운 지수 페이드아웃).
     o: { type, f0, f1(선택 · 피치 슬라이드), slide(선택 · 슬라이드 시간), dur, vol, attack, delay } */
  function voice(ctx, out, o) {
    var t0 = ctx.currentTime + (o.delay || 0);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = o.type || 'sine';
    var freq = osc.frequency;
    if (typeof freq.setValueAtTime === 'function') {
      freq.setValueAtTime(o.f0, t0);
      if (o.f1 && o.f1 !== o.f0 && typeof freq.exponentialRampToValueAtTime === 'function') {
        freq.exponentialRampToValueAtTime(o.f1, t0 + (o.slide || o.dur));
      }
    } else {
      freq.value = o.f0;
    }
    var vol = typeof o.vol === 'number' ? o.vol : 0.18;
    var dur = o.dur;
    var attack = typeof o.attack === 'number' ? o.attack : 0.005;
    var gv = g.gain;
    /* 시작은 거의 0 → 빠르게 피크 → 유지 → 0.0001 로 부드럽게 감쇠 (클릭·찢어짐 방지) */
    if (typeof gv.setValueAtTime === 'function') gv.setValueAtTime(0.0001, t0);
    if (attack > 0 && typeof gv.linearRampToValueAtTime === 'function') {
      gv.linearRampToValueAtTime(vol, t0 + Math.min(attack, dur * 0.4));
    } else if (typeof gv.setValueAtTime === 'function') {
      gv.setValueAtTime(vol, t0);
    }
    var holdEnd = t0 + Math.max(attack, dur * 0.18);
    if (typeof gv.setValueAtTime === 'function') gv.setValueAtTime(vol, holdEnd);
    if (typeof gv.exponentialRampToValueAtTime === 'function') {
      gv.exponentialRampToValueAtTime(0.0001, t0 + dur);
    }
    osc.connect(g);
    g.connect(out);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  /* 노이즈 — 고정 씨앗 LCG 로 만든 짧은 버퍼 + (있으면) 필터 주파수 스윕 */
  function noise(ctx, out, o) {
    if (typeof ctx.createBuffer !== 'function' || typeof ctx.createBufferSource !== 'function') return;
    var sr = ctx.sampleRate || 44100;
    var len = Math.max(1, Math.floor(sr * o.dur));
    var buf = ctx.createBuffer(1, len, sr);
    var data = buf.getChannelData(0);
    var s = (o.seed || 1) >>> 0;
    for (var i = 0; i < len; i++) {
      s = (s * 1664525 + 1013904223) >>> 0;
      data[i] = (s / 4294967296) * 2 - 1;
    }
    var src = ctx.createBufferSource();
    src.buffer = buf;
    var t0 = ctx.currentTime + (o.delay || 0);
    var vol = typeof o.vol === 'number' ? o.vol : 0.12;
    var g = ctx.createGain();
    var gv = g.gain;
    if (typeof gv.setValueAtTime === 'function') gv.setValueAtTime(vol, t0);
    if (typeof gv.exponentialRampToValueAtTime === 'function') gv.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    var head = src;
    if (typeof ctx.createBiquadFilter === 'function') {
      var flt = ctx.createBiquadFilter();
      flt.type = o.filter || 'lowpass';
      flt.frequency.setValueAtTime(o.f0 || 800, t0);
      if (o.f1 && typeof flt.frequency.exponentialRampToValueAtTime === 'function') {
        flt.frequency.exponentialRampToValueAtTime(o.f1, t0 + o.dur);
      }
      src.connect(flt);
      head = flt;
    }
    head.connect(g);
    g.connect(out);
    src.start(t0);
    src.stop(t0 + o.dur + 0.02);
  }

  /* ---------------- 이벤트별 합성 레시피 ---------------- */
  /* 모두 master(out) 로 이어지므로 음소거(gain=0)면 소급해서 바로 끊긴다 */
  function synthHit(ctx, out) {
    /* 둔탁한 저중음 펄스 — 짧고 과하지 않게 */
    voice(ctx, out, { type: 'triangle', f0: 150, f1: 62, slide: 0.07, dur: 0.11, vol: 0.30 });
    voice(ctx, out, { type: 'sine', f0: 82, f1: 46, slide: 0.08, dur: 0.12, vol: 0.24 });
    safeCall(function () { noise(ctx, out, { dur: 0.045, vol: 0.10, filter: 'lowpass', f0: 900, seed: 11 }); });
  }

  function synthCrit(ctx, out) {
    /* 상승 피치 + 고음 클릭 — ⚡ 피드백과 맞춘 날카로운 강조 */
    voice(ctx, out, { type: 'square', f0: 1250, dur: 0.035, vol: 0.14, attack: 0.002 });
    voice(ctx, out, { type: 'sawtooth', f0: 540, f1: 1180, slide: 0.07, dur: 0.17, vol: 0.17 });
    voice(ctx, out, { type: 'sine', f0: 1568, dur: 0.20, vol: 0.15, delay: 0.02 });
    voice(ctx, out, { type: 'triangle', f0: 2093, dur: 0.12, vol: 0.10, delay: 0.05 });
  }

  function synthCaptureOk(ctx, out) {
    /* 포획 성공 · 중복 조각 변환 — 밝게 올라가는 4음 아르페지오(C5-E5-G5-C6) */
    var notes = [523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i++) {
      voice(ctx, out, { type: 'triangle', f0: notes[i], dur: 0.16, vol: 0.16, delay: i * 0.06 });
    }
    voice(ctx, out, { type: 'sine', f0: 1568, dur: 0.18, vol: 0.09, delay: 0.18 });
  }

  function synthCaptureFail(ctx, out) {
    /* 포획 실패 · 환급 — 아래로 꺾이는 두 음(내려가는 피치)로 성공과 분명히 구분 */
    voice(ctx, out, { type: 'sawtooth', f0: 330, f1: 220, slide: 0.09, dur: 0.12, vol: 0.13 });
    voice(ctx, out, { type: 'square', f0: 247, f1: 165, slide: 0.10, dur: 0.16, vol: 0.10, delay: 0.09 });
    voice(ctx, out, { type: 'triangle', f0: 110, dur: 0.22, vol: 0.13, delay: 0.06 });
  }

  function synthLevelUp(ctx, out) {
    /* 레벨업 — 성공음보다 한 옥타브 위까지 올라가는 5음 상승 아르페지오(C5-E5-G5-C6-E6) */
    var notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    for (var i = 0; i < notes.length; i++) {
      voice(ctx, out, { type: 'triangle', f0: notes[i], dur: 0.20, vol: 0.17, delay: i * 0.06 });
      voice(ctx, out, { type: 'sine', f0: notes[i] * 2, dur: 0.10, vol: 0.05, delay: i * 0.06 });
    }
  }

  function synthHeal(ctx, out) {
    /* 치유의 숨결 — 천천히 부풀었다 사라지는 부드러운 장3화음(A4-C#5-E5) */
    voice(ctx, out, { type: 'sine', f0: 440, dur: 0.55, vol: 0.10, attack: 0.05 });
    voice(ctx, out, { type: 'sine', f0: 554.37, dur: 0.55, vol: 0.09, attack: 0.06 });
    voice(ctx, out, { type: 'sine', f0: 659.25, dur: 0.55, vol: 0.09, attack: 0.07 });
    voice(ctx, out, { type: 'sine', f0: 880, dur: 0.45, vol: 0.05, attack: 0.09, delay: 0.05 });
  }

  function synthSkill(ctx, out, opts) {
    /* 화염 베기 · 강타 — 날카로운 스윕 + 묵직한 저음. 일반 타격(hit)보다 길고 거칠다 */
    var flame = opts && opts.variant === 'flame';
    safeCall(function () {
      noise(ctx, out, {
        dur: flame ? 0.20 : 0.09, vol: flame ? 0.17 : 0.15, filter: 'bandpass',
        f0: flame ? 1800 : 700, f1: flame ? 320 : 300, seed: flame ? 23 : 31
      });
    });
    if (flame) {
      voice(ctx, out, { type: 'sawtooth', f0: 320, f1: 110, slide: 0.14, dur: 0.20, vol: 0.17 });
      voice(ctx, out, { type: 'triangle', f0: 130, dur: 0.18, vol: 0.17, delay: 0.02 });
    } else {
      voice(ctx, out, { type: 'sawtooth', f0: 190, f1: 70, slide: 0.16, dur: 0.22, vol: 0.20 });
      voice(ctx, out, { type: 'sine', f0: 90, f1: 48, slide: 0.15, dur: 0.20, vol: 0.20 });
      voice(ctx, out, { type: 'square', f0: 420, f1: 260, slide: 0.05, dur: 0.05, vol: 0.08, attack: 0.002 });
    }
  }

  /* Ch.08-A: 약점/브레이크 타격 — 찌르는 고음 클릭 + 짧은 고역 노이즈 + 꺾이는 저음 */
  function synthBreakHit(ctx, out) {
    voice(ctx, out, { type: 'square', f0: 880, f1: 660, slide: 0.05, dur: 0.08, vol: 0.15, attack: 0.002 });
    voice(ctx, out, { type: 'triangle', f0: 1320, dur: 0.06, vol: 0.10 });
    voice(ctx, out, { type: 'sawtooth', f0: 220, f1: 110, slide: 0.08, dur: 0.12, vol: 0.14, delay: 0.01 });
    safeCall(function () { noise(ctx, out, { dur: 0.06, vol: 0.16, filter: 'highpass', f0: 1400, seed: 41 }); });
  }

  /* Ch.08-A: 브레이크 발동 — 유리 깨지는 노이즈 크래시 + 내려가는 두 음 + 고음 잔향 */
  function synthBreakStun(ctx, out) {
    voice(ctx, out, { type: 'sawtooth', f0: 660, f1: 520, slide: 0.06, dur: 0.22, vol: 0.17 });
    voice(ctx, out, { type: 'sawtooth', f0: 520, f1: 390, slide: 0.08, dur: 0.24, vol: 0.15, delay: 0.09 });
    voice(ctx, out, { type: 'sine', f0: 1568, dur: 0.20, vol: 0.10, delay: 0.02 });
    voice(ctx, out, { type: 'triangle', f0: 2093, dur: 0.26, vol: 0.09, delay: 0.12 });
    voice(ctx, out, { type: 'sine', f0: 110, f1: 55, slide: 0.2, dur: 0.28, vol: 0.20 });
    safeCall(function () { noise(ctx, out, { dur: 0.22, vol: 0.18, filter: 'bandpass', f0: 2400, f1: 500, seed: 53 }); });
  }

  function synth(name, ctx, master, opts) {
    switch (name) {
      case 'hit': synthHit(ctx, master); break;
      case 'crit': synthCrit(ctx, master); break;
      case 'capture_ok': synthCaptureOk(ctx, master); break;
      case 'capture_fail': synthCaptureFail(ctx, master); break;
      case 'level_up': synthLevelUp(ctx, master); break;
      case 'heal': synthHeal(ctx, master); break;
      case 'skill': synthSkill(ctx, master, opts); break;
      case 'break_hit': synthBreakHit(ctx, master); break;
      case 'break_stun': synthBreakStun(ctx, master); break;
    }
  }

  /* ---------------- 엔진 인스턴스 ---------------- */
  /* options: { muted, volume, clock, AudioContext, cooldowns } — 테스트에서 가짜 컨텍스트·시계를 주입한다 */
  function createEngine(options) {
    options = options || {};
    var clock = typeof options.clock === 'function' ? options.clock : nowMs;
    var AudioCtor = options.AudioContext !== undefined
      ? options.AudioContext
      : (global.AudioContext || global.webkitAudioContext || null);
    var volume = typeof options.volume === 'number' ? options.volume : SOUND_MASTER_VOLUME;
    var cooldowns = {};
    var k;
    for (k in SOUND_COOLDOWNS) cooldowns[k] = SOUND_COOLDOWNS[k];
    if (options.cooldowns) { for (k in options.cooldowns) cooldowns[k] = options.cooldowns[k]; }

    var muted = !!options.muted;
    var ctx = null;
    var master = null;
    var lastAt = {};
    var stats = {
      calls: 0, played: 0, skippedMuted: 0, skippedCooldown: 0, skippedNoCtx: 0, skippedSuspended: 0, unknown: 0,
      lastEvent: null, lastAt: 0, lastSkip: null, lastSkipEvent: null, perEvent: {}
    };
    for (var i = 0; i < SOUND_EVENTS.length; i++) stats.perEvent[SOUND_EVENTS[i]] = 0;

    /* 마스터 GainNode 에 목표 볼륨(음소거 0 / 기본 volume)을 즉시 반영 — 재생 중인 꼬리음도 함께 끊긴다 */
    function applyMasterGain() {
      if (!ctx || !master) return;
      var target = muted ? 0 : volume;
      var g = master.gain;
      var t = typeof ctx.currentTime === 'number' ? ctx.currentTime : 0;
      safeCall(function () { if (typeof g.cancelScheduledValues === 'function') g.cancelScheduledValues(t); });
      safeCall(function () { g.value = target; });
      safeCall(function () { if (typeof g.setValueAtTime === 'function') g.setValueAtTime(target, t); });
    }

    /* AudioContext 는 첫 사용자 제스처(unlock) 때 한 번만 만든다 */
    function ensure() {
      if (ctx) return ctx;
      if (!AudioCtor) return null;
      try {
        ctx = new AudioCtor();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : volume;
        master.connect(ctx.destination);
        applyMasterGain();
      } catch (e) {
        ctx = null;
        master = null;
      }
      return ctx;
    }

    /* 첫 탭·클릭·키 입력에서 호출 — 컨텍스트 생성 + suspended 면 resume(). 실패해도 조용히 지나간다 */
    function unlock() {
      var c = ensure();
      if (!c) return false;
      applyMasterGain();
      if (c.state === 'suspended' || c.state === 'interrupted') {
        safeCall(function () {
          var p = c.resume();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        });
      }
      return true;
    }

    function setMuted(next) {
      muted = !!next;
      applyMasterGain();
      return muted;
    }

    /* 효과음 하나 재생. 실제로 소리를 냈으면 true, 건너뛰었으면 false (절대 throw 하지 않는다) */
    function play(name, opts) {
      stats.calls += 1;
      if (SOUND_EVENTS.indexOf(name) < 0) {
        stats.unknown += 1; stats.lastSkip = 'unknown'; stats.lastSkipEvent = name == null ? null : String(name);
        return false;
      }
      if (muted) {
        stats.skippedMuted += 1; stats.lastSkip = 'muted'; stats.lastSkipEvent = name;
        return false;
      }
      var c = ctx;
      if (!c || !master) {
        stats.skippedNoCtx += 1; stats.lastSkip = 'noctx'; stats.lastSkipEvent = name;
        return false;
      }
      if (c.state && c.state !== 'running') {
        if (c.state === 'suspended') {
          safeCall(function () { var p = c.resume(); if (p && typeof p.catch === 'function') p.catch(function () {}); });
        }
        stats.skippedSuspended += 1; stats.lastSkip = 'suspended'; stats.lastSkipEvent = name;
        return false;
      }
      var now = clock();
      var cd = cooldowns[name] || 0;
      if (lastAt[name] !== undefined && (now - lastAt[name]) < cd) {
        stats.skippedCooldown += 1; stats.lastSkip = 'cooldown'; stats.lastSkipEvent = name;
        return false;
      }
      var ok = safeCall(function () { synth(name, c, master, opts || {}); return true; });
      if (ok !== true) { stats.lastSkip = 'error'; stats.lastSkipEvent = name; return false; }
      lastAt[name] = now;
      stats.played += 1;
      stats.perEvent[name] += 1;
      stats.lastEvent = name;
      stats.lastAt = now;
      return true;
    }

    function resetStats() {
      stats.calls = 0; stats.played = 0; stats.skippedMuted = 0; stats.skippedCooldown = 0;
      stats.skippedNoCtx = 0; stats.skippedSuspended = 0; stats.unknown = 0;
      stats.lastEvent = null; stats.lastAt = 0; stats.lastSkip = null; stats.lastSkipEvent = null;
      for (var j = 0; j < SOUND_EVENTS.length; j++) stats.perEvent[SOUND_EVENTS[j]] = 0;
      lastAt = {};
    }

    function snapshot() {
      var per = {};
      for (var key in stats.perEvent) per[key] = stats.perEvent[key];
      return {
        muted: muted,
        volume: volume,
        ctxState: ctx ? ctx.state : 'none',
        hasContext: !!ctx,
        gain: master ? master.gain.value : null,
        calls: stats.calls,
        played: stats.played,
        skippedMuted: stats.skippedMuted,
        skippedCooldown: stats.skippedCooldown,
        skippedNoCtx: stats.skippedNoCtx,
        skippedSuspended: stats.skippedSuspended,
        unknown: stats.unknown,
        lastEvent: stats.lastEvent,
        lastAt: stats.lastAt,
        lastSkip: stats.lastSkip,
        lastSkipEvent: stats.lastSkipEvent,
        perEvent: per
      };
    }

    return {
      unlock: unlock,
      play: play,
      setMuted: setMuted,
      isMuted: function () { return muted; },
      gain: function () { return master ? master.gain.value : null; },
      contextState: function () { return ctx ? ctx.state : 'none'; },
      cooldownOf: function (n) { return cooldowns[n] || 0; },
      stats: snapshot,
      resetStats: resetStats,
      events: SOUND_EVENTS.slice(),
      cooldowns: cooldowns,
      volume: volume
    };
  }

  global.DSSound = {
    EVENTS: SOUND_EVENTS,
    COOLDOWNS: SOUND_COOLDOWNS,
    MASTER_VOLUME: SOUND_MASTER_VOLUME,
    create: createEngine
  };
  if (global.DS) global.DS.Sound = global.DSSound;
})(window);
