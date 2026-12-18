// ---------------------------------------------------------------- 0. QR codes of the booklet «المُيسَّر»
// A page of /q/ leaves a note (which experiment) and opens the lab; here the lab presses the matching buttons itself.
(() => {
  let job = null;
  try { job = JSON.parse(sessionStorage.getItem('oyOpen')); sessionStorage.removeItem('oyOpen'); } catch (e) { /* private mode */ }
  if (!job || !Array.isArray(job.steps) || Date.now() - job.t > 60000 || location.pathname.indexOf(job.lab) !== 0) return;
  // one count per scan, shown in GoatCounter as qr/<number>
  let w = 0; const count = () => { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: 'qr/' + job.id, title: 'QR ' + job.id, event: true }); else if (w++ < 20) setTimeout(count, 500); };
  count();
  const steps = job.steps.slice(); let t0 = Date.now(), tries = 0;
  const next = () => {
    const play = steps[0][0] === '>'; // «>» = press only if it is still waiting on ▶
    const el = document.querySelector(play ? steps[0].slice(1) : steps[0]);
    if (el && el.getClientRects().length) {
      if (!play || el.textContent.indexOf('▶') >= 0) el.click();
      tries++;
      setTimeout(() => {
        const tab = el.parentElement && /(Tab|Mode|Circ|Src)$/.test(el.parentElement.id);
        if (tab && !el.classList.contains('on') && tries < 4) return next(); // not ready yet: press again
        steps.shift(); tries = 0; t0 = Date.now();
        if (steps.length) return next();
        const show = () => {
          const cv = [...document.querySelectorAll('canvas')].find((c) => c.getClientRects().length && c.clientWidth > 200 && c.clientHeight > 80);
          if (!cv) return;
          const r = cv.getBoundingClientRect();
          if (r.bottom > innerHeight - 70 || r.top < 60) cv.scrollIntoView({ block: 'center' });
        };
        show(); setTimeout(show, 1200); // some labs scroll by themselves just after opening
      }, 350);
    } else if (Date.now() - t0 < 15000) setTimeout(next, 150);
  };
  if (document.readyState === 'complete') setTimeout(next, 250); else addEventListener('load', () => setTimeout(next, 250));
})();

