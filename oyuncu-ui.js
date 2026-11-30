/* Habbo Arşiv - Oyuncu kartı (Oyuncular sekmesi, sorgu sonucu).
   index.html'deki ciz() işlevi, bu dosya yüklüyse çizimi OYUNCU_UI.ciz()'e bırakır; yüklü değilse eski görünüm çalışır.
   Kartın bölümleri: profil özeti (avatar, seviye, istatistikler) + simgeli sekmeler
   (Rozetler, Geçmiş, Arkadaşlar, Gruplar, Odalar, Fotoğraflar, Başarımlar). */
(function () {
  "use strict";

  const svg = d => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">' + d + "</svg>";
  const IC = {
    yildiz: svg('<path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>'),
    deneyim: svg('<path d="M7 2v11h3v9l7-12h-4l4-8z"/>'),
    rozet: svg('<circle cx="12" cy="9" r="5.5"/><path d="M8.2 13.6L6 21l6-3 6 3-2.2-7.4A7.5 7.5 0 0112 15.5a7.5 7.5 0 01-3.8-1.9z"/>'),
    arkadas: svg('<circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.8"/><path d="M2 20c0-3.6 3.1-6 7-6s7 2.4 7 6zM15.5 14.2c3.3.2 6.5 1.8 6.5 5.8h-4.2c0-2.3-.8-4.3-2.3-5.8z"/>'),
    grup: svg('<circle cx="12" cy="7.5" r="3.3"/><circle cx="5" cy="10" r="2.5"/><circle cx="19" cy="10" r="2.5"/><path d="M6.5 20c0-3.5 2.4-5.6 5.5-5.6s5.5 2.1 5.5 5.6zM1 19c0-2.6 1.6-4.2 4-4.5-.9 1.2-1.4 2.8-1.5 4.5zM23 19h-2.5c-.1-1.7-.6-3.3-1.5-4.5 2.4.3 4 1.9 4 4.5z"/>'),
    oda: svg('<path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>'),
    foto: svg('<path d="M12 15.2a3.2 3.2 0 100-6.4 3.2 3.2 0 000 6.4zM9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/>'),
    basarim: svg('<path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/>'),
    gecmis: svg('<path d="M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/>'),
  };

  const el = (tag, cls, txt) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  };
  const sayi = n => Number(n).toLocaleString("tr-TR");
  const bos = m => el("p", "oy-bos", m);
  const kucuk = s => String(s == null ? "" : s).toLocaleLowerCase("tr");
  const adres = otel => HABBO_ADRES[otel];

  function tarihSaat(v) {
    const d = new Date(v);
    return isNaN(d) ? "" : d.toLocaleString("tr-TR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }
  function unixTarih(t) {
    return new Date(t * 1000).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
  }
  const renk = h => (typeof h === "string" && /^#?[0-9a-f]{6}$/i.test(h)) ? (h[0] === "#" ? h : "#" + h) : "";

  // Avatar görseli (figür koduyla). tam: tüm vücut, değilse yalnızca kafa
  function avatarUrl(otel, figur, ad, yon, tam, boyut) {
    const q = figur ? "figure=" + encodeURIComponent(figur) : "user=" + encodeURIComponent(ad || "");
    return adres(otel) + "/habbo-imaging/avatarimage?" + q + "&size=" + (boyut || "m") + "&direction=" + yon + "&head_direction=" + yon +
      "&gesture=sml" + (tam ? "" : "&headonly=1");
  }
  function resim(src, cls) {
    const i = new Image();
    i.alt = ""; i.loading = "lazy"; i.decoding = "async"; if (cls) i.className = cls;
    i.src = src;
    return i;
  }

  /* ---------- sayfalı kart listesi: arama + sıralama + sayfa numaraları ---------- */
  // o: { boy, kart(x), ara(x)->metin, yer, sirala:[[etiket, karsilastir]], sinif, bos }
  function sayfala(kok, veri, o) {
    const boy = o.boy || 24, dizin = veri.map(x => ({ x, s: o.ara ? kucuk(o.ara(x)) : "" }));
    let q = "", sr = 0, sf = 1, tm;
    const arac = el("div", "oy-arac"), bilgi = el("p", "oy-bilgi"), grid = el("div", o.sinif || "oy-grid"), sayfa = el("div", "oy-sf");
    if (o.ara) {
      const g = el("input"); g.type = "search"; g.maxLength = 40; g.placeholder = o.yer || "Ara";
      g.autocomplete = "off"; g.spellcheck = false; g.setAttribute("aria-label", o.yer || "Ara");
      g.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { q = kucuk(g.value).trim(); sf = 1; ciz(); }, 150); };
      arac.append(g);
    }
    if (o.sirala && o.sirala.length > 1) {
      const s = el("select"); s.setAttribute("aria-label", "Sıralama");
      o.sirala.forEach((x, i) => s.add(new Option(x[0], String(i))));
      s.onchange = () => { sr = +s.value; sf = 1; ciz(); };
      arac.append(s);
    }
    if (arac.children.length) kok.append(arac);
    kok.append(bilgi, grid, sayfa);

    function git(n) { sf = n; ciz(); arac.children.length ? arac.scrollIntoView({ block: "start" }) : bilgi.scrollIntoView({ block: "start" }); }
    function dugme(etiket, n, aktif, kapali) {
      const b = el("button", "oy-sb" + (aktif ? " on" : ""), etiket); b.type = "button";
      if (aktif) b.setAttribute("aria-current", "page");
      if (kapali) b.disabled = true; else if (!aktif) b.onclick = () => git(n);
      return b;
    }
    function ciz() {
      let l = dizin.filter(d => !q || d.s.indexOf(q) >= 0);
      if (o.sirala) { const kar = o.sirala[sr][1]; l = l.slice().sort((a, b) => kar(a.x, b.x)); }
      const n = l.length, top = Math.max(1, Math.ceil(n / boy));
      if (sf > top) sf = top;
      grid.textContent = ""; sayfa.textContent = "";
      if (!n) { bilgi.textContent = o.bos || "Sonuç yok."; return; }
      const bas = (sf - 1) * boy, son = Math.min(bas + boy, n);
      bilgi.textContent = (bas + 1) + "–" + son + " / " + sayi(n) + " sonuç";
      const frag = document.createDocumentFragment();
      l.slice(bas, son).forEach(d => frag.append(o.kart(d.x)));
      grid.append(frag);
      if (top < 2) return;
      sayfa.append(dugme("‹ Önceki", sf - 1, false, sf === 1));
      const goster = new Set([1, top, sf - 1, sf, sf + 1]);
      if (sf <= 3) { goster.add(2); goster.add(3); goster.add(4); }
      if (sf >= top - 2) { goster.add(top - 1); goster.add(top - 2); goster.add(top - 3); }
      let onceki = 0;
      Array.from(goster).filter(p => p >= 1 && p <= top).sort((a, b) => a - b).forEach(p => {
        if (p - onceki > 1) sayfa.append(el("span", "oy-nk3", "…"));
        sayfa.append(dugme(String(p), p, p === sf, false)); onceki = p;
      });
      sayfa.append(dugme("Sonraki ›", sf + 1, false, sf === top));
    }
    ciz();
  }

  /* ---------- profil özeti ---------- */
  function hero(c, k, sayilar, git) {
    const u = c.u, otel = c.otel, kok = el("section", "oy-hero");

    const pas = el("aside", "oy-pas"), sahne = el("div", "oy-sahne");
    let yon = 2;
    if (u.figureString) {
      const im = new Image(); im.alt = ""; im.className = "oy-av";
      const yenile = () => { im.src = avatarUrl(otel, u.figureString, u.name, yon, true, "l"); };
      im.onerror = () => { im.remove(); };
      yenile(); sahne.append(im);
      const yb = el("div", "oy-yon");
      [["↺", "Sola döndür", 7], ["↻", "Sağa döndür", 1]].forEach(x => {
        const b = el("button", "oy-yb", x[0]); b.type = "button"; b.setAttribute("aria-label", x[1]); b.title = x[1];
        b.onclick = () => { yon = (yon + x[2]) % 8; yenile(); };
        yb.append(b);
      });
      pas.append(sahne, yb);
    } else pas.append(sahne);

    const sec = Array.isArray(u.selectedBadges) ? u.selectedBadges.slice(0, 5) : [];
    if (sec.length && typeof tile === "function") {
      const rz = el("div", "oy-rozetler");
      sec.forEach(x => {
        if (!x || !x.code) return;
        const a = c.arsiv[String(x.code).toLowerCase()], ad = (a && a.name) || x.name || x.code;
        const s = el("span", "oy-rz"); s.title = ad + " · " + x.code; s.append(tile({ code: x.code }));
        rz.append(s);
      });
      pas.append(rz);
    }
    const ot = el("div", "oy-otel"); ot.innerHTML = flag(otel); ot.append(NAMES[otel]);
    pas.append(ot);

    const ana = el("div", "oy-ana"), ust = el("div", "oy-ust");
    ust.append(el("h3", "oy-ad", u.name));
    if (typeof k.online === "boolean") ust.append(el("span", "oy-durum" + (k.online ? " on" : ""), k.online ? "Çevrimiçi" : "Çevrimdışı"));
    ana.append(ust);
    if (u.motto) ana.append(el("p", "oy-motto", u.motto));

    if (k.currentLevel != null) {
      const sv = el("div", "oy-sv"); sv.append(el("b", "", "Seviye " + k.currentLevel));
      if (k.currentLevelCompletePercent != null) {
        const yz = Math.max(0, Math.min(100, Math.round(Number(k.currentLevelCompletePercent) || 0)));
        const bar = el("div", "oy-lb"), i = el("i"); i.style.width = yz + "%"; bar.append(i);
        sv.append(bar, el("span", "", "%" + yz));
      }
      ana.append(sv);
    }

    const st = [];
    if (k.starGemCount != null) st.push(["yildiz", "Yıldız taşı", sayi(k.starGemCount), "#4da3ff"]);
    if (k.totalExperience != null) st.push(["deneyim", "Deneyim", sayi(k.totalExperience), "#ffc933"]);
    if (c.rozetler) st.push(["rozet", "Rozet", sayi(c.rozetler.length), "#3fd18a", "r"]);
    if (sayilar) st.push(["arkadas", "Arkadaş", sayi(sayilar.arkadas), "#ff7ab8", "a"], ["grup", "Grup", sayi(sayilar.grup), "#b48cff", "g"], ["oda", "Oda", sayi(sayilar.oda), "#ff9a4a", "o"]);
    if (st.length) {
      const w = el("div", "oy-st");
      st.forEach(x => {
        const t = el(x[4] ? "button" : "div", "oy-k"); if (x[4]) { t.type = "button"; t.onclick = () => git(x[4]); }
        t.style.setProperty("--k", x[3]);
        const ik = el("span", "oy-ki"); ik.innerHTML = IC[x[0]];
        const kv = el("span", "oy-kv"); kv.append(el("b", "", x[2]), el("small", "", x[1]));
        t.append(ik, kv); w.append(t);
      });
      ana.append(w);
    }

    const meta = el("div", "oy-meta");
    const uy = c.gun(k.memberSince), sg = tarihSaat(k.lastAccessTime) || c.gun(k.lastAccessTime);
    [["Üyelik", uy], ["Son giriş", sg]].forEach(x => {
      if (!x[1]) return;
      const m = el("span", "oy-m"); m.append(el("span", "", x[0]), el("b", "", x[1])); meta.append(m);
    });
    const ln = el("a", "oy-link", "Habbo'da aç ↗"); ln.target = "_blank"; ln.rel = "noopener noreferrer";
    ln.href = adres(otel) + "/profile/" + encodeURIComponent(u.name);
    meta.append(ln);
    ana.append(meta);

    kok.append(pas, ana);
    return kok;
  }

  /* ---------- sekme içerikleri ---------- */
  function rozetSek(kok, c) {
    if (!c.rozetler.length) { kok.append(bos("Rozeti yok.")); return; }
    const l = c.rozetler.map(x => {
      const k = String(x.code).toLowerCase();
      return c.arsiv[k] || { code: x.code, name: x.name || x.code, desc: x.description || "", hotels: [c.otel], _k: k };
    });
    const sr = b => { const v = c.sira[b.code.toLowerCase()]; return v == null ? 1e9 : v; };
    sayfala(kok, l, {
      boy: 60, sinif: "out grid", kart: item, ara: b => b.name + " " + b.code, yer: "Rozet adı ya da kodu ara",
      sirala: [["Yeniden eskiye", (a, b) => sr(a) - sr(b)], ["Koda göre (A–Z)", (a, b) => coll.compare(a.code, b.code)], ["Ada göre (A–Z)", (a, b) => coll.compare(a.name, b.name)]],
    });
  }

  function arkadasSek(kok, c, l) {
    if (!l.length) { kok.append(bos("Arkadaş listesi boş ya da gizli.")); return; }
    sayfala(kok, l, {
      boy: 24, sinif: "oy-grid dar", yer: "Arkadaş ara", bos: "Bu adda bir arkadaş yok.",
      ara: f => (f.name || "") + " " + (f.motto || ""),
      sirala: [["Çevrimiçi olanlar önde", (a, b) => (b.online ? 1 : 0) - (a.online ? 1 : 0) || coll.compare(a.name || "", b.name || "")], ["Ada göre (A–Z)", (a, b) => coll.compare(a.name || "", b.name || "")]],
      kart: f => {
        const b = el("button", "oy-c ar"); b.type = "button"; b.title = "Oyuncuyu sorgula";
        const h = el("span", "oy-ha"); h.append(resim(avatarUrl(c.otel, typeof f.figureString === "string" ? f.figureString : "", f.name, 2, false, "m")));
        const m = el("span", "oy-am"); m.append(el("b", "", f.name || "?"));
        if (f.motto) m.append(el("small", "", f.motto));
        b.append(h, m);
        if (f.online) { const d = el("i", "oy-dot"); d.title = "Çevrimiçi"; b.append(d); }
        b.onclick = () => { if (f.name) c.sorgula(f.name); };
        return b;
      },
    });
  }

  const GRUP_TURU = { NORMAL: "Normal", EXCLUSIVE: "Özel", PRIVATE: "Gizli", LARGE: "Geniş" };
  function grupSek(kok, c, l) {
    if (!l.length) { kok.append(bos("Grubu yok.")); return; }
    sayfala(kok, l, {
      boy: 12, yer: "Grup ara", bos: "Bu adda bir grup yok.", ara: g => (g.name || "") + " " + (g.description || ""),
      sirala: [["Yönetici olduğu önde", (a, b) => (b.isAdmin ? 1 : 0) - (a.isAdmin ? 1 : 0) || coll.compare(a.name || "", b.name || "")], ["Ada göre (A–Z)", (a, b) => coll.compare(a.name || "", b.name || "")]],
      kart: g => {
        const k = el("div", "oy-c"), ust = el("div", "oy-ct");
        if (g.badgeCode) ust.append(resim(adres(c.otel) + "/habbo-imaging/badge/" + encodeURIComponent(g.badgeCode) + ".gif"));
        const r1 = renk(g.primaryColour), r2 = renk(g.secondaryColour);
        if (r1 || r2) {
          const n = el("span", "oy-nk");
          [r1, r2].forEach(x => { if (x) { const i = el("i"); i.style.background = x; n.append(i); } });
          ust.append(n);
        }
        const gv = el("div", "oy-cg"); gv.append(el("b", "oy-cb", g.name || "Adsız grup"), el("span", "oy-cs", g.description || "Açıklama paylaşılmıyor."));
        const pl = el("div", "oy-pl");
        pl.append(el("span", "oy-p" + (g.isAdmin ? " ac" : ""), g.isAdmin ? "Yönetici" : "Üye"));
        const tur = typeof g.type === "string" ? (GRUP_TURU[g.type.toUpperCase()] || "") : "";
        if (tur) pl.append(el("span", "oy-p", tur));
        gv.append(pl); k.append(ust, gv);
        return k;
      },
    });
  }

  function odaSek(kok, c, l) {
    if (!l.length) { kok.append(bos("Odası yok.")); return; }
    sayfala(kok, l, {
      boy: 12, yer: "Oda ara", bos: "Bu adda bir oda yok.", ara: o => (o.name || "") + " " + (o.description || ""),
      sirala: [["Puana göre", (a, b) => (b.rating || 0) - (a.rating || 0)], ["Yeniden eskiye", (a, b) => String(b.creationTime || "").localeCompare(String(a.creationTime || ""))], ["Ada göre (A–Z)", (a, b) => coll.compare(a.name || "", b.name || "")]],
      kart: o => {
        const id = o.id != null ? o.id : null;
        const k = el(id != null ? "a" : "div", "oy-c hv");
        if (id != null) { k.href = adres(c.otel) + "/room/" + encodeURIComponent(id); k.target = "_blank"; k.rel = "noopener noreferrer"; }
        const ust = el("div", "oy-ct oda");
        if (o.imageUrl) ust.append(resim(o.imageUrl));
        else { const ik = el("span", "oy-bi"); ik.innerHTML = IC.oda; ust.append(ik); }
        const gv = el("div", "oy-cg"); gv.append(el("b", "oy-cb", o.name || "Adsız oda"), el("span", "oy-cs", o.description || "Açıklama yok."));
        const pl = el("div", "oy-pl");
        if (o.rating != null) pl.append(el("span", "oy-p ac", "★ " + o.rating));
        if (o.maximumVisitors) pl.append(el("span", "oy-p", "Kapasite " + o.maximumVisitors));
        const gn = o.creationTime ? c.gun(o.creationTime) : "";
        if (gn) pl.append(el("span", "oy-p", gn));
        gv.append(pl); k.append(ust, gv);
        return k;
      },
    });
  }

  function basarimSek(kok, c) {
    const yer = el("div"); kok.append(yer); yer.append(bos("Yükleniyor…"));
    c.iste(adres(c.otel) + "/api/public/achievements/" + encodeURIComponent(c.u.uniqueId)).then(v => {
      const l = c.liste(v, "achievements"); yer.textContent = "";
      if (!l.length) { yer.append(bos("Başarım bilgisi yok.")); return; }
      // Oyuncunun kendi rozetlerinden her başarımın en yüksek seviyeli görselini bul (ACH_RoomEntry6 gibi)
      const achKod = {};
      c.rozetler.forEach(r => {
        const m = /^ACH_(.+?)(\d+)$/i.exec(String(r.code));
        if (m) { const k = m[1].toLowerCase(), n = +m[2]; if (!achKod[k] || n > achKod[k].n) achKod[k] = { n, c: r.code }; }
      });
      let topla = 0;
      const ogeler = l.map(x => {
        const a = x.achievement || x, ham0 = a.name || a.title || x.name || x.achievementName || "Başarım", ham = String(ham0).replace(/\s+/g, "");
        const ad = String(ham0).replace(/([a-z])([A-Z])/g, "$1 $2");
        const skor = x.score != null ? x.score : (a.score != null ? a.score : null);
        if (typeof skor === "number") topla += skor;
        const lv = x.level != null ? x.level : a.level, ik = achKod[ham.toLowerCase()], kod = ik ? ik.c : "ACH_" + ham + (lv != null ? lv : "");
        // Oyundaki Türkçe ad: o seviyenin rozet adı (yoksa en yüksek sahip olunan seviye, o da yoksa İngilizce ad)
        const tb = c.arsiv[("ACH_" + ham + (lv != null ? lv : "")).toLowerCase()] || c.arsiv[String(kod).toLowerCase()];
        return { ad: tb && tb.name && tb.name !== tb.code ? tb.name : ad, kod, lv, skor, acik: tb && tb.desc ? tb.desc : "" };
      });
      if (topla) {
        const oz = el("div", "oy-oz"); oz.append(el("span", "", "Toplam başarım puanı"), el("b", "", sayi(topla)));
        yer.append(oz);
      }
      sayfala(yer, ogeler, {
        boy: 24, yer: "Başarım ara", bos: "Bu adda bir başarım yok.", ara: x => x.ad + " " + x.kod,
        sirala: [["Puana göre", (a, b) => (b.skor || 0) - (a.skor || 0) || coll.compare(a.ad, b.ad)], ["Seviyeye göre", (a, b) => (b.lv || 0) - (a.lv || 0) || coll.compare(a.ad, b.ad)], ["Ada göre (A–Z)", (a, b) => coll.compare(a.ad, b.ad)]],
        kart: x => {
          const k = el("div", "oy-c ba"); if (x.acik) k.title = x.acik;
          const ust = el("div", "oy-ct kucuk"); if (typeof tile === "function") ust.append(tile({ code: x.kod }));
          const gv = el("div", "oy-cg"); gv.append(el("b", "oy-cb", x.ad), el("code", "oy-kod", x.kod));
          const pl = el("div", "oy-pl");
          if (x.lv != null) pl.append(el("span", "oy-p ac", "Seviye " + x.lv));
          if (x.skor != null) pl.append(el("span", "oy-p", sayi(x.skor) + " puan"));
          gv.append(pl); k.append(ust, gv);
          return k;
        },
      });
    }).catch(() => { yer.textContent = ""; yer.append(bos("Başarımlar şu an alınamadı.")); });
  }

  function gecmisSek(kok, c) {
    const gm = c.g.gecmis || {}, ad = gm.ad || [], mt = gm.motto || [], fg = gm.figur || [];
    if (ad.length + mt.length + fg.length <= 3) {
      kok.append(bos("Henüz kayıtlı bir değişiklik yok" + (c.g.ilk_gorulme ? " (kayıt " + unixTarih(c.g.ilk_gorulme) + " tarihinde başladı)" : "") +
        ". Bu oyuncunun bundan sonraki ad, motto ve görünüş değişiklikleri burada birikecek."));
    }
    function bolum(baslik, n, icerik) {
      const b = el("div", "oy-gb"), h = el("h4"); h.append(baslik, el("i", "", String(n)));
      b.append(h, icerik); kok.append(b);
    }
    function zaman(kayitlar, metin) {
      const w = el("div", "oy-zam");
      kayitlar.forEach((k, i) => {
        const it = el("div", "oy-zi" + (i === 0 ? " simdi" : ""));
        it.append(el("b", "", metin(k)), el("small", "", unixTarih(k.tarih)));
        if (i === 0) it.append(el("em", "", "Şimdiki"));
        w.append(it);
      });
      return w;
    }
    if (ad.length) bolum("Adlar", ad.length, zaman(ad, k => k.deger || "(boş)"));
    if (mt.length) bolum("Mottolar", mt.length, zaman(mt, k => k.deger || "(boş)"));
    if (fg.length) {
      const w = el("div", "oy-gor");
      fg.forEach((k, i) => {
        const t = el("div", "oy-go" + (i === 0 ? " simdi" : ""));
        t.append(resim(avatarUrl(c.otel, k.deger || "", c.u.name, 2, true, "m")), el("small", "", unixTarih(k.tarih)));
        if (i === 0) t.append(el("em", "", "Şimdiki"));
        w.append(t);
      });
      bolum("Görünüşler", fg.length, w);
    }
  }

  /* ---------- kartın tamamı ---------- */
  function ciz(c) {
    const kok = c.kok; kok.textContent = "";
    const root = el("div", "oy"), u = c.u, k = (c.p && c.p.user) || u;
    const arkadaslar = c.p ? c.liste(c.p.friends, "friends") : [];
    const gruplar = c.p ? c.liste(c.p.groups, "groups") : [];
    const odalar = c.p ? c.liste(c.p.rooms, "rooms") : [];
    let git = () => {};
    root.append(hero(c, k, c.rozetler && c.p ? { arkadas: arkadaslar.length, grup: gruplar.length, oda: odalar.length } : null, id => git(id)));

    if (!c.rozetler) {
      root.append(bos("Bu oyuncunun profili gizli, bilgileri görüntülenemiyor."));
      kok.append(root); return;
    }

    const sekmeler = [["r", "rozet", "Rozetler", c.rozetler.length]];
    if (c.g) sekmeler.push(["h", "gecmis", "Geçmiş"]);
    if (c.p) sekmeler.push(["a", "arkadas", "Arkadaşlar", arkadaslar.length], ["g", "grup", "Gruplar", gruplar.length], ["o", "oda", "Odalar", odalar.length]);
    if (window.FOTO_UI && FOTO_UI.oyuncuFotolari && u.uniqueId) sekmeler.push(["f", "foto", "Fotoğraflar"]);
    sekmeler.push(["b", "basarim", "Başarımlar"]);

    const nav = el("nav", "oy-sek"), alan = el("div", "oy-alan"), dugmeler = {};
    nav.setAttribute("aria-label", "Oyuncu bölümleri");
    let aktif = "";
    function sekme(id) {
      if (!dugmeler[id]) return;
      aktif = id;
      Object.keys(dugmeler).forEach(x => dugmeler[x].setAttribute("aria-pressed", x === id ? "true" : "false"));
      alan.textContent = "";
      if (id === "r") rozetSek(alan, c);
      if (id === "h") gecmisSek(alan, c);
      if (id === "a") arkadasSek(alan, c, arkadaslar);
      if (id === "g") grupSek(alan, c, gruplar);
      if (id === "o") odaSek(alan, c, odalar);
      if (id === "f") FOTO_UI.oyuncuFotolari(alan, { ad: u.name, otel: c.otel, id: u.uniqueId });
      if (id === "b") basarimSek(alan, c);
    }
    sekmeler.forEach(s => {
      const b = el("button", "oy-t"); b.type = "button"; b.innerHTML = IC[s[1]];
      b.append(s[2]);
      if (s[3] != null) b.append(el("i", "", sayi(s[3])));
      b.onclick = () => { sekme(s[0]); };
      dugmeler[s[0]] = b; nav.append(b);
    });
    git = id => { if (dugmeler[id]) { sekme(id); nav.scrollIntoView({ block: "start" }); } };
    root.append(nav, alan); kok.append(root);
    sekme("r");
  }

  // Sorgu sürerken gösterilen iskelet
  function yukleniyor(kok) {
    kok.textContent = "";
    const root = el("div", "oy oy-sk"), h = el("section", "oy-hero");
    const pas = el("aside", "oy-pas"), ana = el("div", "oy-ana");
    pas.append(el("div", "oy-b oy-ba"));
    ana.append(el("div", "oy-b oy-b1"), el("div", "oy-b oy-b2"), el("div", "oy-b oy-b3"));
    const st = el("div", "oy-st"); for (let i = 0; i < 6; i++) st.append(el("div", "oy-b oy-b4"));
    ana.append(st); h.append(pas, ana); root.append(h);
    root.setAttribute("aria-busy", "true");
    kok.append(root);
  }

  window.OYUNCU_UI = { ciz, yukleniyor };
})();
