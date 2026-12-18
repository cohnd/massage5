/* Wreathe's service worker: keeps the pages and code so the site opens with no connection.
   The videos are NOT kept here (assets/offline.js keeps them, when you press Save).
   Pages and code are fetched from the network first (so a change shows up at once) and the last copy is used when there is none. */
/*files:cache*/var CACHE = 'wreathe-shell-0ac759ad';/*/files:cache*/
/*files:shell*/var SHELL = ['./', 'index.html', 'workout.html', 'wreath.html', 'assets/wreathe.css', 'assets/store.js', 'assets/points.js', 'assets/game.js', 'assets/offline.js', 'assets/back.js', 'assets/homegame.js', 'assets/shortcuts.js', 'assets/tracker.js', 'assets/captions.js', 'assets/breaks.js', 'assets/icons.js', 'assets/players.js', 'assets/resume.js', 'assets/breakmode.js', 'assets/savebutton.js', 'assets/live.js', 'assets/ring.js', 'assets/tools.js', 'assets/workout.js', 'assets/wreath.js', 'data/workouts.js'];/*/files:shell*/
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || /\/video\//.test(u.pathname)) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(r, { ignoreSearch: true }).then(function (m) { return m || caches.match('index.html'); });
  }));
});
