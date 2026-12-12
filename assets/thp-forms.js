/* Sends web form submissions to the Google Form "The Honest Podcast: web forms".
   Answers land in the Sheet "The Honest Podcast: odpovědi z webu", where orders are picked up and processed. */
(function () {
  var URL = 'https://docs.google.com/forms/d/e/1FAIpQLSd7Gwul7DkCLG-zbEWge0DUXYNOot7oKTeEjJVwauQ4bGBBIA/formResponse';
  var MAP = { source: 'entry.1813917714', email: 'entry.1182279314', rss: 'entry.624589151',
              show_type: 'entry.1134953523', message: 'entry.717030607', newsletter: 'entry.1552951301' };
  function val(root, id) {
    var el = (root && root.querySelector) ? root.querySelector('#' + id) : null;
    if (!el) el = document.getElementById(id);
    return el ? String(el.value || '').trim() : '';
  }
  window.thpVal = function (id) { return val(document, id); };
  window.thpSend = function (source, fields) {
    var body = new URLSearchParams();
    body.append(MAP.source, source + ' | ' + location.pathname);
    Object.keys(fields || {}).forEach(function (k) { if (MAP[k] && fields[k]) body.append(MAP[k], fields[k]); });
    // resolves to true when the request left the browser, false when the connection failed
    try { return fetch(URL, { method: 'POST', mode: 'no-cors', body: body }).then(function () { return true; }, function () { return false; }); } catch (e) { return Promise.resolve(false); }
  };
  // Forms rendered by the page component call this before they show their thank-you state.
  window.thpSubmit = function (f) {
    if (val(f, 'o-rss') || (f && f.querySelector && f.querySelector('#o-rss'))) {
      var company = val(f, 'o-company'), heard = val(f, 'o-heard');
      return window.thpSend('check', { email: val(f, 'o-email'), rss: val(f, 'o-rss'), show_type: val(f, 'o-goal'),
                                       message: (company ? 'Company: ' + company + ' | ' : '') + (heard ? 'Heard: ' + heard + ' | ' : '') + 'Consent to start: ' + ((f.querySelector('#o-consent') || {}).checked ? 'yes' : 'no') });
    }
    if (f && f.querySelector && f.querySelector('#c-email')) {
      return window.thpSend('contact', { email: val(f, 'c-email'), message: val(f, 'c-msg') });
    }
  };
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.querySelector) return;
    // Footer newsletter form on every page.
    var em = f.querySelector('#nl-email');
    if (em) {
      e.preventDefault(); e.stopPropagation();
      if (f.checkValidity && !f.checkValidity()) { f.reportValidity(); return; }
      var btn = f.querySelector('button[type=submit]'), msg = f.querySelector('[data-nl-msg]');
      if (!msg) {
        msg = document.createElement('p'); msg.className = 'txt b-sm'; msg.setAttribute('data-nl-msg', ''); msg.setAttribute('role', 'status');
        msg.style.cssText = 'margin-top:12px;font-weight:650'; em.parentNode.insertAdjacentElement('afterend', msg);
      }
      if (btn) btn.disabled = true;
      window.thpSend('newsletter', { email: em.value.trim(), newsletter: 'yes' }).then(function (ok) {
        if (ok === false) { msg.textContent = 'That did not go through. Check your connection and try again.'; if (btn) btn.disabled = false; return; }
        msg.textContent = 'Thank you. You are on the list.'; em.value = ''; em.disabled = true; if (btn) btn.textContent = 'Done';
      });
      return;
    }
    // Free guides on /free/: email (and optional newsletter consent), then the download link.
    if (f.classList && f.classList.contains('free-form')) {
      e.preventDefault(); e.stopPropagation();
      var input = f.querySelector('input[type=email]'), err = f.querySelector('[data-error]');
      var ok = input && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
      if (!ok) { if (err) err.hidden = false; if (input) { input.setAttribute('aria-invalid', 'true'); input.focus(); } return; }
      if (err) err.hidden = true;
      var nl = f.querySelector('input[name=newsletter]');
      window.thpSend(f.getAttribute('data-source') || 'free', { email: input.value.trim(), newsletter: nl && nl.checked ? 'yes' : '' });
      // one email opens every download on the page
      Array.prototype.forEach.call(document.querySelectorAll('.free-form'), function (x) {
        var d = x.parentNode.querySelector('[data-done]');
        x.hidden = true; if (d) d.hidden = false;
      });
      var link = f.parentNode.querySelector('[data-done] a'); if (link) link.focus();
      return;
    }
    // Book order on /book/.
    if (f.id === 'book-form') {
      e.preventDefault(); e.stopPropagation();
      if (f.checkValidity && !f.checkValidity()) { f.reportValidity(); return; }
      var company = val(f, 'b-company');
      window.thpSend('book', { email: val(f, 'b-email'), message: (company ? 'Company: ' + company + ' | ' : '') + 'Consent to start: ' + ((f.querySelector('#o-consent') || {}).checked ? 'yes' : 'no') });
      Array.prototype.forEach.call(f.querySelectorAll('div, button'), function (n) { n.style.display = 'none'; });
      var done = f.querySelector('#book-done'); if (done) done.hidden = false;
    }
  }, true);
})();
