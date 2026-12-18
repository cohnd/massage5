/* Carry on where the viewer was. The place is kept while playing (every 3 seconds, on pause, and when the page closes);
   near the end (the last 25 seconds), at the end, and once the practice is finished it is forgotten.
   ctx = { W, store, $, T (tracker), player(), done() (true once points are saved), paint(), jump(i), moved() (the position changed) } */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WreatheResume = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var MIN = 5, END = 25, EVERY = 3000, SHOW = 10000;

  function mmss(sec) { sec = Math.floor(sec); return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }

  function create(ctx) {
    var W = ctx.W, store = ctx.store, $ = ctx.$, last = 0;

    function save() {
      var player = ctx.player();
      if (!player || !player.getCurrentTime || ctx.done()) return;
      var ct = player.getCurrentTime();
      if (ct > W.seconds - END || player.getPlayerState() === 0) store.clearPosition(W.id);
      else if (ct >= MIN) { store.setPosition(W.id, ct); store.setPlayed(W.id, ctx.T.secondsPlayed()); }
    }
    /* called often (the page's 500 ms poll): saves at most every 3 seconds, and only while playing */
    function tick(playing, now) {
      now = now === undefined ? Date.now() : now;
      if (playing && now - last > EVERY) { last = now; save(); }
    }
    /* once, when the player is ready */
    function offer() {
      var p = store.getPosition(W.id), player = ctx.player();
      if (p < MIN || p > W.seconds - END) { store.clearPosition(W.id); return; }
      player.seekTo(p, true);
      ctx.T.reset(); ctx.T.tick(p, false, 1); ctx.T.reset();
      /* what was played before counts too (a position saved before this was kept counts as played up to there) */
      var before = store.getPlayed(W.id); ctx.T.setPlayed(Math.min(p, before || p));
      ctx.moved(); ctx.paint();
      var box = $('resume'); box.querySelector('span').textContent = 'Carrying on from ' + mmss(p);
      box.hidden = false;
      var hide = setTimeout(function () { box.hidden = true; }, SHOW);
      $('resumeNo').onclick = function () { clearTimeout(hide); box.hidden = true; store.clearPosition(W.id); ctx.T.setPlayed(0); ctx.jump(0); };
    }
    return { save: save, tick: tick, offer: offer };
  }

  return { create: create, mmss: mmss, MIN: MIN, END: END };
});
