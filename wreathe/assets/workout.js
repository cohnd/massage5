/* The practice page: ?w=<practice id>. The video sits inside the card (our own file when there is one, else YouTube); the card follows the video.
   Progress is the percent of the video reached. Points come from the seconds really played (points.js)
   and are saved as one event through the store (store.js) when the video ends.
   The parts live in their own files: players.js (the two kinds of player), resume.js, breakmode.js (short breaks), savebutton.js (offline), icons.js. */
(function () {
  'use strict';
  var id = new URLSearchParams(location.search).get('w') || (WORKOUTS[0] && WORKOUTS[0].id);
  var W = WORKOUTS.filter(function (w) { return w.id === id; })[0];
  var app = document.getElementById('app');
  if (!W) { app.innerHTML = '<p>No such practice. <a href="./">Back to all practices</a></p>'; return; }

  var store = WreatheStore.Store, T = WreatheTracker.Tracker(W.seconds, W.cards);
  var startedAt = null, saved = false, player = null, shown = -1, offlineCopy = false;
  var $ = function (i) { return document.getElementById(i); };
  var ctx = { W: W, store: store, $: $, T: T, player: function () { return player; }, done: function () { return saved; },
    paint: function () { paint(); }, jump: function (i) { jump(i); }, moved: function () { if (breaks) breaks.moved(); } };
  var breaks = null, resume = null, live = null, ring = null, tools = null;

  var head = document.getElementById('head');
  head.setAttribute('data-kind', W.kind);
  head.innerHTML =
    '<a class="back" id="allLink" href="./">&larr; All practices</a>' +
    '<div class="pagehead"><span class="num">' + W.n + '</span><h1></h1></div>';
  head.querySelector('h1').textContent = W.title;
  (function () { // opened from a page outside Wreathe: Back (to that page) is the main button, All practices a smaller one beside it
    var b = WreatheBack.backLink(document, window);
    if (!b) return;
    var all = head.querySelector('#allLink'); all.classList.add('alt'); all.textContent = 'All practices';
    var row = document.createElement('div'); row.className = 'backrow';
    all.parentNode.insertBefore(row, all); row.appendChild(b); row.appendChild(all);
  })();
  document.title = W.title + ' · Wreathe';


  app.innerHTML =
    '<div class="card" id="card">' +
    '<div class="pct"><span id="pct">0%</span><span class="bar"><i id="barfill"></i></span>' +
    '<button type="button" class="vbtn" id="btnSave" hidden></button>' +
    (W.kind === 'Breathing' ? '<button type="button" class="vbtn" id="btnRing" aria-pressed="false" aria-label="Breath ring" title="Breath ring: a ring that grows as you breathe in and shrinks as you breathe out">' + WreatheIcons.ring + '</button>' : '') +
    '<button type="button" class="vbtn" id="btnBreaks" aria-pressed="false" aria-expanded="false" aria-controls="brkPanel" aria-label="Short breaks" title="Short breaks">' + WreatheIcons.clock + '</button>' +
    '<button type="button" class="vbtn" id="btnWide" aria-pressed="false" aria-label="Bigger video" title="Bigger video (the card stays on screen)">' + WreatheIcons.wide + '</button>' +
    '<button type="button" class="vbtn" id="btnVideo" aria-pressed="false" aria-label="Video only" title="Video only (V): the video fills the whole screen">' + WreatheIcons.only + '</button>' +
    '<button type="button" class="vbtn" id="btnFull" aria-label="Full screen" title="Full screen (the card stays on top of the video)">' + WreatheIcons.full + '</button>' +
    '<div class="brkbar" id="brkBar" hidden role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Time until the break"><span class="trk"><i id="brkBarFill"></i></span><b id="brkLeft"></b></div><div class="live" id="live"></div></div>' +
    '<div class="savemsg" id="saveMsg" role="status" hidden></div>' +
    '<div class="brkpanel" id="brkPanel" hidden>' +
    '<label class="brkon"><input type="checkbox" id="brkOn"> Include short breaks</label>' +
    '<label>Every <select id="brkEvery"><option value="120">2 min</option><option value="180">3 min</option><option value="300">5 min</option><option value="480">8 min</option></select></label>' +
    '<label>Break <select id="brkLen"><option value="15">15 sec</option><option value="30">30 sec</option><option value="45">45 sec</option><option value="60">1 min</option></select></label>' +
    '<span class="brkhint">The video pauses between movements, with a 10 second countdown before and after.</span></div>' +
    '<div class="video"><div id="yt"></div>' + (W.kind === 'Breathing' ? '<div class="ring" id="ring" hidden></div>' : '') +
    '<button type="button" class="vbtn" id="btnText" aria-label="Show the text again" title="Show the text again (V)">' + WreatheIcons.text + '</button>' +
    '<div class="resume" id="resume" hidden><span></span><button type="button" id="resumeNo">Start over</button></div>' +
    '<div class="brkpill" id="brkPill" hidden></div>' +
    '<div class="brkfull" id="brkFull" hidden><div class="brkt" id="brkT"></div><div class="brkn" id="brkN"></div><button type="button" class="btn" id="brkSkip">Skip break</button></div>' +
    '<span class="sr" id="brkSay" role="status"></span></div>' +
    '<div class="tools" id="tools"></div>' +
    '<div class="body" id="body"></div>' +
    '<p class="by">Video by ' + W.by.replace(/[<>&]/g, '') + '</p>' +
    '<div class="nav"><button type="button" id="prev">Previous</button><button type="button" id="next">Next</button></div>' +
    '<div class="dots" id="dots"></div></div>';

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
    ctx.moved();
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
    var ev = { workout: W.id, startedAt: startedAt || Date.now(), finishedAt: Date.now(), secondsWatched: secs, points: pts, rules: WreathePoints.RULES };
    if (offlineCopy) ev.offline = true; // played from the copy saved on this device
    if ((store.getSettings().breaks || {}).on) ev.breaks = true; // short breaks were on
    store.addCompletion(ev);
    live.finished(pts, ev);
    shown = -1;
  }

  /* the video reached the end but less than 90% was played through: say so, instead of leaving the viewer wondering */
  function notCounted() {
    var secs = T.secondsPlayed(), share = Math.min(99, Math.round(secs / W.seconds * 100));
    $('body').innerHTML = '<div class="done notcounted"><b>Not counted yet</b>You reached the end, but only ' + share + '% of the practice was played through, and a practice counts at ' +
      Math.round(WreathePoints.FINISH_SHARE * 100) + '%. Skipping ahead or back is not counted.<p><button type="button" class="btn" id="again">Play it again</button> <a class="btn ghost" href="./">Back to all practices</a></p></div>';
    $('again').onclick = function () { T.setPlayed(0); shown = -1; jump(0); player.playVideo(); };
    shown = T.card(); // (the card text is not painted over the notice until the viewer moves on)
  }

  function onState(e) {
    var s = e.data; // 1 playing, 2 paused, 0 ended
    if (s === 1 && startedAt === null) startedAt = Date.now();
    if (s !== 1) T.reset();
    if (s === 2) resume.save();
    if (s === 0) { T.tick(W.seconds, false, 1); paint(); finish(); if (!saved) notCounted(); store.clearPosition(W.id); }
  }

  function poll() {
    if (!player || !player.getCurrentTime) return;
    var playing = player.getPlayerState() === 1;
    resume.tick(playing);
    T.tick(player.getCurrentTime(), playing, player.getPlaybackRate ? player.getPlaybackRate() : 1, Date.now());
    if (!saved) paint();
    live.tick(T.percent());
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
    if (!on) setVideoOnly(false);
    document.body.classList.toggle('full', on);
    card.classList.toggle('isfull', on);
    $('btnFull').setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
    if (on && card.requestFullscreen && !document.fullscreenElement) card.requestFullscreen().catch(function () {});
    if (!on && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
  }
  /* Video only (inside full screen): the text, the bars and the buttons go, and the video fills the whole screen. The small button on the video, or V, brings them back. */
  function setVideoOnly(on) {
    if (on && !card.classList.contains('isfull')) return; // only inside full screen
    card.classList.toggle('vonly', on);
    $('btnVideo').setAttribute('aria-pressed', String(on));
  }
  $('btnVideo').onclick = function () { setVideoOnly(true); };
  $('btnText').onclick = function () { setVideoOnly(false); };
  $('btnFull').onclick = function () { setFull(!card.classList.contains('isfull')); };
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && card.classList.contains('isfull')) setFull(false); });
  /* Clicking the YouTube player gives it the keyboard, so our shortcuts (F, P, V, the arrows) would stop working. Take the keyboard back
     right after the click. The video still plays; YouTube's own keys are not needed because P plays and pauses. */
  window.addEventListener('blur', function () {
    setTimeout(function () {
      var a = document.activeElement;
      if (a && a.tagName === 'IFRAME') { a.blur(); window.focus(); }
    }, 60);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && card.classList.contains('vonly')) setVideoOnly(false); // Escape: first the text comes back, then full screen ends
    else if (e.key === 'Escape' && card.classList.contains('isfull')) setFull(false);
    else if (/^[vV]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && card.classList.contains('isfull')) setVideoOnly(!card.classList.contains('vonly')); // V: video only on / off, in full screen (secret shortcut)
    else if (/^[qQ]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) location.href = './'; // Q: back to the main menu (secret shortcut)
    else if (/^[pP]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) togglePlay(); // P: play / pause (secret shortcut)
    else if (/^[fF]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) $('btnFull').click(); // F: full screen on / off (secret shortcut)
    else if (e.key === 'ArrowRight') $('next').click();
    else if (e.key === 'ArrowLeft') $('prev').click();
  });

  breaks = WreatheBreakMode.create(ctx);
  resume = WreatheResume.create(ctx);
  live = WreatheLive.create(ctx);
  tools = WreatheTools.create(ctx);
  WreatheShortcuts.attach($('tools'), 'practice');
  if (W.kind === 'Breathing') ring = WreatheRing.create(ctx);

  /* ---- the player: our own file when there is one (it can be saved for offline), else the YouTube video ---- */
  function begin() { tools.ready(); paint(); setInterval(poll, 500); setTimeout(resume.offer, 300); }

  function startYouTube() {
    if (!W.youtube) { // a video that only exists as our own copy
      $('yt').innerHTML = '<p class="offnote">This video could not be loaded. Check your connection and try again. Once it has been saved (the download button), it works with no internet.</p>';
      return;
    }
    if (!navigator.onLine) {
      $('yt').innerHTML = '<p class="offnote">No connection. This video plays from YouTube, so it needs the internet. A practice you have saved (the download button) works offline.</p>';
    }
    WreathePlayers.youtube('yt', W.youtube, { onStateChange: onState, onReady: begin }, function (p) {
      player = p;
      window.wreathePlayer = player; // (for tests)
    });
  }

  function startFile(src) {
    var f = WreathePlayers.file(src, onState);
    $('yt').replaceWith(f.el);
    player = f.player; offlineCopy = !!src.saved;
    window.wreathePlayer = player; // (for tests)
    begin();
  }

  paint();
  WreatheOffline.register();
  if (W.hosted && WreatheOffline.supported()) {
    WreatheOffline.resolve(W.id).then(function (src) {
      if (src) { startFile(src); WreatheSaveButton.setup(W, $); } else startYouTube();
    });
  } else startYouTube();
  window.addEventListener('pagehide', function () { resume.save(); finish(); });
})();
