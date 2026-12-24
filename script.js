(() => {
  const button = document.getElementById('theme');
  const print = document.getElementById('print');
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  let stored;
  try { stored = localStorage.getItem('rj-theme'); } catch {}
  if (stored === 'light' || stored === 'dark') root.dataset.theme = stored;
  if (button) {
    button.hidden = false;
    const sync = () => button.setAttribute('aria-pressed', String((root.dataset.theme || (media.matches ? 'dark' : 'light')) === 'dark'));
    sync();
    media.addEventListener?.('change', sync);
    button.addEventListener('click', () => {
      const current = root.dataset.theme || (media.matches ? 'dark' : 'light');
      root.dataset.theme = current === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('rj-theme', root.dataset.theme); } catch {}
      sync();
    });
  }
  if (print) { print.hidden = false; print.addEventListener('click', () => window.print()); }
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
