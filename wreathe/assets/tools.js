/* The three small buttons under the video, at the upper right above the card text: CC (captions on / off), the playback
   speed, and the text size of the cards. CC and speed only show when the player can do them (our own video files have captions;
   YouTube's player is left to its own controls). The text size and the CC choice are remembered on this device; the speed is not,
   so a slow practice never surprises you next time. ctx = { W, store, $, player() } */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WreatheTools = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';
  var SPEEDS = [0.75, 1, 1.25, 1.5];
  var SIZES = [{ name: 'Normal', v: 1 }, { name: 'Large', v: 1.2 }, { name: 'Larger', v: 1.45 }, { name: 'Largest', v: 1.75 }];
  function speedLabel(r) { return String(r).replace(/^0\./, '.') + '×'; }

  function create(ctx) {
    var store = ctx.store, $ = ctx.$, saved = store.getSettings();
    var size = Math.max(0, Math.min(SIZES.length - 1, +saved.textSize || 0)), speed = 1;

    $('tools').innerHTML =
      '<button type="button" class="tbtn" id="btnCC" aria-pressed="false" aria-label="Captions" title="Captions on / off" hidden>CC</button>' +
      '<button type="button" class="tbtn" id="btnSpeed" aria-label="Playback speed" title="Playback speed (tap to change)" hidden>1×</button>' +
      '<button type="button" class="tbtn" id="btnSize" aria-label="Text size" title="Text size (tap to change)"><span aria-hidden="true">A<small>a</small></span></button>';

    function applySize() {
      $('card').style.setProperty('--fs', String(SIZES[size].v));
      $('btnSize').title = 'Text size: ' + SIZES[size].name + ' (tap to change)';
      $('btnSize').setAttribute('aria-label', 'Text size: ' + SIZES[size].name);
      $('btnSize').setAttribute('data-size', String(size));
    }
    function paintCC() {
      var p = ctx.player(), on = !!(p && p.captionsOn && p.captionsOn());
      $('btnCC').setAttribute('aria-pressed', String(on));
      $('btnCC').title = on ? 'Captions are on (tap to turn off)' : 'Captions are off (tap to turn on)';
    }
    function paintSpeed() { $('btnSpeed').textContent = speedLabel(speed); $('btnSpeed').classList.toggle('on', speed !== 1); }

    $('btnSize').onclick = function () { size = (size + 1) % SIZES.length; store.setSettings({ textSize: size }); applySize(); };
    $('btnCC').onclick = function () {
      var p = ctx.player(); if (!p || !p.setCaptions) return;
      var on = !p.captionsOn(); p.setCaptions(on); store.setSettings({ captions: on }); paintCC();
    };
    $('btnSpeed').onclick = function () {
      var p = ctx.player(); if (!p || !p.setPlaybackRate) return;
      speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; p.setPlaybackRate(speed); paintSpeed();
    };
    applySize(); paintSpeed();

    /* the player exists now: show what it can do */
    function ready() {
      var p = ctx.player(); if (!p) return;
      $('btnCC').hidden = !(p.hasCaptions && p.hasCaptions());
      $('btnSpeed').hidden = !p.setPlaybackRate;
      if (!$('btnCC').hidden) {
        if (saved.captions) p.setCaptions(true);
        paintCC();
        if (p.onCaptionsChange) p.onCaptionsChange(paintCC); // the player's own CC menu changes it too
      }
    }
    return { ready: ready, SPEEDS: SPEEDS, SIZES: SIZES };
  }
  return { create: create, SPEEDS: SPEEDS, SIZES: SIZES, speedLabel: speedLabel };
});
