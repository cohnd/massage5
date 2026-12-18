/* The download button: keeps this practice's video on the device so it works with no internet (offline.js does the saving). */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WreatheSaveButton = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';
  function setup(W, $) {
    var Offline = root.WreatheOffline, Icons = root.WreatheIcons;
    var btn = $('btnSave'), msg = $('saveMsg'), busy = false, stop = false, msgT = 0;
    btn.hidden = false;
    function show(icon, txt, tip) {
      btn.innerHTML = icon + (txt ? '<span>' + txt + '</span>' : '');
      btn.title = tip; btn.setAttribute('aria-label', tip);
      btn.classList.toggle('saved', icon === Icons.check);
    }
    function say(t) {
      msg.textContent = t || ''; msg.hidden = !t; clearTimeout(msgT);
      if (t) msgT = setTimeout(function () { msg.hidden = true; }, 8000);
    }
    function paint(note) {
      if (busy) return;
      Offline.status(W.id).then(function (m) {
        if (m && m.done) show(Icons.check, '', 'Saved on this device: it plays with no internet. Tap to remove it.');
        else if (m && m.have) { var pc = Math.round(100 * m.have / m.n); show(Icons.down, pc + '%', 'Resume saving this video for offline (' + pc + '% done)'); }
        else show(Icons.down, '', 'Save this video for offline use. Best on Wi-Fi.');
        say(note);
      });
    }
    btn.onclick = function () {
      if (busy) { stop = true; show(Icons.down, '…', 'Pausing...'); return; }
      Offline.status(W.id).then(function (m) {
        if (m && m.done) {
          if (root.confirm('Remove the saved copy of this video from this device? (It will stream again.)')) Offline.drop(W.id).then(function () { paint('Removed.'); });
          return;
        }
        var nav = root.navigator, cell = nav.connection && (nav.connection.type === 'cellular' || nav.connection.saveData);
        if (cell && !root.confirm('Saving this video uses your mobile data if you are not on Wi-Fi. Save it anyway?')) return;
        busy = true; stop = false;
        Offline.save(W.id, function (have, n) {
          var pc = Math.round(100 * have / n);
          show(Icons.down, pc + '%', 'Saving: ' + pc + '%. Tap to pause.');
        }, function () { return stop; }).then(function (r) {
          busy = false; paint(r === 'done' ? 'Saved. This practice now works with no internet.' : 'Paused. Tap to carry on.');
        }).catch(function (e) {
          busy = false; paint('Could not save: ' + (e && e.message ? e.message : 'try again') + '.');
        });
      });
    };
    paint();
  }
  return { setup: setup };
});
