/* Sends web form submissions to the Google Form "The Honest Podcast: web forms". */
(function () {
  var URL = 'https://docs.google.com/forms/d/e/1FAIpQLSd7Gwul7DkCLG-zbEWge0DUXYNOot7oKTeEjJVwauQ4bGBBIA/formResponse';
  var MAP = { source: 'entry.1813917714', email: 'entry.1182279314', rss: 'entry.624589151',
              show_type: 'entry.1134953523', message: 'entry.717030607', newsletter: 'entry.1552951301' };
  window.thpVal = function (id) { var el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; };
  window.thpSend = function (source, fields) {
    var body = new URLSearchParams();
    body.append(MAP.source, source + ' | ' + location.pathname);
    Object.keys(fields || {}).forEach(function (k) { if (MAP[k] && fields[k]) body.append(MAP[k], fields[k]); });
    try { return fetch(URL, { method: 'POST', mode: 'no-cors', body: body }).catch(function () {}); } catch (e) { return Promise.resolve(); }
  };
  // Footer newsletter form on every page.
  document.addEventListener('submit', function (e) {
    var f = e.target, em = f && f.querySelector && f.querySelector('#nl-email');
    if (!em) return;
    e.preventDefault(); e.stopPropagation();
    if (f.checkValidity && !f.checkValidity()) { f.reportValidity(); return; }
    window.thpSend('newsletter', { email: em.value.trim(), newsletter: 'yes' });
    var btn = f.querySelector('button[type=submit]');
    em.value = ''; em.placeholder = 'THANK YOU. YOU ARE ON THE LIST.'; em.disabled = true;
    if (btn) { btn.textContent = 'Done'; btn.disabled = true; }
  }, true);
})();
