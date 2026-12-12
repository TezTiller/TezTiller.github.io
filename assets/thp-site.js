/* The Honest Podcast: menu, header on scroll, questions, forms, the three values (12 Dec 2026).
   The pages are plain HTML. This file replaces the React runtime of the design export. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function mount(tpl) {
    var n = tpl.content.firstElementChild.cloneNode(true);
    tpl.parentNode.insertBefore(n, tpl.nextSibling);
    return n;
  }

  // header that appears after the hero
  var barT = $('template[data-bar]'), bar = null;
  function onScroll() {
    var s = (window.scrollY || 0) > 560;
    if (s && !bar && barT) bar = mount(barT);
    else if (!s && bar) { bar.remove(); bar = null; }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // full screen menu
  var menuT = $('template[data-menu]'), menu = null, opener = null;
  function setMenu(open) {
    if (open && !menu && menuT) {
      opener = document.activeElement;
      menu = mount(menuT);
      var c = $('[data-menu-toggle]', menu); if (c) c.focus();
    } else if (!open && menu) {
      menu.remove(); menu = null;
      if (opener && document.contains(opener)) opener.focus();
    }
    document.documentElement.style.overflow = menu ? 'hidden' : '';
    $$('.menu-btn').forEach(function (b) { b.setAttribute('aria-expanded', menu ? 'true' : 'false'); });
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-menu-toggle],[data-acc],[data-pick],[data-reset-form],a[href]');
    if (!t) return;
    if (t.hasAttribute('data-menu-toggle')) { setMenu(!menu); return; }
    if (menu && menu.contains(t) && t.href) { opener = null; setMenu(false); return; }
    if (t.hasAttribute('data-acc')) {
      var open = t.getAttribute('aria-expanded') !== 'true';
      $$('[data-acc]').forEach(function (b) {
        var on = b === t && open;
        b.setAttribute('aria-expanded', on ? 'true' : 'false');
        b.lastElementChild.textContent = on ? '−' : '+';
        var p = $('[data-acc-body]', b.parentNode); if (p) p.hidden = !on;
      });
      return;
    }
    if (t.hasAttribute('data-pick')) {
      var i = t.getAttribute('data-pick');
      $$('[data-show]').forEach(function (x) { x.hidden = x.getAttribute('data-show') !== i; });
      $$('[data-on]').forEach(function (x) { x.hidden = x.getAttribute('data-on') !== i; });
      $$('[data-off]').forEach(function (x) { x.hidden = x.getAttribute('data-off') === i; });
      var on = $('[data-on="' + i + '"]'); if (on) on.focus({ preventScroll: true });
      return;
    }
    if (t.hasAttribute('data-reset-form')) {
      var box = t.closest('[data-sent-box]'), form = box && box.previousElementSibling;
      while (form && form.tagName !== 'FORM') form = form.previousElementSibling;
      if (box) box.remove();
      if (form) { form.reset(); form.hidden = false; var f = $('input', form); if (f) f.focus(); }
    }
  });

  document.addEventListener('input', function (e) { if (e.target.setCustomValidity) e.target.setCustomValidity(''); });

  // order form and contact form
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f.hasAttribute || !f.hasAttribute('data-thp-form')) return;
    e.preventDefault();
    var em = $('input[type=email]', f), rss = $('#o-rss', f);
    if (em) em.setCustomValidity(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim()) ? '' : 'Please enter your full email address.');
    if (rss) rss.setCustomValidity(/[^\s.]\.[a-z]{2,}/i.test(rss.value) ? '' : 'Please paste a link to your show or its RSS feed.');
    if (!f.checkValidity()) { f.reportValidity(); return; }
    var btn = $('button[type=submit]', f), err = $('[data-send-error]', f);
    if (btn) btn.disabled = true;
    Promise.resolve(window.thpSubmit ? window.thpSubmit(f) : false).then(function (ok) {
      if (btn) btn.disabled = false;
      if (ok === false) {
        if (!err) {
          err = document.createElement('p'); err.className = 'txt b'; err.setAttribute('data-send-error', ''); err.setAttribute('role', 'alert'); err.style.fontWeight = '650';
          err.innerHTML = 'This did not go through, so we have not received it. Try again, or write to <a href="mailto:tereza@thehonestpodcast.com" style="text-decoration:underline">tereza@thehonestpodcast.com</a>.';
          f.appendChild(err);
        }
        return;
      }
      if (err) err.remove();
      var t = f.parentNode.querySelector('template[data-sent]');
      f.hidden = true;
      if (t) { var n = mount(t); n.setAttribute('data-sent-box', ''); n.setAttribute('tabindex', '-1'); n.focus(); }
    });
  });
})();
