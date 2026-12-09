/* decor-lineart.js — fine silver line-art illustrations for the drawer fronts.
   Plain ES5, no dependencies. Exposes window.LINE_ART.
   Each entry: { w, h, kind: 'tall'|'square'|'wide', draw: function () -> SVG markup }.
   Drawings live in the box (0,0)-(w,h) in star units (top-left origin) and are
   mirror-friendly (no text, no letters). Uses only the page-level url(#silver)
   gradient (on fills and curved strokes only). */
(function () {
  'use strict';

  var S = '#9a9aaa',   /* main silver */
      L = '#b7b7c4',   /* lighter secondary silver */
      D = '#7d7d8c',   /* rare darker accent */
      LAV = '#8f78bd',
      LAV2 = '#cdbbec',
      PLUM = '#2b1d45',
      FOIL = 'url(#silver)';

  function n(v) { return Math.round(v * 1000) / 1000; }

  /* wrapper group: main silver, round caps/joins */
  function g(inner, w) {
    return '<g fill="none" stroke="' + S + '" stroke-width="' + (w || 0.15) +
      '" stroke-linecap="round" stroke-linejoin="round">' + inner + '</g>';
  }
  function p(d, extra) { return '<path d="' + d + '"' + (extra || '') + '/>'; }
  /* lighter secondary line attributes */
  function lt(w) { return ' stroke="' + L + '" stroke-width="' + (w || 0.12) + '"'; }
  function dk(w) { return ' stroke="' + D + '" stroke-width="' + (w || 0.15) + '"'; }
  function dot(x, y, r, c) {
    return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '" fill="' + (c || S) + '" stroke="none"/>';
  }
  function circ(x, y, r, extra) {
    return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '"' + (extra || '') + '/>';
  }
  /* foil-filled shape with silver outline */
  function foil(w) { return ' fill="' + FOIL + '" stroke="' + S + '" stroke-width="' + (w || 0.12) + '"'; }
  /* softer foil for larger areas, so nothing reads as a heavy fill */
  function foilSoft(w) { return foil(w) + ' fill-opacity="0.55"'; }

  /* 5-point star path */
  function star5(cx, cy, R, r) {
    var d = '', i, a, rad;
    for (i = 0; i < 10; i++) {
      a = (-90 + i * 36) * Math.PI / 180;
      rad = (i % 2) ? r : R;
      d += (i ? 'L' : 'M') + n(cx + rad * Math.cos(a)) + ',' + n(cy + rad * Math.sin(a));
    }
    return d + 'Z';
  }
  /* 4-point sparkle (concave diamond) */
  function spark(x, y, r) {
    var k = r * 0.16;
    return 'M' + n(x) + ',' + n(y - r) +
      'Q' + n(x + k) + ',' + n(y - k) + ' ' + n(x + r) + ',' + n(y) +
      'Q' + n(x + k) + ',' + n(y + k) + ' ' + n(x) + ',' + n(y + r) +
      'Q' + n(x - k) + ',' + n(y + k) + ' ' + n(x - r) + ',' + n(y) +
      'Q' + n(x - k) + ',' + n(y - k) + ' ' + n(x) + ',' + n(y - r) + 'Z';
  }
  function sparkle(x, y, r) { return p(spark(x, y, r), foil(0.1)); }
  function sparkSolid(x, y, r, c) { return p(spark(x, y, r), ' fill="' + (c || S) + '" stroke="none"'); }

  /* almond leaf from (x,y) pointing at angle a (deg) */
  function leaf(x, y, a, len, wid, extra) {
    return '<path transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + n(a) + ')" d="M0,0Q' +
      n(len / 2) + ',' + n(-wid) + ' ' + n(len) + ',0Q' + n(len / 2) + ',' + n(wid) + ' 0,0Z"' + (extra || '') + '/>';
  }
  /* tapered limb between two points (closed outline) */
  function limb(x1, y1, x2, y2, w1, w2) {
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy),
        nx = -dy / len, ny = dx / len;
    return 'M' + n(x1 + nx * w1) + ',' + n(y1 + ny * w1) + 'L' + n(x2 + nx * w2) + ',' + n(y2 + ny * w2) +
      'L' + n(x2 - nx * w2) + ',' + n(y2 - ny * w2) + 'L' + n(x1 - nx * w1) + ',' + n(y1 - ny * w1);
  }
  /* point and tangent angle on a quadratic bezier */
  function qpt(x0, y0, cx, cy, x1, y1, t) {
    var u = 1 - t;
    return {
      x: u * u * x0 + 2 * u * t * cx + t * t * x1,
      y: u * u * y0 + 2 * u * t * cy + t * t * y1,
      a: Math.atan2(2 * u * (cy - y0) + 2 * t * (y1 - cy), 2 * u * (cx - x0) + 2 * t * (x1 - cx)) * 180 / Math.PI
    };
  }
  /* small bow centred at (x,y), span s */
  function miniBow(x, y, s, knotColor) {
    var a = s, b = s * 0.55;
    return p('M' + n(x) + ',' + n(y) + 'C' + n(x - a * 0.4) + ',' + n(y - b) + ' ' + n(x - a) + ',' + n(y - b * 0.8) + ' ' + n(x - a) + ',' + n(y) +
             'C' + n(x - a) + ',' + n(y + b * 0.8) + ' ' + n(x - a * 0.4) + ',' + n(y + b * 0.6) + ' ' + n(x) + ',' + n(y) + 'Z') +
           p('M' + n(x) + ',' + n(y) + 'C' + n(x + a * 0.4) + ',' + n(y - b) + ' ' + n(x + a) + ',' + n(y - b * 0.8) + ' ' + n(x + a) + ',' + n(y) +
             'C' + n(x + a) + ',' + n(y + b * 0.8) + ' ' + n(x + a * 0.4) + ',' + n(y + b * 0.6) + ' ' + n(x) + ',' + n(y) + 'Z') +
           p('M' + n(x - s * 0.08) + ',' + n(y + s * 0.1) + 'Q' + n(x - s * 0.3) + ',' + n(y + s * 0.6) + ' ' + n(x - s * 0.55) + ',' + n(y + s * 0.95)) +
           p('M' + n(x + s * 0.08) + ',' + n(y + s * 0.1) + 'Q' + n(x + s * 0.3) + ',' + n(y + s * 0.55) + ' ' + n(x + s * 0.5) + ',' + n(y + s * 1.0)) +
           dot(x, y, s * 0.17, knotColor || S);
  }
  function mirrorX(w, inner) { return '<g transform="matrix(-1 0 0 1 ' + n(w) + ' 0)">' + inner + '</g>'; }

  var A = {};

  /* ---------------- TALL ---------------- */

  A.archWindow = { w: 4, h: 6, kind: 'tall', draw: function () {
    return g(
      /* outer moulding + keystone */
      p('M0.3,5.35V2.2A1.7,1.7 0 0 1 3.7,2.2V5.35') +
      p('M1.76,0.3H2.24L2.14,0.82H1.86Z', foil(0.1)) +
      /* inner frame */
      p('M0.75,5.35V2.3A1.25,1.25 0 0 1 3.25,2.3V5.35Z', lt(0.13)) +
      /* fanlight */
      p('M0.75,2.3H3.25', lt()) +
      p('M1.62,2.3A0.38,0.38 0 0 1 2.38,2.3', lt()) +
      p('M1.73,2.03L1.12,1.42M2.27,2.03L2.88,1.42M2,1.92V1.05', lt()) +
      /* panes */
      p('M2,2.3V5.35M0.75,3.33H3.25M0.75,4.35H3.25', lt()) +
      /* sill */
      p('M0.05,5.35H3.95') + p('M0.25,5.68H3.75', lt()) +
      /* flower box blooms */
      dot(0.95, 5.12, 0.13, LAV2) + dot(1.45, 5.06, 0.15, LAV) + dot(2.0, 5.12, 0.13, LAV2) +
      dot(2.55, 5.06, 0.15, LAV) + dot(3.05, 5.12, 0.13, LAV2)
    );
  } };

  A.frenchDoors = { w: 4.4, h: 6.4, kind: 'tall', draw: function () {
    var i, a, fan = '';
    for (i = 1; i < 6; i++) {
      a = Math.PI + i * Math.PI / 6;
      fan += 'M' + n(2.2 + 0.55 * Math.cos(a)) + ',' + n(2.1 + 0.55 * Math.sin(a)) +
             'L' + n(2.2 + 1.6 * Math.cos(a)) + ',' + n(2.1 + 1.6 * Math.sin(a));
    }
    function leafDoor(x0) {
      return p('M' + x0 + ',2.4H' + n(x0 + 1.5) + 'V6.1H' + x0 + 'Z') +
        p('M' + n(x0 + 0.25) + ',2.65H' + n(x0 + 1.25) + 'V5.0H' + n(x0 + 0.25) + 'Z', lt()) +
        p('M' + n(x0 + 0.75) + ',2.65V5.0M' + n(x0 + 0.25) + ',3.43H' + n(x0 + 1.25) + 'M' + n(x0 + 0.25) + ',4.22H' + n(x0 + 1.25), lt()) +
        p('M' + n(x0 + 0.3) + ',5.3H' + n(x0 + 1.2) + 'V5.82H' + n(x0 + 0.3) + 'Z', lt());
    }
    return g(
      p('M0.3,6.1V2.1A1.9,1.9 0 0 1 4.1,2.1V6.1') +
      p('M0.3,2.1H4.1', lt()) +
      p('M1.65,2.1A0.55,0.55 0 0 1 2.75,2.1', lt()) +
      p(fan, lt()) +
      leafDoor(0.6) + leafDoor(2.3) +
      dot(1.95, 4.3, 0.11, D) + dot(2.45, 4.3, 0.11, D) +
      p('M0.05,6.1H4.35') + p('M0.3,6.36H4.1', lt()) +
      sparkSolid(2.2, 0.82, 0.22, L)
    );
  } };

  A.ornament = { w: 3, h: 6, kind: 'tall', draw: function () {
    return g(
      p('M1.5,0.05V1.5', lt()) +
      circ(1.5, 1.68, 0.18) +
      p('M1.18,1.88H1.82L1.75,2.32H1.25Z', foil(0.1)) +
      circ(1.5, 3.7, 1.35) +
      p('M0.17,3.5Q1.5,4.25 2.83,3.5', lt()) +
      p('M0.2,3.95Q1.5,4.7 2.8,3.95', lt()) +
      dot(0.62, 3.88, 0.07) + dot(1.06, 4.06, 0.07) + dot(1.5, 4.12, 0.08) + dot(1.94, 4.06, 0.07) + dot(2.38, 3.88, 0.07) +
      p('M0.68,3.05A1.0,1.0 0 0 1 1.15,2.62', lt()) +
      sparkle(1.5, 2.95, 0.32) +
      p('M1.3,5.0L1.5,5.42L1.7,5.0') +
      dot(1.5, 5.68, 0.13, LAV)
    );
  } };

  A.tree = { w: 3.8, h: 6.4, kind: 'tall', draw: function () {
    var out = '', i, y, hw, tips = '';
    for (i = 0; i < 9; i++) {
      y = 1.25 + i * 0.47;
      hw = 0.3 + i * 0.16;
      out += 'M1.9,' + n(y) + 'Q' + n(1.9 - hw * 0.55) + ',' + n(y + 0.08) + ' ' + n(1.9 - hw) + ',' + n(y + 0.5);
      out += 'M1.9,' + n(y) + 'Q' + n(1.9 + hw * 0.55) + ',' + n(y + 0.08) + ' ' + n(1.9 + hw) + ',' + n(y + 0.5);
      if (i % 2 === 1) tips += dot(1.9 - hw, y + 0.6, 0.09, i % 4 === 1 ? LAV : LAV2) + dot(1.9 + hw, y + 0.6, 0.09, i % 4 === 1 ? LAV2 : LAV);
    }
    /* inner light needles */
    var inner = '';
    for (i = 1; i < 8; i++) {
      y = 1.5 + i * 0.47;
      hw = 0.18 + i * 0.09;
      inner += 'M1.9,' + n(y) + 'L' + n(1.9 - hw) + ',' + n(y + 0.28) + 'M1.9,' + n(y) + 'L' + n(1.9 + hw) + ',' + n(y + 0.28);
    }
    return g(
      p(star5(1.9, 0.62, 0.52, 0.22), foil(0.12)) +
      p('M1.9,1.15V5.55') +
      p(out) + p(inner, lt(0.1)) + tips +
      p('M1.45,5.75H2.35L2.2,6.3H1.6Z') + p('M1.9,5.55V5.75', lt())
    );
  } };

  A.candle = { w: 2.4, h: 6, kind: 'tall', draw: function () {
    return g(
      /* glow rays */
      p('M0.42,0.75L0.18,0.55M0.32,1.35H0.05M1.98,0.75L2.22,0.55M2.08,1.35H2.35M1.2,0.2V0.02', lt(0.1)) +
      /* flame */
      p('M1.2,0.45C1.55,0.95 1.62,1.5 1.2,1.82C0.78,1.5 0.85,0.95 1.2,0.45Z', foil(0.12)) +
      p('M1.2,1.05C1.32,1.28 1.32,1.5 1.2,1.62C1.08,1.5 1.08,1.28 1.2,1.05Z', ' fill="' + LAV2 + '" stroke="none"') +
      p('M1.2,1.82V2.1', dk(0.12)) +
      /* candle body with drip */
      p('M0.82,2.28V5.0M1.58,2.28V5.0') +
      p('M0.82,2.28Q1.2,2.1 1.58,2.28Q1.58,2.48 1.5,2.5Q1.42,2.52 1.4,2.75Q1.36,2.9 1.3,2.75Q1.27,2.5 1.0,2.48Q0.82,2.46 0.82,2.28Z') +
      p('M1.06,3.3V4.6', lt(0.1)) +
      /* holder */
      p('M0.18,5.0Q1.2,5.55 2.22,5.0Z') +
      p('M1.2,5.27V5.62') +
      p('M0.62,5.92Q1.2,5.52 1.78,5.92Z') +
      p('M2.06,5.08C2.4,5.1 2.42,5.5 2.08,5.5', lt())
    );
  } };

  A.hangingStars = { w: 3.4, h: 6, kind: 'tall', draw: function () {
    return g(
      p('M0.2,0.12Q1.7,0.5 3.2,0.12', lt()) +
      p('M0.75,0.24V2.6M1.7,0.31V4.3M2.65,0.24V1.7', lt(0.1)) +
      p(star5(0.75, 3.1, 0.55, 0.23), foil(0.12)) +
      p(star5(1.7, 4.95, 0.7, 0.29), foil(0.13)) +
      p(star5(2.65, 2.17, 0.5, 0.21), foil(0.12)) +
      dot(1.7, 5.85, 0.08) + dot(0.75, 3.85, 0.07, L) + dot(2.65, 2.85, 0.07, L) +
      sparkSolid(2.75, 3.75, 0.25, L) + sparkSolid(0.55, 1.4, 0.2, L)
    );
  } };

  /* ---------------- SQUARE ---------------- */

  A.boutique = { w: 6, h: 5.4, kind: 'square', draw: function () {
    var sc = 'M0.35,1.95', i, x;
    for (i = 0; i < 6; i++) { x = 0.35 + i * 0.883; sc += 'A0.442,0.442 0 0 0 ' + n(x + 0.883) + ',1.95'; }
    var stripes = '';
    for (i = 1; i < 6; i++) { x = 0.35 + i * 0.883; stripes += 'M' + n(x) + ',1.35V1.95'; }
    return g(
      /* cornice */
      p('M0.15,0.55H5.85') + p('M0.45,0.9H5.55', lt()) +
      sparkSolid(3, 0.2, 0.18, L) + dot(2.5, 0.25, 0.06, L) + dot(3.5, 0.25, 0.06, L) +
      /* walls */
      p('M0.5,0.9V5.05M5.5,0.9V5.05', lt()) +
      /* awning */
      p('M0.35,1.35H5.65V1.95') + p('M0.35,1.35V1.95') + p(sc) + p(stripes, lt(0.1)) +
      /* door */
      p('M2.45,5.05V3.05A0.55,0.55 0 0 1 3.55,3.05V5.05') +
      p('M2.7,4.15V3.12A0.3,0.3 0 0 1 3.3,3.12V4.15Z', lt()) +
      dot(3.36, 4.48, 0.08, D) +
      /* windows */
      p('M0.9,2.5H2.05V4.25H0.9Z') + p('M1.475,2.5V4.25M0.9,3.35H2.05', lt()) +
      p('M3.95,2.5H5.1V4.25H3.95Z') + p('M4.525,2.5V4.25M3.95,3.35H5.1', lt()) +
      /* window boxes with blooms */
      p('M0.82,4.3H2.13L2.05,4.58H0.9Z', lt()) + p('M3.87,4.3H5.18L5.1,4.58H3.95Z', lt()) +
      dot(1.05, 4.2, 0.09, LAV2) + dot(1.35, 4.16, 0.1, LAV) + dot(1.65, 4.2, 0.09, LAV2) + dot(1.92, 4.16, 0.1, LAV) +
      dot(4.1, 4.16, 0.1, LAV) + dot(4.38, 4.2, 0.09, LAV2) + dot(4.67, 4.16, 0.1, LAV) + dot(4.96, 4.2, 0.09, LAV2) +
      /* pavement */
      p('M0.05,5.05H5.95') + p('M0.4,5.35H5.6', lt(0.1))
    );
  } };

  A.bow = { w: 5, h: 4, kind: 'square', draw: function () {
    var half =
      p('M2.32,1.35C1.7,0.35 0.55,0.2 0.42,0.95C0.3,1.7 1.4,1.95 2.32,1.5') +
      p('M2.15,1.33C1.6,0.85 1.0,0.75 0.85,1.05', lt()) +
      p('M2.32,1.62C2.05,2.25 1.6,2.95 1.05,3.7L1.48,3.52L1.68,3.88C2.05,3.1 2.35,2.4 2.48,1.68') +
      p('M2.25,2.05C2.0,2.6 1.75,3.0 1.45,3.45', lt(0.1));
    return g(
      half + mirrorX(5, half) +
      p('M2.2,1.08Q2.5,0.98 2.8,1.08Q2.92,1.42 2.8,1.76Q2.5,1.86 2.2,1.76Q2.08,1.42 2.2,1.08Z', foil(0.13)) +
      p('M2.35,1.2Q2.3,1.42 2.35,1.64', lt(0.1)) +
      sparkSolid(4.55, 0.35, 0.22, L) + dot(4.15, 0.18, 0.06, L) + dot(0.5, 3.3, 0.06, L)
    );
  } };

  A.crescentMoon = { w: 4.6, h: 4.6, kind: 'square', draw: function () {
    return g(
      p('M2.961,0.769A1.8,1.8 0 1 0 3.674,3.432A1.45,1.45 0 0 1 2.961,0.769Z', foilSoft(0.15)) +
      p('M2.2,1.05A1.4,1.4 0 0 0 1.25,3.4', lt(0.1)) +
      p(star5(3.95, 1.75, 0.38, 0.16), foil(0.1)) +
      sparkSolid(4.2, 0.45, 0.22, S) + sparkSolid(3.85, 2.75, 0.17, L) +
      dot(4.45, 1.15, 0.06, L) + dot(3.5, 0.3, 0.06, L) + dot(4.4, 3.2, 0.06, L)
    );
  } };

  A.bells = { w: 5.4, h: 5, kind: 'square', draw: function () {
    function bell() {
      return circ(0, -0.17, 0.15) +
        p('M0,0C-0.7,0 -0.85,0.6 -0.85,1.2C-0.85,1.6 -0.95,1.85 -1.15,2.05H1.15C0.95,1.85 0.85,1.6 0.85,1.2C0.85,0.6 0.7,0 0,0Z', foilSoft(0.14)) +
        p('M-1.15,2.05Q0,2.32 1.15,2.05') +
        p('M-0.86,1.45Q0,1.68 0.86,1.45', lt(0.1)) +
        p('M-0.45,0.45Q-0.6,0.85 -0.58,1.25', ' stroke="#fbfbfd" stroke-width="0.12"') +
        dot(0, 2.42, 0.17, D);
    }
    return g(
      p('M2.7,1.0C2.4,1.2 2.1,1.4 1.92,1.6M2.7,1.0C3.0,1.2 3.3,1.4 3.48,1.6', lt()) +
      '<g transform="translate(1.9 1.75) rotate(18)">' + bell() + '</g>' +
      '<g transform="translate(3.5 1.75) rotate(-18)">' + bell() + '</g>' +
      leaf(2.7, 0.95, -160, 0.9, 0.28, lt(0.11)) + leaf(2.7, 0.95, -20, 0.9, 0.28, lt(0.11)) +
      miniBow(2.7, 0.95, 0.62) +
      dot(2.52, 1.45, 0.1, PLUM) + dot(2.82, 1.5, 0.1, PLUM) +
      sparkSolid(0.45, 0.55, 0.2, L) + sparkSolid(4.95, 0.55, 0.2, L)
    );
  } };

  A.gift = { w: 5, h: 5, kind: 'square', draw: function () {
    var dots = '', i, j;
    for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) {
      if (i === 1 || i === 2) continue;
      dots += dot(1.15 + i * 0.95 + (j % 2) * 0.25, 3.0 + j * 0.55, 0.06, L);
    }
    return g(
      p('M0.5,1.95H4.5V2.6H0.5Z') +
      p('M0.8,2.6V4.75H4.2V2.6') +
      p('M2.25,1.95V4.75M2.75,1.95V4.75', lt()) +
      p('M0.8,3.5H2.25M2.75,3.5H4.2', lt(0.1)) +
      dots +
      /* bow */
      p('M2.5,1.9C1.9,0.65 0.85,0.75 1.15,1.4C1.4,1.9 2.1,1.95 2.5,1.9Z') +
      p('M2.5,1.9C3.1,0.65 4.15,0.75 3.85,1.4C3.6,1.9 2.9,1.95 2.5,1.9Z') +
      p('M2.3,1.75C1.9,1.35 1.5,1.25 1.35,1.35M2.7,1.75C3.1,1.35 3.5,1.25 3.65,1.35', lt(0.1)) +
      p('M2.35,1.95Q2.1,2.3 1.85,2.4M2.65,1.95Q2.9,2.3 3.15,2.4', lt(0.11)) +
      p('M2.28,1.66H2.72V2.08H2.28Z', foil(0.12)) +
      sparkSolid(4.55, 0.55, 0.24, L) + dot(4.15, 0.3, 0.06, L)
    );
  } };

  A.rockingHorse = { w: 6, h: 5, kind: 'square', draw: function () {
    return g(
      /* rocker with scroll ends */
      p('M0.55,4.3Q3,5.45 5.45,4.3') +
      p('M0.9,4.55Q3,5.5 5.1,4.55', lt(0.11)) +
      p('M0.55,4.3C0.3,4.15 0.25,3.85 0.5,3.8C0.7,3.78 0.75,4.0 0.6,4.05') +
      p('M5.45,4.3C5.7,4.15 5.75,3.85 5.5,3.8C5.3,3.78 5.25,4.0 5.4,4.05') +
      /* legs */
      p(limb(1.85, 2.85, 1.25, 4.38, 0.16, 0.1)) +
      p(limb(2.2, 2.95, 2.05, 4.55, 0.15, 0.1), lt(0.12)) +
      p(limb(3.75, 2.95, 3.95, 4.55, 0.15, 0.1), lt(0.12)) +
      p(limb(4.05, 2.85, 4.7, 4.38, 0.16, 0.1)) +
      /* body, neck, head */
      p('M1.5,2.3Q2.8,2.0 3.85,2.2C4.15,1.6 4.25,1.05 4.55,0.75C4.95,0.8 5.45,1.25 5.65,1.6' +
        'Q5.75,1.88 5.42,1.9C5.05,1.75 4.85,1.65 4.65,1.8C4.52,2.15 4.4,2.5 4.22,2.8' +
        'Q2.85,3.25 1.7,2.92C1.35,2.82 1.32,2.45 1.5,2.3Z', ' fill="#fbf8fe"') +
      /* ears */
      p('M4.5,0.8L4.5,0.38L4.75,0.72') +
      /* mane */
      p('M4.52,0.85C4.2,1.05 4.02,1.45 3.88,1.95M4.4,1.15C4.15,1.4 4.05,1.7 4.0,2.0M4.65,0.9C4.5,1.3 4.4,1.6 4.15,1.9', lt(0.11)) +
      /* tail */
      p('M1.45,2.4C0.95,2.35 0.7,2.75 0.65,3.3M1.45,2.5C1.1,2.6 0.98,2.95 1.0,3.35M1.42,2.35C1.0,2.15 0.7,2.3 0.5,2.6', lt(0.12)) +
      /* eye, bridle, saddle */
      dot(4.95, 1.08, 0.08, D) +
      p('M4.62,1.8L5.12,1.12L5.5,1.55', lt(0.1)) +
      p('M2.45,2.16Q2.95,2.75 3.45,2.13', ' fill="' + FOIL + '" stroke="' + S + '" stroke-width="0.12"') +
      dot(2.95, 2.62, 0.08, PLUM) +
      sparkSolid(1.0, 0.9, 0.24, L) + dot(1.5, 0.55, 0.06, L)
    );
  } };

  A.snowflake = { w: 5, h: 5, kind: 'square', draw: function () {
    var arm =
      p('M2.5,2.15V0.45') +
      p('M2.5,1.5L2.05,1.05M2.5,1.5L2.95,1.05', lt()) +
      p('M2.5,0.95L2.2,0.65M2.5,0.95L2.8,0.65', lt()) +
      p('M2.5,0.45L2.37,0.3M2.5,0.45L2.63,0.3', lt(0.1)) +
      dot(2.5, 0.25, 0.09);
    var all = '', i;
    for (i = 0; i < 6; i++) all += '<g transform="rotate(' + (i * 60) + ' 2.5 2.5)">' + arm + '</g>';
    var hex = '', a;
    for (i = 0; i < 6; i++) {
      a = (i * 60 + 30) * Math.PI / 180;
      hex += (i ? 'L' : 'M') + n(2.5 + 0.38 * Math.cos(a)) + ',' + n(2.5 + 0.38 * Math.sin(a));
    }
    return g(all + p(hex + 'Z', foil(0.12)) + dot(2.5, 2.5, 0.08, LAV));
  } };

  A.sparkles = { w: 4, h: 4, kind: 'square', draw: function () {
    return g(
      p(spark(1.65, 2.0, 1.35), foilSoft(0.13)) +
      p('M1.65,1.1V2.9M0.75,2.0H2.55', lt(0.08)) +
      p(spark(3.15, 0.85, 0.55), foil(0.11)) +
      sparkSolid(3.05, 3.05, 0.35, L) +
      dot(2.85, 1.75, 0.08) + dot(3.55, 2.1, 0.06, L) + dot(0.5, 0.5, 0.07, L) +
      dot(0.45, 3.5, 0.08) + dot(2.25, 3.7, 0.06, L) + dot(2.4, 0.35, 0.06, L)
    );
  } };

  A.wreath = { w: 5, h: 5, kind: 'square', draw: function () {
    var lv = '', i, a, x, y, ri;
    /* laurel: two halves rising from the bow to the top */
    for (i = 0; i < 7; i++) {
      a = 62 - i * 24; /* right half, from bottom-right up to the top */
      ri = a * Math.PI / 180;
      x = 2.5 + 1.75 * Math.cos(ri); y = 2.45 + 1.75 * Math.sin(ri);
      lv += leaf(x, y, a - 90 - 28, 0.62, 0.16) + leaf(x, y, a - 90 + 28, 0.55, 0.14, lt(0.11));
      a = 180 - a; /* mirrored left half */
      ri = a * Math.PI / 180;
      x = 2.5 + 1.75 * Math.cos(ri); y = 2.45 + 1.75 * Math.sin(ri);
      lv += leaf(x, y, a + 90 + 28, 0.62, 0.16) + leaf(x, y, a + 90 - 28, 0.55, 0.14, lt(0.11));
    }
    return g(
      p('M3.32,4.0A1.75,1.75 0 1 0 1.68,4.0', lt(0.12)) + lv +
      dot(2.5 + 1.75 * Math.cos(-0.6), 2.45 + 1.75 * Math.sin(-0.6), 0.12, PLUM) +
      dot(2.5 + 1.75 * Math.cos(Math.PI + 0.6), 2.45 + 1.75 * Math.sin(Math.PI + 0.6), 0.12, LAV) +
      dot(2.5 + 1.75 * Math.cos(-Math.PI / 2), 2.45 + 1.75 * Math.sin(-Math.PI / 2), 0.11, LAV2) +
      miniBow(2.5, 4.2, 0.72)
    );
  } };

  /* ---------------- WIDE ---------------- */

  A.ribbonFlourish = { w: 9, h: 3, kind: 'wide', draw: function () {
    var main = 'M0.35,2.15C1.5,2.6 2.4,0.6 3.6,1.15C4.6,1.65 4.3,2.65 3.7,2.45C3.1,2.25 3.6,1.05 4.85,0.95C6.2,0.85 6.9,2.35 8.65,1.35';
    return g(
      p(main) +
      '<g transform="translate(0.12 0.3)">' + p(main, lt(0.11)) + '</g>' +
      /* forked ends */
      p('M0.35,2.15L0.05,1.9M0.35,2.15L0.2,2.6', lt()) +
      p('M8.65,1.35L8.95,1.1M8.65,1.35L8.85,1.75', lt()) +
      sparkSolid(6.0, 0.4, 0.25, S) + dot(6.55, 0.3, 0.06, L) + dot(2.1, 2.7, 0.07, L) + sparkSolid(1.5, 0.75, 0.18, L)
    );
  } };

  A.garland = { w: 10, h: 3.6, kind: 'wide', draw: function () {
    var lv = '', i, q, seg, segs = [[0.5, 0.6, 2.75, 2.6, 5, 0.6], [5, 0.6, 7.25, 2.6, 9.5, 0.6]];
    for (seg = 0; seg < 2; seg++) {
      var s = segs[seg];
      for (i = 1; i < 9; i++) {
        q = qpt(s[0], s[1], s[2], s[3], s[4], s[5], i / 9);
        var dir = seg ? q.a : q.a + 180; /* leaves sweep outward from the centre bow */
        if (i === 4 || i === 5) continue;  /* keep the lowest point clear for the drop */
        lv += leaf(q.x, q.y, dir - 30, 0.5, 0.13) + leaf(q.x, q.y, dir + 30, 0.45, 0.12, lt(0.1));
      }
    }
    function drop(x, y, big) {
      var r = big ? 0.42 : 0.32;
      return p('M' + x + ',' + y + 'V' + n(y + 0.6), lt(0.1)) +
        p('M' + n(x - 0.14) + ',' + n(y + 0.6) + 'H' + n(x + 0.14) + 'V' + n(y + 0.78) + 'H' + n(x - 0.14) + 'Z', lt(0.1)) +
        circ(x, y + 0.78 + r, r, foil(0.13));
    }
    return g(
      p('M0.5,0.6Q2.75,2.6 5,0.6Q7.25,2.6 9.5,0.6', lt(0.12)) +
      p('M0.5,0.6Q2.75,2.25 5,0.6Q7.25,2.25 9.5,0.6', lt(0.1)) +
      lv +
      drop(2.75, 1.6, true) + drop(7.25, 1.6, true) +
      miniBow(0.6, 0.55, 0.45) + miniBow(5, 0.55, 0.5, PLUM) + miniBow(9.4, 0.55, 0.45)
    );
  } };

  A.comet = { w: 10, h: 3.6, kind: 'wide', draw: function () {
    return g(
      p('M7.75,1.55C6.0,2.25 3.6,2.6 0.35,2.3') +
      p('M7.8,1.15C6.0,1.4 4.0,1.6 1.5,1.45', lt(0.11)) +
      p('M7.95,1.9C6.4,2.75 4.6,3.2 2.6,3.2', lt(0.11)) +
      p(star5(8.6, 1.35, 0.82, 0.34), foil(0.14)) +
      dot(6.4, 1.75, 0.09) + dot(5.2, 2.0, 0.08) + dot(4.0, 2.25, 0.07, L) + dot(2.8, 2.05, 0.06, L) +
      dot(5.6, 2.62, 0.07, L) + dot(3.7, 1.42, 0.06, L) +
      sparkSolid(6.0, 0.55, 0.22, L) + sparkSolid(9.55, 2.95, 0.2, L) + sparkSolid(1.3, 0.9, 0.16, L)
    );
  } };

  A.ornamentRow = { w: 10, h: 3.8, kind: 'wide', draw: function () {
    function yAt(x) { var t = (x - 0.3) / 9.4; return 0.5 + 1.2 * t * (1 - t); }
    function ball(x, len, r) {
      var y = yAt(x) + len;
      return p('M' + x + ',' + n(yAt(x)) + 'V' + n(y), lt(0.1)) +
        p('M' + n(x - 0.15) + ',' + n(y) + 'H' + n(x + 0.15) + 'V' + n(y + 0.2) + 'H' + n(x - 0.15) + 'Z', lt(0.1)) +
        circ(x, y + 0.2 + r, r) +
        p('M' + n(x - r) + ',' + n(y + 0.2 + r) + 'Q' + x + ',' + n(y + 0.2 + r * 1.45) + ' ' + n(x + r) + ',' + n(y + 0.2 + r), lt(0.1)) +
        sparkSolid(x, y + 0.2 + r * 0.55, r * 0.32, L);
    }
    function drop(x, len, h) {
      var y = yAt(x) + len;
      return p('M' + x + ',' + n(yAt(x)) + 'V' + n(y), lt(0.1)) +
        p('M' + x + ',' + n(y) + 'C' + n(x + h * 0.42) + ',' + n(y + h * 0.4) + ' ' + n(x + h * 0.38) + ',' + n(y + h * 0.85) + ' ' + x + ',' + n(y + h) +
          'C' + n(x - h * 0.38) + ',' + n(y + h * 0.85) + ' ' + n(x - h * 0.42) + ',' + n(y + h * 0.4) + ' ' + x + ',' + n(y) + 'Z', foil(0.13)) +
        dot(x, y + h + 0.18, 0.07);
    }
    function st(x, len, R) {
      var y = yAt(x) + len;
      return p('M' + x + ',' + n(yAt(x)) + 'V' + n(y), lt(0.1)) + p(star5(x, y + R * 0.95, R, R * 0.42), foil(0.12));
    }
    return g(
      p('M0.3,0.5Q5,1.1 9.7,0.5', lt(0.12)) +
      dot(0.3, 0.5, 0.08) + dot(9.7, 0.5, 0.08) +
      st(1.25, 0.55, 0.42) +
      drop(3.1, 0.7, 1.35) +
      ball(5, 0.85, 0.62) +
      drop(6.9, 0.7, 1.35) +
      st(8.75, 0.55, 0.42)
    );
  } };

  A.scroll = { w: 9, h: 2.6, kind: 'wide', draw: function () {
    var half =
      p('M4.85,1.3C5.5,0.55 6.4,0.5 7.0,1.05C7.55,1.55 7.35,2.15 6.9,2.08C6.5,2.02 6.55,1.55 6.92,1.6') +
      p('M4.85,1.3C5.4,1.85 6.0,2.05 6.35,1.82', lt()) +
      p('M7.0,1.05C7.5,0.6 8.15,0.7 8.6,1.25', lt()) +
      leaf(5.75, 0.72, -150, 0.55, 0.15, lt(0.1)) + leaf(7.75, 0.78, -40, 0.5, 0.14, lt(0.1)) +
      dot(8.7, 1.38, 0.08);
    return g(
      half + mirrorX(9, half) +
      p('M4.5,0.95L4.8,1.3L4.5,1.65L4.2,1.3Z', foil(0.12)) +
      dot(4.5, 0.55, 0.07, L) + dot(4.5, 2.05, 0.07, L)
    );
  } };

  window.LINE_ART = A;
})();
