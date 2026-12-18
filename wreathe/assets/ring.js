/* The breath ring (breathing practices only): a soft ring that grows while you breathe in and shrinks while you breathe out.
   It runs only while the video plays. The longer you keep going with the video playing, the more it glows; a pause
   settles it, and it never counts against you. ctx = { W, store, $, player() } */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WreatheRing = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';
  var PACES = { gentle: { name: 'Gentle (in 4, out 6)', inMs: 4000, outMs: 6000 }, even: { name: 'Even (in 4, out 4)', inMs: 4000, outMs: 4000 }, slow: { name: 'Slow (in 5, out 7)', inMs: 5000, outMs: 7000 } };

  function create(ctx) {
    var store = ctx.store, $ = ctx.$, G = root.WreatheGame;
    var saved = store.getSettings().ring || {};
    var S = { on: !!saved.on, pace: PACES[saved.pace] ? saved.pace : 'gentle', ms: 0, last: 0, breaths: 0, cycle: 0, timer: null };

    var box = $('ring');
    box.innerHTML = '<div class="rdisc" id="rDisc"></div><div class="rtxt"><b id="rWord">Ready</b><small id="rCount"></small></div>' +
      '<select id="rPace" aria-label="Breathing pace">' + Object.keys(PACES).map(function (k) { return '<option value="' + k + '">' + PACES[k].name + '</option>'; }).join('') + '</select>';
    $('rPace').value = S.pace;

    function save() { store.setSettings({ ring: { on: S.on, pace: S.pace } }); }
    function show() {
      box.hidden = !S.on;
      $('btnRing').classList.toggle('on', S.on); $('btnRing').setAttribute('aria-pressed', String(S.on));
      if (S.on) start(); else stop();
    }
    function playing() { var p = ctx.player(); return !!(p && p.getPlayerState && p.getPlayerState() === 1); }

    function frame() {
      var now = Date.now(), dt = now - S.last; S.last = now;
      var pace = PACES[S.pace];
      if (playing()) {
        S.ms += Math.min(dt, 250); // (a long gap, such as a hidden tab, is not counted)
        var r = G.ringState(S.ms, pace.inMs, pace.outMs);
        if (r.cycle > S.cycle) { S.breaths++; S.cycle = r.cycle; }
        $('rDisc').style.transform = 'scale(' + (0.55 + 0.45 * r.frac).toFixed(3) + ')';
        $('rWord').textContent = r.phase === 'in' ? 'Breathe in' : 'Breathe out';
        $('rCount').textContent = S.breaths ? S.breaths + (S.breaths === 1 ? ' breath' : ' breaths') : '';
        box.setAttribute('data-glow', String(Math.min(3, Math.floor(S.breaths / 4)))); // brighter every 4 breaths
        box.classList.remove('rest');
      } else { box.classList.add('rest'); $('rWord').textContent = S.breaths ? 'Resting' : 'Ready'; }
    }
    function start() { if (S.timer) return; S.last = Date.now(); S.timer = setInterval(frame, 100); frame(); }
    function stop() { clearInterval(S.timer); S.timer = null; }

    $('btnRing').onclick = function () { S.on = !S.on; save(); show(); };
    $('rPace').onchange = function () { S.pace = this.value; S.ms = 0; S.cycle = 0; save(); };
    show();
    return { state: S, frame: frame };
  }
  return { create: create, PACES: PACES };
});
