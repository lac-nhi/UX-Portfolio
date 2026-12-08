(function () {
  // Door positions inside the star, in star units (viewBox 0 0 100 96): [x, y, width, height]
  var SLOTS = [
    [47.2, 13, 5.6, 8],
    [40.6, 22.4, 8.7, 8], [50.7, 22.4, 8.7, 8],
    [33.1, 31.8, 7.4, 8.4], [41.9, 31.8, 7.4, 8.4], [50.7, 31.8, 7.4, 8.4], [59.5, 31.8, 7.4, 8.4],
    [15.8, 41.6, 8.57, 8], [25.77, 41.6, 8.57, 8], [35.74, 41.6, 8.57, 8], [45.71, 41.6, 8.57, 8],
    [55.69, 41.6, 8.57, 8], [65.66, 41.6, 8.57, 8], [75.63, 41.6, 8.57, 8],
    [22.7, 51, 15.4, 7.6], [61.9, 51, 15.4, 7.6],
    [24.7, 60, 13.4, 7.6], [61.9, 60, 13.4, 7.6],
    [24.5, 71.4, 9.08, 8], [34.98, 71.4, 9.08, 8], [45.46, 71.4, 9.08, 8], [55.94, 71.4, 9.08, 8], [66.42, 71.4, 9.08, 8],
    [24.3, 80.8, 15.7, 7.6], [60, 80.8, 15.7, 7.6]
  ];
  // Which day sits in each slot (25 crowns the top point)
  var DAYS = [25, 12, 3, 18, 7, 21, 9, 16, 2, 23, 11, 5, 19, 14, 8, 20, 13, 1, 22, 6, 15, 24, 10, 4, 17];

  // Placeholder gifts. Swap in the real ones per day.
  var GIFT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 7h-2.2A3 3 0 0 0 12 3.8 3 3 0 0 0 6.2 7H4a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1Zm-5-1.5a1.5 1.5 0 0 1 0 3h-2.1A3.2 3.2 0 0 1 15 5.5Zm-6 0a3.2 3.2 0 0 1 2.1 3H9a1.5 1.5 0 0 1 0-3ZM5 9h6v1.5H5Zm1 3.5h5V19H6Zm7 6.5v-6.5h5V19Zm6-8.5h-6V9h6Z"/></svg>';
  var GIFTS = {};
  for (var d = 1; d <= 25; d++) {
    GIFTS[d] = {
      title: d === 25 ? 'Merry Christmas' : 'A little something',
      text: 'A placeholder for December ' + d + '. The real gift goes here.',
      icon: GIFT_ICON
    };
  }

  var KEY = 'ln-advent-2026-opened';
  var opened = {};
  try { opened = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(opened)); } catch (e) {} }

  var star = document.getElementById('star');
  var count = document.getElementById('count');
  var dialog = document.getElementById('gift');
  var doors = [];

  // Build doors in day order so keyboard focus goes 1 → 25
  var order = DAYS.map(function (day, i) { return { day: day, slot: SLOTS[i] }; })
    .sort(function (a, b) { return a.day - b.day; });

  order.forEach(function (item) {
    var s = item.slot, day = item.day;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'door';
    btn.dataset.day = day;
    btn.style.left = s[0] + '%';
    btn.style.top = (s[1] / 96 * 100) + '%';
    btn.style.width = s[2] + '%';
    btn.style.height = (s[3] / 96 * 100) + '%';
    btn.innerHTML =
      '<span class="door-cavity">' + GIFTS[day].icon + '</span>' +
      '<span class="door-panel">' +
        '<span class="door-front"><span class="door-num" aria-hidden="true">' + day + '</span></span>' +
        '<span class="door-back"></span>' +
      '</span>';
    btn.addEventListener('click', function () { openDoor(btn, day); });
    star.appendChild(btn);
    doors.push(btn);
    setState(btn, day);
  });

  function setState(btn, day) {
    var isOpen = !!opened[day];
    btn.classList.toggle('is-open', isOpen);
    btn.setAttribute('aria-label', 'December ' + day + (isOpen ? ', opened. View gift' : ', closed. Open door'));
  }

  function updateCount() {
    var n = Object.keys(opened).length;
    count.textContent = n + ' of 25 opened';
  }

  function openDoor(btn, day) {
    var already = !!opened[day];
    opened[day] = true;
    save();
    setState(btn, day);
    updateCount();
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // let the door swing open before the gift card appears
    setTimeout(function () { showGift(day); }, already || reduce ? 0 : 750);
  }

  function showGift(day) {
    var g = GIFTS[day];
    document.getElementById('gift-date').textContent = 'December ' + day;
    document.getElementById('gift-title').textContent = g.title;
    document.getElementById('gift-text').textContent = g.text;
    document.getElementById('gift-visual').innerHTML = g.icon;
    dialog.dataset.day = day;
    dialog.showModal();
  }

  // return focus to the door that opened the card
  dialog.addEventListener('close', function () {
    var btn = star.querySelector('.door[data-day="' + dialog.dataset.day + '"]');
    if (btn) btn.focus();
  });
  // click outside the card closes it
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });

  document.getElementById('reset').addEventListener('click', function () {
    opened = {};
    save();
    doors.forEach(function (btn) { setState(btn, +btn.dataset.day); });
    updateCount();
  });

  updateCount();

  // gentle tilt so the star feels like a real object
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var stage = document.querySelector('.stage');
  stage.addEventListener('pointermove', function (e) {
    if (reduceMotion.matches || e.pointerType !== 'mouse') return;
    var r = stage.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width - .5;
    var y = (e.clientY - r.top) / r.height - .5;
    star.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg');
    star.style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg');
  });
  stage.addEventListener('pointerleave', function () {
    star.style.setProperty('--ry', '0deg');
    star.style.setProperty('--rx', '0deg');
  });
})();
