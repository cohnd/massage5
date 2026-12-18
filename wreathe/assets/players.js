/* The two kinds of video player. Both answer the same few questions (the "player" contract the rest of the page uses):
     getCurrentTime()  seconds          getPlayerState()  1 playing, 2 paused, 0 ended
     getPlaybackRate() speed            seekTo(seconds)   playVideo()  pauseVideo()
     getVolume() / setVolume(x)  0 to 100 (optional; phones ignore volume changes)
   file(...) is a <video> on our own copy (it can be saved for offline); youtube(...) is the YouTube IFrame player, which already has this shape. */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WreathePlayers = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  /* the contract, over any <video>-like element */
  function adapter(v) {
    return {
      getCurrentTime: function () { return v.currentTime; },
      getPlayerState: function () { return v.ended ? 0 : v.paused ? 2 : 1; },
      getPlaybackRate: function () { return v.playbackRate; },
      setPlaybackRate: function (r) { v.playbackRate = r; },
      seekTo: function (t) { v.currentTime = t; },
      playVideo: function () { return v.play(); },
      pauseVideo: function () { v.pause(); },
      getVolume: function () { return v.volume * 100; },
      setVolume: function (x) { v.volume = Math.max(0, Math.min(1, x / 100)); }
    };
  }

  /* src = { url, srt }. Returns { el, player }; onState({data}) gets 1 / 2 / 0 as the video plays, pauses and ends. */
  function file(src, onState, doc) {
    doc = doc || document;
    var v = doc.createElement('video');
    v.controls = true; v.preload = 'metadata'; v.src = src.url;
    v.setAttribute('playsinline', ''); v.setAttribute('controlslist', 'nofullscreen noremoteplayback nodownload');
    if (src.srt) {
      var t = doc.createElement('track');
      t.kind = 'captions'; t.srclang = 'en'; t.label = 'English';
      t.src = URL.createObjectURL(new Blob([WreatheCaptions.srtToVtt(src.srt)], { type: 'text/vtt' }));
      v.appendChild(t); // off until the viewer turns captions on in the player
    }
    v.addEventListener('play', function () { onState({ data: 1 }); });
    v.addEventListener('pause', function () { onState({ data: 2 }); });
    v.addEventListener('ended', function () { onState({ data: 0 }); });
    var player = adapter(v);
    /* captions on / off (the same switch as the CC item in the browser's own player menu) */
    player.hasCaptions = function () { return !!src.srt && !!v.textTracks && v.textTracks.length > 0; };
    player.captionsOn = function () { return player.hasCaptions() && v.textTracks[0].mode === 'showing'; };
    player.setCaptions = function (on) { if (player.hasCaptions()) v.textTracks[0].mode = on ? 'showing' : 'hidden'; };
    player.onCaptionsChange = function (fn) { if (v.textTracks && v.textTracks.addEventListener) v.textTracks.addEventListener('change', fn); };
    return { el: v, player: player };
  }

  /* loads YouTube's player into the element with id elId; ready(player) is called once it exists */
  function youtube(elId, videoId, handlers, ready) {
    root.onYouTubeIframeAPIReady = function () {
      ready(new root.YT.Player(elId, {
        videoId: videoId,
        playerVars: { rel: 0, playsinline: 1, modestbranding: 1, fs: 0 }, // fs: 0 = no YouTube full screen button (ours keeps the card on screen)
        events: handlers
      }));
    };
    var s = root.document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    root.document.head.appendChild(s);
  }

  return { adapter: adapter, file: file, youtube: youtube };
});
