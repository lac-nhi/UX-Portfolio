/* Gift illustrations, days 18-25. Plain ES5, no dependencies.
   Each entry: { w:100, h:100, draw:function(uid){ return svg markup } } */
(function () {
  var G = (window.GIFT_ITEMS = window.GIFT_ITEMS || {});

  /* ---------- helpers ---------- */
  function f(n) { return Math.round(n * 100) / 100; }
  function rng(seed) {
    return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  }
  function stops(list) {
    var s = '', i;
    for (i = 0; i < list.length; i++) {
      s += '<stop offset="' + list[i][0] + '" stop-color="' + list[i][1] + '"' +
        (list[i][2] !== undefined ? ' stop-opacity="' + list[i][2] + '"' : '') + '/>';
    }
    return s;
  }
  function lin(id, x1, y1, x2, y2, list, user) {
    return '<linearGradient id="' + id + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"' +
      (user ? ' gradientUnits="userSpaceOnUse"' : '') + '>' + stops(list) + '</linearGradient>';
  }
  function rad(id, cx, cy, r, list, extra) {
    return '<radialGradient id="' + id + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '"' + (extra || '') + '>' +
      stops(list) + '</radialGradient>';
  }
  function blur(id, sd) {
    return '<filter id="' + id + '" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="' + sd + '"/></filter>';
  }
  /* soft contact shadow for standing objects */
  function ground(uid, cx, cy, rx, ry, op) {
    return '<radialGradient id="' + uid + '-gs" cx="0.5" cy="0.5" r="0.5">' +
      stops([[0, '#1a1030', op || 0.5], [0.55, '#1a1030', (op || 0.5) * 0.55], [1, '#1a1030', 0]]) +
      '</radialGradient><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="url(#' + uid + '-gs)"/>';
  }
  function crPoint(p0, p1, p2, p3, t) {
    var t2 = t * t, t3 = t2 * t;
    return [
      0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
      0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
    ];
  }
  function crClosed(P, n) {
    var out = [], L = P.length, i, j;
    for (i = 0; i < L; i++) {
      for (j = 0; j < n; j++) {
        out.push(crPoint(P[(i + L - 1) % L], P[i], P[(i + 1) % L], P[(i + 2) % L], j / n));
      }
    }
    return out;
  }
  function crOpen(P, n) {
    var out = [], L = P.length, i, j;
    for (i = 0; i < L - 1; i++) {
      for (j = 0; j < n; j++) {
        out.push(crPoint(P[Math.max(i - 1, 0)], P[i], P[i + 1], P[Math.min(i + 2, L - 1)], j / n));
      }
    }
    out.push(P[L - 1]);
    return out;
  }
  function poly(pts, close) {
    var d = '', i;
    for (i = 0; i < pts.length; i++) d += (i ? 'L' : 'M') + f(pts[i][0]) + ' ' + f(pts[i][1]);
    return d + (close ? 'Z' : '');
  }
  function mix(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function rgb(c) { return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')'; }

  /* ================= 18. Liquid blush ================= */
  G[18] = { w: 100, h: 100, draw: function (uid) {
    uid = uid || 'g18';
    var u = uid + '-', s = [];
    s.push('<defs>',
      lin(u + 'liq', 0, 0, 1, 0, [[0, '#e98f86'], [0.14, '#f7b3a6'], [0.36, '#fbc6b8'], [0.62, '#f2a195'], [0.88, '#e08379'], [1, '#eb9d92']]),
      lin(u + 'fr', 0, 0, 1, 0, [[0, '#ffffff', 0.85], [0.1, '#ffffff', 0.5], [0.3, '#ffffff', 0.42], [0.6, '#fff1ee', 0.26], [0.9, '#e9cfd3', 0.36], [1, '#ffffff', 0.6]]),
      lin(u + 'frv', 0, 0, 0, 1, [[0, '#ffffff', 0.5], [0.12, '#ffffff', 0.1], [0.8, '#b0605c', 0], [1, '#b0605c', 0.22]]),
      lin(u + 'cap', 0, 0, 1, 0, [[0, '#cfc6d6'], [0.1, '#f4f0f6'], [0.26, '#ffffff'], [0.55, '#f1ecf3'], [0.84, '#c3b8cd'], [0.95, '#d3cadb'], [1, '#ebe5ef']]),
      lin(u + 'capv', 0, 0, 0, 1, [[0, '#ffffff', 0.5], [0.15, '#ffffff', 0], [0.82, '#5c4a72', 0], [1, '#5c4a72', 0.22]]),
      lin(u + 'ring', 0, 0, 1, 0, [[0, '#b08a52'], [0.25, '#fbeecb'], [0.6, '#cfa969'], [1, '#a17a43']]),
      lin(u + 'sw', 0, 0, 0, 1, [[0, '#fbc9bc'], [0.45, '#f4a79a'], [1, '#dd7f78']]),
      blur(u + 'bl', 1.6), blur(u + 'b2', 0.7),
      '</defs>');
    s.push(ground(uid, 37, 88.2, 23, 4.2, 0.55));
    /* ---- frosted glass bottle ---- */
    s.push('<rect x="21" y="45" width="30" height="43" rx="6.5" fill="#f7d9d6"/>',
      '<rect x="23.4" y="47.6" width="25.2" height="35" rx="4.6" fill="url(#' + u + 'liq)"/>',
      /* wand seen dimly through the frosting */
      '<path d="M34.8 47.6 H37.2 V68 Q38 74 36 75.6 Q34 74 34.8 68Z" fill="#c9605e" opacity="0.22" filter="url(#' + u + 'b2)"/>',
      '<rect x="21" y="45" width="30" height="43" rx="6.5" fill="url(#' + u + 'fr)"/>',
      '<rect x="21" y="45" width="30" height="43" rx="6.5" fill="url(#' + u + 'frv)"/>',
      /* thick clear base */
      '<path d="M24 83.4 Q36 85 48 83.4" fill="none" stroke="#d98a84" stroke-width="0.5" opacity="0.5"/>',
      '<path d="M25 86 Q36 87.2 47 86" fill="none" stroke="#ffffff" stroke-width="0.7" stroke-linecap="round" opacity="0.9"/>',
      /* soft frosted highlights */
      '<rect x="24.6" y="50" width="4.6" height="30" rx="2.3" fill="#ffffff" opacity="0.55" filter="url(#' + u + 'b2)"/>',
      '<rect x="45.4" y="52" width="1.6" height="26" rx="0.8" fill="#ffffff" opacity="0.3" filter="url(#' + u + 'b2)"/>',
      '<rect x="21.3" y="45.3" width="29.4" height="42.4" rx="6.2" fill="none" stroke="#ffffff" stroke-width="0.6" opacity="0.8"/>',
      '<path d="M21.4 80 V52" stroke="#ffffff" stroke-width="0.9" stroke-linecap="round" opacity="0.9"/>');
    /* gold ring */
    s.push('<rect x="21.6" y="42.6" width="28.8" height="3" rx="1" fill="url(#' + u + 'ring)"/>',
      '<path d="M22 45.7 H50" stroke="#5a3d14" stroke-width="0.4" opacity="0.35"/>');
    /* tall white cap, same width as the bottle */
    s.push('<path d="M21 13.5 Q21 9 25.5 9 H46.5 Q51 9 51 13.5 V42.6 H21Z" fill="url(#' + u + 'cap)"/>',
      '<path d="M21 13.5 Q21 9 25.5 9 H46.5 Q51 9 51 13.5 V42.6 H21Z" fill="url(#' + u + 'capv)"/>',
      '<path d="M21.3 40 V13.5 Q21.4 9.4 25.5 9.3 H44" fill="none" stroke="#ffffff" stroke-width="0.6" opacity="0.95"/>',
      '<rect x="25" y="13" width="2.4" height="26" rx="1.2" fill="#ffffff" opacity="0.95"/>',
      '<rect x="28.8" y="13" width="0.7" height="26" rx="0.35" fill="#ffffff" opacity="0.7"/>',
      '<rect x="46.2" y="14" width="1.2" height="25" rx="0.6" fill="#ffffff" opacity="0.5"/>');
    /* ---- swatch of blush on the surface ---- */
    s.push('<path d="M57.4 83.6 Q57.6 78.6 65 79 Q72 76.6 80 78.6 Q89.6 79 89.4 83.6 Q88.6 88.2 78 87.6 Q66 89 60 87.4 Q57 86.4 57.4 83.6Z" fill="#1a1030" opacity="0.45" transform="translate(1 1.6)" filter="url(#' + u + 'bl)"/>',
      '<path d="M57.4 83.6 Q57.6 78.6 65 79 Q72 76.6 80 78.6 Q89.6 79 89.4 83.6 Q88.6 88.2 78 87.6 Q66 89 60 87.4 Q57 86.4 57.4 83.6Z" fill="url(#' + u + 'sw)"/>',
      '<path d="M59 85.6 Q66 87.8 78 86.6 Q86.6 86.6 88.4 84" fill="none" stroke="#c9605e" stroke-width="0.6" opacity="0.5"/>',
      '<path d="M61 81.6 Q66 80 72 80.4 Q78 79.4 84 80.8" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity="0.85"/>',
      '<path d="M63 84 Q70 83 76 83.6" fill="none" stroke="#fff1ec" stroke-width="0.6" stroke-linecap="round" opacity="0.6"/>',
      '<ellipse cx="55.6" cy="80.6" rx="1.7" ry="1.2" fill="#f4a79a"/>',
      '<ellipse cx="55.2" cy="80.2" rx="0.6" ry="0.35" fill="#ffffff" opacity="0.9"/>');
    return s.join('');
  } };

  /* ================= 19. Lip gloss squeeze tube ================= */
  G[19] = { w: 100, h: 100, draw: function (uid) {
    uid = uid || 'g19';
    var u = uid + '-', s = [], i, x;
    var body = 'M37 31 Q37 27.4 40.4 26.6 L59.6 26.6 Q63 27.4 63 31 L69 86 L69 93 L31 93 L31 86Z';
    var tip = 'M44.4 23 L44.4 14 Q44.4 10.6 47 9 L52.4 5.8 Q55.6 4.2 55.6 8.4 L55.6 23Z';
    s.push('<defs>',
      lin(u + 'b', 31, 0, 69, 0, [[0, '#a4533c'], [0.1, '#d88f72'], [0.26, '#f4c2a8'], [0.4, '#e09a7d'], [0.62, '#c8765a'], [0.86, '#9a4a36'], [0.95, '#a8594a'], [1, '#c98672']], true),
      lin(u + 'bv', 0, 26, 0, 93, [[0, '#5e2417', 0.28], [0.08, '#5e2417', 0], [0.6, '#ffffff', 0], [0.9, '#ffe9dc', 0.2], [1, '#ffe9dc', 0.1]], true),
      lin(u + 't', 44, 0, 56, 0, [[0, '#cdb39d'], [0.2, '#fffaf2'], [0.45, '#f6e6d6'], [0.8, '#cfb29b'], [1, '#e7d2bf']], true),
      lin(u + 'lab', 39, 0, 61, 0, [[0, '#f3dccb'], [0.3, '#fff8f0'], [0.7, '#f1dccd'], [1, '#d9b9a6']], true),
      lin(u + 'cap', 0, -6, 0, 6, [[0, '#e9d6c4'], [0.25, '#fffaf2'], [0.55, '#efdccb'], [0.85, '#c7a892'], [1, '#dcc3b0']], true),
      blur(u + 'bl', 2.2), blur(u + 'b2', 0.5),
      '</defs>');
    /* shadows (object lies on the surface) */
    s.push('<g transform="translate(2.6 4)" filter="url(#' + u + 'bl)" opacity="0.6">',
      '<g transform="translate(47 50) rotate(40) scale(0.84) translate(-50 -50)"><path d="' + body + '" fill="#1a1030"/><path d="' + tip + '" fill="#1a1030"/></g>',
      '<g transform="translate(79 76) rotate(-28)"><path d="M-1 -6.2 L13 -5 Q15.4 0 13 5 L-1 6.2Z" fill="#1a1030"/></g>',
      '</g>');
    /* ---- tube ---- */
    s.push('<g transform="translate(47 50) rotate(40) scale(0.84) translate(-50 -50)">');
    /* applicator tip, slanted */
    s.push('<path d="' + tip + '" fill="url(#' + u + 't)"/>',
      '<path d="M44.6 13.6 Q44.8 10.8 47.1 9.3 L52.4 6.2 Q55 5 55.3 7.6 L47.6 12.6 Q45.6 14 44.6 13.6Z" fill="#fffdf8"/>',
      '<path d="M45 13.2 Q46.8 13 48 12.2 L55.2 7.6" fill="none" stroke="#b89a84" stroke-width="0.45" opacity="0.7"/>',
      '<ellipse cx="50.2" cy="9.6" rx="1.5" ry="0.7" transform="rotate(-31 50.2 9.6)" fill="#9a6f5c"/>',
      '<rect x="46" y="14.5" width="1.1" height="7.5" rx="0.5" fill="#ffffff" opacity="0.9"/>',
      /* thread collar */
      '<path d="M43.2 20 H56.8 V23.4 H43.2Z" fill="url(#' + u + 't)"/>',
      '<path d="M43.2 21.7 H56.8" stroke="#a88a76" stroke-width="0.4" opacity="0.6"/>',
      '<path d="M43.2 23.4 H56.8" stroke="#8d6a58" stroke-width="0.5" opacity="0.7"/>');
    /* shoulder */
    s.push('<path d="M43.4 23.2 L56.6 23.2 L60.6 27 L39.4 27Z" fill="url(#' + u + 'b)"/>',
      '<path d="M43.4 23.2 L56.6 23.2 L60.6 27 L39.4 27Z" fill="#5e2417" opacity="0.16"/>');
    /* body */
    s.push('<path d="' + body + '" fill="url(#' + u + 'b)"/>',
      '<path d="' + body + '" fill="url(#' + u + 'bv)"/>');
    /* blank label */
    s.push('<path d="M40.2 44 Q50 45.2 59.8 44 L61.6 70 Q50 71.4 38.4 70Z" fill="url(#' + u + 'lab)" opacity="0.95"/>',
      '<path d="M43.6 51 H56.4 M45.4 54.4 H54.6" stroke="#c18a74" stroke-width="0.8" stroke-linecap="round" opacity="0.75"/>',
      '<path d="M44 62 H56 M44 64.4 H52" stroke="#c9a696" stroke-width="0.5" stroke-linecap="round" opacity="0.8"/>',
      '<circle cx="50" cy="58.2" r="1.3" fill="none" stroke="#c18a74" stroke-width="0.5" opacity="0.8"/>');
    /* crimped end */
    s.push('<path d="M31 86 H69 V93 H31Z" fill="#ffe7da" opacity="0.2"/>',
      '<path d="M31 86 H69" stroke="#6e2c1d" stroke-width="0.5" opacity="0.45"/>',
      '<path d="M31.2 86.5 H68.8" stroke="#ffe2d3" stroke-width="0.4" opacity="0.6"/>');
    for (i = 0; i < 19; i++) {
      x = 32 + i * 2;
      s.push('<path d="M' + x + ' 86.8 V92.6" stroke="' + (i % 2 ? '#fff0e6' : '#7a3423') + '" stroke-width="0.45" opacity="' + (i % 2 ? 0.5 : 0.35) + '"/>');
    }
    /* gloss */
    s.push('<path d="M40.4 30.5 Q41.2 29 42.6 30.2 L39.4 82 Q38.2 83.4 36.8 82Z" fill="#ffffff" opacity="0.2" filter="url(#' + u + 'b2)"/>',
      '<path d="M41 31.5 Q41.5 30.4 42.3 31.2 L40.6 60 Q40.1 61 39.4 60Z" fill="#ffffff" opacity="0.85"/>',
      '<path d="M39.2 64 L38.2 80" stroke="#ffffff" stroke-width="0.9" stroke-linecap="round" opacity="0.6"/>',
      '<path d="M60.6 32 L65.4 82" stroke="#ffd6c4" stroke-width="0.6" stroke-linecap="round" opacity="0.4"/>',
      '<path d="M37.2 30.5 L31.3 86 V93" fill="none" stroke="#ffd9c8" stroke-width="0.4" opacity="0.6"/>');
    s.push('</g>');
    /* ---- cap, lying beside ---- */
    s.push('<g transform="translate(79 76) rotate(-28)">',
      '<path d="M0 -6 L12.6 -4.6 Q15 0 12.6 4.6 L0 6Z" fill="url(#' + u + 'cap)"/>',
      '<path d="M12.6 -4.6 Q15 0 12.6 4.6" fill="none" stroke="#b39480" stroke-width="0.5" opacity="0.7"/>',
      '<path d="M2 -3.6 L11.5 -2.8" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity="0.9"/>',
      '<path d="M4 -5.4 L4 5.4 M6.4 -5.2 L6.4 5.2 M8.8 -5 L8.8 5" stroke="#b79a86" stroke-width="0.35" opacity="0.45"/>',
      '<ellipse cx="0" cy="0" rx="2.5" ry="6" fill="#f7eadc"/>',
      '<ellipse cx="0.15" cy="0" rx="1.75" ry="4.9" fill="#7d5546"/>',
      '<ellipse cx="0.5" cy="0.6" rx="1" ry="3.6" fill="#4d2f26"/>',
      '<path d="M-2.3 -2.4 A2.5 6 0 0 1 0 -6" fill="none" stroke="#ffffff" stroke-width="0.5" opacity="0.9"/>',
      '</g>');
    return s.join('');
  } };

  /* ================= 20. Sheet mask sachet ================= */
  G[20] = { w: 100, h: 100, draw: function (uid) {
    uid = uid || 'g20';
    var u = uid + '-', s = [], i, x, d, n = 26, w = 52 / n;
    /* outline with pinked (zig-zag) top + bottom and a tear notch */
    d = 'M24 9.6';
    for (i = 0; i < n; i++) d += 'L' + f(24 + (i + 0.5) * w) + ' 8.6L' + f(24 + (i + 1) * w) + ' 9.6';
    d += 'L76 18.4L74 19.6L76 20.8 Q77.4 50 76 82 L76 90.4';
    for (i = n - 1; i >= 0; i--) d += 'L' + f(24 + (i + 0.5) * w) + ' 91.4L' + f(24 + i * w) + ' 90.4';
    d += 'L24 82 Q22.6 50 24 17Z';
    s.push('<defs>',
      lin(u + 'f', 0, 0, 1, 1, [[0, '#ffffff'], [0.22, '#f3eef8'], [0.4, '#dcd4ea'], [0.52, '#faf7fd'], [0.72, '#e6dff0'], [1, '#c9bfdb']]),
      lin(u + 'p', 0, 0, 1, 1, [[0, '#fbd7e0'], [0.35, '#f4b9c9'], [0.6, '#f9ccd8'], [1, '#dd92aa']]),
      rad(u + 'puff', 0.42, 0.4, 0.62, [[0, '#ffffff', 0.75], [0.5, '#ffffff', 0.12], [1, '#3e2a5c', 0.22]]),
      lin(u + 'seal', 0, 0, 0, 1, [[0, '#ffffff', 0.5], [0.5, '#bfb4d2', 0.25], [1, '#6b5a8c', 0.35]]),
      lin(u + 'edge', 0, 0, 1, 0, [[0, '#ffffff', 0.7], [0.06, '#ffffff', 0], [0.92, '#4b3870', 0], [1, '#4b3870', 0.3]]),
      lin(u + 'face', 0, 0, 1, 1, [[0, '#ffffff', 0.95], [1, '#f6e9f1', 0.8]]),
      '<clipPath id="' + u + 'cl"><path d="' + d + '"/></clipPath>',
      blur(u + 'bl', 2.4), blur(u + 'b2', 1.1),
      '</defs>');
    s.push('<g transform="rotate(-5 50 50)">');
    s.push('<path d="' + d + '" fill="#1a1030" opacity="0.6" transform="translate(2.6 3.6)" filter="url(#' + u + 'bl)"/>');
    s.push('<path d="' + d + '" fill="url(#' + u + 'f)"/>');
    s.push('<g clip-path="url(#' + u + 'cl)">');
    /* pink lower field with a soft wave */
    s.push('<path d="M20 60 Q34 51 50 58 T80 53 V95 H20Z" fill="url(#' + u + 'p)"/>',
      '<path d="M20 60 Q34 51 50 58 T80 53" fill="none" stroke="#ffffff" stroke-width="0.7" opacity="0.8"/>',
      '<path d="M20 62.4 Q34 53.4 50 60.4 T80 55.4" fill="none" stroke="#e7b98f" stroke-width="0.35" opacity="0.9"/>');
    /* pillowy volume */
    s.push('<rect x="22" y="15" width="56" height="70" fill="url(#' + u + 'puff)"/>');
    /* foil reflections */
    s.push('<g filter="url(#' + u + 'b2)">',
      '<path d="M27 74 L52 18 L60 18 L33 80Z" fill="#ffffff" opacity="0.5"/>',
      '<path d="M62 80 L72 56 L74 62 L66 82Z" fill="#ffffff" opacity="0.4"/>',
      '<path d="M64 20 L71 20 L55 56 L51 52Z" fill="#b9a9d6" opacity="0.22"/>',
      '<path d="M26 30 L33 18 L37 18 L26 40Z" fill="#b9a9d6" opacity="0.2"/>',
      '</g>');
    /* crinkles near the seals */
    s.push('<path d="M29 17 L32 24 M40 17 L41.5 22 M58 17 L56.5 23 M70 17 L67 25 M31 82 L34 75 M47 82 L48 77 M66 82 L63.5 74" stroke="#8a7aa8" stroke-width="0.4" stroke-linecap="round" opacity="0.35"/>',
      '<path d="M29.6 17 L32.6 24 M58.6 17 L57.1 23 M70.6 17 L67.6 25 M31.6 82 L34.6 75 M66.6 82 L64.1 74" stroke="#ffffff" stroke-width="0.4" stroke-linecap="round" opacity="0.7"/>');
    /* heat-seal bands */
    s.push('<rect x="22" y="8" width="56" height="8.6" fill="url(#' + u + 'seal)"/>',
      '<rect x="22" y="83.4" width="56" height="8.6" fill="url(#' + u + 'seal)"/>');
    for (i = 0; i < 34; i++) {
      x = f(24.6 + i * 1.53);
      s.push('<path d="M' + x + ' 9.4V16M' + x + ' 84V90.6" stroke="' + (i % 2 ? '#ffffff' : '#7b6a9c') + '" stroke-width="0.4" opacity="' + (i % 2 ? 0.75 : 0.32) + '"/>');
    }
    s.push('<path d="M24 16.6 H76" stroke="#6b5a8c" stroke-width="0.5" opacity="0.4"/>',
      '<path d="M24 17.3 H76" stroke="#ffffff" stroke-width="0.5" opacity="0.8"/>',
      '<path d="M24 83.4 H76" stroke="#ffffff" stroke-width="0.5" opacity="0.7"/>',
      '<path d="M24 82.7 H76" stroke="#8d5c78" stroke-width="0.5" opacity="0.35"/>');
    s.push('<rect x="22" y="8" width="56" height="84" fill="url(#' + u + 'edge)"/>');
    s.push('</g>');
    /* abstract mask emblem: plain oval with eye + mouth cut-outs, text lines beneath */
    s.push('<path fill-rule="evenodd" d="M50 25 C58.4 25 62.4 31 62.4 38.4 C62.4 46.6 57.6 54 50 54 C42.4 54 37.6 46.6 37.6 38.4 C37.6 31 41.6 25 50 25Z M41 37.2 Q44.4 34.2 47.6 37.6 Q44.2 39.8 41 37.2Z M59 37.2 Q55.6 34.2 52.4 37.6 Q55.8 39.8 59 37.2Z M46.8 46.4 Q50 45.2 53.2 46.4 Q50 48.8 46.8 46.4Z" fill="url(#' + u + 'face)" stroke="#d9a0b3" stroke-width="0.6" stroke-linejoin="round"/>',
      '<path d="M39.4 34 Q41.4 27.6 48 26.4" fill="none" stroke="#ffffff" stroke-width="0.8" stroke-linecap="round" opacity="0.9"/>',
      '<path d="M41 68 H59" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity="0.9"/>',
      '<path d="M44 71.6 H56 M46.4 74.4 H53.6" stroke="#ffffff" stroke-width="0.7" stroke-linecap="round" opacity="0.7"/>');
    /* rim light */
    s.push('<path d="M24 82 Q22.6 50 24 17 L24 9.6" fill="none" stroke="#ffffff" stroke-width="0.5" opacity="0.9"/>');
    s.push('</g>');
    return s.join('');
  } };

  /* ================= 21. Solid massage bar ================= */
  G[21] = { w: 100, h: 100, draw: function (uid) {
    uid = uid || 'g21';
    var u = uid + '-', s = [], i, n;
    var nubs = [[37, 37.5], [50, 36.5], [63, 37.5],
      [29.5, 47], [43, 46.5], [57, 46.5], [70.5, 47],
      [36, 57.5], [50, 58.5], [64, 57.5]];
    s.push('<defs>',
      rad(u + 'top', 0.36, 0.3, 0.8, [[0, '#fffbe2'], [0.45, '#fbeaa8'], [0.8, '#f3d884'], [1, '#e6c468']]),
      lin(u + 'side', 0, 0, 1, 0, [[0, '#f0d27a'], [0.18, '#f9e6a2'], [0.5, '#e3bf62'], [0.85, '#c79c44'], [1, '#d8b360']]),
      lin(u + 'sidev', 0, 0, 0, 1, [[0, '#fff6cf', 0.3], [0.45, '#fff6cf', 0], [1, '#7d5a16', 0.38]]),
      rad(u + 'nub', 0.5, 0.5, 0.5, [[0, '#fffdf0'], [0.45, '#fbeaa6'], [0.85, '#e9c96e'], [1, '#d9b558']], ' fx="0.32" fy="0.28"'),
      rad(u + 'ao', 0.5, 0.5, 0.5, [[0.55, '#8a6214', 0.5], [1, '#8a6214', 0]]),
      lin(u + 'rim', 0, 0, 1, 1, [[0, '#ffffff', 0.95], [0.5, '#ffffff', 0.25], [1, '#ffffff', 0]]),
      lin(u + 'rim2', 0, 0, 1, 1, [[0.45, '#a67c22', 0], [1, '#a67c22', 0.5]]),
      blur(u + 'bl', 1.8),
      '<clipPath id="' + u + 'cl"><ellipse cx="50" cy="48" rx="40" ry="25"/></clipPath>',
      '</defs>');
    s.push(ground(uid, 51, 80, 46, 9.5, 0.6));
    /* side wall */
    s.push('<path d="M10 48 V61 A40 25 0 0 0 90 61 V48Z" fill="url(#' + u + 'side)"/>',
      '<path d="M10 48 V61 A40 25 0 0 0 90 61 V48Z" fill="url(#' + u + 'sidev)"/>',
      '<path d="M11.5 64 A40 25 0 0 0 60 84.6" fill="none" stroke="#fff3c2" stroke-width="0.6" opacity="0.45"/>');
    /* top face */
    s.push('<ellipse cx="50" cy="48" rx="40" ry="25" fill="url(#' + u + 'top)"/>');
    s.push('<g clip-path="url(#' + u + 'cl)">',
      '<ellipse cx="34" cy="37" rx="24" ry="10" fill="#ffffff" opacity="0.5" filter="url(#' + u + 'bl)"/>',
      '<ellipse cx="72" cy="62" rx="22" ry="9" fill="#c9a040" opacity="0.28" filter="url(#' + u + 'bl)"/>',
      '</g>');
    /* rounded bevel */
    s.push('<ellipse cx="50" cy="48" rx="39.4" ry="24.4" fill="none" stroke="url(#' + u + 'rim)" stroke-width="1.3"/>',
      '<ellipse cx="50" cy="48" rx="39.4" ry="24.4" fill="none" stroke="url(#' + u + 'rim2)" stroke-width="1.2"/>',
      '<ellipse cx="50" cy="48" rx="35.6" ry="21.2" fill="none" stroke="#c9a040" stroke-width="0.5" opacity="0.35"/>',
      '<ellipse cx="50" cy="48.5" rx="35.6" ry="21.2" fill="none" stroke="#fffbe6" stroke-width="0.5" opacity="0.7"/>');
    /* pressed petals */
    s.push('<g opacity="0.92">',
      '<path d="M17 47 Q19.6 42.4 24 44 Q22.6 48.8 17 47Z" fill="#d98fb0"/>',
      '<path d="M17.6 46.7 Q20.8 44.8 23.4 44.4" fill="none" stroke="#f6cfe0" stroke-width="0.35"/>',
      '<path d="M19.4 52.6 Q22.4 49.6 25.6 52 Q23 55.4 19.4 52.6Z" fill="#b99bdc"/>',
      '<path d="M20 52.5 Q22.6 51.4 25 52" fill="none" stroke="#e6d8f7" stroke-width="0.35"/>',
      '<path d="M77 51.6 Q79.4 47.6 83.6 49.6 Q81.4 53.8 77 51.6Z" fill="#b99bdc"/>',
      '<path d="M77.6 51.3 Q80.4 49.8 83 49.9" fill="none" stroke="#e6d8f7" stroke-width="0.35"/>',
      '<path d="M76 43 Q79.6 40.4 82.6 43.6 Q79 46 76 43Z" fill="#e3a0bb"/>',
      '<path d="M76.6 43 Q79.6 42.2 82 43.5" fill="none" stroke="#f9dbe7" stroke-width="0.35"/>',
      '<path d="M46.6 66.4 Q49.8 64 52.8 66.6 Q49.6 69 46.6 66.4Z" fill="#d98fb0"/>',
      '<path d="M47.6 29.4 Q50.4 27.6 52.8 29.6 Q50.2 31.4 47.6 29.4Z" fill="#b99bdc"/>',
      '<path d="M28 58.5 l1.6 -1 M71 39 l1.8 0.4 M60 66 l1.4 0.8 M31 40.5 l1.2 -1.2" stroke="#c98aa8" stroke-width="0.5" stroke-linecap="round"/>',
      '</g>',
      /* waxy film over the petals */
      '<g clip-path="url(#' + u + 'cl)"><ellipse cx="50" cy="48" rx="40" ry="25" fill="#fbeaa8" opacity="0.22"/></g>');
    /* massage nubs */
    for (i = 0; i < nubs.length; i++) {
      n = nubs[i];
      s.push('<ellipse cx="' + (n[0] + 1) + '" cy="' + (n[1] + 1.5) + '" rx="6.6" ry="5.2" fill="url(#' + u + 'ao)"/>',
        '<ellipse cx="' + n[0] + '" cy="' + n[1] + '" rx="5" ry="3.9" fill="url(#' + u + 'nub)"/>',
        '<path d="M' + (n[0] - 4.2) + ' ' + (n[1] - 0.8) + ' A5 3.9 0 0 1 ' + (n[0] + 1.5) + ' ' + f(n[1] - 3.7) + '" fill="none" stroke="#ffffff" stroke-width="0.4" opacity="0.8"/>',
        '<ellipse cx="' + (n[0] - 1.6) + '" cy="' + (n[1] - 1.4) + '" rx="1.6" ry="0.9" fill="#ffffff" opacity="0.9" transform="rotate(-20 ' + (n[0] - 1.6) + ' ' + (n[1] - 1.4) + ')"/>');
    }
    return s.join('');
  } };

  /* ================= 22. Hair claw clip (hand drawn) ================= */
  G[22] = { w: 100, h: 100, draw: function (uid) {
    uid = uid || 'g22';
    var u = uid + '-', s = [], i, x;
    var FT = [15.5, 28, 40.5, 53, 65.5, 78], BT = [10.5, 22.5, 35, 47.5, 60, 72.5];
    s.push('<defs>',
      lin(u + 'sh', 0, 0, 0, 1, [[0, '#8f73cf'], [0.1, '#c9b4f2'], [0.24, '#efe6ff'], [0.4, '#c3abef'], [0.68, '#9a7cd8'], [0.9, '#7b5fc0'], [1, '#9f86dc']]),
      lin(u + 'shx', 0, 0, 1, 0, [[0, '#ffffff', 0.3], [0.2, '#ffffff', 0], [0.75, '#3a2470', 0], [1, '#3a2470', 0.32]]),
      lin(u + 'wf', 0, 0, 0, 1, [[0, '#f3ecff'], [0.3, '#d2bff5'], [0.75, '#a98cdf'], [1, '#8266c4']]),
      lin(u + 'wb', 0, 0, 0, 1, [[0, '#a48ada'], [0.5, '#7e62bd'], [1, '#553d92']]),
      lin(u + 'bk', 0, 0, 1, 1, [[0, '#8a6fc8'], [1, '#553d92']]),
      lin(u + 'tf', 0, 0, 1, 0, [[0, '#e3d6fb'], [0.35, '#b79ee9'], [1, '#7a5ec0']]),
      lin(u + 'tb', 0, 0, 1, 0, [[0, '#7257b4'], [1, '#463080']]),
      lin(u + 'sp', 0, 0, 0, 1, [[0, '#ffffff'], [0.35, '#d9d6e6'], [0.75, '#8a86a2'], [1, '#b9b6ca']]),
      blur(u + 'bl', 0.9),
      '<clipPath id="' + u + 'cl"><path d="M17 44 Q9 49 9 55.5 Q9 60.6 14.5 61.5 L88 61.5 Q92.5 59.6 91.5 54 Q90 47 83 44 Q50 40.5 17 44Z"/></clipPath>',
      '</defs>');
    s.push(ground(uid, 51, 87.4, 41, 5, 0.6));
    /* back shell end, seen past the near (left) end */
    s.push('<path d="M14 41 Q4.5 46 4.5 53 Q5 58 10 59.5 L20 56 L22 42Z" fill="url(#' + u + 'bk)" stroke="#cbb8f2" stroke-width="0.5" stroke-opacity="0.8"/>');
    /* back row of teeth (darker, inside faces) */
    for (i = 0; i < BT.length; i++) {
      x = BT[i];
      s.push('<path d="M' + x + ' 52 L' + (x + 6.5) + ' 52 Q' + (x + 9) + ' 72 ' + (x + 15.5) + ' 86 Q' + (x + 4) + ' 76 ' + x + ' 52Z" fill="url(#' + u + 'tb)" stroke="#b9a3ea" stroke-width="0.45" stroke-opacity="0.8"/>');
    }
    /* back wing (inner face) */
    s.push('<path d="M17 43 Q15 24 21 16.6 Q24.4 12.6 30 12.6 L62 12.6 Q67.6 12.6 71 16.6 Q77 24 75 43Z" fill="url(#' + u + 'wb)"/>',
      '<path d="M16.8 40 Q15.4 24 21 16.6 Q24.4 12.6 30 12.6 L62 12.6 Q67.6 12.6 71 16.6" fill="none" stroke="#efe6ff" stroke-width="1.1" stroke-linecap="round" opacity="0.95"/>',
      '<path d="M24 18.6 Q30 16 44 16.4" fill="none" stroke="#d9c9f7" stroke-width="1.6" stroke-linecap="round" opacity="0.45" filter="url(#' + u + 'bl)"/>');
    /* coiled spring between the wings */
    s.push('<path d="M38 26 L33 19 M70 26 L74 33" stroke="#e6e3f0" stroke-width="0.9" stroke-linecap="round"/>',
      '<rect x="37" y="22.4" width="33" height="10.6" rx="5.3" fill="#3a2a66" opacity="0.4" transform="translate(0.8 1.4)"/>',
      '<rect x="37" y="22.4" width="33" height="10.6" rx="5.3" fill="url(#' + u + 'sp)"/>');
    for (i = 0; i < 9; i++) {
      x = f(40.6 + i * 3.2);
      s.push('<path d="M' + x + ' 22.6 q1.4 5 0 10.2" fill="none" stroke="#5b5676" stroke-width="0.7" opacity="0.75"/>');
    }
    s.push('<path d="M40 24.6 H67" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity="0.95"/>');
    /* front shell (thick glossy dome) */
    s.push('<path d="M17 44 Q9 49 9 55.5 Q9 60.6 14.5 61.5 L88 61.5 Q92.5 59.6 91.5 54 Q90 47 83 44 Q50 40.5 17 44Z" fill="url(#' + u + 'sh)"/>',
      '<g clip-path="url(#' + u + 'cl)">',
      '<rect x="8" y="40" width="85" height="23" fill="url(#' + u + 'shx)"/>',
      /* pearly marbling */
      '<path d="M22 61 Q34 51 52 55 Q70 58 86 48" fill="none" stroke="#f6f0ff" stroke-width="2.6" opacity="0.28" filter="url(#' + u + 'bl)"/>',
      '<path d="M40 62 Q52 57 66 60" fill="none" stroke="#6a4fb0" stroke-width="2" opacity="0.25" filter="url(#' + u + 'bl)"/>',
      /* specular streaks */
      '<path d="M16 49.4 Q48 45 84 48.6" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/>',
      '<path d="M14.6 53.6 Q30 51.6 46 51.6" fill="none" stroke="#ffffff" stroke-width="0.8" stroke-linecap="round" opacity="0.6"/>',
      '<path d="M14 59.8 H88" stroke="#e6d9ff" stroke-width="1" opacity="0.5"/>',
      '</g>',
      '<path d="M14.5 61.5 Q9 60.6 9 55.5 Q9 49 17 44" fill="none" stroke="#f6f0ff" stroke-width="0.8" opacity="0.95"/>');
    /* front row of teeth */
    for (i = 0; i < FT.length; i++) {
      x = FT[i];
      s.push('<path d="M' + (x + 0.5) + ' 60 L' + (x + 7.5) + ' 60 Q' + (x + 7) + ' 75 ' + (x - 4.5) + ' 87.6 Q' + (x + 0.4) + ' 74 ' + (x + 0.5) + ' 60Z" fill="url(#' + u + 'tf)"/>',
        '<path d="M' + (x + 1.8) + ' 61 Q' + (x + 2) + ' 74 ' + (x - 2.6) + ' 84.4" fill="none" stroke="#ffffff" stroke-width="0.8" stroke-linecap="round" opacity="0.9"/>',
        '<path d="M' + (x + 7.5) + ' 60 Q' + (x + 7) + ' 75 ' + (x - 4.5) + ' 87.6" fill="none" stroke="#3f2b78" stroke-width="0.5" opacity="0.55"/>');
    }
    s.push('<path d="M14.5 61.5 L88 61.5" stroke="#5b4496" stroke-width="0.5" opacity="0.45"/>');
    /* front wing flaring up toward the viewer */
    s.push('<path d="M24 45 Q20.6 36 26 32 Q36 29.6 53 33 Q70 29.6 80 32 Q85.4 36 82 45 Q53 41.6 24 45Z" fill="url(#' + u + 'wf)"/>',
      '<path d="M22.8 40 Q21.6 35 26 32 Q36 29.6 53 33 Q70 29.6 80 32" fill="none" stroke="#ffffff" stroke-width="0.9" stroke-linecap="round" opacity="0.95"/>',
      '<path d="M28 35.6 Q38 33.6 52 36.4" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>',
      /* hinge crease */
      '<path d="M21 44.6 Q52 41 85 44.4" fill="none" stroke="#5b4496" stroke-width="1.2" opacity="0.5" filter="url(#' + u + 'bl)"/>');
    return s.join('');
  } };

  /* ================= 23. Hair oil ================= */
  G[23] = { w: 100, h: 100, draw: function (uid) {
    uid = uid || 'g23';
    var u = uid + '-', s = [], i;
    var body = 'M44 34 L56 34 L56 37.4 Q65.4 39 65.4 46.6 L65.4 83.6 Q65.4 88 61 88 L39 88 Q34.6 88 34.6 83.6 L34.6 46.6 Q34.6 39 44 37.4Z';
    var oil = 'M36.4 45.6 L63.6 45.6 L63.6 82.6 Q63.6 85.2 60.6 85.2 L39.4 85.2 Q36.4 85.2 36.4 82.6Z';
    s.push('<defs>',
      lin(u + 'gl', 0, 0, 1, 0, [[0, '#ffffff', 0.8], [0.08, '#fff6dc', 0.4], [0.5, '#fff3d0', 0.25], [0.92, '#f0dcae', 0.4], [1, '#ffffff', 0.6]]),
      lin(u + 'oil', 0, 0, 1, 0, [[0, '#c98522'], [0.1, '#f0b548'], [0.3, '#ffd879'], [0.48, '#ffe9a6'], [0.66, '#f6c256'], [0.88, '#cf8c26'], [1, '#e2a53c']]),
      rad(u + 'glow', 0.5, 0.42, 0.55, [[0, '#fffbe0', 0.85], [0.45, '#ffe698', 0.35], [1, '#ffd060', 0]]),
      lin(u + 'oilv', 0, 0, 0, 1, [[0, '#fff6c8', 0.35], [0.2, '#fff6c8', 0], [0.7, '#8a4a06', 0], [1, '#8a4a06', 0.38]]),
      lin(u + 'lab', 0, 0, 1, 0, [[0, '#d9cfc0'], [0.1, '#f6efe4'], [0.3, '#fffdf8'], [0.6, '#f7f0e6'], [0.9, '#d6c9b8'], [1, '#e6dccd']]),
      lin(u + 'met', 0, 0, 1, 0, [[0, '#8d89a0'], [0.12, '#d9d6e4'], [0.28, '#ffffff'], [0.45, '#cfcbdc'], [0.75, '#8f8aa4'], [0.92, '#a9a5ba'], [1, '#d4d1e0']]),
      lin(u + 'bulb', 0, 0, 1, 0, [[0, '#cfc8d8'], [0.14, '#f3eff6'], [0.32, '#ffffff'], [0.6, '#ece6f0'], [0.88, '#b9b0c6'], [1, '#d6cfdf']]),
      lin(u + 'bulbv', 0, 0, 0, 1, [[0, '#ffffff', 0.5], [0.3, '#ffffff', 0], [0.8, '#5a4a70', 0], [1, '#5a4a70', 0.3]]),
      '<clipPath id="' + u + 'cl"><path d="' + oil + '"/></clipPath>',
      blur(u + 'bl', 3),
      '</defs>');
    s.push(ground(uid, 51, 88.2, 23, 4.2, 0.55));
    /* warm glow cast on the surface */
    s.push('<ellipse cx="55" cy="88.6" rx="14" ry="2" fill="#ffc95a" opacity="0.28"/>');
    /* glass */
    s.push('<path d="' + body + '" fill="url(#' + u + 'gl)"/>');
    /* oil */
    s.push('<path d="' + oil + '" fill="url(#' + u + 'oil)"/>',
      '<g clip-path="url(#' + u + 'cl)">',
      '<rect x="34" y="44" width="32" height="44" fill="url(#' + u + 'oilv)"/>',
      '<ellipse cx="50" cy="62" rx="12" ry="20" fill="url(#' + u + 'glow)"/>',
      /* pipette */
      '<path d="M48.3 44 V74 Q48.3 78.6 50 80.4 Q51.7 78.6 51.7 74 V44Z" fill="#fff6d0" opacity="0.32"/>',
      '<path d="M48.3 44 V74 Q48.3 78.6 50 80.4" fill="none" stroke="#fffdf0" stroke-width="0.4" opacity="0.85"/>',
      '<path d="M51.7 44 V74 Q51.7 78.6 50 80.4" fill="none" stroke="#a8640e" stroke-width="0.4" opacity="0.5"/>',
      /* meniscus */
      '<ellipse cx="50" cy="45.7" rx="13.6" ry="1.2" fill="#fff0b8" opacity="0.95"/>',
      '<ellipse cx="50" cy="46.3" rx="13.6" ry="1" fill="#e0a030" opacity="0.6"/>',
      '<rect x="36.4" y="45" width="1.6" height="41" fill="#a8640e" opacity="0.35"/>',
      '<rect x="62" y="45" width="1.6" height="41" fill="#8a4a06" opacity="0.4"/>',
      '</g>');
    /* pipette in the neck / air gap */
    s.push('<path d="M48.3 34 V45 M51.7 34 V45" stroke="#ffffff" stroke-width="0.4" opacity="0.7"/>');
    /* thick glass base */
    s.push('<path d="M37.4 86.6 Q50 87.8 62.6 86.6" fill="none" stroke="#ffffff" stroke-width="0.6" stroke-linecap="round" opacity="0.85"/>',
      '<path d="M36.6 85.4 H63.4" stroke="#fff0b8" stroke-width="0.5" opacity="0.6"/>');
    /* label */
    s.push('<path d="M34.8 56 Q50 57.6 65.2 56 V78 Q50 79.6 34.8 78Z" fill="url(#' + u + 'lab)"/>',
      '<path d="M34.8 56 Q50 57.6 65.2 56" fill="none" stroke="#ffffff" stroke-width="0.4" opacity="0.9"/>',
      '<path d="M34.8 78 Q50 79.6 65.2 78" fill="none" stroke="#8a6a3a" stroke-width="0.4" opacity="0.4"/>',
      '<path d="M45 64.4 Q50 59 55 64.4 M46.6 65.4 Q50 61.6 53.4 65.4" fill="none" stroke="#c9a050" stroke-width="0.6" stroke-linecap="round"/>',
      '<path d="M42 68.6 H58" stroke="#c9a050" stroke-width="0.7" stroke-linecap="round"/>',
      '<path d="M44 71.6 H56 M46 73.8 H54" stroke="#b9ad9c" stroke-width="0.5" stroke-linecap="round"/>');
    /* glass outline + speculars */
    s.push('<path d="' + body + '" fill="none" stroke="#ffffff" stroke-width="0.55" opacity="0.75"/>',
      '<path d="M34.9 80 V46.6 Q35 40 43 37.8" fill="none" stroke="#ffffff" stroke-width="0.9" stroke-linecap="round" opacity="0.9"/>',
      '<rect x="38.2" y="43" width="2.2" height="40" rx="1.1" fill="#ffffff" opacity="0.7"/>',
      '<rect x="41.6" y="47" width="0.8" height="30" rx="0.4" fill="#ffffff" opacity="0.4"/>',
      '<rect x="60.4" y="46" width="1" height="36" rx="0.5" fill="#ffffff" opacity="0.3"/>',
      '<path d="M45 38.6 Q39.4 40 37.6 43.4" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity="0.7"/>');
    /* silver collar */
    s.push('<path d="M42.4 25.6 H57.6 V34.2 Q50 36 42.4 34.2Z" fill="url(#' + u + 'met)"/>');
    for (i = 0; i < 10; i++) {
      s.push('<path d="M' + f(43.6 + i * 1.42) + ' 26.6 V33.8" stroke="' + (i % 2 ? '#ffffff' : '#5f5a78') + '" stroke-width="0.35" opacity="' + (i % 2 ? 0.55 : 0.3) + '"/>');
    }
    s.push('<ellipse cx="50" cy="25.6" rx="7.6" ry="1.5" fill="#e9e6f2"/>',
      '<path d="M42.4 34.2 Q50 36 57.6 34.2" fill="none" stroke="#4a4560" stroke-width="0.5" opacity="0.5"/>');
    /* rubber bulb */
    s.push('<path d="M45 25.6 L45.4 14.6 Q45.6 6 50 6 Q54.4 6 54.6 14.6 L55 25.6 Q50 27 45 25.6Z" fill="url(#' + u + 'bulb)"/>',
      '<path d="M45 25.6 L45.4 14.6 Q45.6 6 50 6 Q54.4 6 54.6 14.6 L55 25.6 Q50 27 45 25.6Z" fill="url(#' + u + 'bulbv)"/>',
      '<path d="M47.2 10.6 Q47 12.6 47 21.6" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity="0.9"/>',
      '<path d="M45.2 22.4 Q50 23.8 54.8 22.4" fill="none" stroke="#9a90ac" stroke-width="0.4" opacity="0.7"/>');
    return s.join('');
  } };

  /* ================= 24. Fuzzy socks ================= */
  G[24] = { w: 100, h: 100, draw: function (uid) {
    uid = uid || 'g24';
    var u = uid + '-', s = [];
    var SP = [[30, 10.5], [42, 9], [54, 10.5], [55.5, 24], [55, 40], [58, 50], [68, 55], [80, 58], [90, 64], [92, 74], [86, 83],
      [72, 86], [52, 86], [36, 86], [25, 82], [21, 70], [25, 58], [28, 44], [28.5, 26]];
    var pts = crClosed(SP, 14), N = pts.length, smooth = poly(pts, true);

    function sock(k, seed, tf, cols) {
      var r = rng(seed), fz = [], hairs = '', tex1 = '', tex2 = '', i, a, b, p, nx, ny, l, o, e, x, y, ang, id = u + 's' + k;
      for (i = 0; i < N; i++) {
        a = pts[(i + N - 1) % N]; b = pts[(i + 1) % N]; p = pts[i];
        nx = b[1] - a[1]; ny = -(b[0] - a[0]); l = Math.sqrt(nx * nx + ny * ny) || 1; nx /= l; ny /= l;
        o = (i % 2 ? 0.4 + r() * 0.9 : -0.2 + r() * 0.4);
        fz.push([p[0] + nx * o, p[1] + ny * o]);
        e = 0.7 + r() * 1.1;
        x = p[0] + nx * 0.1; y = p[1] + ny * 0.1;
        hairs += 'M' + f(x) + ' ' + f(y) + 'l' + f(nx * e + (r() - 0.5) * 0.9) + ' ' + f(ny * e + (r() - 0.5) * 0.9);
      }
      for (i = 0; i < 260; i++) {
        x = 20 + r() * 74; y = 8 + r() * 80; ang = r() * 6.283; l = 0.9 + r() * 1.5;
        if (i % 2) tex1 += 'M' + f(x) + ' ' + f(y) + 'q' + f(Math.cos(ang) * l * 0.5 + 0.4) + ' ' + f(Math.sin(ang) * l * 0.5 - 0.4) + ' ' + f(Math.cos(ang) * l) + ' ' + f(Math.sin(ang) * l);
        else tex2 += 'M' + f(x) + ' ' + f(y) + 'q' + f(Math.cos(ang) * l * 0.5 - 0.4) + ' ' + f(Math.sin(ang) * l * 0.5 + 0.4) + ' ' + f(Math.cos(ang) * l) + ' ' + f(Math.sin(ang) * l);
      }
      return [
        '<g transform="' + tf + '">',
        '<defs>',
        lin(id + 'g', 22, 8, 86, 92, [[0, cols[0]], [0.45, cols[1]], [1, cols[2]]], true),
        lin(id + 'a', 22, 8, 86, 92, [[0, '#fffdf7'], [0.5, '#f8efe0'], [1, '#dcc9b4']], true),
        '<clipPath id="' + id + 'c"><path d="' + smooth + '"/></clipPath>',
        '</defs>',
        '<path d="' + poly(fz, true) + '" fill="url(#' + id + 'g)"/>',
        '<g clip-path="url(#' + id + 'c)">',
        /* cuff, heel, toe in cream */
        '<path d="M10 0 H70 V24.6 Q42 27.6 10 24.6Z" fill="url(#' + id + 'a)"/>',
        '<circle cx="22" cy="78" r="14.5" fill="url(#' + id + 'a)"/>',
        '<circle cx="97" cy="73.5" r="19" fill="url(#' + id + 'a)"/>',
        '<path d="M31.5 10 V25 M34.8 10 V25.2 M38.1 9.6 V25.5 M41.4 9.4 V25.6 M44.7 9.4 V25.6 M48 9.6 V25.5 M51.3 10 V25.2" stroke="' + cols[3] + '" stroke-width="0.9" stroke-linecap="round" opacity="0.4"/>',
        '<path d="M26 25.6 Q42 28.6 58 25.6" fill="none" stroke="' + cols[2] + '" stroke-width="1.1" opacity="0.5"/>',
        /* volume */
        '<path d="' + smooth + '" fill="none" stroke="' + cols[4] + '" stroke-width="9" opacity="0.5" filter="url(#' + u + 'bl)" transform="translate(-1.4 -1.6)"/>',
        '<path d="M36 14 Q37 36 36.4 52 Q40 66 62 66 Q78 66 84 69" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="0.5" filter="url(#' + u + 'bl)"/>',
        /* fluffy pile */
        '<path d="' + tex1 + '" fill="none" stroke="#ffffff" stroke-width="0.5" stroke-linecap="round" opacity="0.36"/>',
        '<path d="' + tex2 + '" fill="none" stroke="' + cols[4] + '" stroke-width="0.5" stroke-linecap="round" opacity="0.22"/>',
        '</g>',
        '<path d="' + hairs + '" fill="none" stroke="' + cols[5] + '" stroke-width="0.34" stroke-linecap="round" opacity="0.6"/>',
        '</g>'
      ].join('');
    }
    var cols = ['#fde3ea', '#f6bfce', '#e296ae', '#c9a68c', '#a8506e', '#fbd3dd'];
    s.push('<defs>', blur(u + 'bl', 2.4), blur(u + 'b3', 2.6),
      lin(u + 'rb', 0, 0, 0, 1, [[0, '#f6e6bd'], [0.3, '#fff6dc'], [0.6, '#dcbf85'], [1, '#b89455']]),
      lin(u + 'bw', 0, 0, 1, 1, [[0, '#fff6dc'], [0.5, '#e6cb92'], [1, '#b08a4c']]),
      '</defs>');
    s.push('<g transform="translate(50 50) scale(0.9) translate(-54 -49.5)">');
    /* drop shadow under the pair */
    s.push('<g filter="url(#' + u + 'b3)" opacity="0.6" transform="translate(2.6 4)">',
      '<path d="' + smooth + '" fill="#1a1030" transform="translate(-8 -4) rotate(-7 40 48)"/>',
      '<path d="' + smooth + '" fill="#1a1030" transform="translate(6 4)"/></g>');
    s.push(sock(0, 11, 'translate(-8 -4) rotate(-7 40 48)', cols));
    /* shadow of the front sock on the back one */
    s.push('<path d="' + smooth + '" fill="#6b2a48" opacity="0.3" filter="url(#' + u + 'bl)" transform="translate(4.4 3.4)" clip-path="none"/>');
    s.push(sock(1, 29, 'translate(6 4)', cols));
    /* satin ribbon + bow around both legs */
    s.push('<g>',
      '<path d="M17.4 41.6 Q22 45 34 46 Q50 47.2 63.6 45.6 L63.4 49.8 Q50 51.6 34 50.4 Q21 49.2 16.8 45.8Z" fill="#6b2a48" opacity="0.3" filter="url(#' + u + 'bl)"/>',
      '<path d="M17.6 39.6 Q22 43 34 44 Q50 45.2 63.4 43.6 L63.2 47.6 Q50 49.4 34 48.2 Q21 47 17 43.6Z" fill="url(#' + u + 'rb)"/>',
      '<path d="M18 40.4 Q22.6 43.6 34 44.7 Q50 45.9 63.2 44.3" fill="none" stroke="#fffdf0" stroke-width="0.5" opacity="0.9"/>',
      /* bow */
      '<path d="M43 46.4 Q33 37.6 30.4 41.6 Q28.6 46.6 31.6 51.4 Q36 52.6 43 46.4Z" fill="url(#' + u + 'bw)"/>',
      '<path d="M45 46.4 Q55 37.6 57.6 41.6 Q59.4 46.6 56.4 51.4 Q52 52.6 45 46.4Z" fill="url(#' + u + 'bw)"/>',
      '<path d="M42.4 46.6 Q36 44 32.4 46.4 M45.6 46.6 Q52 44 55.6 46.4" fill="none" stroke="#8f6c34" stroke-width="0.5" opacity="0.55"/>',
      '<path d="M41.6 45 Q35 39.8 31.6 41.8 M46.4 45 Q53 39.8 56.4 41.8" fill="none" stroke="#fffdf0" stroke-width="0.6" stroke-linecap="round" opacity="0.9"/>',
      '<path d="M42.6 48 Q39 54 36.4 59.6 L39.6 58.4 L41.4 61 Q43.4 54 44.6 48.6Z" fill="url(#' + u + 'rb)"/>',
      '<path d="M45.4 48 Q49 53 53 57.6 L50.2 57.6 L49.6 60.6 Q46 54 43.6 48.6Z" fill="url(#' + u + 'bw)"/>',
      '<rect x="41.4" y="43.6" width="5.2" height="5.6" rx="1.8" fill="url(#' + u + 'rb)"/>',
      '<path d="M42.4 44.4 Q44 43.8 45.6 44.4" fill="none" stroke="#fffdf0" stroke-width="0.5" stroke-linecap="round" opacity="0.9"/>',
      '<rect x="41.4" y="43.6" width="5.2" height="5.6" rx="1.8" fill="none" stroke="#8f6c34" stroke-width="0.35" opacity="0.6"/>',
      '</g>');
    s.push('</g>');
    return s.join('');
  } };

  /* ================= 25. Satin scrunchie ================= */
  G[25] = { w: 100, h: 100, draw: function (uid) {
    uid = uid || 'g25';
    var u = uid + '-', s = [], r = rng(71), N = 13, cx = 50, cy = 51, i, k, a, t, ro, ri, outer = [], inner = [];
    var RXO = 41, RYO = 32, RXI = 12.5, RYI = 7.6, TAU = Math.PI * 2;
    function pt(a, t, m) { /* t: 0 inner .. 1 outer */
      m = m || 1;
      return [cx + (RXI + (RXO - RXI) * t) * m * Math.cos(a), cy - 1.6 * (1 - t) + (RYI + (RYO - RYI) * t) * m * Math.sin(a)];
    }
    function ps(p) { return f(p[0]) + ' ' + f(p[1]); }
    /* irregular gathers */
    var wd = [], sum = 0, ang = [0.3], amp = [], tw = [];
    for (k = 0; k < N; k++) { wd.push(0.6 + r() * 0.9); sum += wd[k]; amp.push(0.045 + r() * 0.05); tw.push(0.1 + r() * 0.16); }
    for (k = 0; k < N; k++) ang.push(ang[k] + wd[k] / sum * TAU);
    for (k = 0; k < N; k++) {
      for (i = 0; i < 22; i++) {
        t = i / 22; a = ang[k] + (ang[k + 1] - ang[k]) * t;
        ro = 0.91 + amp[k] * 2 * Math.pow(Math.sin(Math.PI * t), 0.6);
        ri = 1.2 - 0.26 * Math.pow(Math.sin(Math.PI * t), 0.6);
        outer.push(pt(a, 1, ro)); inner.push(pt(a - 0.12, 0, ri));
      }
    }
    var ring = poly(outer, true) + poly(inner.slice().reverse(), true);
    var creases = '', lights = '', sheen = [], shade = [], minor = '', minorL = '', ca, na, mid, lit, p0, p1, pc, pd;
    for (k = 0; k < N; k++) {
      ca = ang[k]; na = ang[k + 1];
      /* main fold: twists from the inner edge to the outer cusp */
      p0 = pt(ca - 0.12 - tw[k] * 0.5, 0, 0.96); p1 = pt(ca, 1, 0.915);
      pc = pt(ca - tw[k], 0.38); pd = pt(ca + 0.04, 0.75);
      creases += 'M' + ps(p0) + 'C' + ps(pc) + ' ' + ps(pd) + ' ' + ps(p1);
      p0 = pt(ca - 0.06 - tw[k] * 0.5, 0.08); p1 = pt(ca + 0.05, 0.95);
      pc = pt(ca - tw[k] + 0.07, 0.4); pd = pt(ca + 0.1, 0.75);
      lights += 'M' + ps(p0) + 'C' + ps(pc) + ' ' + ps(pd) + ' ' + ps(p1);
      /* satin sheen + soft shade on each puff */
      mid = ca + (na - ca) * 0.42;
      lit = Math.max(0, Math.cos(mid - (-2.25)));
      p0 = pt(mid - 0.14, 0.22); p1 = pt(mid + 0.02, 0.9); pc = pt(mid - 0.1, 0.55);
      sheen.push('<path d="M' + ps(p0) + 'Q' + ps(pc) + ' ' + ps(p1) + '" stroke="#fffdf8" stroke-width="' + f((1.6 + 2.6 * lit) * (0.6 + wd[k] * 0.5)) + '" opacity="' + f(0.35 + 0.6 * lit) + '"/>');
      mid = ca + (na - ca) * 0.86;
      p0 = pt(mid - 0.14, 0.15); p1 = pt(mid, 0.93); pc = pt(mid - 0.1, 0.5);
      shade.push('<path d="M' + ps(p0) + 'Q' + ps(pc) + ' ' + ps(p1) + '" stroke="#9a7650" stroke-width="' + f(2.4 * (0.6 + wd[k] * 0.5)) + '" opacity="' + f(0.5 - 0.25 * lit) + '"/>');
      /* secondary pleats on the wider puffs */
      if (wd[k] > 0.95) {
        a = ca + (na - ca) * (0.5 + r() * 0.15);
        minor += 'M' + ps(pt(a, 1, 0.985)) + 'Q' + ps(pt(a - 0.03, 0.8)) + ' ' + ps(pt(a - 0.1, 0.55 + r() * 0.15));
        minorL += 'M' + ps(pt(a + 0.04, 0.97)) + 'Q' + ps(pt(a + 0.01, 0.8)) + ' ' + ps(pt(a - 0.05, 0.6));
        a = ca + (na - ca) * (0.3 + r() * 0.1);
        minor += 'M' + ps(pt(a - 0.14, 0, 1.02)) + 'Q' + ps(pt(a - 0.1, 0.2)) + ' ' + ps(pt(a - 0.02, 0.36 + r() * 0.14));
      }
    }
    s.push('<defs>',
      rad(u + 'b', 0.5, 0.49, 0.5, [[0.2, '#a98660'], [0.34, '#d6b890'], [0.52, '#f1dfc4'], [0.72, '#f6e8d2'], [0.88, '#e6cfae'], [1, '#c9a980']]),
      lin(u + 'l', 0, 0, 1, 1, [[0, '#ffffff', 0.38], [0.4, '#ffffff', 0], [0.6, '#5a3c1a', 0], [1, '#5a3c1a', 0.4]]),
      lin(u + 'rim', 0, 0, 1, 1, [[0, '#ffffff', 0.95], [0.5, '#ffffff', 0.2], [1, '#ffffff', 0]]),
      '<clipPath id="' + u + 'cl"><path d="' + ring + '" clip-rule="evenodd"/></clipPath>',
      blur(u + 'b1', 0.5), blur(u + 'b2', 1.25),
      '</defs>');
    s.push(ground(uid, 51, 80, 44, 9, 0.55));
    s.push('<ellipse cx="51.5" cy="52.5" rx="13" ry="7.5" fill="#1a1030" opacity="0.4"/>');
    s.push('<path d="' + ring + '" fill-rule="evenodd" fill="url(#' + u + 'b)"/>');
    s.push('<g clip-path="url(#' + u + 'cl)" fill="none" stroke-linecap="round">',
      '<g filter="url(#' + u + 'b2)">' + shade.join('') + sheen.join('') + '</g>',
      '<g filter="url(#' + u + 'b1)">',
      '<path d="' + creases + '" stroke="#8a6842" stroke-width="1.2" opacity="0.7"/>',
      '<path d="' + minor + '" stroke="#9a7650" stroke-width="0.8" opacity="0.5"/>',
      '<path d="' + lights + '" stroke="#fffdf6" stroke-width="0.9" opacity="0.9"/>',
      '<path d="' + minorL + '" stroke="#fffdf6" stroke-width="0.7" opacity="0.7"/>',
      '</g>',
      '<rect x="0" y="0" width="100" height="100" fill="url(#' + u + 'l)" stroke="none"/>',
      /* shading into the centre hole */
      '<path d="' + poly(inner, true) + '" stroke="#5a3c1a" stroke-width="5" opacity="0.38" filter="url(#' + u + 'b2)"/>',
      '</g>');
    s.push('<path d="' + poly(outer, true) + '" fill="none" stroke="url(#' + u + 'rim)" stroke-width="0.6"/>',
      '<path d="' + poly(inner, true) + '" fill="none" stroke="#fff3dc" stroke-width="0.35" opacity="0.5"/>');
    return s.join('');
  } };
})();
