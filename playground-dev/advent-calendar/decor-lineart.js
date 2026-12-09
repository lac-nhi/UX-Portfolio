/* decor-lineart.js — sculpted silver-relief charms for the drawer fronts.
   Plain ES5, no dependencies. Exposes window.LINE_ART, window.RELIEF and window.GIFT_ART.

   LINE_ART: each entry is { w, h, kind: 'tall'|'square'|'wide', draw: function (uid) -> SVG markup }.
   The markup is a HEIGHT MAP in the box (0,0)-(w,h), star units, top-left origin:
     grayscale = height (white = highest, darker = lower), transparent = the drawer surface.
   Domes, cylinders, cones and bevelled facets are modelled with grayscale gradients; raised and
   engraved details are white / black overlays with opacity (relative raise / groove).
   Every id created is prefixed with `uid` (the same drawing is rendered many times per page).

   RELIEF.filter(id, pxPerUnit) returns the <filter> that lights a height map as polished silver
   (light from the upper left) and adds a contact shadow. Apply it to a group OUTSIDE any
   mirroring transform, and regenerate it when the device scale changes.

   GIFT_ART: { w, h, draw } — a small full-colour gift box for the inside of an opened drawer. */
(function () {
  'use strict';

  var RAD = Math.PI / 180, AUTO = 0;

  function n(v) { return Math.round(v * 1000) / 1000; }
  function xy(x, y) { return n(x) + ',' + n(y); }
  function hex(v) {
    var s = Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16);
    if (s.length < 2) s = '0' + s;
    return '#' + s + s + s;
  }
  function pt(cx, cy, r, deg) { return [cx + r * Math.cos(deg * RAD), cy + r * Math.sin(deg * RAD)]; }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function seg(a, b) { return 'M' + xy(a[0], a[1]) + 'L' + xy(b[0], b[1]); }
  function poly(pts) {
    var d = '', i;
    for (i = 0; i < pts.length; i++) d += (i ? 'L' : 'M') + xy(pts[i][0], pts[i][1]);
    return d + 'Z';
  }
  /* circular arc from angle a0 to a1 (degrees, increasing = clockwise on screen) */
  function arc(cx, cy, r, a0, a1) {
    var s = pt(cx, cy, r, a0), e = pt(cx, cy, r, a1);
    return 'M' + xy(s[0], s[1]) + 'A' + n(r) + ',' + n(r) + ' 0 ' + ((a1 - a0) > 180 ? 1 : 0) + ' 1 ' + xy(e[0], e[1]);
  }

  /* ---- per-drawing context: collects uid-prefixed gradient / clip definitions ---- */
  function Ctx(uid) { this.u = uid || ('la' + (AUTO++)); this.k = 0; this.defs = ''; this.cache = {}; }
  Ctx.prototype.add = function (tag, attrs, inner, key) {
    if (key && this.cache[key]) return this.cache[key];
    var id = this.u + '-' + (this.k++);
    this.defs += '<' + tag + ' id="' + id + '"' + attrs + '>' + inner + '</' + tag + '>';
    if (key) this.cache[key] = 'url(#' + id + ')';
    return 'url(#' + id + ')';
  };
  function stops(a) {
    var s = '', i;
    for (i = 0; i < a.length; i++) {
      s += '<stop offset="' + n(a[i][0]) + '" stop-color="' + hex(a[i][1]) + '"' +
        (a[i].length > 2 ? ' stop-opacity="' + n(a[i][2]) + '"' : '') + '/>';
    }
    return s;
  }
  var DOME_T = [0, 0.3, 0.5, 0.7, 0.85, 0.95, 1], CYL_T = [0, 0.04, 0.12, 0.28, 0.5, 0.72, 0.88, 0.96, 1];
  function domeStops(lo, hi) {
    var a = [], i, t;
    for (i = 0; i < DOME_T.length; i++) { t = DOME_T[i]; a.push([t, lo + (hi - lo) * Math.sqrt(1 - t * t)]); }
    return stops(a);
  }
  function cylStops(lo, hi) {
    var a = [], i, t;
    for (i = 0; i < CYL_T.length; i++) { t = CYL_T[i]; a.push([t, lo + (hi - lo) * Math.sqrt(1 - (2 * t - 1) * (2 * t - 1))]); }
    return stops(a);
  }
  /* dome fitted to the shape's bounding box (elliptical for elongated shapes) */
  Ctx.prototype.dome = function (lo, hi) {
    return this.add('radialGradient', ' cx="0.5" cy="0.5" r="0.5"', domeStops(lo, hi), 'd' + lo + '_' + hi);
  };
  Ctx.prototype.domeAt = function (cx, cy, r, lo, hi) {
    return this.add('radialGradient', ' gradientUnits="userSpaceOnUse" cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r) + '"', domeStops(lo, hi));
  };
  Ctx.prototype.rad = function (cx, cy, r, st) {
    return this.add('radialGradient', ' gradientUnits="userSpaceOnUse" cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r) + '"', stops(st));
  };
  Ctx.prototype.lin = function (x1, y1, x2, y2, st) {
    return this.add('linearGradient', ' gradientUnits="userSpaceOnUse" x1="' + n(x1) + '" y1="' + n(y1) + '" x2="' + n(x2) + '" y2="' + n(y2) + '"',
      typeof st === 'string' ? st : stops(st));
  };
  /* half-cylinder running vertically (profile across x) / horizontally (profile across y) */
  Ctx.prototype.cylH = function (x1, x2, lo, hi) { return this.lin(x1, 0, x2, 0, cylStops(lo, hi)); };
  Ctx.prototype.cylV = function (y1, y2, lo, hi) { return this.lin(0, y1, 0, y2, cylStops(lo, hi)); };
  /* soft white swelling, fitted to the bounding box (use inside a clip) */
  Ctx.prototype.glow = function (op) {
    return this.add('radialGradient', ' cx="0.5" cy="0.5" r="0.5"', stops([[0, 1, op], [0.45, 1, op * 0.72], [0.8, 1, op * 0.25], [1, 1, 0]]), 'g' + op);
  };
  Ctx.prototype.clip = function (d) { return this.add('clipPath', '', '<path d="' + d + '"/>'); };
  Ctx.prototype.wrap = function (body) {
    return '<defs>' + this.defs + '</defs><g fill="none" stroke-linecap="round" stroke-linejoin="round">' + body + '</g>';
  };

  /* ---- height-map primitives ---- */
  function P(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function S(d, v, w, extra) { return '<path d="' + d + '" stroke="' + hex(v) + '" stroke-width="' + n(w) + '"' + (extra || '') + '/>'; }
  /* relative raise (white) / groove (black) overlays */
  function up(d, op) { return '<path d="' + d + '" fill="#ffffff" fill-opacity="' + op + '"/>'; }
  function dn(d, op) { return '<path d="' + d + '" fill="#000000" fill-opacity="' + op + '"/>'; }
  function upS(d, op, w) { return '<path d="' + d + '" stroke="#ffffff" stroke-opacity="' + op + '" stroke-width="' + n(w) + '"/>'; }
  function dnS(d, op, w) { return '<path d="' + d + '" stroke="#000000" stroke-opacity="' + op + '" stroke-width="' + n(w) + '"/>'; }
  /* bevelled bar along a path: three stacked strokes (base, shoulder, crest) */
  function ridge(d, W, lo, hi) {
    return S(d, lo, W) + S(d, (lo + hi) / 2, W * 0.62) + S(d, hi, W * 0.26);
  }
  function circle(x, y, r, attrs) { return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '"' + attrs + '/>'; }
  function ellipse(x, y, rx, ry, attrs) { return '<ellipse cx="' + n(x) + '" cy="' + n(y) + '" rx="' + n(rx) + '" ry="' + n(ry) + '"' + attrs + '/>'; }
  /* little sphere */
  function ball(c, x, y, r, lo, hi) { return circle(x, y, r, ' fill="' + c.dome(lo == null ? 0.35 : lo, hi == null ? 1 : hi) + '"'); }
  /* tiny flat bead (the smoothing blur rounds it) */
  function bead(x, y, r, v) { return circle(x, y, r, ' fill="' + hex(v == null ? 0.6 : v) + '"'); }
  function ring(x, y, r, w, v) { return circle(x, y, r, ' stroke="' + hex(v) + '" stroke-width="' + w + '"'); }

  /* facet: a plane that is `hi` along the edge A-B and falls to `lo` at the vertex L */
  function tri(c, A, B, L, hi, lo) {
    var dx = B[0] - A[0], dy = B[1] - A[1], t = ((L[0] - A[0]) * dx + (L[1] - A[1]) * dy) / (dx * dx + dy * dy),
        F = [A[0] + t * dx, A[1] + t * dy];
    return P(poly([A, B, L]), c.lin(F[0], F[1], L[0], L[1], [[0, hi], [1, lo]]));
  }
  /* facet: a plane that is `hi` at the apex C and falls to `lo` along the edge V1-V2 */
  function fan(c, C, V1, V2, hi, lo) {
    var dx = V2[0] - V1[0], dy = V2[1] - V1[1], t = ((C[0] - V1[0]) * dx + (C[1] - V1[1]) * dy) / (dx * dx + dy * dy),
        F = [V1[0] + t * dx, V1[1] + t * dy];
    return P(poly([C, V1, V2]), c.lin(C[0], C[1], F[0], F[1], [[0, hi], [1, lo]]));
  }
  function starPts(cx, cy, R, r) {
    var a = [], i;
    for (i = 0; i < 10; i++) a.push(pt(cx, cy, (i % 2) ? r : R, -90 + i * 36));
    return a;
  }
  /* folded five-point star: ten bevelled facets meeting on ridges that run to the points */
  function starF(c, cx, cy, R, r, lo, hi) {
    var a = starPts(cx, cy, R, r), C = [cx, cy], s, i;
    lo = lo == null ? 0.6 : lo; hi = hi == null ? 1 : hi;
    s = P(poly(a), hex((lo + hi) / 2), ' stroke="' + hex(lo) + '" stroke-width="0.05"');
    for (i = 0; i < 10; i += 2) s += tri(c, C, a[i], a[i + 1], hi, lo) + tri(c, C, a[i], a[(i + 9) % 10], hi, lo);
    return s;
  }
  function starFlat(cx, cy, R, v) { return P(poly(starPts(cx, cy, R, R * 0.45)), hex(v == null ? 0.85 : v)); }
  /* faceted four-point sparkle */
  function sparkF(c, x, y, R, lo, hi) {
    var C = [x, y], tips = [], waist = [], all = [], i, s;
    lo = lo == null ? 0.4 : lo; hi = hi == null ? 1 : hi;
    for (i = 0; i < 4; i++) { tips.push(pt(x, y, R, -90 + i * 90)); waist.push(pt(x, y, R * 0.3, -45 + i * 90)); }
    for (i = 0; i < 4; i++) { all.push(tips[i]); all.push(waist[i]); }
    s = P(poly(all), hex((lo + hi) / 2), ' stroke="' + hex(lo) + '" stroke-width="0.05"');
    for (i = 0; i < 4; i++) s += tri(c, C, tips[i], waist[i], hi, lo) + tri(c, C, tips[(i + 1) % 4], waist[i], hi, lo);
    return s;
  }
  /* small flat sparkle (concave diamond) */
  function spark(x, y, r) {
    var k = r * 0.2;
    return 'M' + xy(x, y - r) + 'Q' + xy(x + k, y - k) + ' ' + xy(x + r, y) + 'Q' + xy(x + k, y + k) + ' ' + xy(x, y + r) +
      'Q' + xy(x - k, y + k) + ' ' + xy(x - r, y) + 'Q' + xy(x - k, y - k) + ' ' + xy(x, y - r) + 'Z';
  }
  function sparkS(x, y, r, v) { return P(spark(x, y, r), hex(v == null ? 0.62 : v)); }

  /* plump almond leaf from (x,y) pointing at angle a (deg), with an engraved midrib */
  function leaf(c, x, y, a, len, wid, lo, hi) {
    return '<g transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + n(a) + ')">' +
      P('M0,0Q' + n(len / 2) + ',' + n(-wid) + ' ' + n(len) + ',0Q' + n(len / 2) + ',' + n(wid) + ' 0,0Z', c.dome(lo == null ? 0.22 : lo, hi == null ? 1 : hi)) +
      dnS('M' + n(len * 0.14) + ',0L' + n(len * 0.84) + ',0', 0.36, 0.055) + '</g>';
  }
  function holly(c, x, y, a, L, w) {
    function e(s, rev) {
      var q = [[0.14, 0.15, 0.25, 1], [0.38, 0.4, 0.52, 0.95], [0.64, 0.4, 0.77, 0.8], [0.86, 0.25, 1, 0]], d = '', i, j;
      if (!rev) for (i = 0; i < 4; i++) d += 'Q' + xy(q[i][0] * L, -q[i][1] * w * s) + ' ' + xy(q[i][2] * L, -q[i][3] * w * s);
      else for (i = 3; i >= 0; i--) { j = i ? q[i - 1] : [0, 0, 0, 0]; d += 'Q' + xy(q[i][0] * L, -q[i][1] * w * s) + ' ' + xy(j[2] * L, -j[3] * w * s); }
      return d;
    }
    return '<g transform="translate(' + n(x) + ' ' + n(y) + ') rotate(' + n(a) + ')">' +
      P('M0,0' + e(1, false) + e(-1, true) + 'Z', c.dome(0.45, 0.95)) +
      dnS('M' + n(0.1 * L) + ',0L' + n(0.86 * L) + ',0', 0.3, 0.05) + '</g>';
  }
  /* tapered limb between two points */
  function limb(x1, y1, x2, y2, w1, w2) {
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy), nx = -dy / len, ny = dx / len;
    return poly([[x1 + nx * w1, y1 + ny * w1], [x2 + nx * w2, y2 + ny * w2], [x2 - nx * w2, y2 - ny * w2], [x1 - nx * w1, y1 - ny * w1]]);
  }
  /* tapered stream along a cubic bezier (w0 at the start, a point at the end) */
  function stream(p0, c1, c2, p3, w0) {
    var N = 24, i, t, u, x, y, dx, dy, l, w, top = [], bot = [];
    for (i = 0; i <= N; i++) {
      t = i / N; u = 1 - t;
      x = u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0];
      y = u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1];
      dx = 3 * u * u * (c1[0] - p0[0]) + 6 * u * t * (c2[0] - c1[0]) + 3 * t * t * (p3[0] - c2[0]);
      dy = 3 * u * u * (c1[1] - p0[1]) + 6 * u * t * (c2[1] - c1[1]) + 3 * t * t * (p3[1] - c2[1]);
      l = Math.sqrt(dx * dx + dy * dy) || 1; w = w0 * (1 - t) * 0.5 + 0.02;
      top.push([x - dy / l * w, y + dx / l * w]); bot.unshift([x + dy / l * w, y - dx / l * w]);
    }
    return poly(top.concat(bot));
  }
  function qpt(x0, y0, cx, cy, x1, y1, t) {
    var u = 1 - t;
    return {
      x: u * u * x0 + 2 * u * t * cx + t * t * x1,
      y: u * u * y0 + 2 * u * t * cy + t * t * y1,
      a: Math.atan2(2 * u * (cy - y0) + 2 * t * (y1 - cy), 2 * u * (cx - x0) + 2 * t * (x1 - cx)) / RAD
    };
  }
  function mirrorX(w, inner) { return '<g transform="matrix(-1 0 0 1 ' + n(w) + ' 0)">' + inner + '</g>'; }

  /* puffy satin bow centred on its knot at (x,y); s = half span. opts: tails (default true), lift (deg) */
  function bow(c, x, y, s, opts) {
    opts = opts || {};
    var k = 1 / s, lift = opts.lift || 0,
        loop = P('M-0.1,-0.12C-0.45,-0.82 -1.12,-0.76 -1.1,-0.15C-1.08,0.38 -0.5,0.32 -0.1,0.12Z', c.dome(0.4, 1)) +
          dn('M-0.3,-0.03C-0.5,-0.4 -0.86,-0.43 -0.88,-0.15C-0.88,0.08 -0.6,0.09 -0.3,0.02Z', 0.5) +
          dnS('M-0.2,-0.12C-0.35,-0.42 -0.6,-0.58 -0.85,-0.56', 0.22, 0.05 * k),
        out = '<g transform="translate(' + n(x) + ' ' + n(y) + ') scale(' + n(s) + ')">';
    if (opts.tails !== false) {
      out += P('M-0.14,0.1C-0.22,0.5 -0.45,0.85 -0.78,1.1L-0.5,1.06L-0.4,1.3C-0.16,0.95 0.04,0.6 0.08,0.2Z', hex(0.6)) +
        upS('M-0.1,0.3C-0.2,0.6 -0.36,0.86 -0.56,1.04', 0.3, 0.1) +
        P('M0.14,0.1C0.26,0.48 0.5,0.78 0.84,1.0L0.56,1.0L0.48,1.24C0.22,0.95 0.0,0.62 -0.06,0.2Z', hex(0.55)) +
        upS('M0.12,0.3C0.24,0.56 0.4,0.8 0.6,0.96', 0.3, 0.1);
    }
    out += '<g transform="rotate(' + lift + ')">' + loop + '</g><g transform="scale(-1 1) rotate(' + lift + ')">' + loop + '</g>';
    out += P('M-0.17,-0.19Q0,-0.25 0.17,-0.19Q0.23,0 0.17,0.2Q0,0.26 -0.17,0.2Q-0.23,0 -0.17,-0.19Z', c.dome(0.62, 1)) +
      dnS('M0.06,-0.12Q0.1,0 0.06,0.13', 0.22, 0.045 * k);
    return out + '</g>';
  }

  var A = {};

  /* ---------------- TALL ---------------- */

  A.archWindow = { w: 4, h: 6, kind: 'tall', draw: function (uid) {
    var c = new Ctx(uid), a, bars = 'M2,2.3V5.3M0.8,3.3H3.2M0.8,4.3H3.2M0.8,2.3H3.2' + arc(2, 2.3, 0.38, 180, 360);
    for (a = 210; a <= 330; a += 30) bars += seg(pt(2, 2.3, 0.38, a), pt(2, 2.3, 1.2, a));
    return c.wrap(
      /* wall plate, recessed glazing, glazing bars */
      P('M0.3,5.3V2.3A1.7,1.7 0 0 1 3.7,2.3V5.3Z', hex(0.5)) +
      P('M0.8,5.3V2.3A1.2,1.2 0 0 1 3.2,2.3V5.3Z', hex(0.14)) +
      S(bars, 0.46, 0.16) + S(bars, 0.66, 0.06) +
      /* rounded architrave */
      ridge('M0.54,5.3V2.3A1.46,1.46 0 0 1 3.46,2.3V5.3', 0.34, 0.66, 1) +
      /* keystone */
      P('M1.68,0.26H2.32L2.2,1.12H1.8Z', c.cylH(1.68, 2.32, 0.7, 1)) +
      /* bull-nosed sill on a plinth */
      P('M0.3,5.58H3.7V5.86H0.3Z', hex(0.5)) +
      P('M0.05,5.28H3.95V5.62H0.05Z', c.cylV(5.28, 5.62, 0.6, 1)) +
      sparkS(3.62, 0.5, 0.26) + bead(3.2, 0.2, 0.07) + bead(0.42, 0.62, 0.08) + bead(0.74, 0.3, 0.06)
    );
  } };

  A.frenchDoors = { w: 4.4, h: 6.4, kind: 'tall', draw: function (uid) {
    var c = new Ctx(uid), a, fan = arc(2.2, 2.1, 0.44, 180, 360) + arc(2.2, 2.1, 0.96, 180, 360);
    for (a = 216; a <= 324; a += 27) fan += seg(pt(2.2, 2.1, 0.44, a), pt(2.2, 2.1, 1.48, a));
    function door(x0) {
      var x1 = x0 + 0.17, x2 = x0 + 1.15, xm = (x1 + x2) / 2;
      return P('M' + n(x0) + ',2.4H' + n(x0 + 1.32) + 'V6.05H' + n(x0) + 'Z', hex(0.5)) +
        P('M' + n(x1) + ',2.6H' + n(x2) + 'V4.84H' + n(x1) + 'Z', hex(0.14)) +
        S('M' + n(xm) + ',2.6V4.84M' + n(x1) + ',3.35H' + n(x2) + 'M' + n(x1) + ',4.1H' + n(x2), 0.5, 0.1, ' stroke-linecap="butt"') +
        /* fielded lower panel */
        P('M' + n(x1) + ',5.08H' + n(x2) + 'V5.84H' + n(x1) + 'Z', hex(0.34)) +
        P('M' + n(x1 + 0.13) + ',5.21H' + n(x2 - 0.13) + 'V5.71H' + n(x1 + 0.13) + 'Z', hex(0.72));
    }
    return c.wrap(
      P('M0.3,6.05V2.1A1.9,1.9 0 0 1 4.1,2.1V6.05Z', hex(0.5)) +
      P('M0.74,6.05V2.1A1.46,1.46 0 0 1 3.66,2.1V6.05Z', hex(0.14)) +
      S(fan, 0.46, 0.14) + S(fan, 0.66, 0.05) +
      door(0.84) + door(2.24) +
      /* transom */
      P('M0.74,2.06H3.66V2.4H0.74Z', c.cylV(2.06, 2.4, 0.55, 0.95)) +
      ball(c, 2.03, 4.97, 0.085, 0.7, 1) + ball(c, 2.37, 4.97, 0.085, 0.7, 1) +
      ridge('M0.52,6.05V2.1A1.68,1.68 0 0 1 3.88,2.1V6.05', 0.34, 0.66, 1) +
      /* threshold */
      P('M0.05,6.03H4.35V6.34H0.05Z', c.cylV(6.03, 6.34, 0.6, 1)) +
      sparkS(0.5, 0.52, 0.28) + bead(0.92, 0.24, 0.07) + bead(3.95, 0.5, 0.08) + bead(3.62, 0.2, 0.06)
    );
  } };

  A.ornament = { w: 3, h: 6, kind: 'tall', draw: function (uid) {
    var c = new Ctx(uid), band = 'M0.19,3.42Q1.5,4.06 2.81,3.42L2.78,3.98Q1.5,4.66 0.22,3.98Z', i, xs = [0.6, 1.05, 1.5, 1.95, 2.4], beads = '', t;
    for (i = 0; i < 5; i++) { t = (xs[i] - 0.2) / 2.6; beads += circle(xs[i], 3.7 + 2 * t * (1 - t) * 0.66, 0.1, ' fill="#ffffff" fill-opacity="0.6"'); }
    return c.wrap(
      S('M1.5,0.12V1.45', 0.5, 0.09) + bead(1.5, 0.5, 0.07, 0.8) + bead(1.5, 0.98, 0.07, 0.8) +
      ring(1.5, 1.62, 0.2, 0.11, 0.8) +
      /* finial drop (behind the ball) */
      P('M1.26,4.9L1.5,5.5L1.74,4.9Z', c.cylH(1.26, 1.74, 0.4, 0.9)) + ball(c, 1.5, 5.68, 0.15) +
      /* the ball: a true dome */
      ball(c, 1.5, 3.7, 1.35, 0.2, 1) +
      /* raised jewelled band, engraved edges */
      up(band, 0.26) + dnS('M0.19,3.42Q1.5,4.06 2.81,3.42M0.22,3.98Q1.5,4.66 2.78,3.98', 0.3, 0.05) + beads +
      /* engraved star + ribbed cap */
      P('M1.12,1.84H1.88L1.8,2.44H1.2Z', c.cylH(1.12, 1.88, 0.5, 1)) + dnS('M1.36,1.9V2.4M1.64,1.9V2.4', 0.3, 0.05)
    );
  } };

  A.tree = { w: 3.8, h: 6.4, kind: 'tall', draw: function (uid) {
    var c = new Ctx(uid), cx = 1.9, tiers = [], i, k, m, hw, yB, u, pts, d, sc, T, v, s = '', orn, ribs;
    for (i = 0; i < 5; i++) {
      m = 4 + i; hw = 0.66 + i * 0.26; yB = 2.02 + i * 0.86; pts = [];
      for (k = 0; k <= m; k++) { u = 2 * k / m - 1; pts.push([cx + hw * u, yB + 0.2 * (1 - u * u)]); }
      T = [cx, i ? yB - 1.5 : 1.0];
      sc = 'M' + xy(pts[0][0], pts[0][1]); ribs = ''; orn = '';
      for (k = 0; k < m; k++) {
        v = [(pts[k][0] + pts[k + 1][0]) / 2, Math.min(pts[k][1], pts[k + 1][1]) - 0.24];
        sc += 'Q' + xy(v[0], v[1]) + ' ' + xy(pts[k + 1][0], pts[k + 1][1]);
        ribs += seg(lerp(v, T, 0.05), lerp(v, T, 0.5));
      }
      for (k = 1; k < m; k++) if ((k + i) % 2 === 0) orn += ball(c, pts[k][0], pts[k][1] + 0.03, 0.13, 0.7, 1);
      d = 'M' + xy(T[0], T[1]) + 'Q' + xy(T[0] + (pts[0][0] - T[0]) * 0.55, T[1] + (pts[0][1] - T[1]) * 0.8) + ' ' + xy(pts[0][0], pts[0][1]) +
        sc.replace(/^M[^Q]*/, '') + 'Q' + xy(T[0] + (pts[m][0] - T[0]) * 0.55, T[1] + (pts[m][1] - T[1]) * 0.8) + ' ' + xy(T[0], T[1]) + 'Z';
      tiers.push(
        /* cone: high down the middle, falling to the sides; sunk where it tucks under the tier above */
        P(d, c.cylH(cx - hw - 0.1, cx + hw + 0.1, 0.34, 0.9)) +
        P(d, c.lin(0, yB - 0.95, 0, yB + 0.2, [[0, 0, 0.62], [0.55, 0, 0.3], [0.9, 0, 0.04], [1, 0, 0]])) +
        dnS(ribs, 0.16, 0.07) + upS(sc, 0.4, 0.12) + orn);
    }
    s += P('M1.72,5.5H2.08V5.95H1.72Z', c.cylH(1.72, 2.08, 0.3, 0.7)) +
      P('M1.36,5.9H2.44L2.3,6.36H1.5Z', c.cylH(1.36, 2.44, 0.45, 1)) + S('M1.4,5.94H2.4', 1, 0.09);
    for (i = 4; i >= 0; i--) s += tiers[i];
    return c.wrap(s + starF(c, 1.9, 0.62, 0.56, 0.24) +
      bead(0.55, 1.0, 0.07) + bead(3.2, 1.3, 0.08) + sparkS(3.3, 0.55, 0.22) + bead(0.9, 0.45, 0.06));
  } };

  A.candle = { w: 2.4, h: 6, kind: 'tall', draw: function (uid) {
    var c = new Ctx(uid), rays = '', dots = '', a, q;
    for (a = 170; a <= 370; a += 25) {
      if ((a - 170) % 50 === 0) rays += seg(pt(1.2, 1.15, 0.82, a), pt(1.2, 1.15, 1.02, a));
      else { q = pt(1.2, 1.15, 0.92, a); dots += bead(q[0], q[1], 0.06, 0.75); }
    }
    return c.wrap(
      S(rays, 0.7, 0.1) + dots +
      /* chamberstick: foot, handle ring, bowl, rim */
      P('M0.84,5.5L0.72,5.9H1.68L1.56,5.5Z', c.cylH(0.72, 1.68, 0.35, 0.8)) +
      ring(2.08, 5.26, 0.2, 0.11, 0.7) +
      P('M0.2,4.98C0.3,5.44 0.8,5.62 1.2,5.62C1.6,5.62 2.1,5.44 2.2,4.98Z', c.cylH(0.2, 2.2, 0.4, 0.95)) +
      ellipse(1.2, 4.98, 1.0, 0.2, ' fill="' + hex(0.5) + '" stroke="' + hex(1) + '" stroke-width="0.08"') +
      /* candle: a cylinder with a sunk pool and wax drips */
      P('M0.78,2.3V4.95A0.42,0.12 0 0 0 1.62,4.95V2.3Z', c.cylH(0.78, 1.62, 0.32, 1)) +
      up('M0.86,2.3C0.86,2.72 0.84,3.02 0.97,3.02C1.1,3.02 1.08,2.7 1.08,2.3Z', 0.3) +
      up('M1.2,2.3C1.2,2.9 1.18,3.4 1.31,3.4C1.44,3.4 1.42,2.8 1.42,2.3Z', 0.3) +
      ellipse(1.2, 2.3, 0.42, 0.12, ' fill="' + hex(0.72) + '" stroke="' + hex(1) + '" stroke-width="0.05"') +
      ellipse(1.2, 2.3, 0.26, 0.06, ' fill="' + hex(0.5) + '"') +
      S('M1.2,1.8V2.28', 0.45, 0.08) +
      /* flame: a plump teardrop */
      P('M1.2,0.32C1.64,0.95 1.7,1.5 1.2,1.88C0.7,1.5 0.76,0.95 1.2,0.32Z', c.rad(1.2, 1.32, 0.62, [[0, 1], [0.5, 0.86], [0.8, 0.62], [1, 0.36]]))
    );
  } };

  A.hangingStars = { w: 3.4, h: 6, kind: 'tall', draw: function (uid) {
    var c = new Ctx(uid);
    return c.wrap(
      S('M0.75,0.27V2.5M1.7,0.33V4.18M2.65,0.27V1.62', 0.45, 0.085) +
      bead(0.75, 1.1, 0.075) + bead(0.75, 1.9, 0.075) + bead(1.7, 1.3, 0.075) + bead(1.7, 2.3, 0.075) + bead(1.7, 3.3, 0.075) + bead(2.65, 0.95, 0.075) +
      ridge('M0.2,0.16Q1.7,0.52 3.2,0.16', 0.17, 0.55, 1) + ball(c, 0.2, 0.16, 0.12) + ball(c, 3.2, 0.16, 0.12) +
      starF(c, 0.75, 3.1, 0.62, 0.27) + starF(c, 1.7, 4.95, 0.78, 0.33) + starF(c, 2.65, 2.2, 0.58, 0.25) +
      bead(1.7, 5.88, 0.07) + bead(0.75, 3.88, 0.06) + bead(2.65, 2.94, 0.06) +
      sparkS(2.8, 3.8, 0.28) + sparkS(0.5, 4.75, 0.2) + bead(3.05, 4.5, 0.07) + bead(0.35, 5.4, 0.06) + bead(2.9, 5.3, 0.06)
    );
  } };

  /* ---------------- SQUARE ---------------- */

  A.boutique = { w: 6, h: 5.4, kind: 'square', draw: function (uid) {
    var c = new Ctx(uid), i, x, val = 'M0.3,1.72H5.7V2.02', stripes = '', vs = '';
    for (i = 5; i >= 0; i--) { x = 0.3 + i * 0.9; val += 'A0.45,0.2 0 0 1 ' + n(x) + ',2.02'; }
    val += 'Z';
    for (i = 0; i < 6; i += 2) {
      stripes += poly([[0.6 + i * 0.8, 1.15], [0.6 + (i + 1) * 0.8, 1.15], [0.3 + (i + 1) * 0.9, 1.74], [0.3 + i * 0.9, 1.74]]);
    }
    for (i = 1; i < 6; i++) vs += 'M' + n(0.3 + i * 0.9) + ',1.76V2.0';
    function win(x0) {
      var x1 = x0 + 1.25;
      return P('M' + n(x0) + ',2.5H' + n(x1) + 'V4.2H' + n(x0) + 'Z', hex(0.74)) +
        P('M' + n(x0 + 0.13) + ',2.63H' + n(x1 - 0.13) + 'V4.07H' + n(x0 + 0.13) + 'Z', hex(0.14)) +
        S('M' + n(x0 + 0.625) + ',2.63V4.07M' + n(x0 + 0.13) + ',3.35H' + n(x1 - 0.13), 0.5, 0.1, ' stroke-linecap="butt"') +
        /* clipped box hedge in a window box */
        ball(c, x0 + 0.24, 4.3, 0.2, 0.5, 1) + ball(c, x0 + 0.625, 4.27, 0.21, 0.5, 1) + ball(c, x0 + 1.01, 4.3, 0.2, 0.5, 1) +
        P('M' + n(x0 - 0.08) + ',4.4H' + n(x1 + 0.08) + 'L' + n(x1) + ',4.76H' + n(x0) + 'Z', c.cylV(4.4, 4.76, 0.6, 0.95));
    }
    return c.wrap(
      /* façade */
      P('M0.5,0.7H5.5V5H0.5Z', hex(0.42)) +
      ridge('M0.66,2.2V5M5.34,2.2V5', 0.22, 0.5, 0.74) +
      /* cornice with dentils + finial */
      S('M0.62,0.86H5.4', 0.72, 0.15, ' stroke-dasharray="0.16 0.14" stroke-linecap="butt"') +
      P('M0.15,0.4H5.85V0.76H0.15Z', c.cylV(0.4, 0.76, 0.6, 1)) +
      sparkS(3, 0.2, 0.2) + bead(2.55, 0.24, 0.06) + bead(3.45, 0.24, 0.06) +
      /* door: surround, recess, slab, glazing, panel, knob */
      P('M2.38,5V3.1A0.62,0.62 0 0 1 3.62,3.1V5Z', hex(0.76)) +
      P('M2.53,5V3.1A0.47,0.47 0 0 1 3.47,3.1V5Z', hex(0.2)) +
      P('M2.6,5V3.12A0.4,0.4 0 0 1 3.4,3.12V5Z', hex(0.5)) +
      P('M2.74,4.05V3.16A0.26,0.26 0 0 1 3.26,3.16V4.05Z', hex(0.14)) +
      P('M2.74,4.26H3.26V4.82H2.74Z', hex(0.7)) + ball(c, 3.33, 4.16, 0.065, 0.8, 1) +
      win(0.86) + win(3.89) +
      /* awning: canopy sloping out toward the viewer, striped, with a scalloped valance */
      P('M0.6,1.15H5.4L5.7,1.75H0.3Z', c.lin(0, 1.15, 0, 1.75, [[0, 0.52], [1, 0.96]])) + dn(stripes, 0.16) +
      P(val, hex(0.92)) + dnS(vs, 0.2, 0.05) +
      /* pavement */
      P('M0.05,4.98H5.95V5.3H0.05Z', c.cylV(4.98, 5.3, 0.6, 1))
    );
  } };

  A.bow = { w: 5, h: 4, kind: 'square', draw: function (uid) {
    var c = new Ctx(uid),
      tail = P('M2.16,1.7C2.0,2.4 1.58,3.0 1.0,3.66L1.48,3.5L1.7,3.92C2.1,3.1 2.48,2.45 2.62,1.8Z', c.lin(1.2, 2.6, 2.2, 3.1, cylStops(0.42, 0.86))) +
        dnS('M2.36,2.0C2.16,2.52 1.86,3.0 1.52,3.46', 0.2, 0.06),
      loop =
        /* puffy loop with a deep opening and creases gathered into the knot */
        P('M2.32,1.22C1.75,0.26 0.58,0.1 0.4,0.9C0.26,1.68 1.4,2.02 2.32,1.64Z', c.dome(0.36, 1)) +
        dn('M2.04,1.4C1.6,0.95 1.05,0.78 0.88,1.02C0.75,1.25 1.3,1.5 2.04,1.45Z', 0.52) +
        dnS('M2.16,1.12C1.85,0.76 1.5,0.55 1.1,0.5M2.14,1.62C1.8,1.7 1.35,1.68 1.0,1.52', 0.22, 0.06) +
        upS('M1.9,0.84C1.6,0.56 1.2,0.42 0.86,0.5', 0.22, 0.12);
    return c.wrap(
      tail + mirrorX(5, tail) + loop + mirrorX(5, loop) +
      P('M2.16,1.06Q2.5,0.94 2.84,1.06Q2.98,1.45 2.84,1.86Q2.5,1.98 2.16,1.86Q2.02,1.45 2.16,1.06Z', c.dome(0.62, 1)) +
      dnS('M2.38,1.18Q2.33,1.45 2.38,1.74M2.64,1.18Q2.71,1.45 2.64,1.74', 0.22, 0.055) +
      sparkS(4.55, 0.35, 0.24) + bead(4.15, 0.16, 0.06) + bead(0.45, 3.2, 0.07) + bead(4.6, 2.9, 0.06) + sparkS(0.5, 2.6, 0.17)
    );
  } };

  A.crescentMoon = { w: 4.6, h: 4.6, kind: 'square', draw: function (uid) {
    var c = new Ctx(uid), O = [2.15, 2.35], R = 1.85, I = [2.95, 2.0], r = 1.5,
        dx = I[0] - O[0], dy = I[1] - O[1], d = Math.sqrt(dx * dx + dy * dy), ux = dx / d, uy = dy / d,
        a = (R * R - r * r + d * d) / (2 * d), h = Math.sqrt(R * R - a * a),
        up2 = [O[0] + a * ux + h * uy, O[1] + a * uy - h * ux], lo = [O[0] + a * ux - h * uy, O[1] + a * uy + h * ux],
        G = 3.0;
    return c.wrap(
      S('M' + xy(up2[0] + 0.02, up2[1] + 0.1) + 'V1.25', 0.45, 0.08) + starFlat(up2[0] + 0.02, 1.52, 0.3, 0.9) +
      /* domed crescent: the crest runs along the middle of the blade and dies into the horns */
      P('M' + xy(up2[0], up2[1]) + 'A' + R + ',' + R + ' 0 1 0 ' + xy(lo[0], lo[1]) + 'A' + r + ',' + r + ' 0 1 1 ' + xy(up2[0], up2[1]) + 'Z',
        c.rad(I[0], I[1], G, [[r / G, 0.3], [(r + 0.1) / G, 0.55], [(r + 0.28) / G, 0.84], [(r + 0.52) / G, 1], [(r + 0.8) / G, 0.86], [(r + 1.05) / G, 0.6], [(r + 1.22) / G, 0.3]])) +
      starF(c, 3.82, 2.05, 0.5, 0.21) +
      sparkS(4.15, 0.6, 0.26) + sparkS(3.35, 3.0, 0.17) +
      bead(4.4, 1.25, 0.07) + bead(3.45, 0.3, 0.06) + bead(4.3, 3.1, 0.07) + bead(3.2, 1.0, 0.055) + bead(4.0, 3.85, 0.06)
    );
  } };

  A.bells = { w: 5.4, h: 5, kind: 'square', draw: function (uid) {
    var c = new Ctx(uid);
    function bell() {
      return ring(0, -0.2, 0.16, 0.11, 0.75) +
        /* rounded body flaring to the lip */
        P('M0,0C-0.7,0 -0.85,0.6 -0.85,1.2C-0.85,1.6 -0.95,1.85 -1.15,2.05H1.15C0.95,1.85 0.85,1.6 0.85,1.2C0.85,0.6 0.7,0 0,0Z', c.cylH(-1.12, 1.12, 0.3, 1)) +
        dnS('M-0.86,1.38Q0,1.64 0.86,1.38M-0.86,1.52Q0,1.78 0.86,1.52M-0.52,0.34Q0,0.47 0.52,0.34', 0.26, 0.05) +
        /* lip ring, dark mouth, clapper */
        ellipse(0, 2.05, 1.15, 0.27, ' fill="' + hex(0.8) + '" stroke="' + hex(1) + '" stroke-width="0.07"') +
        ellipse(0, 2.07, 0.92, 0.16, ' fill="' + hex(0.12) + '"') +
        ball(c, 0, 2.3, 0.18, 0.5, 1);
    }
    return c.wrap(
      S('M2.6,1.05Q2.3,1.16 2.02,1.36M2.8,1.05Q3.1,1.16 3.38,1.36', 0.62, 0.13) +
      '<g transform="translate(1.9 1.75) rotate(18)">' + bell() + '</g>' +
      '<g transform="translate(3.5 1.75) rotate(-18)">' + bell() + '</g>' +
      holly(c, 2.52, 0.7, -132, 0.8, 0.28) + holly(c, 2.88, 0.7, -48, 0.8, 0.28) +
      bow(c, 2.7, 0.98, 0.6, { tails: false }) +
      ball(c, 2.7, 0.52, 0.11) + ball(c, 2.56, 0.36, 0.1) + ball(c, 2.84, 0.36, 0.1) +
      sparkS(0.5, 0.6, 0.24) + sparkS(4.9, 0.6, 0.24) + bead(0.95, 0.3, 0.06) + bead(4.45, 0.3, 0.06) +
      bead(2.7, 4.5, 0.07) + bead(2.7, 3.7, 0.055)
    );
  } };

  A.gift = { w: 5, h: 5, kind: 'square', draw: function (uid) {
    var c = new Ctx(uid);
    return c.wrap(
      /* box: two faces receding from the near corner */
      P('M0.6,2.5L2.6,3.1V4.85L0.6,4.2Z', c.lin(0.6, 0, 2.6, 0, [[0, 0.36], [1, 0.72]])) +
      P('M2.6,3.1L4.4,2.55V4.25L2.6,4.85Z', c.lin(2.6, 0, 4.4, 0, [[0, 0.72], [1, 0.3]])) +
      /* lid, a little proud of the box */
      P('M0.45,2.05L2.6,2.7V3.15L0.45,2.5Z', c.lin(0.45, 0, 2.6, 0, [[0, 0.5], [1, 0.9]])) +
      P('M2.6,2.7L4.55,2.1V2.55L2.6,3.15Z', c.lin(2.6, 0, 4.55, 0, [[0, 0.9], [1, 0.44]])) +
      P('M0.45,2.05L2.6,2.7L4.55,2.1L2.4,1.5Z', c.lin(0, 1.5, 0, 2.7, [[0, 0.5], [1, 0.9]])) +
      /* raised satin ribbons */
      up('M1.353,2.323L1.697,2.427V4.556L1.353,4.445Z', 0.5) + up('M3.419,2.448L3.731,2.352V4.473L3.419,4.577Z', 0.5) +
      up('M1.353,2.323L1.697,2.427L3.647,1.848L3.303,1.752Z', 0.6) + up('M3.419,2.448L3.731,2.352L1.581,1.731L1.269,1.819Z', 0.6) +
      /* little engraved pattern */
      dn(spark(1.0, 3.6, 0.13) + spark(2.15, 3.95, 0.13) + spark(4.08, 3.45, 0.12) + spark(3.0, 3.85, 0.12), 0.3) +
      bow(c, 2.49, 2.02, 1.0, { tails: false, lift: 30 }) +
      sparkS(4.5, 0.6, 0.27) + bead(4.1, 0.3, 0.06) + bead(0.55, 0.9, 0.07) + sparkS(0.75, 0.45, 0.16)
    );
  } };

  A.rockingHorse = { w: 6, h: 5, kind: 'square', draw: function (uid) {
    var c = new Ctx(uid),
        body = 'M1.5,2.3Q2.8,2.0 3.85,2.2C4.15,1.6 4.25,1.05 4.55,0.75C4.95,0.8 5.45,1.25 5.65,1.6Q5.75,1.88 5.42,1.9' +
          'C5.05,1.75 4.85,1.65 4.65,1.8C4.52,2.15 4.4,2.5 4.22,2.8Q2.85,3.25 1.7,2.92C1.35,2.82 1.32,2.45 1.5,2.3Z',
        cp = ' clip-path="' + c.clip(body) + '"';
    return c.wrap(
      /* rocker with scrolled ends */
      ridge('M0.5,4.02C0.28,4.0 0.3,4.3 0.6,4.42M5.5,4.02C5.72,4.0 5.7,4.3 5.4,4.42', 0.16, 0.5, 0.9) +
      /* far legs, then near legs */
      P(limb(2.25, 2.9, 2.07, 4.72, 0.15, 0.1) + limb(3.72, 2.85, 3.93, 4.72, 0.15, 0.1), hex(0.36)) +
      P(limb(1.85, 2.75, 1.27, 4.56, 0.2, 0.12) + limb(4.05, 2.65, 4.68, 4.57, 0.2, 0.12), hex(0.62)) +
      ridge('M0.6,4.42Q3,5.32 5.4,4.42', 0.3, 0.5, 1) +
      /* tail */
      S('M1.5,2.42C0.95,2.3 0.66,2.75 0.62,3.4', 0.62, 0.16) + S('M1.5,2.5C1.12,2.62 0.98,2.95 0.98,3.45', 0.8, 0.14) + S('M1.46,2.34C1.0,2.1 0.66,2.26 0.42,2.66', 0.7, 0.13) +
      /* ear */
      P('M4.42,0.9L4.5,0.34L4.82,0.76Z', hex(0.66)) +
      /* sculpted body: barrel, haunch, neck and cheek swell out of the silhouette */
      P(body, hex(0.5)) +
      '<g' + cp + '>' +
      ellipse(2.95, 2.6, 1.5, 0.62, ' fill="' + c.glow(0.75) + '"') +
      ellipse(1.9, 2.56, 0.62, 0.5, ' fill="' + c.glow(0.6) + '"') +
      '<g transform="rotate(22 4.3 1.7)">' + ellipse(4.3, 1.7, 0.44, 1.0, ' fill="' + c.glow(0.7) + '"') + '</g>' +
      '<g transform="rotate(38 5.0 1.38)">' + ellipse(5.0, 1.38, 0.62, 0.36, ' fill="' + c.glow(0.75) + '"') + '</g>' +
      '</g>' +
      /* mane */
      S('M4.46,0.86C4.16,1.08 3.98,1.45 3.86,1.95', 0.95, 0.14) + S('M4.3,0.9C4.0,1.1 3.8,1.42 3.68,1.84', 0.78, 0.13) + S('M4.5,1.2C4.3,1.44 4.2,1.72 4.14,2.02', 0.95, 0.11) +
      /* saddle, girth, bridle, eye */
      P('M2.95,2.7L2.86,3.1H3.06Z', hex(0.9)) +
      P('M2.4,2.1Q2.95,1.96 3.5,2.08Q3.42,2.76 2.95,2.8Q2.48,2.76 2.4,2.1Z', c.dome(0.72, 1)) + dnS('M2.56,2.2Q2.95,2.1 3.34,2.18', 0.24, 0.05) +
      upS('M5.32,1.3L5.2,1.84M4.76,0.9L5.26,1.5', 0.5, 0.07) +
      circle(4.95, 1.12, 0.075, ' fill="#000000" fill-opacity="0.6"') +
      sparkS(1.0, 0.95, 0.27) + bead(1.5, 0.55, 0.07) + bead(0.5, 1.5, 0.06) + sparkS(2.6, 0.75, 0.16) + bead(3.3, 1.2, 0.06)
    );
  } };

  A.snowflake = { w: 5, h: 5, kind: 'square', draw: function (uid) {
    var c = new Ctx(uid), C = [2.5, 2.5], all = '', hexf = '', i, a, b,
      arm = ridge('M2.5,2.2V0.8', 0.24, 0.45, 1) +
        ridge('M2.5,1.52L2.1,1.12M2.5,1.52L2.9,1.12', 0.17, 0.45, 0.95) +
        ridge('M2.5,1.04L2.26,0.8M2.5,1.04L2.74,0.8', 0.14, 0.45, 0.9) +
        P('M2.5,0.2L2.66,0.5L2.5,0.84L2.34,0.5Z', hex(0.6)) + P('M2.5,0.3L2.59,0.5L2.5,0.72L2.41,0.5Z', hex(1));
    for (i = 0; i < 6; i++) {
      all += '<g transform="rotate(' + (i * 60) + ' 2.5 2.5)">' + arm + '</g>';
      a = pt(2.5, 2.5, 0.9, i * 60 + 30); all += bead(a[0], a[1], 0.075);
      a = pt(2.5, 2.5, 0.52, i * 60 + 30); b = pt(2.5, 2.5, 0.52, i * 60 + 90);
      hexf += fan(c, C, a, b, 1, 0.5);
    }
    return c.wrap(all + circle(2.5, 2.5, 0.48, ' fill="' + hex(0.7) + '"') + hexf);
  } };

  A.sparkles = { w: 4, h: 4, kind: 'square', draw: function (uid) {
    var c = new Ctx(uid);
    return c.wrap(
      S('M2.36,2.76L2.62,3.02M0.94,2.76L0.7,3.0M0.94,1.34L0.7,1.1M2.36,1.34L2.5,1.2', 0.7, 0.09) +
      sparkF(c, 1.65, 2.05, 1.42, 0.36, 1) + sparkF(c, 3.15, 0.85, 0.62, 0.45, 1) +
      sparkS(3.1, 3.1, 0.36) +
      bead(2.95, 1.85, 0.08) + bead(3.6, 2.2, 0.06) + bead(0.45, 0.5, 0.075) +
      bead(0.4, 3.55, 0.075) + bead(2.2, 3.72, 0.06) + bead(2.3, 0.3, 0.06) + bead(3.7, 3.65, 0.055)
    );
  } };

  A.wreath = { w: 5, h: 5, kind: 'square', draw: function (uid) {
    var c = new Ctx(uid), inner = '', outer = '', ber = '', i, a, ri, x, y, R = 1.72, cy = 2.3, q;
    for (i = 0; i < 7; i++) {
      a = 60 - i * 24; ri = a * RAD; x = 2.5 + R * Math.cos(ri); y = cy + R * Math.sin(ri);
      inner += leaf(c, x, y, a - 90 + 42, 0.62, 0.34, 0.2, 0.85);
      outer += leaf(c, x, y, a - 90 - 36, 0.8, 0.4);
      if (i === 2 || i === 4) { q = pt(2.5, cy, R + 0.03, a + 12); ber += ball(c, q[0], q[1], 0.11, 0.6, 1); }
      a = 180 - a; ri = a * RAD; x = 2.5 + R * Math.cos(ri); y = cy + R * Math.sin(ri);
      inner += leaf(c, x, y, a + 90 - 42, 0.62, 0.34, 0.2, 0.85);
      outer += leaf(c, x, y, a + 90 + 36, 0.8, 0.4);
      if (i === 2 || i === 4) { q = pt(2.5, cy, R + 0.03, a - 12); ber += ball(c, q[0], q[1], 0.11, 0.6, 1); }
    }
    return c.wrap(
      S(arc(2.5, cy, R, 122, 418), 0.34, 0.13) + inner + outer + ber +
      ball(c, 2.5, cy - R - 0.02, 0.11, 0.6, 1) +
      bow(c, 2.5, 4.05, 0.68)
    );
  } };

  /* ---------------- WIDE ---------------- */

  A.ribbonFlourish = { w: 9, h: 3, kind: 'wide', draw: function (uid) {
    /* a twisting satin ribbon: the two edges cross at each twist; front faces stand proud,
       reverse faces sit lower, and the band swells along its centre line */
    var c = new Ctx(uid), x0 = 0.6, x1 = 8.4, N = 96, i, x, e1 = [], e2 = [], runs = [], cur = null, sgn, s = '', r, pts, mid, k;
    function f1(x) { return 1.5 + 0.72 * Math.sin((x - x0) / (x1 - x0) * 3 * Math.PI); }
    function f2(x) { return 1.5 + 0.72 * Math.sin((x - x0) / (x1 - x0) * 3 * Math.PI + 1.0); }
    for (i = 0; i <= N; i++) {
      x = x0 + (x1 - x0) * i / N; e1.push([x, f1(x)]); e2.push([x, f2(x)]);
      sgn = e1[i][1] > e2[i][1] ? 1 : -1;
      if (!cur || cur.s !== sgn) { if (cur) { cur.b = i; } cur = { s: sgn, a: cur ? i - 1 : 0, b: N }; runs.push(cur); }
    }
    for (r = 0; r < runs.length; r++) {
      cur = runs[r]; pts = []; mid = '';
      for (i = cur.a; i <= cur.b; i++) pts.push(e1[i]);
      if (r === runs.length - 1) pts.push([x1 - 0.32, (f1(x1) + f2(x1)) / 2]);
      for (i = cur.b; i >= cur.a; i--) pts.push(e2[i]);
      if (r === 0) pts.push([x0 + 0.32, (f1(x0) + f2(x0)) / 2]);
      for (i = cur.a + 3, k = 0; i <= cur.b - 3; i++, k++) mid += (k ? 'L' : 'M') + xy(e1[i][0], (e1[i][1] + e2[i][1]) / 2);
      s += P(poly(pts), hex(cur.s > 0 ? 0.42 : 0.72)) +
        (mid ? upS(mid, cur.s > 0 ? 0.3 : 0.6, 0.24) + upS(mid, cur.s > 0 ? 0.2 : 0.5, 0.1) : '');
    }
    return c.wrap(s +
      sparkS(3.9, 0.5, 0.28) + bead(4.45, 0.35, 0.06) + bead(2.3, 0.55, 0.07) + sparkS(6.65, 2.55, 0.22) +
      bead(6.1, 2.7, 0.06) + bead(1.4, 0.95, 0.055) + bead(8.3, 2.2, 0.06) + bead(7.6, 0.4, 0.055)
    );
  } };

  A.garland = { w: 10, h: 3.6, kind: 'wide', draw: function (uid) {
    var c = new Ctx(uid), lv = '', i, q, g2, s, dir, segs = [[0.5, 0.65, 2.75, 2.6, 5, 0.65], [5, 0.65, 7.25, 2.6, 9.5, 0.65]];
    for (g2 = 0; g2 < 2; g2++) {
      s = segs[g2];
      for (i = 1; i < 9; i++) {
        if (i === 4 || i === 5) continue;
        q = qpt(s[0], s[1], s[2], s[3], s[4], s[5], i / 9);
        dir = g2 ? q.a : q.a + 180;
        lv += leaf(c, q.x, q.y, dir + 42, 0.56, 0.3, 0.2, 0.85) + leaf(c, q.x, q.y, dir - 38, 0.68, 0.34);
      }
      q = qpt(s[0], s[1], s[2], s[3], s[4], s[5], 0.39); lv += ball(c, q.x, q.y, 0.11, 0.6, 1);
      q = qpt(s[0], s[1], s[2], s[3], s[4], s[5], 0.61); lv += ball(c, q.x, q.y, 0.11, 0.6, 1);
    }
    function drop(x, y) {
      return S('M' + x + ',' + y + 'V' + n(y + 0.44), 0.45, 0.085) +
        P('M' + n(x - 0.15) + ',' + n(y + 0.4) + 'H' + n(x + 0.15) + 'V' + n(y + 0.66) + 'H' + n(x - 0.15) + 'Z', c.cylH(x - 0.15, x + 0.15, 0.5, 1)) +
        ball(c, x, y + 0.6 + 0.5, 0.5, 0.22, 1) + bead(x, y + 1.76, 0.065);
    }
    return c.wrap(
      ridge('M0.5,0.65Q2.75,2.6 5,0.65Q7.25,2.6 9.5,0.65', 0.16, 0.36, 0.62) +
      lv + drop(2.75, 1.62) + drop(7.25, 1.62) +
      bow(c, 0.62, 0.62, 0.46) + bow(c, 5, 0.62, 0.54) + bow(c, 9.38, 0.62, 0.46) +
      sparkS(5, 2.45, 0.22) + bead(5, 2.95, 0.06) + bead(1.1, 2.6, 0.06) + bead(8.9, 2.6, 0.06)
    );
  } };

  A.comet = { w: 10, h: 3.6, kind: 'wide', draw: function (uid) {
    var c = new Ctx(uid);
    return c.wrap(
      /* tail: tapering raised streams with trailing beads */
      P(stream([8.2, 1.2], [6.4, 1.42], [4.2, 1.6], [1.5, 1.42], 0.2), hex(0.62)) +
      P(stream([8.3, 1.75], [6.6, 2.7], [4.6, 3.2], [2.6, 3.2], 0.2), hex(0.62)) +
      P(stream([8.2, 1.5], [6.2, 2.3], [3.6, 2.62], [0.35, 2.3], 0.34), c.lin(0.35, 0, 8.2, 0, [[0, 0.5], [1, 1]])) +
      P(stream([7.2, 1.02], [6.2, 1.12], [5.2, 1.14], [4.3, 1.08], 0.12), hex(0.5)) +
      ball(c, 5.4, 2.62, 0.1, 0.6, 1) + ball(c, 4.2, 2.0, 0.085, 0.6, 1) + bead(2.3, 2.72, 0.07) + bead(1.5, 1.9, 0.06) + bead(3.3, 1.2, 0.06) + bead(0.9, 1.98, 0.055) +
      starF(c, 8.65, 1.38, 0.92, 0.39, 0.36, 1) +
      bead(6.3, 0.7, 0.08) + sparkS(5.6, 0.5, 0.26) + sparkS(9.55, 3.0, 0.22) + sparkS(1.2, 0.95, 0.19) + sparkS(4.4, 3.3, 0.16) +
      bead(9.6, 0.35, 0.06) + bead(7.4, 0.4, 0.055)
    );
  } };

  A.ornamentRow = { w: 10, h: 3.8, kind: 'wide', draw: function (uid) {
    var c = new Ctx(uid), beads = '', xs = [2.15, 4.05, 5.95, 7.85], i;
    function yAt(x) { var t = (x - 0.3) / 9.4; return 0.45 + 1.2 * t * (1 - t); }
    function thread(x, y) { return S('M' + x + ',' + n(yAt(x)) + 'V' + n(y), 0.45, 0.085); }
    function sphere(x, len, r) {
      var y = yAt(x) + len, cy = y + 0.2 + r;
      return thread(x, y) +
        ball(c, x, cy, r, 0.22, 1) +
        up('M' + xy(x - r * 0.98, cy - r * 0.16) + 'Q' + xy(x, cy + r * 0.22) + ' ' + xy(x + r * 0.98, cy - r * 0.16) +
          'L' + xy(x + r * 0.96, cy + r * 0.24) + 'Q' + xy(x, cy + r * 0.64) + ' ' + xy(x - r * 0.96, cy + r * 0.24) + 'Z', 0.26) +
        P('M' + n(x - 0.17) + ',' + n(y - 0.04) + 'H' + n(x + 0.17) + 'V' + n(y + 0.26) + 'H' + n(x - 0.17) + 'Z', c.cylH(x - 0.17, x + 0.17, 0.5, 1)) +
        bead(x, cy + r + 0.2, 0.065);
    }
    function drop(x, len, h) {
      var y = yAt(x) + len;
      return thread(x, y - 0.1) + ring(x, y - 0.04, 0.09, 0.08, 0.8) +
        P('M' + xy(x, y) + 'C' + xy(x - h * 0.44, y + h * 0.4) + ' ' + xy(x - h * 0.4, y + h * 0.86) + ' ' + xy(x, y + h) +
          'C' + xy(x + h * 0.4, y + h * 0.86) + ' ' + xy(x + h * 0.44, y + h * 0.4) + ' ' + xy(x, y) + 'Z',
          c.rad(x, y + h * 0.62, h * 0.62, [[0, 1], [0.35, 0.93], [0.6, 0.78], [0.85, 0.52], [1, 0.26]])) +
        dnS('M' + xy(x, y + h * 0.16) + 'V' + n(y + h * 0.92), 0.16, 0.05) +
        bead(x, y + h + 0.2, 0.07);
    }
    function st(x, len, R) { var y = yAt(x) + len; return thread(x, y + 0.1) + starF(c, x, y + R * 0.98, R, R * 0.43); }
    for (i = 0; i < 4; i++) beads += ball(c, xs[i], yAt(xs[i]), 0.1, 0.6, 1);
    return c.wrap(
      st(1.25, 0.5, 0.56) + drop(3.1, 0.75, 1.4) + sphere(5, 0.7, 0.7) + drop(6.9, 0.75, 1.4) + st(8.75, 0.5, 0.56) +
      ridge('M0.3,0.45Q5,1.05 9.7,0.45', 0.15, 0.5, 0.95) + ball(c, 0.3, 0.45, 0.14) + ball(c, 9.7, 0.45, 0.14) + beads
    );
  } };

  A.scroll = { w: 9, h: 2.6, kind: 'wide', draw: function (uid) {
    var c = new Ctx(uid), C = [4.5, 1.3], V = [[4.5, 0.82], [4.88, 1.3], [4.5, 1.78], [4.12, 1.3]], jewel = '', i,
      half =
        ridge('M4.88,1.3C5.4,1.86 6.0,2.06 6.32,1.84', 0.16, 0.45, 0.85) + ball(c, 6.38, 1.78, 0.1, 0.6, 1) +
        ridge('M7.06,1.0C7.5,0.58 8.15,0.68 8.55,1.2C8.72,1.46 8.5,1.66 8.36,1.5', 0.17, 0.45, 0.9) +
        leaf(c, 5.72, 0.7, -152, 0.66, 0.4) + leaf(c, 7.72, 0.74, -38, 0.6, 0.38) + leaf(c, 5.62, 1.98, 160, 0.52, 0.34, 0.4, 0.9) +
        /* volute: a bevelled band curling into an eye */
        ridge('M4.88,1.3C5.5,0.52 6.4,0.48 7.0,1.05C7.55,1.56 7.35,2.16 6.9,2.08C6.5,2.02 6.55,1.56 6.9,1.62', 0.26, 0.45, 1) +
        ball(c, 6.9, 1.64, 0.13, 0.7, 1) +
        bead(8.8, 0.98, 0.065) + bead(7.92, 1.78, 0.06);
    for (i = 0; i < 4; i++) jewel += fan(c, C, V[i], V[(i + 1) % 4], 1, 0.45);
    return c.wrap(
      half + mirrorX(9, half) +
      P(poly(V), hex(0.7), ' stroke="' + hex(0.45) + '" stroke-width="0.06"') + jewel +
      bead(4.5, 0.48, 0.075) + bead(4.5, 2.12, 0.075) + bead(4.5, 0.2, 0.05) + bead(4.5, 2.42, 0.05)
    );
  } };

  window.LINE_ART = A;

  /* ------------------------------------------------------------------------------------------
     RELIEF.filter(id, pxPerUnit) — lights a height map as polished silver, light from the
     upper left. Recipe:
       1. height h = luminance x coverage, slightly blurred (rounds every arris).
       2. slope ALONG the light (s) and ACROSS it (t), each taken as the difference of two
          copies of h offset by +-d on the diagonals, amplified and re-centred on 0.5.
          (Done by hand rather than with feDiffuseLighting / feSpecularLighting because
          (a) browsers disagree on whether those see slope per user unit or per device pixel,
          and (b) their input is an 8-bit height map: at large scales gentle domes turn into
          1-level terraces and the lit result bands. Here the difference is amplified first
          and blurred afterwards, which recovers the lost precision, and every length is in
          user units, so the relief is equally deep at every scale in every engine.)
       3. shading = tone curve of s (shadow -> lit, lavender-tinted shadows), rounded off by t;
          specular = narrow peak in s x narrow peak in t, added on top.
       4. clipped to the silhouette, with a soft plum contact shadow underneath.
     pxPerUnit (device px per user unit) only sets the things that must respect the pixel
     grid: the sample offset d is at least one whole device pixel (gain compensates), the
     height blur is at least ~half a pixel, and the slope blur grows to ~3 px at big scales.
     ------------------------------------------------------------------------------------------ */
  var SLOPE = 0.9;   /* height change per unit, along the light, that fully saturates the shading */
  function tbl(a) { return a.join(' '); }
  window.RELIEF = { filter: function (id, pxPerUnit) {
    var ppu = Math.max(1, +pxPerUnit || 8.3),
        dpx = Math.max(1, Math.round(0.035 * ppu)), d = n(dpx / ppu),
        gain = n(0.5 / (SLOPE * 2.83 * dpx / ppu)),
        blur = n(Math.max(0.06, 0.55 / ppu)),
        melt = n(Math.max(0.3, Math.min(3.2, (ppu - 6) / 12)) / ppu),
        diff = gain + ' -' + gain + ' 0 0 0.5 ',
        M = diff + diff + diff + '0 0 0 0 1',
        RED = '0 0 0 1 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0 1', GRN = '0 0 0 0 0  0 0 0 1 0  0 0 0 0 0  0 0 0 0 1';
    function sample(dx, dy, m, r) {
      return '<feOffset in="h" dx="' + n(dx) + '" dy="' + n(dy) + '"/><feColorMatrix type="matrix" values="' + m + '" result="' + r + '"/>';
    }
    return '<filter id="' + id + '" x="-20%" y="-20%" width="140%" height="150%" color-interpolation-filters="sRGB">' +
      '<feColorMatrix in="SourceGraphic" type="luminanceToAlpha" result="lum"/>' +
      '<feComposite in="lum" in2="SourceAlpha" operator="in" result="h0"/>' +
      '<feGaussianBlur in="h0" stdDeviation="' + blur + '" result="h"/>' +
      /* s: rises toward the lower right = faces the light */
      sample(-d, -d, RED, 'a1') + sample(d, d, GRN, 'a2') +
      '<feBlend in="a1" in2="a2" mode="screen"/><feColorMatrix type="matrix" values="' + M + '"/>' +
      '<feGaussianBlur stdDeviation="' + melt + '" result="s"/>' +
      /* t: across the light */
      sample(-d, d, RED, 'b1') + sample(d, -d, GRN, 'b2') +
      '<feBlend in="b1" in2="b2" mode="screen"/><feColorMatrix type="matrix" values="' + M + '"/>' +
      '<feGaussianBlur stdDeviation="' + melt + '" result="t"/>' +
      /* body tone */
      '<feComponentTransfer in="s" result="tone">' +
        '<feFuncR type="table" tableValues="' + tbl([0.3, 0.39, 0.52, 0.68, 0.84, 0.93, 0.98, 1, 1]) + '"/>' +
        '<feFuncG type="table" tableValues="' + tbl([0.29, 0.38, 0.51, 0.675, 0.835, 0.93, 0.98, 1, 1]) + '"/>' +
        '<feFuncB type="table" tableValues="' + tbl([0.38, 0.47, 0.59, 0.74, 0.875, 0.955, 0.99, 1, 1]) + '"/></feComponentTransfer>' +
      '<feComponentTransfer in="t" result="round">' +
        '<feFuncR type="table" tableValues="0.8 0.88 0.95 0.99 1 0.99 0.95 0.88 0.8"/>' +
        '<feFuncG type="table" tableValues="0.8 0.88 0.95 0.99 1 0.99 0.95 0.88 0.8"/>' +
        '<feFuncB type="table" tableValues="0.83 0.9 0.96 0.99 1 0.99 0.96 0.9 0.83"/></feComponentTransfer>' +
      '<feComposite in="tone" in2="round" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="body"/>' +
      /* specular hot spot */
      '<feComponentTransfer in="s" result="sp1">' +
        '<feFuncR type="table" tableValues="0 0 0 0 0 0 0.1 0.6 1 0.5 0.1"/>' +
        '<feFuncG type="table" tableValues="0 0 0 0 0 0 0.1 0.6 1 0.5 0.1"/>' +
        '<feFuncB type="table" tableValues="0 0 0 0 0 0 0.1 0.6 1 0.5 0.1"/></feComponentTransfer>' +
      '<feComponentTransfer in="t" result="sp2">' +
        '<feFuncR type="table" tableValues="0 0 0 0.25 0.8 1 0.8 0.25 0 0 0"/>' +
        '<feFuncG type="table" tableValues="0 0 0 0.25 0.8 1 0.8 0.25 0 0 0"/>' +
        '<feFuncB type="table" tableValues="0 0 0 0.25 0.8 1 0.8 0.25 0 0 0"/></feComponentTransfer>' +
      '<feComposite in="sp1" in2="sp2" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="spec"/>' +
      '<feComposite in="body" in2="spec" operator="arithmetic" k1="0" k2="1" k3="0.55" k4="0" result="lit"/>' +
      '<feComposite in="lit" in2="SourceAlpha" operator="in" result="charm"/>' +
      /* contact shadow */
      '<feOffset in="SourceAlpha" dx="0.09" dy="0.15" result="so"/>' +
      '<feGaussianBlur in="so" stdDeviation="0.1" result="sb"/>' +
      '<feFlood flood-color="#2b1d45" flood-opacity="0.42"/>' +
      '<feComposite in2="sb" operator="in" result="shadow"/>' +
      '<feMerge><feMergeNode in="shadow"/><feMergeNode in="charm"/></feMerge>' +
      '</filter>';
  } };
})();

(function () {
  'use strict';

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
