/* The keyboard shortcuts list: a small ? button that opens it (the ? key does too). Esc or a click outside closes it.
   While it is open the other shortcuts are paused. WreatheShortcuts.attach(parentElement, 'home' | 'practice') adds the button. */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WreatheShortcuts = api;
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';
  var LISTS = {
    home: [['1 &ndash; 9', 'Open that practice (type two digits for 10 and up)'], ['?', 'Show this list']],
    practice: [
      ['P', 'Play or pause'], ['F', 'Full screen on or off'], ['V', 'Video only (inside full screen)'],
      ['Esc', 'Leave video only, then leave full screen'], ['← →', 'Previous or next card'],
      ['Q', 'Back to the list of practices'], ['?', 'Show this list']
    ]
  };

  function attach(parent, page) {
    var doc = parent.ownerDocument, btn = doc.createElement('button');
    btn.type = 'button'; btn.className = 'tbtn'; btn.id = 'btnKeys'; btn.textContent = '?';
    btn.setAttribute('aria-label', 'Keyboard shortcuts'); btn.title = 'Keyboard shortcuts (?)';
    parent.appendChild(btn);

    var back = doc.createElement('div'); back.className = 'kbback'; back.hidden = true; back.id = 'kbBox';
    back.innerHTML = '<div class="kbbox" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts"><h2>Keyboard shortcuts</h2><dl>' +
      LISTS[page].map(function (r) { return '<dt><kbd>' + r[0] + '</kbd></dt><dd>' + r[1] + '</dd>'; }).join('') +
      '</dl><button type="button" class="btn" id="kbClose">Close</button></div>';
    doc.body.appendChild(back);

    function open() { back.hidden = false; back.querySelector('#kbClose').focus(); }
    function close() { back.hidden = true; btn.focus(); }
    btn.onclick = open;
    back.querySelector('#kbClose').onclick = close;
    back.onclick = function (e) { if (e.target === back) close(); };
    /* first in line for key presses: Esc closes, ? opens, and nothing else fires while the list is open */
    doc.addEventListener('keydown', function (e) {
      if (!back.hidden) { if (e.key === 'Escape') close(); if (e.key !== 'Tab') { e.stopImmediatePropagation(); e.preventDefault(); } return; }
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName)) { e.stopImmediatePropagation(); open(); }
    }, true);
    return { open: open, close: close, el: back };
  }
  return { attach: attach, LISTS: LISTS };
});
