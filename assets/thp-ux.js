/* The Honest Podcast: small UX helpers (7 Dec 2026, from the UX test).
   1. Links to an anchor on another page (/check/#order) land on that section,
      even though the page renders its content with JS after load.
   2. The sticky mobile bar hides while the hero or the order form is on screen.
   3. Mobile menu: label follows its state, Escape closes it.
   4. Confirmation messages get focus, so screen readers announce them. */
(function () {
  var doc = document.documentElement;

  // 1. cross-page anchors
  function goToHash() {
    var id = decodeURIComponent((location.hash || '').slice(1));
    if (!id) return;
    var tries = 0;
    (function attempt() {
      var el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ block: 'start' });
        // images above can still shift the layout: settle once more
        if (tries < 2) { tries = 9; setTimeout(function () { el.scrollIntoView({ block: 'start' }); }, 400); }
        return;
      }
      if (++tries < 40) setTimeout(attempt, 75);
    })();
  }
  window.addEventListener('load', goToHash);

  // 2. sticky mobile bar (elements are looked up each time: the page re-renders them)
  var ticking = false;
  function barCheck() {
    ticking = false;
    var h = window.innerHeight, hide = false;
    document.querySelectorAll('section.hero, #findings-cta, #final-cta, #order, #buy, #contact, .free-form').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom > h * 0.15 && r.top < h * 0.85) hide = true;
    });
    doc.classList.toggle('cta-hide', hide);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(barCheck); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', barCheck);
  setTimeout(barCheck, 300);

  // 3. mobile menu
  function syncMenu() {
    document.querySelectorAll('.menu-btn').forEach(function (b) {
      var open = b.getAttribute('aria-expanded') === 'true';
      var want = open ? 'Close menu' : 'Open menu';
      if (b.getAttribute('aria-label') !== want) b.setAttribute('aria-label', want);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var b = document.querySelector('.menu-btn[aria-expanded="true"]');
    if (b) { b.click(); setTimeout(function () { var x = document.querySelector('.menu-btn'); if (x) x.focus(); }, 50); }
  });

  // 4. focus confirmations when they appear
  var seen = new WeakSet();
  function focusNew() {
    document.querySelectorAll('[data-announce]').forEach(function (el) {
      if (seen.has(el) || !el.offsetParent) return;
      seen.add(el);
      el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: false });
    });
  }

  var queued = false;
  new MutationObserver(function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; syncMenu(); focusNew(); barCheck(); });
  }).observe(doc, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-expanded'] });
})();
