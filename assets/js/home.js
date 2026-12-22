// Omar Yousef — home page: the pendulum beside the photo, the research notebook, the five-lab index.
// Everything here only adds to the page: without this file every link, text and image is already there.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t = (ar, en) => `<span class="ar">${ar}</span><span class="en">${en}</span>`;
  // colours are read where the drawing sits (the hero is a dark stage in both themes)
  const css = (n) => getComputedStyle(document.getElementById('pendCv') || document.documentElement).getPropertyValue(n).trim();
  const rtl = () => document.documentElement.dir === 'rtl';
  const NS = 'http://www.w3.org/2000/svg';
  let seen = false; try { seen = sessionStorage.getItem('oyIntro') === '1'; } catch { /* private mode */ }
  const markSeen = () => { try { sessionStorage.setItem('oyIntro', '1'); } catch { /* */ } };

  // ================================================================ 1. the pendulum
  // Small-angle model: θ'' = −(g/L)θ − (2L'/L + γ)θ'. The bob and the pen on the strip are drawn from the same θ:
  // x = L·sin θ. The strip moves down at a steady speed; its lines are one second of model time apart.
  const P = (() => {
    const cv = $('#pendCv'); if (!cv) return null;
    const ctx = cv.getContext('2d'), g = 9.81, PIVOT = 16, V = 42; // V: strip speed, px per second
    let W = 0, H = 0, s = 1, cx = 0;
    let L = 0.5, Lfrom = 0.5, Lto = 0.5, Lt0 = -1, LDUR = 0.6;
    let th = 0, om = 0, gam = 0.2, simT = 0, running = false, mode = 'exp', raf = 0, last = 0, onScreen = true;
    const trail = [];
    const now = () => performance.now() / 1000;
    const Lat = (x) => { const u = Math.min(1, Math.max(0, (x - Lt0) / LDUR)); return Lfrom + (Lto - Lfrom) * u * u * (3 - 2 * u); };
    const dLat = (x) => { const u = (x - Lt0) / LDUR; return u <= 0 || u >= 1 ? 0 : (Lto - Lfrom) * 6 * u * (1 - u) / LDUR; };
    const period = (l) => 2 * Math.PI * Math.sqrt(l / g);
    function fit() {
      const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
      s = Math.min((H - PIVOT - 30) * 0.66, W * 0.62); cx = W / 2; draw();
    }
    function rk(h, l, dl) {
      const f = (a, w) => [w, -(g / l) * a - (2 * dl / l + gam) * w];
      const k1 = f(th, om), k2 = f(th + h / 2 * k1[0], om + h / 2 * k1[1]), k3 = f(th + h / 2 * k2[0], om + h / 2 * k2[1]), k4 = f(th + h * k3[0], om + h * k3[1]);
      th += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); om += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    }
    const bob = () => ({ x: cx + s * L * Math.sin(th), y: PIVOT + s * L * Math.cos(th) });
    function draw() {
      if (!W) return;
      const ink = css('--ink'), tr = css('--trace'), line = css('--line'), paper = css('--surface-2'), mute = css('--muted');
      ctx.clearRect(0, 0, W, H);
      if (still) return drawStill(ink, tr, line, paper, mute);
      const sw = Math.min(W - 16, s * 0.9), sx = cx - sw / 2;
      ctx.fillStyle = paper; ctx.fillRect(sx, PIVOT + 10, sw, H - PIVOT - 10);
      ctx.strokeStyle = line; ctx.lineWidth = 1;                       // one line per second of model time
      for (let k = Math.floor(simT); k > simT - (H / V) - 1; k--) { const y = PIVOT + 10 + (simT - k) * V; if (y > PIVOT + 10 && y < H) { ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(sx + sw, y); ctx.stroke(); } }
      if (trail.length > 1) {                                           // the trace: where the pen touched the moving strip
        ctx.strokeStyle = tr; ctx.lineWidth = 2; ctx.lineJoin = ctx.lineCap = 'round'; ctx.beginPath();
        trail.forEach((p, i) => { const y = p.y + (simT - p.t) * V; i ? ctx.lineTo(p.x, y) : ctx.moveTo(p.x, y); }); ctx.stroke();
      }
      const b = bob();
      ctx.strokeStyle = ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx - 22, PIVOT); ctx.lineTo(cx + 22, PIVOT); ctx.stroke();
      ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx, PIVOT); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, 7); ctx.fill();
      ctx.fillStyle = tr; ctx.beginPath(); ctx.arc(b.x, b.y, 2.6, 0, 7); ctx.fill();
      ctx.fillStyle = tr; ctx.beginPath(); ctx.arc(cx, PIVOT, 3.5, 0, 7); ctx.fill();
    }
    function drawStill(ink, tr, line, paper, mute) {                    // two strings at rest, and the two traces side by side
      [[0.5, W * 0.28], [1.0, W * 0.72]].forEach(([l, x0]) => {
        const sel = Math.abs(l - Lto) < 1e-6, k = Math.min(s, H * 0.5), by = PIVOT + k * l * 0.55, sw = W * 0.36;
        ctx.fillStyle = paper; ctx.fillRect(x0 - sw / 2, by + 12, sw, H - by - 12);
        ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 - 16, PIVOT); ctx.lineTo(x0 + 16, PIVOT); ctx.stroke();
        ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x0, PIVOT); ctx.lineTo(x0, by); ctx.stroke();
        ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(x0, by, 7, 0, 7); ctx.fill();
        ctx.strokeStyle = sel ? tr : mute; ctx.lineWidth = sel ? 2.2 : 1.5; ctx.beginPath();
        const T = period(l), A = sw * 0.32;
        for (let y = by + 12; y < H; y += 2) { const tt = (y - by - 12) / V, x = x0 + A * Math.sin(2 * Math.PI * tt / T); y === by + 12 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        ctx.stroke();
        ctx.fillStyle = sel ? tr : mute; ctx.font = '600 12px ui-monospace, Consolas, monospace'; ctx.direction = 'ltr'; ctx.textAlign = 'left'; ctx.fillText(l.toFixed(1) + ' m', x0 + 13, by + 4);
      });
    }
    function frame() {
      raf = 0; const tn = now(), dt = Math.min(0.033, tn - (last || tn)); last = tn;
      const l0 = Lat(tn), dl = dLat(tn); L = l0;
      if (running && dt > 0) {
        const n = 8, h = dt / n; for (let i = 0; i < n; i++) rk(h, l0, dl);
        simT += dt; const b = bob(); trail.push({ t: simT, x: b.x, y: b.y });
        while (trail.length && trail[0].y + (simT - trail[0].t) * V > H + 20) trail.shift();
        if (Math.abs(th) < 0.003 && Math.abs(om) < 0.01) { th = 0; om = 0; stop(); if (mode === 'intro') showReplay(); }
      }
      draw();
      if (onScreen && !document.hidden && (running || tn < Lt0 + LDUR)) raf = requestAnimationFrame(frame); else last = 0;
    }
    const loop = () => { if (!raf && !still) { last = 0; raf = requestAnimationFrame(frame); } };
    const runBtn = $('#expRun'), lbl = runBtn && runBtn.querySelector('.lbl');
    function setRunUi() { if (!runBtn) return; runBtn.setAttribute('aria-pressed', running); lbl.innerHTML = running ? t('أوقف', 'Stop') : t('ابدأ', 'Start');
      runBtn.firstElementChild.innerHTML = running ? '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>' : '<path d="M7 4.5v15l13-7.5z"/>'; }
    function stop() { running = false; setRunUi(); }
    function push(th0, damp, m) { mode = m; gam = damp; if (Math.abs(th) < 0.01 && Math.abs(om) < 0.02) om = th0 * Math.sqrt(g / L); running = true; setRunUi(); loop(); }
    function setL(l) {
      const tn = now(); Lfrom = Lat(tn); Lto = l; Lt0 = tn; readout();
      if (still) { L = l; draw(); dispatchEvent(new Event('oy:pivot')); } else loop();
    }
    function readout() {
      const T = period(Lto);
      $('#expT').innerHTML = `${t('الدور', 'Period')} <bdi dir="ltr">T = 2π√(L/g)</bdi><br><bdi dir="ltr"><b>L = ${Lto.toFixed(2)} m → T ≈ ${T.toFixed(2)} s</b></bdi>`;
    }
    function reset() { stop(); th = 0; om = 0; trail.length = 0; simT = 0; draw(); }
    $$('input[name="pl"]').forEach((r) => r.addEventListener('change', () => r.checked && setL(+r.value)));
    runBtn?.addEventListener('click', () => { if (running) { stop(); } else push(0.25, 0.18, 'exp'); });
    $('#expReset')?.addEventListener('click', reset);
    new ResizeObserver(() => fit()).observe(cv);
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { onScreen = es[0].isIntersecting; if (onScreen && running) loop(); }).observe(cv);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && running) loop(); });
    addEventListener('oy:theme', draw);
    const sel = $('input[name="pl"]:checked'); if (sel) { L = Lfrom = Lto = +sel.value; }
    readout(); fit();
    if (still) {
      $('#expCtl').hidden = true; const st = $('#expStill'); st.hidden = false;
      st.innerHTML = `${t('الخيط الأطول يعطي دوراً أطول. في الزوايا الصغيرة', 'A longer string gives a longer period. For small angles')} <bdi dir="ltr">T = 2π√(L/g)</bdi>${t('، فإطالة الخيط من', ', so lengthening the string from')} <bdi dir="ltr">0.5 m</bdi> ${t('إلى', 'to')} <bdi dir="ltr">1.0 m</bdi> ${t('تزيد الدور من', 'raises the period from')} <bdi dir="ltr">${period(0.5).toFixed(2)} s</bdi> ${t('إلى', 'to')} <bdi dir="ltr">${period(1).toFixed(2)} s</bdi>.`;
    }
    // in the still drawing the line ends at the pendulum that is selected
    return { push, reset, fit, draw, get pivot() { return { x: still ? W * (Lto > 0.75 ? 0.72 : 0.28) : cx, y: PIVOT }; } };
  })();

  // ---------------------------------------------------------------- the pen line from the corner of the photo to the pivot
  const fig = $('#heroFig'), portrait = fig && $('.portrait', fig), pen = document.createElementNS(NS, 'svg');
  let penPath, penDot;
  if (fig && P) {
    pen.setAttribute('class', 'pen'); pen.setAttribute('aria-hidden', 'true');
    pen.innerHTML = '<path/><circle r="3.5"/>'; penPath = pen.firstChild; penDot = pen.lastChild; fig.append(pen);
  }
  function placePen() {
    if (!penPath || getComputedStyle(pen).display === 'none') return 0;
    const F = fig.getBoundingClientRect(), Q = portrait.getBoundingClientRect(), C = $('#pendCv').getBoundingClientRect();
    // from the middle of the straight cut on the photo (see .portrait in site.css) to the pivot of the pendulum
    const x0 = (rtl() ? Q.left + Q.width * 0.8037 : Q.right - Q.width * 0.8037) - F.left, y0 = Q.top + Q.height * 0.6754 - F.top;
    const x1 = C.left + P.pivot.x - F.left, y1 = C.top + P.pivot.y - F.top, dy = y1 - y0;
    penPath.setAttribute('d', `M${x0.toFixed(1)} ${y0.toFixed(1)}C${x0.toFixed(1)} ${(y0 + dy * 0.6).toFixed(1)} ${x1.toFixed(1)} ${(y1 - dy * 0.55).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`);
    penDot.setAttribute('cx', x1.toFixed(1)); penDot.setAttribute('cy', y1.toFixed(1));
    return penPath.getTotalLength();
  }
  function drawPen(animate) {
    const len = placePen(); if (!len) return;
    penPath.style.strokeDasharray = len + 'px'; penPath.style.strokeDashoffset = '0px'; penDot.style.opacity = 1;
    if (animate && penPath.animate) {
      penPath.animate([{ strokeDashoffset: len + 'px' }, { strokeDashoffset: '0px' }], { duration: 350, easing: 'cubic-bezier(.3,.6,.3,1)' });
      penDot.animate([{ opacity: 0 }, { opacity: 0, offset: .85 }, { opacity: 1 }], { duration: 350 });
    }
  }
  let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => drawPen(false), 120); });
  addEventListener('oy:lang', () => requestAnimationFrame(() => drawPen(false)));
  addEventListener('oy:pivot', () => drawPen(false));

  // ---------------------------------------------------------------- a glowing point draws one wave under the teaching button
  function glint(btn) {
    if (!btn || !btn.getClientRects().length) return;
    const w = btn.offsetWidth, h = btn.offsetHeight, svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'glint'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('viewBox', `0 0 ${w + 3} ${h + 3}`);
    const y = h + 5, a = 3.2, x0 = 16, x1 = w - 16, L = x1 - x0;
    const d = `M${x0} ${y}C${x0 + L * .18} ${y - a * 1.4} ${x0 + L * .32} ${y - a * 1.4} ${x0 + L * .5} ${y}S${x0 + L * .82} ${y + a * 1.4} ${x1} ${y}`;
    svg.innerHTML = `<g${rtl() ? ` transform="translate(${w + 3} 0) scale(-1 1)"` : ''}><path d="${d}" fill="none" stroke="var(--trace)" stroke-width="2" stroke-linecap="round"/><circle r="3" fill="var(--trace)" style="filter:drop-shadow(0 0 4px var(--trace))"/></g>`;
    btn.append(svg);
    const p = svg.querySelector('path'), c = svg.querySelector('circle'), len = p.getTotalLength(); p.style.strokeDasharray = len + 'px'; p.style.strokeDashoffset = len + 'px';
    let t0 = 0;
    const step = (tn) => {
      if (!t0) t0 = tn;
      const u = Math.min(1, (tn - t0) / 750), pt = p.getPointAtLength(len * u);
      p.style.strokeDashoffset = (len * (1 - u)) + 'px'; c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y);
      if (u < 1) requestAnimationFrame(step); else svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = () => svg.remove();
    };
    requestAnimationFrame(step);
  }

  // ---------------------------------------------------------------- the intro: once per visit, with a replay button
  const replay = $('#replay');
  function showReplay() { if (replay && !still) replay.hidden = false; }
  function intro(first) {
    if (!P) return;
    P.reset(); drawPen(true);
    if (first) glint($('#actTeach'));
    setTimeout(() => P.push(0.3, 1.25, 'intro'), 350);
  }
  replay?.addEventListener('click', () => { replay.hidden = true; intro(false); });
  if (P) {
    // starts at once (the text is already there in the fallback font); the line is placed again when the web font arrives
    requestAnimationFrame(() => { drawPen(false); if (still) return; if (!seen) { markSeen(); intro(true); } else showReplay(); });
    if (document.fonts) document.fonts.ready.then(() => requestAnimationFrame(() => drawPen(false)));
    if (window.ResizeObserver && fig.getClientRects().length) new ResizeObserver(() => { clearTimeout(rs); rs = setTimeout(() => drawPen(false), 80); }).observe(fig);
  }

  // ================================================================ 1b. the field behind the name
  // A uniform field plus a source at the photo (the photo is a "charge"): the lines part around it as flow parts around a
  // Rankine body. The pointer is a small sink that draws the lines towards it. Tracers move along E/|E|.
  (() => {
    const hero = $('.hero.night'), photo = hero && $('.portrait', hero), nameEl = $('#heroName'); if (!hero || !photo) return;
    const cv = document.createElement('canvas'); cv.className = 'field'; cv.setAttribute('aria-hidden', 'true'); hero.prepend(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, P = [], src = { x: 0, y: 0, q: 1 }, sink = { x: -999, y: -999, tx: -999, ty: -999, k: 0, on: false }, dir = 1, E0 = 1, bg = '#0B1922', raf = 0, last = 0, onScreen = true;
    const hexA = (hex, a) => { const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
    function geo() {
      const r = hero.getBoundingClientRect(), q = photo.getBoundingClientRect(), t = nameEl.getBoundingClientRect();
      src.x = q.left - r.left + q.width / 2; src.y = q.top - r.top + q.height / 2;
      dir = (q.left + q.width / 2) < (t.left + t.width / 2) ? -1 : 1;               // the field runs from the name towards the photo and on
      src.q = E0 * Math.max(40, q.width * 0.62);                                     // the lines part at about the edge of the photo
    }
    function field(x, y) {
      let ex = dir * E0, ey = 0;
      let dx = x - src.x, dy = y - src.y, r2 = dx * dx + dy * dy + 60; ex += src.q * dx / r2; ey += src.q * dy / r2;
      if (sink.k > 0.01) { dx = x - sink.x; dy = y - sink.y; r2 = dx * dx + dy * dy + 400; const q = -sink.k * src.q * 0.7; ex += q * dx / r2; ey += q * dy / r2; }
      return [ex, ey];
    }
    function spawn(p, anywhere) {
      if (Math.random() < 0.22) { const a = Math.random() * 6.2832, rr = photo.offsetWidth * 0.52; p.x = src.x + rr * Math.cos(a); p.y = src.y + rr * Math.sin(a); }
      else { p.x = anywhere ? Math.random() * W : (dir > 0 ? -4 : W + 4); p.y = Math.random() * H; }
      p.px = p.x; p.py = p.y; p.life = 4 + Math.random() * 9; p.c = Math.random() < 0.09 ? 1 : 0; return p;
    }
    function step(dt) {
      const v = 46;
      for (const p of P) {
        p.px = p.x; p.py = p.y; const [ex, ey] = field(p.x, p.y), n = Math.hypot(ex, ey) || 1;
        p.x += v * ex / n * dt; p.y += v * ey / n * dt; p.life -= dt;
        const sx = p.x - sink.x, sy = p.y - sink.y;
        if (p.life < 0 || p.x < -10 || p.x > W + 10 || p.y < -10 || p.y > H + 10 || (sink.k > 0.3 && sx * sx + sy * sy < 120)) spawn(p, false);
      }
    }
    function draw() {
      ctx.fillStyle = hexA(bg, 0.085); ctx.fillRect(0, 0, W, H); ctx.lineWidth = 1.1; ctx.lineCap = 'round';
      for (const c of [0, 1]) {
        ctx.strokeStyle = c ? 'rgba(255,170,118,.55)' : 'rgba(120,228,210,.20)'; ctx.beginPath();
        for (const p of P) if (p.c === c && Math.abs(p.x - p.px) < 20) { ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); }
        ctx.stroke();
      }
    }
    function lines() {                                                               // reduced motion: the same field, drawn once as lines
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(120,228,210,.22)';
      const n = Math.round(H / 26);
      for (let i = 0; i <= n; i++) {
        let x = dir > 0 ? 0 : W, y = (i + 0.5) * H / (n + 1); ctx.beginPath(); ctx.moveTo(x, y);
        for (let k = 0; k < 900; k++) { const [ex, ey] = field(x, y), m = Math.hypot(ex, ey) || 1; x += 3 * ex / m; y += 3 * ey / m; if (x < -5 || x > W + 5 || y < -5 || y > H + 5) break; ctx.lineTo(x, y); }
        ctx.stroke();
      }
    }
    function fit() {
      const d = Math.min(1.5, devicePixelRatio || 1); W = hero.clientWidth; H = hero.clientHeight; if (!W || !H) return;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
      bg = getComputedStyle(hero).getPropertyValue('--bg').trim() || bg; geo();
      if (still) return lines();
      P = Array.from({ length: Math.round(Math.min(560, W * H / 2300)) }, () => spawn({}, true));
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { step(1 / 30); draw(); }
    }
    function frame(now) {
      raf = 0; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      sink.k += ((sink.on ? 1 : 0) - sink.k) * Math.min(1, dt * 3); sink.x += (sink.tx - sink.x) * Math.min(1, dt * 6); sink.y += (sink.ty - sink.y) * Math.min(1, dt * 6);
      if (dt > 0) { step(dt); draw(); }
      if (onScreen && !document.hidden) raf = requestAnimationFrame(frame); else last = 0;
    }
    const play = () => { if (!still && !raf && onScreen && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return; const r = hero.getBoundingClientRect(); sink.tx = e.clientX - r.left; sink.ty = e.clientY - r.top;
      if (!sink.on) { sink.x = sink.tx; sink.y = sink.ty; } sink.on = true;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { sink.on = false; });
    let ft; const refit = () => { clearTimeout(ft); ft = setTimeout(fit, 150); };
    new ResizeObserver(refit).observe(hero);
    addEventListener('oy:lang', refit); addEventListener('oy:theme', refit);
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { onScreen = es[0].isIntersecting; play(); }).observe(hero);
    document.addEventListener('visibilitychange', play);
    fit(); play();
  })();

  // ================================================================ 2. the research notebook (tabs)
  const tabs = $$('#nb [role="tab"]');
  function pick(i, focus) {
    tabs.forEach((b, k) => { const on = k === i; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = !on; });
    if (focus) tabs[i].focus();
  }
  if (tabs.length) {
    pick(0);
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => pick(i));
      b.addEventListener('keydown', (e) => {
        const n = tabs.length, back = rtl() ? 'ArrowRight' : 'ArrowLeft', fwd = rtl() ? 'ArrowLeft' : 'ArrowRight';
        const k = { [fwd]: i + 1, ArrowDown: i + 1, [back]: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
        if (k === undefined) return; e.preventDefault(); pick((k + n) % n, true);
      });
    });
  }

  // ================================================================ 3. the five labs: an index, one preview at a time
  const scene = $('#labScene');
  if (scene) {
    const view = $('#labView'), items = $$('.lab-it', scene), panels = $$('.lab-panel', view), eng = {};
    const IDS = { 'navier-stokes': 'ns', 'em-lab': 'em', 'quantum-lab': 'qm', 'mechanics-lab': 'mc', 'thermo-lab': 'th' };
    const narrow = matchMedia('(max-width: 960px)');
    let active = 'ns', loaded = false, loading = null, inView = false;
    const load = () => loading || (loading = new Promise((res) => {
      const s = document.createElement('script'); s.src = 'assets/js/previews.js'; s.onload = () => { loaded = true; res(); run(); }; s.onerror = res; document.body.append(s);
    }));
    const ensure = (k) => { if (!loaded || !window.OYPreviews) return null; if (!eng[k]) eng[k] = window.OYPreviews[k]($('canvas', panels.find((p) => p.dataset.lab === k)), still); return eng[k]; };
    function run() {
      for (const k in eng) if (k !== active) eng[k].stop();
      const e = ensure(active); if (!e) return;
      if (inView && !document.hidden) e.start(); else e.stop();
    }
    function place() {
      const li = items.find((x) => x.dataset.lab === active);
      if (narrow.matches) { if (view.parentElement !== li) li.append(view); } else if (view.parentElement !== scene) scene.append(view);
    }
    function select(k, opt = {}) {
      active = k;
      items.forEach((li) => { const on = li.dataset.lab === k; li.classList.toggle('on', on); $('.lab-pv', li).setAttribute('aria-pressed', on); });
      panels.forEach((p) => { p.hidden = p.dataset.lab !== k; });
      place(); run();
      if (opt.scroll) requestAnimationFrame(() => (narrow.matches ? $('#' + Object.keys(IDS).find((x) => IDS[x] === k)) : scene).scrollIntoView({ block: 'start' }));
    }
    items.forEach((li) => $('.lab-pv', li).addEventListener('click', () => { select(li.dataset.lab); load(); }));
    narrow.addEventListener('change', place);
    // the questions under each preview
    view.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      await load(); const k = b.closest('.lab-panel').dataset.lab, en = ensure(k); if (!en) return;
      const out = en.act(b.dataset.act, b); const a = $('.lab-a', b.closest('.lab-q'));
      if (out) a.innerHTML = out; if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', en.pressed ? en.pressed(b.dataset.act) : 'false');
      run();
    });
    // a running preview reports a reading (the double pendulum's gap)
    addEventListener('oy:reading', (e) => { const p = panels.find((x) => x.dataset.lab === e.detail.lab), el = p && $(e.detail.slot === 'r' ? '.lab-r' : '.lab-a', p); if (el && !p.hidden) el.innerHTML = e.detail.html; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { if (es[0].isIntersecting) load(); }, { rootMargin: '500px 0px' }).observe(scene);
      new IntersectionObserver((es) => { inView = es[0].isIntersecting; run(); }).observe(scene);
    } else { inView = true; load(); }
    document.addEventListener('visibilitychange', run);
    const fromHash = () => { const k = IDS[decodeURIComponent(location.hash.slice(1))]; if (k) { select(k, { scroll: true }); load(); } };
    select('ns'); fromHash(); addEventListener('hashchange', fromHash);
  }
})();
