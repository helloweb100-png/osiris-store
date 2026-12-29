/* =========================================================
   OSIRIS STORE · La Bóveda Osiris
   Todo es mejora progresiva: sin JS o sin la CDN la página se ve completa.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Única fuente del número de WhatsApp (formato 52 + 10 dígitos) ---------- */
  const WHATSAPP = "522221071555";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const mqDesk = window.matchMedia('(min-width: 1024px)');
  const mqPath = window.matchMedia('(min-width: 900px)');
  const hasAnime = () => !!window.anime;
  const waLink = (t) => `https://wa.me/${WHATSAPP}${t ? `?text=${encodeURIComponent(t)}` : ''}`;

  /* ---------- WhatsApp: enlaces, o degradación elegante si no hay número ---------- */
  function setupWhatsApp() {
    const links = $$('[data-wa]');
    if (!WHATSAPP) {
      links.forEach((a) => a.classList.add('wa-hidden'));
      const fl = $('#waFloat'); if (fl) fl.classList.add('wa-hidden');
      const send = $('#send'); if (send) send.classList.add('wa-hidden');
      const off = $('.wa-off'); if (off) off.hidden = false;
      return;
    }
    links.forEach((a) => {
      a.href = waLink(a.getAttribute('data-wa'));
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }
  setupWhatsApp();

  /* ---------- Revelados con IntersectionObserver + respaldo por geometría ---------- */
  root.classList.add('rv');
  const revealEls = $$('[data-reveal]');
  const show = (el) => el.classList.add('is-in');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach(show);
  }
  function geoReveal() {
    const vh = window.innerHeight;
    revealEls.forEach((el) => {
      if (el.classList.contains('is-in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0) show(el);
    });
  }
  window.addEventListener('load', () => { setTimeout(geoReveal, 2000); setTimeout(geoReveal, 4500); });

  /* ---------- Contadores ---------- */
  function countTo(el, to, dur) {
    if (reduce) { el.textContent = to; return; }
    if (hasAnime()) {
      const o = { v: 0 };
      window.anime({ targets: o, v: to, round: 1, duration: dur || 1600, easing: 'easeOutExpo', update: () => { el.textContent = o.v; } });
    } else {
      const t0 = performance.now();
      const step = (n) => {
        const p = clamp((n - t0) / (dur || 1600));
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }
  $$('.stat').forEach((st) => {
    const n = $('[data-count]', st);
    if (!n || !('IntersectionObserver' in window)) return;
    const to = +n.dataset.to || 0;
    const o = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { n.textContent = '0'; countTo(n, to, 1800); o.disconnect(); } });
    }, { threshold: 0.6 });
    o.observe(st);
  });

  /* ---------- Menú móvil ---------- */
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', !open);
    root.style.overflow = open ? 'hidden' : '';
  }
  if (burger) {
    burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
    mqDesk.addEventListener && mqDesk.addEventListener('change', (e) => { if (e.matches) setMenu(false); });
  }

  /* ---------- Hero: entrada, palabra rotatoria, sello ---------- */
  const hero = $('#inicio');
  let started = false;
  function startIntro() {
    if (started) return; started = true;
    if (hero) hero.classList.add('intro-go');
    drawSeal();
    startRotator();
    startWaTip();
  }
  function drawSeal() {
    if (!hasAnime() || reduce) return;
    const els = $$('#seal .draw').filter((e) => e.hasAttribute('pathLength'));
    els.forEach((e) => { e.style.strokeDasharray = '1'; e.style.strokeDashoffset = '1'; });
    window.anime({
      targets: els, strokeDashoffset: [1, 0], duration: 1700, delay: window.anime.stagger(90), easing: 'easeInOutSine',
      complete: () => els.forEach((e) => { e.style.strokeDasharray = ''; e.style.strokeDashoffset = ''; })
    });
  }
  function startRotator() {
    const words = $$('.rot > span');
    if (words.length < 2 || reduce) return;
    let i = 0;
    setInterval(() => {
      const cur = words[i]; i = (i + 1) % words.length; const nx = words[i];
      cur.classList.remove('on'); cur.classList.add('out'); cur.setAttribute('aria-hidden', 'true');
      setTimeout(() => cur.classList.remove('out'), 700);
      nx.classList.remove('out'); nx.classList.add('on'); nx.removeAttribute('aria-hidden');
    }, 2600);
  }
  if (root.classList.contains('loaded')) startIntro();
  else document.addEventListener('osiris:ready', startIntro);
  setTimeout(startIntro, 2600);

  /* ---------- Etiqueta del botón flotante (6 s → 12 s) ---------- */
  function startWaTip() {
    const tip = $('#waTip'); if (!tip || !WHATSAPP) return;
    setTimeout(() => tip.classList.add('show'), 6000);
    setTimeout(() => tip.classList.remove('show'), 12000);
  }

  /* ---------- Polvo dorado (canvas) ---------- */
  const dust = (function () {
    const c = $('.hero__dust'); if (!c || !c.getContext) return { pointer() {} };
    const ctx = c.getContext('2d');
    const box = c.parentElement;
    let W = 0, H = 0, P = [], vis = true, running = false, px = 0, py = 0, tx = 0, ty = 0;
    const mk = () => ({ x: Math.random() * W, y: Math.random() * H, r: 0.6 + Math.random() * 1.6, vy: 0.12 + Math.random() * 0.4, ph: Math.random() * 6.28, sp: 0.005 + Math.random() * 0.015, a: 0.35 + Math.random() * 0.65, z: 0.3 + Math.random() });
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = box.getBoundingClientRect();
      W = r.width; H = r.height;
      c.width = W * dpr; c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = W < 640 ? 36 : Math.min(90, Math.round(W / 14));
      P = Array.from({ length: n }, mk);
      if (reduce) frame(true);
    }
    function frame(still) {
      ctx.clearRect(0, 0, W, H);
      px += (tx - px) * 0.05; py += (ty - py) * 0.05;
      for (const p of P) {
        if (!still) { p.y -= p.vy; p.ph += p.sp; if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; } }
        p.X = p.x + Math.sin(p.ph) * 14 + px * p.z * 18;
        p.Y = p.y + py * p.z * 10;
        const g = ctx.createRadialGradient(p.X, p.Y, 0, p.X, p.Y, p.r * 4);
        g.addColorStop(0, `rgba(251,240,201,${p.a})`); g.addColorStop(0.35, `rgba(227,190,90,${p.a * 0.5})`); g.addColorStop(1, 'rgba(201,161,59,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.X, p.Y, p.r * 4, 0, 6.283); ctx.fill();
      }
      ctx.lineWidth = 0.6;
      for (let i = 0; i < P.length; i++) {
        for (let j = i + 1; j < P.length; j++) {
          const dx = P[i].X - P[j].X, dy = P[i].Y - P[j].Y, d = dx * dx + dy * dy;
          if (d < 12100) { ctx.strokeStyle = `rgba(201,161,59,${(1 - Math.sqrt(d) / 110) * 0.2})`; ctx.beginPath(); ctx.moveTo(P[i].X, P[i].Y); ctx.lineTo(P[j].X, P[j].Y); ctx.stroke(); }
        }
      }
    }
    function loop() { if (!running) return; frame(); requestAnimationFrame(loop); }
    function run() { if (reduce || running || !vis || document.hidden) return; running = true; requestAnimationFrame(loop); }
    function stop() { running = false; }
    size();
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 150); });
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { vis = es[0].isIntersecting; vis ? run() : stop(); }).observe(box);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : run()));
    run();
    return { pointer(nx, ny) { tx = nx; ty = ny; } };
  })();

  /* ---------- Iris que sigue al puntero y foco de luz ---------- */
  const iris = $('#seal .iris');
  if (fine) {
    window.addEventListener('pointermove', (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2, ny = (e.clientY / window.innerHeight - 0.5) * 2;
      dust.pointer(nx, ny);
      if (iris) iris.style.translate = `${(nx * 14).toFixed(1)}px ${(ny * 9).toFixed(1)}px`;
    }, { passive: true });
    $$('[data-spot]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      }, { passive: true });
    });
    /* Inclinación 3D */
    $$('[data-tilt]').forEach((el) => {
      const max = +el.dataset.tilt || 6;
      const kids = $$('[data-depth]', el);
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', `${((0.5 - y) * 2 * max).toFixed(2)}deg`);
        el.style.setProperty('--ry', `${((x - 0.5) * 2 * max).toFixed(2)}deg`);
        el.style.setProperty('--lx', `${(x * 100).toFixed(1)}%`);
        el.style.setProperty('--ly', `${(y * 100).toFixed(1)}%`);
        kids.forEach((k) => { const d = +k.dataset.depth || 0; k.style.translate = `${((x - 0.5) * d).toFixed(1)}px ${((y - 0.5) * d).toFixed(1)}px`; });
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
        kids.forEach((k) => { k.style.translate = ''; });
      });
    });
    /* Botones magnéticos */
    $$('.magnetic').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const dx = ((e.clientX - (r.left + r.width / 2)) / r.width) * 20, dy = ((e.clientY - (r.top + r.height / 2)) / r.height) * 20;
        b.style.setProperty('--tx', `${clamp(dx, -10, 10).toFixed(1)}px`);
        b.style.setProperty('--ty', `${clamp(dy, -10, 10).toFixed(1)}px`);
      }, { passive: true });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
    });
  }

  /* ---------- Manifiesto: palabra por palabra ---------- */
  const manifest = $('#manifest');
  let words = [];
  if (manifest && !reduce) {
    const frag = document.createDocumentFragment();
    const wrap = (txt, into, key) => {
      txt.split(/(\s+)/).forEach((t) => {
        if (!t) return;
        if (/^\s+$/.test(t)) { into.appendChild(document.createTextNode(' ')); return; }
        const s = document.createElement('span'); s.className = 'w' + (key ? ' key' : ''); s.textContent = t; into.appendChild(s); words.push(s);
      });
    };
    Array.from(manifest.childNodes).forEach((n) => {
      if (n.nodeType === 3) wrap(n.textContent, frag, false);
      else if (n.nodeType === 1) { const c = n.cloneNode(false); wrap(n.textContent, c, true); frag.appendChild(c); }
    });
    manifest.setAttribute('aria-label', manifest.textContent);
    manifest.textContent = ''; manifest.appendChild(frag);
    manifest.classList.add('is-split');
    words.forEach((w) => w.setAttribute('aria-hidden', 'true'));
    root.classList.add('scrub-ready');
  }

  /* ---------- Piezas de scroll ---------- */
  const secs = $$('[data-scrub]');
  const vault = $('#vault'), stage = vault && $('.vault__stage', vault);
  const vtexts = $$('.vtext'), layers = $$('.layer'), marks = $$('.vrail__m'), vnum = $('#vnum'), catcard = $('#catcard');
  let vIdx = -1;
  const momento = $('#momento'), mStage = momento && $('.momento__stage'), mCopy = momento && $('.momento__copy');
  let flashed = false;
  const cam = $('#camino'), camPath = $('#caminoPath'), orb = $('#orb'), steps = $$('.step');
  const camLen = camPath && camPath.getTotalLength ? camPath.getTotalLength() : 0;
  const hdr = $('#hdr'), progBar = $('.prog');
  const dotLinks = $$('.dots a'), dotSecs = dotLinks.map((a) => $(a.getAttribute('href')));
  const parallax = $$('[data-speed]');
  const vimgs = $$('.vcard__img');
  let lastY = window.scrollY, ticking = false, dy = 0, hideRef = 0;

  function update() {
    ticking = false;
    const vh = window.innerHeight, y = window.scrollY;
    dy = y - lastY; lastY = y;

    /* encabezado y barra */
    if (hdr) {
      hdr.classList.toggle('is-solid', y > 40);
      const menuOpen = menu && menu.classList.contains('is-open');
      if (y > 400 && dy > 6 && !menuOpen) hdr.classList.add('is-hide');
      else if (dy < -4 || y <= 400) hdr.classList.remove('is-hide');
    }
    const max = document.documentElement.scrollHeight - vh;
    if (progBar) root.style.setProperty('--prog', max > 0 ? clamp(y / max).toFixed(4) : 0);

    /* progreso por sección */
    if (!reduce) {
      secs.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return;
        let p;
        if (el === hero) p = clamp(-r.top / r.height);
        else if (el.dataset.scrub === 'read') p = clamp((vh * 0.8 - r.top) / (r.height * 0.9));
        else p = clamp((vh - r.top) / (vh + r.height));
        el.style.setProperty('--p', p.toFixed(4));
        if (el.id === 'pacto' && words.length) {
          const k = (p / 0.78) * words.length;
          for (let i = 0; i < words.length; i++) words[i].classList.toggle('on', i < k);
        }
      });
      parallax.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        el.style.setProperty('--ty', ((r.top + r.height / 2 - vh / 2) * (+el.dataset.speed)).toFixed(1));
      });
      vimgs.forEach((el) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--sp', clamp((vh - r.top) / (vh + r.height)).toFixed(3));
      });
    }

    /* La bóveda (escritorio) */
    if (vault && stage && mqDesk.matches) {
      const r = vault.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - vh));
      const idx = Math.min(2, Math.floor(p * 3));
      stage.style.setProperty('--p', p.toFixed(4));
      if (idx !== vIdx) {
        vIdx = idx;
        vtexts.forEach((t, i) => t.classList.toggle('on', i === idx));
        layers.forEach((l, i) => l.classList.toggle('on', i <= idx));
        marks.forEach((m, i) => m.classList.toggle('on', i <= idx));
        if (vnum) vnum.textContent = '0' + (idx + 1);
        if (catcard) catcard.classList.toggle('show', idx === 1);
      }
    }

    /* Imagen que se abre */
    if (momento && mStage && !reduce) {
      const r = momento.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - vh));
      let o = clamp(p / 0.7); o = o * o * (3 - 2 * o);
      mStage.style.setProperty('--o', o.toFixed(4));
      if (mCopy) mCopy.classList.toggle('on', o > 0.95);
      if (o >= 1 && !flashed) { flashed = true; mStage.classList.add('flash'); }
      if (o < 0.2 && flashed) { flashed = false; mStage.classList.remove('flash'); }
    }

    /* Camino */
    if (cam && !reduce) {
      const r = cam.getBoundingClientRect();
      const p = clamp((vh * 0.75 - r.top) / (r.height * 0.85));
      cam.style.setProperty('--p', p.toFixed(4));
      if (mqPath.matches && orb && camLen) {
        const pt = camPath.getPointAtLength(p * camLen);
        orb.style.left = (pt.x / 1200 * 100).toFixed(2) + '%';
        orb.style.top = (pt.y / 320 * 100).toFixed(2) + '%';
      }
      const th = [0.14, 0.48, 0.84];
      steps.forEach((s, i) => s.classList.toggle('lit', p >= th[i]));
    }

    /* Puntos de navegación */
    if (dotLinks.length) {
      let cur = 0;
      dotSecs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= vh * 0.5) cur = i; });
      dotLinks.forEach((a, i) => a.classList.toggle('on', i === cur));
    }

    geoReveal();
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { vIdx = -1; onScroll(); }, { passive: true });
  update();
  setTimeout(update, 600);

  /* ---------- Marquesina reactiva al scroll ---------- */
  (function () {
    const rows = $$('.marq__row'); if (!rows.length) return;
    const marq = $('.marq');
    if (reduce) { return; }
    marq.classList.add('is-js');
    const st = rows.map((r) => {
      const t = $('.marq__track', r);
      return { t, dir: +r.dataset.marq || 1, x: 0, w: 0, base: (+r.dataset.marq === -1 ? 38 : 52) };
    });
    const measure = () => st.forEach((s) => { s.w = s.t.scrollWidth / 2; if (s.dir < 0) s.x = -s.w; });
    measure(); window.addEventListener('resize', measure);
    let vel = 0, lastT = performance.now(), prevY = window.scrollY, on = true;
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { on = es[0].isIntersecting; if (on) { lastT = performance.now(); requestAnimationFrame(tick); } }).observe(marq);
    function tick(now) {
      if (!on) return;
      const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
      const yy = window.scrollY, d = yy - prevY; prevY = yy;
      vel += (d * 0.9 - vel) * 0.12;
      const boost = Math.min(Math.abs(vel) * 18, 700);
      const sk = clamp(vel * 0.45, -8, 8);
      st.forEach((s) => {
        const sp = (s.base + boost) * dt;
        s.x -= s.dir * sp;
        if (s.dir > 0 && s.x <= -s.w) s.x += s.w;
        if (s.dir < 0 && s.x >= 0) s.x -= s.w;
        s.t.style.transform = `translate3d(${s.x.toFixed(1)}px,0,0) skewX(${(-sk).toFixed(2)}deg)`;
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();

  /* ---------- Simulador "Tu ritmo" ---------- */
  (function () {
    const sim = $('#sim'); if (!sim) return;
    const range = $('#simRange'), num = $('#simNum'), grid = $('#hexgrid'), txt = $('#simTxt'), cta = $('#simCta');
    let prod = 'celular', n = 12, touched = false, cells = [];
    for (let i = 0; i < 24; i++) grid.insertAdjacentHTML('beforeend', `<i class="hx" style="--i:${i}"><b>${i + 1}</b></i>`);
    cells = $$('.hx', grid);
    function render(v) {
      const old = n; n = v;
      range.value = v;
      range.style.setProperty('--fill', ((v - 1) / 23 * 100).toFixed(1) + '%');
      num.textContent = v;
      const fresh = [];
      cells.forEach((c, i) => { const on = i < v; if (on && !c.classList.contains('on')) fresh.push(c); c.classList.toggle('on', on); });
      if (hasAnime() && fresh.length && !reduce) {
        window.anime({ targets: fresh, scale: [0.55, 1], duration: 420, delay: window.anime.stagger(22), easing: 'easeOutBack' });
      }
      txt.textContent = `Estás eligiendo hasta ${v} ${v === 1 ? 'mes' : 'meses'} para pagar tu ${prod}.`;
      $('span', cta).textContent = `Quiero mi plan a ${v} ${v === 1 ? 'mes' : 'meses'}`;
      if (WHATSAPP) cta.href = waLink(`Hola Osiris Store, quiero mi plan a ${v} ${v === 1 ? 'mes' : 'meses'} para mi ${prod}. Tengo mi INE.`);
      else cta.classList.add('wa-hidden');
      return old;
    }
    render(12);
    const touch = () => { touched = true; };
    range.addEventListener('input', () => { touch(); render(+range.value); });
    $$('.pchip', sim).forEach((b) => b.addEventListener('click', () => {
      touch();
      $$('.pchip', sim).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
      prod = b.dataset.name; render(n);
    }));
    sim.addEventListener('pointerdown', touch);
    if ('IntersectionObserver' in window && !reduce) {
      const o = new IntersectionObserver((es) => {
        if (!es[0].isIntersecting) return; o.disconnect();
        const seq = []; for (let i = 1; i <= 24; i++) seq.push(i); for (let i = 23; i >= 12; i--) seq.push(i);
        let k = 0;
        (function step() { if (touched || k >= seq.length) return; render(seq[k++]); setTimeout(step, 85); })();
      }, { threshold: 0.5 });
      o.observe(sim);
    }
  })();

  /* ---------- Bento ---------- */
  (function () {
    /* Pilares (acordeón) */
    const pil = $$('.pilar');
    const open = (p) => pil.forEach((x) => { const on = x === p; x.classList.toggle('open', on); $('.pilar__h', x).setAttribute('aria-expanded', on); });
    pil.forEach((p) => {
      $('.pilar__h', p).addEventListener('click', () => open(p));
      if (fine) p.addEventListener('pointerenter', () => open(p));
    });
    /* Barra de hexágonos 1 → 24 */
    const bar = $('#bar24'), nEl = $('#bar24n'); if (!bar) return;
    for (let i = 0; i < 24; i++) bar.appendChild(document.createElement('i'));
    const hs = $$('i', bar);
    const paint = (v) => { hs.forEach((h, i) => h.classList.toggle('on', i < v)); if (nEl) nEl.textContent = Math.max(1, v); };
    if (reduce) { paint(24); return; }
    let t = 0, vis = false, timer = 0;
    const tick = () => { const v = t < 24 ? t + 1 : t < 32 ? 24 : 0; paint(v); t = (t + 1) % 40; };
    const go = () => { if (!timer) timer = setInterval(tick, 150); };
    const halt = () => { clearInterval(timer); timer = 0; };
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { vis = es[0].isIntersecting; vis ? go() : halt(); }).observe(bar);
    else go();
  })();

  /* ---------- FAQ con altura animada (WAAPI) ---------- */
  $$('.qa').forEach((d) => {
    const s = $('summary', d), c = $('.qa__a', d);
    s.addEventListener('click', (e) => {
      if (reduce || !c.animate) return;
      e.preventDefault();
      if (d.open) {
        const h = c.offsetHeight;
        const a = c.animate({ height: [h + 'px', '0px'], opacity: [1, 0] }, { duration: 300, easing: 'ease' });
        a.onfinish = () => { d.open = false; };
      } else {
        d.open = true;
        const h = c.offsetHeight;
        c.animate({ height: ['0px', h + 'px'], opacity: [0, 1] }, { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
      }
    });
  });

  /* ---------- Formulario → WhatsApp ---------- */
  (function () {
    const form = $('#form'); if (!form) return;
    const btn = $('#send');
    const val = (id) => ($('#' + id).value || '').trim();
    function bad(id, msg) {
      const f = $('#' + id).closest('.field'); f.classList.add('is-bad');
      const e = $('[data-err]', f); if (e) e.textContent = msg;
    }
    function clean(f) { f.classList.remove('is-bad'); const e = $('[data-err]', f); if (e) e.textContent = ''; }
    $$('.field input, .field select', form).forEach((i) => i.addEventListener('input', () => clean(i.closest('.field'))));
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (!WHATSAPP) return;
      $$('.field', form).forEach(clean);
      let first = null;
      if (val('f-nombre').length < 2) { bad('f-nombre', 'Dinos cómo te llamas.'); first = first || 'f-nombre'; }
      if (!val('f-prod')) { bad('f-prod', 'Elige qué quieres estrenar.'); first = first || 'f-prod'; }
      if (first) { $('#' + first).focus(); return; }
      const plazo = val('f-plazo');
      const partes = [
        `Hola Osiris Store, soy ${val('f-nombre')}.`,
        `Quiero estrenar: ${val('f-prod')}.`,
        /^Aún/.test(plazo) ? 'Aún no sé en cuántos meses quiero pagar.' : `Me gustaría pagar en ${plazo.toLowerCase()}.`,
        val('f-ciudad') ? `Soy de ${val('f-ciudad')}.` : '',
        val('f-msg'),
        'Tengo mi INE listo.'
      ].filter(Boolean);
      const url = waLink(partes.join(' '));
      btn.classList.add('is-loading');
      const w = window.open('about:blank', '_blank');
      setTimeout(() => {
        btn.classList.remove('is-loading');
        if (w) w.location.href = url; else window.location.href = url;
      }, 600);
    });
  })();

  /* ---------- Cierre del bucle ---------- */
  window.addEventListener('load', () => { update(); setTimeout(geoReveal, 2000); });
})();
