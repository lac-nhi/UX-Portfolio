/* Decorative number motifs for the advent calendar doors.
 *
 * Each motif draws, centred on (0,0) = the number centre, at the scale of a
 * number set at font-size 3.1 (star units). The caller wraps the markup in
 * <g transform="translate(x y) scale(k)"> and draws the number on top in
 * `numberColor`. Nothing here draws the number itself.
 *
 *   box:  [x0, y0, x1, y1]  extent at scale 1 (y grows downwards)
 *   size: [width, height]   same box as width/height
 *
 * Every motif puts a solid badge behind the number (light badge -> plum
 * number, dark badge -> white number, both well above 7:1), and stays within
 * 1.3 units below the number centre so the handle underneath stays clear.
 *
 * Measured number ink (Cormorant Garamond 600, 3.1, lining, central):
 * about x -1.35..1.35, y -1.12..0.88 for two digits.
 *
 * Palette: lavender + silver, white and plum only. `url(#silver)` is the
 * page's gradient; it is only used on shapes with a real 2-D bounding box.
 */
(function (root) {
  'use strict';

  var PLUM = '#2b1d45', DEEP = '#4a3a6b', MID = '#6b569a', LAV = '#8f78bd',
      LIGHT = '#cdbbec', PALE = '#e2d6f6', VPALE = '#f1ebfc', WHITE = '#ffffff',
      S1 = '#e6e6ee', S2 = '#c3c3cf', S3 = '#a9a9b8', S4 = '#8f8f9e',
      SILVER = 'url(#silver)';

  var PI = Math.PI;

  function f(v) { return String(Math.round(v * 1000) / 1000); }

  function poly(points) {
    var s = '';
    for (var i = 0; i < points.length; i++) {
      s += (i ? 'L' : 'M') + f(points[i][0]) + ' ' + f(points[i][1]);
    }
    return s + 'Z';
  }

  /* Closed polygon with every corner rounded by radius r (quadratic). */
  function roundedPoly(p, r) {
    var n = p.length, s = '';
    for (var i = 0; i < n; i++) {
      var a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n];
      var d1 = Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
      var d2 = Math.sqrt((c[0] - b[0]) * (c[0] - b[0]) + (c[1] - b[1]) * (c[1] - b[1]));
      var r1 = Math.min(r, d1 / 2), r2 = Math.min(r, d2 / 2);
      var p1 = [b[0] + (a[0] - b[0]) * r1 / d1, b[1] + (a[1] - b[1]) * r1 / d1];
      var p2 = [b[0] + (c[0] - b[0]) * r2 / d2, b[1] + (c[1] - b[1]) * r2 / d2];
      s += (i ? 'L' : 'M') + f(p1[0]) + ' ' + f(p1[1]) +
           'Q' + f(b[0]) + ' ' + f(b[1]) + ' ' + f(p2[0]) + ' ' + f(p2[1]);
    }
    return s + 'Z';
  }

  function ellipse(cx, cy, rx, ry, attrs) {
    return '<ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="' + f(rx) +
      '" ry="' + f(ry) + '" ' + (attrs || '') + '/>';
  }

  function circle(cx, cy, r, attrs) {
    return '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r) + '" ' + (attrs || '') + '/>';
  }

  function path(d, attrs) { return '<path d="' + d + '" ' + (attrs || '') + '/>'; }

  /* Pointed leaf, base at (x,y), pointing towards angle `deg` (0 = up). */
  function leaf(x, y, deg, len, w, fill, vein) {
    var d = 'M0 0C' + f(w * 0.62) + ' ' + f(-len * 0.2) + ' ' + f(w * 0.55) + ' ' + f(-len * 0.75) +
      ' 0 ' + f(-len) + 'C' + f(-w * 0.55) + ' ' + f(-len * 0.75) + ' ' + f(-w * 0.62) + ' ' +
      f(-len * 0.2) + ' 0 0Z';
    var g = '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(deg) + ')">' +
      path(d, 'fill="' + fill + '"');
    if (vein) {
      g += path('M0 ' + f(-len * 0.08) + 'L0 ' + f(-len * 0.8), 'stroke="' + vein +
        '" stroke-width="0.07" stroke-linecap="round" fill="none"');
    }
    return g + '</g>';
  }

  /* Holly leaf with three spikes a side, base at origin pointing up. */
  function hollyLeafPath(len, w) {
    var ts = [0.2, 0.45, 0.7], prof = [0.8, 1, 0.78];
    var right = [], left = [], i;
    for (i = 0; i < ts.length; i++) right.push([w * prof[i], -len * ts[i]]);
    var d = 'M0 0';
    var prev = [0, 0];
    for (i = 0; i < right.length; i++) {
      var p = right[i];
      d += 'Q' + f((prev[0] + p[0]) * 0.5 * 0.45) + ' ' + f((prev[1] + p[1]) * 0.5) + ' ' + f(p[0]) + ' ' + f(p[1]);
      prev = p;
    }
    d += 'Q' + f(prev[0] * 0.3) + ' ' + f((prev[1] - len) * 0.5) + ' 0 ' + f(-len);
    prev = [0, -len];
    for (i = right.length - 1; i >= 0; i--) {
      var q = [-right[i][0], right[i][1]];
      d += 'Q' + f((prev[0] + q[0]) * 0.5 * (i === right.length - 1 ? 0.3 : 0.45)) + ' ' +
        f((prev[1] + q[1]) * 0.5) + ' ' + f(q[0]) + ' ' + f(q[1]);
      prev = q;
    }
    d += 'Q' + f(prev[0] * 0.5 * 0.45) + ' ' + f(prev[1] * 0.5) + ' 0 0Z';
    return d;
  }

  function hollyLeaf(x, y, deg, len, w, fill, vein) {
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(deg) + ')">' +
      path(hollyLeafPath(len, w), 'fill="' + fill + '" stroke="' + WHITE + '" stroke-width="0.07" stroke-linejoin="round"') +
      path('M0 ' + f(-len * 0.06) + 'L0 ' + f(-len * 0.82), 'stroke="' + vein +
        '" stroke-width="0.07" stroke-linecap="round" fill="none"') + '</g>';
  }

  /* Four-point sparkle star. */
  function sparkle(x, y, r, fill) {
    var k = r * 0.22;
    return path('M' + f(x) + ' ' + f(y - r) +
      'Q' + f(x + k) + ' ' + f(y - k) + ' ' + f(x + r) + ' ' + f(y) +
      'Q' + f(x + k) + ' ' + f(y + k) + ' ' + f(x) + ' ' + f(y + r) +
      'Q' + f(x - k) + ' ' + f(y + k) + ' ' + f(x - r) + ' ' + f(y) +
      'Q' + f(x - k) + ' ' + f(y - k) + ' ' + f(x) + ' ' + f(y - r) + 'Z', 'fill="' + fill + '"');
  }

  /* A small bow: knot at (x,y), loop span s. Colours: loop, inner fold, knot. */
  function bowShape(x, y, s, loop, fold, knot, tails) {
    var g = '<g transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + f(s) + ')">';
    if (tails) {
      g += path('M-0.15 0.1C-0.35 0.55 -0.6 0.95 -0.85 1.3L-0.55 1.22L-0.42 1.5C-0.2 1.05 -0.02 0.6 0.12 0.15Z', 'fill="' + loop + '"');
      g += path('M0.15 0.1C0.35 0.55 0.6 0.95 0.85 1.3L0.55 1.22L0.42 1.5C0.2 1.05 0.02 0.6 -0.12 0.15Z', 'fill="' + fold + '"');
    }
    g += path('M0 0C-0.35 -0.75 -1.45 -0.95 -1.5 -0.3C-1.55 0.3 -0.6 0.35 0 0Z', 'fill="' + loop + '"');
    g += path('M0 0C0.35 -0.75 1.45 -0.95 1.5 -0.3C1.55 0.3 0.6 0.35 0 0Z', 'fill="' + loop + '"');
    g += path('M-0.1 -0.02C-0.45 -0.45 -1.05 -0.55 -1.12 -0.25C-0.8 -0.3 -0.4 -0.15 -0.1 -0.02Z', 'fill="' + fold + '"');
    g += path('M0.1 -0.02C0.45 -0.45 1.05 -0.55 1.12 -0.25C0.8 -0.3 0.4 -0.15 0.1 -0.02Z', 'fill="' + fold + '"');
    g += ellipse(0, -0.02, 0.26, 0.24, 'fill="' + knot + '"');
    return g + '</g>';
  }

  /* The standard oval badge: covers the number ink; with its rim stroke the
   bottom stays at y = 1.3. */
  var BADGE = { cx: 0, cy: -0.18, rx: 2.05, ry: 1.4 };
  function badge(fill, rim, rimW) {
    return ellipse(BADGE.cx, BADGE.cy, BADGE.rx, BADGE.ry, 'fill="' + fill + '"' +
      (rim ? ' stroke="' + rim + '" stroke-width="' + f(rimW || 0.14) + '"' : ''));
  }
  function badgeInner(stroke, inset, w) {
    return ellipse(BADGE.cx, BADGE.cy, BADGE.rx - inset, BADGE.ry - inset,
      'fill="none" stroke="' + stroke + '" stroke-width="' + f(w) + '"');
  }

  /* ---------------------------------------------------------------- wreath */
  function drawWreath() {
    var cx = 0, cy = -0.4, R1 = 2.6, R2 = 2.05, out = '';
    // white backing disc (bottom kept at 1.3)
    out += ellipse(cx, cy, 2.42, 1.7, 'fill="' + WHITE + '"');
    out += ellipse(cx, cy, 2.18, 1.48, 'fill="none" stroke="' + PALE + '" stroke-width="0.07"');
    var outerFills = [SILVER, LAV, S2, MID];
    var innerFills = [LIGHT, SILVER, LAV, S1];
    function ringPt(deg) {
      var t = deg * PI / 180;
      return [cx + R1 * Math.cos(t), cy + R2 * Math.sin(t), t];
    }
    function branch(t0, t1, steps) {
      var s = '', i, stem = '', dir = t1 > t0 ? 1 : -1;
      for (i = 0; i <= 24; i++) {
        var q = ringPt(t0 + (t1 - t0) * i / 24);
        stem += (i ? 'L' : 'M') + f(q[0]) + ' ' + f(q[1]);
      }
      s += path(stem, 'fill="none" stroke="' + S3 + '" stroke-width="0.09" stroke-linecap="round" stroke-linejoin="round"');
      for (i = 0; i < steps; i++) {
        var p = ringPt(t0 + (t1 - t0) * (i + 0.15) / steps), t = p[2];
        var dx = -R1 * Math.sin(t) * dir, dy = R2 * Math.cos(t) * dir;
        var ang = Math.atan2(dy, dx) * 180 / PI + 90;
        // outward normal is (cos t, sin t); tilt leaves towards it / away from it
        var out1 = dir > 0 ? -1 : 1;
        var scale = 1 - 0.25 * (i / steps);
        s += leaf(p[0], p[1], ang + 38 * out1, 0.78 * scale, 0.42 * scale, outerFills[i % 4], null);
        s += leaf(p[0], p[1], ang - 38 * out1, 0.6 * scale, 0.34 * scale, innerFills[i % 4], null);
        if (i % 2 === 1) {
          s += circle(p[0] + Math.cos(t) * 0.12, p[1] + Math.sin(t) * 0.12, 0.11, 'fill="' + PLUM + '"');
        }
      }
      return s;
    }
    // two laurel branches meeting under the bow at the top
    out += branch(132, 258, 7);
    out += branch(48, -78, 7);
    out += bowShape(0, -2.5, 0.62, DEEP, PLUM, LAV, true);
    return '<g>' + out + '</g>';
  }

  /* ------------------------------------------------------------------- bow */
  function drawBow() {
    var out = '';
    // ribbon tails draping down the sides (behind the badge)
    out += path('M-0.25 -1.75C-1.4 -1.95 -2.15 -1.4 -2.35 -0.55L-2.62 0.35L-2.3 0.12L-2.12 0.48L-1.9 -0.45C-1.75 -1.05 -1.2 -1.45 -0.2 -1.4Z',
      'fill="' + LAV + '"');
    out += path('M0.25 -1.75C1.4 -1.95 2.15 -1.4 2.35 -0.55L2.62 0.35L2.3 0.12L2.12 0.48L1.9 -0.45C1.75 -1.05 1.2 -1.45 0.2 -1.4Z',
      'fill="' + MID + '"');
    out += badge(WHITE, SILVER, 0.18);
    out += badgeInner(PALE, 0.3, 0.08);
    // the bow on top
    out += '<g transform="translate(0 -1.78) scale(1.15)">' +
      path('M0 0C-0.35 -0.8 -1.55 -1.05 -1.62 -0.35C-1.68 0.3 -0.65 0.38 0 0Z', 'fill="' + LAV + '" stroke="' + S2 + '" stroke-width="0.07"') +
      path('M0 0C0.35 -0.8 1.55 -1.05 1.62 -0.35C1.68 0.3 0.65 0.38 0 0Z', 'fill="' + LAV + '" stroke="' + S2 + '" stroke-width="0.07"') +
      path('M-0.12 -0.03C-0.5 -0.5 -1.15 -0.62 -1.22 -0.28C-0.85 -0.34 -0.45 -0.17 -0.12 -0.03Z', 'fill="' + MID + '"') +
      path('M0.12 -0.03C0.5 -0.5 1.15 -0.62 1.22 -0.28C0.85 -0.34 0.45 -0.17 0.12 -0.03Z', 'fill="' + MID + '"') +
      path('M-1.38 -0.62C-1.2 -0.78 -0.9 -0.8 -0.7 -0.72', 'fill="none" stroke="' + WHITE + '" stroke-width="0.08" stroke-linecap="round" opacity="0.8"') +
      path('M1.38 -0.62C1.2 -0.78 0.9 -0.8 0.7 -0.72', 'fill="none" stroke="' + WHITE + '" stroke-width="0.08" stroke-linecap="round" opacity="0.8"') +
      ellipse(0, -0.03, 0.3, 0.27, 'fill="' + SILVER + '" stroke="' + S4 + '" stroke-width="0.05"') +
      '</g>';
    return '<g>' + out + '</g>';
  }

  /* ------------------------------------------------------------------- tag */
  function drawTag() {
    var hx = 0, hy = -2.2, out = '';
    var body = [[-1.85, 1.12], [1.85, 1.12], [1.85, -1.65], [0.85, -2.75], [-0.85, -2.75], [-1.85, -1.65]];
    var inner = [[-1.58, 0.92], [1.58, 0.92], [1.58, -1.55], [0.74, -2.48], [-0.74, -2.48], [-1.58, -1.55]];
    // string: two strands from the eyelet, gathered above and trailing off
    out += path('M-0.1 -2.25C-0.55 -2.9 -0.5 -3.55 0.05 -4.05C0.35 -4.3 0.7 -4.35 1.05 -4.3',
      'fill="none" stroke="' + S4 + '" stroke-width="0.1" stroke-linecap="round"');
    out += path('M0.1 -2.25C0.25 -2.95 0.05 -3.6 0.05 -4.05',
      'fill="none" stroke="' + S3 + '" stroke-width="0.1" stroke-linecap="round"');
    out += '<g transform="rotate(-4 ' + f(hx) + ' ' + f(hy) + ')">';
    out += path(roundedPoly(body, 0.28) + 'M' + f(hx + 0.22) + ' ' + f(hy) + 'A0.22 0.22 0 1 0 ' + f(hx - 0.22) + ' ' + f(hy) +
      'A0.22 0.22 0 1 0 ' + f(hx + 0.22) + ' ' + f(hy) + 'Z',
      'fill="' + WHITE + '" fill-rule="evenodd" stroke="' + S3 + '" stroke-width="0.1"');
    out += path(roundedPoly(inner, 0.18), 'fill="none" stroke="' + LIGHT + '" stroke-width="0.08" stroke-dasharray="0.22 0.14"');
    out += circle(hx, hy, 0.22, 'fill="' + DEEP + '"');
    out += circle(hx, hy, 0.3, 'fill="none" stroke="' + SILVER + '" stroke-width="0.16"');
    out += sparkle(-1.15, -1.95, 0.22, LAV);
    out += sparkle(1.15, -1.95, 0.22, LAV);
    out += '</g>';
    return '<g>' + out + '</g>';
  }

  /* ------------------------------------------------------------- snowflake */
  function flakeArm(L) {
    var d = 'M0 0L0 ' + f(-L);
    var br = [[0.42, 0.34], [0.7, 0.24]];
    for (var i = 0; i < br.length; i++) {
      var y = -L * br[i][0], b = L * br[i][1], a = 50 * PI / 180;
      d += 'M' + f(-b * Math.sin(a)) + ' ' + f(y - b * Math.cos(a)) + 'L0 ' + f(y) + 'L' +
        f(b * Math.sin(a)) + ' ' + f(y - b * Math.cos(a));
    }
    return d;
  }
  function drawSnowflake() {
    var cy = -0.6, out = '', arms = '', tips = '';
    // pointy-up orientation; the downward arm is short and hidden by the badge
    var angles = [0, 60, 120, 180, 240, 300];
    for (var i = 0; i < angles.length; i++) {
      var L = angles[i] === 180 ? 1.4 : 3.0;
      if (angles[i] === 120 || angles[i] === 240) L = 2.3;
      var tr = 'translate(0 ' + f(cy) + ') rotate(' + angles[i] + ')';
      arms += '<path transform="' + tr + '" d="' + flakeArm(L) + '"/>';
      tips += '<path transform="' + tr + '" d="M0 ' + f(-L - 0.2) + 'L0.15 ' + f(-L) + 'L0 ' + f(-L + 0.2) + 'L-0.15 ' + f(-L) + 'Z"/>';
    }
    out += '<g fill="none" stroke="' + S4 + '" stroke-width="0.22" stroke-linecap="round" stroke-linejoin="round">' + arms + '</g>';
    out += '<g fill="none" stroke="' + S1 + '" stroke-width="0.09" stroke-linecap="round" stroke-linejoin="round">' + arms + '</g>';
    out += '<g fill="' + S1 + '" stroke="' + S4 + '" stroke-width="0.05">' + tips + '</g>';
    out += '<path transform="translate(0 ' + f(cy) + ')" d="' + (function () {
      var d = '', r = 1.0;
      for (var j = 0; j < 6; j++) { var a = (j * 60 - 90) * PI / 180; d += (j ? 'L' : 'M') + f(r * Math.cos(a)) + ' ' + f(r * Math.sin(a)); }
      return d + 'Z';
    })() + '" fill="none" stroke="' + S2 + '" stroke-width="0.09"/>';
    // tiny dots between the upper arms
    out += circle(-1.05, -2.25, 0.12, 'fill="' + S2 + '"') + circle(1.05, -2.25, 0.12, 'fill="' + S2 + '"');
    out += badge(WHITE, SILVER, 0.16);
    out += badgeInner(PALE, 0.28, 0.07);
    return '<g>' + out + '</g>';
  }

  /* -------------------------------------------------------------- ornament */
  function ornament(dark) {
    var cx = 0, cy = -0.85, rx = 2.4, ry = 2.15, out = '';
    var body = dark ? PLUM : PALE, shine = dark ? MID : WHITE, band = dark ? LAV : LAV;
    // hook + cap
    out += path('M0 -3.2C-0.05 -3.65 0.15 -3.95 0.4 -3.9C0.68 -3.85 0.62 -3.45 0.35 -3.42',
      'fill="none" stroke="' + S3 + '" stroke-width="0.11" stroke-linecap="round"');
    out += ellipse(cx, cy, rx, ry, 'fill="' + body + '"');
    // soft shading crescent on the lower right (kept clear of the number)
    out += path('M1.95 -2.0A2.4 2.15 0 0 1 1.62 0.73A2.6 2.5 0 0 0 1.95 -2.0Z', 'fill="' + (dark ? DEEP : LIGHT) + '"');
    // highlight
    out += path('M-1.85 -1.25C-1.85 -2.0 -1.35 -2.55 -0.7 -2.72C-1.15 -2.35 -1.45 -1.85 -1.55 -1.25Z', 'fill="' + shine + '" opacity="' + (dark ? 0.8 : 0.95) + '"');
    out += circle(-1.72, -0.95, 0.09, 'fill="' + shine + '"');
    // decorative band above the number: dotted silver line + tiny lavender dots
    var y = -1.75, hw = rx * Math.sqrt(1 - Math.pow((y - cy) / ry, 2));
    out += path('M' + f(-hw + 0.12) + ' ' + f(y) + 'Q0 ' + f(y - 0.28) + ' ' + f(hw - 0.12) + ' ' + f(y),
      'fill="none" stroke="' + (dark ? S2 : S3) + '" stroke-width="0.1"');
    var y2 = -2.12, hw2 = rx * Math.sqrt(1 - Math.pow((y2 - cy) / ry, 2));
    out += path('M' + f(-hw2 + 0.12) + ' ' + f(y2) + 'Q0 ' + f(y2 - 0.3) + ' ' + f(hw2 - 0.12) + ' ' + f(y2),
      'fill="none" stroke="' + (dark ? S2 : S3) + '" stroke-width="0.06"');
    for (var i = -3; i <= 3; i++) {
      var dx = i * 0.5, dy = -1.98 - 0.29 * (1 - Math.pow(dx / hw2, 2)) * 0.95;
      out += circle(dx, dy + 0.02, i % 2 === 0 ? 0.09 : 0.06, 'fill="' + (i % 2 === 0 ? band : (dark ? S2 : S4)) + '"');
    }
    // cap
    out += path('M-0.58 -2.82L-0.5 -3.28Q0 -3.36 0.5 -3.28L0.58 -2.82Q0 -2.72 -0.58 -2.82Z',
      'fill="' + SILVER + '" stroke="' + S4 + '" stroke-width="0.05"');
    out += path('M-0.3 -3.27L-0.32 -2.8M0 -3.3L0 -2.77M0.3 -3.27L0.32 -2.8', 'stroke="' + S4 + '" stroke-width="0.05" fill="none"');
    out += ellipse(0, -3.33, 0.17, 0.09, 'fill="' + S2 + '"');
    return '<g>' + out + '</g>';
  }

  /* ----------------------------------------------------------------- holly */
  function drawHolly() {
    var out = '';
    out += badge(VPALE, SILVER, 0.16);
    out += badgeInner(WHITE, 0.26, 0.08);
    // sprig tucked at the upper left
    out += hollyLeaf(-1.3, -1.3, -74, 2.05, 0.68, MID, LIGHT);
    out += hollyLeaf(-1.3, -1.3, -20, 1.85, 0.62, SILVER, S4);
    var berries = [[-1.02, -1.5], [-1.5, -1.15], [-1.55, -1.62]];
    for (var i = 0; i < berries.length; i++) {
      out += circle(berries[i][0], berries[i][1], 0.25, 'fill="' + PLUM + '"');
      out += circle(berries[i][0] - 0.08, berries[i][1] - 0.08, 0.07, 'fill="' + WHITE + '" opacity="0.85"');
    }
    return '<g>' + out + '</g>';
  }

  /* ------------------------------------------------------------- starburst */
  function drawStarburst() {
    var cy = -0.25, n = 32, pts = [], i, out = '';
    for (i = 0; i < n * 2; i++) {
      var t = -PI / 2 + i * PI / n;
      var outer = i % 2 === 0;
      var rx = outer ? 2.75 : 2.28, ry = outer ? 2.4 : 1.95;
      var x = rx * Math.cos(t), y = cy + ry * Math.sin(t);
      if (y > 1.3) { var k = (1.3 - cy) / (y - cy); x *= k; y = 1.3; }
      if (!outer && y > 1.22) { y = 1.22; }
      pts.push([x, y]);
    }
    out += path(poly(pts), 'fill="' + SILVER + '" stroke="' + S4 + '" stroke-width="0.05" stroke-linejoin="round"');
    out += ellipse(0, -0.15, 2.05, 1.45, 'fill="' + S3 + '"');
    out += ellipse(0, -0.15, 1.95, 1.37, 'fill="' + WHITE + '"');
    out += ellipse(0, -0.15, 1.72, 1.15, 'fill="none" stroke="' + LIGHT + '" stroke-width="0.07"');
    return '<g>' + out + '</g>';
  }

  /* ---------------------------------------------------------------- ribbon */
  function drawRibbon() {
    var out = '';
    // folded-back ends
    out += path('M-1.75 -0.7L-3.35 -0.7L-2.85 0.3L-3.35 1.3L-1.75 1.3Z', 'fill="' + LAV + '"');
    out += path('M1.75 -0.7L3.35 -0.7L2.85 0.3L3.35 1.3L1.75 1.3Z', 'fill="' + LAV + '"');
    out += path('M-2.25 1.02L-1.75 1.3L-1.75 1.02Z', 'fill="' + DEEP + '"');
    out += path('M2.25 1.02L1.75 1.3L1.75 1.02Z', 'fill="' + DEEP + '"');
    // band, very gently arched on top
    out += path('M-2.25 -1.18Q0 -1.5 2.25 -1.18L2.25 1.02L-2.25 1.02Z', 'fill="' + WHITE + '"');
    out += path('M-2.25 -1.18Q0 -1.5 2.25 -1.18', 'fill="none" stroke="' + SILVER + '" stroke-width="0.16"');
    out += path('M-2.25 1.02L2.25 1.02', 'fill="none" stroke="' + S3 + '" stroke-width="0.16"');
    out += path('M-2.0 -0.98Q0 -1.27 2.0 -0.98M-2.0 0.84L2.0 0.84', 'fill="none" stroke="' + LIGHT + '" stroke-width="0.06"');
    // stitched notches on the tails
    out += path('M-3.05 -0.52L-2.0 -0.52M3.05 -0.52L2.0 -0.52', 'fill="none" stroke="' + PALE + '" stroke-width="0.06" stroke-dasharray="0.14 0.1"');
    return '<g>' + out + '</g>';
  }

  /* ---------------------------------------------------------------- plaque */
  function plaque(dark) {
    var out = '';
    var fill = dark ? PLUM : WHITE;
    var outer = 'M-1.95 1.2L-1.95 -0.75A1.95 1.45 0 0 1 1.95 -0.75L1.95 1.2Z';
    var inner = 'M-1.62 0.98L-1.62 -0.75A1.62 1.15 0 0 1 1.62 -0.75L1.62 0.98Z';
    out += circle(0, -2.42, 0.2, 'fill="' + SILVER + '" stroke="' + S4 + '" stroke-width="0.05"');
    out += path(outer, 'fill="' + fill + '" stroke="' + SILVER + '" stroke-width="0.2" stroke-linejoin="round"');
    out += path(inner, 'fill="none" stroke="' + (dark ? S3 : S2) + '" stroke-width="0.07"');
    out += sparkle(0, -1.55, 0.26, dark ? S2 : LAV);
    out += circle(-0.55, -1.48, 0.06, 'fill="' + (dark ? S3 : LIGHT) + '"');
    out += circle(0.55, -1.48, 0.06, 'fill="' + (dark ? S3 : LIGHT) + '"');
    return '<g>' + out + '</g>';
  }

  /* ------------------------------------------------------------------ moon */
  function drawMoon() {
    var out = '';
    // crescent hugging the badge's left side
    out += path('M-0.25 -2.95A2.15 2.15 0 1 0 -0.25 1.15A2.07 2.07 0 0 1 -0.25 -2.95Z',
      'fill="' + SILVER + '" stroke="' + S4 + '" stroke-width="0.05"');
    out += circle(-2.5, -0.35, 0.14, 'fill="' + S2 + '"') + circle(-2.3, -1.35, 0.09, 'fill="' + S2 + '"');
    // stars
    out += sparkle(1.75, -2.45, 0.48, S1);
    out += sparkle(2.65, -1.55, 0.3, LIGHT);
    out += sparkle(0.75, -2.95, 0.22, LIGHT);
    out += circle(2.55, -2.65, 0.08, 'fill="' + S2 + '"');
    out += badge(PLUM, S3, 0.12);
    out += badgeInner(DEEP, 0.26, 0.07);
    return '<g>' + out + '</g>';
  }

  /* ==================================================================
   * Festive set: the number sits on a solid badge that is part of the
   * object. Every badge covers at least x -1.7..1.7, y -1.35..1.1
   * (two digits plus padding). Boxes: width <= 5.4, y from -3.7 to 1.3.
   * ================================================================== */

  /* Superellipse |x/a|^n + |y/b|^n = 1: rounder than a rectangle, but
     covers the number's corners far better than an ellipse can. */
  function superellipse(cx, cy, a, b, n, steps) {
    var pts = [], k = 2 / n;
    steps = steps || 96;
    for (var i = 0; i < steps; i++) {
      var t = 2 * PI * i / steps, c = Math.cos(t), s = Math.sin(t);
      pts.push([cx + a * (c < 0 ? -1 : 1) * Math.pow(Math.abs(c), k),
                cy + b * (s < 0 ? -1 : 1) * Math.pow(Math.abs(s), k)]);
    }
    return poly(pts);
  }

  function rrect(x0, y0, x1, y1, r) {
    return roundedPoly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], r);
  }

  /* Round-ish festive badge (squircle n = 6). Centred a little above the
     number so the rim's inner edge clears the padded number area while the
     outer edge stays at y <= 1.28. */
  var FB = { cy: -0.2, a: 2.15, b: 1.43, n: 6 };
  function festiveBadge(fill, rim, rimW, a, b, n) {
    return path(superellipse(0, FB.cy, a || FB.a, b || FB.b, n || FB.n),
      'fill="' + fill + '"' + (rim ? ' stroke="' + rim + '" stroke-width="' + f(rimW || 0.1) + '"' : ''));
  }

  /* ------------------------------------------------------------------ tree */
  function drawTree() {
    var out = '';
    function tier(ya, yb, w, fill) {
      return path('M0 ' + f(ya) + 'C' + f(w * 0.25) + ' ' + f(ya + 0.3) + ' ' + f(w * 0.8) + ' ' + f(yb - 0.5) + ' ' + f(w) + ' ' + f(yb) +
        'Q' + f(w * 0.75) + ' ' + f(yb + 0.28) + ' ' + f(w * 0.5) + ' ' + f(yb + 0.05) +
        'Q' + f(w * 0.25) + ' ' + f(yb + 0.3) + ' 0 ' + f(yb + 0.05) +
        'Q' + f(-w * 0.25) + ' ' + f(yb + 0.3) + ' ' + f(-w * 0.5) + ' ' + f(yb + 0.05) +
        'Q' + f(-w * 0.75) + ' ' + f(yb + 0.28) + ' ' + f(-w) + ' ' + f(yb) +
        'C' + f(-w * 0.8) + ' ' + f(yb - 0.5) + ' ' + f(-w * 0.25) + ' ' + f(ya + 0.3) + ' 0 ' + f(ya) + 'Z',
        'fill="' + fill + '"');
    }
    out += tier(-1.6, 0.95, 2.65, MID);
    out += tier(-2.35, -0.45, 2.1, LAV);
    out += tier(-3.05, -1.55, 1.45, LIGHT);
    // silver garland swags
    out += path('M-1.2 -2.05Q0 -1.55 1.2 -2.05', 'fill="none" stroke="' + S1 + '" stroke-width="0.1" stroke-linecap="round"');
    out += path('M-2.35 0.45Q-2.2 0.75 -2.05 0.62M2.35 0.45Q2.2 0.75 2.05 0.62', 'fill="none" stroke="' + S1 + '" stroke-width="0.1" stroke-linecap="round"');
    // tiny baubles outside the badge
    out += circle(-1.0, -2.3, 0.12, 'fill="' + PLUM + '"') + circle(0.75, -2.55, 0.1, 'fill="' + WHITE + '"') +
      circle(-2.35, 0.95, 0.14, 'fill="' + S2 + '"') + circle(2.4, 0.95, 0.14, 'fill="' + PLUM + '"') +
      circle(-2.2, -0.2, 0.1, 'fill="' + WHITE + '"') + circle(2.2, -0.25, 0.11, 'fill="' + S1 + '"');
    // the ornament badge with its little silver cap
    out += path('M-0.32 -1.6L-0.27 -1.86L0.27 -1.86L0.32 -1.6Z', 'fill="' + SILVER + '" stroke="' + S4 + '" stroke-width="0.04"');
    out += festiveBadge(WHITE, S2, 0.12);
    // star on top
    var st = [], i;
    for (i = 0; i < 10; i++) {
      var r = i % 2 ? 0.2 : 0.5, t = -PI / 2 + i * PI / 5;
      st.push([r * Math.cos(t), -3.17 + r * Math.sin(t)]);
    }
    out += path(poly(st), 'fill="' + SILVER + '" stroke="' + S4 + '" stroke-width="0.05" stroke-linejoin="round"');
    return '<g>' + out + '</g>';
  }

  /* --------------------------------------------------------------- present */
  function present(dark) {
    var out = '';
    var face = dark ? PLUM : WHITE, lid = dark ? DEEP : PALE, side = dark ? DEEP : VPALE;
    var rib = dark ? SILVER : PLUM, bowLoop = dark ? S1 : PLUM, bowFold = dark ? S3 : DEEP, knot = dark ? LIGHT : LAV;
    // box face (solid; ribbon only on the lid and the edges)
    out += path(rrect(-2.25, -1.55, 2.25, 1.25, 0.14), 'fill="' + face + '"' + (dark ? '' : ' stroke="' + S2 + '" stroke-width="0.08"'));
    out += path(rrect(1.85, -1.5, 2.2, 1.2, 0.1), 'fill="' + side + '"');
    out += path(rrect(-2.2, -1.5, -1.85, 1.2, 0.1), 'fill="' + side + '"');
    // lid with the ribbon band
    out += path(rrect(-2.5, -2.2, 2.5, -1.45, 0.14), 'fill="' + lid + '"' + (dark ? '' : ' stroke="' + S2 + '" stroke-width="0.08"'));
    out += path('M-0.32 -2.2L0.32 -2.2L0.32 -1.45L-0.32 -1.45Z', 'fill="' + rib + '"');
    out += path('M-2.5 -1.62L2.5 -1.62', 'stroke="' + (dark ? S3 : LIGHT) + '" stroke-width="0.07"');
    // bow
    out += bowShape(0, -2.25, 1.0, bowLoop, bowFold, knot, false);
    // tails over the lid
    out += path('M-0.1 -2.2C-0.5 -1.95 -0.9 -1.75 -1.15 -1.55L-0.8 -1.58L-0.78 -1.35C-0.5 -1.6 -0.25 -1.85 0.05 -2.1Z', 'fill="' + bowLoop + '"');
    out += path('M0.1 -2.2C0.5 -1.95 0.9 -1.75 1.15 -1.55L0.8 -1.58L0.78 -1.35C0.5 -1.6 0.25 -1.85 -0.05 -2.1Z', 'fill="' + bowFold + '"');
    return '<g>' + out + '</g>';
  }

  /* ------------------------------------------------------------------ bell */
  function drawBell() {
    var out = '';
    out += path('M-2.5 1.1C-2.25 0.8 -2.35 -0.2 -2.3 -1.2C-2.25 -2.55 -1.3 -3.05 0 -3.05C1.3 -3.05 2.25 -2.55 2.3 -1.2' +
      'C2.35 -0.2 2.25 0.8 2.5 1.1Z', 'fill="' + SILVER + '" stroke="' + S4 + '" stroke-width="0.06"');
    out += path(rrect(-2.6, 0.92, 2.6, 1.25, 0.16), 'fill="' + S2 + '" stroke="' + S4 + '" stroke-width="0.06"');
    out += path('M-1.95 -1.6C-1.85 -2.35 -1.35 -2.75 -0.75 -2.85', 'fill="none" stroke="' + WHITE + '" stroke-width="0.14" stroke-linecap="round" opacity="0.9"');
    out += festiveBadge(WHITE, S2, 0.1);
    out += bowShape(0, -3.02, 0.72, LAV, MID, S1, true);
    return '<g>' + out + '</g>';
  }

  /* ---------------------------------------------------------------- mitten */
  function drawMitten() {
    var out = '';
    // hand + thumb
    out += path('M-1.75 -1.3L-1.75 -2.3C-1.75 -3.1 -1.0 -3.65 0 -3.65C1.0 -3.65 1.7 -3.15 1.75 -2.5L1.75 -1.3Z', 'fill="' + LAV + '"');
    out += path('M1.45 -1.6C1.9 -1.6 2.6 -1.9 2.6 -2.45C2.6 -2.85 2.25 -2.95 2.0 -2.8C1.85 -2.7 1.75 -2.5 1.7 -2.35Z', 'fill="' + LAV + '"');
    out += path('M1.75 -2.3L1.75 -1.6', 'stroke="' + MID + '" stroke-width="0.07"');
    // little knitted snowflake + dots
    out += path('M0 -3.15L0 -2.05M-0.48 -2.88L0.48 -2.32M-0.48 -2.32L0.48 -2.88', 'stroke="' + WHITE + '" stroke-width="0.11" stroke-linecap="round"');
    out += circle(-1.2, -2.2, 0.08, 'fill="' + PALE + '"') + circle(1.15, -2.95, 0.08, 'fill="' + PALE + '"') + circle(-1.0, -3.0, 0.08, 'fill="' + PALE + '"');
    // knitted cuff = badge
    var top = -1.6, bot = 1.25, x0 = -2.0, x1 = 2.0, d = 'M' + f(x0) + ' ' + f(bot - 0.2) + 'L' + f(x0) + ' ' + f(top + 0.1), i, n = 8;
    for (i = 0; i < n; i++) {
      var xa = x0 + (x1 - x0) * i / n, xb = x0 + (x1 - x0) * (i + 1) / n;
      d += 'Q' + f((xa + xb) / 2) + ' ' + f(top - 0.22) + ' ' + f(xb) + ' ' + f(top + 0.1);
    }
    d += 'L' + f(x1) + ' ' + f(bot - 0.2) + 'Q' + f(x1) + ' ' + f(bot) + ' ' + f(x1 - 0.2) + ' ' + f(bot) +
      'L' + f(x0 + 0.2) + ' ' + f(bot) + 'Q' + f(x0) + ' ' + f(bot) + ' ' + f(x0) + ' ' + f(bot - 0.2) + 'Z';
    out += path(d, 'fill="' + WHITE + '" stroke="' + S2 + '" stroke-width="0.08"');
    out += path('M-1.85 -1.1L-1.85 1.0M1.85 -1.1L1.85 1.0', 'stroke="' + PALE + '" stroke-width="0.12" stroke-linecap="round"');
    return '<g>' + out + '</g>';
  }

  /* ------------------------------------------------------ gingerbreadHouse */
  function drawGingerbread() {
    var out = '';
    // chimney (behind roof)
    out += path(rrect(1.1, -3.3, 1.65, -2.3, 0.06), 'fill="' + MID + '"');
    out += path(rrect(1.0, -3.45, 1.75, -3.18, 0.08), 'fill="' + S1 + '"');
    // walls
    out += path(rrect(-2.2, -1.7, 2.2, 1.27, 0.12), 'fill="' + LAV + '"');
    // roof
    out += path('M0 -3.45L2.5 -1.75L-2.5 -1.75Z', 'fill="' + MID + '" stroke="' + MID + '" stroke-width="0.12" stroke-linejoin="round"');
    // silver icing along the eaves: scalloped drips
    var n = 9, i;
    out += path('M-2.55 -1.78L0 -3.5L2.55 -1.78', 'fill="none" stroke="' + S1 + '" stroke-width="0.24" stroke-linejoin="round" stroke-linecap="round"');
    var drips = 'M-2.55 -1.78';
    for (i = 0; i < n; i++) {
      var xa2 = -2.55 + 5.1 * i / n, xb2 = -2.55 + 5.1 * (i + 1) / n;
      drips += 'Q' + f((xa2 + xb2) / 2) + ' ' + f(-1.3) + ' ' + f(xb2) + ' ' + f(-1.78);
    }
    out += path(drips + 'Z', 'fill="' + S1 + '" stroke="' + S2 + '" stroke-width="0.04"');
    // round attic window with candy dots
    out += circle(0, -2.55, 0.38, 'fill="' + WHITE + '" stroke="' + S2 + '" stroke-width="0.1"');
    out += path('M0 -2.9L0 -2.2M-0.35 -2.55L0.35 -2.55', 'stroke="' + LIGHT + '" stroke-width="0.07"');
    out += circle(-1.1, -2.2, 0.11, 'fill="' + WHITE + '"') + circle(1.0, -2.15, 0.11, 'fill="' + PLUM + '"') + circle(-0.55, -3.05, 0.09, 'fill="' + LIGHT + '"');
    // door / sign = badge
    out += path('M-1.95 1.22L-1.95 -0.85Q-1.95 -1.6 -1.2 -1.6L1.2 -1.6Q1.95 -1.6 1.95 -0.85L1.95 1.22Z',
      'fill="' + WHITE + '" stroke="' + S2 + '" stroke-width="0.1" stroke-linejoin="round"');
    // candy buttons on the walls beside the door
    out += circle(-2.07, -0.6, 0.1, 'fill="' + WHITE + '"') + circle(-2.07, 0.2, 0.1, 'fill="' + PLUM + '"') + circle(-2.07, 1.0, 0.1, 'fill="' + WHITE + '"');
    out += circle(2.07, -0.6, 0.1, 'fill="' + PLUM + '"') + circle(2.07, 0.2, 0.1, 'fill="' + WHITE + '"') + circle(2.07, 1.0, 0.1, 'fill="' + PLUM + '"');
    return '<g>' + out + '</g>';
  }

  /* --------------------------------------------------------------- snowman */
  function drawSnowman() {
    var out = '';
    // twig arms
    out += path('M-1.9 -1.35L-2.6 -2.1M-2.3 -1.78L-2.62 -1.68M1.9 -1.35L2.6 -2.1M2.3 -1.78L2.62 -1.7',
      'fill="none" stroke="' + S4 + '" stroke-width="0.12" stroke-linecap="round"');
    // body = badge
    out += path(superellipse(0, -0.2, 2.58, 1.43, 4), 'fill="' + WHITE + '" stroke="' + S2 + '" stroke-width="0.1"');
    // head
    out += circle(0, -2.4, 0.95, 'fill="' + WHITE + '" stroke="' + S2 + '" stroke-width="0.1"');
    out += circle(-0.32, -2.5, 0.1, 'fill="' + PLUM + '"') + circle(0.32, -2.5, 0.1, 'fill="' + PLUM + '"');
    out += path('M-0.25 -2.12Q0 -1.95 0.25 -2.12', 'fill="none" stroke="' + PLUM + '" stroke-width="0.07" stroke-linecap="round"');
    out += path('M0 -2.33L0.42 -2.24L0 -2.16Z', 'fill="' + LAV + '"');
    out += ellipse(-0.58, -2.2, 0.15, 0.09, 'fill="' + PALE + '"') + ellipse(0.58, -2.2, 0.15, 0.09, 'fill="' + PALE + '"');
    // knitted hat with pompom
    out += path('M-0.92 -2.75C-0.9 -3.35 -0.5 -3.55 0 -3.55C0.5 -3.55 0.9 -3.35 0.92 -2.75Z', 'fill="' + LAV + '"');
    out += path(rrect(-1.0, -2.88, 1.0, -2.62, 0.12), 'fill="' + MID + '"');
    out += circle(0, -3.45, 0.17, 'fill="' + S1 + '" stroke="' + S3 + '" stroke-width="0.04"');
    // scarf at the neck with a tail on the right
    out += path(rrect(-0.95, -1.72, 0.95, -1.4, 0.15), 'fill="' + PLUM + '"');
    out += path('M0.7 -1.7L1.4 -1.72L2.45 -1.5L2.35 -1.2L1.75 -1.38Z', 'fill="' + DEEP + '"');
    out += path('M-0.6 -1.56L-0.2 -1.56M0.2 -1.56L0.6 -1.56', 'stroke="' + LAV + '" stroke-width="0.06"');
    return '<g>' + out + '</g>';
  }

  /* ------------------------------------------------------------- candyCane */
  function drawCandyCane() {
    var out = '';
    // cane: shaft on the right, crook curling over the badge
    var cane = 'M2.2 0.97L2.2 -1.7A1.12 1.12 0 0 0 -0.04 -1.7L-0.04 -1.45';
    out += path(cane, 'fill="none" stroke="' + S3 + '" stroke-width="0.6" stroke-linecap="round"');
    out += path(cane, 'fill="none" stroke="' + WHITE + '" stroke-width="0.48" stroke-linecap="round"');
    out += path(cane, 'fill="none" stroke="' + LAV + '" stroke-width="0.48" stroke-dasharray="0.22 0.24"');
    out += festiveBadge(WHITE, S2, 0.12);
    // little bow where the crook meets the shaft
    out += bowShape(1.08, -2.82, 0.5, PLUM, DEEP, S1, true);
    out += sparkle(-1.6, -2.25, 0.32, S2) + circle(-1.0, -2.55, 0.08, 'fill="' + S2 + '"') + circle(-2.1, -1.85, 0.07, 'fill="' + S2 + '"');
    return '<g>' + out + '</g>';
  }

  /* -------------------------------------------------------------- reindeer */
  function antler(sx) {
    return '<g transform="scale(' + sx + ' 1)">' +
      path('M0.7 -1.35C0.95 -2.0 1.05 -2.6 0.85 -3.15M0.95 -2.05C1.4 -2.2 1.75 -2.55 1.85 -3.0M1.0 -2.6C0.75 -2.85 0.55 -3.0 0.35 -3.1M1.45 -2.35C1.75 -2.3 2.1 -2.3 2.3 -2.45',
        'fill="none" stroke="' + S4 + '" stroke-width="0.26" stroke-linecap="round"') +
      path('M0.7 -1.35C0.95 -2.0 1.05 -2.6 0.85 -3.15M0.95 -2.05C1.4 -2.2 1.75 -2.55 1.85 -3.0M1.0 -2.6C0.75 -2.85 0.55 -3.0 0.35 -3.1M1.45 -2.35C1.75 -2.3 2.1 -2.3 2.3 -2.45',
        'fill="none" stroke="' + S1 + '" stroke-width="0.12" stroke-linecap="round"') + '</g>';
  }
  function drawReindeer() {
    var out = '';
    out += antler(1) + antler(-1);
    // ears
    out += path('M1.55 -1.2C2.0 -1.75 2.55 -1.75 2.7 -1.55C2.5 -1.15 2.1 -0.95 1.7 -0.9Z', 'fill="' + LAV + '"');
    out += path('M1.75 -1.15C2.05 -1.45 2.35 -1.5 2.48 -1.45C2.3 -1.2 2.05 -1.08 1.8 -1.03Z', 'fill="' + PALE + '"');
    out += path('M-1.55 -1.2C-2.0 -1.75 -2.55 -1.75 -2.7 -1.55C-2.5 -1.15 -2.1 -0.95 -1.7 -0.9Z', 'fill="' + LAV + '"');
    out += path('M-1.75 -1.15C-2.05 -1.45 -2.35 -1.5 -2.48 -1.45C-2.3 -1.2 -2.05 -1.08 -1.8 -1.03Z', 'fill="' + PALE + '"');
    // face = badge
    out += festiveBadge(WHITE, S2, 0.12);
    // holly-ish sprig between the antlers
    out += leaf(0, -1.55, -40, 0.7, 0.36, LAV, null) + leaf(0, -1.55, 40, 0.7, 0.36, MID, null);
    out += circle(0, -1.62, 0.15, 'fill="' + PLUM + '"');
    return '<g>' + out + '</g>';
  }

  function motif(numberColor, box, draw) {
    return { numberColor: numberColor, box: box, size: [box[2] - box[0], box[3] - box[1]], draw: draw };
  }

  root.DECOR_MOTIFS = {
    wreath:       motif(PLUM,  [-3.3, -3.0, 3.3, 1.3], drawWreath),
    bow:          motif(PLUM,  [-2.7, -2.72, 2.7, 1.3], drawBow),
    tag:          motif(PLUM,  [-1.95, -4.4, 2.15, 1.3], drawTag),
    snowflake:    motif(PLUM,  [-3.1, -3.9, 3.1, 1.3], drawSnowflake),
    ornament:     motif(PLUM,  [-2.45, -3.97, 2.45, 1.3], function () { return ornament(false); }),
    ornamentDark: motif(WHITE, [-2.45, -3.97, 2.45, 1.3], function () { return ornament(true); }),
    holly:        motif(PLUM,  [-3.5, -3.3, 2.15, 1.3], drawHolly),
    starburst:    motif(PLUM,  [-2.8, -2.7, 2.8, 1.3], drawStarburst),
    ribbon:       motif(PLUM,  [-3.4, -1.45, 3.4, 1.3], drawRibbon),
    plaque:       motif(PLUM,  [-2.05, -2.67, 2.05, 1.3], function () { return plaque(false); }),
    plaqueDark:   motif(WHITE, [-2.05, -2.67, 2.05, 1.3], function () { return plaque(true); }),
    moon:         motif(WHITE, [-3.1, -3.25, 3.0, 1.3], drawMoon),

    // festive set (box width <= 5.4, y0 >= -3.7)
    tree:             motif(PLUM,  [-2.7, -3.7, 2.7, 1.3], drawTree),
    present:          motif(PLUM,  [-2.7, -3.7, 2.7, 1.3], function () { return present(false); }),
    presentDark:      motif(WHITE, [-2.7, -3.7, 2.7, 1.3], function () { return present(true); }),
    bell:             motif(PLUM,  [-2.7, -3.7, 2.7, 1.3], drawBell),
    mitten:           motif(PLUM,  [-2.7, -3.7, 2.7, 1.3], drawMitten),
    gingerbreadHouse: motif(PLUM,  [-2.7, -3.7, 2.7, 1.3], drawGingerbread),
    snowman:          motif(PLUM,  [-2.7, -3.7, 2.7, 1.3], drawSnowman),
    candyCane:        motif(PLUM,  [-2.7, -3.7, 2.7, 1.3], drawCandyCane),
    reindeer:         motif(PLUM,  [-2.7, -3.7, 2.7, 1.3], drawReindeer)
  };
  /* ==================================================================
   * DECOR_ACCENTS: festive accents that attach to the page's standard
   * number badge (circle r 2.4 at (0,0) with a 0.3 silver ring). Nothing
   * here enters radius 2.25 (only caps/knots sit on the rim), nothing
   * goes below y = 2.55, and each box (which includes the badge, to
   * +-2.55) is at most 7 x 7. Drawn on top of the badge unless an
   * accent says layer: 'back'.
   * ================================================================== */

  function polar(r, deg) {
    var t = deg * PI / 180;
    return [r * Math.cos(t), r * Math.sin(t)];
  }

  /* --------------------------------------------------------------- a: bow */
  function accentBow() {
    var out = '';
    // tails hugging the rim, outside it
    out += path('M-0.15 -2.62Q-1.35 -2.95 -2.05 -2.15L-2.32 -1.62L-2.0 -1.75L-1.82 -1.42L-1.62 -1.95Q-1.0 -2.6 -0.1 -2.45Z', 'fill="' + MID + '"');
    out += path('M0.15 -2.62Q1.35 -2.95 2.05 -2.15L2.32 -1.62L2.0 -1.75L1.82 -1.42L1.62 -1.95Q1.0 -2.6 0.1 -2.45Z', 'fill="' + MID + '"');
    out += '<g transform="translate(0 -2.62) scale(1.2)">' +
      path('M0 0C-0.35 -0.8 -1.55 -1.05 -1.62 -0.35C-1.66 0.12 -0.65 0.2 0 0Z', 'fill="' + LAV + '" stroke="' + S2 + '" stroke-width="0.06"') +
      path('M0 0C0.35 -0.8 1.55 -1.05 1.62 -0.35C1.66 0.12 0.65 0.2 0 0Z', 'fill="' + LAV + '" stroke="' + S2 + '" stroke-width="0.06"') +
      path('M-0.12 -0.03C-0.5 -0.5 -1.15 -0.62 -1.22 -0.28C-0.85 -0.34 -0.45 -0.17 -0.12 -0.03Z', 'fill="' + MID + '"') +
      path('M0.12 -0.03C0.5 -0.5 1.15 -0.62 1.22 -0.28C0.85 -0.34 0.45 -0.17 0.12 -0.03Z', 'fill="' + MID + '"') +
      path('M-1.38 -0.6C-1.2 -0.76 -0.9 -0.78 -0.7 -0.7M1.38 -0.6C1.2 -0.76 0.9 -0.78 0.7 -0.7', 'fill="none" stroke="' + WHITE + '" stroke-width="0.08" stroke-linecap="round" opacity="0.85"') +
      ellipse(0, -0.05, 0.3, 0.26, 'fill="' + SILVER + '" stroke="' + S4 + '" stroke-width="0.05"') + '</g>';
    return '<g>' + out + '</g>';
  }

  /* ------------------------------------------------------- a: ornamentCap */
  function accentOrnamentCap() {
    var out = '';
    out += path('M0 -3.62L0 -4.38', 'stroke="' + S3 + '" stroke-width="0.07" stroke-linecap="round"');
    out += path('M0.02 -3.0C-0.05 -3.45 0.12 -3.72 0.38 -3.66C0.64 -3.6 0.58 -3.25 0.32 -3.22',
      'fill="none" stroke="' + S3 + '" stroke-width="0.12" stroke-linecap="round"');
    out += path('M-0.8 -2.28A2.42 2.42 0 0 1 0.8 -2.28L0.68 -2.96Q0 -3.08 -0.68 -2.96Z', 'fill="' + SILVER + '" stroke="' + S4 + '" stroke-width="0.05"');
    out += path('M-0.42 -2.97L-0.5 -2.33M0 -3.02L0 -2.3M0.42 -2.97L0.5 -2.33', 'stroke="' + S4 + '" stroke-width="0.05" fill="none"');
    out += ellipse(0, -3.04, 0.28, 0.1, 'fill="' + S2 + '" stroke="' + S4 + '" stroke-width="0.04"');
    return '<g>' + out + '</g>';
  }

  /* -------------------------------------------------------- a: wreathRing */
  function accentWreathRing() {
    var R = 2.85, out = '', fillsO = [SILVER, LAV, S2, MID], fillsI = [LIGHT, SILVER, LAV, S1];
    function branch(a0, a1, steps) {
      var s = '', i, stem = '', dir = a1 > a0 ? 1 : -1;
      for (i = 0; i <= 30; i++) {
        var p = polar(R, a0 + (a1 - a0) * i / 30);
        stem += (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]);
      }
      s += path(stem, 'fill="none" stroke="' + S3 + '" stroke-width="0.09" stroke-linecap="round"');
      for (i = 0; i < steps; i++) {
        var a = a0 + (a1 - a0) * (i + 0.2) / steps, q = polar(R, a);
        var tang = a + 90 * dir; // direction of growth (degrees, screen)
        var rot = tang + 90;     // leaf() points up at 0
        var sc = 1 - 0.2 * i / steps;
        s += leaf(q[0], q[1], rot - 36 * dir, 0.8 * sc, 0.42 * sc, fillsO[i % 4], null);
        s += leaf(q[0], q[1], rot + 30 * dir, 0.6 * sc, 0.34 * sc, fillsI[i % 4], null);
        if (i % 2 === 1) {
          var b = polar(R + 0.1, a + 4 * dir);
          s += circle(b[0], b[1], 0.12, 'fill="' + PLUM + '"');
        }
      }
      return s;
    }
    // from the lower sides up to the top (bottom left open)
    out += branch(140, 262, 8);
    out += branch(40, -82, 8);
    out += bowShape(0, -2.9, 0.55, DEEP, PLUM, LAV, false);
    return '<g>' + out + '</g>';
  }

  /* ------------------------------------------------------------- a: holly */
  function accentHolly() {
    var out = '', bx = -1.98, by = -1.98;
    out += hollyLeaf(bx, by, -8, 1.95, 0.66, MID, LIGHT);
    out += hollyLeaf(bx, by, -82, 1.95, 0.66, SILVER, S4);
    var berries = [[-1.88, -2.2], [-2.22, -1.9], [-2.28, -2.32]];
    for (var i = 0; i < berries.length; i++) {
      out += circle(berries[i][0], berries[i][1], 0.24, 'fill="' + PLUM + '" stroke="' + WHITE + '" stroke-width="0.05"');
      out += circle(berries[i][0] - 0.07, berries[i][1] - 0.07, 0.065, 'fill="' + WHITE + '" opacity="0.85"');
    }
    return '<g>' + out + '</g>';
  }

  /* -------------------------------------------------------- a: starTopper */
  function accentStarTopper() {
    var out = '', cy = -3.22, st = [], i;
    // tiny rays
    var rays = '';
    for (i = 0; i < 7; i++) {
      var a = -90 + (i - 3) * 30, p0 = polar(1.02, a), p1 = polar(i % 2 ? 1.06 : 1.18, a);
      rays += 'M' + f(p0[0]) + ' ' + f(cy + p0[1]) + 'L' + f(p1[0]) + ' ' + f(cy + p1[1]);
    }
    out += path(rays, 'stroke="' + S3 + '" stroke-width="0.08" stroke-linecap="round"');
    out += path(rrect(-0.24, -2.72, 0.24, -2.3, 0.08), 'fill="' + S2 + '" stroke="' + S4 + '" stroke-width="0.04"');
    for (i = 0; i < 10; i++) {
      var r = i % 2 ? 0.36 : 0.86, t = -PI / 2 + i * PI / 5;
      st.push([r * Math.cos(t), cy + r * Math.sin(t)]);
    }
    out += path(roundedPoly(st, 0.06), 'fill="' + SILVER + '" stroke="' + S4 + '" stroke-width="0.06" stroke-linejoin="round"');
    out += path('M0 ' + f(cy - 0.62) + 'L0 ' + f(cy - 0.05), 'stroke="' + WHITE + '" stroke-width="0.07" stroke-linecap="round" opacity="0.8"');
    return '<g>' + out + '</g>';
  }

  /* ----------------------------------------------------------- a: antlers */
  function accentAntlers() {
    var d = 'M0.95 -2.25C1.2 -2.9 1.25 -3.5 1.0 -4.05M1.15 -2.95C1.6 -3.05 1.95 -3.4 2.05 -3.85M1.2 -3.5C0.95 -3.72 0.72 -3.85 0.5 -3.92M1.62 -3.2C1.95 -3.15 2.3 -3.18 2.5 -3.35';
    var g = function (sx) {
      return '<g transform="scale(' + sx + ' 1)">' +
        path(d, 'fill="none" stroke="' + S4 + '" stroke-width="0.3" stroke-linecap="round"') +
        path(d, 'fill="none" stroke="' + S1 + '" stroke-width="0.14" stroke-linecap="round"') + '</g>';
    };
    var ear = function (sx) {
      return '<g transform="scale(' + sx + ' 1)">' +
        path('M1.75 -1.75C2.3 -2.3 3.05 -2.35 3.3 -2.1C3.05 -1.55 2.5 -1.25 1.95 -1.3Z', 'fill="' + LAV + '"') +
        path('M2.05 -1.72C2.45 -2.0 2.88 -2.06 3.04 -2.0C2.84 -1.7 2.5 -1.53 2.15 -1.52Z', 'fill="' + PALE + '"') + '</g>';
    };
    return '<g>' + g(1) + g(-1) + ear(1) + ear(-1) + '</g>';
  }

  /* --------------------------------------------------------- a: candyCane */
  function accentCandyCane() {
    var cane = 'M2.95 2.2L2.68 -0.95A0.62 0.62 0 0 1 3.92 -1.0L3.9 -0.62';
    var out = '';
    out += path(cane, 'fill="none" stroke="' + S3 + '" stroke-width="0.56" stroke-linecap="round"');
    out += path(cane, 'fill="none" stroke="' + WHITE + '" stroke-width="0.44" stroke-linecap="round"');
    out += path(cane, 'fill="none" stroke="' + LAV + '" stroke-width="0.44" stroke-dasharray="0.2 0.22"');
    out += bowShape(2.88, -0.4, 0.36, PLUM, DEEP, S1, false);
    return '<g>' + out + '</g>';
  }

  /* ---------------------------------------------------- a: snowflakeCrown */
  function miniFlake(x, y, r, deg) {
    var d = '', i;
    for (i = 0; i < 6; i++) {
      var a = deg + i * 60, p = polar(r, a), m = polar(r * 0.55, a), b1 = polar(r * 0.28, a + 40), b2 = polar(r * 0.28, a - 40);
      d += 'M' + f(x) + ' ' + f(y) + 'L' + f(x + p[0]) + ' ' + f(y + p[1]) +
        'M' + f(x + m[0] + b1[0]) + ' ' + f(y + m[1] + b1[1]) + 'L' + f(x + m[0]) + ' ' + f(y + m[1]) +
        'L' + f(x + m[0] + b2[0]) + ' ' + f(y + m[1] + b2[1]);
    }
    return path(d, 'fill="none" stroke="' + S4 + '" stroke-width="0.17" stroke-linecap="round" stroke-linejoin="round"') +
      path(d, 'fill="none" stroke="' + S1 + '" stroke-width="0.07" stroke-linecap="round" stroke-linejoin="round"') +
      circle(x, y, r * 0.14, 'fill="' + WHITE + '" stroke="' + S3 + '" stroke-width="0.04"');
  }
  function accentSnowflakeCrown() {
    var out = '';
    out += miniFlake(0, -3.45, 0.85, -90);
    var l = polar(3.3, -142), r = polar(3.3, -38);
    out += miniFlake(l[0], l[1], 0.6, -90) + miniFlake(r[0], r[1], 0.6, -90);
    var dots = [polar(3.0, -115), polar(3.0, -65), polar(3.15, -168), polar(3.15, -12)];
    for (var i = 0; i < dots.length; i++) out += circle(dots[i][0], dots[i][1], 0.09, 'fill="' + (i < 2 ? LIGHT : S2) + '"');
    return '<g>' + out + '</g>';
  }

  /* ------------------------------------------------------------- a: bells */
  function miniBell(x, y, s, rot) {
    return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(rot) + ') scale(' + f(s) + ')">' +
      path('M-0.95 0.95C-0.7 0.7 -0.75 -0.1 -0.72 -0.45C-0.68 -0.95 -0.35 -1.15 0 -1.15C0.35 -1.15 0.68 -0.95 0.72 -0.45C0.75 -0.1 0.7 0.7 0.95 0.95Z',
        'fill="' + SILVER + '" stroke="' + S4 + '" stroke-width="0.07"') +
      path(rrect(-1.0, 0.85, 1.0, 1.1, 0.12), 'fill="' + S2 + '" stroke="' + S4 + '" stroke-width="0.06"') +
      circle(0, 1.22, 0.2, 'fill="' + S3 + '"') +
      path('M-0.45 -0.55C-0.42 -0.8 -0.25 -0.95 -0.05 -1.0', 'fill="none" stroke="' + WHITE + '" stroke-width="0.12" stroke-linecap="round"') + '</g>';
  }
  function accentBells() {
    var out = '';
    out += path('M2.2 -2.35C2.75 -1.9 2.95 -1.5 2.92 -1.05M2.2 -2.35C2.95 -2.15 3.5 -1.85 3.72 -1.45',
      'fill="none" stroke="' + LAV + '" stroke-width="0.12" stroke-linecap="round"');
    out += miniBell(2.98, -0.5, 0.52, 10);
    out += miniBell(3.72, -0.95, 0.46, -14);
    out += bowShape(2.2, -2.4, 0.55, LAV, MID, S1, false);
    return '<g>' + out + '</g>';
  }

  /* --------------------------------------------------------- a: mistletoe */
  function accentMistletoe() {
    var out = '', by = -3.72;
    out += path('M0 -4.38L0 ' + f(by), 'stroke="' + S3 + '" stroke-width="0.07" stroke-linecap="round"');
    out += leaf(0, by, -148, 1.05, 0.42, MID, LAV);
    out += leaf(0, by, 148, 1.05, 0.42, LIGHT, LAV);
    out += leaf(0, by, -106, 1.35, 0.5, LAV, MID);
    out += leaf(0, by, 106, 1.35, 0.5, SILVER, S4);
    var berries = [[-0.22, -3.3], [0.2, -3.28], [0, -3.08], [0, -3.48]];
    for (var i = 0; i < berries.length; i++) {
      out += circle(berries[i][0], berries[i][1], 0.16, 'fill="' + WHITE + '" stroke="' + S3 + '" stroke-width="0.05"');
    }
    out += bowShape(0, by - 0.05, 0.45, PLUM, DEEP, LAV, false);
    return '<g>' + out + '</g>';
  }

  /* ---------------------------------------------------------- a: sparkles */
  function accentSparkles() {
    var out = '';
    var sp = [[-2.75, -2.05, 0.5, S2], [-1.15, -3.4, 0.34, LIGHT], [1.55, -3.15, 0.58, S1], [3.1, -1.2, 0.38, LIGHT], [2.95, -2.55, 0.22, S2]];
    for (var i = 0; i < sp.length; i++) {
      out += '<g stroke="' + S4 + '" stroke-width="0.04">' + sparkle(sp[i][0], sp[i][1], sp[i][2], sp[i][3]) + '</g>';
    }
    out += circle(-3.15, -0.95, 0.08, 'fill="' + S2 + '"') + circle(0.15, -3.55, 0.09, 'fill="' + S2 + '"') + circle(2.35, -3.25, 0.07, 'fill="' + LIGHT + '"');
    return '<g>' + out + '</g>';
  }

  /* ------------------------------------------------------- a: ribbonTails */
  function accentRibbonTails() {
    var out = '';
    var tail = 'M-1.45 1.95Q-2.3 1.85 -2.75 1.45L-3.4 1.95L-3.05 2.12L-3.3 2.5L-2.55 2.12Q-2.0 2.42 -1.2 2.3Z';
    out += path(tail, 'fill="' + LAV + '" stroke="' + MID + '" stroke-width="0.05" stroke-linejoin="round"');
    out += '<g transform="scale(-1 1)">' + path(tail, 'fill="' + MID + '" stroke="' + DEEP + '" stroke-width="0.05" stroke-linejoin="round"') + '</g>';
    out += path('M-1.6 2.08Q-2.2 2.05 -2.7 1.75M1.6 2.08Q2.2 2.05 2.7 1.75', 'fill="none" stroke="' + S1 + '" stroke-width="0.06" stroke-linecap="round" opacity="0.8"');
    return '<g>' + out + '</g>';
  }

  function accent(box, draw, layer) {
    var a = { box: box, size: [box[2] - box[0], box[3] - box[1]], draw: draw };
    if (layer) a.layer = layer;
    return a;
  }

  root.DECOR_ACCENTS = {
    bow:            accent([-2.55, -3.95, 2.55, 2.55], accentBow),
    ornamentCap:    accent([-2.55, -4.45, 2.55, 2.55], accentOrnamentCap),
    wreathRing:     accent([-3.35, -3.35, 3.35, 2.55], accentWreathRing),
    holly:          accent([-4.1, -4.1, 2.55, 2.55], accentHolly),
    starTopper:     accent([-2.55, -4.45, 2.55, 2.55], accentStarTopper),
    antlers:        accent([-3.35, -4.3, 3.35, 2.55], accentAntlers),
    candyCane:      accent([-2.55, -2.55, 4.25, 2.55], accentCandyCane),
    snowflakeCrown: accent([-3.25, -4.45, 3.25, 2.55], accentSnowflakeCrown),
    bells:          accent([-2.55, -2.95, 4.4, 2.55], accentBells),
    mistletoe:      accent([-2.55, -4.45, 2.55, 2.55], accentMistletoe),
    sparkles:       accent([-3.35, -3.85, 3.55, 2.55], accentSparkles),
    ribbonTails:    accent([-3.45, -2.55, 3.45, 2.55], accentRibbonTails, 'back')
  };
})(this);
