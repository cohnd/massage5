/* The practice page's game feedback: the points counter that ticks up as you play, the plant that grows with the video,
   the level bar, and the finish moment (soft chime, bloom, level-up and new badges).
   ctx = { W, store, $, T, done() }. Points only count once 90 percent has really been played, so before that the counter is
   shown softly with a note, and it turns solid at 90 percent. */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WreatheLive = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  /* the plant: a stem, four leaves and a flower, drawn once; the stage (0 to 6) decides what shows (see wreathe.css) */
  var PLANT =
    '<svg class="plant s0" viewBox="0 0 48 56" aria-hidden="true" focusable="false">' +
    '<ellipse class="soil" cx="24" cy="52" rx="14" ry="3.2"/>' +
    '<path class="stem" d="M24 52 C24 40 23 32 24 16" fill="none" stroke-linecap="round"/>' +
    '<path class="leaf l1" d="M24 44 C14 44 9 38 8 33 C16 33 22 36 24 44Z"/>' +
    '<path class="leaf l2" d="M24 37 C34 37 39 31 40 26 C32 26 26 29 24 37Z"/>' +
    '<path class="leaf l3" d="M24 29 C16 28 12 23 12 19 C19 19 23 22 24 29Z"/>' +
    '<path class="leaf l4" d="M24 24 C31 23 35 19 35 15 C28 15 25 18 24 24Z"/>' +
    '<g class="flower"><circle class="bud" cx="24" cy="13" r="4"/>' +
    '<g class="petals"><ellipse cx="24" cy="6.5" rx="3" ry="5"/><ellipse cx="24" cy="6.5" rx="3" ry="5" transform="rotate(72 24 13)"/>' +
    '<ellipse cx="24" cy="6.5" rx="3" ry="5" transform="rotate(144 24 13)"/><ellipse cx="24" cy="6.5" rx="3" ry="5" transform="rotate(216 24 13)"/>' +
    '<ellipse cx="24" cy="6.5" rx="3" ry="5" transform="rotate(288 24 13)"/></g><circle class="core" cx="24" cy="13" r="2.6"/></g></svg>';

  function create(ctx) {
    var W = ctx.W, store = ctx.store, $ = ctx.$, T = ctx.T, G = root.WreatheGame, P = root.WreathePoints;
    var before = store.completions(), base = P.summary(before).points; // what you had when the page opened
    var lastMin = 0, stage = 0;

    var el = $('live');
    el.innerHTML =
      PLANT +
      '<div class="lv"><div class="lvl"><b id="livePts">' + base + '</b> <span>points</span> <em id="liveGain" aria-live="off"></em></div>' +
      '<div class="lvbar"><i id="liveBar"></i></div>' +
      '<small id="liveLevel"></small></div>' +
      '<span class="plus" id="livePlus" aria-hidden="true"></span>';
    paintLevel(base);

    function paintLevel(points) {
      var lv = G.level(points);
      $('liveLevel').textContent = lv.next ? lv.name + ' · ' + lv.toNext + ' to ' + lv.next.name : lv.name + ' · the top level';
      $('liveBar').style.width = Math.round(lv.share * 100) + '%';
    }
    function plus() { // a soft +1 that floats up and fades
      var p = $('livePlus'); p.textContent = '+1';
      p.classList.remove('go'); void p.offsetWidth; p.classList.add('go');
    }

    /* called twice a second while the page is open */
    function tick(percent) {
      var secs = T.secondsPlayed(), earned = P.pointsFor(secs), counts = P.isFinished(secs, W.seconds);
      var st = G.plantStage(percent);
      if (st !== stage) { stage = st; $('live').querySelector('.plant').setAttribute('class', 'plant s' + st); }
      if (ctx.done()) return;
      if (earned > lastMin) { if (lastMin >= 0 && earned - lastMin === 1) plus(); lastMin = earned; }
      $('livePts').textContent = String(base + earned);
      $('liveGain').textContent = earned ? '+' + earned : '';
      el.classList.toggle('counts', counts);
      el.title = counts ? 'These points will be saved when the practice ends.' : 'Points are saved when you have played 90% of the practice.';
      paintLevel(base + earned);
    }

    /* the practice is saved: show the finish moment in the card body */
    function finished(pts, event) {
      var after = store.completions(), total = P.summary(after).points;
      var lvBefore = G.level(base), lvAfter = G.level(total);
      var badges = G.newBadges(before, after, typeof WORKOUTS !== 'undefined' ? WORKOUTS : []);
      el.classList.add('counts'); $('livePts').textContent = String(total); $('liveGain').textContent = '+' + pts; paintLevel(total);
      $('live').querySelector('.plant').setAttribute('class', 'plant s6');
      var settings = store.getSettings(), sound = settings.sound !== false;
      var html = '<div class="done finish"><div class="bloomwrap">' + PLANT.replace('plant s0', 'plant s6 big') + '</div>' +
        '<b>+' + pts + ' point' + (pts === 1 ? '' : 's') + '</b>Well done. ' + total + ' points in all, ' + after.length + ' practice' + (after.length === 1 ? '' : 's') + ' done.';
      if (lvAfter.index > lvBefore.index) html += '<p class="levelup">You are now a <strong>' + lvAfter.name + '</strong>.</p>';
      if (badges.length) html += '<ul class="newbadges">' + badges.map(function (b) { return '<li><strong>' + b.name + '</strong><span>' + b.text + '</span></li>'; }).join('') + '</ul>';
      html += '<p><a class="btn" href="./">Back to all practices</a> <a class="btn ghost" href="wreath.html">My wreath</a></p>' +
        '<p class="soundrow"><label><input type="checkbox" id="soundOn"' + (sound ? ' checked' : '') + '> Soft chime when a practice is finished</label></p></div>';
      $('body').innerHTML = html;
      $('soundOn').onchange = function () { store.setSettings({ sound: this.checked }); if (this.checked) chime(true); };
      if (sound && !document.hidden) chime();
    }

    return { tick: tick, finished: finished };
  }

  /* a soft two-note chime made in the browser (no sound file). Does nothing where there is no Web Audio. */
  function chime(quiet) {
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      var ac = new AC(), t = ac.currentTime, v = quiet ? 0.04 : 0.08;
      [[523.25, 0], [783.99, 0.28]].forEach(function (n) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t + n[1]);
        g.gain.exponentialRampToValueAtTime(v, t + n[1] + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + 1.6);
        o.connect(g); g.connect(ac.destination); o.start(t + n[1]); o.stop(t + n[1] + 1.7);
      });
      setTimeout(function () { try { ac.close(); } catch (e) {} }, 2500);
    } catch (e) {}
  }

  return { create: create, plant: PLANT, chime: chime };
});
