/* The workout page: ?w=<workout id>. The video sits inside the card (our own file when there is one, else YouTube); the card follows the video.
   Progress is the percent of the video reached. Points come from the seconds really played (points.js)
   and are saved as one event through the store (store.js) when the video ends. */
(function () {
  'use strict';
  var id = new URLSearchParams(location.search).get('w') || (WORKOUTS[0] && WORKOUTS[0].id);
  var W = WORKOUTS.filter(function (w) { return w.id === id; })[0];
  var app = document.getElementById('app');
  if (!W) { app.innerHTML = '<p>No such practice. <a href="./">Back to all practices</a></p>'; return; }

  var store = WreatheStore.Store, T = WreatheTracker.Tracker(W.seconds, W.cards);
  var startedAt = null, saved = false, player = null, shown = -1;

  var ICON_WIDE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 12h8M8 12l2-2M8 12l2 2M16 12l-2-2M16 12l-2 2"/></svg>';
  var ICON_FULL = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  var ICON_CLOCK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 3h6"/></svg>';
  var ICON_DOWN = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>';
  var ICON_CHECK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var head = document.getElementById('head');
  head.setAttribute('data-kind', W.kind);
  head.innerHTML =
    '<a class="back" href="./">&larr; All practices</a>' +
    '<div class="pagehead"><span class="num">' + W.n + '</span><h1></h1></div>';
  head.querySelector('h1').textContent = W.title;
  document.title = W.title + ' · Wreathe';

  app.innerHTML =
    '<div class="card" id="card">' +
    '<div class="pct"><span id="pct">0%</span><span class="bar"><i id="barfill"></i></span>' +
    '<button type="button" class="vbtn" id="btnSave" hidden></button>' +
    '<button type="button" class="vbtn" id="btnBreaks" aria-pressed="false" aria-expanded="false" aria-controls="brkPanel" aria-label="Short breaks" title="Short breaks">' + ICON_CLOCK + '</button>' +
    '<button type="button" class="vbtn" id="btnWide" aria-pressed="false" aria-label="Bigger video" title="Bigger video (the card stays on screen)">' + ICON_WIDE + '</button>' +
    '<button type="button" class="vbtn" id="btnFull" aria-label="Full screen" title="Full screen (the card stays on top of the video)">' + ICON_FULL + '</button>' +
    '<div class="brkbar" id="brkBar" hidden role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Time until the break"><span class="trk"><i id="brkBarFill"></i></span><b id="brkLeft"></b></div></div>' +
    '<div class="savemsg" id="saveMsg" role="status" hidden></div>' +
    '<div class="brkpanel" id="brkPanel" hidden>' +
    '<label class="brkon"><input type="checkbox" id="brkOn"> Include short breaks</label>' +
    '<label>Every <select id="brkEvery"><option value="120">2 min</option><option value="180">3 min</option><option value="300">5 min</option><option value="480">8 min</option></select></label>' +
    '<label>Break <select id="brkLen"><option value="15">15 sec</option><option value="30">30 sec</option><option value="45">45 sec</option><option value="60">1 min</option></select></label>' +
    '<span class="brkhint">The video pauses between movements, with a 10 second countdown before and after.</span></div>' +
    '<div class="video"><div id="yt"></div>' +
    '<div class="resume" id="resume" hidden><span></span><button type="button" id="resumeNo">Start over</button></div>' +
    '<div class="brkpill" id="brkPill" hidden></div>' +
    '<div class="brkfull" id="brkFull" hidden><div class="brkt" id="brkT"></div><div class="brkn" id="brkN"></div><button type="button" class="btn" id="brkSkip">Skip break</button></div>' +
    '<span class="sr" id="brkSay" role="status"></span></div>' +
    '<div class="body" id="body"></div>' +
    '<p class="by">Video by ' + W.by.replace(/[<>&]/g, '') + '</p>' +
    '<div class="nav"><button type="button" id="prev">Previous</button><button type="button" id="next">Next</button></div>' +
    '<div class="dots" id="dots"></div></div>';

  var $ = function (i) { return document.getElementById(i); };
  W.cards.forEach(function (c, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', 'Go to: ' + c.title); b.dataset.i = i;
    b.onclick = function () { jump(i); };
    $('dots').appendChild(b);
  });
  function togglePlay() { // (the P key; the video has its own play button)
    if (!player || !player.getPlayerState) return;
    if (player.getPlayerState() === 1) player.pauseVideo(); else player.playVideo();
  }
  $('prev').onclick = function () { jump(Math.max(0, T.card() - 1)); };
  $('next').onclick = function () { jump(Math.min(W.cards.length - 1, T.card() + 1)); };

  function jump(i) {
    if (!player || !player.seekTo) return;
    player.seekTo(W.cards[i].t, true);
    if (typeof BR !== 'undefined') { BR.at = null; BR.lastCt = null; }
    T.reset(); T.tick(W.cards[i].t, false, 1); T.reset();
    paint();
  }

  function paint() {
    var k = T.card(), c = W.cards[k], p = T.percent();
    $('pct').textContent = p + '%';
    $('barfill').style.width = p + '%';
    if (k !== shown) {
      shown = k;
      $('body').innerHTML = '<h2></h2><p></p>' + (c.rows ? '<dl class="rows"></dl>' : '') + (c.tip ? '<p class="tip"></p>' : '');
      $('body').querySelector('h2').textContent = c.title;
      $('body').querySelector('p').textContent = c.text;
      if (c.rows) c.rows.forEach(function (r) {
        var dt = document.createElement('dt'), dd = document.createElement('dd');
        dt.textContent = r[0]; dd.textContent = r[1];
        $('body').querySelector('.rows').appendChild(dt); $('body').querySelector('.rows').appendChild(dd);
      });
      if (c.tip) $('body').querySelector('.tip').textContent = c.tip;
      [].forEach.call($('dots').children, function (d, i) { d.classList.toggle('on', i === k); });
      $('prev').disabled = k === 0; $('next').disabled = k === W.cards.length - 1;
    }
  }

  function finish() {
    if (saved) return;
    var secs = T.secondsPlayed();
    if (!WreathePoints.isFinished(secs, W.seconds)) return;
    saved = true; store.clearPosition(W.id);
    var pts = WreathePoints.pointsFor(secs);
    store.addCompletion({ workout: W.id, startedAt: startedAt || Date.now(), finishedAt: Date.now(), secondsWatched: secs, points: pts, rules: WreathePoints.RULES });
    var sm = WreathePoints.summary(store.completions());
    $('body').innerHTML = '<div class="done"><b>+' + pts + ' points</b>Well done. ' + sm.points + ' points in all, ' + sm.workouts + ' practices done.<p><a class="btn" href="./">Back to all practices</a></p></div>';
    shown = -1;
  }

  function onState(e) {
    var s = e.data; // 1 playing, 2 paused, 0 ended
    if (s === 1 && startedAt === null) startedAt = Date.now();
    if (s !== 1) T.reset();
    if (s === 2) savePos();
    if (s === 0) { T.tick(W.seconds, false, 1); paint(); finish(); store.clearPosition(W.id); }
  }

  /* carry on where the viewer was: the place is kept while playing; near the end (or when it ends) it is forgotten */
  var RESUME_MIN = 5, RESUME_END = 25, posAt = 0;
  function mmssT(sec) { sec = Math.floor(sec); return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }
  function savePos() {
    if (!player || !player.getCurrentTime || saved) return;
    var ct = player.getCurrentTime();
    if (ct > W.seconds - RESUME_END || player.getPlayerState() === 0) store.clearPosition(W.id);
    else if (ct >= RESUME_MIN) store.setPosition(W.id, ct);
  }
  function offerResume() { // once, when the player is ready
    var p = store.getPosition(W.id);
    if (p < RESUME_MIN || p > W.seconds - RESUME_END) { store.clearPosition(W.id); return; }
    player.seekTo(p, true);
    T.reset(); T.tick(p, false, 1); T.reset();
    if (typeof BR !== 'undefined') { BR.at = null; BR.lastCt = null; }
    paint();
    var box = $('resume'); box.querySelector('span').textContent = 'Carrying on from ' + mmssT(p);
    box.hidden = false;
    var hide = setTimeout(function () { box.hidden = true; }, 10000);
    $('resumeNo').onclick = function () { clearTimeout(hide); box.hidden = true; store.clearPosition(W.id); jump(0); };
  }

  function poll() {
    if (!player || !player.getCurrentTime) return;
    var playing = player.getPlayerState() === 1;
    if (playing && Date.now() - posAt > 3000) { posAt = Date.now(); savePos(); }
    T.tick(player.getCurrentTime(), playing, player.getPlaybackRate ? player.getPlaybackRate() : 1);
    if (!saved) paint();
  }

  /* Bigger video: the page gets wider and the card stays next to / under the video (remembered on this device) */
  function setWide(on) {
    document.body.classList.toggle('wide', on);
    $('btnWide').setAttribute('aria-pressed', String(on));
    store.setSettings({ wide: on });
  }
  $('btnWide').onclick = function () { setWide(!document.body.classList.contains('wide')); };
  setWide(!!store.getSettings().wide);

  /* Full screen: the whole card goes full screen (not just the video), with the cue over the bottom of the video.
     Where the browser cannot do that (iPhone), the card still fills the window. */
  var card = $('card');
  function setFull(on) {
    document.body.classList.toggle('full', on);
    card.classList.toggle('isfull', on);
    $('btnFull').setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
    if (on && card.requestFullscreen && !document.fullscreenElement) card.requestFullscreen().catch(function () {});
    if (!on && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
  }
  $('btnFull').onclick = function () { setFull(!card.classList.contains('isfull')); };
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && card.classList.contains('isfull')) setFull(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && card.classList.contains('isfull')) setFull(false);
    else if (/^[qQ]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) location.href = './'; // Q: back to the main menu (secret shortcut)
    else if (/^[pP]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) togglePlay(); // P: play / pause (secret shortcut)
    else if (/^[fF]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) $('btnFull').click(); // F: full screen on / off (secret shortcut)
    else if (e.key === 'ArrowRight') $('next').click();
    else if (e.key === 'ArrowLeft') $('prev').click();
  });

  /* ---- short breaks (off by default): the video pauses between movements, with a 10 second countdown before and after ---- */
  var BR = { base: null, inStart: 0, from: 0, on: false, every: 180, len: 30, at: null, phase: 'play', end: 0, began: 0, lastCt: null, last: 0 };
  (function () {
    var st = store.getSettings().breaks || {};
    BR.on = !!st.on; BR.every = [120, 180, 300, 480].indexOf(st.every) >= 0 ? st.every : 180; BR.len = [15, 30, 45, 60].indexOf(st.len) >= 0 ? st.len : 30;
  })();
  function brkSave() { store.setSettings({ breaks: { on: BR.on, every: BR.every, len: BR.len } }); }
  function brkShow() {
    $('brkOn').checked = BR.on; $('brkEvery').value = String(BR.every); $('brkLen').value = String(BR.len);
    $('btnBreaks').classList.toggle('on', BR.on); $('btnBreaks').setAttribute('aria-pressed', String(BR.on));
    $('btnBreaks').title = BR.on ? 'Short breaks are on' : 'Short breaks';
    if (!BR.on) { brkLeft(''); $('brkBar').hidden = true; }
  }
  function brkBar(frac, onBreak) { // a bar that fills up to the break (and, during the break, to the end of it), like the main bar
    var p = Math.round(Math.max(0, Math.min(1, frac)) * 1000) / 10;
    $('brkBar').hidden = false; $('brkBar').classList.toggle('rest', !!onBreak);
    $('brkBarFill').style.width = p + '%'; $('brkBar').setAttribute('aria-valuenow', String(Math.round(p)));
  }
  function brkLeft(txt, say) { // the countdown to the next break, on the clock button
    var el = $('brkLeft'); if (el.textContent !== txt) el.textContent = txt;
    var lbl = txt ? (say || 'Next break in ' + txt) : (BR.on ? 'Short breaks are on' : 'Short breaks');
    $('btnBreaks').setAttribute('aria-label', lbl); $('btnBreaks').title = lbl;
  }
  function mmss(sec) { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }
  /* the sound fades out just before a break and back in just after it (f: 0..1 of the viewer's own volume) */
  var FADE_OUT = 2, FADE_IN = 1.5;
  function fadeTo(f) {
    if (!player || !player.setVolume || !player.getVolume) return;
    if (BR.base === null) { if (f >= 1) return; BR.base = player.getVolume(); }
    player.setVolume(Math.round(BR.base * Math.max(0, Math.min(1, f))));
    if (f >= 1) BR.base = null;
  }
  function brkSay(t) { $('brkSay').textContent = t; }
  function brkHide() { $('brkPill').hidden = true; $('brkFull').hidden = true; if (BR.phase === 'play') $('brkBar').hidden = true; }
  function brkReset() { BR.at = null; BR.lastCt = null; if (BR.phase !== 'play') { BR.phase = 'play'; brkHide(); } }
  $('btnBreaks').onclick = function () {
    var open = $('brkPanel').hidden; $('brkPanel').hidden = !open; $('btnBreaks').setAttribute('aria-expanded', String(open));
  };
  $('brkOn').onchange = function () { BR.on = this.checked; brkSave(); brkShow(); if (!BR.on) { BR.inStart = 0; fadeTo(1); } if (!BR.on) { if (BR.phase === 'break') endBreak(true); brkReset(); brkHide(); } };
  $('brkEvery').onchange = function () { BR.every = +this.value; BR.at = null; brkSave(); };
  $('brkLen').onchange = function () { BR.len = +this.value; brkSave(); };
  $('brkSkip').onclick = function () { if (BR.phase === 'break') endBreak(true); else if (BR.phase === 'tap') { player.playVideo(); } };
  function startBreak() {
    brkLeft('Break', 'On a break');
    fadeTo(0);
    BR.phase = 'break'; BR.began = Date.now(); BR.end = BR.began + BR.len * 1000;
    $('brkPill').hidden = true; $('brkFull').hidden = false; $('brkSkip').textContent = 'Skip break';
    player.pauseVideo(); brkSay('Break. ' + BR.len + ' seconds.');
  }
  function endBreak(resume) {
    BR.phase = 'play'; BR.at = null; BR.lastCt = null; brkHide();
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
  function brkTick() {
    if (!BR.on || !player || !player.getPlayerState || saved) return;
    var state = player.getPlayerState(), now = Date.now();
    if (BR.inStart) {
      if (BR.inStart < 0) { if (state === 1) BR.inStart = now; }
      else { var f = (now - BR.inStart) / (FADE_IN * 1000); if (f >= 1) { BR.inStart = 0; fadeTo(1); } else fadeTo(f); }
    }
    if (BR.phase === 'tap') { if (state === 1) { BR.phase = 'play'; brkHide(); } return; }
    if (BR.phase === 'break') {
      var left = Math.ceil((BR.end - now) / 1000);
      if (state === 1 && now - BR.began < 1500) { player.pauseVideo(); return; } // the pause has not landed yet
      if (state === 1 || state === 0) { endBreak(false); return; } // the viewer pressed play (or it ended)
      if (left <= 0) { endBreak(true); return; }
      var ending = left <= WreatheBreaks.LEAD;
      $('brkT').textContent = ending ? 'Get ready. Resume in' : 'Break';
      $('brkN').textContent = String(left);
      brkBar(1 - (BR.end - now) / (BR.len * 1000), true);
      if (ending && left === WreatheBreaks.LEAD) brkSay('Resuming in ' + left + ' seconds.');
      return;
    }
    if (state === 0) { brkHide(); brkLeft(''); $('brkBar').hidden = true; BR.inStart = 0; fadeTo(1); return; }
    var ct = player.getCurrentTime(), rate = player.getPlaybackRate ? player.getPlaybackRate() : 1;
    if (BR.lastCt !== null && (ct < BR.lastCt - 0.5 || ct > BR.lastCt + 3 * rate + 1)) BR.at = null; // the viewer moved the video
    BR.lastCt = ct;
    if (BR.at !== null && ct > BR.at + 1) BR.at = null;
    if (BR.at === null) { BR.at = WreatheBreaks.next(ct, BR.every, W.cards, W.seconds); BR.from = ct; }
    if (BR.at === null) { brkHide(); brkLeft(''); $('brkBar').hidden = true; return; }
    if (state === 1 && BR.at - ct <= 0.3) { startBreak(); return; }
    var rem = (BR.at - ct) / rate;
    if (!BR.inStart) { if (state === 1 && rem < FADE_OUT) fadeTo(rem / FADE_OUT); else if (BR.base !== null) fadeTo(1); }
    brkLeft(mmss(rem));
    brkBar(1 - (BR.at - ct) / Math.max(1, BR.at - BR.from), false);
    var n = WreatheBreaks.lead(ct, BR.at, rate);
    if (n) { $('brkPill').hidden = false; $('brkPill').textContent = 'Break in ' + n; if (n === WreatheBreaks.LEAD) brkSay('Break in ' + n + ' seconds.'); }
    else $('brkPill').hidden = true;
  }
  brkShow();
  setInterval(brkTick, 100);

  /* ---- the player: our own file when there is one (it can be saved for offline), else the YouTube video ---- */
  function begin() { paint(); setInterval(poll, 500); setTimeout(offerResume, 300); }

  function startYouTube() {
    if (!W.youtube) { // a video that only exists as our own copy
      $('yt').innerHTML = '<p class="offnote">This video could not be loaded. Check your connection and try again. Once it has been saved (the download button), it works with no internet.</p>';
      return;
    }
    if (!navigator.onLine) {
      $('yt').innerHTML = '<p class="offnote">No connection. This video plays from YouTube, so it needs the internet. A practice you have saved (the download button) works offline.</p>';
    }
    window.onYouTubeIframeAPIReady = function () {
      player = new YT.Player('yt', {
        videoId: W.youtube,
        playerVars: { rel: 0, playsinline: 1, modestbranding: 1, fs: 0 }, // fs: 0 = no YouTube full screen button (ours keeps the card on screen)
        events: { onStateChange: onState, onReady: begin }
      });
      window.wreathePlayer = player; // (for tests)
    };
    var s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(s);
  }

  /* a <video> that answers the same few questions as the YouTube player */
  function startFile(src) {
    var v = document.createElement('video');
    v.controls = true; v.preload = 'metadata'; v.src = src.url;
    v.setAttribute('playsinline', ''); v.setAttribute('controlslist', 'nofullscreen noremoteplayback');
    if (src.srt) {
      var t = document.createElement('track');
      t.kind = 'captions'; t.srclang = 'en'; t.label = 'English';
      t.src = URL.createObjectURL(new Blob([WreatheCaptions.srtToVtt(src.srt)], { type: 'text/vtt' }));
      v.appendChild(t); // off until the viewer turns captions on in the player
    }
    $('yt').replaceWith(v);
    player = {
      getCurrentTime: function () { return v.currentTime; },
      getPlayerState: function () { return v.ended ? 0 : v.paused ? 2 : 1; },
      getPlaybackRate: function () { return v.playbackRate; },
      seekTo: function (t) { v.currentTime = t; },
      playVideo: function () { return v.play(); },
      pauseVideo: function () { v.pause(); },
      getVolume: function () { return v.volume * 100; },
      setVolume: function (x) { v.volume = Math.max(0, Math.min(1, x / 100)); } // (phones ignore this: their volume buttons rule)
    };
    v.addEventListener('play', function () { onState({ data: 1 }); });
    v.addEventListener('pause', function () { onState({ data: 2 }); });
    v.addEventListener('ended', function () { onState({ data: 0 }); });
    window.wreathePlayer = player; // (for tests)
    begin();
  }

  /* the download button: keeps this video on the device so the practice works with no internet */
  function setupSave(saved) {
    var btn = $('btnSave'), msg = $('saveMsg'), busy = false, stop = false, msgT = 0;
    var MB = function (n) { return Math.round(n / 1048576) + ' MB'; };
    btn.hidden = false;
    function show(icon, txt, tip) {
      btn.innerHTML = icon + (txt ? '<span>' + txt + '</span>' : '');
      btn.title = tip; btn.setAttribute('aria-label', tip);
      btn.classList.toggle('saved', icon === ICON_CHECK);
    }
    function say(t) {
      msg.textContent = t || ''; msg.hidden = !t; clearTimeout(msgT);
      if (t) msgT = setTimeout(function () { msg.hidden = true; }, 8000);
    }
    function paint(note) {
      if (busy) return;
      WreatheOffline.status(W.id).then(function (m) {
        if (m && m.done) { show(ICON_CHECK, '', 'Saved on this device: it plays with no internet. Tap to remove it.'); }
        else if (m && m.have) { var pc = Math.round(100 * m.have / m.n); show(ICON_DOWN, pc + '%', 'Resume saving this video for offline (' + pc + '% done)'); }
        else show(ICON_DOWN, '', 'Save this video for offline use. Best on Wi-Fi.');
        say(note);
      });
    }
    btn.onclick = function () {
      if (busy) { stop = true; show(ICON_DOWN, '…', 'Pausing...'); return; }
      WreatheOffline.status(W.id).then(function (m) {
        if (m && m.done) {
          if (confirm('Remove the saved copy of this video from this device? (It will stream again.)')) WreatheOffline.drop(W.id).then(function () { paint('Removed.'); });
          return;
        }
        var cell = navigator.connection && (navigator.connection.type === 'cellular' || navigator.connection.saveData);
        if (cell && !confirm('Saving this video uses your mobile data if you are not on Wi-Fi. Save it anyway?')) return;
        busy = true; stop = false;
        WreatheOffline.save(W.id, function (have, n) {
          var pc = Math.round(100 * have / n);
          show(ICON_DOWN, pc + '%', 'Saving: ' + pc + '%. Tap to pause.');
        }, function () { return stop; }).then(function (r) {
          busy = false; paint(r === 'done' ? 'Saved. This practice now works with no internet.' : 'Paused. Tap to carry on.');
        }).catch(function (e) {
          busy = false; paint('Could not save: ' + (e && e.message ? e.message : 'try again') + '.');
        });
      });
    };
    paint();
  }

  paint();
  WreatheOffline.register();
  if (W.hosted && WreatheOffline.supported()) {
    WreatheOffline.resolve(W.id).then(function (src) {
      if (src) { startFile(src); setupSave(src.saved); } else startYouTube();
    });
  } else startYouTube();
  window.addEventListener('pagehide', function () { savePos(); finish(); });
})();
