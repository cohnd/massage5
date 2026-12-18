/* Where Wreathe keeps progress. The rest of the app only calls these methods, so the storage can change
   without touching the pages:

     Store.addCompletion(event)   save one finished workout (see the event shape below)
     Store.completions()          every saved event, oldest first
     Store.getSettings() / Store.setSettings(obj)
     Store.getPosition(workout) / Store.setPosition(workout, seconds) / Store.clearPosition(workout)
                                  where the viewer was in a video (to carry on from there next time)
     Store.getPlayed(workout) / Store.setPlayed(workout, seconds)
                                  the seconds really played so far in that unfinished practice (cleared with the position)

   event = { id, workout, startedAt, finishedAt, secondsWatched, points, rules }
     id               a unique text id (made here, so the same event can be uploaded later without being added twice)
     workout          the workout id from data/workouts.js
     startedAt/finishedAt   ms since 1970
     secondsWatched   seconds of the video really played (not skipped)
     points           what the rules gave at that time
     rules            the version of the point rules used (see points.js)

   Only events are stored. Totals, streaks and status are worked out from them (points.js / status code), so
   the point rules can change later without losing history.

   Today: LocalStore (this browser, localStorage). Later: RemoteStore with the same methods, which sends the
   events to a small server that keeps one SQLite file per username (data/users/<name>.db, one table `completions`
   with the same columns). Moving a user from local to an account is then just uploading their events.
   Pick the store by changing `Store` at the bottom. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WreatheStore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function newId() {
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  /* backend = anything with getItem / setItem (window.localStorage, or a plain object for tests) */
  function LocalStore(backend, prefix) {
    prefix = prefix || 'wreathe:';
    function read(key, fallback) {
      try {
        var v = backend.getItem(prefix + key);
        return v ? JSON.parse(v) : fallback;
      } catch (e) {
        return fallback;
      }
    }
    function write(key, value) {
      try {
        backend.setItem(prefix + key, JSON.stringify(value));
        return true;
      } catch (e) {
        return false;
      }
    }
    return {
      kind: 'local',
      addCompletion: function (ev) {
        var list = read('completions', []);
        var e = Object.assign({ id: newId() }, ev);
        if (list.some(function (x) { return x.id === e.id; })) return e; // already saved
        list.push(e);
        write('completions', list);
        return e;
      },
      completions: function () {
        return read('completions', []).slice().sort(function (a, b) { return a.finishedAt - b.finishedAt; });
      },
      getSettings: function () {
        return read('settings', {});
      },
      setSettings: function (obj) {
        return write('settings', Object.assign(read('settings', {}), obj));
      },
      getPosition: function (workout) {
        var p = read('positions', {})[workout];
        return typeof p === 'number' && p > 0 ? p : 0;
      },
      setPosition: function (workout, seconds) {
        var all = read('positions', {});
        all[workout] = Math.round(seconds);
        return write('positions', all);
      },
      /* the seconds really played so far, kept with the position so a practice finished in two sittings still counts */
      getPlayed: function (workout) {
        var p = read('played', {})[workout];
        return typeof p === 'number' && p > 0 ? p : 0;
      },
      setPlayed: function (workout, seconds) {
        var all = read('played', {});
        all[workout] = Math.round(seconds);
        return write('played', all);
      },
      clearPosition: function (workout) {
        var played = read('played', {});
        if (workout in played) { delete played[workout]; write('played', played); }
        var all = read('positions', {});
        if (!(workout in all)) return true;
        delete all[workout];
        return write('positions', all);
      }
    };
  }

  /* the store the app uses: the browser's localStorage when there is one (null in tests) */
  var backend = null;
  try {
    if (typeof localStorage !== 'undefined') backend = localStorage;
  } catch (e) {}
  return { LocalStore: LocalStore, newId: newId, Store: backend ? LocalStore(backend) : null };
});
