// Omar Yousef — the five lab previews of the home page (loaded only when the labs come near the screen).
// Each one: OYPreviews.<lab>(canvas, still) → { start, stop, act(name, button), pressed(name) }. Only one runs at a time.
(() => {
  const t = (ar, en) => `<span class="ar">${ar}</span><span class="en">${en}</span>`;
  const num = (s) => `<bdi dir="ltr" class="num">${s}</bdi>`;
  // slot 'r': a running reading (shown, not announced); otherwise the answer line (announced once)
  const say = (lab, html, slot) => dispatchEvent(new CustomEvent('oy:reading', { detail: { lab, html, slot } }));
  const label = (btn, ar, en) => { if (btn) btn.innerHTML = t(ar, en); };
  // a canvas that keeps its own size; fit() runs again when the box changes
  const sizer = (cv, fit, redraw) => new ResizeObserver(() => { if (cv.clientWidth && cv.clientHeight && (cv.clientWidth !== cv._w || cv.clientHeight !== cv._h)) { cv._w = cv.clientWidth; cv._h = cv.clientHeight; fit(); redraw(); } }).observe(cv);
  const loopOf = (tick) => { let on = false; const f = (now) => { if (!on) return; tick(now); requestAnimationFrame(f); }; return { start() { if (!on) { on = true; requestAnimationFrame(f); } }, stop() { on = false; }, get on() { return on; } }; };

  // ---------------------------------------------------------------- Navier–Stokes: tracers past a cylinder, alternating vortex street (St ≈ 0.2)
  function ns(cv, still) {
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, R = 0, cx = 0, cy = 0, U = 0, T = 1, P = [], V = [], clock = 0, nextShed = 0, side = -1, last = 0, mark = null;
    const COL = ['rgba(120,215,255,.55)', 'rgba(255,132,104,.9)', 'rgba(242,177,52,.85)'];
    function spawn(p, anywhere) {
      if (Math.random() < .38) { const top = Math.random() < .5, a = 1.0 + Math.random() * .3, r = R * (1.08 + Math.random() * .08); // dye released where the boundary layer separates
        p.x = cx + r * Math.cos(a); p.y = cy + (top ? -1 : 1) * r * Math.sin(a); p.c = top ? 1 : 2; }
      else { p.x = anywhere ? Math.random() * w : -Math.random() * 30; p.y = Math.random() * h; p.c = 0; }
      p.px = p.x; p.py = p.y;
    }
    function vel(x, y) {
      const dx = x - cx, dy = y - cy, R2 = R * R; let r2 = dx * dx + dy * dy; if (r2 < R2) r2 = R2;
      const q = R2 / (r2 * r2); let u = U * (1 - q * (dx * dx - dy * dy)), v = -U * q * 2 * dx * dy;
      if (dx > 0) { const f = Math.exp(-dy * dy / (2.5 * R2)); v *= 1 - .8 * f; u -= U * .5 * f * Math.exp(-dx / (10 * R)); }
      for (const k of V) { const ex = x - k.x, ey = y - k.y, s = k.g * k.s / (6.2832 * (ex * ex + ey * ey + k.a)); u -= s * ey; v += s * ex; }
      return [u, v];
    }
    function step(dt) {
      clock += dt;
      if (clock >= nextShed) {
        V.push({ x: cx + R * 1.7, y: cy + side * R * .45, side, g: -side * 3.2 * U * R, s: 0, a: R * R * .3, age: 0 });
        if (mark && !mark.born) mark.born = clock;
        side = -side; nextShed = clock + T / 2;
      }
      if (mark && mark.born && clock - mark.born > T * .45) mark = null;
      for (let i = V.length - 1; i >= 0; i--) {
        const k = V[i]; k.age += dt; k.s = Math.min(1, k.age / (.45 * T)) * Math.exp(-k.age / (9 * T));
        k.x += U * (.86 - .5 * Math.exp(-k.age / (.5 * T))) * dt; k.y += (cy + k.side * R * .95 - k.y) * Math.min(1, dt * 1.2);
        const c = R * (.55 + .18 * k.age / T); k.a = c * c; if (k.x > w + 6 * R) V.splice(i, 1);
      }
      for (const p of P) {
        p.px = p.x; p.py = p.y; const [u1, v1] = vel(p.x, p.y), [u2, v2] = vel(p.x + u1 * dt * .5, p.y + v1 * dt * .5);
        p.x += u2 * dt; p.y += v2 * dt; const dx = p.x - cx, dy = p.y - cy;
        if (p.x > w + 4 || p.y < -8 || p.y > h + 8 || dx * dx + dy * dy < R * R * .9) spawn(p, false);
      }
    }
    function draw() {
      ctx.fillStyle = 'rgba(6,18,42,.09)'; ctx.fillRect(0, 0, w, h); ctx.lineWidth = 1.3; ctx.lineCap = 'round';
      for (let c = 0; c < 3; c++) { ctx.strokeStyle = COL[c]; ctx.beginPath(); for (const p of P) if (p.c === c && Math.abs(p.x - p.px) < 40) { ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); } ctx.stroke(); }
      const g = ctx.createRadialGradient(cx - R * .35, cy - R * .35, R * .1, cx, cy, R); g.addColorStop(0, '#5a7aa6'); g.addColorStop(1, '#16294a');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(160,220,255,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
      if (mark) { ctx.strokeStyle = '#FFAA76'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(mark.x, mark.y, R * .55, 0, 7); ctx.stroke(); }
    }
    function size() {
      const dpr = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; if (!w || !h) return;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.max(12, h * .085); cx = w * .2; cy = h * .47; U = w * .13; T = 10 * R / U; V = []; clock = 0; nextShed = 0; side = -1; mark = null;
      const n = Math.round(Math.min(1100, w * h / 260)); P = Array.from({ length: n }, () => { const p = {}; spawn(p, true); return p; });
      ctx.fillStyle = '#06122a'; ctx.fillRect(0, 0, w, h); for (let i = 0; i < (still ? 360 : 200); i++) { step(1 / 30); draw(); }
    }
    const L = loopOf((now) => { const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; if (dt > 0) { step(dt * .5); step(dt * .5); draw(); } });
    sizer(cv, size, draw);
    return {
      start() { if (!w) size(); if (!still) { last = 0; L.start(); } }, stop: L.stop,
      act(a) {
        if (!w) size();
        const below = side > 0, right = (a === 'down') === below; mark = { x: cx + R * 1.7, y: cy + side * R * .45 }; if (still) draw();
        return (right ? t('صحيح. ', 'Right. ') : t('ليس هذه المرة. ', 'Not this time. ')) +
          t(`تولد الدوّامة التالية ${below ? 'تحت' : 'فوق'} الأسطوانة، عند الحلقة البرتقالية: الدوّامات تنفصل بالتناوب، واحدة من كل جهة في كل نصف دور.`, `The next vortex is born ${below ? 'below' : 'above'} the cylinder, at the orange ring: vortices shed alternately, one from each side every half period.`);
      },
    };
  }

  // ---------------------------------------------------------------- Electricity & magnetism: E×B drift around a charged sphere (2D Boris push)
  function em(cv, still) {
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, cx = 0, cy = 0, R = 0, P = [], sign = 1;
    const spawn = (p) => { const a = Math.random() * 6.2832, r = R * (1.4 + Math.random() * 3); p.x = cx + r * Math.cos(a); p.y = cy + r * Math.sin(a); p.vx = (Math.random() - .5) * 20; p.vy = (Math.random() - .5) * 20; p.neg = Math.random() < .5; p.life = 0; p.px = p.x; p.py = p.y; return p; };
    function fit() { const d = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; if (!w || !h) return; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); cx = w / 2; cy = h / 2; R = Math.min(w, h) * .085; ctx.fillStyle = '#070a1c'; ctx.fillRect(0, 0, w, h); P = []; for (let i = 0; i < 360; i++) P.push(spawn({})); if (still) settle(); }
    function step(dt) {
      const K = sign * 9000 * R / 40, n = 3, s = dt / n;
      for (const p of P) { p.px = p.x; p.py = p.y; const q = p.neg ? -2.6 : 1;
        for (let k = 0; k < n; k++) { const dx = p.x - cx, dy = p.y - cy, r2 = dx * dx + dy * dy + 1, ex = K * dx / r2, ey = K * dy / r2, hh = q * s / 2; let vx = p.vx + hh * ex, vy = p.vy + hh * ey; const tt = hh * 2.2, f = 2 * tt / (1 + tt * tt), ux = vx + vy * tt, uy = vy - vx * tt; vx += uy * f; vy -= ux * f; p.vx = vx + hh * ex; p.vy = vy + hh * ey; p.x += p.vx * s; p.y += p.vy * s; }
        p.life += dt; if (Math.hypot(p.x - cx, p.y - cy) < R || p.x < -30 || p.y < -30 || p.x > w + 30 || p.y > h + 30 || p.life > 30 + Math.random() * 30) spawn(p); }
    }
    function draw() {
      ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(7,10,28,.16)'; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
      for (const p of P) { ctx.strokeStyle = p.neg ? 'rgba(79,216,255,.55)' : 'rgba(255,181,71,.55)'; ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke(); }
      ctx.globalCompositeOperation = 'source-over';
      const pos = sign > 0, glow = pos ? '255,181,71' : '79,216,255';
      const hl = ctx.createRadialGradient(cx, cy, R, cx, cy, R * 2.4); hl.addColorStop(0, `rgba(${glow},.22)`); hl.addColorStop(1, `rgba(${glow},0)`); ctx.fillStyle = hl; ctx.beginPath(); ctx.arc(cx, cy, R * 2.4, 0, 7); ctx.fill();
      const g = ctx.createRadialGradient(cx - R * .35, cy - R * .35, R * .1, cx, cy, R);
      if (pos) { g.addColorStop(0, '#fff3d6'); g.addColorStop(.35, '#ffb547'); g.addColorStop(1, '#9a3d12'); } else { g.addColorStop(0, '#e6f9ff'); g.addColorStop(.35, '#4fd8ff'); g.addColorStop(1, '#0f3d66'); }
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
      ctx.fillStyle = pos ? 'rgba(60,20,0,.8)' : 'rgba(0,24,48,.85)'; ctx.font = '800 ' + Math.round(R * .75) + 'px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(pos ? '+' : '−', cx, cy + 1);
    }
    const settle = () => { for (let i = 0; i < 240; i++) { step(1 / 60); draw(); } };
    const L = loopOf(() => { step(1 / 60); draw(); });
    sizer(cv, fit, draw);
    return {
      start() { if (!w) fit(); if (!still) L.start(); }, stop: L.stop, pressed: () => sign < 0,
      act() {
        if (!w) fit(); sign = -sign; if (still) settle();
        return sign < 0
          ? t('صارت الشحنة في المركز سالبة، فانعكس الحقل E وانعكس معه اتجاه الانسياق E×B: تدور الشحنات الآن في الاتجاه المعاكس، موجبةً كانت أو سالبة.', 'The central charge is now negative, so E reverses and so does the E×B drift: the charges now circle the other way, positive or negative alike.')
          : t('عادت الشحنة موجبة، فعاد الانسياق إلى اتجاهه الأول.', 'The charge is positive again, and the drift turns back.');
      },
    };
  }

  // ---------------------------------------------------------------- Quantum: the hydrogen 3d_z² cloud, or electrons building a two-slit pattern
  function qm(cv, still) {
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, R = 0, yaw = 0.4, tq = 0, mode = 'orb', hits = [];
    const P = [];
    // |ψ_320|² ∝ r⁴ e^(−2r/3) (3cos²θ − 1)² — radial by rejection, angle by rejection
    for (let k = 0; P.length < 3600 && k < 400000; k++) { const r = Math.random() * 26, pr = r ** 6 * Math.exp(-2 * r / 3) / 1400; if (Math.random() > pr) continue; const c = 2 * Math.random() - 1, f = (3 * c * c - 1) ** 2 / 4; if (Math.random() > f) continue; const s = Math.sqrt(1 - c * c), p = Math.random() * 6.2832; P.push([r * s * Math.cos(p), r * s * Math.sin(p), r * c, 3 * c * c - 1 > 0 ? 1 : -1]); }
    // two slits, far field: I(u) ∝ cos²(βu)·sinc²(αu)
    const I = (u) => { const a = 1.15 * Math.PI * u, b = 3.6 * Math.PI * u, sc = a ? Math.sin(a) / a : 1; return Math.cos(b) ** 2 * sc * sc; };
    const sample = () => { for (;;) { const u = Math.random() * 2 - 1; if (Math.random() < I(u)) return [Math.random() * 2 - 1, u]; } };
    function fit() { const d = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; if (!w || !h) return; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); R = Math.min(w, h) * 0.034; }
    function orbital() {
      ctx.fillStyle = '#05060f'; ctx.fillRect(0, 0, w, h); const cx = w / 2, cy = h / 2, cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(0.35), sp = Math.sin(0.35);
      ctx.globalCompositeOperation = 'lighter';
      for (const sg of [1, -1]) { ctx.fillStyle = sg > 0 ? 'rgba(79,216,255,.5)' : 'rgba(255,95,162,.5)'; for (const q of P) { if (q[3] !== sg) continue; const x1 = q[0] * cyw - q[1] * syw, y1 = q[0] * syw + q[1] * cyw, dep = (y1 * cp - q[2] * sp) / 26, up = y1 * sp + q[2] * cp, k = 5 / (5 + dep); ctx.fillRect(cx + R * x1 * k, cy - R * up * k, 1.5 * k, 1.5 * k); } }
      ctx.globalCompositeOperation = 'source-over';
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 7); g.addColorStop(0, '#fff3d6'); g.addColorStop(1, 'rgba(255,181,71,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 7); ctx.fill();
      const u = (tq % 6) / 6; if (u < 0.6) { const d = 30 + u / 0.6 * Math.max(w, h) * 0.6, a = -0.6, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; ctx.globalAlpha = 1 - u / 0.6; ctx.strokeStyle = '#ff3b3b'; ctx.lineWidth = 2; ctx.beginPath(); for (let s = -30; s <= 30; s += 1.5) { const env = Math.exp(-s * s / 260), aa = Math.sin(0.5 * s - tq * 20) * 8 * env, px = x + Math.cos(a) * s - Math.sin(a) * aa, py = y + Math.sin(a) * s + Math.cos(a) * aa; s === -30 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); } ctx.stroke(); ctx.fillStyle = '#ff6b6b'; ctx.font = '700 12px monospace'; ctx.textAlign = 'center'; ctx.fillText('Hα 656.5 nm', x, y - 14); ctx.globalAlpha = 1; }
    }
    function slits() {
      ctx.fillStyle = '#05060f'; ctx.fillRect(0, 0, w, h);
      const cy = h / 2, half = h * .4, bx = w * .3, sx = w * .78, sw = Math.max(24, w * .1), gap = h * .035, sep = h * .14;
      ctx.fillStyle = '#4fd8ff'; ctx.beginPath(); ctx.arc(w * .07, cy, 3.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#8b95ab'; const y1 = cy - sep / 2 - gap / 2, y2 = cy - sep / 2 + gap / 2, y3 = cy + sep / 2 - gap / 2, y4 = cy + sep / 2 + gap / 2;
      ctx.fillRect(bx, 0, 4, y1); ctx.fillRect(bx, y2, 4, y3 - y2); ctx.fillRect(bx, y4, 4, h - y4);
      ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(sx - sw / 2, cy - half, sw, 2 * half);
      ctx.fillStyle = 'rgba(79,216,255,.85)'; for (const [x, u] of hits) ctx.fillRect(sx + x * sw / 2 - 1, cy + u * half - 1, 2, 2);
      if (hits.length && !still) { const [x, u] = hits[hits.length - 1]; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx + x * sw / 2, cy + u * half, 3, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#cfe6f7'; ctx.font = '600 13px ui-monospace, Consolas, monospace'; ctx.textAlign = 'right'; ctx.fillText('N = ' + hits.length, w - 12, 22);
    }
    const draw = () => (mode === 'orb' ? orbital() : slits());
    const L = loopOf(() => { if (mode === 'orb') { yaw += 0.005; tq += 1 / 60; } else if (hits.length < 6000) { const k = hits.length < 150 ? 1 : hits.length < 1200 ? 4 : 10; for (let i = 0; i < k; i++) hits.push(sample()); } draw(); });
    sizer(cv, fit, draw);
    return {
      start() { if (!w) fit(); if (still) draw(); else L.start(); }, stop: L.stop, pressed: () => mode === 'slits',
      act(a, btn) {
        if (!w) fit();
        if (mode === 'orb') {
          mode = 'slits'; hits = []; if (still) { for (let i = 0; i < 3000; i++) hits.push(sample()); } draw(); label(btn, 'عُد إلى المدار', 'Back to the orbital');
          return t('كل إلكترون يصل إلى الشاشة نقطةً واحدة، لكن النقاط تتجمّع في أهداب: نمط تداخل. توزيعها يتبع |ψ|² لموجة مرّت من الشقّين معاً.', 'Each electron lands as a single dot, yet the dots gather into fringes: an interference pattern. Their spread follows |ψ|² of a wave that passed through both slits.');
        }
        mode = 'orb'; draw(); label(btn, 'أطلق الإلكترونات', 'Send electrons');
        return t('عدنا إلى سحابة المدار 3d في ذرة الهيدروجين.', 'Back to the hydrogen 3d orbital cloud.');
      },
    };
  }

  // ---------------------------------------------------------------- Mechanics: two double pendulums released 0.001 rad apart (RK4)
  function mc(cv, still) {
    const ctx = cv.getContext('2d'), g = 9.81;
    let w = 0, h = 0, Lp = 0, S = [], tr = [[], []], age = 0, said = 0, parted = false;
    const f = (s) => { const [a, b, p, q] = s, d = a - b, den = 3 - Math.cos(2 * d); return [p, q, (-3 * g * Math.sin(a) - g * Math.sin(a - 2 * b) - 2 * Math.sin(d) * (q * q + p * p * Math.cos(d))) / den, (2 * Math.sin(d) * (2 * p * p + 2 * g * Math.cos(a) + q * q * Math.cos(d))) / den]; };
    const rk = (s, dt) => { const k1 = f(s), k2 = f(s.map((v, i) => v + dt / 2 * k1[i])), k3 = f(s.map((v, i) => v + dt / 2 * k2[i])), k4 = f(s.map((v, i) => v + dt * k3[i])); return s.map((v, i) => v + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); };
    const reset = () => { const a = 2.1 + Math.random() * 0.6; S = [[a, a - 0.3, 0, 0], [a + 0.001, a - 0.3, 0, 0]]; tr = [[], []]; age = 0; parted = false; };
    const gapNow = () => { let d = Math.abs(S[0][1] - S[1][1]) % (2 * Math.PI); if (d > Math.PI) d = 2 * Math.PI - d; return d; };
    // a live reading (not announced), and one sentence when the two motions part
    const reading = () => num(`Δθ₂ = ${gapNow().toFixed(3)} rad · t = ${age.toFixed(1)} s`);
    const partedMsg = () => t(`افترقا بعد نحو ${age.toFixed(0)} ثانية: فرق ابتدائي قدره `, `They parted after about ${age.toFixed(0)} s: an initial gap of `) + num('0.001 rad') + t(' كبر حتى صارت الحركتان مختلفتين تماماً. هذه هي الفوضى: حساسية شديدة للشروط الابتدائية.', ' grew until the two motions became entirely different. That is chaos: extreme sensitivity to the initial conditions.');
    const watch = () => { if (!parted && gapNow() > 0.5) { parted = true; say('mc', partedMsg()); } };
    function fit() { const d = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; if (!w || !h) return; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); Lp = Math.min(w, h) * 0.22; }
    function draw() {
      ctx.fillStyle = '#05080f'; ctx.fillRect(0, 0, w, h); const cx = w / 2, cy = h * 0.42, C = ['255,181,71', '79,216,255'];
      ctx.fillStyle = '#8b95ab'; ctx.fillRect(cx - 40, cy - 3, 80, 3);
      S.forEach((s, k) => {
        const x1 = cx + Lp * Math.sin(s[0]), y1 = cy + Lp * Math.cos(s[0]), x2 = x1 + Lp * Math.sin(s[1]), y2 = y1 + Lp * Math.cos(s[1]);
        tr[k].push([x2, y2]); if (tr[k].length > 160) tr[k].shift();
        for (let i = 1; i < tr[k].length; i++) { ctx.strokeStyle = `rgba(${C[k]},${(i / tr[k].length) * 0.7})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(tr[k][i - 1][0], tr[k][i - 1][1]); ctx.lineTo(tr[k][i][0], tr[k][i][1]); ctx.stroke(); }
        ctx.strokeStyle = `rgba(${C[k]},.9)`; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        [[x1, y1, 6], [x2, y2, 8]].forEach(([x, y, r]) => { ctx.fillStyle = `rgb(${C[k]})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
      });
    }
    const advance = (sec) => { for (let i = 0; i < Math.round(sec * 60); i++) { for (let k = 0; k < 8; k++) S = S.map((s) => rk(s, 1 / 480)); age += 1 / 60; if (!parted && gapNow() > 0.5) { parted = true; break; } } };
    const L = loopOf(() => { for (let i = 0; i < 8; i++) S = S.map((s) => rk(s, 1 / 480)); age += 1 / 60; if (age > 28) reset(); draw(); watch(); if (++said % 15 === 0) say('mc', reading(), 'r'); });
    reset(); sizer(cv, fit, draw);
    return {
      start() { if (!w) fit(); if (still) draw(); else L.start(); }, stop: L.stop,
      act() {
        if (!w) fit(); reset();
        if (still) { advance(25); draw(); say('mc', reading(), 'r'); return parted ? partedMsg() : t('لم يفترقا خلال 25 ثانية في هذه المرة.', 'They did not part within 25 s this time.'); }
        say('mc', reading(), 'r');
        return t('أُطلقا من جديد من زاويتين بينهما ', 'Released again from angles ') + num('0.001 rad') + t('. راقب الفرق أدناه.', ' apart. Watch the gap below.');
      },
    };
  }

  // ---------------------------------------------------------------- Thermodynamics: hard disks, hot and cold halves; a piston that compresses the gas
  function th(cv, still) {
    const ctx = cv.getContext('2d'), N = 130, r = 0.9, LX = 60, LY = 36;
    let w = 0, h = 0, s = 1, age = 0, X = [], Y = [], VX = [], VY = [], Lw = LX, u = 0, pressed = false, T0 = 0, told = false;
    const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
    const reset = () => { X = []; Y = []; VX = []; VY = []; age = 0; Lw = LX; u = 0; pressed = false; told = false; for (let i = 0; i < N; i++) { const hot = i % 2, sd = hot ? 1.6 : 0.45; X.push(hot ? LX / 2 + 1 + Math.random() * (LX / 2 - 2) : 1 + Math.random() * (LX / 2 - 2)); Y.push(1 + Math.random() * (LY - 2)); VX.push(gauss() * sd); VY.push(gauss() * sd); } };
    const temp = (f) => { let k = 0, n = 0; for (let i = 0; i < N; i++) if (f(X[i])) { k += VX[i] ** 2 + VY[i] ** 2; n++; } return n ? k / (2 * n) : 0; };
    const all = () => temp(() => true);
    function stepGas(dt) {
      const wall = age < 3.5 && !pressed;
      if (u) { Lw += u * dt; if (Lw <= LX * .6) { Lw = LX * .6; u = 0; } }
      for (let i = 0; i < N; i++) { const xo = X[i]; X[i] += VX[i] * dt; Y[i] += VY[i] * dt;
        if (X[i] < r) { X[i] = 2 * r - X[i]; VX[i] = -VX[i]; }
        if (X[i] > Lw - r) { X[i] = 2 * (Lw - r) - X[i]; VX[i] = 2 * u - VX[i]; } // a wall moving at u gives back 2u
        if (Y[i] < r) { Y[i] = 2 * r - Y[i]; VY[i] = -VY[i]; } if (Y[i] > LY - r) { Y[i] = 2 * (LY - r) - Y[i]; VY[i] = -VY[i]; }
        if (wall && (xo < LX / 2) !== (X[i] < LX / 2)) { X[i] = LX - X[i]; VX[i] = -VX[i]; } }
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const dx = X[j] - X[i], dy = Y[j] - Y[i], d2 = dx * dx + dy * dy; if (d2 > 4 * r * r || d2 === 0) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, vn = (VX[j] - VX[i]) * nx + (VY[j] - VY[i]) * ny; if (vn >= 0) continue; // equal masses: exchange the normal components
        VX[i] += vn * nx; VY[i] += vn * ny; VX[j] -= vn * nx; VY[j] -= vn * ny; }
    }
    function fit() { const d = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; if (!w || !h) return; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); s = Math.min((w - 40) / LX, (h - 50) / LY); }
    const col = (v) => { const q = Math.min(1, v / 2.6); return `rgb(${Math.round(60 + 195 * q)},${Math.round(150 + 40 * Math.sin(q * 3.1))},${Math.round(255 - 200 * q)})`; };
    function draw() {
      ctx.fillStyle = '#070a14'; ctx.fillRect(0, 0, w, h); const ox = (w - LX * s) / 2, oy = (h - LY * s) / 2 + 8;
      ctx.strokeStyle = 'rgba(200,214,240,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox + Lw * s, oy); ctx.lineTo(ox, oy); ctx.lineTo(ox, oy + LY * s); ctx.lineTo(ox + Lw * s, oy + LY * s); ctx.stroke();
      ctx.fillStyle = '#c8d6f0'; ctx.fillRect(ox + Lw * s, oy - 2, 5, LY * s + 4); ctx.fillRect(ox + Lw * s + 5, oy + LY * s / 2 - 2, Math.max(0, (LX - Lw) * s + 12), 4); // the piston and its rod
      if (age < 3.5 && !pressed) { ctx.strokeStyle = '#c8d6f0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ox + LX * s / 2, oy); ctx.lineTo(ox + LX * s / 2, oy + LY * s); ctx.stroke(); }
      for (let i = 0; i < N; i++) { ctx.fillStyle = col(Math.hypot(VX[i], VY[i])); ctx.beginPath(); ctx.arc(ox + X[i] * s, oy + (LY - Y[i]) * s, Math.max(2, r * s), 0, 7); ctx.fill(); }
      ctx.font = '700 12px monospace'; const yb = oy + LY * s + 16;
      if (!pressed) { const tl = temp((x) => x < LX / 2), tr = temp((x) => x >= LX / 2); ctx.textAlign = 'left'; ctx.fillStyle = '#7fc4ff'; ctx.fillText('T = ' + tl.toFixed(2), ox, yb); ctx.textAlign = 'right'; ctx.fillStyle = '#ffb59c'; ctx.fillText('T = ' + tr.toFixed(2), ox + LX * s, yb); }
      else { ctx.textAlign = 'left'; ctx.fillStyle = '#7fc4ff'; ctx.fillText('T₀ = ' + T0.toFixed(2), ox, yb); ctx.textAlign = 'right'; ctx.fillStyle = '#ffb59c'; ctx.fillText('T = ' + all().toFixed(2), ox + LX * s, yb); }
    }
    const done = () => t('ارتفعت درجة الحرارة من ', 'The temperature rose from ') + num('T₀ = ' + T0.toFixed(2)) + t(' إلى ', ' to ') + num('T = ' + all().toFixed(2)) + t(' (بوحدات المحاكاة): كل جزيء يرتد عن مكبس يتقدّم نحوه يكسب سرعة.', ' (simulation units): every molecule that bounces off the advancing piston gains speed.');
    const tick = () => { for (let k = 0; k < 6; k++) stepGas(0.03); age += 1 / 60; if (age > 26 && !pressed) reset(); if (pressed && !u && !told) { told = true; say('th', done()); } };
    const L = loopOf(() => { tick(); draw(); });
    reset(); sizer(cv, fit, draw);
    return {
      start() { if (!w) fit(); if (still) draw(); else L.start(); }, stop: L.stop, pressed: () => pressed,
      act(a, btn) {
        if (!w) fit();
        if (!pressed) {
          pressed = true; T0 = all(); u = -1.2; label(btn, 'أعِد', 'Reset');
          if (still) { while (u) tick(); told = true; draw(); return done(); }
          return t('المكبس يتقدّم… راقب الرقمين تحت الصندوق.', 'The piston moves in… watch the two numbers under the box.');
        }
        reset(); label(btn, 'اضغط المكبس', 'Push the piston'); draw(); return '';
      },
    };
  }

  window.OYPreviews = { ns, em, qm, mc, th };
})();
