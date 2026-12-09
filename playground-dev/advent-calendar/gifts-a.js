/* Gift illustrations, set A (days 1-8). Plain ES5, vector only, generic unbranded items. */
(function () {
  var G = (window.GIFT_ITEMS = window.GIFT_ITEMS || {});
  var PI = Math.PI;

  function f(n) { return Math.round(n * 100) / 100; }
  function stops(a) {
    var s = '', i;
    for (i = 0; i < a.length; i++) {
      s += '<stop offset="' + a[i][0] + '" stop-color="' + a[i][1] + '"' +
        (a[i].length > 2 ? ' stop-opacity="' + a[i][2] + '"' : '') + '/>';
    }
    return s;
  }
  function LG(id, x1, y1, x2, y2, st) {
    return '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + x1 + '" y1="' + y1 +
      '" x2="' + x2 + '" y2="' + y2 + '">' + stops(st) + '</linearGradient>';
  }
  function RG(id, cx, cy, r, st, fx, fy, tr) {
    return '<radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="' + cx + '" cy="' + cy + '" r="' + r + '"' +
      (fx != null ? ' fx="' + fx + '" fy="' + fy + '"' : '') +
      (tr ? ' gradientTransform="' + tr + '"' : '') + '>' + stops(st) + '</radialGradient>';
  }
  function BLUR(id, sd) {
    return '<filter id="' + id + '" x="-60%" y="-250%" width="220%" height="600%"><feGaussianBlur stdDeviation="' + sd + '"/></filter>';
  }
  function BLUR2(id, sd) {
    return '<filter id="' + id + '" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="' + sd + '"/></filter>';
  }
  function shadow(u, cx, cy, rx, ry, op) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#1a1030" opacity="' + (op || 0.45) +
      '" filter="url(#' + u + '-sh)"/>';
  }
  function rng(seed) {
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }
  function mix(c1, c2, t) {
    return 'rgb(' + Math.round(c1[0] + (c2[0] - c1[0]) * t) + ',' + Math.round(c1[1] + (c2[1] - c1[1]) * t) + ',' +
      Math.round(c1[2] + (c2[2] - c1[2]) * t) + ')';
  }
  function ramp(cols, t) {
    t = Math.max(0, Math.min(0.9999, t));
    var n = cols.length - 1, i = Math.floor(t * n);
    return mix(cols[i], cols[i + 1], t * n - i);
  }
  function smoothClosed(p) {
    var n = p.length, i, a, b, d;
    d = 'M' + f((p[n - 1][0] + p[0][0]) / 2) + ',' + f((p[n - 1][1] + p[0][1]) / 2);
    for (i = 0; i < n; i++) {
      a = p[i]; b = p[(i + 1) % n];
      d += 'Q' + f(a[0]) + ',' + f(a[1]) + ' ' + f((a[0] + b[0]) / 2) + ',' + f((a[1] + b[1]) / 2);
    }
    return d + 'Z';
  }
  function ell(cx, cy, rx, ry, rot, attrs) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"' +
      (rot ? ' transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')"' : '') + ' ' + attrs + '/>';
  }

  /* ───────── 1 · gold-foil hazelnut chocolate ball in a paper cup ───────── */
  G[1] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g1', r = rng(11), s = '', i, j, a, d;
    var cx = 50, cy = 42, R = 30;
    var GOLD = [[74, 46, 8], [128, 86, 20], [186, 134, 38], [226, 180, 74], [246, 216, 122], [255, 240, 176], [255, 253, 236]];
    var BROWN = [[52, 28, 16], [96, 58, 34], [140, 92, 56], [190, 138, 92]];

    // bumpy outline
    var pts = [];
    for (i = 0; i < 44; i++) {
      a = 2 * PI * i / 44;
      var rr = R + 0.3 * Math.sin(6 * a + 1) + 0.3 * Math.sin(9 * a + 2.3) + 0.25 * Math.sin(14 * a + 0.7);
      pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
    }
    var outline = smoothClosed(pts);

    s += '<defs>' + BLUR(u + '-sh', 2.2) +
      '<clipPath id="' + u + '-clip"><path d="' + outline + '"/></clipPath>' +
      RG(u + '-shade', 50, 42, 34, [[0, '#3a2200', 0], [0.62, '#3a2200', 0.05], [0.86, '#3a1c00', 0.42], [1, '#2a1200', 0.7]], 38, 30) +
      RG(u + '-hl', 36, 26, 17, [[0, '#fffbe6', 0.75], [0.5, '#fff1b0', 0.22], [1, '#fff1b0', 0]]) +
      RG(u + '-nutL', 0, 0, 1, [[0, '#fff6cc', 0.5], [0.6, '#fff0b0', 0.1], [1, '#fff0b0', 0]]) +
      RG(u + '-nutD', 0, 0, 1, [[0, '#3a2000', 0], [0.6, '#3a2000', 0.12], [1, '#3a2000', 0]]) +
      LG(u + '-stk', 40, 14, 58, 26, [[0, '#ffffff'], [0.6, '#f6efe2'], [1, '#d9cdb8']]) +
      LG(u + '-cupin', 0, 52, 0, 86, [[0, '#2c160c'], [1, '#55301c']]) +
      LG(u + '-cupao', 0, 60, 0, 90, [[0, '#1a0a04', 0], [0.7, '#1a0a04', 0.08], [1, '#1a0a04', 0.45]]) +
      '</defs>';

    s += shadow(u, 52, 88, 27, 4);

    // cup: inner / back wall
    var CT = 61, CRX = 38, CRY = 8.5, BY = 84, BRX = 21, BRY = 3.6;
    d = 'M' + (50 - CRX) + ',' + CT;
    for (i = 0; i <= 18; i++) {
      a = PI * i / 18;
      d += 'L' + f(50 - CRX * Math.cos(a)) + ',' + f(CT - CRY * Math.sin(a) + (i % 2 ? -1.3 : 0.6));
    }
    d += 'L' + (50 + BRX) + ',' + BY + 'L' + (50 - BRX) + ',' + BY + 'Z';
    s += '<path d="' + d + '" fill="url(#' + u + '-cupin)"/>';
    // back pleat lines
    d = '';
    for (i = 1; i < 18; i++) {
      a = PI * i / 18;
      d += 'M' + f(50 - CRX * Math.cos(a)) + ',' + f(CT - CRY * Math.sin(a) + (i % 2 ? -1.3 : 0.6)) +
        'L' + f(50 - BRX * Math.cos(a)) + ',' + f(BY - 6);
    }
    s += '<path d="' + d + '" stroke="#9a6a44" stroke-width=".45" opacity=".55" fill="none"/>';

    // foil facets
    var step = 4.9, n = 15, x0 = cx - R - 3, y0 = cy - R - 3, grid = [], tri = '';
    for (i = 0; i <= n; i++) {
      grid.push([]);
      for (j = 0; j <= n; j++) grid[i].push([x0 + i * step + (r() - 0.5) * 3.4, y0 + j * step + (r() - 0.5) * 3.4]);
    }
    function facet(p, q, t) {
      var mx = (p[0] + q[0] + t[0]) / 3, my = (p[1] + q[1] + t[1]) / 3;
      var dx = (mx - cx) / R, dy = (my - cy) / R, d2 = dx * dx + dy * dy;
      if (d2 > 1.35) return '';
      var nz = Math.sqrt(Math.max(0.02, 1 - Math.min(1, d2)));
      var px = dx + (r() - 0.5) * 0.62, py = dy + (r() - 0.5) * 0.62;
      var len = Math.sqrt(px * px + py * py + nz * nz);
      var lit = (px * -0.52 + py * -0.62 + nz * 0.59) / len;
      var tt = 0.2 + lit * 0.62 + (r() - 0.5) * 0.1;
      if (r() > 0.94 && lit > 0.4) tt = 0.97;
      var c = ramp(GOLD, tt);
      return '<path d="M' + f(p[0]) + ',' + f(p[1]) + 'L' + f(q[0]) + ',' + f(q[1]) + 'L' + f(t[0]) + ',' + f(t[1]) +
        'Z" fill="' + c + '" stroke="' + c + '" stroke-width=".35"/>';
    }
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      if ((i + j) % 2) {
        tri += facet(grid[i][j], grid[i + 1][j], grid[i][j + 1]) + facet(grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]);
      } else {
        tri += facet(grid[i][j], grid[i + 1][j], grid[i + 1][j + 1]) + facet(grid[i][j], grid[i + 1][j + 1], grid[i][j + 1]);
      }
    }
    s += '<g clip-path="url(#' + u + '-clip)"><rect x="14" y="6" width="72" height="72" fill="#b98626"/>' + tri;
    // nut bumps
    var nuts = [[36, 36, 8], [58, 30, 7], [64, 48, 8], [44, 54, 8], [28, 50, 6], [52, 42, 6], [68, 34, 5], [40, 22, 6], [56, 60, 7]];
    for (i = 0; i < nuts.length; i++) {
      s += '<circle r="1" fill="url(#' + u + '-nutD)" transform="translate(' + (nuts[i][0] + 1.6) + ' ' + (nuts[i][1] + 2) + ') scale(' + (nuts[i][2] * 1.25) + ')"/>' +
        '<circle r="1" fill="url(#' + u + '-nutL)" transform="translate(' + (nuts[i][0] - 1) + ' ' + (nuts[i][1] - 1.2) + ') scale(' + nuts[i][2] + ')"/>';
    }
    s += '<circle cx="50" cy="42" r="34" fill="url(#' + u + '-shade)"/>' +
      '<circle cx="36" cy="26" r="17" fill="url(#' + u + '-hl)"/>' +
      // reflected warm light from the cup, lower right
      '<path d="M72,58 Q64,70 50,73" stroke="#ffd98a" stroke-width="1.6" fill="none" opacity=".28" stroke-linecap="round"/>' +
      '</g>';
    // crisp sparkles
    var sp = [[31, 30, 1.5], [43, 19, 1.1], [26, 43, 1], [57, 24, 0.9], [38, 40, 0.8], [66, 40, 0.7], [47, 33, 0.7]];
    for (i = 0; i < sp.length; i++) {
      var q = sp[i], k = q[2];
      s += '<path d="M' + q[0] + ',' + f(q[1] - 1.8 * k) + 'L' + f(q[0] + 0.45 * k) + ',' + f(q[1] - 0.45 * k) + 'L' + f(q[0] + 1.8 * k) + ',' + q[1] +
        'L' + f(q[0] + 0.45 * k) + ',' + f(q[1] + 0.45 * k) + 'L' + q[0] + ',' + f(q[1] + 1.8 * k) + 'L' + f(q[0] - 0.45 * k) + ',' + f(q[1] + 0.45 * k) +
        'L' + f(q[0] - 1.8 * k) + ',' + q[1] + 'L' + f(q[0] - 0.45 * k) + ',' + f(q[1] - 0.45 * k) + 'Z" fill="#fffef2" opacity=".92"/>';
    }
    s += '<path d="' + outline + '" fill="none" stroke="#ffe9a0" stroke-width=".5" opacity=".55"/>';

    // sticker on top
    s += '<g transform="rotate(-9 49 19)">' +
      '<ellipse cx="49.6" cy="19.9" rx="11" ry="5.6" fill="#5a3a08" opacity=".45"/>' +
      '<ellipse cx="49" cy="19" rx="11" ry="5.6" fill="url(#' + u + '-stk)" stroke="#b98a2c" stroke-width=".5"/>' +
      '<ellipse cx="49" cy="19" rx="8.8" ry="4.1" fill="none" stroke="#c9a24a" stroke-width=".4" opacity=".8"/>' +
      '<path d="M41,17.4 Q46,14.6 53,15" stroke="#fff" stroke-width=".9" fill="none" opacity=".9" stroke-linecap="round"/>' +
      '</g>';

    // cup: front pleats
    var N = 18, T = [], B = [], lit;
    for (i = 0; i <= N; i++) {
      a = PI * i / N;
      T.push([50 - CRX * Math.cos(a), CT + CRY * Math.sin(a) + (i % 2 ? -1.5 : 1.1)]);
      B.push([50 - BRX * Math.cos(a), BY + BRY * Math.sin(a)]);
    }
    for (i = 0; i < N; i++) {
      lit = 0.74 - 0.5 * (i / N) + (i % 2 ? -0.2 : 0.16);
      var col = ramp(BROWN, lit);
      s += '<path d="M' + f(T[i][0]) + ',' + f(T[i][1]) + 'L' + f(T[i + 1][0]) + ',' + f(T[i + 1][1]) + 'L' + f(B[i + 1][0]) + ',' + f(B[i + 1][1]) +
        'L' + f(B[i][0]) + ',' + f(B[i][1]) + 'Z" fill="' + col + '" stroke="' + col + '" stroke-width=".3"/>';
    }
    d = ''; var d2 = '';
    for (i = 0; i <= N; i++) d += (i ? 'L' : 'M') + f(T[i][0]) + ',' + f(T[i][1]);
    d2 = d;
    for (i = N; i >= 0; i--) d2 += 'L' + f(B[i][0]) + ',' + f(B[i][1]);
    s += '<path d="' + d2 + 'Z" fill="url(#' + u + '-cupao)"/>' +
      '<path d="' + d + '" fill="none" stroke="#e2b98c" stroke-width=".6" stroke-linejoin="round" opacity=".85"/>';
    return s;
  } };

  /* ───────── 2 · leave-in conditioner, blush pump bottle ───────── */
  G[2] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g2', s = '';
    var body = 'M41,35 L59,35 C65.5,35 69,38.5 69,45 L69,83 C69,87.2 60,89.3 50,89.3 C40,89.3 31,87.2 31,83 L31,45 C31,38.5 34.5,35 41,35 Z';
    s += '<defs>' + BLUR(u + '-sh', 2) + BLUR2(u + '-b1', 0.7) +
      LG(u + '-body', 31, 0, 69, 0, [[0, '#d99a9e'], [0.1, '#efbdbb'], [0.26, '#fde6e1'], [0.42, '#f8d2cd'], [0.72, '#e3a8a8'], [0.9, '#cf9197'], [1, '#e6b5b5']]) +
      LG(u + '-bodyv', 0, 35, 0, 90, [[0, '#fff', 0.35], [0.12, '#fff', 0], [0.8, '#7a3a4a', 0], [1, '#7a3a4a', 0.28]]) +
      LG(u + '-label', 31, 0, 69, 0, [[0, '#d5c2be'], [0.1, '#efe3de'], [0.27, '#fffbf8'], [0.5, '#f7eeea'], [0.78, '#decdc9'], [0.92, '#cdb9b6'], [1, '#e2d3cf']]) +
      LG(u + '-white', 40, 0, 60, 0, [[0, '#c4c2cf'], [0.14, '#f1f0f5'], [0.32, '#ffffff'], [0.6, '#eceaf1'], [0.86, '#b9b6c6'], [1, '#d8d6e0']]) +
      LG(u + '-stem', 46.5, 0, 53.5, 0, [[0, '#bdbbc9'], [0.3, '#ffffff'], [0.7, '#dddbe5'], [1, '#aeabbd']]) +
      LG(u + '-head', 0, 8, 0, 20, [[0, '#ffffff'], [0.45, '#f1f0f5'], [1, '#b8b5c6']]) +
      LG(u + '-spec', 0, 42, 0, 84, [[0, '#fff', 0], [0.12, '#fff', 0.95], [0.75, '#fff', 0.7], [1, '#fff', 0]]) +
      '<clipPath id="' + u + '-clip"><path d="' + body + '"/></clipPath>' +
      '</defs>';
    s += shadow(u, 52, 88.5, 22, 3.6);
    // pump head with nozzle (points left)
    s += '<path d="M27,14.6 C27,13.4 28,12.8 29.5,12.6 L42,10.6 C45,9 55,9 58.5,10.6 C60.6,11.4 61.5,12.6 61.5,14.4 L61.5,19 C61.5,20.2 60.6,20.8 59.4,20.8 L43,20.8 C41.6,20.8 41,20 41,19 L41,17.8 L29.4,17.6 C27.8,17.5 27,16.6 27,15.6 Z" fill="url(#' + u + '-head)"/>' +
      '<path d="M42.5,11.4 C46,9.9 55,9.9 58,11.3" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round"/>' +
      '<path d="M29,13.6 L41,11.9" stroke="#fff" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M41,17.8 L41,19 C41,20 41.6,20.8 43,20.8 L59.4,20.8 C60.6,20.8 61.5,20.2 61.5,19 L61.5,16" fill="none" stroke="#9c98ae" stroke-width=".5" opacity=".7"/>' +
      '<ellipse cx="27.6" cy="15.1" rx=".8" ry="1.3" fill="#8f8ba3"/>' +
      '<rect x="58.6" y="11.5" width="2.2" height="8.6" rx="1" fill="#8f8ba3" opacity=".28"/>';
    // stem
    s += '<rect x="46.6" y="20.8" width="6.8" height="7.6" fill="url(#' + u + '-stem)"/>' +
      '<rect x="46.6" y="20.8" width="6.8" height="1.6" fill="#77738c" opacity=".35"/>';
    // collar (two-tier)
    s += '<path d="M43.5,27 L56.5,27 Q57.5,27 57.5,28 L57.5,30 L42.5,30 L42.5,28 Q42.5,27 43.5,27 Z" fill="url(#' + u + '-white)"/>' +
      '<path d="M40,30.6 Q40,29.6 41,29.6 L59,29.6 Q60,29.6 60,30.6 L60,36.4 Q50,38 40,36.4 Z" fill="url(#' + u + '-white)"/>' +
      '<path d="M40,31 L60,31" stroke="#fff" stroke-width=".6" opacity=".9"/>' +
      '<path d="M43.2,31.4V36.6M46,31.4V37M48.8,31.4V37.2M51.6,31.4V37.2M54.4,31.4V37M57.2,31.4V36.6" stroke="#8f8ba3" stroke-width=".35" opacity=".45"/>';
    // body
    s += '<path d="' + body + '" fill="url(#' + u + '-body)"/>' +
      '<g clip-path="url(#' + u + '-clip)">' +
      '<path d="M30,52 Q50,55.4 70,52 L70,76 Q50,79.4 30,76 Z" fill="url(#' + u + '-label)"/>' +
      '<path d="M30,52 Q50,55.4 70,52" fill="none" stroke="#b78d8f" stroke-width=".3" opacity=".6"/>' +
      '<path d="M30,76 Q50,79.4 70,76" fill="none" stroke="#fff" stroke-width=".4" opacity=".7"/>' +
      // abstract marks
      '<path d="M39.5,60.3 Q47,61.5 57,60.9" stroke="#c98f93" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
      '<path d="M39.5,64.2 Q44,64.9 51,64.7" stroke="#c98f93" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".85"/>' +
      '<path d="M39.5,71.6 Q42,72 46,71.9 M48,72 Q50,72.1 53,71.9" stroke="#a9979a" stroke-width=".5" fill="none" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M39.6,56.6 a1.5,1.5 0 1 0 .01,0" fill="none" stroke="#c98f93" stroke-width=".5"/>' +
      '<rect x="30" y="34" width="40" height="57" fill="url(#' + u + '-bodyv)"/>' +
      // speculars
      '<rect x="36.4" y="42" width="2.6" height="42" rx="1.3" fill="url(#' + u + '-spec)" opacity=".85"/>' +
      '<rect x="40.3" y="46" width=".8" height="34" rx=".4" fill="url(#' + u + '-spec)" opacity=".6"/>' +
      '<rect x="64.6" y="44" width="1.6" height="40" rx=".8" fill="url(#' + u + '-spec)" opacity=".3"/>' +
      '<path d="M35,40.5 C36.5,37.8 39,36.8 43,36.6" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".8" filter="url(#' + u + '-b1)"/>' +
      '</g>' +
      '<path d="' + body + '" fill="none" stroke="#ffe9e6" stroke-width=".4" opacity=".6"/>';
    return s;
  } };

  /* ───────── 3 · glow-in-the-dark little figure ───────── */
  G[3] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g3', s = '';
    var C = [[0, '#fbfff0'], [0.45, '#e2fbc8'], [0.8, '#b9eda4'], [1, '#8fd38a']];
    s += '<defs>' + BLUR(u + '-sh', 2.2) + BLUR2(u + '-gl', 5) + BLUR2(u + '-b1', 1.2) +
      RG(u + '-halo', 50, 50, 50, [[0, '#b9ff9a', 0.55], [0.55, '#9dfc8a', 0.22], [1, '#9dfc8a', 0]]) +
      RG(u + '-head', 50, 36, 34, C, 38, 24) +
      RG(u + '-body', 50, 68, 26, C, 42, 58) +
      RG(u + '-footL', 36, 81, 13, C, 32, 77) +
      RG(u + '-footR', 64, 81, 13, C, 60, 77) +
      RG(u + '-armL', 39, 58, 11, C, 36, 53) +
      RG(u + '-armR', 61, 58, 11, C, 58, 53) +
      RG(u + '-nub', 50, 10, 8, C, 48, 7) +
      RG(u + '-blush', 0, 0, 1, [[0, '#ff9db0', 0.6], [1, '#ff9db0', 0]]) +
      RG(u + '-ao', 0, 0, 1, [[0, '#3f8a52', 0.5], [1, '#3f8a52', 0]]) +
      '</defs>';
    s += '<circle cx="50" cy="50" r="50" fill="url(#' + u + '-halo)"/>';
    s += shadow(u, 51, 88, 25, 3.6, 0.4);
    // green light spilled on the ground
    s += '<ellipse cx="50" cy="88.5" rx="30" ry="4" fill="#a8ff90" opacity=".22" filter="url(#' + u + '-sh)"/>';
    // soft aura hugging the silhouette
    s += '<g filter="url(#' + u + '-gl)" opacity=".5" fill="#b4ff98"><ellipse cx="50" cy="36" rx="26" ry="24"/><ellipse cx="50" cy="70" rx="21" ry="18"/></g>';
    // body
    s += '<ellipse cx="50" cy="69" rx="17.5" ry="17" fill="url(#' + u + '-body)"/>';
    // feet poking forward
    s += '<ellipse cx="36.5" cy="82" rx="9" ry="6.6" fill="url(#' + u + '-footL)"/>' +
      '<ellipse cx="63.5" cy="82" rx="9" ry="6.6" fill="url(#' + u + '-footR)"/>' +
      '<circle r="1" transform="translate(50 77) scale(9 5)" fill="url(#' + u + '-ao)" opacity=".5"/>' +
      '<path d="M30.5,80.4 Q33,76.8 38,76.6" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" opacity=".55" filter="url(#' + u + '-b1)"/>' +
      '<path d="M57.5,80.4 Q60,76.8 65,76.6" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" opacity=".5" filter="url(#' + u + '-b1)"/>';
    // head (slightly tilted, shy)
    s += '<g transform="rotate(-5 50 52)">' +
      '<circle r="1" transform="translate(50 57) scale(17 6)" fill="url(#' + u + '-ao)" opacity=".8"/>' +
      '<path d="M50,3.6 C53.4,6.6 55.2,10 54.4,13.4 C53.8,15.8 46.2,15.8 45.6,13.4 C44.8,10 46.6,6.6 50,3.6 Z" fill="url(#' + u + '-nub)"/>' +
      '<ellipse cx="50" cy="36" rx="25.5" ry="23" fill="url(#' + u + '-head)"/>' +
      '<ellipse cx="38" cy="23" rx="10" ry="6" fill="#fff" opacity=".5" transform="rotate(-28 38 23)" filter="url(#' + u + '-b1)"/>' +
      // face
      '<circle r="1" transform="translate(33.5 43.5) scale(5.4 3.6)" fill="url(#' + u + '-blush)"/>' +
      '<circle r="1" transform="translate(66.5 43.5) scale(5.4 3.6)" fill="url(#' + u + '-blush)"/>' +
      '<ellipse cx="40.5" cy="39" rx="2.2" ry="2.6" fill="#35523c"/>' +
      '<ellipse cx="59.5" cy="39" rx="2.2" ry="2.6" fill="#35523c"/>' +
      '<circle cx="39.8" cy="38" r=".75" fill="#f4ffe8"/><circle cx="58.8" cy="38" r=".75" fill="#f4ffe8"/>' +
      '</g>';
    // rim glow
    s += '<ellipse cx="50" cy="36" rx="25.5" ry="23" transform="rotate(-5 50 52)" fill="none" stroke="#f3ffe2" stroke-width=".5" opacity=".7"/>';
    // little hands tucked up under the chin
    s += '<circle r="1" transform="translate(50 58.5) scale(15 4.5)" fill="url(#' + u + '-ao)" opacity=".55"/>' +
      ell(40.2, 58.6, 5.4, 7.4, 28, 'fill="url(#' + u + '-armL)"') +
      ell(59.8, 58.6, 5.4, 7.4, -28, 'fill="url(#' + u + '-armR)"') +
      '<path d="M36.6,55.4 Q38.6,52.6 42,52.6" stroke="#fff" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".5" filter="url(#' + u + '-b1)"/>' +
      '<path d="M43.2,62.8 Q41,65.4 37.6,64.4 M56.8,62.8 Q59,65.4 62.4,64.4" stroke="#5fae66" stroke-width=".5" fill="none" stroke-linecap="round" opacity=".5"/>';
    return s;
  } };

  /* ───────── 4 · cream bunny plush ───────── */
  function fur(cx, cy, rx, ry, rot, n, seed, a0, a1) {
    var r = rng(seed), L = '', D = '', ca = Math.cos(rot * PI / 180), sa = Math.sin(rot * PI / 180), i;
    a0 = a0 == null ? 0 : a0; a1 = a1 == null ? 2 * PI : a1;
    for (i = 0; i < n; i++) {
      var a = a0 + (a1 - a0) * (i + r() * 0.9) / n;
      var ex = rx * Math.cos(a), ey = ry * Math.sin(a);
      var nx = Math.cos(a) / rx, ny = Math.sin(a) / ry, nl = Math.sqrt(nx * nx + ny * ny);
      nx /= nl; ny /= nl;
      var len = 0.7 + r() * 1.1, jit = (r() - 0.5) * 1.5;
      var sx = ex - nx * 1.2, sy = ey - ny * 1.2;
      var tx = ex + nx * len - ny * jit * len, ty = ey + ny * len + nx * jit * len;
      var x1 = cx + sx * ca - sy * sa, y1 = cy + sx * sa + sy * ca;
      var x2 = cx + tx * ca - ty * sa, y2 = cy + tx * sa + ty * ca + 0.5;
      var wx = nx * ca - ny * sa, wy = nx * sa + ny * ca;
      var seg = 'M' + f(x1) + ',' + f(y1) + 'L' + f(x2) + ',' + f(y2);
      if (-wx * 0.6 - wy * 0.8 > -0.15) L += seg; else D += seg;
    }
    return '<path d="' + L + '" stroke="#fbf1de" stroke-width=".9" stroke-linecap="round" fill="none"/>' +
      '<path d="' + D + '" stroke="#dfcbad" stroke-width=".9" stroke-linecap="round" fill="none"/>';
  }
  function furIn(cx, cy, rx, ry, n, seed) {
    var r = rng(seed), L = '', D = '', i;
    for (i = 0; i < n; i++) {
      var a = r() * 2 * PI, q = Math.sqrt(r()) * 0.88;
      var x = cx + rx * q * Math.cos(a), y = cy + ry * q * Math.sin(a);
      var dx = (x - cx) / rx * 1.4 + (r() - 0.5) * 0.9, dy = 1.3 + r() * 1.2;
      var seg = 'M' + f(x) + ',' + f(y) + 'q' + f(dx * 0.2) + ',' + f(dy * 0.6) + ' ' + f(dx) + ',' + f(dy);
      if (i % 2) L += seg; else D += seg;
    }
    return '<path d="' + L + '" stroke="#fffdf6" stroke-width=".5" stroke-linecap="round" fill="none" opacity=".75"/>' +
      '<path d="' + D + '" stroke="#bfa27a" stroke-width=".45" stroke-linecap="round" fill="none" opacity=".42"/>';
  }
  G[4] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g4', s = '';
    var C = [[0, '#fffbf2'], [0.5, '#f4e7d0'], [0.82, '#dcc6a4'], [1, '#bfa27c']];
    s += '<defs>' + BLUR(u + '-sh', 2.2) + BLUR2(u + '-b1', 1.4) +
      RG(u + '-head', 50, 34, 30, C, 40, 24) +
      RG(u + '-body', 50, 66, 30, C, 40, 56) +
      RG(u + '-earL', 24, 38, 26, C, 20, 26) +
      RG(u + '-earR', 76, 38, 26, C, 70, 26) +
      RG(u + '-armL', 32, 62, 13, C, 29, 56) +
      RG(u + '-armR', 68, 62, 13, C, 65, 56) +
      RG(u + '-footL', 35, 81, 14, C, 31, 76) +
      RG(u + '-footR', 65, 81, 14, C, 61, 76) +
      RG(u + '-muz', 50, 41, 11, [[0, '#ffffff'], [0.7, '#fbf3e4'], [1, '#eddcc2']], 47, 38) +
      RG(u + '-pad', 0, 0, 1, [[0, '#f9c9cc'], [1, '#e6a3a9']]) +
      RG(u + '-ao', 0, 0, 1, [[0, '#7a5a38', 0.55], [1, '#7a5a38', 0]]) +
      RG(u + '-blush', 0, 0, 1, [[0, '#f7a9b0', 0.5], [1, '#f7a9b0', 0]]) +
      RG(u + '-eye', 0, 0, 1, [[0, '#4a3830'], [0.6, '#1d1412'], [1, '#0c0808']], -0.3, -0.3) +
      '</defs>';
    s += shadow(u, 51, 88.5, 30, 4);
    // ears (behind head)
    s += ell(22.5, 39, 8.6, 22.5, 19, 'fill="url(#' + u + '-earL)"') + fur(22.5, 39, 8.6, 22.5, 19, 102, 3) + furIn(22, 42, 6, 17, 22, 31) +
      ell(77.5, 39, 8.6, 22.5, -19, 'fill="url(#' + u + '-earR)"') + fur(77.5, 39, 8.6, 22.5, -19, 102, 4) + furIn(78, 42, 6, 17, 22, 32) +
      '<ellipse cx="80" cy="44" rx="4.5" ry="14" transform="rotate(-19 80 44)" fill="#8a6a48" opacity=".22" filter="url(#' + u + '-b1)"/>';
    // body
    s += '<ellipse cx="50" cy="67" rx="20.5" ry="20" fill="url(#' + u + '-body)"/>' + fur(50, 67, 20.5, 20, 0, 133, 5) +
      '<ellipse cx="48" cy="68" rx="11" ry="12" fill="#fffdf6" opacity=".55" filter="url(#' + u + '-b1)"/>' + furIn(50, 68, 17, 16, 60, 51);
    // head AO on body
    s += '<circle r="1" transform="translate(51 53) scale(18 7)" fill="url(#' + u + '-ao)"/>';
    // feet
    s += '<circle r="1" transform="translate(36 86) scale(12 4)" fill="url(#' + u + '-ao)" opacity=".7"/>' +
      '<circle r="1" transform="translate(64 86) scale(12 4)" fill="url(#' + u + '-ao)" opacity=".7"/>' +
      '<ellipse cx="35" cy="81.5" rx="10" ry="7.4" fill="url(#' + u + '-footL)"/>' + fur(35, 81.5, 10, 7.4, 0, 76, 6) +
      '<ellipse cx="65" cy="81.5" rx="10" ry="7.4" fill="url(#' + u + '-footR)"/>' + fur(65, 81.5, 10, 7.4, 0, 76, 7) +
      '<ellipse cx="35" cy="82.6" rx="5" ry="3.6" fill="url(#' + u + '-pad)" opacity=".85"/>' +
      '<ellipse cx="65" cy="82.6" rx="5" ry="3.6" fill="url(#' + u + '-pad)" opacity=".85"/>' +
      '<circle cx="30.6" cy="78.2" r="1.2" fill="#eeb1b6" opacity=".8"/><circle cx="34.6" cy="76.9" r="1.25" fill="#eeb1b6" opacity=".8"/><circle cx="38.8" cy="77.8" r="1.2" fill="#eeb1b6" opacity=".8"/>' +
      '<circle cx="61.2" cy="77.8" r="1.2" fill="#eeb1b6" opacity=".8"/><circle cx="65.4" cy="76.9" r="1.25" fill="#eeb1b6" opacity=".8"/><circle cx="69.4" cy="78.2" r="1.2" fill="#eeb1b6" opacity=".8"/>';
    // arms
    s += '<circle r="1" transform="translate(34.5 64) scale(7 10)" fill="url(#' + u + '-ao)" opacity=".5"/>' +
      '<circle r="1" transform="translate(67 64) scale(7 10)" fill="url(#' + u + '-ao)" opacity=".5"/>' +
      ell(32.5, 62.5, 5.8, 9.6, 16, 'fill="url(#' + u + '-armL)"') + fur(32.5, 62.5, 5.8, 9.6, 16, 64, 8) +
      ell(67.5, 62.5, 5.8, 9.6, -16, 'fill="url(#' + u + '-armR)"') + fur(67.5, 62.5, 5.8, 9.6, -16, 64, 9);
    // head
    s += '<ellipse cx="50" cy="34.5" rx="21.5" ry="18.5" fill="url(#' + u + '-head)"/>' + fur(50, 34.5, 21.5, 18.5, 0, 144, 10) + furIn(50, 33, 18, 14, 54, 52) +
      // ear seams where ears meet the head
      '<path d="M32.5,22.5 Q30,27 30.4,32" stroke="#b79a72" stroke-width=".6" fill="none" opacity=".45" stroke-linecap="round"/>' +
      '<path d="M67.5,22.5 Q70,27 69.6,32" stroke="#b79a72" stroke-width=".6" fill="none" opacity=".5" stroke-linecap="round"/>' +
      // face
      '<circle r="1" transform="translate(36.5 41.5) scale(5 3.4)" fill="url(#' + u + '-blush)"/>' +
      '<circle r="1" transform="translate(63.5 41.5) scale(5 3.4)" fill="url(#' + u + '-blush)"/>' +
      '<ellipse cx="50" cy="42" rx="8.6" ry="6.4" fill="url(#' + u + '-muz)"/>' +
      '<circle r="2.7" transform="translate(40.4 35)" fill="#0c0808"/><circle r="1" transform="translate(40.4 35) scale(2.7)" fill="url(#' + u + '-eye)"/>' +
      '<circle r="1" transform="translate(59.6 35) scale(2.7)" fill="url(#' + u + '-eye)"/>' +
      '<circle cx="39.5" cy="34" r=".95" fill="#fff"/><circle cx="58.7" cy="34" r=".95" fill="#fff"/>' +
      '<circle cx="41.4" cy="36.2" r=".4" fill="#fff" opacity=".6"/><circle cx="60.6" cy="36.2" r=".4" fill="#fff" opacity=".6"/>' +
      '<path d="M47.2,38.6 Q50,37.4 52.8,38.6 Q52.6,40.6 50,41.8 Q47.4,40.6 47.2,38.6 Z" fill="#eb9aa4"/>' +
      '<path d="M48.2,38.8 Q49.6,38.1 51,38.5" stroke="#ffd9dd" stroke-width=".6" fill="none" stroke-linecap="round"/>' +
      '<path d="M50,41.8 L50,43.6 M50,43.6 Q48.2,45.8 45.8,44.6 M50,43.6 Q51.8,45.8 54.2,44.6" stroke="#9a7458" stroke-width=".6" fill="none" stroke-linecap="round"/>';
    return s;
  } };

  /* ───────── 5 · healing ointment tube standing on its flip cap ───────── */
  G[5] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g5', s = '', i, d = '';
    var body = 'M34.5,72.5 C33.6,71.8 33.2,70.8 33.2,69.6 C33,50 29.6,32 27.4,17 L72.6,17 C70.4,32 67,50 66.8,69.6 C66.8,70.8 66.4,71.8 65.5,72.5 C61,74.4 39,74.4 34.5,72.5 Z';
    s += '<defs>' + BLUR(u + '-sh', 2) + BLUR2(u + '-b1', 1) +
      LG(u + '-base', 0, 15, 0, 74, [[0, '#ffffff'], [1, '#f3f4f8']]) +
      LG(u + '-shade', 27, 0, 73, 0, [[0, '#2c3a66', 0.3], [0.1, '#2c3a66', 0.1], [0.24, '#2c3a66', 0], [0.55, '#2c3a66', 0.02], [0.8, '#2c3a66', 0.22], [0.93, '#2c3a66', 0.32], [1, '#2c3a66', 0.16]]) +
      LG(u + '-flat', 0, 14, 0, 52, [[0, '#fbfcff', 0.85], [1, '#fbfcff', 0]]) +
      LG(u + '-band', 0, 40, 0, 56, [[0, '#a9d5f2'], [1, '#7fb6de']]) +
      LG(u + '-crimp', 27, 0, 73, 0, [[0, '#b9bfce'], [0.2, '#f4f5f9'], [0.5, '#e3e6ee'], [0.8, '#f1f2f7'], [1, '#aab0c2']]) +
      LG(u + '-cap', 36, 0, 64, 0, [[0, '#6c9fc6'], [0.12, '#a6d0ec'], [0.28, '#e0f3fd'], [0.45, '#a9d4ef'], [0.78, '#6da3cb'], [0.92, '#5c90ba'], [1, '#86b7da']]) +
      LG(u + '-capv', 0, 72, 0, 90, [[0, '#1c3c66', 0.25], [0.2, '#1c3c66', 0], [0.75, '#1c3c66', 0], [1, '#1c3c66', 0.3]]) +
      LG(u + '-spec', 0, 20, 0, 70, [[0, '#fff', 0], [0.2, '#fff', 1], [0.8, '#fff', 0.9], [1, '#fff', 0]]) +
      '<clipPath id="' + u + '-clip"><path d="' + body + '"/></clipPath>' +
      '</defs>';
    s += shadow(u, 52, 88.6, 20, 3.4);
    // cap
    var cap = 'M36.5,73 L63.5,73 L63.5,85.4 C63.5,88 57,89.4 50,89.4 C43,89.4 36.5,88 36.5,85.4 Z';
    s += '<path d="' + cap + '" fill="url(#' + u + '-cap)"/><path d="' + cap + '" fill="url(#' + u + '-capv)"/>';
    for (i = 0; i < 13; i++) {
      var x = 50 - 13 * Math.cos(PI * (i + 0.5) / 13);
      d += 'M' + f(x) + ',75.4V' + f(79.6 + 1.2 * Math.sin(PI * (i + 0.5) / 13));
    }
    s += '<path d="' + d + '" stroke="#3f729c" stroke-width=".4" opacity=".4" fill="none"/>' +
      '<path d="M36.5,80.2 Q50,83.4 63.5,80.2" stroke="#3f729c" stroke-width=".5" fill="none" opacity=".7"/>' +
      '<path d="M36.5,80.9 Q50,84.1 63.5,80.9" stroke="#e6f6ff" stroke-width=".4" fill="none" opacity=".8"/>' +
      '<path d="M46,83.3 Q50,84.1 54,83.3 L54,84.8 Q50,85.6 46,84.8 Z" fill="#4d81ab" opacity=".55"/>' +
      '<rect x="40.2" y="74.4" width="1.6" height="13" rx=".8" fill="#fff" opacity=".65"/>';
    // tube body
    s += '<path d="' + body + '" fill="url(#' + u + '-base)"/>' +
      '<g clip-path="url(#' + u + '-clip)">' +
      '<path d="M24,39.5 Q50,42.4 76,39.5 L76,54.5 Q50,57.6 24,54.5 Z" fill="url(#' + u + '-band)"/>' +
      '<path d="M24,57 Q50,60.1 76,57 L76,58.2 Q50,61.3 24,58.2 Z" fill="#8fc0e4" opacity=".8"/>' +
      // abstract text blocks
      '<path d="M37,30.2 Q46,31.2 58,30.8" stroke="#7fa9cc" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".75"/>' +
      '<path d="M37,34.2 Q43,34.9 50,34.7" stroke="#9aa6bd" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M39,46.4 Q47,47.4 57,47 " stroke="#f4fbff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M39,50.2 Q44,50.8 50,50.6" stroke="#f4fbff" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M40,64 Q46,64.7 53,64.4 M40,66.6 Q45,67.2 50.5,67" stroke="#9aa6bd" stroke-width=".5" fill="none" stroke-linecap="round" opacity=".6"/>' +
      '<rect x="24" y="14" width="52" height="62" fill="url(#' + u + '-shade)"/>' +
      '<rect x="24" y="14" width="52" height="40" fill="url(#' + u + '-flat)"/>' +
      // gentle dent
      '<path d="M58,24 C63,36 60,52 62,66" stroke="#2c3a66" stroke-width="3" fill="none" opacity=".1" filter="url(#' + u + '-b1)"/>' +
      '<path d="M54.5,24 C59,36 56.6,52 58.4,66" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7" filter="url(#' + u + '-b1)"/>' +
      '<path d="M37.4,22 C38.6,40 39.4,56 39.4,69" stroke="url(#' + u + '-spec)" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".95"/>' +
      // shoulder AO
      '<path d="M32,71 Q50,76.5 68,71 L68,76 L32,76 Z" fill="#2c3a66" opacity=".18"/>' +
      '</g>';
    // crimp
    d = '';
    for (i = 0; i < 22; i++) d += 'M' + f(28.4 + i * 2.06) + ',10.6V16.4';
    s += '<path d="M26.6,10.4 Q26.6,9.6 27.4,9.6 L72.6,9.6 Q73.4,9.6 73.4,10.4 L72.6,17 L27.4,17 Z" fill="url(#' + u + '-crimp)"/>' +
      '<path d="' + d + '" stroke="#8d94a8" stroke-width=".45" opacity=".55" fill="none"/>' +
      '<path d="M27.4,17 L72.6,17" stroke="#8d94a8" stroke-width=".5" opacity=".6"/>' +
      '<path d="M27.2,9.9 L72.8,9.9" stroke="#fff" stroke-width=".6" opacity=".95"/>' +
      '<path d="' + body + '" fill="none" stroke="#fff" stroke-width=".35" opacity=".5"/>';
    return s;
  } };

  /* ───────── 6 · matcha tin ───────── */
  G[6] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g6', s = '', r = rng(23), i;
    var SAGE = [[0, '#5f7a55'], [0.12, '#8eab7e'], [0.3, '#c6dcb6'], [0.46, '#a5c093'], [0.78, '#6c8a60'], [0.92, '#5a774f'], [1, '#7f9c72']];
    var SILV = [[0, '#7f8698'], [0.14, '#d6dae4'], [0.3, '#ffffff'], [0.46, '#c3c8d6'], [0.74, '#8a90a4'], [0.9, '#737a90'], [1, '#b6bccb']];
    var body = 'M20,44 L20,80 A26,7.2 0 0 0 72,80 L72,44 Z';
    var lid = 'M18.6,27 L18.6,43.2 A27.4,7.6 0 0 0 73.4,43.2 L73.4,27 Z';
    s += '<defs>' + BLUR(u + '-sh', 2.2) + BLUR2(u + '-b1', 0.8) +
      LG(u + '-body', 20, 0, 72, 0, SAGE) + LG(u + '-lid', 18.6, 0, 73.4, 0, SAGE) + LG(u + '-silv', 18.6, 0, 73.4, 0, SILV) +
      LG(u + '-top', 24, 20, 68, 34, [[0, '#d5e6c6'], [0.5, '#aec79d'], [1, '#88a67a']]) +
      LG(u + '-topin', 24, 20, 68, 34, [[0, '#b9d2a8'], [0.5, '#c7dcb7'], [1, '#a3bf93']]) +
      LG(u + '-label', 29, 0, 63, 0, [[0, '#d9cfb9'], [0.22, '#fffaf0'], [0.55, '#f6eedd'], [1, '#d3c7ae']]) +
      LG(u + '-bodyv', 0, 44, 0, 88, [[0, '#1f3320', 0.4], [0.1, '#1f3320', 0], [0.8, '#1f3320', 0], [1, '#1f3320', 0.3]]) +
      LG(u + '-spec', 0, 46, 0, 84, [[0, '#fff', 0], [0.15, '#fff', 0.8], [0.8, '#fff', 0.6], [1, '#fff', 0]]) +
      RG(u + '-pow', 84, 82, 11, [[0, '#c4e86a'], [0.5, '#93c83c'], [1, '#5f9a26']], 81, 79) +
      '<clipPath id="' + u + '-clip"><path d="' + body + '"/></clipPath>' +
      '</defs>';
    s += shadow(u, 49, 87.4, 30, 4);
    // matcha powder beside the tin
    s += '<ellipse cx="85" cy="87.6" rx="10" ry="2.2" fill="#1a1030" opacity=".4" filter="url(#' + u + '-sh)"/>' +
      '<path d="M74.5,87 C76,83.6 80,80.4 84.4,80.2 C89,80.4 93,83.8 94.6,87 C92,88.8 77,88.8 74.5,87 Z" fill="url(#' + u + '-pow)"/>' +
      '<path d="M78.6,83.6 Q81.4,81.2 84.6,81.2" stroke="#e2f7a0" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".7"/>';
    for (i = 0; i < 34; i++) {
      var px = 71 + r() * 26, py = 82.5 + r() * 7.4, pr = 0.25 + r() * 0.5;
      s += '<circle cx="' + f(px) + '" cy="' + f(py) + '" r="' + f(pr) + '" fill="' + (r() > 0.5 ? '#b7df58' : '#7fb432') + '" opacity="' + f(0.6 + r() * 0.4) + '"/>';
    }
    // body
    s += '<path d="' + body + '" fill="url(#' + u + '-body)"/>' +
      '<g clip-path="url(#' + u + '-clip)">' +
      '<path d="M29,53.6 Q46,57 63,53.6 L63,73.6 Q46,77 29,73.6 Z" fill="url(#' + u + '-label)"/>' +
      '<path d="M31,56 Q46,59 61,56 L61,71.4 Q46,74.4 31,71.4 Z" fill="none" stroke="#9db28b" stroke-width=".4" opacity=".9"/>' +
      // abstract leaf sprig + lines
      '<path d="M46,61 C43.4,60.4 42.4,62.2 42.8,64.2 C44.8,64.4 46.2,63.2 46,61 Z M46,61 C48.6,60.4 49.6,62.2 49.2,64.2 C47.2,64.4 45.8,63.2 46,61 Z" fill="#8fac7c"/>' +
      '<path d="M46,61.4 L46,66.2" stroke="#7f9c6d" stroke-width=".5" stroke-linecap="round"/>' +
      '<path d="M38,68.6 Q46,70 54,68.6" stroke="#8fac7c" stroke-width=".9" fill="none" stroke-linecap="round"/>' +
      '<path d="M41,71 Q46,71.8 51,71" stroke="#b5b09c" stroke-width=".5" fill="none" stroke-linecap="round"/>' +
      // silver base rim
      '<path d="M18,76.6 A26,7.2 0 0 0 74,76.6 L74,90 L18,90 Z" fill="url(#' + u + '-silv)"/>' +
      '<path d="M20,77.2 A26,7.2 0 0 0 72,77.2" stroke="#fff" stroke-width=".5" fill="none" opacity=".8"/>' +
      '<rect x="18" y="42" width="56" height="48" fill="url(#' + u + '-bodyv)"/>' +
      '<rect x="25.6" y="47" width="3" height="38" rx="1.5" fill="url(#' + u + '-spec)" opacity=".75" filter="url(#' + u + '-b1)"/>' +
      '<rect x="66.6" y="48" width="1.4" height="36" rx=".7" fill="url(#' + u + '-spec)" opacity=".3"/>' +
      '</g>';
    // lid
    s += '<path d="' + lid + '" fill="url(#' + u + '-lid)"/>' +
      // silver band at lid bottom
      '<path d="M18.6,39.6 A27.4,7.6 0 0 0 73.4,39.6 L73.4,43.2 A27.4,7.6 0 0 1 18.6,43.2 Z" fill="url(#' + u + '-silv)"/>' +
      '<path d="M18.6,39.6 A27.4,7.6 0 0 0 73.4,39.6" stroke="#f6f8fc" stroke-width=".45" fill="none" opacity=".9"/>' +
      '<path d="M18.6,43.2 A27.4,7.6 0 0 0 73.4,43.2" stroke="#2a3a2a" stroke-width=".6" fill="none" opacity=".5"/>' +
      '<rect x="24.4" y="31" width="3" height="14" rx="1.5" fill="#fff" opacity=".6" filter="url(#' + u + '-b1)"/>' +
      // lid top
      '<ellipse cx="46" cy="27" rx="27.4" ry="7.6" fill="url(#' + u + '-silv)"/>' +
      '<ellipse cx="46" cy="27" rx="26.2" ry="6.9" fill="url(#' + u + '-top)"/>' +
      '<ellipse cx="46" cy="27.3" rx="21.6" ry="5.3" fill="#58734e" opacity=".55"/>' +
      '<ellipse cx="46" cy="27.7" rx="21.4" ry="5.2" fill="url(#' + u + '-topin)"/>' +
      '<path d="M28,25.4 Q36,22.6 48,22.8" stroke="#f1fae6" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".75" filter="url(#' + u + '-b1)"/>' +
      '<path d="M18.9,25.88 A27.4,7.6 0 0 1 46,19.4" stroke="#fff" stroke-width=".5" stroke-linecap="round" fill="none" opacity=".85"/>';
    return s;
  } };

  /* ───────── 7 · rose-gold blush compact, open ───────── */
  G[7] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g7', s = '', r = rng(41), i;
    var RGLD = [[0, '#a56f60'], [0.14, '#e9b9a8'], [0.28, '#fde6dc'], [0.42, '#e4ad9b'], [0.62, '#c08674'], [0.8, '#f0c9ba'], [1, '#9c6657']];
    s += '<defs>' + BLUR(u + '-sh', 2.4) + BLUR2(u + '-b1', 1.2) +
      LG(u + '-lid', 16, 6, 84, 56, [[0, '#fde6dc'], [0.3, '#e9b9a8'], [0.55, '#f6d3c6'], [0.8, '#c98f7d'], [1, '#a56f60']]) +
      LG(u + '-lidback', 14, 0, 88, 0, RGLD) +
      LG(u + '-mir', 22, 10, 78, 54, [[0, '#f7f9fd'], [0.3, '#cfd6e8'], [0.48, '#eef2fa'], [0.52, '#b9c2da'], [0.75, '#9fa9c6'], [1, '#d5dbea']]) +
      LG(u + '-side', 12, 0, 88, 0, RGLD) +
      LG(u + '-top', 14, 58, 86, 82, [[0, '#fff0e8'], [0.4, '#eec2b2'], [0.7, '#d8a08e'], [1, '#b47c6b']]) +
      RG(u + '-panL', 36, 68, 22, [[0, '#ffc9bd'], [0.6, '#f6a79d'], [1, '#e58d88']], 30, 64) +
      RG(u + '-panR', 64, 68, 22, [[0, '#f9a3a4'], [0.55, '#ec7f88'], [1, '#d2636f']], 58, 63) +
      RG(u + '-refl', 50, 58, 30, [[0, '#f5a9a4', 0.7], [1, '#f5a9a4', 0]], null, null, 'translate(0 46.4) scale(1 .2)') +
      '<clipPath id="' + u + '-mclip"><ellipse cx="50" cy="31" rx="30.6" ry="22.4"/></clipPath>' +
      '<clipPath id="' + u + '-well"><ellipse cx="50" cy="70" rx="32.6" ry="10.2"/></clipPath>' +
      '<clipPath id="' + u + '-cl"><rect x="10" y="50" width="38.9" height="40"/></clipPath>' +
      '<clipPath id="' + u + '-cr"><rect x="51.1" y="50" width="40" height="40"/></clipPath>' +
      '</defs>';
    s += shadow(u, 52, 88, 38, 4);
    // lid: back shell edge + inner face
    s += '<ellipse cx="51.4" cy="31" rx="36.4" ry="27.6" fill="url(#' + u + '-lidback)"/>' +
      '<ellipse cx="50" cy="31" rx="36" ry="27.4" fill="url(#' + u + '-lid)"/>' +
      '<ellipse cx="50" cy="31" rx="35.4" ry="26.8" fill="none" stroke="#fff3ec" stroke-width=".5" opacity=".8"/>' +
      '<ellipse cx="50" cy="31" rx="31.6" ry="23.3" fill="#8a5a4d"/>' +
      // mirror
      '<ellipse cx="50" cy="31" rx="30.6" ry="22.4" fill="url(#' + u + '-mir)"/>' +
      '<g clip-path="url(#' + u + '-mclip)">' +
      '<path d="M22,48 L52,4 L64,4 L34,58 Z" fill="#fff" opacity=".5"/>' +
      '<path d="M40,58 L70,4 L74,4 L44,58 Z" fill="#fff" opacity=".32"/>' +
      '<ellipse cx="50" cy="56" rx="30" ry="8" fill="url(#' + u + '-refl)" filter="url(#' + u + '-b1)"/>' +
      '<ellipse cx="50" cy="31" rx="30.6" ry="22.4" fill="none" stroke="#5c6688" stroke-width="1.6" opacity=".28"/>' +
      '</g>' +
      '<path d="M20.4,25.32 A30.6,22.4 0 0 1 62,10.39" stroke="#fff" stroke-width=".5" fill="none" opacity=".9"/>';
    // hinge
    s += '<rect x="41" y="55.2" width="18" height="5" rx="2.2" fill="url(#' + u + '-side)"/>' +
      '<rect x="41" y="55.2" width="18" height="5" rx="2.2" fill="#6e4034" opacity=".25"/>' +
      '<path d="M42.6,56.4 L57.4,56.4" stroke="#fff1ea" stroke-width=".6" stroke-linecap="round" opacity=".85"/>' +
      '<path d="M46.4,55.4V60M53.6,55.4V60" stroke="#7a4a3e" stroke-width=".4" opacity=".6"/>';
    // base
    s += '<path d="M12,70 L12,75.4 A38,13 0 0 0 88,75.4 L88,70 Z" fill="url(#' + u + '-side)"/>' +
      '<path d="M12,75.4 A38,13 0 0 0 88,75.4" stroke="#6e4034" stroke-width=".8" fill="none" opacity=".35"/>' +
      '<ellipse cx="50" cy="70" rx="38" ry="13" fill="url(#' + u + '-top)"/>' +
      '<path d="M12.4,68.12 A38,13 0 0 1 40,57.46" stroke="#fff7f2" stroke-width=".55" stroke-linecap="round" fill="none" opacity=".95"/>' +
      '<path d="M14,74.17 A38,13 0 0 0 86,74.17" stroke="#fff1ea" stroke-width=".5" fill="none" opacity=".6"/>' +
      // clasp
      '<path d="M45,85.6 Q50,86.6 55,85.6 L54.4,88.6 Q50,89.6 45.6,88.6 Z" fill="#f6d3c6" stroke="#9c6657" stroke-width=".35"/>';
    // well + pans
    s += '<ellipse cx="50" cy="70" rx="33.4" ry="10.8" fill="#f9ddd2" opacity=".8"/>' +
      '<ellipse cx="50" cy="70" rx="32.6" ry="10.2" fill="#7c4c40"/>' +
      '<g clip-path="url(#' + u + '-well)">' +
      '<g clip-path="url(#' + u + '-cl)"><ellipse cx="50" cy="71.5" rx="32.6" ry="10.2" fill="url(#' + u + '-panL)"/>';
    // powder grain
    for (i = 0; i < 70; i++) {
      var a = r() * 2 * PI, q = Math.sqrt(r());
      var x = 34 + 17 * q * Math.cos(a), y = 71.5 + 9 * q * Math.sin(a);
      s += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(0.18 + r() * 0.28) + '" fill="' + (i % 2 ? '#ffe3da' : '#d9807c') + '" opacity="' + f(0.3 + r() * 0.35) + '"/>';
    }
    s += '<path d="M26,68.5 Q33,64.6 44,64.4" stroke="#ffe1d8" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".45" filter="url(#' + u + '-b1)"/>' +
      // embossed arcs pressed into the powder
      '<path d="M27,73.4 Q35,69.4 46,69.6 M30,76.6 Q37,73 46,73.2" stroke="#d67f7c" stroke-width=".5" fill="none" opacity=".55" stroke-linecap="round"/>' +
      '<path d="M27,73.9 Q35,69.9 46,70.1 M30,77.1 Q37,73.5 46,73.7" stroke="#ffd9cf" stroke-width=".4" fill="none" opacity=".7" stroke-linecap="round"/>' +
      '</g>' +
      '<g clip-path="url(#' + u + '-cr)"><ellipse cx="50" cy="71.5" rx="32.6" ry="10.2" fill="url(#' + u + '-panR)"/>' +
      // creamy gloss + a soft swipe
      '<path d="M54,66.4 Q62,64.2 72,66.6" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".75" filter="url(#' + u + '-b1)"/>' +
      '<path d="M55,65.6 Q60,64.6 65,65.2" stroke="#fff" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M58,75.6 C63,72 70,72.4 76,74.4 C70,74.2 64,74.8 59.6,77.4 Z" fill="#c4525f" opacity=".4"/>' +
      '<path d="M58.4,75 C63,71.6 70,71.8 75.6,73.8" stroke="#ffc2c4" stroke-width=".6" fill="none" opacity=".7" stroke-linecap="round"/>' +
      '</g>' +
      // divider
      '<rect x="48.9" y="59" width="2.2" height="23" fill="url(#' + u + '-top)"/>' +
      '<rect x="48.9" y="59" width=".6" height="23" fill="#fff5ef" opacity=".9"/>' +
      '<rect x="51.1" y="59" width=".8" height="23" fill="#5c3228" opacity=".4"/>' +
      // inner rim shadow
      '<ellipse cx="50" cy="70" rx="32.6" ry="10.2" fill="none" stroke="#5c3228" stroke-width=".7" opacity=".35"/>' +
      '</g>';
    return s;
  } };

  /* ───────── 8 · mini vinyl doll with a strawberry hat ───────── */
  G[8] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g8', s = '', i;
    var MINT = [[0, '#f1fff9'], [0.45, '#c9eedd'], [0.8, '#9bd3bb'], [1, '#74b39a']];
    var SKIN = [[0, '#fff6ee'], [0.55, '#fcdfcd'], [0.85, '#efc0a8'], [1, '#dba48c']];
    var hat = 'M21.4,39 C18.6,22 32,5.6 50,5.6 C68,5.6 81.4,22 78.6,39 C78.2,43.6 73.4,44.4 69.4,41.6 C64,38 57.4,37 50,37 C42.6,37 36,38 30.6,41.6 C26.6,44.4 21.8,43.6 21.4,39 Z';
    s += '<defs>' + BLUR(u + '-sh', 2) + BLUR2(u + '-b1', 0.8) +
      RG(u + '-head', 50, 44, 34, SKIN, 40, 34) +
      RG(u + '-body', 50, 74, 22, MINT, 43, 67) +
      RG(u + '-armL', 33, 71, 10, MINT, 31, 67) +
      RG(u + '-armR', 67, 71, 10, MINT, 65, 67) +
      RG(u + '-hand', 0, 0, 1, SKIN, -0.3, -0.3) +
      RG(u + '-shoe', 0, 0, 1, [[0, '#ffffff'], [0.6, '#f3ecf4'], [1, '#c9bcd2']], -0.3, -0.4) +
      RG(u + '-hat', 50, 26, 40, [[0, '#ffc9cf'], [0.3, '#f7909d'], [0.7, '#e2607a'], [1, '#b43f5e']], 36, 13) +
      RG(u + '-cheek', 0, 0, 1, [[0, '#ff8f9f', 0.7], [0.6, '#ff9fab', 0.3], [1, '#ff9fab', 0]]) +
      RG(u + '-ao', 0, 0, 1, [[0, '#8a4a3a', 0.5], [1, '#8a4a3a', 0]]) +
      LG(u + '-leaf', 40, 2, 60, 16, [[0, '#b5e08e'], [0.5, '#7dbd67'], [1, '#4f9150']]) +
      LG(u + '-brim', 0, 36, 0, 45, [[0, '#7a1c3c', 0], [1, '#7a1c3c', 0.4]]) +
      '<clipPath id="' + u + '-hclip"><path d="' + hat + '"/></clipPath>' +
      '</defs>';
    s += shadow(u, 51.5, 89.2, 21, 3.2);
    // shoes
    s += '<circle r="1" transform="translate(42.6 87.2) scale(7 3.9)" fill="url(#' + u + '-shoe)"/>' +
      '<circle r="1" transform="translate(57.4 87.2) scale(7 3.9)" fill="url(#' + u + '-shoe)"/>';
    // arms + hands
    s += '<circle r="1" transform="translate(30.4 77.4) scale(3.4)" fill="url(#' + u + '-hand)"/>' +
      '<circle r="1" transform="translate(69.6 77.4) scale(3.4)" fill="url(#' + u + '-hand)"/>' +
      ell(33.4, 70.6, 4.8, 7.6, 24, 'fill="url(#' + u + '-armL)"') +
      ell(66.6, 70.6, 4.8, 7.6, -24, 'fill="url(#' + u + '-armR)"') +
      '<path d="M28.4,74.6 Q30.6,76.4 33.4,75.6 M71.6,74.6 Q69.4,76.4 66.6,75.6" stroke="#fff" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".9"/>';
    // romper body
    s += '<path d="M38.4,63 C34.6,69 34.2,79 37,84.4 C38.2,86.4 40.6,86.8 43.4,86.6 C46.2,86.4 48.4,85.6 50,83.4 C51.6,85.6 53.8,86.4 56.6,86.6 C59.4,86.8 61.8,86.4 63,84.4 C65.8,79 65.4,69 61.6,63 Z" fill="url(#' + u + '-body)"/>' +
      '<path d="M50,83.4 L50,79.6" stroke="#5f9c85" stroke-width=".5" opacity=".6" stroke-linecap="round"/>' +
      '<path d="M37.6,84 Q43,86.2 49,83.6 M51,83.6 Q57,86.2 62.4,84" stroke="#fff" stroke-width=".8" fill="none" opacity=".75" stroke-linecap="round"/>' +
      '<path d="M39.6,70 Q39.4,76 41.4,80.4" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".85"/>' +
      '<circle cx="50" cy="71.6" r="1.05" fill="#fff8fb" stroke="#6aa890" stroke-width=".3"/><circle cx="50" cy="76.2" r="1.05" fill="#fff8fb" stroke="#6aa890" stroke-width=".3"/>' +
      // neck shadow + collar
      '<circle r="1" transform="translate(50 64.6) scale(13 4.2)" fill="#3f7a66" opacity=".3"/>' +
      '<path d="M50,65.4 C47,63.4 43,63.2 40.4,64.6 C40.6,67.8 43.4,69.6 46.4,69.2 C48.2,68.8 49.6,67.4 50,65.4 Z M50,65.4 C53,63.4 57,63.2 59.6,64.6 C59.4,67.8 56.6,69.6 53.6,69.2 C51.8,68.8 50.4,67.4 50,65.4 Z" fill="#fffafc" stroke="#cdbfd6" stroke-width=".3"/>';
    // head
    s += '<ellipse cx="50" cy="44" rx="24.4" ry="21" fill="url(#' + u + '-head)"/>' +
      '<ellipse cx="50" cy="44" rx="24.4" ry="21" fill="none" stroke="#fff4ec" stroke-width=".4" opacity=".6"/>' +
      // fringe peeking under the hat
      '<path d="M32,40 C36,45.6 42,42.6 43.6,38.6 C45,43.6 51.6,44.6 54.6,38.8 C56.6,43.4 63.6,45 68,40 L67,35 L33,35 Z" fill="#c9966a"/>' +
      '<path d="M36,40.4 Q39.4,41.6 42,38.6 M47,41.2 Q50.6,42 53.4,39.2 M58.6,41.4 Q62,42.2 65.4,39.6" stroke="#eac39a" stroke-width=".6" fill="none" stroke-linecap="round" opacity=".9"/>' +
      // cheeks
      '<circle r="1" transform="translate(34.6 54) scale(6 4.2)" fill="url(#' + u + '-cheek)"/>' +
      '<circle r="1" transform="translate(65.4 54) scale(6 4.2)" fill="url(#' + u + '-cheek)"/>' +
      '<ellipse cx="33.2" cy="52.6" rx="1.5" ry=".8" fill="#fff" opacity=".8" transform="rotate(-20 33.2 52.6)"/>' +
      '<ellipse cx="64" cy="52.6" rx="1.5" ry=".8" fill="#fff" opacity=".7" transform="rotate(-20 64 52.6)"/>' +
      // eyes
      '<ellipse cx="40.6" cy="49.4" rx="2.7" ry="3.2" fill="#3a2630"/><ellipse cx="59.4" cy="49.4" rx="2.7" ry="3.2" fill="#3a2630"/>' +
      '<circle cx="39.7" cy="48.2" r="1.05" fill="#fff"/><circle cx="58.5" cy="48.2" r="1.05" fill="#fff"/>' +
      '<circle cx="41.5" cy="50.8" r=".5" fill="#fff" opacity=".7"/><circle cx="60.3" cy="50.8" r=".5" fill="#fff" opacity=".7"/>' +
      '<path d="M36.6,46.4 Q38,44.4 40.6,44.6 M63.4,46.4 Q62,44.4 59.4,44.6" stroke="#3a2630" stroke-width=".55" fill="none" stroke-linecap="round" opacity=".8"/>' +
      // mouth
      '<path d="M47.6,55 Q50,57.4 52.4,55" stroke="#c0606a" stroke-width=".9" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="50" cy="52.4" rx=".9" ry=".5" fill="#e9a58e" opacity=".7"/>';
    // hat shadow on face
    s += '<path d="M26,41 C36,38 64,38 74,41 L74,46 C62,41.6 38,41.6 26,46 Z" fill="#8a4a3a" opacity=".22" filter="url(#' + u + '-b1)"/>';
    // strawberry hat
    s += '<path d="' + hat + '" fill="url(#' + u + '-hat)"/>' +
      '<g clip-path="url(#' + u + '-hclip)">' +
      '<rect x="18" y="34" width="64" height="12" fill="url(#' + u + '-brim)"/>';
    var seeds = [[36, 17], [50, 19.5], [64, 17], [28.6, 26], [43, 27.6], [57, 27.6], [71.4, 26], [25.4, 35.4], [36, 34.4], [50, 33.6], [64, 34.4], [74.6, 35.4], [43, 12], [57, 12]];
    for (i = 0; i < seeds.length; i++) {
      var sx = seeds[i][0], sy = seeds[i][1], rot = (sx - 50) * 0.7;
      s += '<g transform="rotate(' + f(rot) + ' ' + sx + ' ' + sy + ')">' +
        '<ellipse cx="' + (sx + 0.3) + '" cy="' + (sy + 0.5) + '" rx="1.5" ry="2" fill="#a2324f" opacity=".55"/>' +
        '<ellipse cx="' + sx + '" cy="' + sy + '" rx="1" ry="1.5" fill="#ffeeb4"/>' +
        '<ellipse cx="' + (sx - 0.3) + '" cy="' + (sy - 0.4) + '" rx=".35" ry=".6" fill="#fffdf0"/>' +
        '</g>';
    }
    s += '<path d="M27.4,30 C25.6,20 33,10.6 42.6,8.6 C35.6,13.6 31.4,21 31,30.6 C30.8,32.8 27.8,32.4 27.4,30 Z" fill="#fff" opacity=".6"/>' +
      '<path d="M73.4,24 Q76.6,31.6 74.4,39" stroke="#ffb3bf" stroke-width="1.2" fill="none" opacity=".45" stroke-linecap="round" filter="url(#' + u + '-b1)"/>' +
      '</g>' +
      // rolled brim edge
      '<path d="M22,40 C24,43.4 27.4,43.2 30.6,41.4 C36,37.9 42.6,36.9 50,36.9 C57.4,36.9 64,37.9 69.4,41.4 C72.6,43.2 76,43.4 78,40" stroke="#ffd0d6" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".85"/>';
    // calyx leaves + stem
    var lv = [-74, -38, 0, 38, 74];
    s += '<ellipse cx="50" cy="10" rx="12" ry="4" fill="#7a1c3c" opacity=".3" filter="url(#' + u + '-b1)"/>';
    for (i = 0; i < lv.length; i++) {
      s += '<path d="M50,6.6 C53.4,8.6 54,13 50,17.6 C46,13 46.6,8.6 50,6.6 Z" fill="url(#' + u + '-leaf)" stroke="#3f7d44" stroke-width=".3" transform="rotate(' + lv[i] + ' 50 7.2) translate(0 .4)"/>' +
        '<path d="M50,8 L50,15" stroke="#d3f0b0" stroke-width=".35" opacity=".8" stroke-linecap="round" transform="rotate(' + lv[i] + ' 50 7.2) translate(0 .4)"/>';
    }
    s += '<path d="M49,7.6 C48.6,5.4 49.4,3.4 51.6,2.2 C52.8,1.8 53.6,3 52.6,3.8 C51.4,4.8 51,6 51.2,7.6 Z" fill="#6aa856" stroke="#3f7d44" stroke-width=".3"/>' +
      '<ellipse cx="50.1" cy="7.6" rx="1.8" ry="1" fill="#8fcc74"/>';
    return s;
  } };
})();
