/* Gift illustrations, days 9-17. Plain ES5; every id is prefixed with uid. */
(function () {
  var G = (window.GIFT_ITEMS = window.GIFT_ITEMS || {});

  function stops(s) {
    var o = '';
    for (var i = 0; i < s.length; i++) {
      o += '<stop offset="' + s[i][0] + '" stop-color="' + s[i][1] + '"' +
        (s[i].length > 2 ? ' stop-opacity="' + s[i][2] + '"' : '') + '/>';
    }
    return o;
  }
  /* user-space gradients */
  function lg(id, x1, y1, x2, y2, s) {
    return '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + x1 + '" y1="' + y1 +
      '" x2="' + x2 + '" y2="' + y2 + '">' + stops(s) + '</linearGradient>';
  }
  function rg(id, cx, cy, r, s, fx, fy) {
    return '<radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="' + cx + '" cy="' + cy + '" r="' + r + '"' +
      (fx != null ? ' fx="' + fx + '" fy="' + fy + '"' : '') + '>' + stops(s) + '</radialGradient>';
  }
  /* bounding-box radial gradient (reusable across shapes) */
  function rgb(id, cx, cy, r, s) {
    return '<radialGradient id="' + id + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '">' + stops(s) + '</radialGradient>';
  }
  function blur(id, d) {
    return '<filter id="' + id + '" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="' + d + '"/></filter>';
  }
  function shDef(id) {
    return rgb(id, 0.5, 0.5, 0.5, [[0, '#1a1030', 0.55], [0.55, '#1a1030', 0.3], [1, '#1a1030', 0]]);
  }
  function shEl(id, cx, cy, rx, ry) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="url(#' + id + ')"/>';
  }
  function f(n) { return Math.round(n * 100) / 100; }
  function mix(a, b, t) {
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' +
      Math.round(a[2] + (b[2] - a[2]) * t) + ')';
  }

  /* ---------- 9: wax-covered clay squish ball ---------- */
  G[9] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g9';
    var body = 'M49 17C61 14.6 75 20 82 32C88.6 43.6 87.4 60 80 72C73 83.4 61 88.4 49.6 87.6C36 86.8 23 80 17 67C11.6 55 13.6 40 21.6 29.6C28.6 21 38 18.6 49 17Z';
    return [
      '<defs>', shDef(u + '-sh'),
      rg(u + '-b', 46, 48, 46, [[0, '#fbeffd'], [0.3, '#ecd6f8'], [0.6, '#cdaeea'], [0.85, '#a482d0'], [1, '#7c5db0']], 34, 32),
      rg(u + '-core', 53, 56, 27, [[0, '#ffa994', 0.95], [0.6, '#ffbcb2', 0.7], [1, '#ffc9cf', 0]]),
      rg(u + '-rim', 50, 52, 37, [[0.78, '#ffffff', 0], [0.93, '#f6e9ff', 0.55], [1, '#ffffff', 0.15]]),
      lg(u + '-ao', 0, 62, 0, 88, [[0, '#5b3c8f', 0], [1, '#4a2f7c', 0.55]]),
      blur(u + '-bl', 2.2), blur(u + '-bs', 0.7),
      '<clipPath id="' + u + '-c"><path d="' + body + '"/></clipPath>',
      '</defs>',
      shEl(u + '-sh', 52, 88, 34, 5.5),
      '<path d="' + body + '" fill="url(#' + u + '-b)"/>',
      '<g clip-path="url(#' + u + '-c)">',
      '<ellipse cx="53" cy="57" rx="25" ry="24" fill="url(#' + u + '-core)"/>',
      '<path d="' + body + '" fill="url(#' + u + '-ao)"/>',
      '<path d="' + body + '" fill="url(#' + u + '-rim)"/>',
      /* reflected light, lower right */
      '<path d="M80 62C76 74 66 82 54 84" fill="none" stroke="#fbe9ff" stroke-width="3" stroke-linecap="round" opacity=".55" filter="url(#' + u + '-bl)"/>',
      /* broad soft glow */
      '<ellipse cx="37" cy="35" rx="17" ry="12" transform="rotate(-35 37 35)" fill="#fff" opacity=".5" filter="url(#' + u + '-bl)"/>',
      '</g>',
      /* crackle lines in the wax */
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round">',
      '<path d="M60.4 41.4l4.6 3.8-1.8 5 5.8 3.6-.8 6.2 3.6 3.4M65 45.2l6.2-2.4M63.2 50.2l-5.4 2.6M69 53.8l5 .2M34.4 66.4l3.6 5.2 6.2 .8 3 5.2M38 71.6l-3.2 5.4M44.2 72.4l2.4-4" stroke="#6f4fa6" stroke-width=".55" opacity=".55"/>',
      '<path d="M60 41l4.6 3.8-1.8 5 5.8 3.6-.8 6.2 3.6 3.4M64.6 44.8l6.2-2.4M62.8 49.8l-5.4 2.6M68.6 53.4l5 .2M34 66l3.6 5.2 6.2 .8 3 5.2M37.6 71.2l-3.2 5.4M43.8 72l2.4-4" stroke="#fff" stroke-width=".45" opacity=".85"/>',
      '</g>',
      /* wet speculars */
      '<path d="M25.5 40C27 29 36 21.5 47 20.5C49.5 20.3 50 22 47.5 22.8C39.5 25.4 33.5 31.5 31.2 40.5C30.3 44 25 43.6 25.5 40Z" fill="#fff" opacity=".95"/>',
      '<ellipse cx="57" cy="22.6" rx="2.6" ry="1.5" transform="rotate(14 57 22.6)" fill="#fff" opacity=".95"/>',
      '<ellipse cx="27.5" cy="49.5" rx="1.6" ry="2.4" transform="rotate(12 27.5 49.5)" fill="#fff" opacity=".8"/>',
      '<path d="M21 60C22.5 68 27 74.5 33 79" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>',
      '<path d="M72 30C76 34.5 79 40 80 46" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".45"/>',
      '<path d="' + body + '" fill="none" stroke="#f3e6ff" stroke-width=".5" opacity=".6"/>'
    ].join('');
  } };

  /* ---------- 10: bamboo matcha whisk ---------- */
  G[10] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g10', o = [], i, t, a, bx, by, tx, ty, dir, N;
    var LIGHT = [248, 233, 190], MID = [222, 190, 122], DARK = [160, 122, 62], DEEP = [120, 88, 42];
    function tine(bx, by, tx, ty, dir, col, w, under) {
      var d = 'M' + f(bx) + ' ' + f(by) + 'C' + f(bx + dir * 9) + ' ' + f(by - 13) + ' ' + f(tx + dir * 14) + ' ' + f(ty + 22) + ' ' +
        f(tx + dir * 3) + ' ' + f(ty + 4) + 'c' + f(-dir * 1.6) + ' -2.6 ' + f(-dir * 4.6) + ' -3 ' + f(-dir * 6) + ' .6';
      return (under ? '<path d="' + d + '" stroke="#6e4f22" stroke-width="' + (w + 0.75) + '" opacity=".55"/>' : '') +
        '<path d="' + d + '" stroke="' + col + '" stroke-width="' + w + '"/>';
    }
    o.push('<defs>', shDef(u + '-sh'),
      lg(u + '-h', 38, 0, 62, 0, [[0, '#b98f4a'], [0.16, '#f8eabd'], [0.34, '#ecd597'], [0.62, '#d2ad66'], [0.88, '#a27a3c'], [1, '#c29a58']]),
      lg(u + '-hv', 0, 62, 0, 89, [[0, '#5a3d14', 0.45], [0.2, '#5a3d14', 0], [0.85, '#5a3d14', 0], [1, '#5a3d14', 0.3]]),
      lg(u + '-th', 37, 0, 63, 0, [[0, '#2a1d22'], [0.2, '#6a5560'], [0.4, '#33252b'], [1, '#150d12']]),
      rg(u + '-in', 50, 40, 22, [[0, '#7a5a26', 0.7], [1, '#7a5a26', 0]]),
      '</defs>');
    o.push(shEl(u + '-sh', 51, 88, 24, 4.5));
    o.push('<g fill="none" stroke-linecap="round">');
    /* back ring of tines */
    N = 25;
    for (i = 0; i < N; i++) {
      t = i / (N - 1); a = Math.PI * t;
      bx = 50 - 11 * Math.cos(a); by = 58 - 1.6 * Math.sin(a);
      tx = 50 - 25 * Math.cos(a); ty = 15.5 - 5 * Math.sin(a);
      dir = -Math.cos(a);
      o.push(tine(bx, by, tx, ty, dir, mix(DARK, DEEP, t * 0.8), 0.95, false));
    }
    o.push('</g>');
    o.push('<ellipse cx="50" cy="42" rx="20" ry="20" fill="url(#' + u + '-in)"/>');
    /* inner knot of tines gathered at the centre */
    o.push('<g fill="none" stroke-linecap="round">');
    N = 13;
    for (i = 0; i < N; i++) {
      t = i / (N - 1); dir = (t - 0.5) * 2;
      bx = 50 + dir * 8; tx = 50 + dir * 3.2;
      var dI = 'M' + f(bx) + ' 58C' + f(bx + dir * 5) + ' 47 ' + f(tx + dir * 9) + ' 35 ' + f(tx) + ' ' + f(19 + Math.abs(dir) * 2.5) +
        'c' + f(-dir * 1.2) + ' -1.8 ' + f(-dir * 2.6) + ' -1.6 ' + f(-dir * 3) + ' .4';
      o.push('<path d="' + dI + '" stroke="#6e4f22" stroke-width="1.5" opacity=".45"/>');
      o.push('<path d="' + dI + '" stroke="' + mix(LIGHT, DARK, 0.25 + t * 0.6) + '" stroke-width=".85"/>');
    }
    o.push('</g>');
    /* front ring of tines */
    o.push('<g fill="none" stroke-linecap="round">');
    N = 29;
    var order = [];
    for (i = 0; i < N; i++) order.push(i);
    /* draw outer (side) tines first, centre last so the fan overlaps correctly */
    order.sort(function (p, q) { return Math.abs(q - (N - 1) / 2) - Math.abs(p - (N - 1) / 2); });
    for (var k = 0; k < N; k++) {
      i = order[k]; t = i / (N - 1); a = Math.PI * t;
      bx = 50 - 12 * Math.cos(a); by = 58.5 + 1.8 * Math.sin(a);
      tx = 50 - 25 * Math.cos(a); ty = 15.5 + 5 * Math.sin(a);
      dir = -Math.cos(a);
      o.push(tine(bx, by, tx, ty, dir, t < 0.5 ? mix(LIGHT, MID, t * 1.3) : mix(MID, DARK, (t - 0.5) * 1.7), 1.15, true));
    }
    o.push('</g>');
    /* handle */
    o.push('<path d="M38 60L38 84.5Q50 90.5 62 84.5L62 60Q50 64.5 38 60Z" fill="url(#' + u + '-h)"/>');
    o.push('<path d="M38 60L38 84.5Q50 90.5 62 84.5L62 60Q50 64.5 38 60Z" fill="url(#' + u + '-hv)"/>');
    o.push('<g fill="none" stroke="#8a6630" stroke-width=".3" opacity=".5" stroke-linecap="round">' +
      '<path d="M42.5 64.5V85.5M45.4 66V79M48.6 65.8V87M52.5 67V82M55.6 65.5V86.4M58.6 64.6V80M40.2 66V78M50.6 72V86"/></g>');
    o.push('<path d="M40.6 63.4V84.6" stroke="#fff6d8" stroke-width="1.3" stroke-linecap="round" opacity=".65" fill="none"/>');
    o.push('<path d="M38.3 84.3Q50 90.2 61.7 84.3" stroke="#f5e2ae" stroke-width=".5" fill="none" opacity=".7"/>');
    o.push('<path d="M61.6 62V84" stroke="#f0d9a0" stroke-width=".4" fill="none" opacity=".6"/>');
    /* dark thread binding */
    o.push('<path d="M37.2 54.6Q50 58.6 62.8 54.6L62.6 60.6Q50 65.2 37.4 60.6Z" fill="url(#' + u + '-th)"/>');
    o.push('<g fill="none" stroke="#8d7783" stroke-width=".35" opacity=".8">');
    for (i = 0; i < 12; i++) {
      bx = 38.6 + i * 2.1; by = 55.3 + 1.7 * Math.sin(Math.PI * (i + 0.5) / 12);
      o.push('<path d="M' + f(bx) + ' ' + f(by) + 'l1 2.6l1-2.6"/>');
    }
    o.push('</g>');
    o.push('<path d="M37.4 60.6Q50 65.2 62.6 60.6" stroke="#0e080c" stroke-width=".6" fill="none" opacity=".6"/>');
    o.push('<path d="M37.3 54.7Q50 58.7 62.7 54.7" stroke="#a48f99" stroke-width=".35" fill="none" opacity=".8"/>');
    return o.join('');
  } };

  /* ---------- 11: lip gloss ---------- */
  G[11] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g11';
    var tube = 'M35.6 40L35.6 81Q35.6 87.6 43 88.6Q50 89.6 57 88.6Q64.4 87.6 64.4 81L64.4 40Z';
    var gloss = 'M39.4 40L39.4 79.6Q39.4 84 45 84.8Q50 85.5 55 84.8Q60.6 84 60.6 79.6L60.6 40Z';
    return [
      '<defs>', shDef(u + '-sh'),
      lg(u + '-cap', 35, 0, 65, 0, [[0, '#8d91a6'], [0.1, '#eceef5'], [0.24, '#ffffff'], [0.42, '#c7cad8'], [0.7, '#8b8fa6'], [0.88, '#d5d8e4'], [1, '#9a9eb2']]),
      lg(u + '-capv', 0, 8, 0, 42, [[0, '#fff', 0.35], [0.15, '#fff', 0], [0.85, '#2c2545', 0], [1, '#2c2545', 0.35]]),
      lg(u + '-top', 37, 6, 63, 12, [[0, '#ffffff'], [1, '#c4c7d6']]),
      lg(u + '-gl', 35.6, 0, 64.4, 0, [[0, '#fff', 0.75], [0.07, '#fff', 0.28], [0.2, '#fff', 0.12], [0.8, '#fff', 0.1], [0.94, '#e9dcff', 0.3], [1, '#fff', 0.6]]),
      lg(u + '-pk', 39.4, 0, 60.6, 0, [[0, '#d95f8d'], [0.14, '#ffa9c6'], [0.36, '#f887ae'], [0.7, '#e7648f'], [0.9, '#c94878'], [1, '#e77aa2']]),
      lg(u + '-pkv', 0, 40, 0, 86, [[0, '#8f2452', 0.4], [0.12, '#8f2452', 0], [0.8, '#fff', 0], [1, '#ffd3e2', 0.45]]),
      '</defs>',
      shEl(u + '-sh', 51, 88.6, 21, 4.2),
      /* clear tube */
      '<path d="' + tube + '" fill="#efe6ff" opacity=".2"/>',
      '<path d="' + gloss + '" fill="url(#' + u + '-pk)"/>',
      '<path d="' + gloss + '" fill="url(#' + u + '-pkv)"/>',
      /* wand + applicator seen through the gloss */
      '<path d="M48.9 40H51.1V70C53.2 71.4 53.8 75 53 78.6C52.4 81 47.6 81 47 78.6C46.2 75 46.8 71.4 48.9 70Z" fill="#b23a6b" opacity=".42"/>',
      '<path d="M49.3 41V69" stroke="#ffd0e0" stroke-width=".4" opacity=".6" fill="none"/>',
      /* tiny bubbles */
      '<circle cx="56.6" cy="52" r=".8" fill="#fff" opacity=".55"/><circle cx="44.2" cy="76" r=".6" fill="#fff" opacity=".5"/><circle cx="55" cy="66.5" r=".5" fill="#fff" opacity=".45"/>',
      '<path d="' + tube + '" fill="url(#' + u + '-gl)"/>',
      '<path d="' + tube + '" fill="none" stroke="#fff" stroke-width=".55" opacity=".75"/>',
      /* thick base refraction */
      '<path d="M38.4 85.4Q50 88.8 61.6 85.4" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".8"/>',
      '<path d="M40.4 82.4Q50 85 59.6 82.4" fill="none" stroke="#ffe3ee" stroke-width=".5" stroke-linecap="round" opacity=".7"/>',
      /* highlights */
      '<rect x="41.2" y="44.5" width="2.5" height="35" rx="1.25" fill="#fff" opacity=".8"/>',
      '<rect x="45" y="46" width=".8" height="24" rx=".4" fill="#fff" opacity=".45"/>',
      '<rect x="57.6" y="45" width="1.1" height="33" rx=".55" fill="#fff" opacity=".3"/>',
      '<rect x="36.4" y="42" width=".9" height="40" rx=".45" fill="#fff" opacity=".7"/>',
      /* cap */
      '<path d="M35 9.6L35 39.6Q50 44 65 39.6L65 9.6Z" fill="url(#' + u + '-cap)"/>',
      '<path d="M35 9.6L35 39.6Q50 44 65 39.6L65 9.6Z" fill="url(#' + u + '-capv)"/>',
      '<path d="M35 39.6Q50 44 65 39.6" fill="none" stroke="#4b4563" stroke-width=".7" opacity=".55"/>',
      '<path d="M35 35.4Q50 39.8 65 35.4" fill="none" stroke="#5c5a74" stroke-width=".45" opacity=".5"/>',
      '<path d="M35 36.2Q50 40.6 65 36.2" fill="none" stroke="#fff" stroke-width=".4" opacity=".7"/>',
      '<ellipse cx="50" cy="9.6" rx="15" ry="3.6" fill="url(#' + u + '-top)"/>',
      '<ellipse cx="50" cy="9.6" rx="15" ry="3.6" fill="none" stroke="#fff" stroke-width=".5" opacity=".9"/>',
      '<ellipse cx="50" cy="9.7" rx="11" ry="2.3" fill="none" stroke="#a9adc0" stroke-width=".35" opacity=".7"/>',
      '<rect x="39.2" y="14" width="2.6" height="20" rx="1.3" fill="#fff" opacity=".85"/>'
    ].join('');
  } };

  /* ---------- 12: pocket hand-sanitizer mist ---------- */
  G[12] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g12';
    return [
      '<defs>', shDef(u + '-sh'),
      lg(u + '-side', 64, 0, 75, 0, [[0, '#7fbfa8'], [0.6, '#5f9f8b'], [1, '#9fd6c2']]),
      lg(u + '-fr', 27, 0, 69, 0, [[0, '#a5dcc8'], [0.1, '#dff6ec'], [0.3, '#c5ecdd'], [0.75, '#a3d9c5'], [1, '#86c4ae']]),
      lg(u + '-liq', 27, 0, 69, 0, [[0, '#7fcfb4'], [0.14, '#b9eedb'], [0.4, '#98dfc6'], [0.8, '#74c3a8'], [1, '#5fae94']]),
      lg(u + '-liqv', 0, 42, 0, 88, [[0, '#fff', 0.25], [0.15, '#fff', 0], [0.75, '#2d7a63', 0], [1, '#2d7a63', 0.35]]),
      lg(u + '-hd', 33, 0, 63, 0, [[0, '#d8d3e6'], [0.14, '#ffffff'], [0.55, '#f3f1f8'], [1, '#c4bdd6']]),
      lg(u + '-hds', 61, 0, 69, 0, [[0, '#b5adc9'], [1, '#d5cfe2']]),
      lg(u + '-lab', 34, 0, 62, 0, [[0, '#f1ecdf'], [0.2, '#fffdf7'], [1, '#ece5d6']]),
      '<clipPath id="' + u + '-c"><rect x="27" y="30" width="42" height="58" rx="8"/></clipPath>',
      '</defs>',
      shEl(u + '-sh', 52, 88.4, 30, 4.6),
      /* side thickness (3/4 view) */
      '<rect x="33" y="29.2" width="42" height="58" rx="8" fill="url(#' + u + '-side)"/>',
      '<path d="M73.6 37V80" stroke="#d9f5ea" stroke-width=".7" stroke-linecap="round" opacity=".7" fill="none"/>',
      /* sprayer: collar + flat head */
      '<path d="M40 24H64V31H40Z" fill="#aaa2c0"/>',
      '<rect x="38" y="23.6" width="20" height="7.4" rx="1" fill="url(#' + u + '-hd)"/>',
      '<path d="M38 28.4H58" stroke="#b9b2cc" stroke-width=".4" opacity=".8"/>',
      '<path d="M40 8.2H67Q69 8.2 69 10.2V22.4Q69 24.4 67 24.4H40Z" fill="url(#' + u + '-hds)"/>',
      '<rect x="33" y="9" width="30" height="15.4" rx="2.6" fill="url(#' + u + '-hd)"/>',
      '<path d="M35.6 9L40.6 8.2H67Q68.4 8.2 68.8 9.2L63 10Q62.4 9 60.4 9Z" fill="#fff"/>',
      '<rect x="33" y="9" width="30" height="15.4" rx="2.6" fill="none" stroke="#fff" stroke-width=".5" opacity=".9"/>',
      '<path d="M34 21.6Q34 23.8 36 23.9H60Q62 23.8 62 21.6" fill="none" stroke="#a9a1c0" stroke-width=".5" opacity=".7"/>',
      /* nozzle */
      '<ellipse cx="48" cy="16.4" rx="3.4" ry="3" fill="#d9d4e6"/>',
      '<ellipse cx="48" cy="16.4" rx="3.4" ry="3" fill="none" stroke="#a69ebe" stroke-width=".45"/>',
      '<circle cx="48" cy="16.4" r="1" fill="#6f6788"/>',
      '<path d="M45.4 15Q46.6 13.7 48.4 13.7" stroke="#fff" stroke-width=".5" fill="none" stroke-linecap="round"/>',
      '<rect x="35" y="11" width="1.6" height="10.4" rx=".8" fill="#fff" opacity=".9"/>',
      /* front body */
      '<rect x="27" y="30" width="42" height="58" rx="8" fill="url(#' + u + '-fr)" opacity=".8"/>',
      '<g clip-path="url(#' + u + '-c)">',
      '<rect x="27" y="40.5" width="42" height="48" fill="url(#' + u + '-liq)" opacity=".92"/>',
      '<rect x="27" y="40.5" width="42" height="48" fill="url(#' + u + '-liqv)"/>',
      '<ellipse cx="48" cy="40.5" rx="21" ry="1.4" fill="#e9fff7" opacity=".85"/>',
      /* dip tube */
      '<path d="M47.4 30V83.5" stroke="#fff" stroke-width="1.5" opacity=".45" fill="none"/>',
      '<path d="M48.6 30V83.5" stroke="#4d9a82" stroke-width=".35" opacity=".5" fill="none"/>',
      /* thick base */
      '<path d="M30 84Q48 86.8 66 84" stroke="#eafff7" stroke-width=".7" fill="none" opacity=".8"/>',
      '</g>',
      /* blank label */
      '<rect x="34" y="50" width="28" height="26" rx="2.4" fill="url(#' + u + '-lab)" opacity=".96"/>',
      '<rect x="35.4" y="51.4" width="25.2" height="23.2" rx="1.6" fill="none" stroke="#b8cfc3" stroke-width=".35"/>',
      '<circle cx="48" cy="57.6" r="2.5" fill="none" stroke="#8fbfaa" stroke-width=".6"/>',
      '<path d="M48 56C49.3 57 49.3 58.2 48 59.2C46.7 58.2 46.7 57 48 56Z" fill="#8fbfaa"/>',
      '<path d="M40.4 64.4H55.6" stroke="#7fae9a" stroke-width="1.1" stroke-linecap="round"/>',
      '<path d="M42 67.8H54M43.6 70.6H52.4" stroke="#b3c9bf" stroke-width=".6" stroke-linecap="round"/>',
      /* glossy plastic highlights */
      '<path d="M30.6 40V79" stroke="#fff" stroke-width="1.9" stroke-linecap="round" opacity=".75" fill="none"/>',
      '<path d="M33.6 43V56" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".5" fill="none"/>',
      '<path d="M30 36.4Q31 32.8 35 32.2H45" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".85" fill="none"/>',
      '<path d="M65.8 40V80" stroke="#effff9" stroke-width=".8" stroke-linecap="round" opacity=".45" fill="none"/>',
      '<rect x="27" y="30" width="42" height="58" rx="8" fill="none" stroke="#e6fbf3" stroke-width=".5" opacity=".8"/>'
    ].join('');
  } };

  /* ---------- 13: little white bunny figure ---------- */
  G[13] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g13';
    var W = 'fill="url(#' + u + '-w)"';
    return [
      '<defs>', shDef(u + '-sh'),
      rgb(u + '-w', 0.34, 0.28, 0.85, [[0, '#ffffff'], [0.45, '#f7f4fb'], [0.72, '#e2daf0'], [0.9, '#c3b7dc'], [1, '#a99bc8']]),
      lg(u + '-ear', 0, 6, 0, 36, [[0, '#f9d3dc'], [1, '#eeb4c4']]),
      lg(u + '-sc', 30, 58, 70, 70, [[0, '#dccbf6'], [0.45, '#c4abec'], [1, '#9d7fd0']]),
      lg(u + '-sc2', 57, 64, 70, 80, [[0, '#b89be4'], [1, '#9274c6']]),
      rgb(u + '-ch', 0.5, 0.5, 0.5, [[0, '#f59db4', 0.7], [1, '#f59db4', 0]]),
      blur(u + '-bl', 1.4),
      '</defs>',
      shEl(u + '-sh', 51, 88.4, 26, 4.4),
      /* ears */
      '<g transform="rotate(-7 41 30)"><ellipse cx="41" cy="20.5" rx="6.6" ry="15" ' + W + '/>',
      '<ellipse cx="41.3" cy="21.5" rx="3" ry="10.5" fill="url(#' + u + '-ear)"/>',
      '<path d="M36.6 13C37 9.6 38.6 7.6 40.4 7" stroke="#fff" stroke-width="1" stroke-linecap="round" fill="none" opacity=".9"/></g>',
      '<g transform="rotate(8 59 30)"><ellipse cx="59" cy="20.5" rx="6.6" ry="15" ' + W + '/>',
      '<ellipse cx="59.3" cy="21.5" rx="3" ry="10.5" fill="url(#' + u + '-ear)"/>',
      '<path d="M54.6 13C55 9.6 56.6 7.6 58.4 7" stroke="#fff" stroke-width="1" stroke-linecap="round" fill="none" opacity=".9"/></g>',
      /* feet */
      '<ellipse cx="40.5" cy="85.2" rx="8.4" ry="4.2" ' + W + '/>',
      '<ellipse cx="59.5" cy="85.2" rx="8.4" ry="4.2" ' + W + '/>',
      /* body */
      '<ellipse cx="50" cy="72.5" rx="17.5" ry="15" ' + W + '/>',
      '<path d="M41 84.4Q50 81.6 59 84.4" stroke="#9c8fbb" stroke-width=".5" fill="none" opacity=".45"/>',
      /* arms */
      '<ellipse cx="34.6" cy="71.5" rx="4.6" ry="7.4" transform="rotate(14 34.6 71.5)" ' + W + '/>',
      '<ellipse cx="65.4" cy="71.5" rx="4.6" ry="7.4" transform="rotate(-14 65.4 71.5)" ' + W + '/>',
      /* neck occlusion */
      '<ellipse cx="50" cy="62.5" rx="17" ry="4.6" fill="#7b6aa6" opacity=".5" filter="url(#' + u + '-bl)"/>',
      /* scarf */
      '<path d="M58.4 65.6L66.4 63.2Q69.4 70.6 69.8 78.4L61.4 80.4Q61.6 72.6 58.4 65.6Z" fill="url(#' + u + '-sc2)"/>',
      '<path d="M62.2 79.6l.3 2.6M64.4 79.2l.4 2.6M66.6 78.8l.4 2.6M68.6 78.4l.5 2.4" stroke="#a487d6" stroke-width=".8" stroke-linecap="round" fill="none"/>',
      '<path d="M61.6 69.2L67.6 67.6M62.6 73.4L68.6 72M62.4 77.4L69.2 75.8" stroke="#dccdf6" stroke-width=".5" opacity=".7" fill="none"/>',
      '<path d="M30.4 59.4Q50 70 69.6 59.4Q71.4 62.6 70 66Q50 77.4 30 66Q28.6 62.6 30.4 59.4Z" fill="url(#' + u + '-sc)"/>',
      '<path d="M31.6 61.6Q50 72 68.4 61.6" stroke="#efe5fd" stroke-width=".6" fill="none" opacity=".8"/>',
      '<path d="M30.8 64.6Q50 75.6 69.2 64.6" stroke="#8e70c2" stroke-width=".5" fill="none" opacity=".55"/>',
      '<path d="M57 67.4Q60.4 64.6 64.6 64.8Q65.6 67.6 63 70.6Q59.4 71 57 67.4Z" fill="#b697e4"/>',
      '<path d="M58.4 67.2Q60.8 65.6 63.4 65.8" stroke="#e7dbfa" stroke-width=".5" fill="none" stroke-linecap="round"/>',
      /* head */
      '<ellipse cx="50" cy="45.5" rx="23.5" ry="19.5" ' + W + '/>',
      '<ellipse cx="50" cy="45.5" rx="23.5" ry="19.5" fill="none" stroke="#fff" stroke-width=".45" opacity=".7"/>',
      /* cheeks */
      '<ellipse cx="35.4" cy="51.6" rx="5" ry="3.2" fill="url(#' + u + '-ch)"/>',
      '<ellipse cx="64.6" cy="51.6" rx="5" ry="3.2" fill="url(#' + u + '-ch)"/>',
      /* face */
      '<ellipse cx="41" cy="46.6" rx="1.9" ry="2.2" fill="#3b2d4d"/><circle cx="40.4" cy="45.8" r=".65" fill="#fff"/>',
      '<ellipse cx="59" cy="46.6" rx="1.9" ry="2.2" fill="#3b2d4d"/><circle cx="58.4" cy="45.8" r=".65" fill="#fff"/>',
      '<path d="M48.3 50.2Q50 49.4 51.7 50.2Q51.4 52 50 52.4Q48.6 52 48.3 50.2Z" fill="#e88fa6"/>',
      '<path d="M50 52.4V53.6M47.4 54.2Q50 56.6 52.6 54.2" stroke="#7a6388" stroke-width=".65" stroke-linecap="round" fill="none"/>',
      /* glossy ceramic highlights */
      '<ellipse cx="37.6" cy="34.6" rx="7.4" ry="3.4" transform="rotate(-32 37.6 34.6)" fill="#fff" opacity=".95"/>',
      '<circle cx="46.6" cy="29.4" r="1.1" fill="#fff" opacity=".9"/>',
      '<ellipse cx="43" cy="76" rx="2.2" ry="4" transform="rotate(18 43 76)" fill="#fff" opacity=".8"/>',
      '<path d="M70.4 52Q69 58 64 61.6" stroke="#fff" stroke-width=".8" stroke-linecap="round" fill="none" opacity=".55"/>',
      '<path d="M35 83.4Q38 81.8 41.6 82" stroke="#fff" stroke-width=".7" stroke-linecap="round" fill="none" opacity=".8"/>'
    ].join('');
  } };

  /* ---------- 14: bag charm ---------- */
  G[14] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g14', o = [], i;
    function chain(x0, y0, x1, y1) {
      var dx = x1 - x0, dy = y1 - y0, d = Math.sqrt(dx * dx + dy * dy), n = Math.max(2, Math.round(d / 2.9)), s = '';
      var ang = Math.atan2(dy, dx) * 180 / Math.PI, ux = dx / d, uy = dy / d;
      for (var j = 0; j < n; j++) {
        var cx = x0 + dx * (j + 0.5) / n, cy = y0 + dy * (j + 0.5) / n;
        if (j % 2 === 0) {
          s += '<ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="2.1" ry="1.35" transform="rotate(' + f(ang) + ' ' + f(cx) + ' ' + f(cy) + ')" fill="none" stroke="#6f7389" stroke-width="1.15"/>' +
            '<ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="2.1" ry="1.35" transform="rotate(' + f(ang) + ' ' + f(cx) + ' ' + f(cy) + ')" fill="none" stroke="#f1f2f8" stroke-width=".65"/>';
        } else {
          s += '<path d="M' + f(cx - ux * 1.9) + ' ' + f(cy - uy * 1.9) + 'L' + f(cx + ux * 1.9) + ' ' + f(cy + uy * 1.9) + '" stroke="#6f7389" stroke-width="1.5" stroke-linecap="round"/>' +
            '<path d="M' + f(cx - ux * 1.8) + ' ' + f(cy - uy * 1.8) + 'L' + f(cx + ux * 1.8) + ' ' + f(cy + uy * 1.8) + '" stroke="#ffffff" stroke-width=".7" stroke-linecap="round"/>';
        }
      }
      return s;
    }
    function star(cx, cy, R, r, rot) {
      var p = [], s = '', j;
      for (j = 0; j < 10; j++) {
        var a = rot + j * Math.PI / 5, rr = j % 2 ? r : R;
        p.push([cx + rr * Math.sin(a), cy - rr * Math.cos(a)]);
      }
      for (j = 0; j < 10; j++) {
        var p1 = p[j], p2 = p[(j + 1) % 10];
        var mx = (p1[0] + p2[0]) / 2 - cx, my = (p1[1] + p2[1]) / 2 - cy, ml = Math.sqrt(mx * mx + my * my);
        /* facet normal ~ perpendicular to the edge, pointing outwards */
        var ex = p2[0] - p1[0], ey = p2[1] - p1[1], el = Math.sqrt(ex * ex + ey * ey);
        var nx = ey / el, ny = -ex / el;
        if (nx * mx + ny * my < 0) { nx = -nx; ny = -ny; }
        var b = (nx * -0.6 + ny * -0.8 + 1) / 2 + ml * 0;
        s += '<path d="M' + f(cx) + ' ' + f(cy) + 'L' + f(p1[0]) + ' ' + f(p1[1]) + 'L' + f(p2[0]) + ' ' + f(p2[1]) + 'Z" fill="' +
          mix([112, 116, 140], [255, 255, 255], Math.pow(b, 0.8)) + '" stroke="' + mix([112, 116, 140], [255, 255, 255], Math.pow(b, 0.8)) + '" stroke-width=".25" stroke-linejoin="round"/>';
      }
      var out = 'M';
      for (j = 0; j < 10; j++) out += f(p[j][0]) + ' ' + f(p[j][1]) + (j < 9 ? 'L' : 'Z');
      return s + '<path d="' + out + '" fill="none" stroke="#f6f7fb" stroke-width=".45" stroke-linejoin="round" opacity=".85"/>';
    }
    var heart = 'M51 87C39 80.4 30.6 72 30.4 62.6C30.2 55 35.6 50.4 41.6 50.6C45.6 50.8 49 53 51 56.6C53 53 56.4 50.8 60.4 50.6C66.4 50.4 71.8 55 71.6 62.6C71.4 72 63 80.4 51 87Z';
    var beads = [[41.6, 41, 3], [36.6, 46.4, 3.2], [32, 52.4, 3.4], [28, 59, 3.6], [24.8, 66.4, 3.8], [22.6, 74.6, 4.1]];
    o.push('<defs>',
      rgb(u + '-p', 0.35, 0.3, 0.75, [[0, '#ffffff'], [0.3, '#fff6f3'], [0.58, '#f3e2e8'], [0.82, '#d3c3df'], [1, '#aa9bc6']]),
      rg(u + '-hp', 51, 66, 30, [[0, '#ffffff'], [0.3, '#fff5f2'], [0.6, '#f4e1e7'], [0.85, '#d4c3e0'], [1, '#a999c6']], 41, 57),
      rg(u + '-ir1', 62, 74, 14, [[0, '#ffc2dc', 0.6], [1, '#ffc2dc', 0]]),
      rg(u + '-ir2', 40, 72, 12, [[0, '#c4e0ff', 0.5], [1, '#c4e0ff', 0]]),
      lg(u + '-s', 38, 4, 62, 28, [[0, '#ffffff'], [0.3, '#dfe1ea'], [0.55, '#9a9db2'], [0.75, '#eceef4'], [1, '#8d91a8']]),
      lg(u + '-s2', 44, 0, 56, 0, [[0, '#8f93a8'], [0.3, '#ffffff'], [0.7, '#b9bccb'], [1, '#7f8399']]),
      '<filter id="' + u + '-ds" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.7"/><feOffset dx="1.6" dy="2.8"/>' +
      '<feComponentTransfer><feFuncA type="linear" slope=".5"/></feComponentTransfer><feFlood flood-color="#1a1030" result="c"/><feComposite in="c" in2="SourceAlpha" operator="in"/></filter>',
      '<filter id="' + u + '-sd" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.7" result="b"/><feOffset in="b" dx="1.6" dy="2.8" result="o"/>' +
      '<feFlood flood-color="#1a1030" flood-opacity=".5"/><feComposite in2="o" operator="in" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="SourceGraphic"/></feMerge></filter>',
      blur(u + '-bl', 1.2),
      '<clipPath id="' + u + '-hc"><path d="' + heart + '"/></clipPath>',
      '</defs>');
    o.push('<g filter="url(#' + u + '-sd)">');
    /* chains */
    o.push(chain(47, 38, 43, 39.6));
    o.push(chain(55.4, 37.4, 74.6, 43.6));
    o.push(chain(50.6, 39.6, 51, 50.6));
    /* bead strand */
    for (i = 0; i < beads.length; i++) {
      o.push('<circle cx="' + beads[i][0] + '" cy="' + beads[i][1] + '" r="' + beads[i][2] + '" fill="url(#' + u + '-p)"/>');
      o.push('<circle cx="' + f(beads[i][0] - beads[i][2] * 0.35) + '" cy="' + f(beads[i][1] - beads[i][2] * 0.4) + '" r="' + f(beads[i][2] * 0.28) + '" fill="#fff"/>');
    }
    o.push('<circle cx="21.6" cy="81.6" r="2" fill="url(#' + u + '-s)"/><circle cx="21" cy="81" r=".6" fill="#fff"/>');
    /* lobster clasp */
    o.push('<path fill-rule="evenodd" d="M50 3.6C58.4 3.6 62 10.4 61 17.4C60.2 23.2 56 27 50 27C44 27 39.8 23.2 39 17.4C38 10.4 41.6 3.6 50 3.6ZM50 8C45 8 43 12.4 43.6 17C44.2 20.6 46.4 22.8 50 22.8C53.6 22.8 55.8 20.6 56.4 17C57 12.4 55 8 50 8Z" fill="url(#' + u + '-s)"/>');
    o.push('<path d="M41.4 10.6C43 6.8 46 5 50 5" stroke="#fff" stroke-width=".9" stroke-linecap="round" fill="none" opacity=".95"/>');
    o.push('<path d="M57.6 20.6C56.2 23.4 53.6 25.2 50.4 25.4" stroke="#fff" stroke-width=".6" stroke-linecap="round" fill="none" opacity=".7"/>');
    o.push('<path d="M54.6 9.4L57.4 6.2" stroke="#676b82" stroke-width=".55" stroke-linecap="round" fill="none"/>');
    /* trigger lever */
    o.push('<path d="M60.6 14.4Q64.8 15 64.6 18.4Q64.4 21 61 21.4Z" fill="url(#' + u + '-s2)"/><path d="M61.6 15.8Q63.6 16.4 63.5 18.2" stroke="#fff" stroke-width=".5" fill="none" stroke-linecap="round"/>');
    /* swivel + jump ring */
    o.push('<rect x="46.6" y="26.4" width="6.8" height="4.4" rx="1.2" fill="url(#' + u + '-s2)"/>');
    o.push('<path d="M46.8 28.6H53.2" stroke="#666a82" stroke-width=".4" opacity=".7"/>');
    o.push('<ellipse cx="50.6" cy="35" rx="5.6" ry="4.8" fill="none" stroke="#72768c" stroke-width="2.1"/>');
    o.push('<ellipse cx="50.6" cy="35" rx="5.6" ry="4.8" fill="none" stroke="url(#' + u + '-s)" stroke-width="1.5"/>');
    o.push('<path d="M45.8 33Q47 30.8 50 30.6" stroke="#fff" stroke-width=".6" fill="none" stroke-linecap="round"/>');
    /* star */
    o.push('<circle cx="76.6" cy="45.2" r="1.9" fill="none" stroke="#72768c" stroke-width="1.2"/><circle cx="76.6" cy="45.2" r="1.9" fill="none" stroke="#f3f4f9" stroke-width=".7"/>');
    o.push(star(79, 57, 11, 4.8, 0.16));
    /* heart */
    o.push('<circle cx="51" cy="52.4" r="2.2" fill="none" stroke="#72768c" stroke-width="1.3"/><circle cx="51" cy="52.4" r="2.2" fill="none" stroke="#f3f4f9" stroke-width=".8"/>');
    o.push('<path d="' + heart + '" fill="url(#' + u + '-hp)"/>');
    o.push('<g clip-path="url(#' + u + '-hc)">');
    o.push('<circle cx="62" cy="74" r="14" fill="url(#' + u + '-ir1)"/><circle cx="40" cy="72" r="12" fill="url(#' + u + '-ir2)"/>');
    o.push('<path d="M68.6 66C66 74 59 80.6 51.4 85" stroke="#fff" stroke-width="2" fill="none" opacity=".5" filter="url(#' + u + '-bl)"/>');
    o.push('<path d="M51 57.6Q51.6 61 50.6 64" stroke="#b9a8cf" stroke-width="1.6" fill="none" opacity=".45" filter="url(#' + u + '-bl)" stroke-linecap="round"/>');
    o.push('</g>');
    o.push('<ellipse cx="39.4" cy="58.4" rx="5.4" ry="3" transform="rotate(-38 39.4 58.4)" fill="#fff" opacity=".95"/>');
    o.push('<ellipse cx="59.4" cy="56.2" rx="3" ry="1.6" transform="rotate(-30 59.4 56.2)" fill="#fff" opacity=".85"/>');
    o.push('<circle cx="35.4" cy="65.6" r="1" fill="#fff" opacity=".8"/>');
    o.push('<path d="' + heart + '" fill="none" stroke="#fff" stroke-width=".4" opacity=".6"/>');
    o.push('</g>');
    return o.join('');
  } };

  /* ---------- 15: blind box ---------- */
  G[15] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g15';
    var q = 'M33 37C33 22 43 14 53 14C64 14 71 22 71 32C71 45 53 44 53 59';
    return [
      '<defs>', shDef(u + '-sh'),
      lg(u + '-f', 0, 0, 100, 100, [[0, '#e9dbfd'], [0.55, '#dcc4f6'], [1, '#f3bfdc']]),
      lg(u + '-r', 0, 0, 100, 100, [[0, '#b99ee2'], [1, '#c78fc4']]),
      lg(u + '-t', 0, 100, 100, 0, [[0, '#fbf5ff'], [1, '#e6d6fa']]),
      lg(u + '-gl', 0, 0, 100, 0, [[0, '#fff', 0], [0.45, '#fff', 0.28], [0.55, '#fff', 0.28], [1, '#fff', 0]]),
      '<clipPath id="' + u + '-fc"><rect width="100" height="100"/></clipPath>',
      '</defs>',
      shEl(u + '-sh', 54, 86.5, 45, 7),
      /* right (shaded) face */
      '<g transform="matrix(.30 -.10 0 .46 58 43)">',
      '<rect width="100" height="100" fill="url(#' + u + '-r)"/>',
      '<g fill="#f6e4fb" opacity=".5"><circle cx="22" cy="34" r="5"/><circle cx="62" cy="28" r="5"/><circle cx="42" cy="54" r="5"/><circle cx="82" cy="50" r="5"/><circle cx="22" cy="76" r="5"/><circle cx="62" cy="80" r="5"/></g>',
      '<rect x="0" y="86" width="100" height="14" fill="#7b5aa8" opacity=".25"/>',
      /* tear-strip pull tab folding over the edge */
      '<path d="M40 0H60V8Q60 15 50 15Q40 15 40 8Z" fill="#f3bcd6"/>',
      '<path d="M40 0V8Q40 15 50 15Q60 15 60 8V0" fill="none" stroke="#b182b8" stroke-width="1.6" stroke-dasharray="3 2.4"/>',
      '</g>',
      /* front face */
      '<g transform="matrix(.46 .09 0 .46 12 34)" clip-path="url(#' + u + '-fc)">',
      '<rect width="100" height="100" fill="url(#' + u + '-f)"/>',
      '<path d="M0 84Q8 74 17 82Q25 70 36 80Q46 68 56 80Q66 70 76 80Q86 72 100 84V100H0Z" fill="#fff8fd" opacity=".75"/>',
      '<g fill="#fff" opacity=".85"><path d="M14 16l1.8 4.6 4.6 1.8-4.6 1.8-1.8 4.6-1.8-4.6-4.6-1.8 4.6-1.8Z"/><path d="M86 52l1.5 3.8 3.8 1.5-3.8 1.5-1.5 3.8-1.5-3.8-3.8-1.5 3.8-1.5Z"/><circle cx="84" cy="16" r="2.2"/><circle cx="18" cy="56" r="1.8"/><circle cx="24" cy="44" r="1.1"/></g>',
      /* question mark (shape) */
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round">',
      '<path d="' + q + '" stroke="#8d68c4" stroke-width="13" opacity=".45" transform="translate(2.4 2.6)"/>',
      '<path d="' + q + '" stroke="#ffffff" stroke-width="13"/>',
      '<path d="M36.4 30C38.4 22.6 44.6 18.6 50.6 18" stroke="#f1e4ff" stroke-width="2.2"/>',
      '</g>',
      '<circle cx="55.4" cy="77.8" r="7.6" fill="#8d68c4" opacity=".45"/><circle cx="53" cy="75.2" r="7.6" fill="#fff"/>',
      /* sheen */
      '<rect x="-30" y="-20" width="46" height="160" fill="url(#' + u + '-gl)" transform="rotate(24 50 50) translate(20 0) scale(1 1)"/>',
      '<rect x="0" y="90" width="100" height="10" fill="#8a66b8" opacity=".16"/>',
      '</g>',
      /* top face */
      '<g transform="matrix(.46 .09 .30 -.10 12 34)">',
      '<rect width="100" height="100" fill="url(#' + u + '-t)"/>',
      '<rect x="0" y="40" width="100" height="20" fill="#f8cfe3"/>',
      '<path d="M0 40H100M0 60H100" stroke="#a585cf" stroke-width="1.6" stroke-dasharray="3.5 3" fill="none"/>',
      '<path d="M8 50H92" stroke="#fff" stroke-width="2" opacity=".6" stroke-dasharray="1 6" stroke-linecap="round" fill="none"/>',
      '</g>',
      /* edges: light rims + crease */
      '<path d="M12 34L42 24L88 33" fill="none" stroke="#fff" stroke-width=".5" opacity=".9" stroke-linejoin="round"/>',
      '<path d="M12 34L58 43L88 33" fill="none" stroke="#fff" stroke-width=".7" opacity=".95" stroke-linejoin="round"/>',
      '<path d="M58 43V89" stroke="#fff" stroke-width=".6" opacity=".75" fill="none"/>',
      '<path d="M12 34V80" stroke="#fff" stroke-width=".5" opacity=".8" fill="none"/>',
      '<path d="M88 33V79" stroke="#e8d3f6" stroke-width=".4" opacity=".7" fill="none"/>',
      '<path d="M12 80L58 89L88 79" fill="none" stroke="#6a4b98" stroke-width=".5" opacity=".5" stroke-linejoin="round"/>'
    ].join('');
  } };

  /* ---------- 16: slow-rise squishy bun ---------- */
  G[16] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g16';
    var body = 'M50 25C71 25 86 40 89.6 60C91.6 71 90.4 79 84 83.6C76 88.6 64 89 50 89C36 89 24 88.6 16 83.6C9.6 79 8.4 71 10.4 60C14 40 29 25 50 25Z';
    return [
      '<defs>', shDef(u + '-sh'),
      rg(u + '-b', 48, 56, 50, [[0, '#fffaf5'], [0.4, '#ffe9df'], [0.7, '#fcd0c8'], [0.9, '#eeaeb0'], [1, '#d7929f']], 34, 36),
      lg(u + '-ao', 0, 70, 0, 90, [[0, '#b0647c', 0], [1, '#a2587a', 0.5]]),
      rgb(u + '-ch', 0.5, 0.5, 0.5, [[0, '#f78ba2', 0.65], [1, '#f78ba2', 0]]),
      blur(u + '-bl', 3), blur(u + '-bs', 1),
      '<clipPath id="' + u + '-c"><path d="' + body + '"/></clipPath>',
      '</defs>',
      shEl(u + '-sh', 51, 88.6, 42, 5.4),
      '<path d="' + body + '" fill="url(#' + u + '-b)"/>',
      '<g clip-path="url(#' + u + '-c)">',
      '<path d="' + body + '" fill="url(#' + u + '-ao)"/>',
      /* matte, diffuse highlight */
      '<ellipse cx="34" cy="43" rx="17" ry="10" transform="rotate(-34 34 43)" fill="#fff" opacity=".75" filter="url(#' + u + '-bl)"/>',
      '<path d="M88 62C87 72 82 80 72 84" stroke="#ffe9ee" stroke-width="3" fill="none" opacity=".5" filter="url(#' + u + '-bl)" stroke-linecap="round"/>',
      /* squash creases where it rests */
      '<path d="M13 74Q17 81 25 83.4" stroke="#c9828f" stroke-width="1.6" fill="none" opacity=".5" filter="url(#' + u + '-bs)" stroke-linecap="round"/>',
      '<path d="M87 74Q83 81 75 83.4" stroke="#c9828f" stroke-width="1.6" fill="none" opacity=".5" filter="url(#' + u + '-bs)" stroke-linecap="round"/>',
      '</g>',
      /* bun pleats on top */
      '<g fill="none" stroke-linecap="round">',
      '<path d="M50 27.6Q50.6 32 49.6 36.6M44 28.6Q47 32 48.4 35.6M56 28.6Q53.6 32 51.4 35.6M38.6 31.4Q43.6 33.4 47.2 36.6M61.4 31.4Q57 33.6 53 37" stroke="#d98f99" stroke-width="1" opacity=".5"/>',
      '<path d="M51 27.8Q51.6 32 50.6 36.6M45 28.8Q48 32 49.4 35.6M57 28.6Q54.6 32 52.4 35.6M39.4 30.6Q44.6 32.6 48.2 35.8M62.2 31Q58 33 54 36.4" stroke="#fff" stroke-width=".6" opacity=".75"/>',
      '</g>',
      '<ellipse cx="50" cy="37.4" rx="2.6" ry="1.5" fill="#d98f99" opacity=".55"/>',
      /* sleepy face */
      '<ellipse cx="27.6" cy="68" rx="7" ry="4.4" fill="url(#' + u + '-ch)"/>',
      '<ellipse cx="72.4" cy="68" rx="7" ry="4.4" fill="url(#' + u + '-ch)"/>',
      '<g fill="none" stroke="#6d4658" stroke-linecap="round" stroke-linejoin="round">',
      '<path d="M33.6 61.4Q38 65.6 42.4 61.4M57.6 61.4Q62 65.6 66.4 61.4" stroke-width="1.6"/>',
      '<path d="M33.4 63.4l-1.5 1.3M66.6 63.4l1.5 1.3" stroke-width=".9"/>',
      '<path d="M47.4 66.4Q50 69 52.6 66.4" stroke-width="1.3"/>',
      '</g>',
      '<path d="' + body + '" fill="none" stroke="#fff3ee" stroke-width=".5" opacity=".65"/>'
    ].join('');
  } };

  /* ---------- 17: skincare ampoule (dropper bottle) ---------- */
  G[17] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g17';
    var bottle = 'M43 40L43 43.6C43 48 30.6 47.6 30.6 55.6L30.6 83Q30.6 88.4 36 88.4L64 88.4Q69.4 88.4 69.4 83L69.4 55.6C69.4 47.6 57 48 57 43.6L57 40Z';
    return [
      '<defs>', shDef(u + '-sh'),
      lg(u + '-g', 30.6, 0, 69.4, 0, [[0, '#7a4310'], [0.07, '#c47a22'], [0.2, '#eaa94a'], [0.32, '#cc8428'], [0.6, '#a45e16'], [0.84, '#7c430c'], [0.94, '#c07a2a'], [1, '#8a4c10']]),
      lg(u + '-gv', 0, 40, 0, 89, [[0, '#fff2cf', 0.3], [0.3, '#fff2cf', 0.14], [0.34, '#3d1c02', 0.12], [0.85, '#3d1c02', 0.05], [0.93, '#ffd58a', 0.35], [1, '#4a2404', 0.3]]),
      lg(u + '-lab', 32, 0, 68, 0, [[0, '#d9cdb4'], [0.16, '#fffaf0'], [0.5, '#f6efe0'], [0.86, '#ddd2bc'], [1, '#c4b79e']]),
      lg(u + '-col', 40.6, 0, 59.4, 0, [[0, '#8c90a6'], [0.16, '#ffffff'], [0.4, '#cfd2de'], [0.72, '#8f93a9'], [0.9, '#dfe1ea'], [1, '#9a9eb3']]),
      lg(u + '-bulb', 43, 0, 57, 0, [[0, '#cdc5dc'], [0.24, '#ffffff'], [0.6, '#f2eff7'], [1, '#b4aac8']]),
      lg(u + '-bulbv', 0, 9, 0, 34, [[0, '#fff', 0.3], [0.7, '#8d82a8', 0], [1, '#8d82a8', 0.35]]),
      '<clipPath id="' + u + '-c"><path d="' + bottle + '"/></clipPath>',
      '</defs>',
      shEl(u + '-sh', 52, 88.6, 27, 4.6),
      /* rubber bulb */
      '<path d="M43.4 35L43.4 21C43.4 12.6 46.6 9 50 9C53.4 9 56.6 12.6 56.6 21L56.6 35Z" fill="url(#' + u + '-bulb)"/>',
      '<path d="M43.4 35L43.4 21C43.4 12.6 46.6 9 50 9C53.4 9 56.6 12.6 56.6 21L56.6 35Z" fill="url(#' + u + '-bulbv)"/>',
      '<path d="M43.4 29.6Q50 31.6 56.6 29.6" stroke="#a399bb" stroke-width=".5" fill="none" opacity=".8"/>',
      '<path d="M43.4 30.5Q50 32.5 56.6 30.5" stroke="#fff" stroke-width=".4" fill="none" opacity=".8"/>',
      '<path d="M46 14.6Q45.4 18 45.4 27" stroke="#fff" stroke-width="1.3" stroke-linecap="round" fill="none" opacity=".95"/>',
      /* glass bottle */
      '<path d="' + bottle + '" fill="url(#' + u + '-g)"/>',
      '<g clip-path="url(#' + u + '-c)">',
      '<path d="' + bottle + '" fill="url(#' + u + '-gv)"/>',
      /* liquid surface */
      '<ellipse cx="50" cy="56.6" rx="19.4" ry="1.7" fill="#ffd992" opacity=".6"/>',
      '<path d="M30.6 56.6Q50 59.6 69.4 56.6" stroke="#5d2f06" stroke-width=".4" fill="none" opacity=".5"/>',
      /* glass pipette inside */
      '<path d="M47.8 40V79Q50 83 52.2 79V40" fill="#ffe2a6" opacity=".22"/>',
      '<path d="M47.8 40V79Q50 83 52.2 79" stroke="#ffe9bd" stroke-width=".5" fill="none" opacity=".65"/>',
      '<path d="M52.2 40V79" stroke="#5d2f06" stroke-width=".4" fill="none" opacity=".4"/>',
      /* thick glass base */
      '<path d="M32 84.6Q50 87.4 68 84.6" stroke="#ffdf9e" stroke-width=".9" fill="none" opacity=".85" stroke-linecap="round"/>',
      '</g>',
      /* blank cream label with abstract lines */
      '<path d="M30.6 61.4Q50 64 69.4 61.4V79.4Q50 82 30.6 79.4Z" fill="url(#' + u + '-lab)"/>',
      '<path d="M33 63.6Q50 65.8 67 63.6V77.4Q50 79.6 33 77.4Z" fill="none" stroke="#b9a98a" stroke-width=".3" opacity=".8"/>',
      '<path d="M41 68.2Q50 69 59 68.2" stroke="#7d6c4c" stroke-width="1.2" stroke-linecap="round" fill="none"/>',
      '<path d="M43.4 71.6Q50 72.2 56.6 71.6M45 74.4Q50 74.9 55 74.4" stroke="#a89878" stroke-width=".55" stroke-linecap="round" fill="none"/>',
      '<circle cx="50" cy="65.6" r=".8" fill="#a89878"/>',
      /* glass highlights */
      '<path d="M34.6 54.6V83" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55" fill="none"/>',
      '<path d="M37.6 53V60" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".5" fill="none"/>',
      '<path d="M33.4 54.6Q34 50.6 40.4 48.6" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".8" fill="none"/>',
      '<path d="M66.4 56V82" stroke="#ffd896" stroke-width=".7" stroke-linecap="round" opacity=".5" fill="none"/>',
      '<path d="' + bottle + '" fill="none" stroke="#f6c57a" stroke-width=".5" opacity=".75"/>',
      /* silver collar */
      '<path d="M40.6 34L40.6 41Q50 43.6 59.4 41L59.4 34Q50 31.6 40.6 34Z" fill="url(#' + u + '-col)"/>',
      '<path d="M40.6 34Q50 36.6 59.4 34" stroke="#fff" stroke-width=".45" fill="none" opacity=".9"/>',
      '<path d="M40.6 41Q50 43.6 59.4 41" stroke="#4e4a66" stroke-width=".5" fill="none" opacity=".6"/>',
      '<path d="M43.4 35.4V41.6M46 35.9V42.2M48.6 36.1V42.4M51.4 36.1V42.4M54 35.9V42.2M56.6 35.4V41.6" stroke="#6b6f86" stroke-width=".35" opacity=".55" fill="none"/>'
    ].join('');
  } };
})();

