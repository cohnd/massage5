/* The point rules. Points come from the length of the workout watched: 1 point per full minute actually played.
   Other factors (a streak bonus, a quiz question, finishing the whole video) can be added later as a new
   rules version. Each saved event records the version it was scored with, so old events keep their points. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WreathePoints = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var RULES = 1;
  /* a workout counts as finished once this share of its length was really played (not skipped over) */
  var FINISH_SHARE = 0.9;

  function pointsFor(secondsWatched) {
    return Math.floor(Math.max(0, secondsWatched) / 60);
  }
  function isFinished(secondsWatched, videoSeconds) {
    return videoSeconds > 0 && secondsWatched >= videoSeconds * FINISH_SHARE;
  }

  /* totals from the saved events (never stored) */
  function summary(events, now) {
    now = now || Date.now();
    var DAY = 86400000,
      total = 0,
      week = 0,
      days = {};
    events.forEach(function (e) {
      total += e.points || 0;
      if (now - e.finishedAt < 7 * DAY) week += e.points || 0;
      days[new Date(e.finishedAt).toDateString()] = true;
    });
    var streak = 0;
    for (var d = new Date(now); days[d.toDateString()]; d = new Date(d.getTime() - DAY)) streak++;
    return { points: total, weekPoints: week, workouts: events.length, streakDays: streak };
  }

  return { RULES: RULES, FINISH_SHARE: FINISH_SHARE, pointsFor: pointsFor, isFinished: isFinished, summary: summary };
});
