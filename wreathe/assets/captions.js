/* SRT (what Whisper writes) -> WebVTT (what a <video> can show). Usable in the browser and in Node tests. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WreatheCaptions = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function srtToVtt(srt) {
    var blocks = String(srt).replace(/^﻿/, '').replace(/\r/g, '').trim().split(/\n\n+/);
    var out = ['WEBVTT', ''];
    blocks.forEach(function (b) {
      var lines = b.split('\n');
      if (/^\d+$/.test(lines[0])) lines.shift(); // the cue number
      if (!lines.length || lines[0].indexOf('-->') < 0) return;
      lines[0] = lines[0].replace(/(\d+:\d+:\d+),(\d+)/g, '$1.$2'); // 00:00:01,500 -> 00:00:01.500
      out.push(lines.join('\n'), '');
    });
    return out.join('\n');
  }
  return { srtToVtt: srtToVtt };
});