/* Day 9 override: the wax-covered clay is a sugared peach, matching the playable toy
   (wax-squish.js) on the December 9 gift card. */
(function () {
  var G = (window.GIFT_ITEMS = window.GIFT_ITEMS || {});
  G[9] = { w: 100, h: 100, draw: function (uid) {
    var u = uid || 'g9';
    var dots = '', seed = 11;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < 90; i++) {           // sugar crystals
      var a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 33;
      var x = 50 + Math.cos(a) * r * 1.02, y = 54 + Math.sin(a) * r * .9, pale = rnd() < .7;
      dots += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (.3 + rnd() * .45).toFixed(2) + '" fill="' + (pale ? '#fffaf0' : '#a2402c') +
        '" opacity="' + (pale ? .3 + rnd() * .5 : .12 + rnd() * .18).toFixed(2) + '"/>';
    }
    var body = 'M50 22c-6-5-19-4-27 6-9 11-9 30 0 44 8 13 19 17 27 18 8-1 19-5 27-18 9-14 9-33 0-44-8-10-21-11-27-6Z';
    function blush(cx, cy, rx, ry, o) {
      return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="url(#' + u + '-r)" opacity="' + o + '"/>';
    }
    return '<defs>' +
      '<radialGradient id="' + u + '-b" cx=".34" cy=".28" r=".85">' +
        '<stop offset="0" stop-color="#ffe6a6"/><stop offset=".3" stop-color="#fdcf6c"/>' +
        '<stop offset=".62" stop-color="#f6ac44"/><stop offset=".88" stop-color="#e98a35"/><stop offset="1" stop-color="#cf6c2c"/></radialGradient>' +
      '<radialGradient id="' + u + '-r" cx=".5" cy=".5" r=".5">' +
        '<stop offset="0" stop-color="#c23a56" stop-opacity=".95"/><stop offset=".5" stop-color="#de5a66" stop-opacity=".7"/>' +
        '<stop offset="1" stop-color="#f07a5e" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + u + '-o" cx=".42" cy=".4" r=".62">' +
        '<stop offset=".7" stop-color="#86281e" stop-opacity="0"/><stop offset="1" stop-color="#86281e" stop-opacity=".5"/></radialGradient>' +
      '<radialGradient id="' + u + '-s" cx=".5" cy=".5" r=".5">' +
        '<stop offset="0" stop-color="#1a1030" stop-opacity=".5"/><stop offset="1" stop-color="#1a1030" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + u + '-l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a9d26a"/><stop offset=".5" stop-color="#6fae45"/><stop offset="1" stop-color="#3f7f33"/></linearGradient>' +
      '<clipPath id="' + u + '-c"><path d="' + body + '"/></clipPath>' +
      '</defs>' +
      '<ellipse cx="52" cy="90" rx="31" ry="4.6" fill="url(#' + u + '-s)"/>' +
      '<path d="' + body + '" fill="url(#' + u + '-b)"/>' +
      '<g clip-path="url(#' + u + '-c)">' +
        blush(30, 50, 22, 26, .95) + blush(70, 36, 17, 17, .8) + blush(69, 74, 17, 16, .75) + blush(46, 84, 12, 9, .55) + blush(50, 24, 11, 10, .8) +
        '<path d="' + body + '" fill="url(#' + u + '-o)"/>' +
        // suture groove between the two cheeks
        '<path d="M50 22c-5 14-6 44 1 68" fill="none" stroke="#92301f" stroke-opacity=".22" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M50 22c-5 14-6 44 1 68" fill="none" stroke="#8a2a22" stroke-opacity=".6" stroke-width="1.3" stroke-linecap="round"/>' +
        '<path d="M52.4 25c-3.6 14-4.4 42 1 62" fill="none" stroke="#ffe8c4" stroke-opacity=".3" stroke-width="1.6" stroke-linecap="round"/>' +
        '<ellipse cx="34" cy="38" rx="12" ry="8" fill="#fff8e2" opacity=".34" transform="rotate(-28 34 38)"/>' +   // soft matte highlight
        dots +
      '</g>' +
      // woody stem and leaf
      '<path d="M54 12c7-8 19-8 27-2-6 8-18 10-27 2Z" fill="url(#' + u + '-l)"/>' +
      '<path d="M54.5 12c9-1.500 18-3 26-2" fill="none" stroke="#e8f8c8" stroke-opacity=".8" stroke-width=".6"/>' +
      '<path d="M50 24c0-5 1-9 4-12" fill="none" stroke="#4e3220" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M50 24c0-5 1-9 4-12" fill="none" stroke="#7d5434" stroke-width="1.6" stroke-linecap="round"/>';
  } };
})();
