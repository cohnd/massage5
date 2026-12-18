/* The game side of Wreathe: levels, badges, the week, today's suggestion, the wreath and the passport.
   Nothing here touches the page or the storage. Everything is worked out from the saved events (store.js) and the list of
   practices, the same way points.js works out totals, so the rules can change later without losing anybody's history.
   There are no punishments: nothing resets when a day is missed, and nothing is shared with anyone. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WreatheGame = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---- levels: calm names, by total points ---- */
  var LEVELS = [
    { name: 'Seed', at: 0 }, { name: 'Sprout', at: 10 }, { name: 'Bud', at: 30 }, { name: 'Bloom', at: 75 },
    { name: 'Grove', at: 150 }, { name: 'Forest', at: 300 }, { name: 'Evergreen', at: 600 }
  ];
  function level(points) {
    points = Math.max(0, points || 0);
    var i = 0;
    for (var k = 0; k < LEVELS.length; k++) if (points >= LEVELS[k].at) i = k;
    var cur = LEVELS[i], next = LEVELS[i + 1] || null;
    return { index: i, name: cur.name, at: cur.at, next: next, toNext: next ? next.at - points : 0, share: next ? (points - cur.at) / (next.at - cur.at) : 1 };
  }

  /* the six kinds that make the passport (the Mobility practices are an extra, not a stamp) */
  var KINDS = ['Qigong', 'Taiji', 'Breathing', 'Self massage', 'Reflexology', 'Reiki'];

  /* ---- the week (Monday to Sunday, in the viewer's own time) ---- */
  function weekStart(now) {
    var d = new Date(now); d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d.getTime();
  }
  var DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  /* seven dots; a missed day is just an empty dot (nothing resets) */
  function weekDays(events, now) {
    var start = new Date(weekStart(now)), today = new Date(now).toDateString(), seen = {}, out = [];
    events.forEach(function (e) { seen[new Date(e.finishedAt).toDateString()] = (seen[new Date(e.finishedAt).toDateString()] || 0) + 1; });
    for (var i = 0; i < 7; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i);
      var key = d.toDateString();
      out.push({ letter: DAY_LETTERS[i], name: DAY_NAMES[i], done: !!seen[key], count: seen[key] || 0, today: key === today, future: d.getTime() > now && key !== today });
    }
    return out;
  }

  function byId(workouts) { var m = {}; (workouts || []).forEach(function (w) { m[w.id] = w; }); return m; }
  function kindOf(map, ev) { var w = map[ev.workout]; return w ? w.kind : null; }

  /* ---- badges (all worked out from the events; the unearned ones are shown greyed so you can see what is left) ---- */
  var BADGES = [
    { id: 'first', name: 'First Practice', text: 'Finish your first practice.', test: function (c) { return c.events.length >= 1; } },
    { id: 'five', name: 'Settling In', text: 'Finish 5 practices.', test: function (c) { return c.events.length >= 5; } },
    { id: 'ten', name: 'Ten Done', text: 'Finish 10 practices.', test: function (c) { return c.events.length >= 10; } },
    { id: 'points100', name: 'Hundred Points', text: 'Earn 100 points.', test: function (c) { return c.points >= 100; } },
    { id: 'allkinds', name: 'Tried All 6 Categories', text: 'Finish a practice in qigong, taiji, breathing, self massage, reflexology and reiki.',
      test: function (c) { return KINDS.every(function (k) { return c.kinds[k]; }); } },
    { id: 'morning', name: 'Morning Practitioner', text: 'Finish a practice before 10 in the morning.', test: function (c) { return c.events.some(function (e) { return new Date(e.finishedAt).getHours() < 10; }); } },
    { id: 'evening', name: 'Evening Wind-Down', text: 'Finish a practice after 7 in the evening.', test: function (c) { return c.events.some(function (e) { return new Date(e.finishedAt).getHours() >= 19; }); } },
    { id: 'fivedays', name: 'Five Days in a Week', text: 'Practise on 5 different days in one week.',
      test: function (c) {
        var weeks = {};
        c.events.forEach(function (e) { var w = weekStart(e.finishedAt); (weeks[w] = weeks[w] || {})[new Date(e.finishedAt).toDateString()] = 1; });
        return Object.keys(weeks).some(function (w) { return Object.keys(weeks[w]).length >= 5; });
      } },
    { id: 'friend', name: 'Old Friend', text: 'Finish the same practice 3 times.',
      test: function (c) { var n = {}; return c.events.some(function (e) { n[e.workout] = (n[e.workout] || 0) + 1; return n[e.workout] >= 3; }); } },
    { id: 'break', name: 'Took a Break', text: 'Finish a practice with the short breaks on.', test: function (c) { return c.events.some(function (e) { return e.breaks; }); } },
    { id: 'offline', name: 'Offline Practice', text: 'Finish a practice from the copy saved on your device.', test: function (c) { return c.events.some(function (e) { return e.offline; }); } }
  ];
  function context(events, workouts) {
    var map = byId(workouts), kinds = {}, points = 0;
    events.forEach(function (e) { var k = kindOf(map, e); if (k) kinds[k] = (kinds[k] || 0) + 1; points += e.points || 0; });
    return { events: events, kinds: kinds, points: points };
  }
  function badges(events, workouts) {
    var c = context(events, workouts);
    return BADGES.map(function (b) { return { id: b.id, name: b.name, text: b.text, earned: !!b.test(c) }; });
  }
  /* the badges that the newest events added */
  function newBadges(before, after, workouts) {
    var had = {};
    badges(before, workouts).forEach(function (b) { if (b.earned) had[b.id] = true; });
    return badges(after, workouts).filter(function (b) { return b.earned && !had[b.id]; });
  }

  /* ---- today's practice, by the time of day ---- */
  /* midnight to 5 is late night (12:30 am is not "morning"), then morning, afternoon, evening */
  function period(hour) { return hour < 5 ? 'night' : hour < 12 ? 'morning' : hour < 18 ? 'day' : 'evening'; }
  var CALM = ['Breathing', 'Reiki', 'Self massage'];
  /* never suggested as today's practice: reflexology, and anything in a submenu (the Zoom recording ones) or an extra video */
  var NEVER_SUGGEST = ['Reflexology'];
  var FAVOUR = { night: CALM, morning: ['Qigong', 'Taiji', 'Breathing'], day: [], evening: CALM };
  var GREETING = { night: 'Hello', morning: 'Good morning', day: 'Good afternoon', evening: 'Good evening' };
  var NUDGE = { night: 'A quiet way to settle in for the night', morning: 'A gentle way to wake up', day: 'A good moment to pause', evening: 'A calm way to wind down' };
  function suggest(events, workouts, now) {
    var hour = new Date(now).getHours(), p = period(hour), today = new Date(now).toDateString();
    var last = {}, count = {}, doneToday = {};
    events.forEach(function (e) {
      count[e.workout] = (count[e.workout] || 0) + 1;
      if (!(e.workout in last) || e.finishedAt > last[e.workout]) last[e.workout] = e.finishedAt;
      if (new Date(e.finishedAt).toDateString() === today) doneToday[e.workout] = true;
    });
    var pool = workouts.filter(function (w) { return !w.submenu && !w.alt && NEVER_SUGGEST.indexOf(w.kind) < 0; });
    if (!pool.length) return null;
    var open = pool.filter(function (w) { return !doneToday[w.id]; });
    if (open.length) pool = open;
    var day = Math.floor(new Date(now).setHours(0, 0, 0, 0) / 86400000);
    var best = null;
    pool.forEach(function (w, i) {
      var score = w.id in last ? Math.min(60, (now - last[w.id]) / 86400000) : 1000;     // one you have not done yet always comes first, then the longest ago
      if (FAVOUR[p].indexOf(w.kind) >= 0) score += 40;
      if (w.seconds > 900) score -= 15;                                                  // a short one is easier to start
      score += ((day * 7 + i * 13) % 10) / 10;                                           // steady for the day, different on another day
      if (!best || score > best.score) best = { w: w, score: score };
    });
    var never = !(best.w.id in last);
    return {
      workout: best.w, period: p, greeting: GREETING[p], never: never,
      reason: never && FAVOUR[p].indexOf(best.w.kind) < 0 ? 'Something new for you' : NUDGE[p]
    };
  }

  /* ---- the wreath (one leaf for every finished practice) and the passport (one stamp for every kind) ---- */
  function wreath(events, workouts) {
    var map = byId(workouts);
    return events.slice().sort(function (a, b) { return a.finishedAt - b.finishedAt; }).map(function (e) {
      return { kind: kindOf(map, e) || 'Other', workout: e.workout, at: e.finishedAt };
    });
  }
  /* the rings of the wreath: ring 0 is the small one inside, each next ring holds more leaves */
  function rings(count) {
    var out = [], left = count, k = 0;
    while (left > 0) { var cap = 16 + k * 8, n = Math.min(cap, left); out.push({ index: k, leaves: n, capacity: cap }); left -= n; k++; }
    return out;
  }
  function passport(events, workouts) {
    var map = byId(workouts);
    return KINDS.map(function (k) {
      var mine = events.filter(function (e) { return kindOf(map, e) === k; }).sort(function (a, b) { return a.finishedAt - b.finishedAt; });
      return { kind: k, count: mine.length, first: mine.length ? mine[0].finishedAt : null, minutes: Math.floor(mine.reduce(function (s, e) { return s + (e.secondsWatched || 0); }, 0) / 60) };
    });
  }

  /* ---- the growing plant on the practice page: 0 = a seed, 6 = in bloom (at 90 percent, when the practice counts) ---- */
  function plantStage(percent) {
    return percent < 1 ? 0 : percent < 20 ? 1 : percent < 40 ? 2 : percent < 60 ? 3 : percent < 80 ? 4 : percent < 90 ? 5 : 6;
  }

  /* ---- the breath ring: in for inMs, out for outMs, repeating. frac = how big the ring is (0 small, 1 full) ---- */
  function ringState(ms, inMs, outMs) {
    var total = inMs + outMs, cycle = Math.floor(ms / total), t = ms - cycle * total;
    if (t < inMs) return { phase: 'in', frac: ease(t / inMs), cycle: cycle };
    return { phase: 'out', frac: ease(1 - (t - inMs) / outMs), cycle: cycle };
  }
  function ease(x) { return 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, x))); }

  return {
    LEVELS: LEVELS, KINDS: KINDS, BADGES: BADGES, level: level, weekStart: weekStart, weekDays: weekDays,
    badges: badges, newBadges: newBadges,
    period: period, suggest: suggest, wreath: wreath, rings: rings, passport: passport, plantStage: plantStage, ringState: ringState
  };
});
