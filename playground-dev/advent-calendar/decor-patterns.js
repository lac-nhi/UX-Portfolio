/* Decor patterns for the advent calendar doors.
 * Lavender + silver gift-wrap prints, in star units (userSpaceOnUse).
 * Usage on a door: fill="url(#pat-gingham)".
 * Plain ES5, no modules. */
(function () {
  'use strict';

  // Diagonal stripe band covering (x+y) mod s in [0, w) for a tile of size s.
  // dir = 1 -> stripes run "/" ; dir = -1 -> mirrored "\".
  function diagBand(s, w, fill, dir) {
    // Regions in the tile: x+y in [0,w) and [s, s+w)
    var p1 = '0,0 ' + w + ',0 0,' + w;
    var p2 = s + ',0 ' + s + ',' + w + ' ' + w + ',' + s + ' 0,' + s;
    var t = dir === -1 ? ' transform="matrix(-1 0 0 1 ' + s + ' 0)"' : '';
    return '<g' + t + ' fill="' + fill + '"><polygon points="' + p1 + '"/><polygon points="' + p2 + '"/></g>';
  }

  // Hairline along x+y = c (mod s), drawn as segments covering the tile.
  function diagLine(s, c, stroke, sw, dir) {
    var t = dir === -1 ? ' transform="matrix(-1 0 0 1 ' + s + ' 0)"' : '';
    var out = '';
    var cs = [c, c + s];
    for (var i = 0; i < cs.length; i++) {
      var k = cs[i];
      out += '<line x1="' + (k + 1) + '" y1="-1" x2="-1" y2="' + (k + 1) + '"/>';
    }
    return '<g' + t + ' stroke="' + stroke + '" stroke-width="' + sw + '">' + out + '</g>';
  }

  // Four-point sparkle centred on (x,y), radius r.
  function sparkle(x, y, r, fill) {
    var q = r * 0.22;
    return '<path fill="' + fill + '" d="M' + x + ' ' + (y - r) +
      ' Q' + (x + q) + ' ' + (y - q) + ' ' + (x + r) + ' ' + y +
      ' Q' + (x + q) + ' ' + (y + q) + ' ' + x + ' ' + (y + r) +
      ' Q' + (x - q) + ' ' + (y + q) + ' ' + (x - r) + ' ' + y +
      ' Q' + (x - q) + ' ' + (y - q) + ' ' + x + ' ' + (y - r) + 'Z"/>';
  }

  // Six-armed snowflake centred on (x,y), radius r.
  function snowflake(x, y, r, stroke, sw) {
    var d = '';
    for (var i = 0; i < 6; i++) {
      var a = Math.PI / 3 * i - Math.PI / 2;
      var ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r;
      d += 'M' + x.toFixed(3) + ' ' + y.toFixed(3) + 'L' + ex.toFixed(3) + ' ' + ey.toFixed(3);
      // small V branch at 60% of the arm
      var bx = x + Math.cos(a) * r * 0.58, by = y + Math.sin(a) * r * 0.58;
      var bl = r * 0.32;
      for (var s = -1; s <= 1; s += 2) {
        var b = a + s * Math.PI / 4;
        d += 'M' + bx.toFixed(3) + ' ' + by.toFixed(3) + 'L' +
          (bx + Math.cos(b) * bl).toFixed(3) + ' ' + (by + Math.sin(b) * bl).toFixed(3);
      }
    }
    return '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + sw + '" stroke-linecap="round"/>';
  }

  function pat(id, w, h, body) {
    return '<pattern id="' + id + '" patternUnits="userSpaceOnUse" x="0" y="0" width="' + w + '" height="' + h + '">' +
      body + '</pattern>';
  }

  function bg(w, h, fill) {
    return '<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="' + fill + '"/>';
  }

  var P = [];

  // 1. Gingham: lavender on white
  P.push({ id: 'pat-gingham', base: 'light', svg: pat('pat-gingham', 2, 2,
    bg(2, 2, '#ffffff') +
    '<rect x="0" y="0" width="1" height="2" fill="#8f78bd" fill-opacity="0.32"/>' +
    '<rect x="0" y="0" width="2" height="1" fill="#8f78bd" fill-opacity="0.32"/>'
  ) });

  // 2. Pinstripe: very pale with fine violet + silver stripes
  P.push({ id: 'pat-pinstripe', base: 'light', svg: pat('pat-pinstripe', 1.8, 1.8,
    bg(1.8, 1.8, '#f1ebfc') +
    '<rect x="0.3" y="0" width="0.12" height="1.8" fill="#6b569a"/>' +
    '<rect x="1.2" y="0" width="0.1" height="1.8" fill="#a9a9b8"/>'
  ) });

  // 3. Soft candy stripe: light lavender + white diagonals with a silver hairline
  P.push({ id: 'pat-candy-soft', base: 'light', svg: pat('pat-candy-soft', 2.4, 2.4,
    bg(2.4, 2.4, '#ffffff') +
    diagBand(2.4, 1.2, '#cdbbec', 1) +
    diagLine(2.4, 1.8, '#a9a9b8', 0.1, 1)
  ) });

  // 4. Bold candy stripe: plum + pale lavender, opposite diagonal
  P.push({ id: 'pat-candy-bold', base: 'dark', svg: pat('pat-candy-bold', 3, 3,
    bg(3, 3, '#2b1d45') +
    diagBand(3, 1.3, '#e2d6f6', -1) +
    diagLine(3, 2.15, '#c3c3cf', 0.12, -1)
  ) });

  // 5. Tartan on pale lavender
  P.push({ id: 'pat-tartan-pale', base: 'light', svg: pat('pat-tartan-pale', 4, 4,
    bg(4, 4, '#e2d6f6') +
    '<g fill="#8f78bd" fill-opacity="0.38"><rect x="0" y="0" width="1.5" height="4"/><rect x="0" y="0" width="4" height="1.5"/></g>' +
    '<g fill="#a9a9b8" fill-opacity="0.45"><rect x="2.4" y="0" width="0.5" height="4"/><rect x="0" y="2.4" width="4" height="0.5"/></g>' +
    '<g fill="#4a3a6b" fill-opacity="0.7"><rect x="0.7" y="0" width="0.12" height="4"/><rect x="0" y="0.7" width="4" height="0.12"/></g>' +
    '<g fill="#ffffff" fill-opacity="0.85"><rect x="3.4" y="0" width="0.1" height="4"/><rect x="0" y="3.4" width="4" height="0.1"/></g>'
  ) });

  // 6. Tartan on plum
  P.push({ id: 'pat-tartan-plum', base: 'dark', svg: pat('pat-tartan-plum', 4, 4,
    bg(4, 4, '#2b1d45') +
    '<g fill="#6b569a" fill-opacity="0.55"><rect x="0" y="0" width="1.6" height="4"/><rect x="0" y="0" width="4" height="1.6"/></g>' +
    '<g fill="#8f78bd" fill-opacity="0.35"><rect x="2.5" y="0" width="0.45" height="4"/><rect x="0" y="2.5" width="4" height="0.45"/></g>' +
    '<g fill="#c3c3cf" fill-opacity="0.8"><rect x="0.74" y="0" width="0.12" height="4"/><rect x="0" y="0.74" width="4" height="0.12"/></g>' +
    '<g fill="#cdbbec" fill-opacity="0.6"><rect x="3.45" y="0" width="0.1" height="4"/><rect x="0" y="3.45" width="4" height="0.1"/></g>'
  ) });

  // 7. Polka dots: silver dots on light lavender (staggered)
  P.push({ id: 'pat-polka', base: 'light', svg: pat('pat-polka', 2.2, 2.2,
    bg(2.2, 2.2, '#cdbbec') +
    '<g fill="#f1ebfc" stroke="#a9a9b8" stroke-width="0.07">' +
    '<circle cx="0.55" cy="0.55" r="0.36"/><circle cx="1.65" cy="1.65" r="0.36"/></g>' +
    '<g fill="#ffffff"><circle cx="0.45" cy="0.45" r="0.1"/><circle cx="1.55" cy="1.55" r="0.1"/></g>'
  ) });

  // 8. Night sky: tiny silver sparkles on plum
  P.push({ id: 'pat-starry', base: 'dark', svg: pat('pat-starry', 4, 4,
    bg(4, 4, '#2b1d45') +
    sparkle(1.0, 1.1, 0.5, '#e6e6ee') +
    sparkle(3.0, 3.0, 0.36, '#c3c3cf') +
    sparkle(3.2, 0.9, 0.22, '#cdbbec') +
    '<g fill="#c3c3cf"><circle cx="2.1" cy="1.9" r="0.07"/><circle cx="0.6" cy="3.2" r="0.09"/><circle cx="1.7" cy="3.6" r="0.05"/><circle cx="3.7" cy="2.0" r="0.06"/></g>'
  ) });

  // 9. Snowflakes on mid violet
  P.push({ id: 'pat-snowflake', base: 'dark', svg: pat('pat-snowflake', 4, 4,
    bg(4, 4, '#6b569a') +
    snowflake(1.05, 1.05, 0.62, '#ffffff', 0.11) +
    snowflake(3.05, 3.0, 0.42, '#e2d6f6', 0.1) +
    '<g fill="#e2d6f6" fill-opacity="0.8"><circle cx="3.1" cy="0.8" r="0.08"/><circle cx="0.9" cy="3.1" r="0.1"/><circle cx="2.1" cy="2.1" r="0.06"/></g>'
  ) });

  // 10. Quilted diamond: pale with silver hairlines and stitch pins
  P.push({ id: 'pat-quilted', base: 'light', svg: pat('pat-quilted', 2.6, 2.6,
    bg(2.6, 2.6, '#f1ebfc') +
    '<polygon points="1.3,0 2.6,1.3 1.3,2.6 0,1.3" fill="#e2d6f6" fill-opacity="0.55"/>' +
    '<g stroke="#ffffff" stroke-width="0.12">' +
    '<line x1="-1" y1="-0.9" x2="3" y2="3.1"/><line x1="1.5" y1="-1" x2="4" y2="1.5"/>' +
    '<line x1="-1" y1="3.5" x2="3.5" y2="-1"/><line x1="1.6" y1="3.5" x2="3.5" y2="1.6"/></g>' +
    '<g stroke="#a9a9b8" stroke-width="0.08"><line x1="-0.1" y1="-0.1" x2="2.7" y2="2.7"/><line x1="-0.1" y1="2.7" x2="2.7" y2="-0.1"/></g>' +
    '<g fill="#c3c3cf" stroke="#8f8f9e" stroke-width="0.03">' +
    '<circle cx="1.3" cy="1.3" r="0.12"/><circle cx="0" cy="0" r="0.12"/><circle cx="2.6" cy="0" r="0.12"/><circle cx="0" cy="2.6" r="0.12"/><circle cx="2.6" cy="2.6" r="0.12"/></g>'
  ) });

  // 11. Chevron: silver zigzags on deep violet
  P.push({ id: 'pat-chevron', base: 'dark', svg: pat('pat-chevron', 2, 1.6,
    bg(2, 1.6, '#4a3a6b') +
    '<polyline points="-1,0.35 0,1.15 1,0.35 2,1.15 3,0.35" fill="none" stroke="#c3c3cf" stroke-width="0.34" stroke-linejoin="miter"/>' +
    '<polyline points="-1,1.15 0,1.95 1,1.15 2,1.95 3,1.15" fill="none" stroke="#8f78bd" stroke-width="0.1"/>' +
    '<polyline points="-1,-0.45 0,0.35 1,-0.45 2,0.35 3,-0.45" fill="none" stroke="#8f78bd" stroke-width="0.1"/>'
  ) });

  // 12. Harlequin: lavender diamonds with silver hairline grid
  P.push({ id: 'pat-harlequin', base: 'light', svg: pat('pat-harlequin', 2.4, 3.6,
    bg(2.4, 3.6, '#e2d6f6') +
    '<polygon points="1.2,0 2.4,1.8 1.2,3.6 0,1.8" fill="#8f78bd"/>' +
    '<g stroke="#e6e6ee" stroke-width="0.08">' +
    '<line x1="1.2" y1="0" x2="2.4" y2="1.8"/><line x1="2.4" y1="1.8" x2="1.2" y2="3.6"/>' +
    '<line x1="1.2" y1="3.6" x2="0" y2="1.8"/><line x1="0" y1="1.8" x2="1.2" y2="0"/></g>'
  ) });

  /* ---------- Festive conversational prints ----------
   * Motifs are drawn around (0,0), roughly 1.6-2.4 units tall, and placed
   * half-drop in a 5x5 tile at (1.25,1.25) and (3.75,3.75), with small fillers
   * at the other two quarters, so the repeat reads like gift wrap. */

  function at(x, y, rot, body, scale) {
    return '<g transform="translate(' + x + ' ' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') +
      (scale ? ' scale(' + scale + ')' : '') + '">' + body + '</g>';
  }

  function star5(cx, cy, r, fill) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5;
      var rr = i % 2 ? r * 0.45 : r;
      pts.push((cx + Math.cos(a) * rr).toFixed(3) + ',' + (cy + Math.sin(a) * rr).toFixed(3));
    }
    return '<polygon points="' + pts.join(' ') + '" fill="' + fill + '"/>';
  }

  function dots(list, fill) {
    var s = '<g fill="' + fill + '">';
    for (var i = 0; i < list.length; i++) s += '<circle cx="' + list[i][0] + '" cy="' + list[i][1] + '" r="' + list[i][2] + '"/>';
    return s + '</g>';
  }

  function tree(fill, trim, starFill) {
    return '<polygon points="0,-0.8 0.5,-0.15 0.28,-0.15 0.78,0.6 -0.78,0.6 -0.28,-0.15 -0.5,-0.15" fill="' + fill + '"/>' +
      '<rect x="-0.13" y="0.6" width="0.26" height="0.32" fill="' + trim + '"/>' +
      '<path d="M-0.3,-0.3 Q0,-0.15 0.33,-0.38 M-0.5,0.3 Q0,0.48 0.55,0.18" fill="none" stroke="' + trim + '" stroke-width="0.07" stroke-linecap="round"/>' +
      star5(0, -0.95, 0.27, starFill);
  }

  function candyCane(stripe) {
    var d = 'M0.25,1.05 L0.25,-0.45 A0.42,0.42 0 0 0 -0.59,-0.45';
    return '<path d="' + d + '" fill="none" stroke="#6b569a" stroke-width="0.44" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="#ffffff" stroke-width="0.32" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + stripe + '" stroke-width="0.32" stroke-dasharray="0.14 0.2"/>';
  }

  function ornament(ball, band, decor) {
    return '<path d="M0,-1.15 L0,-0.62" stroke="#8f8f9e" stroke-width="0.05"/>' +
      '<circle cx="0" cy="-1.12" r="0.08" fill="none" stroke="#8f8f9e" stroke-width="0.05"/>' +
      '<circle cx="0" cy="0.25" r="0.68" fill="' + ball + '"/>' +
      '<path d="M-0.66,0.12 Q0,0.32 0.66,0.12 L0.67,0.36 Q0,0.56 -0.67,0.36 Z" fill="' + band + '"/>' +
      decor +
      '<circle cx="-0.27" cy="-0.06" r="0.11" fill="#ffffff" fill-opacity="0.75"/>' +
      '<rect x="-0.2" y="-0.66" width="0.4" height="0.24" rx="0.04" fill="#c3c3cf" stroke="#8f8f9e" stroke-width="0.04"/>';
  }

  function present(box, ribbon, bow) {
    return '<rect x="-0.72" y="-0.35" width="1.44" height="1.2" fill="' + box + '"/>' +
      '<rect x="-0.82" y="-0.6" width="1.64" height="0.34" fill="' + box + '" stroke="' + ribbon + '" stroke-width="0.05"/>' +
      '<rect x="-0.13" y="-0.6" width="0.26" height="1.45" fill="' + ribbon + '"/>' +
      '<path d="M0,-0.62 C-0.25,-1.05 -0.62,-0.95 -0.45,-0.72 C-0.35,-0.6 -0.15,-0.6 0,-0.62 Z' +
      ' M0,-0.62 C0.25,-1.05 0.62,-0.95 0.45,-0.72 C0.35,-0.6 0.15,-0.6 0,-0.62 Z" fill="' + bow + '" stroke="' + ribbon + '" stroke-width="0.05"/>' +
      '<circle cx="0" cy="-0.64" r="0.1" fill="' + ribbon + '"/>';
  }

  function hollyLeaf(fill, vein) {
    return '<path d="M0,0 L0.22,-0.2 L0.36,-0.12 L0.58,-0.3 L0.74,-0.16 L0.98,-0.3 L1.3,0 L0.98,0.3 L0.74,0.16 L0.58,0.3 L0.36,0.12 L0.22,0.2 Z" fill="' + fill + '"/>' +
      '<path d="M0.05,0 L1.15,0" stroke="' + vein + '" stroke-width="0.06"/>';
  }

  function holly() {
    return at(0.05, 0.1, -150, hollyLeaf('#8f78bd', '#cdbbec')) +
      at(-0.05, 0.1, -30, hollyLeaf('#6b569a', '#cdbbec')) +
      at(0, 0.1, 80, hollyLeaf('#8f78bd', '#cdbbec'), 0.85) +
      dots([[-0.17, 0.08, 0.19], [0.18, 0.05, 0.19], [0.0, -0.22, 0.19]], '#2b1d45') +
      dots([[-0.22, 0.02, 0.05], [0.13, -0.01, 0.05], [-0.05, -0.28, 0.05]], '#e2d6f6');
  }

  function stocking(body, cuff, patch) {
    var outline = 'M-0.42,-0.7 L0.3,-0.7 L0.3,0.15 L0.78,0.45 Q1.02,0.62 0.86,0.86 Q0.74,1.0 0.5,0.98 L0.0,0.98 Q-0.42,0.98 -0.42,0.55 Z';
    return '<path d="' + outline + '" fill="' + body + '"/>' +
      '<path d="M0.55,0.6 Q0.85,0.6 0.92,0.82 Q0.8,1.0 0.5,0.98 Z" fill="' + patch + '"/>' +
      '<path d="M-0.42,0.6 Q-0.38,0.98 0.0,0.98 L0.02,0.6 Z" fill="' + patch + '"/>' +
      '<rect x="-0.52" y="-1.05" width="0.92" height="0.4" rx="0.12" fill="' + cuff + '" stroke="#a9a9b8" stroke-width="0.05"/>' +
      '<circle cx="0.4" cy="-1.0" r="0.09" fill="none" stroke="#a9a9b8" stroke-width="0.05"/>';
  }

  function bell(bowFill) {
    return '<path d="M-0.62,0.5 Q-0.6,-0.12 -0.38,-0.42 Q-0.2,-0.66 0,-0.66 Q0.2,-0.66 0.38,-0.42 Q0.6,-0.12 0.62,0.5 L0.74,0.62 L-0.74,0.62 Z" fill="#c3c3cf" stroke="#8f8f9e" stroke-width="0.05"/>' +
      '<path d="M-0.36,0.42 Q-0.36,-0.15 -0.16,-0.42" fill="none" stroke="#ffffff" stroke-width="0.1" stroke-linecap="round" stroke-opacity="0.9"/>' +
      '<path d="M-0.66,0.46 L0.66,0.46" stroke="#8f8f9e" stroke-width="0.05"/>' +
      '<circle cx="0" cy="0.76" r="0.15" fill="#a9a9b8" stroke="#8f8f9e" stroke-width="0.04"/>' +
      '<path d="M0,-0.72 C-0.28,-1.08 -0.62,-0.98 -0.44,-0.76 C-0.32,-0.64 -0.12,-0.68 0,-0.72 Z' +
      ' M0,-0.72 C0.28,-1.08 0.62,-0.98 0.44,-0.76 C0.32,-0.64 0.12,-0.68 0,-0.72 Z' +
      ' M-0.04,-0.72 L-0.3,-0.35 L-0.18,-0.33 Z M0.04,-0.72 L0.3,-0.35 L0.18,-0.33 Z" fill="' + bowFill + '"/>' +
      '<circle cx="0" cy="-0.72" r="0.09" fill="' + bowFill + '"/>';
  }

  function snowman(scarf) {
    return '<circle cx="0" cy="0.5" r="0.6" fill="#ffffff" stroke="#c3c3cf" stroke-width="0.05"/>' +
      '<circle cx="0" cy="-0.32" r="0.42" fill="#ffffff" stroke="#c3c3cf" stroke-width="0.05"/>' +
      '<rect x="-0.42" y="-0.76" width="0.84" height="0.1" rx="0.03" fill="#2b1d45"/>' +
      '<rect x="-0.26" y="-1.12" width="0.52" height="0.4" fill="#2b1d45"/>' +
      '<rect x="-0.26" y="-0.84" width="0.52" height="0.08" fill="#c3c3cf"/>' +
      '<path d="M-0.38,-0.02 Q0,0.12 0.38,-0.02 L0.36,0.1 Q0,0.24 -0.36,0.1 Z M0.12,0.1 L0.34,0.5 L0.18,0.52 L0.02,0.14 Z" fill="' + scarf + '"/>' +
      dots([[-0.13, -0.38, 0.05], [0.13, -0.38, 0.05], [0, 0.4, 0.05], [0, 0.62, 0.05]], '#2b1d45') +
      '<path d="M0,-0.27 L0.24,-0.22 L0,-0.2 Z" fill="#8f78bd"/>';
  }

  function halfDrop(id, base, bgFill, a, b, fillers) {
    return { id: id, base: base, svg: pat(id, 5, 5,
      bg(5, 5, bgFill) + (fillers || '') + at(1.25, 1.25, a.rot, a.body) + at(3.75, 3.75, b.rot, b.body)) };
  }

  // 13. Trees on white
  P.push(halfDrop('pat-trees', 'light', '#ffffff',
    { rot: 0, body: tree('#8f78bd', '#cdbbec', '#a9a9b8') },
    { rot: 0, body: tree('#cdbbec', '#8f78bd', '#a9a9b8') },
    dots([[3.75, 1.2, 0.07], [1.25, 3.7, 0.07], [4.4, 2.3, 0.05], [2.4, 4.4, 0.05]], '#c3c3cf') +
    star5(3.4, 1.7, 0.16, '#cdbbec') + star5(0.9, 4.2, 0.16, '#cdbbec')));

  // 14. Silver trees at night
  P.push(halfDrop('pat-trees-night', 'dark', '#2b1d45',
    { rot: 0, body: tree('#c3c3cf', '#8f78bd', '#ffffff') },
    { rot: 0, body: tree('#a9a9b8', '#e6e6ee', '#e2d6f6') },
    dots([[3.6, 0.7, 0.07], [4.4, 1.6, 0.05], [3.1, 2.1, 0.06], [0.6, 3.2, 0.07], [1.6, 4.4, 0.05],
      [2.2, 3.0, 0.05], [2.5, 0.3, 0.05], [0.3, 2.5, 0.06], [4.6, 4.7, 0.05], [2.4, 2.4, 0.04]], '#e2d6f6')));

  // 15. Tossed candy canes on light lavender
  P.push(halfDrop('pat-candycanes', 'light', '#cdbbec',
    { rot: -18, body: candyCane('#2b1d45') },
    { rot: 22, body: candyCane('#6b569a') },
    dots([[3.75, 1.25, 0.1], [1.25, 3.75, 0.1], [4.5, 2.4, 0.06], [2.4, 4.6, 0.06]], '#f1ebfc')));

  // 16. Baubles on pale lavender
  P.push(halfDrop('pat-ornaments', 'light', '#e2d6f6',
    { rot: 0, body: ornament('#6b569a', '#c3c3cf', dots([[-0.3, 0.24, 0.05], [0, 0.3, 0.05], [0.3, 0.24, 0.05]], '#6b569a')) },
    { rot: 0, body: ornament('#2b1d45', '#cdbbec', star5(0, 0.72, 0.13, '#c3c3cf')) },
    sparkle(3.75, 1.3, 0.28, '#a9a9b8') + sparkle(1.25, 3.8, 0.28, '#a9a9b8') +
    dots([[4.4, 0.6, 0.05], [0.5, 2.6, 0.05], [2.6, 4.5, 0.05]], '#8f78bd')));

  // 17. Gift boxes on mid violet
  P.push(halfDrop('pat-presents', 'dark', '#6b569a',
    { rot: -6, body: present('#e2d6f6', '#a9a9b8', '#ffffff') },
    { rot: 7, body: present('#2b1d45', '#c3c3cf', '#e6e6ee') },
    sparkle(3.75, 1.3, 0.26, '#e2d6f6') + sparkle(1.25, 3.75, 0.26, '#e2d6f6') +
    dots([[4.5, 2.4, 0.06], [2.4, 4.5, 0.06], [2.5, 2.5, 0.05]], '#cdbbec')));

  // 18. Holly on very pale
  P.push(halfDrop('pat-holly', 'light', '#f1ebfc',
    { rot: 0, body: holly() },
    { rot: 140, body: holly() },
    dots([[3.75, 1.25, 0.12], [1.25, 3.75, 0.12]], '#2b1d45') +
    dots([[3.71, 1.2, 0.035], [1.21, 3.7, 0.035]], '#e2d6f6') +
    dots([[4.5, 0.5, 0.05], [0.5, 2.5, 0.05], [2.5, 4.5, 0.05]], '#a9a9b8')));

  // 19. Stockings on pale lavender
  P.push(halfDrop('pat-stockings', 'light', '#e2d6f6',
    { rot: -8, body: stocking('#6b569a', '#ffffff', '#cdbbec') },
    { rot: 8, body: stocking('#2b1d45', '#f1ebfc', '#8f78bd') },
    star5(3.75, 1.25, 0.22, '#a9a9b8') + star5(1.25, 3.75, 0.22, '#a9a9b8') +
    dots([[4.5, 2.4, 0.06], [2.4, 4.5, 0.06]], '#8f78bd')));

  // 20. Silver bells on deep violet
  P.push(halfDrop('pat-bells', 'dark', '#4a3a6b',
    { rot: -10, body: bell('#cdbbec') },
    { rot: 10, body: bell('#e2d6f6') },
    sparkle(3.75, 1.25, 0.28, '#c3c3cf') + sparkle(1.25, 3.75, 0.28, '#c3c3cf') +
    dots([[4.5, 2.5, 0.06], [2.5, 4.5, 0.06], [2.5, 2.4, 0.05]], '#8f78bd')));

  // 21. Snowmen on lavender (replaces a gift-ribbon tile, which cannot centre on each door)
  P.push(halfDrop('pat-snowman', 'dark', '#8f78bd',
    { rot: 0, body: snowman('#2b1d45') },
    { rot: 0, body: snowman('#cdbbec') },
    dots([[3.6, 0.8, 0.08], [4.3, 1.7, 0.06], [3.2, 1.9, 0.05], [0.8, 3.3, 0.08], [1.8, 4.4, 0.06],
      [0.5, 4.5, 0.05], [2.5, 2.5, 0.06], [4.6, 3.0, 0.05], [3.0, 4.7, 0.05]], '#f1ebfc')));

  var DECOR = P;
  window.DECOR_PATTERNS = DECOR;

  function inject() {
    if (document.getElementById('decor-patterns-defs')) return;
    var html = '';
    for (var i = 0; i < DECOR.length; i++) html += DECOR[i].svg;
    var holder = document.createElement('div');
    holder.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" id="decor-patterns-defs" width="0" height="0" ' +
      'style="position:absolute" aria-hidden="true" focusable="false"><defs>' + html + '</defs></svg>';
    document.body.appendChild(holder.firstChild);
  }

  if (document.body) inject();
  else document.addEventListener('DOMContentLoaded', inject);
})();

var DECOR_PATTERNS = window.DECOR_PATTERNS;
