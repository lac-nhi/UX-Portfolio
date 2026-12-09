/* decor-lineart.js — engraved silver-foil illustrations for the drawer fronts.
   Plain ES5, no dependencies. Exposes window.LINE_ART and window.GIFT_ART.

   LINE_ART: each entry is { w, h, kind: 'tall'|'square'|'wide', draw: function () -> SVG markup }.
   Drawings live in the box (0,0)-(w,h) in star units (top-left origin), are mirror-friendly
   (no text) and are drawn like a copper-plate engraving: confident contours (heavier on the
   shadow side) plus fine hatching that models the form. Light comes from the UPPER LEFT.

   Paint contract (the drawings are used as a luminance MASK over a silver-foil gradient):
   only stroke/fill = currentColor (or none), opacities 0.5-1, no ids, no defs, no knock-out
   fills. Lines stop where they would pass behind something.

   GIFT_ART: { w, h, draw } — a small full-colour gift box for the inside of an opened drawer. */
(function () {
  'use strict';

  var MAIN = 0.17,   /* main contour */
      DET = 0.11,    /* secondary detail line */
      HAT = 0.085,   /* hatching */
      RAD = Math.PI / 180;

  function n(v) { return Math.round(v * 1000) / 1000; }
  function xy(x, y) { return n(x) + ',' + n(y); }

  /* wrapper group: currentColor, round caps/joins */
  function g(inner, w) {
    return '<g fill="none" stroke="currentColor" stroke-width="' + (w || MAIN) +
      '" stroke-linecap="round" stroke-linejoin="round">' + inner + '</g>';
  }
  function p(d, extra) { return '<path d="' + d + '"' + (extra || '') + '/>'; }
  /* line attributes: width + opacity */
  function sw(w, o) { return ' stroke-width="' + w + '"' + (o && o < 1 ? ' stroke-opacity="' + o + '"' : ''); }
  var D = sw(DET, 0.9),      /* detail */
      H = sw(HAT, 0.78),     /* hatch */
      HV = sw(0.2);          /* heavy shadow-side contour */
  function solid(o) { return ' fill="currentColor" stroke="none"' + (o && o < 1 ? ' fill-opacity="' + o + '"' : ''); }
  function dot(x, y, r, o) {
    return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '"' + solid(o) + '/>';
  }
  function circ(x, y, r, extra) {
    return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '"' + (extra || '') + '/>';
  }
  function pt(cx, cy, r, deg) { return [cx + r * Math.cos(deg * RAD), cy + r * Math.sin(deg * RAD)]; }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function seg(a, b) { return 'M' + xy(a[0], a[1]) + 'L' + xy(b[0], b[1]); }
  /* circular arc from angle a0 to a1 (degrees, increasing = clockwise on screen) */
  function arc(cx, cy, r, a0, a1) {
    var s = pt(cx, cy, r, a0), e = pt(cx, cy, r, a1);
    return 'M' + xy(s[0], s[1]) + 'A' + n(r) + ',' + n(r) + ' 0 ' + ((a1 - a0) > 180 ? 1 : 0) + ' 1 ' + xy(e[0], e[1]);
  }

  /* engraved sphere: fine contour, heavy shadow edge, crescent hatching lower-right, highlight tick */
  function sphere(cx, cy, r, noHi) {
    var s = circ(cx, cy, r, sw(0.13)) + p(arc(cx, cy, r, -20, 112), HV), i, rr, half,
        nh = Math.min(3, Math.floor((r - 0.12) / 0.23));
    for (i = 1; i <= nh; i++) {
      rr = r - 0.23 * i; half = 66 - 15 * i;
      s += p(arc(cx, cy, rr, 45 - half, 45 + half), H);
    }
    if (!noHi && r >= 0.38) s += p(arc(cx, cy, r * 0.62, 198, 248), sw(HAT, 0.9));
    return s;
  }

  /* 5-point star */
  function starPts(cx, cy, R, r) {
    var a = [], i;
    for (i = 0; i < 10; i++) a.push(pt(cx, cy, (i % 2) ? r : R, -90 + i * 36));
    return a;
  }
  function star5(cx, cy, R, r) {
    var a = starPts(cx, cy, R, r), d = '', i;
    for (i = 0; i < 10; i++) d += (i ? 'L' : 'M') + xy(a[i][0], a[i][1]);
    return d + 'Z';
  }
  function starSolid(cx, cy, R, o) { return p(star5(cx, cy, R, R * 0.42), solid(o)); }
  /* folded (faceted) star: ridges to the points, the facets facing away from the light are hatched */
  function starF(cx, cy, R, r) {
    var a = starPts(cx, cy, R, r), C = [cx, cy], ridges = '', hat = '', i, k, O, I, v, big = R > 0.7;
    for (i = 0; i < 10; i += 2) {
      O = a[i];
      ridges += seg(lerp(C, O, 0.04), lerp(C, O, big ? 0.9 : 0.62));
      for (k = 0; k < 2; k++) {
        I = a[(i + (k ? 1 : 9)) % 10];
        v = [I[0] - (C[0] + O[0]) / 2, I[1] - (C[1] + O[1]) / 2];
        if (big && v[0] + v[1] > 0.02) {
          hat += seg(lerp(C, I, 0.55), lerp(O, I, 0.55));
          if (R > 0.75) hat += seg(lerp(C, I, 0.9), lerp(O, I, 0.86));
        }
      }
    }
    return p(star5(cx, cy, R, r), sw(big ? 0.15 : 0.13)) + p(ridges, sw(big ? 0.08 : 0.07, 0.9)) + (hat ? p(hat, H) : '');
  }

  /* 4-point sparkle (concave diamond) */
  function spark(x, y, r) {
    var k = r * 0.16;
    return 'M' + xy(x, y - r) +
      'Q' + xy(x + k, y - k) + ' ' + xy(x + r, y) +
      'Q' + xy(x + k, y + k) + ' ' + xy(x, y + r) +
      'Q' + xy(x - k, y + k) + ' ' + xy(x - r, y) +
      'Q' + xy(x - k, y - k) + ' ' + xy(x, y - r) + 'Z';
  }
  function sparkSolid(x, y, r, o) { return p(spark(x, y, r), solid(o)); }
  /* faceted sparkle: outline, ridges, hatched shadow facets */
  function sparkF(x, y, r) {
    var k = r * 0.16, C = [x, y], tips = [[x, y - r], [x + r, y], [x, y + r], [x - r, y]],
        ctr = [[x + k, y - k], [x + k, y + k], [x - k, y + k], [x - k, y - k]],
        ridges = '', hat = '', i, j, T, T2, W, E, v, q;
    function Q(a, c, b, t) { var u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; }
    for (i = 0; i < 4; i++) {
      T = tips[i]; T2 = tips[(i + 1) % 4];
      ridges += seg(lerp(C, T, 0.05), lerp(C, T, 0.92));
      W = Q(T, ctr[i], T2, 0.5);
      /* two facets share the waist W: (C,T,W) and (C,T2,W) */
      for (j = 0; j < 2; j++) {
        var TT = j ? T2 : T;
        v = [W[0] - (C[0] + TT[0]) / 2, W[1] - (C[1] + TT[1]) / 2];
        if (v[0] > 0.02 && v[1] > 0.02) {
          E = Q(T, ctr[i], T2, j ? 0.72 : 0.28);
          q = lerp(C, W, 0.52);
          hat += seg(q, lerp(q, E, 0.82));
        }
      }
    }
    return p(spark(x, y, r), sw(0.15)) + p(ridges, sw(0.08, 0.9)) + (r > 0.8 ? p(hat, H) : '');
  }

  /* almond leaf from (x,y) pointing at angle a (deg): thin lit edge, heavy shadow edge, midrib */
  function leaf(x, y, a, len, wid, rib) {
    var shTop = Math.sin(a * RAD) - Math.cos(a * RAD) > 0,
        top = 'M0,0Q' + n(len / 2) + ',' + n(-wid) + ' ' + n(len) + ',0',
        bot = 'M0,0Q' + n(len / 2) + ',' + n(wid) + ' ' + n(len) + ',0';
    return '<g transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + n(a) + ')">' +
      p(shTop ? bot : top, sw(0.09)) + p(shTop ? top : bot, sw(len < 0.6 ? 0.14 : 0.17)) +
      (rib === false || len < 0.6 ? '' : p('M' + n(len * 0.14) + ',0L' + n(len * 0.78) + ',0', sw(0.07, 0.85))) + '</g>';
  }
  /* holly leaf with midrib */
  function holly(x, y, a, L, w) {
    function edge(s) {
      return 'M0,0Q' + n(0.14 * L) + ',' + n(-0.15 * w * s) + ' ' + n(0.25 * L) + ',' + n(-w * s) +
        'Q' + n(0.38 * L) + ',' + n(-0.4 * w * s) + ' ' + n(0.52 * L) + ',' + n(-0.95 * w * s) +
        'Q' + n(0.64 * L) + ',' + n(-0.4 * w * s) + ' ' + n(0.77 * L) + ',' + n(-0.8 * w * s) +
        'Q' + n(0.86 * L) + ',' + n(-0.25 * w * s) + ' ' + n(L) + ',0';
    }
    var shTop = Math.sin(a * RAD) - Math.cos(a * RAD) > 0;
    return '<g transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + n(a) + ')">' +
      p(edge(shTop ? -1 : 1), sw(0.1)) + p(edge(shTop ? 1 : -1), sw(0.17)) +
      p('M' + n(0.1 * L) + ',0L' + n(0.85 * L) + ',0', sw(0.07, 0.85)) + '</g>';
  }
  /* tapered limb between two points (open at the top) */
  function limb(x1, y1, x2, y2, w1, w2) {
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy),
        nx = -dy / len, ny = dx / len;
    return 'M' + xy(x1 + nx * w1, y1 + ny * w1) + 'L' + xy(x2 + nx * w2, y2 + ny * w2) +
      'L' + xy(x2 - nx * w2, y2 - ny * w2) + 'L' + xy(x1 - nx * w1, y1 - ny * w1);
  }
  /* point and tangent angle on a quadratic bezier */
  function qpt(x0, y0, cx, cy, x1, y1, t) {
    var u = 1 - t;
    return {
      x: u * u * x0 + 2 * u * t * cx + t * t * x1,
      y: u * u * y0 + 2 * u * t * cy + t * t * y1,
      a: Math.atan2(2 * u * (cy - y0) + 2 * t * (y1 - cy), 2 * u * (cx - x0) + 2 * t * (x1 - cx)) / RAD
    };
  }
  function mirrorX(w, inner) { return '<g transform="matrix(-1 0 0 1 ' + n(w) + ' 0)">' + inner + '</g>'; }

  /* satin bow centred on its knot at (x,y); s = half span. opts: tails (default true), lift (deg) */
  function bow(x, y, s, opts) {
    opts = opts || {};
    var k = 1 / s, lift = opts.lift || 0,
        small = s < 0.56,
        m = sw(n((small ? 0.12 : 0.15) * k)), f = sw(n(0.09 * k), 0.85),
        loop = p('M-0.15,-0.12C-0.45,-0.8 -1.1,-0.75 -1.08,-0.15C-1.06,0.36 -0.5,0.3 -0.16,0.1', m) +
          p('M-0.32,-0.03C-0.5,-0.42 -0.88,-0.45 -0.9,-0.15C-0.9,0.09 -0.6,0.1 -0.32,0.02Z',
            small ? solid(0.6) : ' fill="currentColor" fill-opacity="0.55"' + sw(n(0.08 * k))),
        out = '<g transform="translate(' + n(x) + ' ' + n(y) + ') scale(' + n(s) + ')">';
    out += '<g transform="rotate(' + lift + ')">' + loop + '</g>';
    out += '<g transform="scale(-1 1) rotate(' + lift + ')">' + loop +
      /* shadow-side loop: one extra fold line */
      (small ? '' : p('M-0.3,0.14C-0.55,0.22 -0.82,0.16 -0.95,-0.02', f)) + '</g>';
    if (opts.tails !== false) {
      out += p('M-0.12,0.2C-0.22,0.55 -0.45,0.85 -0.74,1.08L-0.5,1.04L-0.42,1.26C-0.2,0.95 0,0.6 0.02,0.24', m) +
        p('M0.12,0.2C0.25,0.5 0.5,0.78 0.8,0.98L0.56,0.98L0.5,1.2C0.26,0.95 0.06,0.62 0.02,0.24', m) +
        (small ? '' : p('M0.2,0.42C0.3,0.62 0.42,0.78 0.56,0.9', f));
    }
    out += p('M-0.16,-0.17Q0,-0.23 0.16,-0.17Q0.21,0 0.16,0.18Q0,0.24 -0.16,0.18Q-0.21,0 -0.16,-0.17Z', m) +
      (small ? '' : p('M0.05,-0.1Q0.1,0 0.05,0.11', f));
    return out + '</g>';
  }

  var A = {};

  /* ---------------- TALL ---------------- */

  A.archWindow = { w: 4, h: 6, kind: 'tall', draw: function () {
    var ticks = '', a, y, fan = '';
    /* reveal (depth of the wall): shaded left + top */
    for (a = 186; a <= 326; a += 14) ticks += seg(pt(2, 2.3, 1.25, a), pt(2.11, 2.38, 1.14, a));
    for (y = 2.62; y < 5.25; y += 0.27) ticks += 'M0.75,' + n(y) + 'L0.97,' + n(y + 0.06);
    for (a = 210; a <= 330; a += 30) fan += seg(pt(2.11, 2.38, 0.34, a), pt(2.11, 2.38, 1.14, a));
    return g(
      /* outer moulding, broken by the keystone */
      p('M0.3,5.3V2.3') + p(arc(2, 2.3, 1.7, 180, 261)) + p(arc(2, 2.3, 1.7, 279, 360) + 'V5.3', HV) +
      p('M0.52,5.3V2.3' + arc(2, 2.3, 1.48, 180, 262) + arc(2, 2.3, 1.48, 278, 360) + 'V5.3', sw(0.08, 0.85)) +
      p('M1.72,0.3H2.28L2.17,1.05H1.83Z', sw(0.15)) + p('M2.13,0.46L2.06,0.94', H) +
      /* opening + glazing set back in the reveal */
      p('M0.75,5.3V2.3A1.25,1.25 0 0 1 3.25,2.3V5.3') +
      p('M0.97,5.3V2.38A1.14,1.14 0 0 1 3.25,2.38', D) +
      p(ticks, H) +
      /* fanlight + glazing bars */
      p('M0.97,2.38H3.25', D) + p(arc(2.11, 2.38, 0.34, 180, 360), D) + p(fan, sw(0.09, 0.9)) +
      p('M2.11,2.38V5.3M0.97,3.36H3.25M0.97,4.33H3.25', sw(0.1, 0.9)) +
      /* glass glints */
      p('M1.2,3.12L1.72,2.62M1.5,3.16L1.92,2.76M2.42,5.08L2.94,4.58M2.72,5.1L3.06,4.78', sw(0.075, 0.75)) +
      /* sill with depth */
      p('M0.05,5.3H3.95V5.55H0.05Z') + p('M0.32,5.55V5.82H3.68V5.55', D) + p('M0.55,5.69H3.45', H) +
      sparkSolid(3.62, 0.5, 0.24) + dot(3.2, 0.22, 0.055) + dot(0.42, 0.62, 0.06) + dot(0.72, 0.3, 0.045)
    );
  } };

  A.frenchDoors = { w: 4.4, h: 6.4, kind: 'tall', draw: function () {
    var a, y, fan = '', ticks = '';
    for (a = 216; a <= 324; a += 27) fan += seg(pt(2.3, 2.18, 0.45, a), pt(2.3, 2.18, 1.5, a));
    for (a = 187; a <= 327; a += 12) ticks += seg(pt(2.2, 2.1, 1.6, a), pt(2.3, 2.18, 1.5, a));
    for (y = 2.45; y < 6.0; y += 0.27) ticks += 'M0.6,' + n(y) + 'L0.8,' + n(y + 0.06);
    function door(x0, shade) {
      var x1 = x0 + 0.2, x2 = x0 + 1.3, xm = x0 + 0.75;
      return p('M' + n(x1) + ',2.58H' + n(x2) + 'V4.9H' + n(x1) + 'Z', sw(0.12)) +
        p('M' + n(xm) + ',2.58V4.9M' + n(x1) + ',3.35H' + n(x2) + 'M' + n(x1) + ',4.13H' + n(x2), sw(0.09, 0.9)) +
        /* bevelled lower panel */
        p('M' + n(x1) + ',5.1H' + n(x2) + 'V5.85H' + n(x1) + 'Z', sw(0.12)) +
        p('M' + n(x1 + 0.15) + ',5.25H' + n(x2 - 0.15) + 'V5.7H' + n(x1 + 0.15) + 'Z', sw(0.08, 0.85)) +
        p('M' + n(x1) + ',5.1l0.15,0.15M' + n(x2) + ',5.1l-0.15,0.15M' + n(x1) + ',5.85l0.15,-0.15M' + n(x2) + ',5.85l-0.15,-0.15', sw(0.07, 0.8)) +
        /* glints */
        p('M' + n(x1 + 0.1) + ',' + n(shade ? 4.75 : 3.2) + 'l0.32,-0.36M' + n(xm + 0.12) + ',' + n(shade ? 3.22 : 4.0) + 'l0.3,-0.34', sw(0.075, 0.75));
    }
    return g(
      p('M0.3,6.05V2.1A1.9,1.9 0 0 1 2.2,0.2') + p('M2.2,0.2A1.9,1.9 0 0 1 4.1,2.1V6.05', HV) +
      p('M0.6,6.05V2.1A1.6,1.6 0 0 1 3.8,2.1V6.05', sw(0.14)) +
      p('M0.8,2.18A1.5,1.5 0 0 1 3.8,2.18', D) + p(ticks, H) +
      /* fanlight */
      p(arc(2.3, 2.18, 0.45, 180, 360), D) + p(arc(2.3, 2.18, 0.98, 183, 357), sw(0.08, 0.85)) + p(fan, sw(0.09, 0.9)) +
      p('M0.8,2.18H3.8M0.8,2.38H3.8', sw(0.12)) +
      /* leaves */
      p('M0.8,2.38V6.05', D) + p('M2.3,2.38V6.05', sw(0.14)) +
      door(0.8, false) + door(2.3, true) +
      dot(2.13, 4.52, 0.075) + dot(2.47, 4.52, 0.075) +
      /* threshold + step */
      p('M0.05,6.05H4.35') + p('M0.22,6.05V6.3H4.18V6.05', D) +
      sparkSolid(0.5, 0.52, 0.26) + dot(0.92, 0.26, 0.055) + dot(3.95, 0.5, 0.065) + dot(3.62, 0.22, 0.045)
    );
  } };

  A.ornament = { w: 3, h: 6, kind: 'tall', draw: function () {
    var cx = 1.5, cy = 3.7, r = 1.35;
    return g(
      /* thread, ring, ribbed cap */
      p('M1.5,0.08V1.42', sw(0.09, 0.9)) + dot(1.5, 0.5, 0.05) + dot(1.5, 0.95, 0.05) +
      circ(1.5, 1.62, 0.19, sw(0.13)) +
      p('M1.16,1.86H1.84L1.76,2.34H1.24Z', sw(0.14)) + p('M1.38,1.95V2.26M1.62,1.95V2.26', sw(0.08, 0.85)) +
      /* sphere */
      circ(cx, cy, r, sw(0.14)) + p(arc(cx, cy, r, -22, 112), sw(0.21)) +
      /* jewelled band following the curve of the ball */
      p('M0.17,3.48Q1.5,4.12 2.83,3.48M0.2,3.9Q1.5,4.56 2.8,3.9', D) +
      dot(0.55, 3.82, 0.06) + dot(1.02, 3.98, 0.065) + dot(1.5, 4.04, 0.07) + dot(1.98, 3.98, 0.065) + dot(2.45, 3.82, 0.06) +
      /* crescent hatching on the shadow side */
      p(arc(cx, cy, 1.12, 27, 118) + arc(cx, cy, 0.89, 38, 108) + arc(cx, cy, 0.66, 54, 96) +
        arc(cx, cy, 1.12, -42, -14) + arc(cx, cy, 0.89, -30, -14), H) +
      /* highlight + engraved star */
      p(arc(cx, cy, 1.08, 198, 236), sw(0.09, 0.9)) +
      sparkSolid(1.42, 2.98, 0.3) + dot(1.95, 2.86, 0.045) + dot(0.95, 3.2, 0.045) +
      /* finial drop */
      p('M1.32,5.03L1.5,5.4L1.68,5.03', sw(0.13)) + dot(1.5, 5.62, 0.11) + dot(1.5, 5.88, 0.05)
    );
  } };

  A.tree = { w: 3.8, h: 6.4, kind: 'tall', draw: function () {
    var cx = 1.9, out = '', heavy = '', needles = '', extra = '', orn = '', i, k, m, hw, yB, yT, u, P, prevL = null, prevR = null,
        pts, d, O, a, b, v;
    for (i = 0; i < 5; i++) {
      m = 4 + i; hw = 0.62 + i * 0.27; yB = 2.02 + i * 0.86; yT = yB - 1.05;
      pts = [];
      for (k = 0; k <= m; k++) { u = 2 * k / m - 1; pts.push([cx + hw * u, yB + 0.2 * (1 - u * u)]); }
      /* sides: from under the tier above (or the apex) out to the drooping tips */
      a = i ? prevL : [cx - 0.06, 1.1]; b = i ? prevR : [cx + 0.06, 1.1];
      out += 'M' + xy(a[0], a[1]) + 'Q' + xy(a[0] + (pts[0][0] - a[0]) * 0.4, a[1] + (pts[0][1] - a[1]) * 0.78) + ' ' + xy(pts[0][0], pts[0][1]);
      heavy += 'M' + xy(b[0], b[1]) + 'Q' + xy(b[0] + (pts[m][0] - b[0]) * 0.4, b[1] + (pts[m][1] - b[1]) * 0.78) + ' ' + xy(pts[m][0], pts[m][1]);
      /* scalloped skirt of bough tips */
      d = 'M' + xy(pts[0][0], pts[0][1]);
      for (k = 0; k < m; k++) {
        v = [(pts[k][0] + pts[k + 1][0]) / 2, Math.min(pts[k][1], pts[k + 1][1]) - 0.24];
        d += 'Q' + xy(v[0], v[1]) + ' ' + xy(pts[k + 1][0], pts[k + 1][1]);
        if (k === 0) prevL = [v[0] - 0.02, v[1] + 0.13];
        if (k === m - 1) prevR = [v[0] + 0.02, v[1] + 0.13];
      }
      out += d;
      /* needles: a rib running up each bough; extra ones on the shadow side */
      O = [cx, yT];
      for (k = 0; k <= m; k++) {
        P = pts[k]; u = 2 * k / m - 1;
        needles += seg(lerp(P, O, 0.13), lerp(P, O, 0.46));
        if (u > 0.05 && k < m) {
          P = [(pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2 - 0.2];
          extra += seg(lerp(P, O, 0.1), lerp(P, O, 0.34));
        }
        /* little baubles under alternate tips */
        if (i > 0 && (k + i) % 2 === 0 && k > 0 && k < m) orn += dot(P[0], pts[k][1] + 0.14, 0.075);
      }
    }
    return g(
      starF(1.9, 0.6, 0.5, 0.2) +
      p(out, sw(0.15)) + p(heavy, sw(0.2)) + p(needles, sw(0.09, 0.9)) + p(extra, sw(0.075, 0.75)) + orn +
      /* trunk + pot */
      p('M1.78,5.6V5.88M2.02,5.6V5.88', sw(0.13)) +
      p('M1.38,5.88H2.42L2.28,6.33H1.52Z', sw(0.15)) + p('M1.45,6.02H2.36', sw(0.08, 0.85)) + p('M2.12,6.1L2.08,6.26', H) +
      dot(0.55, 1.0, 0.055) + dot(3.2, 1.3, 0.06) + sparkSolid(3.3, 0.55, 0.2) + dot(0.9, 0.45, 0.045)
    );
  } };

  A.candle = { w: 2.4, h: 6, kind: 'tall', draw: function () {
    var rays = '', a, dots = '';
    for (a = 170; a <= 370; a += 25) {
      if ((a - 170) % 50 === 0) rays += seg(pt(1.2, 1.15, 0.8, a), pt(1.2, 1.15, 1.03, a));
      else dots += dot(1.2 + 0.9 * Math.cos(a * RAD), 1.15 + 0.9 * Math.sin(a * RAD), 0.045);
    }
    return g(
      /* glow */
      p(rays, sw(0.09, 0.9)) + dots +
      /* flame: outer tongue + bright core */
      p('M1.2,0.38C1.6,0.95 1.66,1.5 1.2,1.82', sw(0.19)) + p('M1.2,0.38C0.8,0.95 0.74,1.5 1.2,1.82', sw(0.13)) +
      p('M1.2,1.02C1.36,1.3 1.36,1.52 1.2,1.66C1.04,1.52 1.04,1.3 1.2,1.02Z', solid()) +
      p('M1.2,1.82V2.24', sw(0.12)) +
      /* candle: elliptical top with a melted pool, drips, hatched shadow side */
      p('M0.78,2.3A0.42,0.12 0 0 0 1.62,2.3', sw(0.14)) +
      p('M0.78,2.3A0.42,0.12 0 0 1 1.1,2.19M1.3,2.19A0.42,0.12 0 0 1 1.62,2.3', sw(0.11)) +
      p('M0.78,2.3V4.9') + p('M1.62,2.3V4.9', HV) +
      p('M0.9,2.4C0.9,2.72 0.88,2.96 0.98,2.96C1.08,2.96 1.06,2.7 1.06,2.43', D) +
      p('M1.22,2.43C1.22,2.9 1.2,3.34 1.31,3.34C1.42,3.34 1.4,2.8 1.4,2.4', D) +
      p('M1.4,3.62V4.86M1.18,4.1V4.9', H) +
      p('M0.78,4.9A0.42,0.12 0 0 0 1.62,4.9', sw(0.13)) +
      /* chamberstick: dish in perspective, handle ring, foot */
      p('M0.2,4.98A1,0.22 0 0 1 0.78,4.8M1.62,4.8A1,0.22 0 0 1 2.2,4.98', sw(0.11)) +
      p('M0.2,4.98A1,0.22 0 0 0 2.2,4.98', sw(0.14)) +
      p('M0.2,4.98C0.3,5.42 0.8,5.58 1.2,5.58') + p('M1.2,5.58C1.6,5.58 2.1,5.42 2.2,4.98', HV) +
      p('M1.42,5.4C1.72,5.36 1.92,5.26 2.0,5.2', H) +
      p('M0.88,5.56L0.76,5.86H1.64L1.52,5.56', sw(0.14)) +
      p('M2.17,5.12C2.42,5.06 2.4,5.5 2.02,5.44', sw(0.11))
    );
  } };

  A.hangingStars = { w: 3.4, h: 6, kind: 'tall', draw: function () {
    return g(
      p('M0.2,0.14Q1.7,0.52 3.2,0.14', sw(0.13)) + dot(0.2, 0.14, 0.07) + dot(3.2, 0.14, 0.07) +
      p('M0.75,0.27V2.5M1.7,0.33V4.18M2.65,0.27V1.62', sw(0.085, 0.9)) +
      dot(0.75, 1.1, 0.055) + dot(0.75, 1.9, 0.055) + dot(1.7, 1.3, 0.055) + dot(1.7, 2.3, 0.055) + dot(1.7, 3.3, 0.055) + dot(2.65, 0.95, 0.055) +
      starF(0.75, 3.1, 0.6, 0.25) + starF(1.7, 4.95, 0.76, 0.31) + starF(2.65, 2.2, 0.56, 0.23) +
      dot(1.7, 5.86, 0.06) + dot(0.75, 3.86, 0.05) + dot(2.65, 2.92, 0.05) +
      sparkSolid(2.8, 3.8, 0.26) + sparkSolid(0.5, 4.75, 0.18) + dot(3.05, 4.5, 0.05) + dot(0.35, 5.4, 0.045) + dot(2.9, 5.3, 0.045)
    );
  } };

  /* ---------------- SQUARE ---------------- */

  A.boutique = { w: 6, h: 5.4, kind: 'square', draw: function () {
    var i, x, dent = '', sc = 'M0.3,1.75V2.02', stripes = '', mid = '';
    for (x = 0.6; x < 5.5; x += 0.3) dent += 'M' + n(x) + ',0.74V0.86';
    for (i = 0; i < 6; i++) { x = 0.3 + i * 0.9; sc += 'A0.45,0.2 0 0 0 ' + n(x + 0.9) + ',2.02'; }
    sc += 'V1.75';
    for (i = 1; i < 6; i++) stripes += 'M' + n(0.6 + i * 0.8) + ',1.15L' + n(0.3 + i * 0.9) + ',1.75V2.02';
    for (i = 0; i < 6; i += 2) mid += 'M' + n(0.6 + (i + 0.5) * 0.8) + ',1.22L' + n(0.3 + (i + 0.5) * 0.9) + ',1.7';
    function win(x0) {
      var x1 = x0 + 1.15;
      return p('M' + n(x0) + ',2.6H' + n(x1) + 'V4.15H' + n(x0) + 'Z', sw(0.14)) +
        p('M' + n(x0 + 0.12) + ',4.15V2.72H' + n(x1), sw(0.08, 0.85)) +
        p('M' + n(x0 + 0.63) + ',2.72V4.15M' + n(x0 + 0.12) + ',3.4H' + n(x1), sw(0.09, 0.9)) +
        p('M' + n(x0 + 0.24) + ',3.24l0.26,-0.32M' + n(x0 + 0.76) + ',3.98l0.26,-0.32', sw(0.075, 0.75)) +
        /* window box with clipped box hedge */
        p('M' + n(x0 - 0.08) + ',4.44H' + n(x1 + 0.08) + 'L' + n(x1) + ',4.74H' + n(x0) + 'Z', sw(0.12)) +
        p('M' + n(x0) + ',4.44a0.19,0.17 0 0 1 0.383,0a0.19,0.17 0 0 1 0.383,0a0.19,0.17 0 0 1 0.384,0', sw(0.1, 0.9));
    }
    return g(
      /* cornice with dentils + finial */
      p('M0.15,0.5H5.85') + p('M0.32,0.5V0.74H5.68V0.5', D) + p(dent, sw(0.08, 0.85)) +
      sparkSolid(3, 0.2, 0.17) + dot(2.55, 0.24, 0.05) + dot(3.45, 0.24, 0.05) +
      /* walls */
      p('M0.5,0.74V1.15M0.5,2.1V5') + p('M5.5,0.74V1.15M5.5,2.1V5', HV) +
      /* awning in perspective: canopy, stripes, scalloped valance */
      p('M0.6,1.15H5.4', sw(0.13)) + p('M0.6,1.15L0.3,1.75H5.7L5.4,1.15', sw(0.15)) + p(sc, sw(0.15)) +
      p(stripes, sw(0.09, 0.9)) + p(mid, H) +
      /* shadow cast by the awning */
      p('M0.72,2.3H5.28', H) +
      /* door */
      p('M2.45,5V3.1A0.55,0.55 0 0 1 3.55,3.1V5') +
      p('M2.68,4.12V3.16A0.32,0.32 0 0 1 3.32,3.16V4.12Z', D) +
      p('M2.68,4.32H3.32V4.8H2.68Z', sw(0.09, 0.9)) + p('M2.8,3.74L3.06,3.42', sw(0.075, 0.75)) +
      dot(3.435, 4.22, 0.055) +
      win(0.95) + win(3.9) +
      /* pavement + step */
      p('M0.05,5H5.95') + p('M2.3,5V5.14H3.7V5', D) + p('M0.4,5.28H2.1M3.9,5.28H5.6', H)
    );
  } };

  A.bow = { w: 5, h: 4, kind: 'square', draw: function () {
    var half =
      /* loop: outer face, opening showing the inside of the loop, pleats gathered into the knot */
      p('M2.16,1.2C1.7,0.3 0.6,0.14 0.42,0.9') + p('M0.42,0.9C0.28,1.65 1.4,1.98 2.14,1.66', sw(0.2)) +
      p('M2.02,1.4C1.6,0.95 1.05,0.78 0.88,1.02C0.75,1.25 1.3,1.5 2.02,1.45Z', sw(0.13)) +
      p('M1.1,0.98L1.06,1.2M1.34,0.98L1.3,1.33M1.58,1.08L1.55,1.4M1.81,1.24L1.79,1.42', H) +
      p('M2.14,1.12C1.85,0.76 1.5,0.55 1.1,0.5', sw(0.09, 0.85)) +
      p('M2.12,1.6C1.8,1.68 1.35,1.66 1.0,1.5', sw(0.09, 0.85)) +
      /* tail with a soft fold and a swallow-tail end */
      p('M2.2,1.84C2.0,2.4 1.58,3.0 1.0,3.66L1.48,3.5L1.7,3.92C2.1,3.1 2.4,2.45 2.5,1.9') +
      p('M2.34,2.05C2.14,2.55 1.86,3.0 1.52,3.44', sw(0.09, 0.85));
    return g(
      half + mirrorX(5, half) +
      /* shadow-side extras (right loop + right tail) */
      p('M3.1,1.74C3.5,1.86 3.95,1.8 4.3,1.5', H) + p('M2.92,2.3C3.12,2.78 3.36,3.18 3.68,3.56', H) +
      /* knot */
      p('M2.2,1.1Q2.5,1.0 2.8,1.1Q2.92,1.45 2.8,1.82Q2.5,1.92 2.2,1.82Q2.08,1.45 2.2,1.1Z') +
      p('M2.4,1.2Q2.35,1.45 2.4,1.7', sw(0.09, 0.85)) + p('M2.62,1.2Q2.69,1.45 2.62,1.72', sw(0.11)) +
      sparkSolid(4.55, 0.35, 0.22) + dot(4.15, 0.16, 0.05) + dot(0.45, 3.2, 0.055) + dot(4.6, 2.9, 0.05) + sparkSolid(0.5, 2.6, 0.15)
    );
  } };

  A.crescentMoon = { w: 4.6, h: 4.6, kind: 'square', draw: function () {
    var O = [2.15, 2.35], R = 1.85, I = [2.95, 2.0], r = 1.5,
        dx = I[0] - O[0], dy = I[1] - O[1], d = Math.sqrt(dx * dx + dy * dy), ux = dx / d, uy = dy / d;
    function cross(rho) { /* intersections of circle(I,rho) with the outer limb: [upper, lower] */
      var a = (R * R - rho * rho + d * d) / (2 * d), h = Math.sqrt(R * R - a * a),
          bx = O[0] + a * ux, by = O[1] + a * uy;
      return [[bx + h * uy, by - h * ux], [bx - h * uy, by + h * ux]];
    }
    var c = cross(r), up = c[0], lo = c[1], hat = '', i, rho, q, a0, a1;
    /* terminator hatching: arcs parallel to the inner edge, fading toward the lit horn */
    for (i = 1; i <= 3; i++) {
      rho = r + 0.24 * i; q = cross(rho);
      a0 = Math.atan2(q[1][1] - I[1], q[1][0] - I[0]) / RAD; a1 = Math.atan2(q[0][1] - I[1], q[0][0] - I[0]) / RAD;
      if (a1 < a0) a1 += 360;
      hat += arc(I[0], I[1], rho, a0 + 5 + 7 * i, a1 - 12 - 26 * i);
    }
    return g(
      p('M' + xy(up[0], up[1]) + 'A' + R + ',' + R + ' 0 1 0 ' + xy(lo[0], lo[1]), sw(0.15)) +
      p('M' + xy(lo[0], lo[1]) + 'A' + r + ',' + r + ' 0 1 1 ' + xy(up[0], up[1]), sw(0.2)) +
      p(hat, H) +
      /* a little star hung from the upper horn */
      p('M' + xy(up[0] + 0.02, up[1] + 0.1) + 'V1.2', sw(0.08, 0.9)) + starSolid(up[0] + 0.02, 1.5, 0.27) +
      starF(3.82, 2.05, 0.46, 0.19) +
      sparkSolid(4.15, 0.6, 0.24) + sparkSolid(3.35, 3.0, 0.15) +
      dot(4.4, 1.25, 0.055) + dot(3.45, 0.3, 0.05) + dot(4.3, 3.1, 0.055) + dot(3.2, 1.0, 0.045) + dot(4.0, 3.85, 0.045)
    );
  } };

  A.bells = { w: 5.4, h: 5, kind: 'square', draw: function () {
    function bell() {
      return circ(0, -0.17, 0.15, sw(0.13)) +
        /* body: lit side fine, shadow side heavy */
        p('M0,0C-0.7,0 -0.85,0.6 -0.85,1.2C-0.85,1.6 -0.95,1.85 -1.15,2.05', sw(0.14)) +
        p('M0,0C0.7,0 0.85,0.6 0.85,1.2C0.85,1.6 0.95,1.85 1.15,2.05', sw(0.2)) +
        /* mouth: rim ellipse, dark interior, clapper */
        '<ellipse cx="0" cy="2.05" rx="1.15" ry="0.27"' + sw(0.14) + '/>' +
        '<ellipse cx="0" cy="2.06" rx="0.93" ry="0.16"' + solid(0.6) + '/>' +
        dot(0, 2.33, 0.16) +
        /* bands + hatching that follows the swell of the body */
        p('M-0.52,0.34Q0,0.47 0.52,0.34M-0.85,1.42Q0,1.68 0.85,1.42', sw(0.1, 0.9)) +
        p('M0.4,0.56C0.56,0.76 0.61,1.0 0.61,1.36M0.2,0.62C0.33,0.8 0.37,1.05 0.37,1.42' +
          'M0.64,1.68L0.74,1.84M0.4,1.74L0.46,1.86', H) +
        /* highlight */
        p('M-0.5,0.58C-0.6,0.8 -0.63,1.02 -0.62,1.24', sw(0.085, 0.9));
    }
    return g(
      p('M2.56,1.1Q2.3,1.2 2.04,1.36M2.84,1.1Q3.1,1.2 3.36,1.36', sw(0.11)) +
      '<g transform="translate(1.9 1.75) rotate(18)">' + bell() + '</g>' +
      '<g transform="translate(3.5 1.75) rotate(-18)">' + bell() + '</g>' +
      holly(2.52, 0.68, -132, 0.78, 0.26) + holly(2.88, 0.68, -48, 0.78, 0.26) +
      dot(2.7, 0.56, 0.085) + dot(2.58, 0.4, 0.075) + dot(2.82, 0.4, 0.075) +
      bow(2.7, 0.98, 0.6, { tails: false }) +
      sparkSolid(0.5, 0.6, 0.22) + sparkSolid(4.9, 0.6, 0.22) + dot(0.95, 0.3, 0.05) + dot(4.45, 0.3, 0.05) +
      dot(2.7, 4.5, 0.055) + dot(2.7, 3.6, 0.045)
    );
  } };

  A.gift = { w: 5, h: 5, kind: 'square', draw: function () {
    var hat = '', x;
    /* shaded right face: vertical hatching, skipping the ribbon */
    for (x = 2.86; x < 4.3; x += 0.25) {
      if (x > 3.3 && x < 3.85) continue;
      hat += 'M' + n(x) + ',' + n(3.28 - (x - 2.6) * 0.31) + 'V' + n(4.72 - (x - 2.6) * 0.333);
    }
    return g(
      /* lid: top, front-left side, shaded right side */
      p('M0.45,2.05L2.6,2.7L4.55,2.1', sw(0.15)) +
      p('M0.45,2.05L1.46,1.765M4.55,2.1L3.5,1.81', sw(0.13)) +
      p('M0.45,2.05V2.5L2.6,3.15') + p('M2.6,2.7V3.15', sw(0.13)) + p('M2.6,3.15L4.55,2.55V2.1', HV) +
      p('M2.85,2.76V3.0M3.1,2.68V2.92M3.98,2.41V2.65M4.23,2.33V2.57', H) +
      /* box */
      p('M0.6,2.55V4.2L2.6,4.85') + p('M2.6,3.15V4.85', sw(0.13)) + p('M2.6,4.85L4.4,4.25V2.6', HV) +
      p(hat, H) + p('M0.72,2.74L1.25,2.9M1.82,3.07L2.5,3.28', H) +
      /* ribbons down the faces and over the lid */
      p('M1.353,2.323V4.445M1.697,2.427V4.556M3.419,2.448V4.577M3.731,2.352V4.473', sw(0.12)) +
      p('M1.353,2.323L1.98,2.13M1.697,2.427L2.3,2.24M3.419,2.448L2.72,2.24M3.731,2.352L3.05,2.15', sw(0.12)) +
      /* tiny pattern on the lit face */
      dot(0.98, 3.3, 0.05) + dot(1.0, 3.95, 0.05) + dot(2.14, 3.65, 0.05) + dot(2.15, 4.3, 0.05) +
      bow(2.49, 2.02, 0.98, { tails: false, lift: 30 }) +
      sparkSolid(4.5, 0.6, 0.25) + dot(4.1, 0.3, 0.05) + dot(0.55, 0.9, 0.055) + sparkSolid(0.75, 0.45, 0.14)
    );
  } };

  A.rockingHorse = { w: 6, h: 5, kind: 'square', draw: function () {
    return g(
      /* rocker: bow with thickness, scroll ends */
      p('M0.55,4.3Q3,5.2 5.45,4.3') + p('M0.72,4.52Q3,5.44 5.28,4.52', sw(0.2)) +
      p('M0.55,4.3C0.3,4.15 0.25,3.85 0.5,3.8C0.7,3.78 0.75,4.0 0.6,4.05', sw(0.14)) +
      p('M5.45,4.3C5.7,4.15 5.75,3.85 5.5,3.8C5.3,3.78 5.25,4.0 5.4,4.05', sw(0.14)) +
      p('M0.55,4.3L0.72,4.52M5.45,4.3L5.28,4.52', sw(0.12)) +
      /* legs (near pair confident, far pair lighter) and hooves */
      p(limb(1.85, 3.02, 1.27, 4.5, 0.16, 0.1), sw(0.15)) + p(limb(4.05, 2.9, 4.68, 4.51, 0.16, 0.1), sw(0.15)) +
      p(limb(2.2, 3.08, 2.07, 4.66, 0.14, 0.09), sw(0.11, 0.9)) + p(limb(3.75, 2.99, 3.93, 4.66, 0.14, 0.09), sw(0.11, 0.9)) +
      p('M1.24,4.3L1.44,4.36M4.52,4.36L4.72,4.31M2.0,4.47L2.17,4.48M3.82,4.48L3.99,4.47', sw(0.09, 0.9)) +
      /* body, neck, head */
      p('M1.5,2.3Q2.8,2.0 3.85,2.2C4.15,1.6 4.25,1.05 4.55,0.75C4.95,0.8 5.45,1.25 5.65,1.6Q5.75,1.88 5.42,1.9', sw(0.15)) +
      p('M5.42,1.9C5.05,1.75 4.85,1.65 4.65,1.8C4.52,2.15 4.4,2.5 4.22,2.8Q2.85,3.25 1.7,2.92C1.35,2.82 1.32,2.45 1.5,2.3', sw(0.2)) +
      /* modelling: belly, chest, haunch */
      p('M2.3,2.84Q3.0,2.94 3.8,2.72M4.42,2.0C4.34,2.25 4.24,2.46 4.1,2.64M1.72,2.68Q1.95,2.8 2.2,2.82', H) +
      /* dapples */
      dot(1.82, 2.5, 0.04) + dot(2.1, 2.38, 0.04) + dot(2.08, 2.62, 0.035) +
      /* ear, mane, tail */
      p('M4.5,0.8L4.5,0.38L4.75,0.72', sw(0.14)) +
      p('M4.4,0.92C4.14,1.12 3.98,1.45 3.86,1.9M4.22,0.9C3.94,1.1 3.76,1.42 3.66,1.8M4.38,1.3C4.2,1.5 4.12,1.75 4.08,2.0', sw(0.1, 0.9)) +
      p('M1.45,2.4C0.95,2.35 0.7,2.75 0.65,3.35M1.45,2.52C1.12,2.62 0.98,2.95 0.98,3.4M1.42,2.34C1.0,2.12 0.66,2.28 0.42,2.66M1.4,2.62C1.28,2.85 1.26,3.05 1.3,3.3', sw(0.1, 0.9)) +
      /* eye, bridle, saddle + girth */
      dot(4.95, 1.1, 0.065) + dot(5.5, 1.7, 0.035) +
      p('M5.32,1.3L5.2,1.83M4.76,0.88L5.26,1.5', sw(0.09, 0.9)) +
      p('M2.42,2.14Q2.95,2.86 3.48,2.13', sw(0.15)) + p('M2.66,2.16Q2.95,2.5 3.24,2.15', sw(0.09, 0.9)) +
      p('M2.86,2.6L2.83,3.03M3.06,2.6L3.04,3.04', sw(0.085, 0.85)) +
      sparkSolid(1.0, 0.95, 0.25) + dot(1.5, 0.55, 0.055) + dot(0.5, 1.5, 0.045) + sparkSolid(2.6, 0.75, 0.14) + dot(3.3, 1.2, 0.045)
    );
  } };

  A.snowflake = { w: 5, h: 5, kind: 'square', draw: function () {
    var arm =
      /* crystal blade */
      p('M2.5,2.02L2.63,1.4L2.5,0.86', sw(0.17)) + p('M2.5,2.02L2.37,1.4L2.5,0.86', sw(0.12)) +
      /* branches with bead tips */
      p('M2.5,1.5L2.12,1.12M2.5,1.5L2.88,1.12', sw(0.12)) + dot(2.07, 1.07, 0.055) + dot(2.93, 1.07, 0.055) +
      p('M2.5,1.0L2.26,0.76M2.5,1.0L2.74,0.76', sw(0.11)) +
      /* jewel tip */
      p('M2.5,0.86V0.7', sw(0.1)) + p('M2.5,0.34L2.6,0.52L2.5,0.7L2.4,0.52Z', solid()) + dot(2.5, 0.16, 0.05);
    var all = '', i, hex = '', spokes = '', a;
    for (i = 0; i < 6; i++) {
      all += '<g transform="rotate(' + (i * 60) + ' 2.5 2.5)">' + arm + '</g>';
      a = pt(2.5, 2.5, 0.4, i * 60 + 30);
      hex += (i ? 'L' : 'M') + xy(a[0], a[1]);
      spokes += seg([2.5, 2.5], lerp([2.5, 2.5], a, 0.85));
      a = pt(2.5, 2.5, 0.86, i * 60 + 30);
      all += dot(a[0], a[1], 0.05);
    }
    return g(all + p(hex + 'Z', sw(0.14)) + p(spokes, sw(0.075, 0.85)));
  } };

  A.sparkles = { w: 4, h: 4, kind: 'square', draw: function () {
    return g(
      sparkF(1.65, 2.05, 1.4) +
      /* fine rays in the diagonals */
      p('M2.32,2.72L2.62,3.02M0.98,2.72L0.72,2.98M0.98,1.38L0.72,1.12M2.3,1.4L2.45,1.25', sw(0.085, 0.85)) +
      sparkF(3.15, 0.85, 0.58) +
      sparkSolid(3.1, 3.1, 0.34) +
      dot(2.95, 1.85, 0.065) + dot(3.6, 2.2, 0.05) + dot(0.45, 0.5, 0.06) +
      dot(0.4, 3.55, 0.06) + dot(2.2, 3.72, 0.05) + dot(2.3, 0.3, 0.05) + dot(3.7, 3.65, 0.045)
    );
  } };

  A.wreath = { w: 5, h: 5, kind: 'square', draw: function () {
    var lv = '', i, a, x, y, ri, R = 1.72, cy = 2.3, ber = '';
    /* laurel: two halves rising from the bow to the top */
    for (i = 0; i < 7; i++) {
      a = 60 - i * 24;
      ri = a * RAD;
      x = 2.5 + R * Math.cos(ri); y = cy + R * Math.sin(ri);
      lv += leaf(x, y, a - 90 - 30, 0.68, 0.36) + leaf(x, y, a - 90 + 34, 0.56, 0.3);
      if (i === 2 || i === 4) ber += dot(2.5 + (R + 0.02) * Math.cos(ri + 0.21), cy + (R + 0.02) * Math.sin(ri + 0.21), 0.075);
      a = 180 - a;
      ri = a * RAD;
      x = 2.5 + R * Math.cos(ri); y = cy + R * Math.sin(ri);
      lv += leaf(x, y, a + 90 + 30, 0.68, 0.36) + leaf(x, y, a + 90 - 34, 0.56, 0.3);
      if (i === 2 || i === 4) ber += dot(2.5 + (R + 0.02) * Math.cos(ri - 0.21), cy + (R + 0.02) * Math.sin(ri - 0.21), 0.075);
    }
    return g(
      p(arc(2.5, cy, R, 122, 418), sw(0.1, 0.9)) + lv + ber +
      dot(2.5, cy - R - 0.02, 0.07) +
      bow(2.5, 4.05, 0.66)
    );
  } };

  /* ---------------- WIDE ---------------- */

  A.ribbonFlourish = { w: 9, h: 3, kind: 'wide', draw: function () {
    /* a twisting satin ribbon: the two edges cross at each twist; the reverse faces are hatched */
    var x0 = 0.6, x1 = 8.4, N = 78, i, x, th, e1 = '', e2 = '', hat = '', y1, y2, PH = 1.0, on, wasOn = false, ha = '', hb = '';
    function f1(x) { return 1.5 + 0.72 * Math.sin((x - x0) / (x1 - x0) * 3 * Math.PI); }
    function f2(x) { return 1.5 + 0.72 * Math.sin((x - x0) / (x1 - x0) * 3 * Math.PI + PH); }
    for (i = 0; i <= N; i++) {
      x = x0 + (x1 - x0) * i / N; y1 = f1(x); y2 = f2(x);
      e1 += (i ? 'L' : 'M') + xy(x, y1); e2 += (i ? 'L' : 'M') + xy(x, y2);
      on = y1 - y2 > 0.34;
      if (on) { ha += (wasOn ? 'L' : 'M') + xy(x, y2 + (y1 - y2) / 3); hb += (wasOn ? 'L' : 'M') + xy(x, y2 + (y1 - y2) * 2 / 3); }
      wasOn = on;
    }
    return g(
      p(e1, sw(0.17)) + p(e2, sw(0.15)) + p(ha + hb, H) +
      /* swallow-tail ends */
      p('M' + xy(x0, f1(x0)) + 'L' + xy(x0 + 0.3, (f1(x0) + f2(x0)) / 2) + 'L' + xy(x0, f2(x0)), sw(0.15)) +
      p('M' + xy(x1, f1(x1)) + 'L' + xy(x1 - 0.3, (f1(x1) + f2(x1)) / 2) + 'L' + xy(x1, f2(x1)), sw(0.15)) +
      /* sheen lines on the front faces */
      p('M0.95,1.92Q1.1,2.1 1.3,2.16M4.55,1.25Q5.0,0.98 5.5,1.2', sw(0.08, 0.8)) +
      sparkSolid(3.9, 0.5, 0.26) + dot(4.45, 0.35, 0.05) + dot(2.3, 0.55, 0.055) + sparkSolid(6.65, 2.55, 0.2) +
      dot(6.1, 2.7, 0.05) + dot(1.4, 0.95, 0.045) + dot(8.3, 2.2, 0.05) + dot(7.6, 0.4, 0.045)
    );
  } };

  A.garland = { w: 10, h: 3.6, kind: 'wide', draw: function () {
    var lv = '', i, q, seg2, s, dir, segs = [[0.5, 0.65, 2.75, 2.6, 5, 0.65], [5, 0.65, 7.25, 2.6, 9.5, 0.65]];
    for (seg2 = 0; seg2 < 2; seg2++) {
      s = segs[seg2];
      for (i = 1; i < 9; i++) {
        if (i === 4 || i === 5) continue;  /* keep the lowest point clear for the drop */
        q = qpt(s[0], s[1], s[2], s[3], s[4], s[5], i / 9);
        dir = seg2 ? q.a : q.a + 180;      /* leaves sweep outward from the centre bow */
        lv += leaf(q.x, q.y, dir - 34, 0.56, 0.3) + leaf(q.x, q.y, dir + 34, 0.5, 0.27);
      }
      q = qpt(s[0], s[1], s[2], s[3], s[4], s[5], 0.39); lv += dot(q.x, q.y, 0.07);
      q = qpt(s[0], s[1], s[2], s[3], s[4], s[5], 0.61); lv += dot(q.x, q.y, 0.07);
    }
    function drop(x, y) {
      return p('M' + x + ',' + y + 'V' + n(y + 0.42), sw(0.085, 0.9)) +
        p('M' + n(x - 0.13) + ',' + n(y + 0.42) + 'H' + n(x + 0.13) + 'V' + n(y + 0.6) + 'H' + n(x - 0.13) + 'Z', sw(0.11)) +
        sphere(x, y + 0.6 + 0.48, 0.48) + dot(x, y + 1.72, 0.05);
    }
    return g(
      p('M0.5,0.65Q2.75,2.6 5,0.65Q7.25,2.6 9.5,0.65', sw(0.1, 0.9)) +
      lv +
      drop(2.75, 1.62) + drop(7.25, 1.62) +
      bow(0.62, 0.62, 0.44) + bow(5, 0.62, 0.52) + bow(9.38, 0.62, 0.44) +
      sparkSolid(5, 2.45, 0.2) + dot(5, 2.95, 0.05) + dot(1.1, 2.6, 0.05) + dot(8.9, 2.6, 0.05)
    );
  } };

  A.comet = { w: 10, h: 3.6, kind: 'wide', draw: function () {
    return g(
      /* tail: a strong central stream with finer ones fanning out */
      p('M7.72,1.6C6.0,2.3 3.6,2.62 0.35,2.3', sw(0.17)) +
      p('M7.72,1.2C6.0,1.42 4.0,1.6 1.5,1.42', sw(0.12)) +
      p('M7.95,1.98C6.4,2.8 4.6,3.22 2.6,3.2', sw(0.12)) +
      p('M7.3,1.5C6.0,1.82 4.4,2.02 2.6,1.92M7.4,1.95C6.2,2.5 4.8,2.82 3.2,2.82', sw(0.08, 0.8)) +
      p('M6.9,1.08C5.9,1.14 5.0,1.16 4.2,1.1', sw(0.08, 0.8)) +
      starF(8.65, 1.38, 0.88, 0.36) +
      dot(6.3, 0.72, 0.07) + dot(5.3, 2.28, 0.06) + dot(3.9, 2.42, 0.06) + dot(2.2, 2.62, 0.05) +
      dot(1.6, 1.92, 0.05) + dot(3.5, 1.22, 0.05) + dot(0.9, 2.02, 0.045) +
      sparkSolid(5.6, 0.55, 0.24) + sparkSolid(9.55, 3.0, 0.2) + sparkSolid(1.2, 0.95, 0.17) + sparkSolid(4.4, 3.3, 0.14) +
      dot(9.6, 0.35, 0.05) + dot(7.4, 0.4, 0.045)
    );
  } };

  A.ornamentRow = { w: 10, h: 3.8, kind: 'wide', draw: function () {
    function yAt(x) { var t = (x - 0.3) / 9.4; return 0.45 + 1.2 * t * (1 - t); }
    function thread(x, y) { return p('M' + x + ',' + n(yAt(x) + 0.05) + 'V' + n(y), sw(0.085, 0.9)); }
    function ball(x, len, r) {
      var y = yAt(x) + len, cy = y + 0.2 + r;
      return thread(x, y) +
        p('M' + n(x - 0.15) + ',' + n(y) + 'H' + n(x + 0.15) + 'V' + n(y + 0.2) + 'H' + n(x - 0.15) + 'Z', sw(0.11)) +
        sphere(x, cy, r) + dot(x, cy + r + 0.2, 0.05);
    }
    function drop(x, len, h) {
      var y = yAt(x) + len;
      function side(s, k, t0) { /* teardrop profile scaled toward the axis by k */
        return 'M' + xy(x + s * k * h * 0.05, y + h * t0) + 'C' + xy(x + s * k * h * 0.42, y + h * 0.42) + ' ' + xy(x + s * k * h * 0.38, y + h * 0.86) + ' ' + xy(x, y + h);
      }
      return thread(x, y - 0.14) + circ(x, y - 0.06, 0.08, sw(0.09)) +
        p('M' + xy(x, y) + 'C' + xy(x - h * 0.42, y + h * 0.4) + ' ' + xy(x - h * 0.38, y + h * 0.85) + ' ' + xy(x, y + h), sw(0.14)) +
        p('M' + xy(x, y) + 'C' + xy(x + h * 0.42, y + h * 0.4) + ' ' + xy(x + h * 0.38, y + h * 0.85) + ' ' + xy(x, y + h), sw(0.2)) +
        p('M' + xy(x + h * 0.1, y + h * 0.42) + 'C' + xy(x + h * 0.2, y + h * 0.6) + ' ' + xy(x + h * 0.17, y + h * 0.8) + ' ' + xy(x + h * 0.06, y + h * 0.9), H) +
        p('M' + xy(x - h * 0.13, y + h * 0.46) + 'Q' + xy(x - h * 0.17, y + h * 0.58) + ' ' + xy(x - h * 0.13, y + h * 0.7), sw(0.085, 0.9)) +
        dot(x, y + h + 0.2, 0.06);
    }
    function st(x, len, R) {
      var y = yAt(x) + len;
      return thread(x, y) + starF(x, y + R * 0.98, R, R * 0.42);
    }
    var beads = '', xs = [2.15, 4.05, 5.95, 7.85], i;
    for (i = 0; i < 4; i++) beads += dot(xs[i], yAt(xs[i]), 0.065);
    return g(
      p('M0.3,0.45Q5,1.05 9.7,0.45', sw(0.12)) +
      circ(0.3, 0.45, 0.1, sw(0.1)) + circ(9.7, 0.45, 0.1, sw(0.1)) + beads +
      st(1.25, 0.5, 0.52) +
      drop(3.1, 0.75, 1.4) +
      ball(5, 0.7, 0.68) +
      drop(6.9, 0.75, 1.4) +
      st(8.75, 0.5, 0.52)
    );
  } };

  A.scroll = { w: 9, h: 2.6, kind: 'wide', draw: function () {
    var half =
      /* volute: a tapering band (two lines that part and meet again) curling into an eye */
      p('M4.88,1.3C5.5,0.52 6.4,0.48 7.0,1.05C7.55,1.56 7.35,2.16 6.9,2.08C6.5,2.02 6.55,1.56 6.9,1.62') +
      p('M5.2,1.24C5.65,0.8 6.3,0.76 6.8,1.2C7.2,1.56 7.14,1.86 6.95,1.86', sw(0.09, 0.85)) +
      dot(6.86, 1.84, 0.06) +
      /* lower tendril + outer tendril with a curled tip */
      p('M4.88,1.3C5.4,1.86 6.0,2.06 6.32,1.84', sw(0.12)) + dot(6.4, 1.76, 0.055) +
      p('M7.06,1.0C7.5,0.58 8.15,0.68 8.55,1.2C8.72,1.46 8.5,1.66 8.36,1.5', sw(0.13)) +
      /* acanthus leaves */
      leaf(5.72, 0.66, -152, 0.6, 0.3) + leaf(7.72, 0.72, -38, 0.56, 0.28) + leaf(5.6, 1.98, 160, 0.5, 0.26, false) +
      dot(8.78, 1.0, 0.05) + dot(7.9, 1.75, 0.045);
    return g(
      half + mirrorX(9, half) +
      /* faceted centre jewel */
      p('M4.5,0.88L4.82,1.3L4.5,1.72L4.18,1.3Z', sw(0.15)) + p('M4.5,0.88V1.72M4.18,1.3H4.82', sw(0.07, 0.85)) +
      p('M4.6,1.38L4.6,1.52', H) +
      dot(4.5, 0.5, 0.06) + dot(4.5, 2.1, 0.06) + dot(4.5, 0.22, 0.04) + dot(4.5, 2.38, 0.04)
    );
  } };

  window.LINE_ART = A;

  /* ------------------------------------------------------------------------------------------
     GIFT_ART — a small realistic gift box for the inside of an opened drawer (dark velvet).
     Pearl box in 3/4 view, satin silver ribbon, lush bow, soft cast shadow. Plain fills only
     (no ids/defs/gradients) so it can be repeated 25 times.
     ------------------------------------------------------------------------------------------ */
  function poly(pts, fill, o, extra) {
    return '<path d="M' + pts + 'Z" fill="' + fill + '"' + (o ? ' fill-opacity="' + o + '"' : '') + (extra || '') + '/>';
  }
  function line(d, col, w, o) {
    return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '"' + (o ? ' stroke-opacity="' + o + '"' : '') +
      ' stroke-linecap="round" stroke-linejoin="round"/>';
  }

  window.GIFT_ART = { w: 4.4, h: 4.4, draw: function () {
    var s = '';
    /* cast shadow (light from the upper left): stacked soft ellipses */
    s += '<ellipse cx="2.5" cy="3.86" rx="1.95" ry="0.46" fill="#2b1d45" fill-opacity="0.28"/>' +
         '<ellipse cx="2.55" cy="3.88" rx="1.7" ry="0.37" fill="#2b1d45" fill-opacity="0.32"/>' +
         '<ellipse cx="2.55" cy="3.9" rx="1.4" ry="0.28" fill="#2b1d45" fill-opacity="0.4"/>';
    /* box: lit left face, shaded right face */
    s += poly('0.57,2.41L2.1,2.97L2.1,4.2L0.57,3.6', '#e2d6f6') +
         poly('0.57,3.2L2.1,3.78L2.1,4.2L0.57,3.6', '#cdbbec', 0.55) +
         poly('0.57,2.41L1.0,2.57L1.0,3.77L0.57,3.6', '#f1ebfc', 0.6) +
         poly('2.1,2.97L3.83,2.41L3.83,3.62L2.1,4.2', '#b7a0de') +
         poly('2.1,3.7L3.83,3.14L3.83,3.62L2.1,4.2', '#8f78bd', 0.4) +
         poly('3.2,2.61L3.83,2.41L3.83,3.62L3.2,3.83', '#8f78bd', 0.25);
    /* ribbon on the faces */
    s += poly('1.11,2.6L1.44,2.72L1.44,3.941L1.11,3.812', '#e6e6ee') +
         poly('1.17,2.62L1.25,2.65L1.25,3.866L1.17,3.835', '#ffffff', 0.85) +
         poly('1.37,2.7L1.44,2.72L1.44,3.941L1.37,3.914', '#c3c3cf') +
         poly('2.84,2.73L3.21,2.61L3.21,3.828L2.84,3.952', '#a9a9b8') +
         poly('2.9,2.71L2.99,2.68L2.99,3.902L2.9,3.932', '#c3c3cf') +
         poly('3.13,2.636L3.21,2.61L3.21,3.828L3.13,3.855', '#8f8f9e');
    /* shadow of the lid on the box */
    s += poly('0.57,2.41L2.1,2.97L2.1,3.12L0.57,2.56', '#8f78bd', 0.55) +
         poly('2.1,2.97L3.83,2.41L3.83,2.58L2.1,3.14', '#8f78bd', 0.7);
    /* lid sides */
    s += poly('0.45,1.95L2.1,2.55L2.1,2.97L0.45,2.37', '#f1ebfc') +
         poly('0.45,2.25L2.1,2.85L2.1,2.97L0.45,2.37', '#e2d6f6', 0.8) +
         poly('2.1,2.55L3.95,1.95L3.95,2.37L2.1,2.97', '#cdbbec') +
         poly('2.1,2.84L3.95,2.24L3.95,2.37L2.1,2.97', '#b7a0de', 0.8);
    /* ribbon on the lid sides */
    s += poly('1.11,2.19L1.44,2.31L1.44,2.73L1.11,2.61', '#f4f4f8') +
         poly('1.17,2.212L1.25,2.241L1.25,2.661L1.17,2.632', '#ffffff') +
         poly('1.37,2.285L1.44,2.31L1.44,2.73L1.37,2.705', '#c3c3cf') +
         poly('2.84,2.31L3.21,2.19L3.21,2.61L2.84,2.73', '#c3c3cf') +
         poly('2.9,2.29L2.99,2.262L2.99,2.682L2.9,2.71', '#e6e6ee') +
         poly('3.13,2.216L3.21,2.19L3.21,2.61L3.13,2.636', '#a9a9b8');
    /* lid top */
    s += poly('0.45,1.95L2.1,2.55L3.95,1.95L2.3,1.45', '#fbf8fe') +
         poly('2.1,2.55L3.95,1.95L2.3,1.45L3.0,1.9', '#f1ebfc', 0.75) +
         poly('1.11,2.19L1.44,2.31L3.29,1.75L2.96,1.65', '#f4f4f8') +
         poly('2.84,2.31L3.21,2.19L1.56,1.65L1.19,1.75', '#e6e6ee') +
         poly('1.19,2.22L1.27,2.25L3.12,1.7L3.04,1.675', '#ffffff') +
         line('M0.45,1.95L2.1,2.55L3.95,1.95', '#ffffff', 0.035, 0.9) +
         line('M2.1,2.55V2.97', '#ffffff', 0.03, 0.6);
    /* soft shadow of the bow on the lid */
    s += '<ellipse cx="2.3" cy="2.06" rx="0.95" ry="0.2" fill="#8f78bd" fill-opacity="0.35"/>';
    /* bow: back loops, tails, front loops, knot */
    function loop(col, lip, inside, hi) {
      return '<path d="M2.2,2.0C1.75,1.25 0.95,0.72 0.7,1.16C0.52,1.6 1.4,2.02 2.2,2.04Z" fill="' + col + '"/>' +
        '<path d="M0.7,1.16C0.52,1.6 1.4,2.02 2.2,2.04C1.5,1.9 0.95,1.62 0.9,1.32C0.86,1.22 0.76,1.14 0.7,1.16Z" fill="' + lip + '"/>' +
        '<path d="M1.98,1.9C1.66,1.5 1.2,1.22 1.04,1.36C0.98,1.56 1.45,1.84 1.98,1.92Z" fill="' + inside + '"/>' +
        line('M2.0,1.68C1.68,1.24 1.2,0.94 0.92,1.06', hi, 0.07, 0.95) +
        line('M1.1,1.72C1.4,1.88 1.7,1.95 1.95,1.98', hi, 0.04, 0.7);
    }
    function backLoop(col, hi) {
      return '<path d="M2.16,1.92C1.92,1.25 1.52,0.5 1.3,0.72C1.14,0.98 1.7,1.62 2.14,1.98Z" fill="' + col + '"/>' +
        line('M1.98,1.5C1.8,1.12 1.56,0.8 1.4,0.8', hi, 0.05, 0.9);
    }
    s += backLoop('#c3c3cf', '#f4f4f8') +
         '<g transform="matrix(-1 0 0 1 4.4 0)">' + backLoop('#a9a9b8', '#e6e6ee') + '</g>';
    s += '<path d="M2.1,2.02C1.84,2.14 1.68,2.4 1.6,2.74L1.8,2.68L1.9,2.9C1.97,2.52 2.1,2.26 2.3,2.08Z" fill="#e6e6ee"/>' +
         line('M2.06,2.1C1.88,2.24 1.76,2.44 1.7,2.66', '#ffffff', 0.045, 0.9) +
         '<path d="M2.3,2.02C2.6,2.12 2.82,2.34 2.94,2.66L2.74,2.64L2.66,2.86C2.58,2.5 2.44,2.26 2.1,2.08Z" fill="#c3c3cf"/>' +
         line('M2.5,2.16C2.66,2.3 2.76,2.46 2.8,2.6', '#a9a9b8', 0.05, 0.9);
    s += loop('#e6e6ee', '#c3c3cf', '#8f8f9e', '#ffffff') +
         '<g transform="matrix(-1 0 0 1 4.4 0)">' + loop('#c3c3cf', '#a9a9b8', '#8f8f9e', '#f4f4f8') + '</g>';
    s += '<path d="M2.0,1.8Q2.2,1.73 2.4,1.8Q2.47,1.98 2.4,2.16Q2.2,2.23 2.0,2.16Q1.93,1.98 2.0,1.8Z" fill="#f4f4f8"/>' +
         '<path d="M2.24,1.75Q2.36,1.77 2.4,1.8Q2.47,1.98 2.4,2.16Q2.32,2.2 2.24,2.21Q2.32,1.98 2.24,1.75Z" fill="#c3c3cf"/>' +
         line('M2.08,1.88Q2.05,1.98 2.08,2.08', '#ffffff', 0.05);
    return s;
  } };
})();