// Omar Yousef — visit counter for the whole site: every page and every lab (GoatCounter, no cookies).
// The only setting is CODE below: the name you chose when you created the GoatCounter account (the part before .goatcounter.com).
(() => {
  const CODE = 'omar-yousef-sy';
  const SITE = 'omar-yousef-sy.github.io'; // visits are counted only on the real site, never while testing on a computer
  const LABS = ['/navier-stokes/', '/em-lab/', '/mechanics-lab/', '/thermo-lab/', '/quantum-lab/'];
  if (!CODE) return;
  const BASE = `https://${CODE}.goatcounter.com`;

  // ---------------------------------------------------------------- 1. count this visit
  // "/x/index.html" and "/x/" are the same page: count both under "/x/"
  const clean = (p) => (p || '/').replace(/index\.html$/, '').replace(/\/{2,}/g, '/') || '/';
  if (location.hostname === SITE && !window.__oyCounted) {
    window.__oyCounted = true;
    window.goatcounter = { path: (p) => clean(p) };
    const s = document.createElement('script');
    s.async = true; s.src = 'https://gc.zgo.at/count.js'; s.dataset.goatcounter = BASE + '/count';
    document.head.append(s);
  }

  // ---------------------------------------------------------------- 2. show the numbers
  // needs, once, in GoatCounter: Settings → "Allow adding visitor counts on your website"
  const fmtL = (n, l) => (n == null ? '—' : n.toLocaleString(l === 'ar' ? 'ar-SY' : 'en-US'));
  const fmt = (n) => fmtL(n, document.documentElement.lang === 'en' ? 'en' : 'ar');
  const cacheKey = 'oyStats2:';
  // Count every visit since the counter began (all time). GoatCounter keeps each answer for 4 hours per start date,
  // so the start date moves by one day every 2 minutes, always long before the site existed: the count stays all-time
  // but is fresh (150 dates × 2 min = 5 h, longer than the 4 h the server keeps an answer).
  const since = () => new Date(Date.UTC(2018, 0, 1) + (Math.floor(Date.now() / 120000) % 150) * 864e5).toISOString().slice(0, 10);
  async function get(path) { // number of visits of one page; kept 2 minutes to spare the counter
    if (path === 'TOTAL') return siteTotal();
    try { const c = JSON.parse(sessionStorage.getItem(cacheKey + path) || 'null'); if (c && Date.now() - c.t < 120000) return c.n; } catch (e) { /* private mode */ }
    try {
      // start= is required: without it GoatCounter counts only a short recent period (TOTAL gave 0 while the dashboard showed 24)
      const r = await fetch(`${BASE}/counter/${path === 'GC-TOTAL' ? 'TOTAL' : encodeURIComponent(path)}.json?start=${since()}`, { cache: 'no-store' });
      const n = r.status === 404 ? 0 : r.ok ? +String((await r.json()).count || '0').replace(/[^\d]/g, '') || 0 : null;
      try { sessionStorage.setItem(cacheKey + path, JSON.stringify({ n, t: Date.now() })); } catch (e) { /* private mode */ }
      return n;
    } catch (e) { return null; }
  }
  const sum = async (paths) => { const v = await Promise.all(paths.map(get)); return v.some((x) => x == null) ? null : v.reduce((a, b) => a + b, 0); };
  const labsTotal = () => sum(LABS);
  // whole site = GoatCounter's own TOTAL (the same visitor number as the dashboard).
  // Only if it cannot be read are the pages added up instead.
  const PAGES = ['/', '/cv.html', '/lectures.html', '/articles.html', '/nanolab.html', '/labs.html'];
  async function siteTotal() {
    const gc = await get('GC-TOTAL');
    if (gc) return gc;
    const arts = ((window.SITE_DATA || {}).articles || []).map((a) => `/articles/${a.slug}.html`);
    const mine = await sum([...PAGES, ...arts, ...LABS]);
    return mine == null ? gc : mine;
  }

  async function show() {
    // a line at the bottom of every page of the site (the labs themselves have no footer and only count)
    const copy = document.querySelector('.site-footer .copy');
    const want = copy || document.querySelector('[data-visits]');
    if (!want) return;
    const [total, labs] = await Promise.all([get('TOTAL'), labsTotal()]);
    if (copy && total != null && !document.querySelector('.site-visits')) {
      // its own row under the copyright line, never mixed with other text
      const css = document.createElement('style');
      css.textContent = `.site-visits{grid-column:1/-1;width:100%;display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:14px;padding-top:14px;border-top:1px solid rgba(255,255,255,.12)}
.site-visits .vb{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);font-size:13.5px;white-space:nowrap}
.site-visits .vb b{font-size:15px;color:#fff}
@media (max-width:480px){.site-visits{flex-direction:column;align-items:stretch}.site-visits .vb{justify-content:space-between}}`;
      document.head.append(css);
      const row = (ar, en, n) => `<span class="vb"><span><span class="ar">${ar}</span><span class="en">${en}</span></span><b><span class="ar">${fmtL(n, 'ar')}</span><span class="en">${fmtL(n, 'en')}</span></b></span>`;
      const el = document.createElement('div'); el.className = 'site-visits';
      el.innerHTML = row('👁 زيارات الموقع', '👁 Site visits', total) + row('🧪 زيارات المختبرات', '🧪 Lab visits', labs);
      copy.after(el);
    }
    await fill();
  }
  // any element marked data-visits="TOTAL" | "LABS" | "/thermo-lab/" … (used on the labs page); called again after a language switch
  async function fill() {
    for (const el of document.querySelectorAll('[data-visits]')) {
      const k = el.dataset.visits;
      el.textContent = fmt(k === 'TOTAL' ? await get('TOTAL') : k === 'LABS' ? await labsTotal() : await get(k));
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
  window.SiteStats = { get, labsTotal, fill };
})();
