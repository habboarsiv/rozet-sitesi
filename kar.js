/* Habbo Arşiv – kış teması: kar yağışı ❄️
 * Sayfa açılınca kendiliğinden başlar. Sessizdir.
 * - Sadece 1 Aralık – 6 Ocak arasında çalışır (CONFIG.alwaysOn ile her zaman açılabilir)
 * - Sol alttaki ❄ butonuyla kapatılıp açılabilir, tercih hatırlanır
 * - "Hareketi azalt" ayarı açıksa hiç çalışmaz, sekme arka plandayken durur
 * Kaldırmak için HTML dosyalarındaki kar.js satırını sil.
 */
(() => {
  'use strict';

  const CONFIG = {
    alwaysOn: false,      // true yaparsan tarih kontrolü kapanır (test için)
    maxFlakes: 170,
    pxPerFlake: 9000,     // küçük sayı = daha yoğun kar
    fadeInMs: 2500,
    storageKey: 'kar-acik',
  };

  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Sezon kontrolü: 1 Aralık – 6 Ocak
  const now = new Date();
  const m = now.getMonth() + 1, d = now.getDate();
  const sezon = m === 12 || (m === 1 && d <= 6);
  if (!sezon && !CONFIG.alwaysOn) return;

  /* ---------- tercih ---------- */
  function tercihOku() {
    try { return localStorage.getItem(CONFIG.storageKey) !== '0'; } catch (_) { return true; }
  }
  function tercihYaz(v) {
    try { localStorage.setItem(CONFIG.storageKey, v ? '1' : '0'); } catch (_) {}
  }

  /* ---------- kar tanesi sprite'ı (koyu ve açık temada görünsün diye beyaz + mavimsi kenar) ---------- */
  function spriteYap() {
    const s = document.createElement('canvas');
    s.width = s.height = 64;
    const c = s.getContext('2d');
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.6, 'rgba(255,255,255,.92)');
    g.addColorStop(1, 'rgba(235,244,255,.0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(32, 32, 30, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(110,160,230,.35)';
    c.lineWidth = 2;
    c.beginPath(); c.arc(32, 32, 22, 0, Math.PI * 2); c.stroke();
    return s;
  }

  /* ---------- durum ---------- */
  let canvas, ctx, W = 0, H = 0, dpr = 1;
  let flakes = [];
  let raf = 0, last = 0, start = 0;
  let acik = tercihOku();
  let calisiyor = false;
  const sprite = spriteYap();

  function say() {
    return Math.max(40, Math.min(CONFIG.maxFlakes, Math.round((W * H) / CONFIG.pxPerFlake)));
  }

  function tane(rastgeleY) {
    const r = 1.3 + Math.pow(Math.random(), 1.6) * 3.4;   // çoğu küçük, birkaçı büyük
    return {
      x: Math.random() * W,
      y: rastgeleY ? Math.random() * H : -10 - Math.random() * 40,
      r,
      vy: 22 + r * 13 + Math.random() * 10,
      faz: Math.random() * Math.PI * 2,
      hiz: 0.5 + Math.random() * 1.1,
      sal: 8 + Math.random() * 22,
      a: 0.4 + (r / 4.7) * 0.55,
    };
  }

  function boyutla() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = say();
    while (flakes.length < n) flakes.push(tane(true));
    flakes.length = Math.min(flakes.length, n);
  }

  function kare(t) {
    if (!calisiyor) return;
    const dt = Math.min((t - last) / 1000, 0.05);
    last = t;
    const sn = t / 1000;
    const giris = Math.min(1, (t - start) / CONFIG.fadeInMs);

    // yavaşça değişen rüzgâr + ara sıra esen hafif esinti
    const ruzgar = Math.sin(sn * 0.12) * 14 + Math.max(0, Math.sin(sn * 0.37)) * 10;

    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.y += f.vy * dt;
      f.x += ruzgar * (0.35 + f.r / 4.7) * dt;
      f.faz += f.hiz * dt;
      if (f.y > H + 10) { flakes[i] = tane(false); continue; }
      if (f.x > W + 20) f.x = -20;
      else if (f.x < -20) f.x = W + 20;
      const x = f.x + Math.sin(f.faz) * f.sal * 0.5;
      const boy = f.r * 2.6;
      ctx.globalAlpha = f.a * giris;
      ctx.drawImage(sprite, x - boy / 2, f.y - boy / 2, boy, boy);
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(kare);
  }

  function baslat() {
    if (calisiyor) return;
    canvas.style.display = '';
    calisiyor = true;
    start = performance.now();
    last = start;
    raf = requestAnimationFrame(kare);
  }

  function durdur() {
    calisiyor = false;
    cancelAnimationFrame(raf);
    if (ctx) ctx.clearRect(0, 0, W, H);
    if (canvas) canvas.style.display = 'none';
  }

  /* ---------- buton ---------- */
  function butonYap() {
    const st = document.createElement('style');
    st.textContent =
      '.kar-btn{position:fixed;left:16px;bottom:16px;z-index:55;width:40px;height:40px;border-radius:50%;' +
      'display:grid;place-items:center;font-size:18px;line-height:1;cursor:pointer;padding:0;' +
      'color:var(--ink,#fff);background:var(--surface,rgba(20,30,60,.85));border:1px solid var(--line,rgba(255,255,255,.18));' +
      'box-shadow:0 6px 18px rgba(0,0,0,.28);transition:transform .2s,opacity .2s}' +
      '.kar-btn:hover{transform:translateY(-2px) scale(1.06)}' +
      '.kar-btn:focus-visible{outline:2px solid var(--c1,#5aa7ff);outline-offset:3px}' +
      '.kar-btn[aria-pressed="false"]{opacity:.55;filter:grayscale(1)}';
    document.head.appendChild(st);

    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'kar-btn';
    b.textContent = '❄';
    b.setAttribute('aria-pressed', String(acik));
    b.setAttribute('aria-label', 'Kar yağışını aç/kapat');
    b.title = 'Kar yağışını aç/kapat';
    b.addEventListener('click', () => {
      acik = !acik;
      tercihYaz(acik);
      b.setAttribute('aria-pressed', String(acik));
      acik ? baslat() : durdur();
    });
    document.body.appendChild(b);
  }

  /* ---------- kurulum ---------- */
  function init() {
    canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {
      position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: '55',
    });
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    boyutla();
    window.addEventListener('resize', boyutla);
    butonYap();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { cancelAnimationFrame(raf); calisiyor = false; }
      else if (acik) { calisiyor = false; baslat(); }
    });

    if (acik) baslat(); else durdur();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
