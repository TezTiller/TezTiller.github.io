/* The Honest Podcast: Google Analytics 4, loaded only after the visitor agrees.
   10 Dec 2026. Basic consent mode: nothing goes to Google before "Accept".
   Events: begin_checkout (book or Check), order_check_click, generate_lead (forms). */
(function () {
  var GA_ID = document.documentElement.getAttribute('data-ga') || '';
  var KEY = 'thp-consent';
  var loaded = false;

  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function store(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

  function load() {
    if (loaded || !GA_ID) return;
    loaded = true;
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date());
    var cfg = { anonymize_ip: true };
    // the download page has a secret token in its address: never send it to Google
    var thanks = /^\/book\/thanks/.test(location.pathname);
    if (thanks) cfg.page_location = location.origin + '/book/thanks/';
    gtag('config', GA_ID, cfg);
    // purchase: book download page (after Stripe) and Check thank-you page (after Stripe); once per hour per browser
    var buy = thanks ? { k: 'book', v: 12, n: 'The Honest Podcast Guide' }
            : (/^\/check\/thanks\/?$/.test(location.pathname) ? { k: 'check', v: 149, n: 'Podcast Check' } : null);
    if (buy) {
      var fire = function () {
        var last = 0; try { last = +localStorage.getItem('thp-purchase-' + buy.k) || 0; } catch (e) {}
        if (Date.now() - last > 3600000) {
          gtag('event', 'purchase', { transaction_id: buy.k + '-' + Date.now(), currency: 'EUR', value: buy.v, items: [{ item_id: buy.k, item_name: buy.n, price: buy.v, quantity: 1 }] });
          try { localStorage.setItem('thp-purchase-' + buy.k, String(Date.now())); } catch (e) {}
        }
      };
      // book: only when the download links opened with the key from the payment redirect
      if (!thanks || window.thpBookOk) fire();
      else document.addEventListener('thp-book-ok', fire, { once: true });
    }
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
  }

  function track(name, params) { if (loaded) gtag('event', name, params || {}); }

  function banner() {
    if (document.getElementById('thp-consent')) return;
    var d = document.createElement('div');
    d.id = 'thp-consent';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Analytics consent');
    d.innerHTML =
      '<p>We would like to use Google Analytics to see which pages people read and where they come from. It sets cookies, so only if you agree. <a href="/privacy/#analytics">Privacy policy</a></p>' +
      '<div class="thp-c-btns"><button type="button" data-v="denied">Decline</button><button type="button" data-v="granted">Accept</button></div>';
    d.addEventListener('click', function (e) {
      var v = e.target && e.target.getAttribute && e.target.getAttribute('data-v');
      if (!v) return;
      store(v);
      d.remove();
      if (v === 'granted') load();
      else if (loaded) { gtag('consent', 'update', { analytics_storage: 'denied' }); }
    });
    document.body.appendChild(d);
  }

  var css = '#thp-consent{position:fixed;right:16px;bottom:16px;z-index:9999;width:min(400px,calc(100vw - 32px));background:#000;color:#fff;border:1px solid #3c3c3c;padding:18px 20px;display:flex;gap:16px 24px;align-items:center;flex-wrap:wrap;font-family:"Mona Sans",Arial,sans-serif;font-size:15px;line-height:1.45}' +
    '#thp-consent p{margin:0;flex:1 1 100%}#thp-consent a{color:#fff;text-decoration:underline}' +
    '#thp-consent .thp-c-btns{display:flex;gap:10px;flex:0 0 auto}' +
    '#thp-consent button{font:inherit;cursor:pointer;padding:10px 20px;min-width:110px;border:1px solid #fff;background:#000;color:#fff}' +
    '#thp-consent button[data-v=granted]{background:#fff;color:#000}' +
    '#thp-consent button:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    // phones and tablets: below the header, so the logo and the menu stay free and the buttons at the bottom of the hero too
    '@media (max-width:1000px){#thp-consent{top:68px;bottom:auto;left:12px;right:12px;width:auto;max-width:560px;margin:0 auto;padding:12px 14px;gap:10px 12px;font-size:13px;line-height:1.35}' +
    '#thp-consent .thp-c-btns{flex:1 1 100%}#thp-consent button{flex:1;min-width:0;min-height:44px;padding:9px 12px;text-align:center}}';

  function init() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    var c = stored();
    if (c === 'granted') load();
    else if (c !== 'denied') banner();

    // reopen from the privacy page or footer: any link to #cookie-settings
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest && e.target.closest('a');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (href.indexOf('#cookie-settings') !== -1) { e.preventDefault(); banner(); return; }
      if (href.indexOf('buy.stripe.com') !== -1) {
        // two payment links: the Check (149) and the book (12)
        var isCheck = href.indexOf('5kQfZj78sgZIeMccPAfbq01') !== -1;
        track('begin_checkout', isCheck
          ? { currency: 'EUR', value: 149, items: [{ item_id: 'check', item_name: 'Podcast Check', price: 149 }] }
          : { currency: 'EUR', value: 12, items: [{ item_id: 'book', item_name: 'The Honest Podcast Guide', price: 12 }] });
      } else if (a.hasAttribute('download') || /\.(pdf|csv)$/.test(href)) {
        // the folder of the PDFs is not public: send the file name only
        track('file_download', { file_name: href.split('/').pop() });
      } else if (href.indexOf('/check/#order') !== -1 || href === '#order') {
        track('order_check_click', { link_text: (a.textContent || '').trim().slice(0, 60) });
      }
    }, true);

    // forms: wrap the sender from thp-forms.js (every form goes through thpSend)
    var orig = window.thpSend;
    if (typeof orig === 'function') {
      window.thpSend = function (source) {
        var kind = source === 'check' ? 'check_order' : (source || 'form');
        track('generate_lead', { form: kind, currency: 'EUR', value: kind === 'check_order' ? 149 : 0 });
        return orig.apply(this, arguments);
      };
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
