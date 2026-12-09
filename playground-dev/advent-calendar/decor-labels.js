/* Drawer date labels: a small foil-stamped cartouche plate (pearl or plum)
   with a silver double keyline and a classical serif numeral.
   Plain ES5, no ids; uses the page-level url(#silver) gradient only on curved
   paths (never on straight horizontal/vertical strokes). All units are star units. */
(function () {
  var W = 2.9, H = 2.1, R = 0.62;      // outer plate half-width / half-height, concave corner radius
  var IN = 0.46, RI = 0.42;            // inner keyline inset and its corner radius
  var FS = 3.2, DY = 0.05;              // cap height ~2.4u; numeral size; DY re-centres the lining figures' ink on y=0
  var FAMILY = "'Bodoni Moda', serif";

  function f(n) { return (Math.round(n * 1000) / 1000).toString(); }

  // Rectangle with concave (inverted quarter-circle) corners: the classic cartouche.
  function cartouche(w, h, r) {
    return 'M' + f(-w + r) + ' ' + f(-h) +
      'H' + f(w - r) + 'A' + f(r) + ' ' + f(r) + ' 0 0 0 ' + f(w) + ' ' + f(-h + r) +
      'V' + f(h - r) + 'A' + f(r) + ' ' + f(r) + ' 0 0 0 ' + f(w - r) + ' ' + f(h) +
      'H' + f(-w + r) + 'A' + f(r) + ' ' + f(r) + ' 0 0 0 ' + f(-w) + ' ' + f(h - r) +
      'V' + f(-h + r) + 'A' + f(r) + ' ' + f(r) + ' 0 0 0 ' + f(-w + r) + ' ' + f(-h) + 'Z';
  }

  var OUTER = cartouche(W, H, R);
  var INNER = cartouche(W - IN, H - IN, RI);

  var TONES = {
    light: { ground: '#fbf8fe', ink: '#2b1d45', edge: '#6e6585', hi: '#ffffff', lo: '#b9b2c9', orn: '#8f8aa3' },
    dark:  { ground: '#2b1d45', ink: '#fdfbff', edge: '#1a1030', hi: '#8c7fb0', lo: '#160d29', orn: '#d9d6e4' }
  };

  function diamond(cx, cy, s, fill) {
    return '<path d="M' + f(cx) + ' ' + f(cy - s) + 'L' + f(cx + s * 1.25) + ' ' + f(cy) + 'L' + f(cx) + ' ' + f(cy + s) +
      'L' + f(cx - s * 1.25) + ' ' + f(cy) + 'Z" fill="' + fill + '"/>';
  }

  function draw(day, tone) {
    var t = TONES[tone === 'dark' ? 'dark' : 'light'];
    var yT = -H + 0.13, yB = H - 0.13, x = W - R;   // sheen / emboss lines just inside the rim
    var iy = H - IN;                                 // inner keyline y
    return '<g class="drawer-label">' +
      // soft contact shadow (two stacked translucent copies, no filter)
      '<path d="' + OUTER + '" transform="translate(0 .26) scale(1.05)" fill="#1a1030" opacity=".10"/>' +
      '<path d="' + OUTER + '" transform="translate(0 .12)" fill="#1a1030" opacity=".22"/>' +
      // solid plate ground
      '<path d="' + OUTER + '" fill="' + t.ground + '"/>' +
      // emboss: soft top highlight and bottom shade just inside the rim
      '<path d="M' + f(-x) + ' ' + f(yT) + 'H' + f(x) + '" stroke="' + t.hi + '" stroke-width=".12" opacity=".9" fill="none"/>' +
      '<path d="M' + f(-x) + ' ' + f(yB) + 'H' + f(x) + '" stroke="' + t.lo + '" stroke-width=".12" opacity=".8" fill="none"/>' +
      // outer silver rim: crisp dark edge underneath, polished silver on top
      '<path d="' + OUTER + '" fill="none" stroke="' + t.edge + '" stroke-width=".28" stroke-linejoin="round"/>' +
      '<path d="' + OUTER + '" fill="none" stroke="url(#silver)" stroke-width=".19" stroke-linejoin="round"/>' +
      // inner hairline keyline
      '<path d="' + INNER + '" fill="none" stroke="' + t.orn + '" stroke-width=".075"/>' +
      // tiny diamond ornaments interrupting the keyline, top and bottom centre
      '<path d="M-.34 ' + f(-iy) + 'H.34M-.34 ' + f(iy) + 'H.34" stroke="' + t.ground + '" stroke-width=".2"/>' +
      diamond(0, -iy, 0.13, t.orn) + diamond(0, iy, 0.13, t.orn) +
      // numeral
      '<text x="0" y="' + f(DY) + '" text-anchor="middle" dominant-baseline="central" fill="' + t.ink + '" ' +
      'style="font-family:' + FAMILY.replace(/"/g, '&quot;') + ';font-size:' + FS + 'px;font-weight:700;' +
      'font-variant-numeric:lining-nums;font-feature-settings:\'lnum\' 1;letter-spacing:.02em">' + day + '</text>' +
      '</g>';
  }

  window.DRAWER_LABEL = {
    font: 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,700&display=swap',
    fontFamily: FAMILY,
    box: [-3.2, -2.5, 3.2, 2.5],
    draw: draw
  };
})();
