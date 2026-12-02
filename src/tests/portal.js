// Shared helpers for the test portal pages.
const Portal = (() => {
  const base = () => window.PORTAL_BACKEND || '';
  const configured = () => /^https?:\/\//.test(base());

  async function parse(res) {
    if (!res.ok) throw new Error('The server replied with an error (' + res.status + '). Try again in a moment.');
    let data;
    try { data = await res.json(); } catch (e) { throw new Error('The server sent an unexpected reply. Try again in a moment.'); }
    if (!data.ok) { const err = new Error(data.error || 'Something went wrong.'); err.user = true; throw err; }
    return data;
  }
  function netError(e) {
    if (e && (e.user || /server/.test(e.message))) return e;
    const err = new Error("Couldn't reach the server. Check your internet connection and try again.");
    err.network = true;
    return err;
  }
  async function get(params) {
    try { return await parse(await fetch(base() + '?' + new URLSearchParams(params), { cache: 'no-store' })); }
    catch (e) { throw netError(e); }
  }
  async function post(body) {
    try {
      return await parse(await fetch(base(), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(body),
      }));
    } catch (e) { throw netError(e); }
  }
  function beacon(body) {
    try { return navigator.sendBeacon(base(), new Blob([JSON.stringify(body)], { type: 'text/plain;charset=utf-8' })); }
    catch (e) { return false; }
  }

  const esc = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // Question text: plain text, plus ```code blocks```, `code`, **bold**, _italic_, and line breaks.
  function rich(s) {
    const parts = String(s == null ? '' : s).split('```');
    return parts.map((p, i) => {
      if (i % 2) return '<pre class="tp-pre"><code>' + esc(p.replace(/^[a-z]*\r?\n/i, '').replace(/\s+$/, '')) + '</code></pre>';
      if (i > 0) p = p.replace(/^\r?\n/, '');
      if (i < parts.length - 1) p = p.replace(/\r?\n$/, '');
      return inline(p);
    }).join('');
  }
  function inline(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[\s(])_([^_]+)_(?=[\s.,;:!?)]|$)/g, '$1<em>$2</em>')
      .replace(/\r?\n/g, '<br>');
  }

  function when(ms) {
    return new Date(ms).toLocaleString('en-IN', {
      weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
    });
  }
  function minutes(m) {
    if (!m) return '';
    if (m < 60) return m + ' min';
    const h = Math.floor(m / 60), r = m % 60;
    return h + ' h' + (r ? ' ' + r + ' min' : '');
  }
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key) || 'null');
      if (val === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }

  return { configured, get, post, beacon, esc, rich, when, minutes, plural, store };
})();

// Mobile menu, same as the rest of the site.
document.addEventListener('DOMContentLoaded', () => {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
  const hamburger = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  if (!hamburger || !menu) return;
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    menu.classList.toggle('active');
    document.body.style.overflow = menu.classList.contains('active') ? 'hidden' : '';
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    hamburger.classList.remove('active');
    menu.classList.remove('active');
    document.body.style.overflow = '';
  }));
});
