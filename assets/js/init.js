// Runs immediately in <head> (no defer, no module) so the class is set before first paint.
// Scroll-reveal animations only apply when JavaScript is running. Without it, all content stays visible.
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  // Failsafe: if main.js has not started within 2.5s (blocked, offline, error), show everything.
  setTimeout(function () {
    if (!window.mmReady) root.classList.add('no-reveal');
  }, 2500);
})();
