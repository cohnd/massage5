/* Short breaks (off by default): every few minutes the video pauses at the nearest movement change, with a 10 second
   countdown before the break and a 10 second countdown before it carries on. The sound fades out and back in.
   The timing rules (where a break may fall) are in breaks.js; this file is the screen part: switch, bar, pill, overlay.
   ctx = { W, store, $, player(), done() (true once points are saved) } */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WreatheBreakMode = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';
  var EVERY = [120, 180, 300, 480], LEN = [15, 30, 45, 60]; // the choices (seconds)
  var FADE_OUT = 2, FADE_IN = 1.5; // seconds

  function mmss(sec) { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }

  function create(ctx) {
    var W = ctx.W, store = ctx.store, $ = ctx.$, Br = root.WreatheBreaks;
    var BR = { base: null, inStart: 0, from: 0, on: false, every: 180, len: 30, at: null, phase: 'play', end: 0, began: 0, lastCt: null };
    var saved = store.getSettings().breaks || {};
    BR.on = !!saved.on; BR.every = EVERY.indexOf(saved.every) >= 0 ? saved.every : 180; BR.len = LEN.indexOf(saved.len) >= 0 ? saved.len : 30;

    function save() { store.setSettings({ breaks: { on: BR.on, every: BR.every, len: BR.len } }); }
    function show() {
      $('brkOn').checked = BR.on; $('brkEvery').value = String(BR.every); $('brkLen').value = String(BR.len);
      $('btnBreaks').classList.toggle('on', BR.on); $('btnBreaks').setAttribute('aria-pressed', String(BR.on));
      $('btnBreaks').title = BR.on ? 'Short breaks are on' : 'Short breaks';
      if (!BR.on) { left(''); $('brkBar').hidden = true; }
    }
    function bar(frac, onBreak) { // fills up to the break (and, during the break, to the end of it), like the main bar
      var p = Math.round(Math.max(0, Math.min(1, frac)) * 1000) / 10;
      $('brkBar').hidden = false; $('brkBar').classList.toggle('rest', !!onBreak);
      $('brkBarFill').style.width = p + '%'; $('brkBar').setAttribute('aria-valuenow', String(Math.round(p)));
    }
    function left(txt, say) { // the countdown to the next break, next to the bar (and as the button's label)
      var el = $('brkLeft'); if (el.textContent !== txt) el.textContent = txt;
      var lbl = txt ? (say || 'Next break in ' + txt) : (BR.on ? 'Short breaks are on' : 'Short breaks');
      $('btnBreaks').setAttribute('aria-label', lbl); $('btnBreaks').title = lbl;
    }
    function say(t) { $('brkSay').textContent = t; }
    function hide() { $('brkPill').hidden = true; $('brkFull').hidden = true; if (BR.phase === 'play') $('brkBar').hidden = true; }
    function reset() { BR.at = null; BR.lastCt = null; if (BR.phase !== 'play') { BR.phase = 'play'; hide(); } }

    /* the sound fades out just before a break and back in just after it (f: 0..1 of the viewer's own volume) */
    function fadeTo(f) {
      var player = ctx.player();
      if (!player || !player.setVolume || !player.getVolume) return;
      if (BR.base === null) { if (f >= 1) return; BR.base = player.getVolume(); }
      player.setVolume(Math.round(BR.base * Math.max(0, Math.min(1, f))));
      if (f >= 1) BR.base = null;
    }

    function start() {
      left('Break', 'On a break');
      fadeTo(0);
      BR.phase = 'break'; BR.began = Date.now(); BR.end = BR.began + BR.len * 1000;
      $('brkPill').hidden = true; $('brkFull').hidden = false; $('brkSkip').textContent = 'Skip break';
      ctx.player().pauseVideo(); say('Break. ' + BR.len + ' seconds.');
    }
    function end(resume) {
      BR.phase = 'play'; BR.at = null; BR.lastCt = null; hide();
      var player = ctx.player();
      if (!player) return;
      BR.inStart = -1; // the sound fades back in once the video is really playing
      if (!resume) return;
      var r = player.playVideo(); if (r && r.catch) r.catch(function () {});
      setTimeout(function () { // phones can refuse to start a video without a tap: then ask for one
        if (BR.phase === 'play' && player.getPlayerState() !== 1 && player.getPlayerState() !== 0 && BR.on) {
          BR.phase = 'tap'; $('brkFull').hidden = false; $('brkT').textContent = 'Ready?'; $('brkN').textContent = ''; $('brkSkip').textContent = 'Carry on';
        }
      }, 1500);
    }

    $('btnBreaks').onclick = function () {
      var open = $('brkPanel').hidden; $('brkPanel').hidden = !open; $('btnBreaks').setAttribute('aria-expanded', String(open));
    };
    $('brkOn').onchange = function () {
      BR.on = this.checked; save(); show();
      if (!BR.on) { BR.inStart = 0; fadeTo(1); if (BR.phase === 'break') end(true); reset(); hide(); }
    };
    $('brkEvery').onchange = function () { BR.every = +this.value; BR.at = null; save(); };
    $('brkLen').onchange = function () { BR.len = +this.value; save(); };
    $('brkSkip').onclick = function () { if (BR.phase === 'break') end(true); else if (BR.phase === 'tap') ctx.player().playVideo(); };

    /* runs every 100 ms */
    function tick() {
      var player = ctx.player();
      if (!BR.on || !player || !player.getPlayerState || ctx.done()) return;
      var state = player.getPlayerState(), now = Date.now();
      if (BR.inStart) {
        if (BR.inStart < 0) { if (state === 1) BR.inStart = now; }
        else { var f = (now - BR.inStart) / (FADE_IN * 1000); if (f >= 1) { BR.inStart = 0; fadeTo(1); } else fadeTo(f); }
      }
      if (BR.phase === 'tap') { if (state === 1) { BR.phase = 'play'; hide(); } return; }
      if (BR.phase === 'break') {
        var remaining = Math.ceil((BR.end - now) / 1000);
        if (state === 1 && now - BR.began < 1500) { player.pauseVideo(); return; } // the pause has not landed yet
        if (state === 1 || state === 0) { end(false); return; } // the viewer pressed play (or it ended)
        if (remaining <= 0) { end(true); return; }
        var ending = remaining <= Br.LEAD;
        $('brkT').textContent = ending ? 'Get ready. Resume in' : 'Break';
        $('brkN').textContent = String(remaining);
        bar(1 - (BR.end - now) / (BR.len * 1000), true);
        if (ending && remaining === Br.LEAD) say('Resuming in ' + remaining + ' seconds.');
        return;
      }
      if (state === 0) { hide(); left(''); $('brkBar').hidden = true; BR.inStart = 0; fadeTo(1); return; }
      var ct = player.getCurrentTime(), rate = player.getPlaybackRate ? player.getPlaybackRate() : 1;
      if (BR.lastCt !== null && (ct < BR.lastCt - 0.5 || ct > BR.lastCt + 3 * rate + 1)) BR.at = null; // the viewer moved the video
      BR.lastCt = ct;
      if (BR.at !== null && ct > BR.at + 1) BR.at = null;
      if (BR.at === null) { BR.at = Br.next(ct, BR.every, W.cards, W.seconds); BR.from = ct; }
      if (BR.at === null) { hide(); left(''); $('brkBar').hidden = true; return; }
      if (state === 1 && BR.at - ct <= 0.3) { start(); return; }
      var rem = (BR.at - ct) / rate;
      if (!BR.inStart) { if (state === 1 && rem < FADE_OUT) fadeTo(rem / FADE_OUT); else if (BR.base !== null) fadeTo(1); }
      left(mmss(rem));
      bar(1 - (BR.at - ct) / Math.max(1, BR.at - BR.from), false);
      var n = Br.lead(ct, BR.at, rate);
      if (n) { $('brkPill').hidden = false; $('brkPill').textContent = 'Break in ' + n; if (n === Br.LEAD) say('Break in ' + n + ' seconds.'); }
      else $('brkPill').hidden = true;
    }

    show();
    setInterval(tick, 100);
    /* moved(): the video was moved (a card jump, a resume): the next break is worked out again */
    return { moved: function () { BR.at = null; BR.lastCt = null; } };
  }

  return { create: create, EVERY: EVERY, LEN: LEN };
});
