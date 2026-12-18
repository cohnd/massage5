/* The small line icons used on the practice page (inline SVG text). */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WreatheIcons = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function svg(path, width) {
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="' + (width || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  }
  return {
    wide: svg('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 12h8M8 12l2-2M8 12l2 2M16 12l-2-2M16 12l-2 2"/>'),
    full: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    clock: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 3h6"/>'),
    down: svg('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'),
    only: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 10l-2 2 2 2M16 10l2 2-2 2"/>'),
    text: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M13 9h5M13 12h5M13 15h5"/><path d="M6 9h4v6H6z"/>'),
    ring: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/>'),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.4)
  };
});
