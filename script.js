(() => {
  const button = document.getElementById('theme');
  const print = document.getElementById('print');
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  let stored;
  try { stored = localStorage.getItem('rj-theme'); } catch {}
  root.dataset.theme = (stored === 'light' || stored === 'dark') ? stored : 'light';
  if (button) {
    button.hidden = false;
    const sync = () => button.setAttribute('aria-pressed', String((root.dataset.theme || 'light') === 'dark'));
    sync();
    media.addEventListener?.('change', sync);
    button.addEventListener('click', () => {
      const current = root.dataset.theme || 'light';
      root.dataset.theme = current === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('rj-theme', root.dataset.theme); } catch {}
      sync();
    });
  }
  if (print) { print.hidden = false; print.addEventListener('click', () => window.print()); }
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();

// Optional, consent-gated Google Analytics. No third-party requests before opt-in.
(() => {
  const ID = 'G-HKFRK2L2M1';
  const KEY = 'rj-analytics-consent-v1';
  const TTL = 180 * 24 * 60 * 60 * 1000;
  const fa = document.documentElement.lang === 'fa';
  const control = document.getElementById('analytics-toggle');
  const status = document.getElementById('analytics-status');
  if (!control || !status) return;
  let enabled = false;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    enabled = saved?.allowed === true && Number.isFinite(saved.until) && saved.until > Date.now();
  } catch {}
  window['ga-disable-' + ID] = !enabled;
  const paint = () => {
    control.textContent = fa ? (enabled ? 'غیرفعال‌کردن آمارگیری' : 'فعال‌کردن آمارگیری') : (enabled ? 'Disable analytics' : 'Enable analytics');
    status.textContent = fa ? (enabled ? 'فعال' : 'غیرفعال') : (enabled ? 'On' : 'Off');
    control.hidden = false;
  };
  const loadTag = () => {
    if (!enabled || document.getElementById('rj-ga-tag')) return;
    window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    window.gtag('consent', 'update', {analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    window.gtag('js', new Date());
    let referrer = '';
    try { if (document.referrer) referrer = new URL(document.referrer).origin; } catch {}
    window.gtag('config', ID, {
      allow_google_signals:false, allow_ad_personalization_signals:false, allow_ad_personalization:false,
      page_location:location.origin + location.pathname, page_referrer:referrer, cookie_expires:15552000,
      cookie_update:false, send_page_view:true
    });
    const tag = document.createElement('script');
    tag.id = 'rj-ga-tag';
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    document.head.appendChild(tag);
  };
  const clearCookies = () => {
    document.cookie.split(';').map(c => c.trim().split('=')[0]).filter(n => n === '_ga' || n.startsWith('_ga_')).forEach(n => {
      for (const path of ['/', '/fa/', '/fa']) {
        document.cookie = n + '=; Max-Age=0; Path=' + path + '; SameSite=Lax';
        document.cookie = n + '=; Max-Age=0; Path=' + path + '; Domain=' + location.hostname + '; SameSite=Lax';
      }
    });
  };
  control.addEventListener('click', () => {
    enabled = !enabled;
    window['ga-disable-' + ID] = !enabled;
    try { localStorage.setItem(KEY, JSON.stringify({allowed:enabled, until:Date.now()+TTL})); } catch {}
    paint();
    if (enabled) loadTag();
    else {
      clearCookies();
      // Stop collection and discard the already-loaded tag by reloading this page.
      location.reload();
    }
  });
  paint();
  if (enabled) loadTag();
  else clearCookies();
})();
