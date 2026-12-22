// Omar Yousef — shared page behaviour: header/footer, language and theme, the line drawn under page titles, lists from data/*.js.
(() => {
  const root = document.body.dataset.root || '';
  const page = document.body.dataset.page || '';
  const D = window.SITE_DATA || {};
  const CONTACT = { email: 'yousef.omar@damascusuniversity.edu.sy', whatsapp: '963945250822', phone: '+963 945 250 822' };
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
  const $ = (s) => document.querySelector(s);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------------------------------------------------------- language and theme
  const setLang = (l) => { document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; store.set('lang', l); };
  setLang(store.get('lang') || document.documentElement.lang || 'ar');
  const theme = store.get('theme');
  if (theme) document.documentElement.dataset.theme = theme;
  const t = (ar, en) => `<span class="ar">${ar}</span><span class="en">${en}</span>`;
  const isAr = () => document.documentElement.lang === 'ar';

  // ---------------------------------------------------------------- header and footer
  const ICON = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  };
  // the OY hexagon; one slanted edge carries the colour of the line
  const logo = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 3h20l10 17-10 17H10L0 20z" fill="currentColor"/><path d="M13 9h14l7 11-7 11H13L6 20z" fill="var(--bg)"/><path d="M38.2 23.1 31 35.4" stroke="var(--trace)" stroke-width="3.2" stroke-linecap="round"/><text x="20" y="24.6" text-anchor="middle" font-family="IBM Plex Sans Arabic,Segoe UI,sans-serif" font-size="11" font-weight="700" fill="currentColor">OY</text></svg>`;
  const links = [
    ['index.html', 'home', 'الرئيسية', 'Home'],
    ['bac/', 'bac', 'بكالوريا', 'Baccalaureate'],
    ['cv.html', 'cv', 'السيرة الذاتية', 'CV'],
    ['lectures.html', 'lectures', 'المحاضرات والملفات', 'Lectures & files'],
    ['articles.html', 'articles', 'مقالات علمية وثقافية', 'Articles'],
    ['nanolab.html', 'nanolab', 'NanoLab', 'NanoLab'],
    ['labs.html', 'labs', 'المختبرات', 'Labs'],
  ];
  // ---------------------------------------------------------------- simulations menu (one place to add future labs)
  const SIMS = [
    { href: 'navier-stokes/', ar: 'محاكاة نافير-ستوكس', en: 'Navier–Stokes simulation', sar: 'ديناميكا الموائع التفاعلية', sen: 'Interactive fluid dynamics', ic: '<path d="M2 8c5 0 6 3 11 3s5-3 9-3M2 16c5 0 6-3 11-3s5 3 9 3"/><circle cx="7" cy="12" r="2"/>', c: '#00a6d6' },
    { href: 'em-lab/', ar: 'مختبر الكهرباء والمغناطيسية', en: 'Electricity & Magnetism Lab', sar: 'قوة لورنتز، الدارات، التحريض', sen: 'Lorentz force, circuits, induction', ic: '<ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(-30 12 12)"/><circle cx="12" cy="12" r="2.4"/>', c: '#f2b134' },
    { href: 'mechanics-lab/', ar: 'مختبر الميكانيك', en: 'Mechanics Lab', sar: 'النواسات، الرنين، المدارات، الفوضى', sen: 'Pendulums, resonance, orbits, chaos', ic: '<circle cx="12" cy="17" r="3.5"/><path d="M12 3v10.5M6 3h12"/>', c: '#1fb58f' },
    { href: 'thermo-lab/', ar: 'مختبر الترموديناميك', en: 'Thermodynamics Lab', sar: 'الغازات، المحركات، الإنتروبيا، شيطان ماكسويل', sen: 'Gases, engines, entropy, Maxwell’s demon', ic: '<path d="M10 4a2 2 0 014 0v10a4 4 0 11-4 0z"/><path d="M12 9v7"/>', c: '#ff7854' },
    { href: 'quantum-lab/', ar: 'مختبر ميكانيكا الكم', en: 'Quantum Mechanics Lab', sar: 'شرودنغر، النفق، الذرة، التشابك', sen: 'Schrödinger, tunnelling, atom, entanglement', ic: '<path d="M2 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0"/><path d="M2 19h20" opacity=".5"/>', c: '#b38cff' },
  ];
  // longer descriptions for the labs page
  const LABTXT = {
    'navier-stokes/': ['حل حيّ لمعادلات نافير-ستوكس: جريان حول العوائق، شارع فون كارمان للدوّامات، رقم رينولدز، والضغط والدوّامية.', 'A live solution of the Navier–Stokes equations: flow past obstacles, the von Kármán vortex street, the Reynolds number, pressure and vorticity.'],
    'em-lab/': ['الشحنات في الحقلين الكهربائي والمغناطيسي، منتقي السرعة ومطياف الكتلة والسيكلوترون، دارات RC وRL وRLC على راسم إشارة، تحريض فاراداي-لنز وظاهرة هول.', 'Charges in electric and magnetic fields, the velocity selector, mass spectrometer and cyclotron, RC, RL and RLC circuits on an oscilloscope, Faraday–Lenz induction and the Hall effect.'],
    'mechanics-lab/': ['النواسات بأنواعها، الاهتزاز القسري والرنين، المقذوفات مع مقاومة الهواء، الاحتكاك والتصادمات، الدوران والجيروسكوب، المدارات والفوضى.', 'Pendulums of every kind, forced oscillation and resonance, projectiles with air drag, friction and collisions, rotation and the gyroscope, orbits and chaos.'],
    'thermo-lab/': ['غاز من جزيئات تتصادم أمامك، العمليات الحرارية والمحركات، الإنتروبيا والحالات المجهرية، بولتزمان وإيزنغ، الانتشار، فيرمي وبوز، وشيطان ماكسويل.', 'A gas of molecules colliding before your eyes, thermal processes and engines, entropy and microstates, Boltzmann and Ising, diffusion, Fermi and Bose, and Maxwell’s demon.'],
    'quantum-lab/': ['التجارب المؤسسة لميكانيكا الكم، معادلة شرودنغر حيّة، النفق الكمومي، الحالات المقيّدة، مدارات ذرة الهيدروجين، الكيوبت ومتباينة بيل، والنقاط الكمومية.', 'The founding experiments of quantum mechanics, the Schrödinger equation live, tunnelling, bound states, hydrogen orbitals, the qubit and Bell’s inequality, and quantum dots.'],
  };
  const simItem = (s) => s.href
    ? `<a class="sim-it" role="menuitem" href="${root}${s.href}"><i style="--c:${s.c}"><svg viewBox="0 0 24 24" aria-hidden="true">${s.ic}</svg></i><span><b>${t(s.ar, s.en)}</b><small>${t(s.sar, s.sen)}</small></span></a>`
    : `<span class="sim-it off" role="menuitem" aria-disabled="true"><i style="--c:${s.c}"><svg viewBox="0 0 24 24" aria-hidden="true">${s.ic}</svg></i><span><b>${t(s.ar, s.en)}</b><small class="soon">${t(s.sar, s.sen)}</small></span></span>`;
  const simMenu = `<div class="sim-dd" id="simDD"><button class="sim-btn" id="simBtn" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="simMenu"><svg viewBox="0 0 24 24" class="sim-ic" aria-hidden="true"><path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 006 21h12a1.7 1.7 0 001.5-2.5L14 9V3"/><path d="M7.5 15h9"/></svg>${t('المحاكاة', 'Simulations')}<svg viewBox="0 0 24 24" class="caret" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div class="sim-menu" id="simMenu" role="menu">${SIMS.map(simItem).join('')}</div></div>`;

  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `<a class="skip" href="#main">${t('تخطَّ إلى المحتوى', 'Skip to content')}</a><div class="wrap">
    <a class="brand" href="${root}index.html">${logo}<span><b>${t('عمر يوسف', 'Omar Yousef')}</b><small>${t('فيزياء النانو', 'Nano-Physics')}</small></span></a>
    <nav class="nav" id="nav" aria-label="${isAr() ? 'الأقسام' : 'Sections'}">${links.map(([h, k, ar, en]) => `<a href="${root}${h}"${k === page ? ' aria-current="page"' : ''}>${t(ar, en)}</a>`).join('')}${simMenu}<span class="nav-ink" aria-hidden="true"></span></nav>
    <div class="tools">
      <button class="icon-btn" id="langBtn" type="button" aria-label="Language / اللغة">${t('EN', 'ع')}</button>
      <button class="icon-btn" id="themeBtn" type="button" aria-label="Theme / المظهر"></button>
      <button class="icon-btn menu-btn" id="menuBtn" type="button" aria-label="Menu / القائمة" aria-expanded="false" aria-controls="nav">${ICON.menu}</button>
    </div></div>`;
  document.body.prepend(header);
  const nav = $('#nav'), menuBtn = $('#menuBtn'), simDD = $('#simDD'), simBtn = $('#simBtn'), ink = nav.querySelector('.nav-ink');

  // keep the reader where they were when the language (and so the length of every text) changes
  function keepPlace(fn) {
    let el = document.elementFromPoint(innerWidth / 2, Math.min(innerHeight - 2, header.offsetHeight + 16));
    while (el && el !== document.body && (el.tagName === 'SPAN' || el.tagName === 'B' || el.classList.contains('ar') || el.classList.contains('en'))) el = el.parentElement;
    const top0 = el && scrollY > 0 ? el.getBoundingClientRect().top : null;
    fn();
    if (top0 !== null && el.isConnected) { const dy = el.getBoundingClientRect().top - top0; if (Math.abs(dy) > 1) scrollBy({ top: dy, behavior: 'instant' }); }
  }
  const dark = () => (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
  const themeIcon = () => { const b = $('#themeBtn'); b.innerHTML = dark() ? ICON.sun : ICON.moon; b.setAttribute('aria-pressed', dark()); };
  themeIcon();
  $('#themeBtn').onclick = () => { const n = dark() ? 'light' : 'dark'; document.documentElement.dataset.theme = n; store.set('theme', n); themeIcon(); dispatchEvent(new Event('oy:theme')); };
  $('#langBtn').onclick = () => {
    keepPlace(() => { setLang(isAr() ? 'en' : 'ar'); nav.setAttribute('aria-label', isAr() ? 'الأقسام' : 'Sections'); renderLists(); });
    inkTo(current, true); dispatchEvent(new Event('oy:lang'));
  };

  // the thin line under the menu: it rests under the current page and follows the pointer or the keyboard
  const current = nav.querySelector(':scope > a[aria-current="page"]');
  function inkTo(a, now) {
    if (!a || getComputedStyle(ink).display === 'none') { ink.style.opacity = 0; return; }
    const n = nav.getBoundingClientRect(), r = a.getBoundingClientRect();
    if (now) ink.style.transition = 'none';
    ink.style.width = Math.max(12, r.width - 20) + 'px'; ink.style.transform = `translateX(${(r.left - n.left + 10).toFixed(1)}px)`; ink.style.opacity = 1;
    if (now) requestAnimationFrame(() => requestAnimationFrame(() => { ink.style.transition = ''; }));
  }
  nav.querySelectorAll(':scope > a, .sim-btn').forEach((a) => { a.addEventListener('mouseenter', () => inkTo(a)); a.addEventListener('focus', () => inkTo(a)); });
  nav.addEventListener('mouseleave', () => inkTo(current));
  nav.addEventListener('focusout', (e) => { if (!nav.contains(e.relatedTarget)) inkTo(current); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => inkTo(current, true));
  inkTo(current, true);
  let rsz; addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(() => inkTo(current, true), 100); });

  // the header shrinks a little once the page scrolls (the space it takes in the page does not change),
  // and turns dark while a dark stage (.night) is right under it
  let hraf = 0;
  const compact = () => {
    hraf = 0; header.classList.toggle('compact', scrollY > 24);
    const under = document.elementFromPoint(innerWidth / 2, header.offsetHeight + 2);
    header.classList.toggle('over-night', !!(under && under.closest && under.closest('.night')));
  };
  addEventListener('scroll', () => { if (!hraf) hraf = requestAnimationFrame(compact); }, { passive: true }); compact();

  // menus: open with a click or the keyboard; close on Escape or a click outside, and give focus back to the button
  const closeSim = (focus) => { if (!simDD.classList.contains('open')) return; simDD.classList.remove('open'); simBtn.setAttribute('aria-expanded', 'false'); if (focus) simBtn.focus(); };
  const closeMenu = (focus) => { if (!nav.classList.contains('open')) return; nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); if (focus) menuBtn.focus(); };
  const simItems = () => [...simDD.querySelectorAll('a.sim-it')];
  simBtn.onclick = (e) => { e.stopPropagation(); const o = simDD.classList.toggle('open'); simBtn.setAttribute('aria-expanded', o); };
  simBtn.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); simDD.classList.add('open'); simBtn.setAttribute('aria-expanded', 'true'); simItems()[0]?.focus(); } });
  simDD.addEventListener('keydown', (e) => {
    const it = simItems(), i = it.indexOf(document.activeElement); if (i < 0) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); it[(i + 1) % it.length].focus(); } else if (e.key === 'ArrowUp') { e.preventDefault(); it[(i - 1 + it.length) % it.length].focus(); }
  });
  simDD.addEventListener('focusout', (e) => { if (!simDD.contains(e.relatedTarget) && !nav.classList.contains('open')) closeSim(false); });
  menuBtn.onclick = (e) => { e.stopPropagation(); const o = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', o); if (o) nav.querySelector('a')?.focus({ preventScroll: true }); };
  document.addEventListener('click', (e) => {
    if (!simDD.contains(e.target)) closeSim(false);
    if (nav.classList.contains('open') && !nav.contains(e.target) && !menuBtn.contains(e.target)) closeMenu(false);
  });
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (simDD.classList.contains('open')) closeSim(simDD.contains(document.activeElement) || document.activeElement === simBtn);
    else if (nav.classList.contains('open')) closeMenu(true);
  });

  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML = `<div class="wrap">
    <div><h4>${t('عمر يوسف', 'Omar Yousef')}</h4><p style="margin:0">${t('محاضر فيزياء وباحث دكتوراه في تقانة النانو وفيزياء النانو — جامعة دمشق.', 'Physics lecturer and PhD researcher in nanotechnology and nano-physics — Damascus University.')}</p></div>
    <div><h4>${t('الأقسام', 'Sections')}</h4><ul>${links.map(([h, , ar, en]) => `<li><a href="${root}${h}">${t(ar, en)}</a></li>`).join('')}${SIMS.filter((s) => s.href).map((s) => `<li><a href="${root}${s.href}">${t(s.ar, s.en)}</a></li>`).join('')}</ul></div>
    <div><h4>${t('تواصل', 'Contact')}</h4><ul>
      <li><a class="ltr" href="mailto:${CONTACT.email}">${CONTACT.email}</a></li>
      <li><a href="https://wa.me/${CONTACT.whatsapp}" rel="noopener">${t('واتساب', 'WhatsApp')} · <span class="ltr">${CONTACT.phone}</span></a></li>
      <li>${t('دمشق، سوريا', 'Damascus, Syria')}</li></ul></div>
    <div class="copy"><span>© ${new Date().getFullYear()} ${t('عمر يوسف', 'Omar Yousef')}</span><span>${t('مختبر المواد النانوية · جامعة دمشق', 'Nanomaterials Laboratory · Damascus University')}</span></div>
  </div>`;
  document.body.append(footer);

  // ---------------------------------------------------------------- the line under page titles: a motion that settles, drawn once
  document.querySelectorAll('[data-lattice]').forEach((host) => {
    let d = ''; for (let i = 0; i <= 90; i++) { const x = 4 + i * 5.6, u = i / 90, y = 45 - 30 * Math.exp(-3.2 * u) * Math.sin(5.5 * 6.2832 * u); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    host.insertAdjacentHTML('beforeend', `<svg class="trace" viewBox="0 0 520 90" preserveAspectRatio="xMaxYMid meet" aria-hidden="true"><path d="${d}"/><circle cx="508" cy="45" r="4.5"/></svg>`);
    const p = host.querySelector('.trace path');
    if (!still && p.animate) { const len = p.getTotalLength(); p.style.strokeDasharray = len; p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 450, easing: 'cubic-bezier(.3,.6,.3,1)' }); }
  });

  // ---------------------------------------------------------------- lists from data files
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const L = (o, k) => (isAr() ? o[`${k}_ar`] || o[`${k}_en`] : o[`${k}_en`] || o[`${k}_ar`]) || '';
  const fmtDate = (s) => { if (!s) return ''; const d = new Date(s); return isNaN(d) ? esc(s) : d.toLocaleDateString(isAr() ? 'ar-SY' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' }); };
  const TYPE = { lecture: ['محاضرة', 'Lecture', ''], slides: ['عرض', 'Slides', 'slides'], notes: ['ملاحظات', 'Notes', 'notes'], exam: ['أسئلة', 'Exam', ''], file: ['ملف', 'File', 'notes'] };
  const courseName = (id) => { const c = (D.courses || []).find((x) => x.id === id); return c ? L(c, 'title') : ''; };

  function fileRow(f) {
    const ty = TYPE[f.type] || TYPE.file;
    const ar = isAr();
    return `<article class="file-row"><div class="badge ${ty[2]}">PDF</div><div>
      <h3>${esc(L(f, 'title'))}</h3>${L(f, 'desc') ? `<p>${esc(L(f, 'desc'))}</p>` : ''}
      <div class="meta"><span class="chip">${ar ? ty[0] : ty[1]}</span>${f.course ? `<span class="chip teal">${esc(courseName(f.course))}</span>` : ''}${f.date ? `<span class="chip gold">${fmtDate(f.date)}</span>` : ''}</div></div>
      <a class="btn outline" href="${root}${esc(f.file)}" target="_blank" rel="noopener">${ar ? 'فتح / تنزيل' : 'Open / download'}</a></article>`;
  }
  // each article gets its own trace: a motion that settles, different for every article
  const coverSvg = (seed) => {
    let s = 0; for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const f = 2 + rnd() * 3, k = 1 + rnd() * 2.2, ph = rnd() * 6.28, y = (u) => 75 - 32 * Math.exp(-k * u) * Math.sin(f * 6.2832 * u + ph);
    let d = ''; for (let i = 0; i <= 70; i++) d += (i ? 'L' : 'M') + (20 + i * 4).toFixed(1) + ' ' + y(i / 70).toFixed(1);
    // stretched to the card, while the strokes keep their width and the end mark stays round (a dot made of a round cap)
    return `<svg viewBox="0 0 320 150" preserveAspectRatio="none" aria-hidden="true"><path class="ax" d="M20 75H300"/><path class="tr" d="${d}"/><path class="mk" d="M300 ${y(1).toFixed(1)}h.01"/></svg>`;
  };
  function articleCard(a) {
    const ar = isAr();
    const cat = a.category === 'culture' ? (ar ? 'ثقافي' : 'Culture') : (ar ? 'علمي' : 'Science');
    return `<a class="card link article-card" href="${root}articles/${esc(a.slug)}.html"><div class="cover">${coverSvg(a.slug)}</div>
      <span class="meta"><span class="chip ${a.category === 'culture' ? 'coral' : ''}">${cat}</span> <time datetime="${esc(a.date)}">${fmtDate(a.date)}</time></span>
      <h3>${esc(L(a, 'title'))}</h3><p>${esc(L(a, 'summary'))}</p></a>`;
  }
  const empty = (ar, en, extra = '') => `<div class="empty">${isAr() ? ar : en}${extra}</div>`;
  const byDate = (a, b) => String(b.date || '').localeCompare(String(a.date || ''));

  function renderLists() {
    const lec = document.getElementById('lectureList');
    if (lec) {
      const qi = document.getElementById('lecQ'), sel = document.getElementById('lecCourse');
      const q = (qi?.value || '').trim().toLowerCase(), course = sel?.value || '', filtered = !!(q || course);
      const all = D.lectures || [];
      const items = all.filter((f) => (!course || f.course === course) && (!q || `${f.title_ar} ${f.title_en} ${f.desc_ar} ${f.desc_en}`.toLowerCase().includes(q))).sort(byDate);
      lec.innerHTML = items.length ? items.map(fileRow).join('')
        : filtered ? empty('لا توجد محاضرات مطابقة لهذا البحث.', 'No lectures match this search.', `<br><button class="btn ghost" type="button" data-clear>${isAr() ? 'امسح البحث' : 'Clear the search'}</button>`)
          : empty('لا توجد ملفات مطابقة بعد — تُضاف المحاضرات تباعاً.', 'No matching files yet — lectures are being added.');
      if (sel) { const v = sel.value; sel.innerHTML = `<option value="">${isAr() ? 'كل المقررات' : 'All courses'}</option>` + (D.courses || []).map((c) => `<option value="${esc(c.id)}">${esc(L(c, 'title'))}</option>`).join(''); sel.value = v; }
      const cnt = document.getElementById('lecCount'); if (cnt) cnt.textContent = `${isAr() ? 'النتائج' : 'Results'}: ${items.length}${filtered ? ` / ${all.length}` : ''}`;
      const clr = document.getElementById('lecClear'); if (clr) clr.hidden = !filtered;
    }
    const docs = document.getElementById('docList');
    if (docs) docs.innerHTML = (D.documents || []).length ? D.documents.slice().sort(byDate).map(fileRow).join('') : empty('لا توجد ملفات بعد.', 'No files yet.');
    const courses = document.getElementById('courseCards');
    if (courses) courses.innerHTML = (D.courses || []).map((c) => { const n = (D.lectures || []).filter((f) => f.course === c.id).length; return `<div class="card"><span class="chip ${n ? 'teal' : ''}">${n} ${isAr() ? 'ملف' : n === 1 ? 'file' : 'files'}</span><h3>${esc(L(c, 'title'))}</h3><p>${esc(L(c, 'desc'))}</p></div>`; }).join('');
    const arts = document.getElementById('articleList');
    if (arts) {
      const cat = document.getElementById('artCat')?.value || '';
      const items = (D.articles || []).filter((a) => !cat || a.category === cat).sort(byDate);
      arts.innerHTML = items.length ? items.map(articleCard).join('') : empty('لا توجد مقالات في هذا القسم بعد.', 'No articles in this section yet.');
    }
    const latest = document.getElementById('latestArticles');
    if (latest) latest.innerHTML = (D.articles || []).slice().sort(byDate).slice(0, 3).map(articleCard).join('');
    const labCards = document.getElementById('labCards');
    if (labCards) labCards.innerHTML = SIMS.filter((s) => s.href).map((s) => { const d = LABTXT[s.href] || [s.sar, s.sen]; return `<a class="lab-row" href="${root}${s.href}" style="--c:${s.c}">
      <i class="lab-ic"><svg viewBox="0 0 24 24" aria-hidden="true">${s.ic}</svg></i><div><h3>${t(s.ar, s.en)}</h3><p>${t(d[0], d[1])}</p></div>
      <div class="side"><span class="go">${t('افتح المختبر ←', 'Open the lab →')}</span><span class="vis"><b data-visits="/${s.href}">—</b> ${t('زيارة', 'visits')}</span></div></a>`; }).join('');
    if (window.SiteStats) window.SiteStats.fill();
    const latestFiles = document.getElementById('latestFiles');
    if (latestFiles) { const all = [...(D.lectures || []), ...(D.documents || [])].sort(byDate).slice(0, 3); latestFiles.innerHTML = all.length ? all.map(fileRow).join('') : ''; }
  }
  ['lecQ', 'lecCourse', 'artCat'].forEach((id) => document.getElementById(id)?.addEventListener('input', renderLists));
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-clear], #lecClear')) return;
    const qi = document.getElementById('lecQ'), sel = document.getElementById('lecCourse');
    if (qi) qi.value = ''; if (sel) sel.value = ''; renderLists(); qi?.focus();
  });
  renderLists();

  // ---------------------------------------------------------------- motion: things appear as they come into view
  const NS = 'http://www.w3.org/2000/svg', html = document.documentElement;
  if (!still && 'IntersectionObserver' in window) html.classList.add('motion');
  const RV = '.section-title, .about .two-col > *, .card, .focus li, .facts > div, .file-row, .lab-scene, .nb, .cta, .entry, .lab-row, .shots figure, .steps li, .article .body > *';
  if (html.classList.contains('motion')) {
    const ob = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('shown'); ob.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.kicker, .eyebrow').forEach((k) => ob.observe(k));
    document.querySelectorAll(RV).forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight * 0.9) return;          // what is already on screen stays put
      const sib = [...el.parentElement.children].filter((x) => x.matches(RV));
      el.style.setProperty('--d', (Math.max(0, sib.indexOf(el)) % 6) * 70 + 'ms'); el.classList.add('rv'); ob.observe(el);
    });
  }

  // ---------------------------------------------------------------- the thread in the margin (wide screens)
  (() => {
    const main = document.querySelector('main'); if (!main) return;
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'thread'); svg.setAttribute('aria-hidden', 'true'); main.append(svg);
    let pts = [], lens = [], total = 0, anchors = [], top0 = 0, raf = 0, path = null, dots = [];
    function build() {
      const ks = [...main.querySelectorAll('.kicker')].filter((k) => k.getClientRects().length);
      if (innerWidth < 1300 || ks.length < 2) { svg.style.display = 'none'; total = 0; return; }
      svg.style.display = '';
      const m = main.getBoundingClientRect(); top0 = m.top + scrollY;
      const w = (ks[0].closest('.wrap') || main).getBoundingClientRect();
      const x0 = html.dir === 'rtl' ? (w.right + m.right) / 2 - m.left : (m.left + w.left) / 2 - m.left;
      anchors = ks.map((k) => { const r = k.getBoundingClientRect(); return r.top + r.height / 2 + scrollY - top0; });
      pts = [];
      anchors.forEach((y0, i) => {                                       // after each mark: a swing that dies away (a damped oscillation)
        const y1 = anchors[i + 1] ?? y0, sg = i % 2 ? 1 : -1;
        for (let y = y0; y < y1; y += 4) { const s = y - y0; pts.push([x0 + sg * 18 * Math.exp(-s / 120) * Math.sin(s / 24), y]); }
      });
      pts.push([x0, anchors[anchors.length - 1]]);
      lens = [0]; for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      total = lens[lens.length - 1];
      svg.setAttribute('width', Math.round(m.width)); svg.setAttribute('height', Math.round(anchors[anchors.length - 1] + 12));   // ends at the last mark: never makes the page longer
      svg.innerHTML = `<path d="M${pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}"/>` + anchors.map((y) => `<circle cx="${x0.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5"/>`).join('');
      path = svg.querySelector('path'); dots = [...svg.querySelectorAll('circle')];
      path.style.strokeDasharray = total + 'px'; update();
    }
    function update() {
      raf = 0; if (!total) return;
      const y = still ? Infinity : scrollY + innerHeight * 0.6 - top0;
      let lo = 0, hi = pts.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (pts[mid][1] < y) lo = mid + 1; else hi = mid; }
      path.style.strokeDashoffset = (total - (y >= pts[pts.length - 1][1] ? total : lens[lo])) + 'px';
      dots.forEach((d, i) => d.classList.toggle('on', anchors[i] <= y));
    }
    let bt; const later = () => { clearTimeout(bt); bt = setTimeout(build, 150); };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    addEventListener('resize', later); addEventListener('oy:lang', later);
    if (window.ResizeObserver) new ResizeObserver(later).observe(main);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(later);
    build();
  })();

  // ---------------------------------------------------------------- a soft light under the pointer on cards (mouse only)
  const SPOT = '.card, .phd, .act, .file-row, .nb';
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !e.target.closest) return; const el = e.target.closest(SPOT); if (!el) return;
    const r = el.getBoundingClientRect(); el.style.setProperty('--mx', Math.round(e.clientX - r.left) + 'px'); el.style.setProperty('--my', Math.round(e.clientY - r.top) + 'px');
  }, { passive: true });
  document.addEventListener('pointerout', (e) => {
    const el = e.target.closest && e.target.closest(SPOT); if (el && !el.contains(e.relatedTarget)) { el.style.removeProperty('--mx'); el.style.removeProperty('--my'); }
  });

  // ---------------------------------------------------------------- reading progress, only on long articles
  const art = document.querySelector('article.article');
  if (art) {
    const bar = document.createElement('div'); bar.className = 'read-prog'; bar.setAttribute('aria-hidden', 'true'); document.body.append(bar);
    const upd = () => {
      const long = art.offsetHeight > innerHeight * 2; bar.hidden = !long; if (!long) return;
      const r = art.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      bar.style.transform = `scaleX(${p.toFixed(4)})`;
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }

  // ---------------------------------------------------------------- visit counter (one file for every page: assets/js/stats.js)
  const st = document.createElement('script'); st.src = `${root}assets/js/stats.js`; st.defer = true; document.body.append(st);

  // ---------------------------------------------------------------- screenshot lightbox
  const lb = document.createElement('div');
  lb.className = 'lightbox'; lb.innerHTML = '<img alt="">';
  lb.onclick = () => lb.classList.remove('open');
  document.body.append(lb);
  document.querySelectorAll('.shots figure').forEach((f) => {
    f.tabIndex = 0; f.setAttribute('role', 'button');
    const open = () => { const i = f.querySelector('img'); lb.firstChild.src = i.src; lb.firstChild.alt = i.alt; lb.classList.add('open'); };
    f.addEventListener('click', open); f.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') lb.classList.remove('open'); });
})();
