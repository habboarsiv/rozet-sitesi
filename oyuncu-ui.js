/* Habbo Arşiv - Oyuncu kartı (Oyuncular sekmesi, sorgu sonucu).
   index.html'deki ciz() işlevi, bu dosya yüklüyse çizimi OYUNCU_UI.ciz()'e bırakır; yüklü değilse eski görünüm çalışır.
   Tasarım sitenin kendi bileşenlerini kullanır: ana sayfadaki renkli noktalı hap sekmeler, rozet kartları ve sayaç şeridi.
   Sekmeler: Genel (taktığı rozetler + son fotoğraflar), Rozetler, Geçmiş, Arkadaşlar, Gruplar, Odalar, Fotoğraflar, Başarımlar. */
(function () {
  "use strict";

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
  // Avatar görseli (figür koduyla; kod yoksa kullanıcı adıyla). tam: tüm vücut, değilse yalnızca kafa
  function avatarUrl(otel, figur, ad, tam, boyut) {
    const q = figur ? "figure=" + encodeURIComponent(figur) : "user=" + encodeURIComponent(ad || "");
    return adres(otel) + "/habbo-imaging/avatarimage?" + q + "&size=" + (boyut || "m") + "&direction=2&head_direction=3&gesture=sml" + (tam ? "" : "&headonly=1");
  }
  function resim(src) {
    const i = new Image();
    i.alt = ""; i.loading = "lazy"; i.decoding = "async";
    i.src = src;
    return i;
  }
  const svg = d => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">' + d + "</svg>";
  const EV = svg('<path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>');
  // Adresi https'e çevirir (// ve http:// ile başlayanlar); geçersizse boş döner
  const httpsYap = u => typeof u !== "string" || !u ? "" : u.indexOf("//") === 0 ? "https:" + u : u.indexOf("http://") === 0 ? "https://" + u.slice(7) : u.indexOf("https://") === 0 ? u : "";

  // Oda görseli: Habbo odada birkaç görsel alanı verebilir. Sırayla denenir; hiçbiri açılmazsa bozuk görsel yerine ev simgesi çıkar.
  function odaGorseli(o) {
    const kaynaklar = [o.thumbnailUrl, o.imageUrl, o.thumbnail].map(httpsYap).filter((x, i, a) => x && a.indexOf(x) === i);
    const kap = el("span", "oy-og");
    function simge() { kap.textContent = ""; const b = el("span", "oy-bi"); b.innerHTML = EV; kap.append(b); }
    if (!kaynaklar.length) { simge(); return kap; }
    const im = new Image(); im.alt = ""; im.loading = "lazy"; im.decoding = "async"; im.referrerPolicy = "no-referrer";
    let n = 0;
    im.onerror = () => { n++; if (n < kaynaklar.length) im.src = kaynaklar[n]; else simge(); };
    im.src = kaynaklar[0];
    kap.append(im);
    return kap;
  }

  const bayrakSatiri = (otel, ad) => { const s = el("span", "oy-fl"); s.innerHTML = flag(otel); s.append(ad); return s; };

  /* ---------- liste: arama + sıralama + "Daha fazla göster" (sitenin diğer listeleri gibi) ---------- */
  // o: { boy, kart(x), ara(x)->metin, yer, birim, sirala:[[etiket, karsilastir]], sinif, bos }
  function liste(kok, veri, o) {
    const adim = o.boy || 24, dizin = veri.map(x => ({ x, s: o.ara ? kucuk(o.ara(x)) : "" }));
    let q = "", sr = 0, l = [], cizilen = 0, tm;
    const arac = el("div", "oy-arac"), say = el("div", "stat"), grid = el("div", o.sinif || "oy-grid"), daha = el("button", "more");
    daha.type = "button"; daha.hidden = true;
    if (o.ara) {
      const g = el("input"); g.type = "search"; g.maxLength = 40; g.placeholder = o.yer || "Ara";
      g.autocomplete = "off"; g.spellcheck = false; g.setAttribute("aria-label", o.yer || "Ara");
      g.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { q = kucuk(g.value).trim(); ciz(); }, 150); };
      arac.append(g);
    }
    if (o.sirala && o.sirala.length > 1) {
      const s = el("select"); s.setAttribute("aria-label", "Sıralama");
      o.sirala.forEach((x, i) => s.add(new Option(x[0], String(i))));
      s.onchange = () => { sr = +s.value; ciz(); };
      arac.append(s);
    }
    if (arac.children.length) kok.append(arac);
    kok.append(say, grid, daha);

    function daha_() {
      const son = Math.min(cizilen + adim, l.length), frag = document.createDocumentFragment();
      for (let i = cizilen; i < son; i++) frag.append(o.kart(l[i].x));
      grid.append(frag); cizilen = son;
      const kalan = l.length - cizilen;
      daha.hidden = kalan <= 0;
      daha.textContent = "Daha fazla göster (" + sayi(kalan) + ")";
    }
    function ciz() {
      l = dizin.filter(d => !q || d.s.indexOf(q) >= 0);
      if (o.sirala) { const kar = o.sirala[sr][1]; l = l.slice().sort((a, b) => kar(a.x, b.x)); }
      grid.textContent = ""; say.textContent = ""; cizilen = 0; daha.hidden = true;
      say.append(el("strong", "", sayi(l.length) + " " + (o.birim || "sonuç")));
      if (!l.length) { grid.append(bos(o.bos || "Sonuç yok.")); return; }
      daha_();
    }
    daha.onclick = daha_;
    ciz();
  }

  /* ---------- üst bölüm ---------- */
  function hero(c, k, sayilar, git) {
    const u = c.u, otel = c.otel, kok = el("section", "oy-hero");

    const pt = el("div", "oy-pt");
    if (u.figureString) {
      const im = new Image(); im.alt = ""; im.className = "oy-av";
      im.onerror = () => { im.remove(); };
      im.src = avatarUrl(otel, u.figureString, u.name, true, "m");
      pt.append(im);
    }

    const hb = el("div", "oy-hb"), ust = el("div", "oy-ust");
    ust.append(el("h3", "oy-ad", u.name), bayrakSatiri(otel, NAMES[otel]));
    if (typeof k.online === "boolean") ust.append(el("span", "oy-durum" + (k.online ? " on" : ""), k.online ? "Çevrimiçi" : "Çevrimdışı"));
    const ln = el("a", "oy-link", "Habbo'da aç ↗"); ln.target = "_blank"; ln.rel = "noopener noreferrer";
    ln.href = adres(otel) + "/profile/" + encodeURIComponent(u.name);
    const kp = el("button", "oy-link oy-kp", "Bağlantıyı kopyala"); kp.type = "button";
    kp.title = "Bu oyuncunun sorgusunu paylaşmak için bağlantıyı kopyala";
    kp.onclick = () => kopyala(paylasUrl(u.name, otel)).then(ok => {
      kp.textContent = ok ? "Kopyalandı ✓" : "Kopyalanamadı";
      setTimeout(() => { kp.textContent = "Bağlantıyı kopyala"; }, 1800);
    });
    ust.append(ln, kp);
    hb.append(ust);
    if (u.motto) hb.append(el("p", "oy-motto", u.motto));

    // sayaç şeridi (ana sayfadaki "27.267 rozet · 9 otel" gibi); tıklayınca ilgili sekmeye geçer
    const sy = [];
    if (c.rozetler) sy.push([c.rozetler.length, "rozet", "r"]);
    if (sayilar) sy.push([sayilar.arkadas, "arkadaş", "a"], [sayilar.grup, "grup", "g"], [sayilar.oda, "oda", "o"]);
    if (sy.length) {
      const w = el("div", "oy-say");
      sy.forEach(x => {
        const b = el("button", "oy-sy"); b.type = "button"; b.onclick = () => git(x[2]);
        b.append(el("b", "", sayi(x[0])), el("span", "", x[1])); w.append(b);
      });
      hb.append(w);
    }

    const alt = el("div", "oy-alt");
    if (k.currentLevel != null) {
      const sv = el("span", "oy-sev", "Seviye " + k.currentLevel); alt.append(sv);
      if (k.currentLevelCompletePercent != null) {
        const yz = Math.max(0, Math.min(100, Math.round(Number(k.currentLevelCompletePercent) || 0)));
        const bar = el("span", "oy-lb"), i = el("i"); i.style.width = yz + "%"; bar.append(i);
        alt.append(bar, el("span", "oy-yz", "%" + yz));
      }
    }
    [["Yıldız taşı", k.starGemCount != null ? sayi(k.starGemCount) : ""], ["Deneyim", k.totalExperience != null ? sayi(k.totalExperience) : ""],
      ["Üyelik", c.gun(k.memberSince)], ["Son giriş", tarihSaat(k.lastAccessTime) || c.gun(k.lastAccessTime)]].forEach(x => {
      if (!x[1]) return;
      const m = el("span", "oy-m"); m.append(el("span", "", x[0]), el("b", "", x[1])); alt.append(m);
    });
    hb.append(alt);

    kok.append(pt, hb);
    return kok;
  }

  /* ---------- sekme içerikleri ---------- */
  function bolum(kok, baslik, n) {
    const h = el("h4", "oy-h", baslik);
    if (n != null) h.append(el("i", "", sayi(n)));
    const b = el("section", "oy-bl"); b.append(h); kok.append(b);
    return b;
  }

  // Taktığı rozet: görsel + ad + kod + açıklama (rozet detay penceresi tıklayınca açılır)
  function rozetKarti(c, x) {
    const kod = String(x.code), a = c.arsiv[kod.toLowerCase()];
    const b = a || { code: kod, name: x.name || kod, desc: x.description || "", hotels: [c.otel], _k: kod.toLowerCase() };
    const k = el("button", "oy-rk"); k.type = "button";
    const t = el("span", "tile"); if (typeof tile === "function") t.append(tile(b));
    const i = el("span", "oy-ri");
    i.append(el("b", "nm", b.name), el("span", "cd", b.code), el("span", "oy-rd", b.desc || x.description || "Açıklama yok."));
    if (b.hotels && b.hotels.length) {
      const f = el("span", "oy-rf"); f.innerHTML = b.hotels.slice(0, 6).map(flag).join("");
      if (b.hotels.length > 6) f.append(el("span", "pl", "+" + (b.hotels.length - 6)));
      i.append(f);
    }
    k.append(t, i);
    const detay = item(b);   // sitenin rozet detay penceresini açan mevcut işlev
    k.onclick = () => detay.onclick();
    return k;
  }

  function genelSek(kok, c, git) {
    const sec = (Array.isArray(c.u.selectedBadges) ? c.u.selectedBadges : []).filter(x => x && x.code).slice(0, 5);
    const b1 = bolum(kok, "Taktığı rozetler", sec.length);
    if (sec.length) {
      const g = el("div", "oy-rg"); sec.forEach(x => g.append(rozetKarti(c, x))); b1.append(g);
    } else b1.append(bos("Şu an rozet takmamış."));

    if (window.FOTO_UI && FOTO_UI.oyuncuSerit && c.u.uniqueId) {
      const b2 = bolum(kok, "Son fotoğraflar"), yer = el("div"); b2.append(yer);
      FOTO_UI.oyuncuSerit(yer, { ad: c.u.name, otel: c.otel, id: c.u.uniqueId }, 6, () => git("f"));
    }
  }

  function rozetSek(kok, c) {
    if (!c.rozetler.length) { kok.append(bos("Rozeti yok.")); return; }
    const l = c.rozetler.map(x => {
      const k = String(x.code).toLowerCase();
      return c.arsiv[k] || { code: x.code, name: x.name || x.code, desc: x.description || "", hotels: [c.otel], _k: k };
    });
    const sr = b => { const v = c.sira[b.code.toLowerCase()]; return v == null ? 1e9 : v; };
    liste(kok, l, {
      boy: 60, sinif: "out grid", birim: "rozet", kart: item, ara: b => b.name + " " + b.code, yer: "Rozet adı ya da kodu ara", bos: "Bu adda bir rozet yok.",
      sirala: [["Yeniden eskiye", (a, b) => sr(a) - sr(b)], ["Koda göre (A–Z)", (a, b) => coll.compare(a.code, b.code)], ["Ada göre (A–Z)", (a, b) => coll.compare(a.name, b.name)]],
    });
  }

  function arkadasSek(kok, c, l) {
    if (!l.length) { kok.append(bos("Arkadaş listesi boş ya da gizli.")); return; }
    liste(kok, l, {
      boy: 30, sinif: "oy-fg", birim: "arkadaş", yer: "Arkadaş ara", bos: "Bu adda bir arkadaş yok.",
      ara: f => (f.name || "") + " " + (f.motto || ""),
      sirala: [["Çevrimiçi olanlar önde", (a, b) => (b.online ? 1 : 0) - (a.online ? 1 : 0) || coll.compare(a.name || "", b.name || "")], ["Ada göre (A–Z)", (a, b) => coll.compare(a.name || "", b.name || "")]],
      kart: f => {
        const b = el("button", "oy-fr"); b.type = "button"; b.title = "Oyuncuyu sorgula";
        const h = el("span", "oy-ha"); h.append(resim(avatarUrl(c.otel, typeof f.figureString === "string" ? f.figureString : "", f.name, false, "m")));
        const m = el("span", "oy-am"); m.append(el("b", "", f.name || "?"));
        if (f.motto) m.append(el("small", "", f.motto));
        b.append(h, m);
        if (f.online) b.append(el("span", "oy-on", "Çevrimiçi"));
        b.onclick = () => { if (f.name) c.sorgula(f.name); };
        return b;
      },
    });
  }

  const GRUP_TURU = { NORMAL: "Normal", EXCLUSIVE: "Özel", PRIVATE: "Gizli", LARGE: "Geniş" };
  function grupSek(kok, c, l) {
    if (!l.length) { kok.append(bos("Grubu yok.")); return; }
    liste(kok, l, {
      boy: 24, sinif: "out grid", birim: "grup", yer: "Grup ara", bos: "Bu adda bir grup yok.", ara: g => (g.name || "") + " " + (g.description || ""),
      sirala: [["Yönetici olduğu önde", (a, b) => (b.isAdmin ? 1 : 0) - (a.isAdmin ? 1 : 0) || coll.compare(a.name || "", b.name || "")], ["Ada göre (A–Z)", (a, b) => coll.compare(a.name || "", b.name || "")]],
      kart: g => {
        const k = el("div", "b oy-ng"), t = el("div", "tile");
        if (g.badgeCode) t.append(resim(adres(c.otel) + "/habbo-imaging/badge/" + encodeURIComponent(g.badgeCode) + ".gif"));
        const i = el("div", "info"); i.append(el("div", "nm", g.name || "Adsız grup"));
        const ch = el("div", "oy-cr"); ch.append(el("span", "oy-p" + (g.isAdmin ? " ac" : ""), g.isAdmin ? "Yönetici" : "Üye"));
        const tur = typeof g.type === "string" ? (GRUP_TURU[g.type.toUpperCase()] || "") : "";
        if (tur) ch.append(el("span", "oy-p", tur));
        i.append(ch, el("div", "oy-ds", g.description || "Açıklama paylaşılmıyor."));
        k.append(t, i);
        return k;
      },
    });
  }

  function odaSek(kok, c, l) {
    if (!l.length) { kok.append(bos("Odası yok.")); return; }
    liste(kok, l, {
      boy: 24, sinif: "out grid oy-oda", birim: "oda", yer: "Oda ara", bos: "Bu adda bir oda yok.", ara: o => (o.name || "") + " " + (o.description || ""),
      sirala: [["Puana göre", (a, b) => (b.rating || 0) - (a.rating || 0)], ["Yeniden eskiye", (a, b) => String(b.creationTime || "").localeCompare(String(a.creationTime || ""))], ["Ada göre (A–Z)", (a, b) => coll.compare(a.name || "", b.name || "")]],
      kart: o => {
        const id = o.id != null ? o.id : null, k = el(id != null ? "a" : "div", "b oy-ng");
        if (id != null) { k.href = adres(c.otel) + "/room/" + encodeURIComponent(id); k.target = "_blank"; k.rel = "noopener noreferrer"; k.style.cursor = "pointer"; }
        const t = el("div", "tile"); t.append(odaGorseli(o));
        const i = el("div", "info"); i.append(el("div", "nm", o.name || "Adsız oda"));
        const ch = el("div", "oy-cr");
        if (o.rating != null) ch.append(el("span", "oy-p ac", "★ " + o.rating));
        if (o.maximumVisitors) ch.append(el("span", "oy-p", "Kapasite " + o.maximumVisitors));
        const gn = o.creationTime ? c.gun(o.creationTime) : "";
        if (gn) ch.append(el("span", "oy-p", gn));
        i.append(ch, el("div", "oy-ds", o.description || "Açıklama yok."));
        k.append(t, i);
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
        // Oyundaki Türkçe ad ve açıklama: o seviyenin rozeti (yoksa en yüksek sahip olunan seviye)
        const tb = c.arsiv[("ACH_" + ham + (lv != null ? lv : "")).toLowerCase()] || c.arsiv[String(kod).toLowerCase()];
        const b = tb || { code: kod, name: ad, desc: "", hotels: [c.otel], _k: String(kod).toLowerCase() };
        return { b, ad: tb && tb.name && tb.name !== tb.code ? tb.name : ad, kod, lv, skor };
      });
      if (topla) {
        const oz = el("div", "oy-oz"); oz.append(el("span", "", "Toplam başarım puanı"), el("b", "", sayi(topla)));
        yer.append(oz);
      }
      liste(yer, ogeler, {
        boy: 60, sinif: "out grid", birim: "başarım", yer: "Başarım ara", bos: "Bu adda bir başarım yok.", ara: x => x.ad + " " + x.kod,
        sirala: [["Puana göre", (a, b) => (b.skor || 0) - (a.skor || 0) || coll.compare(a.ad, b.ad)], ["Seviyeye göre", (a, b) => (b.lv || 0) - (a.lv || 0) || coll.compare(a.ad, b.ad)], ["Ada göre (A–Z)", (a, b) => coll.compare(a.ad, b.ad)]],
        kart: x => {
          const k = item(x.b), i = k.querySelector ? k.querySelector(".info") : null;   // sitenin rozet kartı + seviye / puan etiketleri
          if (i) {
            const ch = el("div", "oy-cr");
            if (x.lv != null) ch.append(el("span", "oy-p ac", "Seviye " + x.lv));
            if (x.skor != null) ch.append(el("span", "oy-p", sayi(x.skor) + " puan"));
            i.append(ch);
          }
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
    if (ad.length) bolum(kok, "Adlar", ad.length).append(zaman(ad, k => k.deger || "(boş)"));
    if (mt.length) bolum(kok, "Mottolar", mt.length).append(zaman(mt, k => k.deger || "(boş)"));
    if (fg.length) {
      const w = el("div", "oy-gor");
      fg.forEach((k, i) => {
        const t = el("div", "oy-go" + (i === 0 ? " simdi" : ""));
        t.append(resim(avatarUrl(c.otel, k.deger || "", c.u.name, true, "m")), el("small", "", unixTarih(k.tarih)));
        if (i === 0) t.append(el("em", "", "Şimdiki"));
        w.append(t);
      });
      bolum(kok, "Görünüşler", fg.length).append(w);
    }
  }

  /* ---------- kartın tamamı ---------- */
  // Sekme noktalarının renkleri ana sayfadaki sekmelerle aynı dilde: [id, ad, renk1, renk2, yazı rengi]
  const RENK = {
    n: ["var(--c1)", "var(--c2)", "var(--on)"], r: ["#4d7cff", "#8fb0ff", "#fff"], h: ["#20d6a0", "#1fb4ee", "#03211a"], a: ["#ff62a8", "#ff9bd0", "#2a0614"],
    g: ["#c456ff", "#ff62a8", "#fff"], o: ["#ffb21f", "#ff7b2e", "#2a1500"], f: ["#ff5470", "#ff8fa3", "#fff"], b: ["#e8b100", "#ffd24d", "#2a1c00"],
  };

  function ciz(c) {
    sonEkle(c.u.name, c.otel, c.u.figureString);
    if (anaBaglam) anaCiz();   // "Son sorguladıkların" listesini tazele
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

    const sekmeler = [["n", "Genel"], ["r", "Rozetler", c.rozetler.length]];
    if (c.g) sekmeler.push(["h", "Geçmiş"]);
    if (c.p) sekmeler.push(["a", "Arkadaşlar", arkadaslar.length], ["g", "Gruplar", gruplar.length], ["o", "Odalar", odalar.length]);
    if (u.uniqueId) sekmeler.push(["f", "Fotoğraflar"]);
    sekmeler.push(["b", "Başarımlar"]);

    const nav = el("nav", "oy-nav"), seg = el("div", "oy-seg"), alan = el("div", "oy-alan"), dugmeler = {};
    seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "Oyuncu bölümleri"); nav.append(seg);
    function sekme(id) {
      if (!dugmeler[id]) return;
      Object.keys(dugmeler).forEach(x => dugmeler[x].setAttribute("aria-pressed", x === id ? "true" : "false"));
      alan.textContent = "";
      if (id === "n") genelSek(alan, c, git);
      if (id === "r") rozetSek(alan, c);
      if (id === "h") gecmisSek(alan, c);
      if (id === "a") arkadasSek(alan, c, arkadaslar);
      if (id === "g") grupSek(alan, c, gruplar);
      if (id === "o") odaSek(alan, c, odalar);
      if (id === "f") {
        if (window.FOTO_UI && FOTO_UI.oyuncuFotolari) FOTO_UI.oyuncuFotolari(alan, { ad: u.name, otel: c.otel, id: u.uniqueId });
        else alan.append(bos("Fotoğraflar bölümü yüklenemedi. foto-ui.js dosyasının güncel olduğundan emin ol."));
      }
      if (id === "b") basarimSek(alan, c);
    }
    sekmeler.forEach(s => {
      const b = el("button", "oy-tg", s[1]); b.type = "button";
      const r = RENK[s[0]]; b.style.setProperty("--t1", r[0]); b.style.setProperty("--t2", r[1]); b.style.setProperty("--to", r[2]);
      if (s[2] != null) b.append(el("i", "", sayi(s[2])));
      b.onclick = () => sekme(s[0]);
      dugmeler[s[0]] = b; seg.append(b);
    });
    git = id => { if (dugmeler[id]) { sekme(id); nav.scrollIntoView({ block: "start" }); } };
    root.append(nav, alan); kok.append(root);
    sekme("n");
  }

  /* ---------- sorgu sayfası: bağlantı paylaşma, son sorgular, "Profilime bak", örnek görünüm ---------- */
  // Paylaşılabilir bağlantı: açılınca Oyuncular sekmesi gelir ve oyuncu otomatik sorgulanır (index.html okur)
  function paylasUrl(ad, otel) {
    return location.origin + location.pathname.replace(/index\.html$/, "") + "?oyuncu=" + encodeURIComponent(ad) + "&otel=" + encodeURIComponent(otel) + "#oyuncular";
  }
  function yedekKopya(m) {
    try {
      const t = el("textarea"); t.value = m; t.style.position = "fixed"; t.style.opacity = "0";
      document.body.append(t); t.select();
      const ok = document.execCommand("copy"); t.remove();
      return !!ok;
    } catch { return false; }
  }
  function kopyala(m) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(m).then(() => true, () => yedekKopya(m));
    return Promise.resolve(yedekKopya(m));
  }

  // Son sorgular yalnızca bu tarayıcıda (localStorage) tutulur, sunucuya gönderilmez
  const SON_ANAHTAR = "oyuncu_son", SON_EN_COK = 8;
  function sonOku() {
    try {
      const v = JSON.parse(localStorage.getItem(SON_ANAHTAR));
      return Array.isArray(v) ? v.filter(x => x && typeof x.a === "string" && x.a && typeof x.o === "string" && adres(x.o)) : [];
    } catch { return []; }
  }
  function sonYaz(l) { try { localStorage.setItem(SON_ANAHTAR, JSON.stringify(l)); } catch { /* depolama kapalı */ } }
  function sonEkle(ad, otel, figur) {
    if (!ad || !adres(otel)) return;
    const k = kucuk(ad) + "|" + otel;
    const l = sonOku().filter(x => kucuk(x.a) + "|" + x.o !== k);
    l.unshift({ a: ad, o: otel, f: typeof figur === "string" ? figur : "", t: Date.now() });
    sonYaz(l.slice(0, SON_EN_COK));
  }
  function once(ms) {
    try {
      const s = Math.round((ms - Date.now()) / 1000), a = Math.abs(s), rf = new Intl.RelativeTimeFormat("tr", { numeric: "auto" });
      if (a < 60) return "az önce";
      if (a < 3600) return rf.format(Math.round(s / 60), "minute");
      if (a < 86400) return rf.format(Math.round(s / 3600), "hour");
      return rf.format(Math.round(s / 86400), "day");
    } catch { return ""; }
  }

  let anaBaglam = null;
  const IPUCLARI = [["Rozetler", "Sahip olduğu tüm rozetler, arşivdeki adlarıyla", "#4d7cff"], ["Fotoğraflar", "Yayınladığı tüm fotoğraflar, beğenenleriyle", "#ff5470"],
    ["Arkadaşlar, gruplar, odalar", "Üye olduğu gruplar, açtığı odalar, arkadaş listesi", "#c456ff"], ["Başarımlar", "Seviyeleri ve toplam puanı", "#e8b100"], ["Geçmiş", "Kayıtlı ad, motto ve görünüş değişiklikleri", "#20d6a0"]];

  function anaCiz() {
    const c = anaBaglam, kok = c.kok;
    kok.textContent = "";
    const h = c.hesap(), ust = el("div", "oa-ust");
    if (h && h.ad && adres(h.otel)) {
      const b = el("button", "oa-ben"); b.type = "button"; b.title = "Kendi kartını aç";
      const av = el("span", "oa-av"); av.append(resim(avatarUrl(h.otel, "", h.ad, false, "m")));
      const m = el("span", "oa-bm"); m.append(el("b", "", "Profilime bak"), el("small", "", h.ad + " · " + NAMES[h.otel]));
      b.append(av, m); b.onclick = () => c.git(h.ad, h.otel);
      ust.append(b);
    }
    if (ust.children.length) kok.append(ust);

    const l = sonOku();
    if (l.length) {
      const bl = el("section", "oa-bl"), bas = el("div", "oa-bas");
      const tem = el("button", "oa-tem", "Temizle"); tem.type = "button";
      tem.onclick = () => { sonYaz([]); anaCiz(); };
      bas.append(el("h4", "oa-h", "Son sorguladıkların"), tem);
      const g = el("div", "oa-sg");
      l.forEach(x => {
        const b = el("button", "oa-s"); b.type = "button"; b.title = x.a + " (" + NAMES[x.o] + ") sorgula";
        const av = el("span", "oa-av"); av.append(resim(avatarUrl(x.o, x.f, x.a, false, "m")));
        const m = el("span", "oa-sm"); m.append(el("b", "", x.a));
        const k = el("small"); k.innerHTML = flag(x.o); k.append(NAMES[x.o] + (x.t ? " · " + once(x.t) : "")); m.append(k);
        b.append(av, m); b.onclick = () => c.git(x.a, x.o);
        g.append(b);
      });
      bl.append(bas, g); kok.append(bl);
    }

    const ip = el("div", "oa-ip");
    IPUCLARI.forEach(x => {
      const r = el("div", "oa-i"); r.style.setProperty("--k", x[2]);
      r.append(el("i"), el("b", "", x[0]), el("span", "", x[1])); ip.append(r);
    });
    kok.append(ip);
  }

  // Sağdaki örnek görünüm: gerçek bir oyuncu değil, kartın nasıl göründüğünü anlatan örnek
  const ORNEK_FIGUR = "hd-180-1.ch-210-66.lg-270-82.sh-290-80.hr-100-61";
  function onizleme(kok) {
    kok.textContent = "";
    const k = el("div", "op-k");
    k.append(el("span", "op-et", "Örnek görünüm"));
    const ust = el("div", "op-ust"), pt = el("div", "op-pt");
    const im = new Image(); im.alt = ""; im.className = "op-av"; im.onerror = () => { im.remove(); };
    im.src = avatarUrl("tr", ORNEK_FIGUR, "", true, "m"); pt.append(im);
    const kim = el("div", "op-kim"); kim.append(el("b", "op-ad", "Oyuncu adı"), el("span", "op-mo", "“Motto burada görünür”"));
    ust.append(pt, kim);
    const sy = el("div", "op-sy");
    [["697", "rozet"], ["143", "arkadaş"], ["107", "grup"], ["54", "oda"]].forEach(x => { const s = el("span"); s.append(el("b", "", x[0]), x[1]); sy.append(s); });
    const sek = el("div", "op-sek");
    ["Genel", "Rozetler", "Geçmiş", "Fotoğraflar"].forEach((a, i) => sek.append(el("span", "op-t" + (i ? "" : " on"), a)));
    const g = el("div", "op-g");
    for (let i = 0; i < 3; i++) { const m = el("span", "op-m"); m.append(el("i"), el("u"), el("u")); g.append(m); }
    k.append(ust, sy, sek, g);
    kok.append(k, el("p", "op-not", "Bir oyuncu adı yaz; rozetlerini, fotoğraflarını, arkadaşlarını, gruplarını, odalarını, başarımlarını ve kayıtlı geçmişini tek kartta gör."));
  }

  // c: { kok (#oa), onizleme (#op), hesap(), git(ad, otel) }
  function ana(c) {
    anaBaglam = c;
    anaCiz();
    if (c.onizleme) onizleme(c.onizleme);
    // sonuç kutusu doluyken örnek görünüm ve ipuçları gizlenir (kutuyu kapatan kod #ud'yi boşaltır)
    const os = document.getElementById("os"), ud = document.getElementById("ud");
    if (os && ud && typeof MutationObserver !== "undefined") {
      const ayarla = () => os.classList.toggle("oy-dolu", ud.childNodes.length > 0);
      new MutationObserver(ayarla).observe(ud, { childList: true }); ayarla();
    }
  }

  // Sorgu sürerken gösterilen iskelet
  function yukleniyor(kok) {
    kok.textContent = "";
    const root = el("div", "oy oy-sk"), h = el("section", "oy-hero");
    const hb = el("div", "oy-hb");
    hb.append(el("div", "oy-b oy-b1"), el("div", "oy-b oy-b2"), el("div", "oy-b oy-b3"));
    h.append(el("div", "oy-b oy-pt"), hb); root.append(h);
    root.setAttribute("aria-busy", "true");
    kok.append(root);
  }

  window.OYUNCU_UI = { ciz, yukleniyor, ana };
})();
