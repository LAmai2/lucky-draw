// Shrinks long names so the full name always fits on the board.
(function () {
  var reel = document.getElementById('reel');
  if (!reel) return;
  function fit(el) {
    el.style.fontSize = '';
    if (el.scrollWidth > el.clientWidth) {
      var size = parseFloat(getComputedStyle(el).fontSize);
      el.style.fontSize = Math.max(28, Math.floor(size * el.clientWidth / el.scrollWidth * 0.98)) + 'px';
    }
  }
  new MutationObserver(function (changes) {
    changes.forEach(function (c) {
      c.addedNodes.forEach(function (n) { if (n.nodeType === 1) fit(n); });
    });
  }).observe(reel, { childList: true });
  if (document.fonts) document.fonts.load('96px "Bebas Neue"');
})();
