/* My wreath: one leaf for every finished practice (coloured by kind, in rings that fill from the middle), and a passport
   with one stamp for each of the six kinds. Worked out from the saved events (game.js); nothing is stored here. */
(function () {
  'use strict';
  var store = WreatheStore.Store, G = WreatheGame, S = store.completions(), WK = typeof WORKOUTS !== 'undefined' ? WORKOUTS : [];
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var date = function (t) { return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };

  var head = document.getElementById('head');
  head.innerHTML = '<div id="backhere"></div><a class="back" id="allLink" href="./">&larr; All practices</a><div class="pagehead"><h1>My wreath</h1></div>';
  (function () {
    var b = WreatheBack.backLink(document, window);
    if (!b) return;
    var all = head.querySelector('#allLink'); all.classList.add('alt'); all.textContent = 'All practices';
    var row = document.createElement('div'); row.className = 'backrow';
    all.parentNode.insertBefore(row, all); row.appendChild(b); row.appendChild(all);
  })();

  /* the leaves */
  var leaves = G.wreath(S, WK), rings = G.rings(leaves.length), k = 0, idx = 0, parts = [];
  var R0 = 46, GAP = 25, maxR = rings.length ? R0 + (rings.length - 1) * GAP + 16 : 60, half = Math.max(70, maxR + 8);
  rings.forEach(function (ring) {
    var r = R0 + ring.index * GAP;
    for (var i = 0; i < ring.leaves; i++, idx++) {
      var a = (i / ring.capacity) * 360, L = leaves[idx], tilt = i % 2 ? 28 : -28;
      parts.push('<g data-kind="' + esc(L.kind) + '" transform="rotate(' + a.toFixed(2) + ') translate(0 ' + (-r) + ')"><title>' + esc(L.kind) + ', ' + esc(date(L.at)) + '</title>' +
        '<ellipse class="lf" rx="5.2" ry="11" transform="rotate(' + tilt + ')"/>' + ((idx + 1) % 10 === 0 ? '<circle class="fl" r="3.4" cy="-1"/>' : '') + '</g>');
    }
  });
  var svg = '<svg class="wsvg" viewBox="' + (-half) + ' ' + (-half) + ' ' + (2 * half) + ' ' + (2 * half) + '" role="img" aria-label="Your wreath: ' + leaves.length + ' leaves">' +
    (leaves.length ? '' : '<circle r="46" class="empty"/>') + parts.join('') +
    '<text class="wnum" text-anchor="middle" y="6">' + leaves.length + '</text>' +
    '<text class="wlbl" text-anchor="middle" y="22">' + (leaves.length === 1 ? 'leaf' : 'leaves') + '</text></svg>';

  /* the passport */
  var stamps = G.passport(S, WK).map(function (p) {
    return '<div class="stamp' + (p.count ? ' got' : '') + '" data-kind="' + esc(p.kind) + '"><span class="seal" aria-hidden="true">' + (p.count ? '&#10003;' : '') + '</span>' +
      '<b>' + esc(p.kind) + '</b><small>' + (p.count ? p.count + (p.count === 1 ? ' practice' : ' practices') + ' · ' + p.minutes + ' min<br>since ' + esc(date(p.first)) : 'not yet') + '</small></div>';
  }).join('');
  var got = G.passport(S, WK).filter(function (p) { return p.count; }).length;
  var lv = G.level(WreathePoints.summary(S).points);

  document.title = 'My wreath · Wreathe';
  document.getElementById('app').innerHTML =
    '<div class="gcard wreathcard">' + svg + (leaves.length ? '' : '<p class="hint">Your first leaf grows when you finish a practice.</p>') +
    '<p class="lvline">' + esc(lv.name) + ' · ' + WreathePoints.summary(S).points + ' points</p></div>' +
    '<h2 class="sec">Passport</h2><p class="hint2">A stamp for each kind of practice you try. ' + got + ' of 6 so far.</p><div class="passport">' + stamps + '</div>';
  WreatheOffline.register();
})();
