/* Optional short breaks inside a long video (off by default; the switch is on the workout page).
   This file only decides WHEN: the break comes about every <every> seconds of the video, moved to the nearest card change
   (so it falls between two movements, not in the middle of one). workout.js does the pausing and the countdown.
   Works in the browser (WreatheBreaks) and in Node (tests). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.WreatheBreaks = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var LEAD = 10;        // the "Break in 10..1" countdown
  var END_MARGIN = 20;  // no break this close to the end of the video
  var NEAR = 0.4;       // a card change counts as "near" when it is within this share of the interval

  /* the video time (seconds) of the next break after <now>, or null when there is none.
     cards: [{t}], total: the length of the video */
  function next(now, every, cards, total) {
    var due = now + every, earliest = now + LEAD + 5, best = null, bestD = Infinity;
    (cards || []).forEach(function (c) {
      var d = Math.abs(c.t - due);
      if (c.t >= earliest && c.t < total - END_MARGIN && d <= every * NEAR && d < bestD) { best = c.t; bestD = d; }
    });
    if (best === null) best = due; // no card change nearby: break at the plain interval
    return best < total - END_MARGIN ? best : null;
  }

  /* whole seconds left before the break (10..1) while the countdown shows, else 0. rate = playback speed */
  function lead(now, at, rate) {
    var left = (at - now) / (rate || 1);
    return left > 0 && left <= LEAD ? Math.ceil(left) : 0;
  }

  return { LEAD: LEAD, END_MARGIN: END_MARGIN, next: next, lead: lead };
});
