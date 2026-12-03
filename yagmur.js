/* Habbo Arşiv – logo easter egg: yağmur 🌧️
 * Logoya 2,5 sn içinde 5 kez tıkla -> gök gürültüsü + yağmur.
 * Ses dosyası yok, hepsi Web Audio ile üretilir.
 */
(() => {
  'use strict';

  const CONFIG = {
    // Üst bar logosu (.sh-logo) ve alt bilgi logosu (.ft-logo). Header JS ile sonradan eklense bile çalışsın diye delegasyon kullanılıyor.
    selector: '.sh-logo, .ft-logo',
    clicksNeeded: 5,
    clickWindowMs: 2500,
    rainDurationMs: 14000,
    fadeInMs: 2500,
    fadeOutMs: 3500,
    color: '150, 190, 255',
  };

  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* ---------------- SES ---------------- */
  let ctx = null, master = null, noiseBuf = null;
  let rainNodes = null;

  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
      // 2 sn beyaz gürültü
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function noiseSource() {
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    s.loop = true;
    return s;
  }

  // Tıklama sesi: her tıkta biraz daha tiz damla
  function plink(step) {
    if (!audio()) return;
    const t = ctx.currentTime;
    const f = 520 * Math.pow(2, step / 6);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f * 1.5, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.3);
  }

  function thunder(delay = 0, strength = 1) {
    if (!audio()) return;
    const t = ctx.currentTime + delay;
    const n = noiseSource();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(400, t);
    lp.frequency.exponentialRampToValueAtTime(70, t + 3);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.9 * strength, t + 0.15);
    g.gain.setTargetAtTime(0.0001, t + 0.4, 0.9);
    n.connect(lp).connect(g).connect(master);
    n.start(t);
    n.stop(t + 5);
  }

  function startRainSound() {
    if (!audio()) return;
    const t = ctx.currentTime;
    const n1 = noiseSource();
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 900;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 4000;
    bp.Q.value = 0.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.22, t + CONFIG.fadeInMs / 1000);
    n1.connect(hp).connect(bp).connect(g).connect(master);
    n1.start(t);

    // alçak "gürültülü" zemin
    const n2 = noiseSource();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 600;
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.linearRampToValueAtTime(0.1, t + CONFIG.fadeInMs / 1000);
    n2.connect(lp).connect(g2).connect(master);
    n2.start(t);

    rainNodes = { sources: [n1, n2], gains: [g, g2] };
  }

  function stopRainSound() {
    if (!rainNodes || !ctx) return;
    const t = ctx.currentTime;
    const { sources, gains } = rainNodes;
    gains.forEach(g => {
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(0.0001, t + CONFIG.fadeOutMs / 1000);
    });
    sources.forEach(s => s.stop(t + CONFIG.fadeOutMs / 1000 + 0.1));
    rainNodes = null;
  }

  function dropTick() {
    if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = 900 + Math.random() * 1600;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.025, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.12);
  }

  /* ---------------- GÖRSEL ---------------- */
  let raining = false;
  let canvas, c2d, W, H, dpr, raf;
  let drops = [], splashes = [];
  let flash = 0;
  let startTime = 0, intensity = 0, ending = false;
  let nextLightning = 0, nextTick = 0;

  const LAYERS = [
    { speed: 520, len: 10, width: 0.8, alpha: 0.25 },
    { speed: 820, len: 18, width: 1.1, alpha: 0.4 },
    { speed: 1200, len: 30, width: 1.5, alpha: 0.6 },
  ];
  const WIND = 0.18;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeDrop(initial) {
    const l = Math.random() < 0.5 ? 0 : (Math.random() < 0.6 ? 1 : 2);
    const L = LAYERS[l];
    return {
      x: Math.random() * (W + 200) - 100,
      y: initial ? Math.random() * H : -L.len - Math.random() * 200,
      l,
      v: L.speed * (0.85 + Math.random() * 0.3),
    };
  }

  function startRain() {
    if (raining) return;
    raining = true;
    ending = false;
    document.documentElement.classList.add('yagmur-aktif');
    canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {
      position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: '99999',
    });
    document.body.appendChild(canvas);
    c2d = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);

    const count = Math.min(Math.round(W / 4), 380);
    drops = Array.from({ length: count }, () => makeDrop(true));
    splashes = [];
    startTime = performance.now();
    last = startTime;
    nextLightning = startTime + 3500 + Math.random() * 2500;

    thunder(0, 0.8);
    setTimeout(startRainSound, 700);
    raf = requestAnimationFrame(frame);
  }

  function endRain() {
    if (!raining || ending) return;
    ending = true;
    endStart = performance.now();
    stopRainSound();
  }

  function cleanup() {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
    canvas.remove();
    raining = false;
    ending = false;
    document.documentElement.classList.remove('yagmur-aktif');
  }

  let last = 0, endStart = 0;

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const elapsed = now - startTime;

    // yoğunluk: yavaş başla, yavaş bitir
    if (ending) {
      intensity = Math.max(0, 1 - (now - endStart) / CONFIG.fadeOutMs);
      if (intensity <= 0) return cleanup();
    } else {
      intensity = Math.min(1, elapsed / CONFIG.fadeInMs);
      if (elapsed > CONFIG.rainDurationMs) endRain();
    }

    c2d.clearRect(0, 0, W, H);

    // hafif kararma
    c2d.fillStyle = `rgba(10, 18, 40, ${0.22 * intensity})`;
    c2d.fillRect(0, 0, W, H);

    // şimşek
    if (!ending && now > nextLightning) {
      flash = 0.55 + Math.random() * 0.3;
      thunder(0.5 + Math.random() * 1.2, 1);
      nextLightning = now + 4500 + Math.random() * 5000;
    }
    if (flash > 0.01) {
      c2d.fillStyle = `rgba(220, 230, 255, ${flash})`;
      c2d.fillRect(0, 0, W, H);
      flash *= 0.88;
    }

    // damlalar
    const visible = Math.floor(drops.length * intensity);
    for (let i = 0; i < visible; i++) {
      const d = drops[i];
      const L = LAYERS[d.l];
      d.y += d.v * dt;
      d.x += d.v * WIND * dt;
      if (d.y > H) {
        // sadece yakın katmanlar sıçrar
        if (d.l > 0 && Math.random() < 0.5) {
          splashes.push({ x: d.x, y: H - 2 - Math.random() * 6, r: 1, max: 5 + d.l * 3, a: 0.5 });
        }
        drops[i] = makeDrop(false);
        continue;
      }
      c2d.strokeStyle = `rgba(${CONFIG.color}, ${L.alpha})`;
      c2d.lineWidth = L.width;
      c2d.beginPath();
      c2d.moveTo(d.x, d.y);
      c2d.lineTo(d.x - L.len * WIND, d.y - L.len);
      c2d.stroke();
    }

    // sıçramalar
    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i];
      s.r += 40 * dt;
      s.a -= 1.6 * dt;
      if (s.a <= 0 || s.r > s.max) { splashes.splice(i, 1); continue; }
      c2d.strokeStyle = `rgba(${CONFIG.color}, ${s.a * intensity})`;
      c2d.lineWidth = 1;
      c2d.beginPath();
      c2d.ellipse(s.x, s.y, s.r, s.r * 0.35, 0, 0, Math.PI * 2);
      c2d.stroke();
    }

    // ara sıra tek tek damla sesi
    if (!ending && now > nextTick) {
      dropTick();
      nextTick = now + 120 + Math.random() * 380;
    }

    raf = requestAnimationFrame(frame);
  }

  /* ---------------- TIKLAMA MANTIĞI ---------------- */
  let clicks = 0, timer = null;

  function shake(el, n) {
    const target = el.querySelector('.logo') || el;
    const a = 1 + n * 0.9;
    if (target.animate) {
      target.animate(
        [
          { transform: 'translate(0,0) rotate(0) scale(1)' },
          { transform: `translate(${-a}px, 0) rotate(${-a * 2}deg) scale(${1 + n * 0.04})` },
          { transform: `translate(${a}px, 0) rotate(${a * 2}deg) scale(${1 + n * 0.04})` },
          { transform: 'translate(0,0) rotate(0) scale(1)' },
        ],
        { duration: 240, easing: 'ease-out' }
      );
    }
  }

  function samePage(a) {
    if (!a || !a.href) return false;
    const u = new URL(a.href, location.href);
    const strip = p => p.replace(/index\.html$/, '').replace(/\/$/, '');
    return u.origin === location.origin && strip(u.pathname) === strip(location.pathname);
  }

  function onLogoClick(e) {
    const el = e.target.closest(CONFIG.selector);
    if (!el) return;
    const link = el.closest('a');
    // Zaten ana sayfadaysak linke tıklamak sayfayı yenilemesin
    if (samePage(link)) e.preventDefault();

    clicks++;
    clearTimeout(timer);
    timer = setTimeout(() => { clicks = 0; }, CONFIG.clickWindowMs);

    shake(el, clicks);
    plink(clicks);

    if (clicks >= CONFIG.clicksNeeded) {
      clicks = 0;
      clearTimeout(timer);
      raining ? endRain() : startRain();
    }
  }

  function init() {
    // Logo sonradan DOM'a eklense de çalışsın diye delegasyon
    document.addEventListener('click', onLogoClick);
    const st = document.createElement('style');
    st.textContent = '.yagmur-aktif .sh-logo .logo{filter:drop-shadow(0 0 10px var(--c2, #6fb0ff))}';
    document.head.appendChild(st);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
