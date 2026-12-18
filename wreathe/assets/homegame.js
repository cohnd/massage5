/* The game panels on the home page: your level, today's suggestion, the week, the badges and the link to the wreath.
   Everything is worked out from the saved events by game.js; nothing is saved here.
   WreatheHomeGame.render(el, store, workouts, now) fills the element and can be called again after a change. */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WreatheHomeGame = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';
  var G = root.WreatheGame, P = root.WreathePoints;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pct(x) { return Math.round(Math.max(0, Math.min(1, x)) * 100) + '%'; }

  function levelCard(points) {
    var lv = G.level(points);
    return '<div class="gcard level"><div class="row1"><b>' + esc(lv.name) + '</b><span>' + points + ' points</span></div>' +
      '<div class="gbar"><i style="width:' + pct(lv.share) + '"></i></div>' +
      '<small>' + (lv.next ? lv.toNext + ' more points to ' + esc(lv.next.name) : 'The top level. Thank you for practising.') + '</small></div>';
  }

  function todayCard(events, workouts, now) {
    var s = G.suggest(events, workouts, now);
    if (!s) return '';
    var w = s.workout;
    return '<a class="gcard today" href="workout.html?w=' + esc(w.id) + '" data-kind="' + esc(w.kind) + '">' +
      '<small>' + esc(s.greeting) + '. ' + esc(s.reason) + '</small>' +
      '<b>' + esc(w.title) + '</b>' +
      '<span><span class="chip">' + esc(w.kind) + '</span>' + Math.round(w.seconds / 60) + ' min' + (s.never ? ' · new for you' : '') + '</span>' +
      '<em aria-hidden="true">Start &rsaquo;</em></a>';
  }

  function weekCard(events, now) {
    var days = G.weekDays(events, now), n = days.filter(function (d) { return d.done; }).length;
    var html = '<div class="gcard week"><div class="row1"><b>This week</b><span>' + n + (n === 1 ? ' day' : ' days') + '</span></div><div class="dots7">' +
      days.map(function (d) {
        return '<span class="d' + (d.done ? ' did' : '') + (d.today ? ' today' : '') + (d.future ? ' future' : '') + '" title="' + d.name + (d.done ? ': practised' : '') + '"><i>' + (d.done ? '&#10003;' : '') + '</i><small>' + d.letter + '</small></span>';
      }).join('') + '</div>';
    return html + '</div>';
  }

  function badgeCard(events, workouts) {
    var bs = G.badges(events, workouts), n = bs.filter(function (b) { return b.earned; }).length;
    return '<details class="gcard badges"><summary><b>Badges</b><span>' + n + ' of ' + bs.length + '</span></summary><ul>' +
      bs.map(function (b) { return '<li class="' + (b.earned ? 'on' : 'off') + '"><span class="medal" aria-hidden="true">' + (b.earned ? '&#10003;' : '') + '</span><div><strong>' + esc(b.name) + '</strong><small>' + esc(b.text) + '</small></div></li>'; }).join('') +
      '</ul></details>';
  }

  function render(el, store, workouts, now) {
    now = now || Date.now();
    var events = store.completions(), points = P.summary(events, now).points;
    el.innerHTML = levelCard(points) + todayCard(events, workouts, now) + weekCard(events, now) + badgeCard(events, workouts) +
      '<a class="gcard wreathlink" href="wreath.html"><b>My wreath</b><span>' + events.length + (events.length === 1 ? ' leaf' : ' leaves') + ' and your passport &rsaquo;</span></a>';
  }
  return { render: render };
});
