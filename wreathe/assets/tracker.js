/* Follows a workout video without knowing what kind of player it is.
   Feed it the player's time now and then (tick) and whether it is playing; it works out
     - which card the video is in,
     - how many seconds were really played (a jump forward or back is not counted as played),
     - the percent of the video reached. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WreatheTracker = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* the index of the last card whose start time has passed (0 before the first card starts) */
  function cardAt(cards, t) {
    var k = 0;
    for (var i = 0; i < cards.length; i++) if (cards[i].t <= t + 0.05) k = i;
    return k;
  }

  /* a tick that is later than the last one by no more than MAXGAP seconds (times the playback speed) counts as played time;
     a bigger step, or a step back, is a seek and counts as nothing */
  var MAXGAP = 1.5;

  function Tracker(videoSeconds, cards) {
    var last = null,
      played = 0,
      furthest = 0,
      t = 0;
    return {
      /* time = the player's current time (s), playing = true while it is playing, rate = playback speed */
      tick: function (time, playing, rate) {
        rate = rate || 1;
        t = time;
        if (time > furthest) furthest = time;
        if (playing && last !== null) {
          var step = time - last;
          if (step > 0 && step <= MAXGAP * rate) played += step; // seconds of the video that were really played (at 2x speed a minute of video still counts as a minute)
        }
        last = time;
      },
      /* after a pause, a seek or a new video: forget where the last tick was */
      reset: function () {
        last = null;
      },
      card: function () {
        return cardAt(cards, t);
      },
      percent: function () {
        return videoSeconds > 0 ? Math.max(0, Math.min(100, Math.round((t / videoSeconds) * 100))) : 0;
      },
      secondsPlayed: function () {
        return Math.round(played);
      },
      furthest: function () {
        return furthest;
      }
    };
  }

  return { Tracker: Tracker, cardAt: cardAt, MAXGAP: MAXGAP };
});
