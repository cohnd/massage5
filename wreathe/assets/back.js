/* "Back to where you were": when Wreathe was opened from a page outside it (a link on another website), the page shows a
   main Back button for that page, and "All practices" becomes a smaller, separate link.
   A practice page shows Back only when it was linked to directly from outside. The All practices page also shows it after you have moved
   around inside Wreathe (it remembers the outside page for this tab), so Back is still there when you return to the list.
   outside(referrer, base): true when the referrer is a real page that is not inside Wreathe (base = the folder Wreathe is served from). */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WreatheBack = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function outside(referrer, base) {
    if (!referrer) return false;
    try { new URL(referrer); } catch (e) { return false; }
    return String(referrer).indexOf(base) !== 0;
  }
  /* which page Back goes to: the page that linked here (then the browser's own back works, so that page is where you left it),
     or, after moving around inside Wreathe, the outside page remembered for this tab */
  function target(referrer, base, stored, remembered) {
    if (outside(referrer, base)) return { url: referrer, direct: true };
    if (remembered && stored && outside(stored, base)) return { url: stored, direct: false };
    return null;
  }
  var KEY = 'wreathe:from';
  /* opts.remembered: also use the outside page remembered for this tab (the All practices page does; practice pages do not) */
  function backLink(doc, win, opts) {
    var store = null; try { store = win.sessionStorage; } catch (e) {}
    var t = target(doc.referrer, new URL('./', win.location.href).href, store && store.getItem(KEY), !!(opts && opts.remembered));
    if (!t) return null;
    if (store && t.direct) { try { store.setItem(KEY, t.url); } catch (e) {} }
    var a = doc.createElement('a');
    a.className = 'back main'; a.href = t.url; a.textContent = '\u2190 Back';
    a.addEventListener('click', function (e) {
      if (store) { try { store.removeItem(KEY); } catch (x) {} }
      if (t.direct && win.history.length > 1) { e.preventDefault(); win.history.back(); }
    });
    return a;
  }
  return { outside: outside, target: target, backLink: backLink };
});
