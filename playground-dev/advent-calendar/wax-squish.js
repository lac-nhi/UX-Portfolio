/* wax-squish.js — Dec 9 gift: a sugared peach in a thin, brittle, frosted wax shell
   over very soft, stretchy clay ("clay cracking" ASMR toy).
   Plain ES5, no dependencies.  window.WaxSquish.mount(el, opts) -> { destroy, reset, _debug } */
(function () {
  'use strict';

  var TAU = Math.PI * 2;
  var NF = 112;            // number of shell flakes
  var NB = 120;            // clay outline samples
  var YS = 0.95;           // vertical squash of the peach silhouette

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hyp(x, y) { return Math.sqrt(x * x + y * y); }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function angDiff(a, b) { var d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; }
  function mulberry(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul ? Math.imul(t ^ (t >>> 15), t | 1) : ((t ^ (t >>> 15)) * (t | 1)) | 0;
      t ^= t + (Math.imul ? Math.imul(t ^ (t >>> 7), t | 61) : ((t ^ (t >>> 7)) * (t | 61)) | 0);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ------------------------------------------------------------------ CSS */
  var CSS = '' +
    '.wxs{position:relative;width:100%;height:100%;font-family:"DM Sans",system-ui,sans-serif;color:#fdfbff;' +
    '-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;overflow:hidden;box-sizing:border-box}' +
    '.wxs *{box-sizing:border-box}' +
    '.wxs-stage{position:absolute;left:0;top:0;right:0;bottom:0;touch-action:none;cursor:pointer;outline:none;border-radius:14px}' +
    '.wxs-stage:focus-visible{outline:2px solid #fdfbff;outline-offset:-3px}' +
    '.wxs-canvas{display:block;position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}' +
    '.wxs-hint{position:absolute;left:0;right:0;top:9px;margin:0;padding:0 56px;text-align:center;font-size:14px;line-height:20px;' +
    'font-weight:500;letter-spacing:.02em;color:#fdfbff;pointer-events:none;text-shadow:0 1px 8px rgba(30,16,54,.75)}' +
    '.wxs-btn{position:absolute;bottom:8px;min-width:44px;min-height:44px;margin:0;border:1.5px solid rgba(253,251,255,.9);border-radius:22px;' +
    'background:rgba(43,29,68,.72);color:#fdfbff;font:500 13px/1 "DM Sans",system-ui,sans-serif;letter-spacing:.02em;padding:0 16px;cursor:pointer;' +
    'display:inline-flex;align-items:center;justify-content:center;-webkit-appearance:none;appearance:none;touch-action:manipulation}' +
    '.wxs-btn:hover{background:#fdfbff;color:#33244f}' +
    '.wxs-btn:active{background:#e9e0f7;color:#33244f}' +
    '.wxs-btn:focus-visible{outline:2px solid #fdfbff;outline-offset:3px}' +
    '.wxs-reset{left:8px}' +
    '.wxs-sound{right:8px;padding:0;width:44px}' +
    '.wxs-sound svg{width:22px;height:22px;display:block}' +
    '.wxs-sound .wxs-off{display:none}' +
    '.wxs-sound[aria-pressed="false"] .wxs-on{display:none}' +
    '.wxs-sound[aria-pressed="false"] .wxs-off{display:block}' +
    '.wxs-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}';

  function injectCSS() {
    if (document.getElementById('wxs-style')) return;
    var s = document.createElement('style');
    s.id = 'wxs-style';
    s.appendChild(document.createTextNode(CSS));
    (document.head || document.documentElement).appendChild(s);
  }

  /* ---------------------------------------------------------------- Audio */
  function makeAudio(startOn) {
    // Sounds are synthesized to match measurements taken from the reference video's soundtrack:
    //  - shell cracking: 35-60 clicks a second while squeezing, about 11-16 ms apart, each only 4-6 ms long,
    //    bright (most energy 1.2-10 kHz, almost nothing under 600 Hz), loudness varying about 10x click to click
    //  - squishing: the same crinkle but softer and continuous, grains 10-20 ms long, with a damp
    //    300-1200 Hz body underneath. Nothing in either sound is pitched, so no oscillators are used.
    var ctx = null, master = null, on = startOn, dead = false;
    var bank = null, lastT = {};

    function biq(d, type, f, q, sr) {          // in-place biquad (RBJ cookbook)
      var w = TAU * Math.min(f, sr * 0.45) / sr, cs = Math.cos(w), al = Math.sin(w) / (2 * q);
      var b0, b1, b2, a0 = 1 + al, a1 = -2 * cs, a2 = 1 - al;
      if (type === 'hp') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; }
      else if (type === 'lp') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; }
      else { b0 = al; b1 = 0; b2 = -al; }
      b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
      var x1 = 0, x2 = 0, y1 = 0, y2 = 0, i, x, y;
      for (i = 0; i < d.length; i++) { x = d[i]; y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; d[i] = y; }
    }
    function finish(d, sr, fade) {
      var i, pk = 0, nf = Math.min(d.length, Math.floor(sr * fade));
      for (i = 0; i < nf; i++) d[d.length - 1 - i] *= i / nf;
      for (i = 0; i < d.length; i++) if (Math.abs(d[i]) > pk) pk = Math.abs(d[i]);
      if (pk > 0) for (i = 0; i < d.length; i++) d[i] /= pk;
    }
    // One brittle fracture: two to four micro-snaps inside the first couple of milliseconds, then a short tail
    function mkClick(sr, o) {
      var n = Math.ceil(sr * o.len), d = new Float32Array(n), i, j, ns = 2 + Math.floor(Math.random() * 3), st = [], sa = [];
      for (j = 0; j < ns; j++) { st.push(j ? Math.random() * o.spread * sr : 0); sa.push(j ? rnd(0.35, 1) : 1); }
      var tau = o.tau * sr;
      for (i = 0; i < n; i++) {
        var e = 0;
        for (j = 0; j < ns; j++) if (i >= st[j]) { var v = sa[j] * Math.exp(-(i - st[j]) / tau); if (v > e) e = v; }
        d[i] = (Math.random() * 2 - 1) * e;
      }
      var body = new Float32Array(d);
      biq(body, 'bp', o.fc, 1.3, sr);
      biq(d, 'hp', o.hp, 0.7, sr);
      for (i = 0; i < n; i++) d[i] += body[i] * o.res;
      if (o.lp) biq(d, 'lp', o.lp, 0.7, sr);
      finish(d, sr, 0.001);
      return d;
    }
    // Damp, sticky body of a press into soft clay: band-limited noise, lumpy rather than a smooth whoosh
    function mkSquish(sr, o) {
      var n = Math.ceil(sr * o.len), d = new Float32Array(n), i, k, m = new Float32Array(n);
      for (k = 0; k < o.lumps; k++) {
        var c = Math.pow(Math.random(), 0.8) * n * 0.8, wdt = rnd(0.006, 0.022) * sr, a = rnd(0.3, 1);
        for (i = Math.max(0, Math.floor(c - wdt * 3)); i < Math.min(n, c + wdt * 3); i++) { var z = (i - c) / wdt; m[i] += a * Math.exp(-z * z); }
      }
      for (i = 0; i < n; i++) {
        var t = i / n, env = Math.min(1, t / o.att) * Math.pow(1 - t, 1.6);
        d[i] = (Math.random() * 2 - 1) * env * (0.25 + m[i]);
      }
      biq(d, 'hp', o.hp, 0.8, sr); biq(d, 'lp', o.lp, 0.8, sr); biq(d, 'lp', o.lp * 1.6, 0.7, sr);
      finish(d, sr, 0.01);
      return d;
    }
    function toBuf(d) {
      var b = ctx.createBuffer(1, d.length, ctx.sampleRate);
      b.getChannelData(0).set(d);
      return b;
    }
    function build() {
      var sr = ctx.sampleRate, i;
      bank = { crack: [], crunch: [], grain: [], squish: [], peel: [] };
      for (i = 0; i < 18; i++) bank.crack.push(toBuf(mkClick(sr, { len: 0.03, tau: rnd(0.0016, 0.0034), spread: 0.002, hp: rnd(420, 950), fc: rnd(1800, 4400), res: rnd(1.0, 2.2), lp: rnd(7000, 10000) })));
      for (i = 0; i < 8; i++) bank.crunch.push(toBuf(mkClick(sr, { len: 0.09, tau: rnd(0.006, 0.014), spread: 0.006, hp: rnd(380, 700), fc: rnd(1100, 2400), res: rnd(1.2, 2.2) })));
      for (i = 0; i < 14; i++) bank.grain.push(toBuf(mkClick(sr, { len: 0.06, tau: rnd(0.004, 0.008), spread: 0.004, hp: rnd(420, 900), fc: rnd(1500, 4000), res: rnd(0.8, 1.8), lp: rnd(6500, 9500) })));
      for (i = 0; i < 5; i++) bank.squish.push(toBuf(mkSquish(sr, { len: rnd(0.24, 0.36), att: 0.14, lumps: 16, hp: rnd(240, 340), lp: rnd(900, 1300) })));
      for (i = 0; i < 4; i++) bank.peel.push(toBuf(mkSquish(sr, { len: rnd(0.1, 0.16), att: 0.3, lumps: 9, hp: rnd(380, 520), lp: rnd(1300, 1900) })));
    }

    function unlock() {           // call only from a user gesture
      if (dead || !on) return;
      if (!ctx) {
        try {
          var AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) { dead = true; return; }
          ctx = new AC();
          master = ctx.createGain();
          master.gain.value = 0.6;
          var comp = ctx.createDynamicsCompressor();
          master.connect(comp);
          comp.connect(ctx.destination);
          build();
        } catch (e) { ctx = null; dead = true; return; }
      }
      try {
        if (ctx.state === 'suspended' && ctx.resume) {
          var p = ctx.resume();
          if (p && p.then) p.then(null, function () {});
        }
      } catch (e2) {}
    }
    function ready() { return (ctx && on && !dead && bank) ? ctx : null; }
    function limit(name, gap) {
      var t = ctx.currentTime;
      if (lastT[name] && t - lastT[name] < gap) return false;
      lastT[name] = t; return true;
    }
    function play(list, t, gain, rate) {
      if (gain < 0.004) return;
      try {
        var s = ctx.createBufferSource();
        s.buffer = list[Math.floor(Math.random() * list.length)];
        s.playbackRate.value = rate || 1;
        var g = ctx.createGain();
        g.gain.value = gain;
        s.connect(g); g.connect(master);
        s.start(t);
      } catch (e) {}
    }
    // A run of clicks with the spacing and loudness spread measured in the video
    function cloud(list, t0, dur, mean, gain, taper, max) {
      var t = t0, c = 0;
      while (t < t0 + dur && c < max) {
        var k = taper ? 1 - 0.7 * (t - t0) / dur : 1;
        play(list, t, gain * k * Math.pow(10, -Math.random() * 1.0), rnd(0.8, 1.3));
        t += clamp(-Math.log(1 - Math.random() * 0.999) * mean, 0.002, 0.055);
        c++;
      }
    }

    return {
      unlock: unlock,
      isOn: function () { return on; },
      setOn: function (b) {
        on = b;
        if (ctx && master) { try { master.gain.setTargetAtTime(b ? 0.6 : 0, ctx.currentTime, 0.02); } catch (e) {} }
      },
      // squeezing the shell: one bigger fracture, then a dense run of tiny brittle clicks
      crackle: function (k, n) {
        if (!ready() || !limit('cr', 0.09)) return;
        var t = ctx.currentTime + 0.004, dur = clamp(0.06 + n * 0.03, 0.12, 0.55);
        play(bank.crunch, t, 0.85 * k, rnd(0.85, 1.2));
        if (n > 8) play(bank.crunch, t + rnd(0.03, 0.09), 0.55 * k, rnd(0.9, 1.3));
        cloud(bank.crack, t + 0.002, dur, 0.017, 0.8 * k, true, 40);
      },
      tick: function (k) {
        if (!ready() || !limit('tk', 0.035)) return;
        play(bank.crack, ctx.currentTime + 0.003, 0.5 * k, rnd(0.85, 1.25));
      },
      land: function () {          // a flake or crumb landing on the table
        if (!ready() || !limit('ld', 0.05)) return;
        play(bank.crack, ctx.currentTime + 0.002, rnd(0.03, 0.08), rnd(1.1, 1.5));
      },
      // pressing into the soft clay: damp body, plus the loose flakes crinkling for as long as some remain (grit 0..1)
      squelch: function (depth, grit) {
        if (!ready() || !limit('sq', 0.09)) return;
        var t = ctx.currentTime + 0.004, k = 0.6 + 0.4 * depth, gr = grit === undefined ? 1 : grit;
        play(bank.squish, t, 0.2 * k, rnd(0.85, 1.15));
        cloud(bank.grain, t + 0.01, 0.25 + 0.15 * depth, 0.017 + 0.02 * (1 - gr), (0.05 + 0.5 * gr) * k, true, 30);
        if (gr > 0.5 && Math.random() < 0.6) play(bank.crunch, t + rnd(0.02, 0.08), 0.3 * k * gr, rnd(1, 1.3));
      },
      // pulling the clay: a soft sticky drag whose crinkle follows how fast you pull
      stretch: function (speed, e, grit) {
        if (!ready() || !limit('st', 0.075)) return;
        var t = ctx.currentTime + 0.004, gr = grit === undefined ? 1 : grit;
        play(bank.peel, t, 0.04 + 0.08 * speed, rnd(0.8, 1.1) + 0.12 * Math.min(2, e));
        cloud(bank.grain, t, 0.085, 0.024 - 0.008 * speed + 0.015 * (1 - gr), (0.04 + 0.4 * speed) * (0.2 + 0.8 * gr), false, 8);
      },
      recoil: function (e, grit) {
        if (!ready() || !limit('rc', 0.1)) return;
        var t = ctx.currentTime + 0.004, k = Math.min(1, e), gr = grit === undefined ? 1 : grit;
        play(bank.squish, t, 0.12 + 0.1 * k, rnd(0.75, 0.95));
        cloud(bank.grain, t + 0.02, 0.18, 0.02, (0.04 + 0.35 * gr) * (0.5 + 0.5 * k), true, 12);
      },
      pop: function () {            // the stretched sheet tears
        if (!ready() || !limit('pp', 0.12)) return;
        var t = ctx.currentTime + 0.003;
        play(bank.peel, t, 0.2, rnd(1.2, 1.5));
        play(bank.grain, t + 0.01, 0.12, rnd(0.7, 0.9));
      },
      seal: function () {           // fresh shell: a short, soft settling rustle
        if (!ready()) return;
        cloud(bank.grain, ctx.currentTime + 0.01, 0.3, 0.03, 0.05, true, 12);
      },
      close: function () {
        dead = true;
        try { if (ctx && ctx.close) { var p = ctx.close(); if (p && p.then) p.then(null, function () {}); } } catch (e) {}
        ctx = null; bank = null;
      }
    };
  }

  /* ---------------------------------------------------------------- Mount */
  function mount(el, opts) {
    opts = opts || {};
    injectCSS();

    /* ---------- DOM ---------- */
    var root = document.createElement('div');
    root.className = 'wxs';
    var stage = document.createElement('div');
    stage.className = 'wxs-stage';
    stage.setAttribute('role', 'button');
    stage.setAttribute('tabindex', '0');
    var canvas = document.createElement('canvas');
    canvas.className = 'wxs-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    stage.appendChild(canvas);
    var hint = document.createElement('p');
    hint.className = 'wxs-hint';
    var btnReset = document.createElement('button');
    btnReset.type = 'button';
    btnReset.className = 'wxs-btn wxs-reset';
    btnReset.appendChild(document.createTextNode('Start over'));
    var btnSound = document.createElement('button');
    btnSound.type = 'button';
    btnSound.className = 'wxs-btn wxs-sound';
    btnSound.setAttribute('aria-label', 'Sound');
    btnSound.setAttribute('title', 'Sound');
    btnSound.innerHTML =
      '<svg class="wxs-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6"/><path d="M18 6.6a7.6 7.6 0 0 1 0 10.8"/></svg>' +
      '<svg class="wxs-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
    var live = document.createElement('div');
    live.className = 'wxs-sr';
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('role', 'status');
    root.appendChild(stage);
    root.appendChild(hint);
    root.appendChild(btnReset);
    root.appendChild(btnSound);
    root.appendChild(live);
    el.appendChild(root);

    var ctx = canvas.getContext('2d');
    var layer = document.createElement('canvas');
    var lc = layer.getContext('2d');
    var shellImg = document.createElement('canvas');
    var atlas = document.createElement('canvas');
    var atlasH = 0;
    var texTile = null, texPat = null;

    var audio = makeAudio(opts.sound !== false);
    btnSound.setAttribute('aria-pressed', audio.isOn() ? 'true' : 'false');

    var mq = null, reduced = !!opts.reducedMotion;
    try {
      if (opts.reducedMotion == null && window.matchMedia) {
        mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        reduced = mq.matches;
      }
    } catch (e) { mq = null; }
    function onMq() { reduced = mq.matches; }
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq); }

    var tune = opts.tune || {};
    var RAD = tune.rad || 0.9, GAIN = tune.gain || 0.95, PW = tune.pw || 1.3, SOFT_AT = tune.softAt || 0.7;

    /* ---------- state ---------- */
    var destroyed = false, raf = 0, lastTs = 0, now = 0;
    var W = 0, H = 0, dpr = 1, R = 90, cx = 0, cy = 0, floorY = 0;
    var seed = (opts.seed != null ? opts.seed : Math.floor(Math.random() * 1e9)) >>> 0;
    var wob = [0, 0, 0];
    var flakes = [], edges = [], bm = [], restSp = [], bnoise = [], mBot0 = 0.95, stemM = [0, -0.8];
    var phase = 'intact', presses = 0, looseCount = 0, softS = 0, work = 0, lumpS = 0;
    var S = [1, 0, 0, 1], sTarget = [1, 0, 0, 1], sRate = 0, sT = 0;
    var dep = 0, depV = 0, tapKick = 0;
    var fields = [], primary = null, secondary = null, pointers = {}, heldCount = 0;
    var parts = [], flashes = [], pendingUps = [], sfxQ = [], auto = null;
    var stemOn = true, stemDropAt = -1, dip = 0, dentX = 0, dentY = 0;
    var keyIdx = 0, softKey = 0, keyDir = 1, holeOpen = false;
    var bs = [], bbox = [0, 0, 0, 0], botY = 0, offY = 0, sqx = 1, sqy = 1;
    var animFlag = false;
    var tmp = [0, 0], tmp2 = [0, 0];

    /* ---------- peach shape ---------- */
    function plumR(phi) {
      var d = angDiff(phi, -Math.PI / 2), d2 = angDiff(phi, Math.PI / 2);
      return 1 - 0.13 * Math.exp(-(d * d) / 0.1) + 0.03 * Math.exp(-(d2 * d2) / 0.3) + 0.028 * Math.exp(-(d2 * d2) / 0.03) +
        0.035 * Math.cos(2 * phi) + 0.012 * Math.sin(3 * phi + wob[0]) + 0.008 * Math.sin(5 * phi + wob[1]);
    }
    function lumpR(phi) {
      return 1.0 + 0.035 * Math.sin(2 * phi + wob[2]) + 0.025 * Math.sin(3 * phi + wob[0] + 1.3) + 0.012 * Math.sin(5 * phi + wob[1]);
    }
    // parameter disc (u,v) -> material coords (units of R); gives sphere-like foreshortening at the rim
    function pm(u, v, out) {
      var rho = hyp(u, v), phi = Math.atan2(v, u);
      var s = Math.sin(Math.min(rho, 1) * Math.PI / 2) * (1 + 0.07 * smooth((rho - 0.985) / 0.015));
      var r = plumR(phi) * s;
      out[0] = r * Math.cos(phi); out[1] = r * YS * Math.sin(phi);
    }

    /* ---------- shell tessellation ---------- */
    function buildShell() {
      var rng = mulberry(seed), i, j, k;
      wob = [rng() * TAU, rng() * TAU, rng() * TAU];
      var sites = [];
      for (i = 0; i < NF; i++) {
        var best = null, bd = -1;
        for (k = 0; k < (i ? 5 : 1); k++) {
          var rr = Math.sqrt(rng()) * 0.985, a = rng() * TAU;
          var c = [rr * Math.cos(a), rr * Math.sin(a)], d = 9;
          for (j = 0; j < sites.length; j++) {
            var dd = (sites[j][0] - c[0]) * (sites[j][0] - c[0]) + (sites[j][1] - c[1]) * (sites[j][1] - c[1]);
            if (dd < d) d = dd;
          }
          if (d > bd) { bd = d; best = c; }
        }
        sites.push(best);
      }
      flakes = []; edges = [];
      var emap = {};
      function jag(P, Q) {
        var dx = Q[0] - P[0], dy = Q[1] - P[1], len = hyp(dx, dy);
        if (len < 0.04) return [P, Q];
        var nx = -dy / len, ny = dx / len;
        function mid(A, B, amp) {
          var m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], o = (rng() - 0.5) * amp;
          if (hyp(m[0], m[1]) < 0.97) { m[0] += nx * o; m[1] += ny * o; }
          return m;
        }
        var M = mid(P, Q, len * 0.26);
        if (len < 0.15) return [P, M, Q];
        return [P, mid(P, M, len * 0.13), M, mid(M, Q, len * 0.13), Q];
      }
      for (i = 0; i < NF; i++) {
        var V = [], L = [];
        for (k = 0; k < 72; k++) { V.push([Math.cos(k / 72 * TAU), Math.sin(k / 72 * TAU)]); L.push(-1); }
        for (j = 0; j < NF && V.length > 2; j++) {
          if (j === i) continue;
          var sx = sites[j][0] - sites[i][0], sy = sites[j][1] - sites[i][1];
          var mx = (sites[j][0] + sites[i][0]) / 2, my = (sites[j][1] + sites[i][1]) / 2;
          var NV = [], NL = [], n = V.length, any = false;
          for (k = 0; k < n; k++) {
            var A = V[k], B = V[(k + 1) % n];
            var da = (A[0] - mx) * sx + (A[1] - my) * sy, db = (B[0] - mx) * sx + (B[1] - my) * sy;
            if (da <= 0) {
              NV.push(A); NL.push(L[k]);
              if (db > 0) { var t1 = da / (da - db); NV.push([A[0] + (B[0] - A[0]) * t1, A[1] + (B[1] - A[1]) * t1]); NL.push(j); any = true; }
            } else if (db <= 0) {
              var t2 = da / (da - db); NV.push([A[0] + (B[0] - A[0]) * t2, A[1] + (B[1] - A[1]) * t2]); NL.push(L[k]); any = true;
            } else any = true;
          }
          if (any) { V = NV; L = NL; }
        }
        var f = {
          su: sites[i][0], sv: sites[i][1], ed: [], mp: [], mc: [0, 0], lp: [], bb: [0, 0, 0, 0],
          dmg: 0, brit: 0.8 + rng() * 0.45, loose: false, looseAt: 0, lo: 0,
          rot: (rng() - 0.5) * 0.3, jx: (rng() - 0.5) * 2.4, jy: (rng() - 0.5) * 2.4,
          sc: 1, scT: 1, mx: 0, my: 0, tx: 0, ty: 0, stage: 0, gone: false,
          th: [0, 0, 0], sx: 0, sy: 0, sw: 0, sh: 0, cz: [rng(), rng(), rng(), rng()],
          px: 0, py: 0, pa: 0
        };
        f.th[0] = 0.3 + rng() * 5.2; f.th[1] = f.th[0] + 1 + rng() * 2; f.th[2] = f.th[1] + 1 + rng() * 3;
        var pp = [];
        n = V.length;
        for (k = 0; k < n; k++) {
          var P = V[k], Q = V[(k + 1) % n], lab = L[k], e, pts, q;
          if (lab < 0) {
            e = { a: i, b: -1, pp: [P, Q] };
            for (q = 0; q < 1; q++) pp.push(P);
          } else {
            var key = i < lab ? i + '_' + lab : lab + '_' + i;
            e = emap[key];
            if (!e) {
              e = { a: i, b: lab, pp: jag(P, Q), rt: 0.12 + rng() * 0.55, lv: 0, tg: 0, grow: 0, t0: 0, mp: [], lp: [], mu: (P[0] + Q[0]) / 2, mv: (P[1] + Q[1]) / 2 };
              emap[key] = e; edges.push(e);
              pts = e.pp;
              for (q = 0; q < pts.length - 1; q++) pp.push(pts[q]);
            } else {
              pts = e.pp;
              for (q = pts.length - 1; q > 0; q--) pp.push(pts[q]);
            }
          }
          f.ed.push(e);
        }
        var sxm = 0, sym = 0;
        for (k = 0; k < pp.length; k++) { pm(pp[k][0], pp[k][1], tmp); f.mp.push(tmp[0], tmp[1]); sxm += tmp[0]; sym += tmp[1]; }
        f.mc[0] = sxm / pp.length; f.mc[1] = sym / pp.length;
        f.mx = f.tx = f.mc[0]; f.my = f.ty = f.mc[1];
        flakes.push(f);
      }
      for (i = 0; i < edges.length; i++) {
        var ed = edges[i];
        for (k = 0; k < ed.pp.length; k++) {      // crack lines stop just inside the silhouette
          var cu = ed.pp[k][0], cv = ed.pp[k][1], cr = hyp(cu, cv);
          if (cr > 0.975) { cu *= 0.975 / cr; cv *= 0.975 / cr; }
          pm(cu, cv, tmp); ed.mp.push(tmp[0], tmp[1]);
        }
      }
      // clay outline (material coords) and helpers
      bm = []; bnoise = []; mBot0 = 0;
      for (i = 0; i < NB; i++) {
        var phi = i / NB * TAU, r = plumR(phi) * 0.975;
        bm.push(r * Math.cos(phi), r * YS * Math.sin(phi));
        bnoise.push((rng() - 0.5) * 2);
        if (r * YS * Math.sin(phi) > mBot0) mBot0 = r * YS * Math.sin(phi);
      }
      mBot0 /= 0.975;
      restSp = [];
      for (i = 0; i < NB; i++) {
        var i0 = ((i - 1 + NB) % NB) * 2, i1 = ((i + 1) % NB) * 2;
        restSp.push(hyp(bm[i1] - bm[i0], bm[i1 + 1] - bm[i0 + 1]));
      }
      stemM = [0.0, -plumR(-Math.PI / 2) * YS * 0.97];
    }

    /* ---------- layout / baking ---------- */
    function layout() {
      var w = root.clientWidth, h = root.clientHeight;
      if (h < 120 && w > 0) { root.style.height = Math.round(w * 0.8) + 'px'; h = root.clientHeight; }
      if (w < 20 || h < 20) { W = 0; return; }
      W = w; H = h;
      dpr = clamp(window.devicePixelRatio || 1, 1, 3);
      canvas.width = layer.width = Math.round(W * dpr);
      canvas.height = layer.height = Math.round(H * dpr);
      var fl = H * 0.80;
      R = Math.max(30, Math.min(W * 0.25, (fl - 50) / 1.9));
      floorY = Math.min(fl, 50 + (fl - 50) / 2 + R * 0.98);
      cx = W / 2;
      cy = floorY - R * mBot0;
      var i, k, f, e;
      for (i = 0; i < flakes.length; i++) {
        f = flakes[i]; f.lp = [];
        var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (k = 0; k < f.mp.length; k += 2) {
          var lx = (f.mp[k] - f.mc[0]) * R, ly = (f.mp[k + 1] - f.mc[1]) * R;
          f.lp.push(lx, ly);
          if (lx < x0) x0 = lx; if (lx > x1) x1 = lx; if (ly < y0) y0 = ly; if (ly > y1) y1 = ly;
        }
        f.bb = [x0, y0, x1, y1];
      }
      for (i = 0; i < edges.length; i++) {
        e = edges[i]; e.lp = [];
        var o = flakes[e.a].mc;
        for (k = 0; k < e.mp.length; k += 2) e.lp.push((e.mp[k] - o[0]) * R, (e.mp[k + 1] - o[1]) * R);
      }
      bakeShell();
      bakeAtlas();
      bakeTexture();
    }

    function silhouette(c, s) {
      c.beginPath();
      for (var i = 0; i <= 120; i++) {
        var phi = i / 120 * TAU, r = plumR(phi) * R * s;
        if (i) c.lineTo(r * Math.cos(phi), r * YS * Math.sin(phi)); else c.moveTo(r * Math.cos(phi), r * YS * Math.sin(phi));
      }
      c.closePath();
    }

    function bakeShell() {
      var half = R * 1.2, px = Math.ceil(half * 2 * dpr), i, j, g;
      shellImg.width = shellImg.height = px;
      var c = shellImg.getContext('2d');
      var rng = mulberry(seed ^ 0x9e3779b9);
      c.setTransform(dpr, 0, 0, dpr, px / 2, px / 2);
      c.save();
      silhouette(c, 1.0);
      c.clip();
      function wash(x, y, r, rgb, a) {
        var q = c.createRadialGradient(x, y, 0, x, y, r);
        q.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); q.addColorStop(0.55, 'rgba(' + rgb + ',' + (a * 0.55) + ')'); q.addColorStop(1, 'rgba(' + rgb + ',0)');
        c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2);
      }
      // ripe golden-yellow skin, lit from the upper left
      g = c.createRadialGradient(-0.36 * R, -0.42 * R, 0.04 * R, -0.1 * R, -0.1 * R, 1.38 * R);
      g.addColorStop(0, '#ffe6a6'); g.addColorStop(0.26, '#fdcf6c'); g.addColorStop(0.55, '#f8b548');
      g.addColorStop(0.82, '#ee9638'); g.addColorStop(1, '#d6742c');
      c.fillStyle = g; c.fillRect(-half, -half, half * 2, half * 2);
      // mottled orange so the yellow is never flat
      for (i = 0; i < 12; i++) wash((rng() * 2 - 1) * R, (rng() * 2 - 1) * R, (0.25 + rng() * 0.35) * R, '244,140,52', 0.1 + rng() * 0.14);
      // rosy-red blush in big uneven patches, the way a peach colours where the sun hit it
      var BL = [[-0.5, -0.12, 0.62, 0.95], [0.5, -0.5, 0.5, 0.85], [0.42, 0.48, 0.5, 0.8], [-0.12, 0.72, 0.36, 0.6], [0.0, -0.74, 0.34, 0.75]];
      for (i = 0; i < BL.length; i++) {
        var b = BL[i], ox = (rng() - 0.5) * 0.16, oy = (rng() - 0.5) * 0.16;
        wash((b[0] + ox) * R, (b[1] + oy) * R, b[2] * 1.25 * R, '240,112,92', 0.55 * b[3]);        // coral edge
        for (j = 0; j < 6; j++) {
          var a2 = rng() * TAU, d2 = rng() * b[2] * 0.6;
          wash((b[0] + ox + Math.cos(a2) * d2) * R, (b[1] + oy + Math.sin(a2) * d2) * R, b[2] * (0.4 + rng() * 0.4) * R, '214,62,84', (0.3 + rng() * 0.3) * b[3]);
        }
        wash((b[0] + ox) * R, (b[1] + oy) * R, b[2] * 0.55 * R, '188,44,76', 0.34 * b[3]);          // deep rose heart
      }
      // fine red flecking that feathers the blush into the yellow
      for (i = 0; i < 260; i++) {
        var fx = (rng() * 2 - 1) * R, fy = (rng() * 2 - 1) * R, fl = (0.012 + rng() * 0.03) * R;
        c.globalAlpha = 0.05 + rng() * 0.1; c.fillStyle = rng() < 0.7 ? '#d8485c' : '#f6b24e';
        c.beginPath(); c.ellipse(fx, fy, fl * 0.55, fl * 1.5, 0.2 + (rng() - 0.5) * 0.5, 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
      // stem hollow + the suture groove that makes the two cheeks
      wash(0, -0.92 * R, 0.36 * R, '120,36,34', 0.62);
      c.lineCap = 'round';
      var widths = [0.24, 0.14, 0.07, 0.026], alphas = [0.07, 0.1, 0.16, 0.3];
      for (i = 0; i < 4; i++) {
        c.beginPath(); c.moveTo(0.0, -0.86 * R); c.bezierCurveTo(-0.2 * R, -0.45 * R, -0.3 * R, 0.25 * R, -0.06 * R, 0.9 * R);
        c.strokeStyle = 'rgba(146,44,36,' + alphas[i] + ')'; c.lineWidth = widths[i] * R; c.stroke();
      }
      c.beginPath(); c.moveTo(0.075 * R, -0.78 * R); c.bezierCurveTo(-0.1 * R, -0.45 * R, -0.2 * R, 0.25 * R, 0.03 * R, 0.84 * R);
      c.strokeStyle = 'rgba(255,232,196,0.22)'; c.lineWidth = 0.07 * R; c.stroke();
      // broad, soft, velvety highlight (peach skin is matte, never glassy)
      c.save();
      c.translate(-0.38 * R, -0.42 * R); c.rotate(-0.62); c.scale(1, 0.7);
      g = c.createRadialGradient(0, 0, 0, 0, 0, 0.6 * R);
      g.addColorStop(0, 'rgba(255,248,226,0.46)'); g.addColorStop(0.5, 'rgba(255,248,226,0.18)'); g.addColorStop(1, 'rgba(255,248,226,0)');
      c.fillStyle = g; c.fillRect(-R, -R, 2 * R, 2 * R);
      c.restore();
      c.save();
      c.translate(0.34 * R, -0.5 * R); c.rotate(0.5); c.scale(1, 0.65);
      g = c.createRadialGradient(0, 0, 0, 0, 0, 0.32 * R);
      g.addColorStop(0, 'rgba(255,244,220,0.2)'); g.addColorStop(1, 'rgba(255,244,220,0)');
      c.fillStyle = g; c.fillRect(-R, -R, 2 * R, 2 * R);
      c.restore();
      // the form turns away: warm shade, stronger on the lower right
      g = c.createRadialGradient(-0.16 * R, -0.2 * R, 0.7 * R, -0.16 * R, -0.2 * R, 1.3 * R);
      g.addColorStop(0, 'rgba(134,40,30,0)'); g.addColorStop(1, 'rgba(134,40,30,0.56)');
      c.fillStyle = g; c.fillRect(-half, -half, half * 2, half * 2);
      // downy rim light + bounce from the table on the lower edge
      g = c.createRadialGradient(0.1 * R, 0.2 * R, 0.86 * R, 0.1 * R, 0.2 * R, 1.02 * R);
      g.addColorStop(0, 'rgba(255,206,170,0)'); g.addColorStop(1, 'rgba(255,206,170,0.24)');
      c.fillStyle = g; c.fillRect(-half, -half, half * 2, half * 2);
      // sugar-sand coat: thousands of tiny crystals, pale ones catching light and warm ones in shadow
      var n = Math.round(9000 * (R / 95) * (R / 95));
      for (i = 0; i < n; i++) {
        var x = (rng() * 2 - 1) * R * 1.08, y = (rng() * 2 - 1) * R * 1.04;
        var lit = clamp(0.62 - (x * 0.55 + y * 0.7) / R * 0.5, 0.18, 1);
        var sz = 0.4 + rng() * 0.8;
        if (rng() < 0.68) { c.fillStyle = '#fffaf0'; c.globalAlpha = (0.1 + rng() * 0.42) * lit; }
        else { c.fillStyle = '#a2402c'; c.globalAlpha = 0.05 + rng() * 0.14; }
        c.fillRect(x, y, sz, sz);
      }
      c.fillStyle = '#ffffff';
      for (i = 0; i < Math.round(n / 260); i++) {   // a few crystals glint
        var sx = (rng() * 2 - 1) * R * 0.95, sy = (rng() * 2 - 1) * R * 0.9;
        c.globalAlpha = 0.7 + rng() * 0.3;
        var s2 = 0.7 + rng() * 0.6;
        c.beginPath(); c.arc(sx, sy, s2 * 0.6, 0, TAU); c.fill();
        c.globalAlpha = 0.28;
        c.fillRect(sx - s2 * 1.4, sy - 0.2, s2 * 2.8, 0.4); c.fillRect(sx - 0.2, sy - s2 * 1.4, 0.4, s2 * 2.8);
      }
      c.globalAlpha = 1;
      c.restore();
    }

    function polyPath(c, p, k) {
      c.beginPath();
      c.moveTo(p[0] * k, p[1] * k);
      for (var i = 2; i < p.length; i += 2) c.lineTo(p[i] * k, p[i + 1] * k);
      c.closePath();
    }

    function bakeAtlas() {
      var aw = Math.ceil(Math.max(256, R * 2.7 * dpr)), x = 0, y = 0, rowH = 0, i, f, pad = 2.5;
      for (i = 0; i < flakes.length; i++) {
        f = flakes[i];
        f.sw = Math.ceil((f.bb[2] - f.bb[0] + pad * 2) * dpr);
        f.sh = Math.ceil((f.bb[3] - f.bb[1] + pad * 2) * dpr);
        if (x + f.sw > aw) { x = 0; y += rowH + 1; rowH = 0; }
        f.sx = x; f.sy = y; x += f.sw + 1; if (f.sh > rowH) rowH = f.sh;
      }
      atlasH = y + rowH + 2;
      atlas.width = aw; atlas.height = atlasH * 3;
      var c = atlas.getContext('2d'), half = R * 1.2, band;
      for (i = 0; i < flakes.length; i++) {
        f = flakes[i];
        var rad = Math.max(4, (f.bb[2] - f.bb[0] + f.bb[3] - f.bb[1]) / 4);
        for (band = 0; band < 3; band++) {
          c.save();
          c.setTransform(1, 0, 0, 1, 0, 0);
          c.beginPath(); c.rect(f.sx, f.sy + band * atlasH, f.sw, f.sh); c.clip();
          c.setTransform(dpr, 0, 0, dpr, f.sx - (f.bb[0] - pad) * dpr, f.sy + band * atlasH - (f.bb[1] - pad) * dpr);
          if (band === 0) {            // intact piece, slightly over-size so neighbours overlap seamlessly
            polyPath(c, f.lp, 1 + 1.3 / rad); c.clip();
            c.drawImage(shellImg, -f.mc[0] * R - half, -f.mc[1] * R - half, half * 2, half * 2);
          } else if (band === 1) {     // loose flake: paler, chipped rim, hairline crazing
            c.save(); c.translate(-f.mc[0] * R, -f.mc[1] * R); silhouette(c, 1.0); c.restore(); c.clip();
            polyPath(c, f.lp, 0.965); c.save(); c.clip();
            c.drawImage(shellImg, -f.mc[0] * R - half, -f.mc[1] * R - half, half * 2, half * 2);
            c.fillStyle = 'rgba(255,248,236,0.5)'; c.fillRect(f.bb[0] - 3, f.bb[1] - 3, f.bb[2] - f.bb[0] + 6, f.bb[3] - f.bb[1] + 6);
            var nv = f.lp.length / 2;
            if (nv > 4) {
              var a = Math.floor(f.cz[0] * nv), b = (a + 2 + Math.floor(f.cz[1] * (nv - 3))) % nv;
              var mx = (f.cz[2] - 0.5) * rad * 0.7, my = (f.cz[3] - 0.5) * rad * 0.7;
              c.beginPath(); c.moveTo(f.lp[a * 2], f.lp[a * 2 + 1]); c.lineTo(mx, my); c.lineTo(f.lp[b * 2], f.lp[b * 2 + 1]);
              c.strokeStyle = 'rgba(160,70,44,0.4)'; c.lineWidth = 0.6; c.stroke();
              c.translate(-0.5, -0.5); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 0.5; c.stroke(); c.translate(0.5, 0.5);
            }
            polyPath(c, f.lp, 0.965);
            c.strokeStyle = 'rgba(255,252,244,0.85)'; c.lineWidth = 1.6; c.stroke();
            c.translate(-0.7, -0.9);
            polyPath(c, f.lp, 0.965);
            c.strokeStyle = 'rgba(150,62,40,0.35)'; c.lineWidth = 1.1; c.stroke();
            c.restore();
          } else {                     // soft shadow under a loose flake
            c.save(); c.translate(-f.mc[0] * R, -f.mc[1] * R); silhouette(c, 1.0); c.restore(); c.clip();
            polyPath(c, f.lp, 0.965);
            c.fillStyle = 'rgba(150,66,24,0.55)'; c.fill();
          }
          c.restore();
        }
      }
    }

    function bakeTexture() {
      var s = 128;
      texTile = document.createElement('canvas');
      texTile.width = texTile.height = s;
      var c = texTile.getContext('2d'), i;
      for (i = 0; i < 520; i++) {
        var lightDot = Math.random() < 0.5;
        c.fillStyle = lightDot ? 'rgba(255,244,216,' + rnd(0.04, 0.14) + ')' : 'rgba(190,96,36,' + rnd(0.03, 0.1) + ')';
        var r = rnd(0.5, 1.8);
        c.beginPath(); c.arc(Math.random() * s, Math.random() * s, r, 0, TAU); c.fill();
      }
      for (i = 0; i < 16; i++) {
        c.strokeStyle = Math.random() < 0.5 ? 'rgba(255,244,216,0.07)' : 'rgba(190,96,36,0.06)';
        c.lineWidth = rnd(0.8, 2);
        var x = Math.random() * s, y = Math.random() * s;
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + rnd(-20, 20), y + rnd(-20, 20), x + rnd(-30, 30), y + rnd(-30, 30)); c.stroke();
      }
      try { texPat = lc.createPattern(texTile, 'repeat'); } catch (e) { texPat = null; }
    }

    /* ---------- deformation ---------- */
    function applyField(fd, x, y, out) {
      var ux = fd.ux, uy = fd.uy;
      if (!fd.held) {                       // part of the stretch stays as the lump's new shape
        var q = clamp(1 - fd.r, 0, 1.12);
        var al = x * ux + y * uy, pe0 = -x * uy + y * ux;
        al *= lerp(1, fd.k, q); pe0 *= lerp(1, fd.kp, q);
        x = ux * al - uy * pe0; y = uy * al + ux * pe0;
      }
      var amp = fd.r * softS * softS;
      var t = ((x - fd.ax) * ux + (y - fd.ay) * uy) / fd.len, tc = clamp(t, 0, 1);
      var w = tc * tc * (3 - 2 * tc) * 0.6 + tc * 0.4;
      var bell = Math.sin(Math.PI * tc);
      var e = fd.e * amp;
      var nk = clamp(0.45 * e, -0.08, 0.62);
      var pe = -(x - fd.ax) * uy + (y - fd.ay) * ux;
      var dpe = -pe * nk * bell;
      out[0] = x - uy * dpe + (fd.dax * (1 - w) + fd.dx * w) * amp;
      out[1] = y + ux * dpe + (fd.day * (1 - w) + fd.dy * w) * amp + bell * clamp(e, 0, 1.4) * R * 0.17 * fd.sag;
    }
    function applyFields(x, y, out) {
      out[0] = x; out[1] = y;
      for (var i = 0; i < fields.length; i++) applyField(fields[i], out[0], out[1], out);
    }
    function baseMap(mx, my, out) {
      var f = 1;
      if (lumpS > 0.001) { var phi = Math.atan2(my / YS, mx); f = lerp(1, lumpR(phi) / plumR(phi), lumpS); }
      out[0] = (S[0] * mx + S[1] * my) * f * R;
      out[1] = (S[2] * mx + S[3] * my) * f * R;
    }
    function F(mx, my, out) {              // material -> screen
      baseMap(mx, my, out);
      var x = out[0] * sqx, y = botY - (botY - out[1]) * sqy + offY;
      applyFields(x, y, out);
      var fl = floorY - cy;
      if (out[1] > fl) out[1] = fl + (out[1] - fl) * 0.12;
      out[0] += cx; out[1] += cy;
    }
    function stretchE() {
      var e = 0;
      for (var i = 0; i < fields.length; i++) { var v = fields[i].e * fields[i].r * softS * softS; if (v > e) e = v; }
      return e;
    }

    function computeFrame() {
      var i, k;
      var dp = dep * (0.1 + 0.9 * softS) * (1 - 0.45 * Math.min(1, stretchE()));
      sqx = 1 + 0.3 * dp; sqy = 1 - 0.2 * dp;
      botY = -1e9;
      for (i = 0; i < NB; i++) { baseMap(bm[i * 2], bm[i * 2 + 1], tmp); if (tmp[1] > botY) botY = tmp[1]; }
      offY = R * mBot0 * 0.975 - botY;
      var raw = bs; raw.length = NB * 2;
      for (i = 0; i < NB; i++) { F(bm[i * 2], bm[i * 2 + 1], tmp); raw[i * 2] = tmp[0]; raw[i * 2 + 1] = tmp[1]; }
      // ragged, wavy edge where the sheet is pulled thin
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, offs = [];
      for (i = 0; i < NB; i++) {
        var a = ((i - 1 + NB) % NB) * 2, b = ((i + 1) % NB) * 2;
        var dx = raw[b] - raw[a], dy = raw[b + 1] - raw[a + 1], d = hyp(dx, dy) || 1;
        var rag = clamp((d / (restSp[i] * R) - 1.3) / 1.2, 0, 1);
        offs.push(rag * bnoise[i] * R * 0.05 * (-dy / d), rag * bnoise[i] * R * 0.05 * (dx / d));
      }
      for (i = 0; i < NB; i++) {
        raw[i * 2] += offs[i * 2]; raw[i * 2 + 1] += offs[i * 2 + 1];
        if (raw[i * 2] < x0) x0 = raw[i * 2]; if (raw[i * 2] > x1) x1 = raw[i * 2];
        if (raw[i * 2 + 1] < y0) y0 = raw[i * 2 + 1]; if (raw[i * 2 + 1] > y1) y1 = raw[i * 2 + 1];
      }
      bbox[0] = x0; bbox[1] = y0; bbox[2] = x1; bbox[3] = y1;
      for (k = 0; k < flakes.length; k++) {
        var f = flakes[k];
        if (f.gone) continue;
        F(f.mx, f.my, tmp); F(f.mx + 0.05, f.my, tmp2);
        f.px = tmp[0] + f.jx * f.lo; f.py = tmp[1] + f.jy * f.lo;
        f.pa = Math.atan2(tmp2[1] - tmp[1], tmp2[0] - tmp[0]) + f.rot * f.lo;
      }
    }

    /* ---------- drawing ---------- */
    function clayPath(c) {
      var n = NB, i;
      c.beginPath();
      c.moveTo((bs[(n - 1) * 2] + bs[0]) / 2, (bs[(n - 1) * 2 + 1] + bs[1]) / 2);
      for (i = 0; i < n; i++) {
        var j = (i + 1) % n;
        c.quadraticCurveTo(bs[i * 2], bs[i * 2 + 1], (bs[i * 2] + bs[j * 2]) / 2, (bs[i * 2 + 1] + bs[j * 2 + 1]) / 2);
      }
      c.closePath();
    }

    function drawClay(c) {
      var w = bbox[2] - bbox[0], h = bbox[3] - bbox[1], m = Math.max(w, h), g, i;
      c.save();
      clayPath(c);
      c.clip();
      g = c.createRadialGradient(bbox[0] + w * 0.32, bbox[1] + h * 0.26, m * 0.03, bbox[0] + w * 0.42, bbox[1] + h * 0.4, m * 0.9);
      g.addColorStop(0, '#ffe3ae'); g.addColorStop(0.3, '#fccb80'); g.addColorStop(0.62, '#f7ad5a'); g.addColorStop(0.86, '#ea8d42'); g.addColorStop(1, '#cf6e34');
      c.fillStyle = g; c.fillRect(bbox[0] - 4, bbox[1] - 4, w + 8, h + 8);
      if (texPat) {
        c.save(); c.translate(Math.round(bbox[0]), Math.round(bbox[1])); c.globalAlpha = 0.9; c.fillStyle = texPat;
        c.fillRect(-4, -4, w + 8, h + 8); c.restore();
      }
      // stretched band: thinner and paler, with taffy striations
      var fd = null, best = 0.12;
      for (i = 0; i < fields.length; i++) { var v = fields[i].e * Math.abs(fields[i].r) * softS * softS; if (v > best) { best = v; fd = fields[i]; } }
      if (fd) {
        var amp = fd.r * softS * softS;
        var ax = cx + fd.ax + fd.dax * amp, ay = cy + fd.ay + fd.day * amp;
        var gx = cx + fd.gx + fd.dx * amp, gy = cy + fd.gy + fd.dy * amp;
        var al = 0.8 * clamp(best / 1.3, 0, 1);
        g = c.createLinearGradient(ax, ay, gx, gy);
        g.addColorStop(0.02, 'rgba(255,242,212,0)'); g.addColorStop(0.5, 'rgba(255,242,212,' + al + ')'); g.addColorStop(0.98, 'rgba(255,242,212,0)');
        c.fillStyle = g; c.fillRect(bbox[0] - 4, bbox[1] - 4, w + 8, h + 8);
        var sa = clamp(best / 1.2, 0, 1), j, s;
        c.lineCap = 'round';
        for (j = -3; j <= 3; j++) {
          c.beginPath();
          for (s = 0; s <= 14; s++) {
            var tt = 0.06 + 0.88 * s / 14;
            var bx = fd.ax + fd.ux * fd.len * tt - fd.uy * j * 0.2 * R, by = fd.ay + fd.uy * fd.len * tt + fd.ux * j * 0.2 * R;
            applyField(fd, bx, by, tmp);
            if (s) c.lineTo(cx + tmp[0], cy + tmp[1]); else c.moveTo(cx + tmp[0], cy + tmp[1]);
          }
          c.strokeStyle = (j & 1) ? 'rgba(255,246,222,' + (0.2 * sa) + ')' : 'rgba(214,116,48,' + (0.18 * sa) + ')';
          c.lineWidth = (j & 1) ? 2.2 : 3; c.stroke();
        }
      }
      // soft rounded edge: darker toward the lower right, lighter on the upper-left rim
      c.lineJoin = 'round';
      c.save(); c.translate(-R * 0.05, -R * 0.07);
      clayPath(c); c.strokeStyle = 'rgba(188,88,36,0.2)'; c.lineWidth = R * 0.26; c.stroke();
      c.strokeStyle = 'rgba(178,78,34,0.2)'; c.lineWidth = R * 0.12; c.stroke();
      c.restore();
      c.save(); c.translate(R * 0.035, R * 0.045);
      clayPath(c); c.strokeStyle = 'rgba(255,240,210,0.3)'; c.lineWidth = R * 0.07; c.stroke();
      c.restore();
      // finger dent
      var d = dep * softS;
      if (d > 0.02) {
        var r = R * (0.2 + 0.1 * d), x = dentX, y = dentY;
        g = c.createRadialGradient(x - r * 0.16, y - r * 0.2, 0, x - r * 0.1, y - r * 0.12, r);
        g.addColorStop(0, 'rgba(176,84,30,' + (0.4 * d) + ')'); g.addColorStop(0.55, 'rgba(176,84,30,' + (0.2 * d) + ')'); g.addColorStop(1, 'rgba(176,84,30,0)');
        c.fillStyle = g; c.fillRect(x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6);
        g = c.createRadialGradient(x + r * 0.42, y + r * 0.5, 0, x + r * 0.42, y + r * 0.5, r * 0.72);
        g.addColorStop(0, 'rgba(255,244,216,' + (0.5 * d) + ')'); g.addColorStop(1, 'rgba(255,244,216,0)');
        c.fillStyle = g; c.fillRect(x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6);
      }
      c.restore();
    }

    function drawFlakes(c) {
      var i, f, co, si, k, e, n = flakes.length;
      for (i = 0; i < n; i++) {
        f = flakes[i];
        if (f.gone) continue;
        co = Math.cos(f.pa) * dpr * f.sc; si = Math.sin(f.pa) * dpr * f.sc;
        var ox = f.bb[0] - 2.5, oy = f.bb[1] - 2.5, dw = f.sw / dpr, dh = f.sh / dpr;
        if (f.lo > 0.01) {
          c.setTransform(co, si, -si, co, (f.px + 0.9 * f.lo) * dpr, (f.py + 1.5 * f.lo) * dpr);
          c.globalAlpha = f.lo * 0.8;
          c.drawImage(atlas, f.sx, f.sy + atlasH * 2, f.sw, f.sh, ox, oy, dw, dh);
        }
        c.setTransform(co, si, -si, co, f.px * dpr, f.py * dpr);
        if (f.lo < 0.99) { c.globalAlpha = 1; c.drawImage(atlas, f.sx, f.sy, f.sw, f.sh, ox, oy, dw, dh); }
        if (f.lo > 0.01) { c.globalAlpha = f.lo; c.drawImage(atlas, f.sx, f.sy + atlasH, f.sw, f.sh, ox, oy, dw, dh); }
      }
      c.globalAlpha = 1;
      c.lineCap = 'round'; c.lineJoin = 'round';
      for (i = 0; i < edges.length; i++) {
        e = edges[i];
        if (e.lv < 0.02 || e.grow <= 0) continue;
        f = flakes[e.a];
        var g = flakes[e.b];
        if (f.gone || g.gone) continue;
        var al = (1 - Math.max(f.lo, g.lo)) * Math.min(1, e.lv * 1.6);
        if (al < 0.03) continue;
        co = Math.cos(f.pa) * dpr; si = Math.sin(f.pa) * dpr;
        c.setTransform(co, si, -si, co, f.px * dpr, f.py * dpr);
        var np = e.lp.length / 2, m = Math.max(2, Math.ceil(np * Math.min(1, e.grow)));
        c.beginPath();
        if (e.rev) { c.moveTo(e.lp[(np - 1) * 2], e.lp[(np - 1) * 2 + 1]); for (k = np - 2; k >= np - m; k--) c.lineTo(e.lp[k * 2], e.lp[k * 2 + 1]); }
        else { c.moveTo(e.lp[0], e.lp[1]); for (k = 1; k < m; k++) c.lineTo(e.lp[k * 2], e.lp[k * 2 + 1]); }
        c.strokeStyle = 'rgba(255,250,236,' + (0.55 * al) + ')'; c.lineWidth = 2.1 + 0.9 * e.lv; c.stroke();
        c.strokeStyle = 'rgba(128,36,30,' + (0.85 * al) + ')'; c.lineWidth = 0.55 + 0.65 * e.lv; c.stroke();
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawHoles(c) {
      var fd = null, best = 1.45, i;
      for (i = 0; i < fields.length; i++) { var v = fields[i].e * fields[i].r * softS * softS; if (v > best) { best = v; fd = fields[i]; } }
      if (!fd) { holeOpen = false; return; }
      if (!holeOpen) { holeOpen = true; audio.pop(); }
      var hs = clamp((best - 1.45) / 0.8, 0, 1);
      var T = [0.5, 0.36, 0.64], P = [0.12, -0.34, 0.36], Lk = [1, 0.62, 0.5];
      for (i = 0; i < 3; i++) {
        var bx = fd.ax + fd.ux * fd.len * T[i] - fd.uy * P[i] * R, by = fd.ay + fd.uy * fd.len * T[i] + fd.ux * P[i] * R;
        applyField(fd, bx, by, tmp);
        applyField(fd, bx + fd.ux * 4, by + fd.uy * 4, tmp2);
        var ang = Math.atan2(tmp2[1] - tmp[1], tmp2[0] - tmp[0]);
        var rl = R * 0.3 * hs * Lk[i] * Math.min(2, best / 1.5), rw = R * 0.06 * hs * Lk[i];
        if (rl < 1 || rw < 0.5) continue;
        c.save();
        c.translate(cx + tmp[0], cy + tmp[1]); c.rotate(ang);
        c.beginPath();
        c.moveTo(-rl, 0); c.bezierCurveTo(-rl * 0.5, -rw * 1.5, rl * 0.4, -rw * 1.2, rl, 0);
        c.bezierCurveTo(rl * 0.5, rw * 1.4, -rl * 0.4, rw * 1.3, -rl, 0);
        c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill();
        c.globalCompositeOperation = 'source-atop';
        c.strokeStyle = 'rgba(255,242,212,0.75)'; c.lineWidth = 2; c.stroke();
        c.restore();
      }
    }

    function drawStem(c, x, y, ang, k) {
      c.save();
      c.translate(x, y); c.rotate(ang); c.scale(k, k);
      c.lineCap = 'round'; c.lineJoin = 'round';
      // leaf: long, pointed and slightly folded, like a real peach leaf
      var g = c.createLinearGradient(4, -22, 30, -6);
      g.addColorStop(0, '#a9d26a'); g.addColorStop(0.5, '#6fae45'); g.addColorStop(1, '#3f7f33');
      c.beginPath(); c.moveTo(3, -9); c.bezierCurveTo(9, -23, 24, -25, 37, -17); c.bezierCurveTo(26, -7, 11, -3, 3, -9); c.closePath();
      c.fillStyle = g; c.fill();
      c.save(); c.clip();
      c.beginPath(); c.moveTo(3, -9); c.bezierCurveTo(14, -12, 26, -15, 37, -17); c.lineTo(26, -4); c.lineTo(6, -2); c.closePath();
      c.fillStyle = 'rgba(30,84,36,0.3)'; c.fill();                      // shaded lower half
      c.strokeStyle = 'rgba(226,246,190,0.45)'; c.lineWidth = 0.5;
      for (var i = 0; i < 6; i++) {                                       // side veins
        var t = 0.14 + i * 0.14, vx = 3 + 34 * t, vy = -9 - 8 * t;
        c.beginPath(); c.moveTo(vx, vy); c.lineTo(vx + 5, vy - 5.5); c.moveTo(vx, vy); c.lineTo(vx + 6, vy + 3.5); c.stroke();
      }
      c.restore();
      c.beginPath(); c.moveTo(3.5, -9.2); c.bezierCurveTo(14, -12, 26, -15, 36.5, -17);
      c.strokeStyle = 'rgba(232,248,200,0.85)'; c.lineWidth = 0.9; c.stroke();
      // short woody stem
      c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(0.5, -7, 5, -15);
      c.strokeStyle = '#4e3220'; c.lineWidth = 4.6; c.stroke();
      c.strokeStyle = '#7d5434'; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.moveTo(-0.8, 2); c.quadraticCurveTo(-0.4, -7, 4, -14.5);
      c.strokeStyle = 'rgba(214,170,120,0.8)'; c.lineWidth = 0.9; c.stroke();
      c.beginPath(); c.ellipse(5.2, -15.4, 2.5, 1.9, -0.5, 0, TAU); c.fillStyle = '#5c3b25'; c.fill();
      c.beginPath(); c.ellipse(5.2, -15.6, 1.3, 0.9, -0.5, 0, TAU); c.fillStyle = '#b58a5c'; c.fill();
      c.restore();
    }

    function drawPart(c, p) {
      var a = p.fade < 1 ? p.fade : 1;
      if (a <= 0) return;
      if (p.type === 'crumb') {
        c.save(); c.globalAlpha = a; c.translate(p.x, p.y); c.rotate(p.rot);
        c.fillStyle = p.col; c.fillRect(-p.sz / 2, -p.sz / 2 * (p.rest ? 0.6 : 1), p.sz, p.sz * (p.rest ? 0.6 : 1));
        c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(-p.sz / 2, -p.sz / 2 * (p.rest ? 0.6 : 1), p.sz * 0.5, p.sz * 0.3);
        c.restore();
      } else if (p.type === 'chip') {
        var f = flakes[p.fi];
        if (!f) return;
        c.save(); c.globalAlpha = a; c.translate(p.x, p.y);
        if (p.rest) { c.fillStyle = 'rgba(18,8,36,0.3)'; c.beginPath(); c.ellipse(1, 2, Math.max(2, f.sw / dpr * 0.32 * p.sc), 1.6, 0, 0, TAU); c.fill(); }
        c.scale(1, p.sy); c.rotate(p.rot); c.scale(p.sc, p.sc);
        c.drawImage(atlas, f.sx, f.sy + atlasH, f.sw, f.sh, f.bb[0] - 2.5, f.bb[1] - 2.5, f.sw / dpr, f.sh / dpr);
        c.restore();
      } else if (p.type === 'stem') {
        c.save(); c.globalAlpha = a;
        if (p.rest) { c.fillStyle = 'rgba(18,8,36,0.3)'; c.beginPath(); c.ellipse(p.x + 6, p.y + 3, 13, 2.4, 0, 0, TAU); c.fill(); }
        drawStem(c, p.x, p.y, p.rot, R / 95);
        c.restore();
      }
    }

    function draw() {
      if (destroyed || !W) return;
      computeFrame();
      var i, g;
      lc.setTransform(1, 0, 0, 1, 0, 0);
      lc.globalCompositeOperation = 'source-over'; lc.globalAlpha = 1;
      lc.clearRect(0, 0, layer.width, layer.height);
      lc.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawClay(lc);
      drawFlakes(lc);
      drawHoles(lc);
      if (dip > 0) {                         // fresh-dip gloss sweep
        var t = 1 - dip, bx = cx - R * 1.6 + R * 3.2 * t;
        lc.save(); lc.globalCompositeOperation = 'source-atop';
        g = lc.createLinearGradient(bx - R * 0.5, cy - R * 0.3, bx + R * 0.5, cy + R * 0.3);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,' + (0.6 * Math.sin(Math.PI * clamp(t * 1.1, 0, 1))) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
        lc.fillStyle = g; lc.fillRect(0, 0, W, H);
        lc.restore();
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // contact shadow
      var bw = bbox[2] - bbox[0], lift = Math.max(0, floorY - bbox[3]);
      var sxc = (bbox[0] + bbox[2]) / 2 + R * 0.06, rx = bw * 0.56, ry = R * 0.15, sa = 0.62 / (1 + lift / (R * 0.5));
      ctx.save(); ctx.translate(sxc, floorY + R * 0.02); ctx.scale(1, ry / rx);
      g = ctx.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx);
      g.addColorStop(0, 'rgba(20,9,40,' + sa + ')'); g.addColorStop(0.6, 'rgba(20,9,40,' + (sa * 0.45) + ')'); g.addColorStop(1, 'rgba(20,9,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill();
      ctx.restore();
      for (i = 0; i < parts.length; i++) if (parts[i].rest && parts[i].y < floorY + 1) drawPart(ctx, parts[i]);
      var dipOff = dip > 0 && !reduced ? Math.sin(Math.PI * (1 - dip)) * R * 0.07 : 0;
      if (stemOn) { F(stemM[0], stemM[1], tmp); drawStem(ctx, tmp[0], tmp[1] + dipOff, 0, R / 95); }
      ctx.save();
      ctx.shadowColor = 'rgba(22,8,42,0.38)'; ctx.shadowBlur = 11 * dpr; ctx.shadowOffsetX = 3 * dpr; ctx.shadowOffsetY = 6 * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, Math.round(dipOff * dpr));
      if (dip > 0 && reduced) ctx.globalAlpha = 1 - dip * 0.6;
      ctx.drawImage(layer, 0, 0);
      ctx.restore();
      for (i = 0; i < flashes.length; i++) {
        var fl = flashes[i], r = R * (0.1 + 0.3 * fl.t);
        g = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, r);
        g.addColorStop(0, 'rgba(255,255,255,' + (0.6 * (1 - fl.t)) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fl.x, fl.y, r, 0, TAU); ctx.fill();
      }
      for (i = 0; i < parts.length; i++) if (!(parts[i].rest && parts[i].y < floorY + 1)) drawPart(ctx, parts[i]);
    }

    /* ---------- particles ---------- */
    var CRUMB_COLS = ['#fff6e4', '#fbd9a0', '#f4a9a0', '#ffffff'];
    function addCrumbs(x, y, n, spread) {
      if (reduced) n = Math.ceil(n * 0.3);
      for (var i = 0; i < n; i++) {
        var p = {
          type: 'crumb', x: x + rnd(-spread, spread), y: y + rnd(-spread, spread), vx: rnd(-70, 70), vy: rnd(-150, -20),
          rot: rnd(0, TAU), vr: rnd(-8, 8), sz: rnd(1.1, 2.9), col: CRUMB_COLS[Math.floor(Math.random() * 4)],
          rest: false, fade: 1, dying: false, fy: floorY + rnd(-3, 10), bounces: 0, sy: 1, sc: 1
        };
        if (reduced) { p.x += rnd(-12, 12); p.y = p.fy; p.rest = true; p.fade = 0.01; p.grow = true; }
        parts.push(p);
      }
    }
    function dropChip(f) {
      f.gone = true;
      var p = {
        type: 'chip', fi: flakes.indexOf(f), x: f.px, y: f.py, vx: rnd(-60, 60), vy: rnd(-90, 10), rot: f.pa, vr: rnd(-6, 6),
        sc: f.sc, sy: 1, tilt: rnd(0, TAU), vt: rnd(5, 11), rest: false, fade: 1, dying: false, fy: floorY + rnd(-2, 10), bounces: 0
      };
      if (reduced) { p.dying = true; p.vx = p.vy = p.vr = 0; p.still = true; }
      parts.push(p);
    }
    function stepParts(dt) {
      var G = 1500 * R / 95, i, p, moving = false, nc = 0, nch = 0;
      for (i = parts.length - 1; i >= 0; i--) {
        p = parts[i];
        if (p.grow) { p.fade += dt * 4; if (p.fade >= 1) { p.fade = 1; p.grow = false; } moving = true; }
        if (!p.rest && !p.still) {
          moving = true;
          p.vy += G * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
          if (p.type === 'chip') { p.tilt += p.vt * dt; p.sy = 0.35 + 0.65 * Math.abs(Math.cos(p.tilt)); }
          if (p.x < 6) { p.x = 6; p.vx = Math.abs(p.vx) * 0.4; }
          if (p.x > W - 6) { p.x = W - 6; p.vx = -Math.abs(p.vx) * 0.4; }
          if (p.y >= p.fy && p.vy > 0) {
            p.y = p.fy; p.bounces++;
            if (p.type !== 'crumb' || Math.random() < 0.3) audio.land();
            if (p.vy < 150 || p.bounces > 2) {
              p.rest = true; p.vx = p.vy = 0;
              if (p.type === 'chip') p.sy = 0.42;
              if (p.type === 'stem') p.rot = 1.25;
            } else { p.vy *= -0.3; p.vx *= 0.55; p.vr *= 0.5; }
          }
        }
        if (p.dying) { moving = true; p.fade -= dt * (p.still ? 3.2 : 1.6); if (p.fade <= 0) { parts.splice(i, 1); continue; } }
        if (p.rest && !p.dying) { if (p.type === 'crumb') nc++; else if (p.type === 'chip') nch++; }
      }
      if (nc > 46 || nch > 12) {            // keep only a small scatter on the floor
        for (i = 0; i < parts.length && (nc > 46 || nch > 12); i++) {
          p = parts[i];
          if (!p.rest || p.dying) continue;
          if (p.type === 'crumb' && nc > 46) { p.dying = true; nc--; }
          else if (p.type === 'chip' && nch > 12) { p.dying = true; nch--; }
        }
      }
      return moving;
    }

    /* ---------- UI text ---------- */
    function grit() {                 // how much loose shell is still on the clay, 0..1
      var n = 0, i;
      for (i = 0; i < flakes.length; i++) if (!flakes[i].gone && flakes[i].stage < 3) n++;
      return flakes.length ? n / flakes.length : 0;
    }
    function setHint(t) { if (hint.textContent !== t) hint.textContent = t; }
    function say(t) { live.textContent = t; }
    function refreshUI() {
      if (phase === 'intact') { setHint('Press to crack the shell'); stage.setAttribute('aria-label', 'Sugared peach in a brittle wax shell. Press to crack the shell.'); }
      else if (phase === 'cracking') { setHint('Keep squeezing'); stage.setAttribute('aria-label', 'Sugared peach with a cracking wax shell. Keep squeezing.'); }
      else { setHint('Stretch and squish the clay'); stage.setAttribute('aria-label', 'Soft clay. Press to squash it, drag to stretch it.'); }
    }

    /* ---------- shell cracking ---------- */
    function loosen(f, delay) {
      if (f.loose) return;
      f.loose = true; f.looseAt = now + delay; f.scT = 0.97; looseCount++;
    }
    function updateEdges(pu, pv) {
      for (var i = 0; i < edges.length; i++) {
        var e = edges[i], a = flakes[e.a], b = flakes[e.b];
        var m = Math.max(a.loose ? 1.2 : a.dmg, b.loose ? 1.2 : b.dmg);
        if (m >= e.rt) {
          var tg = clamp(0.35 + (m - e.rt) / 0.5, 0, 1);
          if (tg > e.tg) {
            if (e.tg === 0) {
              var d0 = hyp(e.pp[0][0] - pu, e.pp[0][1] - pv), last = e.pp[e.pp.length - 1], d1 = hyp(last[0] - pu, last[1] - pv);
              e.rev = d1 < d0; e.grow = 0; e.t0 = now + Math.min(d0, d1) * 0.2;
            }
            e.tg = tg;
          }
        }
      }
    }
    function shellPress(x, y, gain, drag) {
      var mx = (x - cx) / R, my = (y - cy) / R, phi = Math.atan2(my / YS, mx);
      var rr = hyp(mx, my / YS) / plumR(phi);
      if (rr > 1.15) return false;
      rr = Math.min(rr, 0.999);
      var rho = Math.asin(rr) / (Math.PI / 2), pu = rho * Math.cos(phi), pv = rho * Math.sin(phi);
      var newly = 0, i, f, d;
      for (i = 0; i < flakes.length; i++) {
        f = flakes[i];
        if (f.loose) continue;
        d = hyp(f.su - pu, f.sv - pv);
        if (d < RAD) {
          f.dmg += gain * GAIN * Math.pow(1 - d / RAD, PW) * f.brit;
          if (f.dmg >= 1) { loosen(f, d * 0.22); newly++; }
        }
      }
      updateEdges(pu, pv);
      flashes.push({ x: x, y: y, t: 0 });
      addCrumbs(x, y, drag ? 2 : 5 + Math.min(6, newly), R * 0.05);
      audio.crackle(0.55 + 0.45 * gain, Math.min(16, Math.round((drag ? 3 : 6) + newly * 0.8)));
      if (!drag) presses++;
      if (phase === 'intact') { phase = 'cracking'; refreshUI(); say('The shell is cracking.'); }
      if (looseCount / flakes.length >= SOFT_AT) goSoft();
      return true;
    }
    function goSoft() {
      if (phase === 'soft') return;
      phase = 'soft';
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        if (!f.loose) { f.dmg = 1; loosen(f, rnd(0.05, 0.6)); }
      }
      updateEdges(0, 0);
      sfxQ.push({ at: now + 0.14, k: 0.7, n: 10 }, { at: now + 0.3, k: 0.6, n: 9 }, { at: now + 0.48, k: 0.5, n: 7 });
      stemDropAt = now + 0.25;
      refreshUI();
      say('The shell is crazed all over. Stretch and squish the clay.');
    }

    /* ---------- soft clay ---------- */
    function applyWork() {
      var i, f;
      for (i = 0; i < flakes.length; i++) {
        f = flakes[i];
        if (f.gone) continue;
        while (f.stage < 3 && work >= f.th[f.stage]) {
          f.stage++;
          audio.tick(0.5);
          if (f.stage === 1) f.scT = 0.74;
          else if (f.stage === 2) f.scT = 0.5;
          else if (Math.random() < 0.4) { dropChip(f); break; }
          else f.scT = 0.27;
          if (Math.random() < 0.6) addCrumbs(f.px, f.py, 1, 2);
        }
      }
    }
    function shuffleFlakes(amt) {
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        if (f.gone) continue;
        f.tx += rnd(-amt, amt); f.ty += rnd(-amt, amt);
        var r = hyp(f.tx, f.ty / YS);
        if (r > 0.84) { f.tx *= 0.84 / r; f.ty *= 0.84 / r; }
        f.rot += rnd(-1, 1) * amt * 4;
      }
    }
    function updateField(fd) {
      if (fd.two) {
        var vx = fd.gx - fd.a2x, vy = fd.gy - fd.a2y, l = hyp(vx, vy) || 1;
        fd.ux = vx / l; fd.uy = vy / l; fd.ax = fd.a2x; fd.ay = fd.a2y; fd.len = Math.max(0.3 * R, l);
        fd.e = Math.max(0, hyp(fd.gx + fd.dx - fd.a2x - fd.dax, fd.gy + fd.dy - fd.a2y - fd.day) / fd.len - 1);
      } else {
        var dl = hyp(fd.dx, fd.dy);
        if (dl > 2) {
          fd.ux = fd.dx / dl; fd.uy = fd.dy / dl;
          var ell = Math.max(0.45 * R, fd.gx * fd.ux + fd.gy * fd.uy + 0.92 * R);
          fd.ax = fd.gx - fd.ux * ell; fd.ay = fd.gy - fd.uy * ell; fd.len = ell;
          fd.e = dl / ell;
        } else fd.e = 0;
      }
    }

    /* ---------- pointer logic (shared by mouse, touch, pen, keyboard and debug) ---------- */
    function down(id, x, y) {
      if (pointers[id]) up(id);
      var p = { x: x, y: y, sx: x, sy: y, lx: x, ly: y, role: 'none', t0: now, maxd: 0 };
      if (phase !== 'soft') {
        if (!shellPress(x, y, 1, false)) return false;
        p.role = 'crack';
        depV += 5;
        dentX = x; dentY = y;
      } else {
        var gx = x - cx, gy = y - cy, gl = hyp(gx, gy), lim = Math.max(R * 1.05, Math.max(bbox[2] - bbox[0], bbox[3] - bbox[1]) * 0.55);
        if (gl > lim * 1.3 && (x < bbox[0] - 14 || x > bbox[2] + 14 || y < bbox[1] - 14 || y > bbox[3] + 14)) return false;
        if (gl > R * 0.98) { gx *= R * 0.98 / gl; gy *= R * 0.98 / gl; }
        if (primary == null) {
          while (fields.length > 2) { finishField(fields[0]); fields.shift(); }
          var fd = { held: true, two: false, gx: gx, gy: gy, dx: 0, dy: 0, dax: 0, day: 0, a2x: 0, a2y: 0, ux: 1, uy: 0, ax: gx - R, ay: gy, len: R, r: 1, vr: 0, e: 0, sag: 0.55, k: 1, kp: 1 };
          fields.push(fd);
          p.role = 'grab'; p.fd = fd; primary = id;
          dentX = x; dentY = y;
          depV += 4;
          work += 0.6; applyWork();
          audio.squelch(0.7, grit());
        } else if (secondary == null && pointers[primary]) {
          var pf = pointers[primary].fd;
          pf.two = true; pf.a2x = gx; pf.a2y = gy; pf.dax = 0; pf.day = 0;
          updateField(pf);
          p.role = 'anchor'; p.fd = pf; secondary = id;
          audio.squelch(0.4, grit());
        } else return false;
      }
      pointers[id] = p; heldCount++;
      return true;
    }
    function move(id, x, y) {
      var p = pointers[id];
      if (!p) return;
      var dd = hyp(x - p.x, y - p.y);
      p.x = x; p.y = y;
      var tot = hyp(x - p.sx, y - p.sy);
      if (tot > p.maxd) p.maxd = tot;
      if (p.role === 'crack') {
        dentX = x; dentY = y;
        if (phase !== 'soft' && hyp(x - p.lx, y - p.ly) > R * 0.17) { p.lx = x; p.ly = y; shellPress(x, y, 0.42, true); }
      } else if (p.role === 'grab') {
        var fd = p.fd, dx = x - p.sx, dy = y - p.sy, dl = hyp(dx, dy), mxl = R * 3.3;
        if (dl > mxl) { dx *= mxl / dl; dy *= mxl / dl; }
        fd.dx = dx; fd.dy = dy;
        updateField(fd);
        dentX = cx + fd.gx + fd.dx; dentY = cy + fd.gy + fd.dy;
        work += dd / R * 0.45; applyWork();
        if (dd > 0.5) audio.stretch(clamp(dd / 14, 0, 1), fd.e, grit());
      } else if (p.role === 'anchor') {
        p.fd.dax = x - p.sx; p.fd.day = y - p.sy;
        updateField(p.fd);
        work += dd / R * 0.3; applyWork();
        if (dd > 0.5) audio.stretch(clamp(dd / 14, 0, 1), p.fd.e, grit());
      }
    }
    function finishField(fd) {
      // bake the kept part of the stretch into the lump's resting shape
      var ux = fd.ux, uy = fd.uy, k = fd.k, kp = fd.kp;
      var a = k * ux * ux + kp * uy * uy, b = (k - kp) * ux * uy, d = k * uy * uy + kp * ux * ux;
      S = [a * S[0] + b * S[2], a * S[1] + b * S[3], b * S[0] + d * S[2], b * S[1] + d * S[3]];
    }
    function up(id) {
      var p = pointers[id];
      if (!p) return;
      delete pointers[id]; heldCount = Math.max(0, heldCount - 1);
      if (p.role === 'grab') {
        var fd = p.fd;
        fd.held = false; fd.sag = 1;
        fd.k = 1 + Math.min(0.42, 0.24 * fd.e); fd.kp = 1 / Math.sqrt(fd.k);
        primary = null;
        if (secondary != null && pointers[secondary]) { delete pointers[secondary]; heldCount = Math.max(0, heldCount - 1); }
        secondary = null;
        var quick = p.maxd < R * 0.12 && (now - p.t0) < 0.3;
        if (fd.e > 0.25) { audio.recoil(fd.e, grit()); shuffleFlakes(0.05 + 0.07 * Math.min(1.5, fd.e)); work += 0.3 + 0.3 * Math.min(1, fd.e); }
        else if (quick) { sTarget = [1, 0, 0, 1]; sRate = 3.5; sT = 0.45; shuffleFlakes(0.04); work += 0.2; }
        else { shuffleFlakes(0.03); work += 0.2; }
        applyWork();
      } else if (p.role === 'anchor') {
        secondary = null;
      }
    }

    /* ---------- simulation ---------- */
    function step(dt) {
      now += dt;
      var i, f, e, anim = false;
      // scheduled things (sim clock, so the debug stepper drives them too)
      for (i = pendingUps.length - 1; i >= 0; i--) if (now >= pendingUps[i].at) { up(pendingUps[i].id); pendingUps.splice(i, 1); }
      for (i = sfxQ.length - 1; i >= 0; i--) if (now >= sfxQ[i].at) { audio.crackle(sfxQ[i].k, sfxQ[i].n); addCrumbs(cx + rnd(-R, R) * 0.6, cy + rnd(-R, R) * 0.6, 3, 3); sfxQ.splice(i, 1); }
      if (stemDropAt >= 0 && now >= stemDropAt) {
        stemDropAt = -1;
        if (stemOn) {
          stemOn = false; F(stemM[0], stemM[1], tmp);
          var sp = { type: 'stem', x: tmp[0], y: tmp[1], vx: rnd(60, 110) * (Math.random() < 0.5 ? -1 : 1), vy: -170, rot: 0, vr: rnd(3, 6), rest: false, fade: 1, dying: false, fy: floorY + 5, bounces: 0, sy: 1, sc: 1 };
          if (reduced) { sp.x = cx + R * 1.25; sp.y = sp.fy; sp.rest = true; sp.rot = 1.25; }
          parts.push(sp);
        }
      }
      if (auto) stepAuto(dt);
      // cracks
      for (i = 0; i < edges.length; i++) {
        e = edges[i];
        if (e.tg > 0 && (e.grow < 1 || e.lv < e.tg - 0.005) && now >= e.t0) {
          e.grow = Math.min(1, e.grow + dt / 0.1);
          e.lv += (e.tg - e.lv) * Math.min(1, dt * 12);
          anim = true;
        } else if (e.tg > 0 && now < e.t0) anim = true;
      }
      // flakes
      var k6 = Math.min(1, dt * 6), k10 = Math.min(1, dt * 10), k3 = Math.min(1, dt * 3.2);
      for (i = 0; i < flakes.length; i++) {
        f = flakes[i];
        if (f.gone) continue;
        if (f.loose && f.lo < 1) { if (now >= f.looseAt) { f.lo += (1 - f.lo) * k10 + dt * 0.5; if (f.lo > 1) f.lo = 1; } anim = true; }
        if (Math.abs(f.sc - f.scT) > 0.002) { f.sc += (f.scT - f.sc) * k6; anim = true; }
        if (Math.abs(f.mx - f.tx) > 0.0005 || Math.abs(f.my - f.ty) > 0.0005) { f.mx += (f.tx - f.mx) * k3; f.my += (f.ty - f.my) * k3; anim = true; }
      }
      var st = phase === 'soft' ? 1 : (looseCount / flakes.length) * 0.75;
      if (Math.abs(softS - st) > 0.002) { softS += (st - softS) * Math.min(1, dt * 4); anim = true; } else softS = st;
      var lt = phase === 'soft' ? clamp(work / 2.5, 0, 1) : 0;
      if (Math.abs(lumpS - lt) > 0.002) { lumpS += (lt - lumpS) * Math.min(1, dt * 3); anim = true; }
      // press depth spring
      var held = heldCount > 0, tgt = held ? 1 : 0;
      var kd = held ? 260 : 70, cd = held ? 24 : (reduced ? 17 : 7.5);
      var n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n, s;
      for (s = 0; s < n; s++) { depV += ((tgt - dep) * kd - depV * cd) * h; dep += depV * h; }
      if (!held && Math.abs(dep) < 0.002 && Math.abs(depV) < 0.02) { dep = 0; depV = 0; } else if (Math.abs(dep - tgt) > 0.002 || Math.abs(depV) > 0.02) anim = true;
      // stretch fields: recoil with a soft springy overshoot
      var kr = 42, cr = reduced ? 13.5 : 6;
      for (i = fields.length - 1; i >= 0; i--) {
        var fd = fields[i];
        if (fd.held) continue;
        anim = true;
        for (s = 0; s < n; s++) { fd.vr += (-fd.r * kr - fd.vr * cr) * h; fd.r += fd.vr * h; }
        if (Math.abs(fd.r) < 0.003 && Math.abs(fd.vr) < 0.03) { fd.r = 0; finishField(fd); fields.splice(i, 1); }
      }
      // plastic creep of the resting shape
      if (phase === 'soft') {
        var pf = primary != null && pointers[primary] ? pointers[primary].fd : null;
        if (pf && pf.e < 0.12 && !sT) {       // holding a press slowly flattens the lump
          var kf = 1 - Math.exp(-0.5 * dt);
          S[0] += (1.2 - S[0]) * kf; S[1] += (0 - S[1]) * kf; S[2] += (0 - S[2]) * kf; S[3] += (0.84 - S[3]) * kf;
          anim = true;
        }
        if (sT > 0) {
          sT = Math.max(0, sT - dt);
          var ks = 1 - Math.exp(-sRate * dt);
          for (s = 0; s < 4; s++) S[s] += (sTarget[s] - S[s]) * ks;
          anim = true;
        }
        var fro = S[0] * S[0] + S[1] * S[1] + S[2] * S[2] + S[3] * S[3];
        if (fro > 2.75) {                     // very lopsided lumps slump back toward a ball
          var kk = Math.min(1, dt * 0.9 * (fro - 2.6));
          S[0] += (1 - S[0]) * kk; S[1] -= S[1] * kk; S[2] -= S[2] * kk; S[3] += (1 - S[3]) * kk;
          anim = true;
        }
      }
      for (i = flashes.length - 1; i >= 0; i--) { flashes[i].t += dt / 0.24; anim = true; if (flashes[i].t >= 1) flashes.splice(i, 1); }
      if (dip > 0) { dip = Math.max(0, dip - dt / (reduced ? 0.3 : 0.7)); anim = true; }
      if (stepParts(dt)) anim = true;
      if (held || auto || pendingUps.length || sfxQ.length || stemDropAt >= 0) anim = true;
      animFlag = anim;
    }

    function tick(ts) {
      raf = 0;
      if (destroyed) return;
      var dt = lastTs ? (ts - lastTs) / 1000 : 1 / 60;
      lastTs = ts;
      dt = clamp(dt, 0.001, 0.05);
      step(dt);
      draw();
      if (animFlag) raf = requestAnimationFrame(tick); else lastTs = 0;
    }
    function wake() { if (!raf && !destroyed) raf = requestAnimationFrame(tick); }
    function kick() { draw(); wake(); }

    /* ---------- keyboard gestures ---------- */
    var SPOTS = (function () {
      var a = [[0, 0]], i;
      for (i = 0; i < 6; i++) a.push([0.52 * Math.cos(i * 2.4 + 0.5), 0.52 * Math.sin(i * 2.4 + 0.5)]);
      for (i = 0; i < 8; i++) a.push([0.8 * Math.cos(i * 2.36 + 0.2), 0.8 * Math.sin(i * 2.36 + 0.2)]);
      return a;
    })();
    function keyAction() {
      if (auto) return;
      if (pointers.key) up('key');
      if (phase !== 'soft') {
        var s = SPOTS[keyIdx++ % SPOTS.length];
        pm(s[0], s[1], tmp);
        if (down('key', cx + tmp[0] * R, cy + tmp[1] * R)) pendingUps.push({ id: 'key', at: now + 0.13 });
      } else {
        var kind = ['flat', 'stretch', 'knead'][softKey++ % 3];
        auto = { kind: kind, t: 0, started: false, dir: keyDir };
        if (kind === 'stretch') keyDir = -keyDir;
      }
    }
    function stepAuto(dt) {
      var a = auto;
      if (!a.started) {
        a.started = true;
        if (a.kind === 'flat') {
          down('key', cx, cy - R * 0.1);
          sTarget = [1.24, 0, 0, 0.8]; sRate = 4; sT = 0.55;
          say('Squashed flat.');
        } else if (a.kind === 'stretch') {
          a.x0 = cx + a.dir * R * 0.55; a.y0 = cy - R * 0.05;
          a.L = Math.max(R * 0.8, Math.min(R * 2.1, W / 2 - R * 0.55 - 14));
          down('key', a.x0, a.y0);
          say('Stretched out like taffy.');
        } else {
          down('key', cx, cy);
          sTarget = [1, 0, 0, 1]; sRate = 6; sT = 0.6;
          shuffleFlakes(0.16); work += 1.2; applyWork();
          say('Folded and kneaded back into a lump.');
        }
      }
      a.t += dt;
      if (a.kind === 'flat') { if (a.t > 0.55) { up('key'); auto = null; } }
      else if (a.kind === 'stretch') {
        var q = clamp(a.t / (reduced ? 0.9 : 0.6), 0, 1); q = 1 - (1 - q) * (1 - q);
        if (a.t <= 1.2) move('key', a.x0 + a.dir * a.L * q, a.y0 - R * 0.12 * q);
        else { up('key'); auto = null; }
      } else if (a.t > 0.35) { up('key'); auto = null; }
    }

    /* ---------- reset ---------- */
    function resetState(animate) {
      var k;
      for (k in pointers) if (Object.prototype.hasOwnProperty.call(pointers, k)) delete pointers[k];
      heldCount = 0; primary = null; secondary = null; fields = []; auto = null; pendingUps = []; sfxQ = [];
      parts = []; flashes = [];
      phase = 'intact'; presses = 0; looseCount = 0; softS = 0; work = 0; lumpS = 0;
      S = [1, 0, 0, 1]; sT = 0; dep = 0; depV = 0; stemOn = true; stemDropAt = -1;
      keyIdx = 0; softKey = 0; keyDir = 1; holeOpen = false;
      seed = (seed * 1664525 + 1013904223 + Math.floor(Math.random() * 99991)) >>> 0;
      if (!animate && opts.seed != null) seed = opts.seed >>> 0;
      buildShell();
      layout();
      dip = animate ? 1 : 0;
      refreshUI();
    }
    function reset() {
      if (destroyed) return;
      resetState(true);
      audio.seal();
      say('Sealed in a fresh shell. Press to crack it.');
      kick();
    }

    /* ---------- events ---------- */
    function local(ev) { var r = stage.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }
    function onDown(ev) {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      audio.unlock();
      if (auto) { up('key'); auto = null; }
      var p = local(ev);
      if (down('p' + ev.pointerId, p[0], p[1])) {
        try { stage.setPointerCapture(ev.pointerId); } catch (e) {}
      }
      ev.preventDefault();
      try { stage.focus({ preventScroll: true }); } catch (e2) {}
      kick();
    }
    function onMove(ev) {
      if (!pointers['p' + ev.pointerId]) return;
      var p = local(ev);
      move('p' + ev.pointerId, p[0], p[1]);
      wake();
    }
    function onUp(ev) {
      if (!pointers['p' + ev.pointerId]) return;
      up('p' + ev.pointerId);
      try { stage.releasePointerCapture(ev.pointerId); } catch (e) {}
      kick();
    }
    function isPressKey(ev) { return ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar' || ev.keyCode === 13 || ev.keyCode === 32; }
    function onKeyDown(ev) {
      if (!isPressKey(ev)) return;
      ev.preventDefault();
      if (ev.repeat) return;
      audio.unlock();
      keyAction();
      kick();
    }
    function onKeyUp(ev) { if (isPressKey(ev)) ev.preventDefault(); }
    function noDefault(ev) { ev.preventDefault(); }
    function onResetClick() { audio.unlock(); reset(); }
    function onSoundClick() {
      var v = !audio.isOn();
      audio.setOn(v);
      if (v) audio.unlock();
      btnSound.setAttribute('aria-pressed', v ? 'true' : 'false');
      if (v) audio.tick(0.8);
    }
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onUp);
    stage.addEventListener('lostpointercapture', onUp);
    stage.addEventListener('keydown', onKeyDown);
    stage.addEventListener('keyup', onKeyUp);
    stage.addEventListener('contextmenu', noDefault);
    stage.addEventListener('dragstart', noDefault);
    stage.addEventListener('selectstart', noDefault);
    btnReset.addEventListener('click', onResetClick);
    btnSound.addEventListener('click', onSoundClick);

    var ro = null, rzTimer = 0;
    function onResize() {
      if (destroyed) return;
      var w = root.clientWidth, h = root.clientHeight;
      if (w === W && h === H && Math.abs(clamp(window.devicePixelRatio || 1, 1, 3) - dpr) < 0.01) return;
      layout();
      kick();
    }
    function onWinResize() { clearTimeout(rzTimer); rzTimer = setTimeout(onResize, 60); }
    if (window.ResizeObserver) { ro = new ResizeObserver(onResize); ro.observe(root); }
    window.addEventListener('resize', onWinResize);

    /* ---------- go ---------- */
    resetState(false);
    draw();

    function toXY(nx, ny) { return [nx * W, ny * H]; }
    function dbgStep(ms) {
      var left = ms / 1000;
      while (left > 0.0001) { var d = Math.min(1 / 60, left); step(d); left -= d; }
      draw();
    }
    return {
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        clearTimeout(rzTimer);
        if (ro) ro.disconnect();
        window.removeEventListener('resize', onWinResize);
        if (mq) { if (mq.removeEventListener) mq.removeEventListener('change', onMq); else if (mq.removeListener) mq.removeListener(onMq); }
        stage.removeEventListener('pointerdown', onDown);
        stage.removeEventListener('pointermove', onMove);
        stage.removeEventListener('pointerup', onUp);
        stage.removeEventListener('pointercancel', onUp);
        stage.removeEventListener('lostpointercapture', onUp);
        stage.removeEventListener('keydown', onKeyDown);
        stage.removeEventListener('keyup', onKeyUp);
        stage.removeEventListener('contextmenu', noDefault);
        stage.removeEventListener('dragstart', noDefault);
        stage.removeEventListener('selectstart', noDefault);
        btnReset.removeEventListener('click', onResetClick);
        btnSound.removeEventListener('click', onSoundClick);
        audio.close();
        if (root.parentNode) root.parentNode.removeChild(root);
      },
      reset: reset,
      _debug: {
        press: function (nx, ny) { var p = toXY(nx, ny); if (down('dbg', p[0], p[1])) pendingUps.push({ id: 'dbg', at: now + 0.13 }); kick(); },
        hold: function (nx, ny) { var p = toXY(nx, ny); down('dbg', p[0], p[1]); kick(); },
        move: function (nx, ny) { var p = toXY(nx, ny); move('dbg', p[0], p[1]); kick(); },
        release: function () { up('dbg'); kick(); },
        hold2: function (nx, ny) { var p = toXY(nx, ny); down('dbg2', p[0], p[1]); kick(); },
        move2: function (nx, ny) { var p = toXY(nx, ny); move('dbg2', p[0], p[1]); kick(); },
        key: function () { keyAction(); kick(); },
        step: dbgStep,
        setReduced: function (b) { reduced = !!b; },
        sound: function (name, a, b, c) { audio.unlock(); if (audio[name]) audio[name](a, b, c); },
        state: function () {
          var left = 0, i;
          for (i = 0; i < flakes.length; i++) {
            if (phase !== 'soft') { if (!flakes[i].loose) left++; }
            else if (!flakes[i].gone && flakes[i].stage < 3) left++;
          }
          return { phase: phase, shardsLeft: left, total: flakes.length, presses: presses, loose: looseCount, work: Math.round(work * 100) / 100, parts: parts.length, running: !!raf };
        }
      }
    };
  }

  window.WaxSquish = { mount: mount };
})();
