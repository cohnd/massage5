/* Our own copy of a video (video/<id>.mp4 + video/<id>.srt) and the offline copy of it on this device.
   Same idea as the flashcards' Save button: the file is fetched in 8 MB pieces (Range requests) and each piece is kept in
   IndexedDB, so nothing big sits in memory, a lost connection only costs the piece in progress (Save carries on from the next
   one), and playing it puts the pieces together as one Blob.
   WreatheOffline.resolve(id)   -> {url, saved, srt} for the saved copy, else for the file on the server, else null (use YouTube)
   .save(id, onProgress, stopped) / .drop(id) / .status(id) / .register() */
(function (root) {
  'use strict';
  var CH = 8 * 1048576, ST = 'kv', dbp = null;
  /* where the video files are: next to the pages (video/), or, when the pages are on github.io, on the study server
     (the live copy, else the staged one, so a practice can be tried before it is deployed) */
  var BASES = /\.github\.io$/.test(location.hostname)
    ? ['https://apstudyhub.duckdns.org/wreathe-video/', 'https://apstudyhub.duckdns.org/wreathe-video-staging/'] : ['video/'];
  var BASE = BASES[0];
  var key = function (id, k) { return 'video:' + id + ':' + k; };
  var fileUrl = function (id) { return BASE + id + '.mp4'; }, srtUrl = function (id) { return BASE + id + '.srt'; };

  function supported() { return !!(root.indexedDB && root.fetch && location.protocol !== 'file:'); }
  function db() {
    return dbp || (dbp = new Promise(function (res, rej) {
      var r = indexedDB.open('wreathe', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(ST); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    }));
  }
  function tx(mode, fn) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction(ST, mode), q = fn(t.objectStore(ST));
        t.oncomplete = function () { res(q && q.result); };
        t.onerror = t.onabort = function () { rej(t.error); };
      });
    });
  }
  var get = function (k) { return tx('readonly', function (s) { return s.get(k); }); };
  var put = function (k, v) { return tx('readwrite', function (s) { return s.put(v, k); }); };
  var del = function (k) { return tx('readwrite', function (s) { return s.delete(k); }); };

  function status(id) { return supported() ? get(key(id, 'meta')).catch(function () { return null; }) : Promise.resolve(null); }

  function drop(id) {
    return get(key(id, 'meta')).then(function (m) {
      var p = Promise.resolve();
      if (m) for (var i = 0; i < m.n; i++) (function (i) { p = p.then(function () { return del(key(id, i)); }); })(i);
      return p;
    }).then(function () { return del(key(id, 'srt')); }).then(function () { return del(key(id, 'meta')); });
  }

  /* the saved pieces put together; null when a piece is missing (storage was cleared) */
  function savedBlob(id) {
    return get(key(id, 'meta')).then(function (m) {
      if (!m || !m.done) return null;
      var parts = [], p = Promise.resolve(true);
      for (var i = 0; i < m.n; i++) (function (i) {
        p = p.then(function (ok) { return ok ? get(key(id, i)).then(function (b) { if (!b) return false; parts.push(b); return true; }) : false; });
      })(i);
      return p.then(function (ok) { return ok ? new Blob(parts, { type: 'video/mp4' }) : null; });
    });
  }

  /* resolves 'done' or 'stopped' (paused by the user: the pieces so far are kept) */
  function save(id, onProgress, stopped) {
    var url = fileUrl(id), size = 0, tag = '', m = null;
    return fetch(url, { method: 'HEAD' }).then(function (h) {
      if (!h.ok) throw new Error('the video was not found (HTTP ' + h.status + ')');
      size = +h.headers.get('content-length'); tag = h.headers.get('etag') || h.headers.get('last-modified') || '';
      if (!size) throw new Error('the server did not say how big the video is');
      return get(key(id, 'meta'));
    }).then(function (old) {
      m = old;
      if (m && m.size === size && m.tag === tag) return;
      return (m ? drop(id) : Promise.resolve()).then(function () { // a new or changed file: start again
        return navigator.storage && navigator.storage.estimate ? navigator.storage.estimate() : null;
      }).then(function (e) {
        if (e && e.quota && e.quota - (e.usage || 0) < size * 1.15) throw new Error('not enough free space on this device (about ' + Math.round(size / 1048576) + ' MB needed)');
        m = { size: size, tag: tag, n: Math.ceil(size / CH), have: 0, done: false };
        return put(key(id, 'meta'), m);
      });
    }).then(function () {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
      onProgress(m.have, m.n);
      var step = function (i) {
        if (i >= m.n) return 'finished';
        if (stopped()) return 'stopped';
        var a = i * CH, b = Math.min(size, a + CH) - 1;
        return fetch(url, { headers: { Range: 'bytes=' + a + '-' + b } }).then(function (r) {
          if (r.status !== 206) throw new Error('the server did not send the part of the file that was asked for');
          var t = r.headers.get('etag') || r.headers.get('last-modified') || '';
          if (tag && t && t !== tag) throw new Error('the video changed on the server while it was being saved: try again');
          return r.blob();
        }).then(function (blob) {
          if (blob.size !== b - a + 1) throw new Error('a piece arrived incomplete');
          return put(key(id, i), blob);
        }).then(function () {
          m.have = i + 1; onProgress(m.have, m.n);
          return put(key(id, 'meta'), m);
        }).then(function () { return step(i + 1); });
      };
      return Promise.resolve(step(m.have));
    }).then(function (r) {
      if (r === 'stopped') return 'stopped';
      return fetch(srtUrl(id)).then(function (sr) { return sr.ok ? sr.text() : null; }).catch(function () { return null; }).then(function (txt) { // the captions come along (they are tiny)
        return txt ? put(key(id, 'srt'), txt) : null;
      }).then(function () { m.done = true; return put(key(id, 'meta'), m); }).then(function () { return 'done'; });
    });
  }

  function captions(id) {
    return get(key(id, 'srt')).catch(function () { return null; }).then(function (t) {
      return t || fetch(srtUrl(id)).then(function (r) { return r.ok ? r.text() : null; }).catch(function () { return null; });
    });
  }

  /* the first address that has this video (sets BASE, which fileUrl / srtUrl use from then on) */
  function pickBase(id) {
    var i = 0;
    var next = function () {
      if (i >= BASES.length) { BASE = BASES[0]; return Promise.resolve(false); }
      BASE = BASES[i++];
      return fetch(fileUrl(id), { method: 'HEAD' }).then(function (h) { return h.ok ? true : next(); }, next);
    };
    return next();
  }

  /* what to play: the saved copy, else the file on the server (when it is there), else null */
  function resolve(id) {
    if (!supported()) return Promise.resolve(null);
    return savedBlob(id).catch(function () { return null; }).then(function (blob) {
      if (blob) return captions(id).then(function (srt) { return { url: URL.createObjectURL(blob), saved: true, srt: srt }; });
      return pickBase(id).then(function (ok) {
        if (!ok) return null;
        return captions(id).then(function (srt) { return { url: fileUrl(id), saved: false, srt: srt }; });
      });
    });
  }

  /* the service worker (sw.js) keeps the pages and code, so a saved practice opens with no connection */
  function register() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.|\[::1\])/.test(location.hostname) || /^192\.168\./.test(location.hostname))) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  }

  root.WreatheOffline = { supported: supported, status: status, save: save, drop: drop, resolve: resolve, register: register, fileUrl: fileUrl };
})(window);
