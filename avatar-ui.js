/* Habbo Arşiv - ana sayfadaki "Avatar" bölümü (avatar editörü).
   İlk açıldığında avatar_veri.js'i yükler. Önizleme Habbo'nun habbo-imaging servisiyle çizilir. */
(function () {
  var kuruldu = false, kok, D;
  var OTEL = { tr: ".com.tr", com: ".com", br: ".com.br", de: ".de", es: ".es", fi: ".fi", fr: ".fr", it: ".it", nl: ".nl" };
  var SAYFA = 96;
  var surum = function () { return Math.floor(Date.now() / 36e5); };
  var $ = function (id) { return kok.querySelector("#" + id); };
  // Çizim sırası (figure kodu bu sırayla yazılır)
  var SIRA = ["hd", "hr", "ha", "he", "ea", "fa", "ch", "cc", "ca", "lg", "sh", "wa", "cp"];
  var BAS = { hd: 1, hr: 1, ha: 1, he: 1, ea: 1, fa: 1 };   // küçük resimde yalnızca baş çizilenler
  // Metinler: tr ve en var, diğer diller İngilizceye düşer. Yeni dil eklemek için bir satır eklemen yeter.
  var T = {
    tr: { baslik: "Avatar editörü", alt: "Parçaları seçerek kendi avatarını tasarla ya da bir oyuncunun avatarını yükleyip üzerinde deneme yap.", erkek: "Erkek", kadin: "Kadın", ara: "Parça kodu ara", tumu: "Tümü", ucretsiz: "Ücretsiz", hc: "HC", vip: "VIP", nft: "NFT", eski: "Eski/seçilemeyen", daha: "Daha fazla göster", yok: "Parça yok", kullanici: "Kullanıcı adı", yukle: "Yükle", rastgele: "Rastgele avatar oluştur", kopyala: "Kopyala", kopyalandi: "Kopyalandı", indir: "Resmi aç", sifirla: "Sıfırla", hata: "Kullanıcı bulunamadı ya da avatar yüklenemedi.", veriYok: "Avatar verisi henüz hazırlanmadı. Biraz sonra tekrar dene.", pose: "Poz", normal: "Duruş", yuru: "Yürüme", otur: "Oturma", el: "El sallama", yuz: "Yüz", ifade: "İfade", indirBaslik: "Avatarı indir", hazirlaniyor: "Hazırlanıyor...", indirilemedi: "Doğrudan indirilemedi.", resmiAc: "Resmi aç", kare: "kare", hareketsiz: "Habbo bu pozda hareket karesi vermedi", indirildi: "İndirildi.", yeniSekme: "Resim yeni sekmede açıldı; sağ tıklayıp kaydedebilirsin.", solaDon: "Sola döndür", sagaDon: "Sağa döndür", ifadeN: "Normal", yukleBaslik: "Kullanıcıdan yükle", kodBaslik: "Avatar kodu", renk: "Renk", gul: "Gülümseme", uzgun: "Üzgün", sasir: "Şaşkın", kiz: "Kızgın", yukleniyor: "Yükleniyor...",
      hd: "Kafa/Vücut", hr: "Saç", ha: "Şapka", he: "Başlık", ea: "Gözlük", fa: "Yüz aksesuarı", ch: "Üst", cc: "Ceket", ca: "Takı", lg: "Alt", sh: "Ayakkabı", wa: "Kemer", cp: "Desen" },
    com: { baslik: "Avatar editor", alt: "Pick parts to design your own avatar, or load a player's avatar and try changes on it.", erkek: "Male", kadin: "Female", ara: "Search part code", tumu: "All", ucretsiz: "Free", hc: "HC", vip: "VIP", nft: "NFT", eski: "Legacy/unselectable", daha: "Show more", yok: "No parts", kullanici: "Username", yukle: "Load", rastgele: "Create random avatar", kopyala: "Copy", kopyalandi: "Copied", indir: "Open image", sifirla: "Reset", hata: "User not found or avatar couldn't be loaded.", veriYok: "Avatar data isn't ready yet. Please try again later.", pose: "Pose", normal: "Standing", yuru: "Walking", otur: "Sitting", el: "Waving", yuz: "Face", ifade: "Expression", indirBaslik: "Download avatar", hazirlaniyor: "Preparing...", indirilemedi: "Couldn't download directly.", resmiAc: "Open image", kare: "frames", hareketsiz: "Habbo returned no motion frames", indirildi: "Downloaded.", yeniSekme: "The image opened in a new tab; right-click it to save.", solaDon: "Rotate left", sagaDon: "Rotate right", ifadeN: "Neutral", yukleBaslik: "Load from a user", kodBaslik: "Avatar code", renk: "Color", gul: "Smile", uzgun: "Sad", sasir: "Surprised", kiz: "Angry", yukleniyor: "Loading...",
      hd: "Head/Body", hr: "Hair", ha: "Hat", he: "Headwear", ea: "Eyewear", fa: "Face accessory", ch: "Top", cc: "Jacket", ca: "Jewelry", lg: "Bottom", sh: "Shoes", wa: "Belt", cp: "Print" }
  };
  var tx = function (k) { var d = T[DIL.sec()] || T.com; return d[k] || T.com[k] || k; };

  function yukle(src, cb) { var s = document.createElement("script"); s.src = src; s.onload = s.onerror = cb; document.head.appendChild(s); }
  var el = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  // Durum
  var S = { g: "M", f: {}, yon: 2, poz: "std", eylem: "std", otel: "com", tur: "hr", suz: "", q: "", say: SAYFA, renkNo: 0 };
  function varsayilan() {
    S.f = { hd: [180, [1]], ch: [210, [66]], lg: [270, [82]], sh: [290, [80]], hr: [100, [45]] };
  }
  function kod() {
    return SIRA.filter(function (t) { return S.f[t]; }).map(function (t) { return [t, S.f[t][0]].concat(S.f[t][1]).join("-"); }).join(".");
  }
  function oku(kd) {
    var f = {};
    kd.split(".").forEach(function (p) {
      var a = p.split("-"); if (a.length < 2 || !D.s[a[0]]) return;
      f[a[0]] = [parseInt(a[1], 10), a.slice(2).map(function (x) { return parseInt(x, 10); }).filter(function (x) { return !isNaN(x); })];
    });
    return f;
  }
  var adres = function () { return "https://www.habbo" + OTEL[S.otel]; };
  function resimAdres(figure, o) {
    o = o || {};
    return adres() + "/habbo-imaging/avatarimage?figure=" + encodeURIComponent(figure) + "&direction=" + (o.yon != null ? o.yon : S.yon) +
      "&head_direction=" + (o.yon != null ? o.yon : S.yon) + "&gesture=" + (o.poz || S.poz) + "&action=" + (o.eylem || S.eylem) +
      "&size=" + (o.boyut || "l") + "&img_format=" + (o.bicim || "png") + (o.bas ? "&headonly=1" : "") + (o.kare != null ? "&frame=" + o.kare + "&frame_num=" + o.kare : "");
  }

  window.AVATAR_UI = {
    ac: function () {
      if (kuruldu) return; kuruldu = true;
      kok = document.getElementById("avs");
      kok.textContent = tx("yukleniyor");
      yukle("avatar_veri.js?v=" + surum(), function () {
        if (typeof AVATAR_DATA === "undefined") { kok.textContent = tx("veriYok"); return; }
        D = AVATAR_DATA; varsayilan(); S.otel = DIL.sec(); if (!OTEL[S.otel]) S.otel = "com"; S.ara = S.otel; kur();
      });
    }
  };

  function kur() {
    kok.innerHTML =
      '<div class="av-bas"><h2></h2><p></p></div><div class="av-duzen"><div class="av-sol">' +
      '<div class="av-sek" id="avsek" role="group"></div>' +
      '<div class="av-renb" id="avrenb"><div class="av-ren" id="avren"></div></div>' +
      '<div class="av-izg" id="avizg"><div class="av-ig" id="avig"></div></div></div>' +
      '<aside class="av-sag"><div class="av-onz"><img id="avonz" alt=""></div>' +
      '<div class="av-yon"><button id="avsol" type="button"></button><button id="avsag" type="button"></button></div>' +
      '<div class="av-cins" role="group"><button id="avm" type="button"></button><button id="avf" type="button"></button></div>' +
      '<div class="av-alan"><label for="avpoz" id="avl1"></label><select id="avpoz"></select></div>' +
      '<div class="av-alan"><label for="aveyl" id="avl2"></label><select id="aveyl"></select></div>' +
      '<div class="av-btn"><button class="av-b av-p" id="avr" type="button"></button><button class="av-b av-s" id="avs0" type="button"></button></div>' +
      '<div class="av-alan"><label id="avl5"></label><div class="av-ikili"><button class="av-b av-s" id="avpng" type="button">PNG</button><button class="av-b av-s" id="avgif" type="button">GIF</button></div></div>' +
      '<div class="av-alan"><label for="avu" id="avl3"></label><select id="avotel"></select>' +
      '<div class="av-yuk"><input id="avu" type="search" autocomplete="off" spellcheck="false"><button class="av-b av-p" id="avy" type="button"></button></div></div>' +
      '<div class="av-msg" id="avmsg" role="status" aria-live="polite"></div></aside></div>';
    kok.querySelector("h2").textContent = tx("baslik"); kok.querySelector("p").textContent = tx("alt");
    $("avu").placeholder = tx("kullanici");
    $("avy").textContent = tx("yukle"); $("avr").textContent = tx("rastgele"); $("avs0").textContent = tx("sifirla");
    $("avm").textContent = tx("erkek"); $("avf").textContent = tx("kadin");
    $("avsol").textContent = "↺"; $("avsag").textContent = "↻";
    $("avsol").title = tx("solaDon"); $("avsol").setAttribute("aria-label", tx("solaDon"));
    $("avsag").title = tx("sagaDon"); $("avsag").setAttribute("aria-label", tx("sagaDon"));
    $("avl1").textContent = tx("ifade"); $("avl2").textContent = tx("pose"); $("avl3").textContent = tx("yukleBaslik"); $("avl5").textContent = tx("indirBaslik");
    var sec = function (e, l) { l.forEach(function (x) { e.add(new Option(x[1], x[0])); }); };
    sec($("avpoz"), [["std", tx("ifadeN")], ["sml", tx("gul")], ["sad", tx("uzgun")], ["srp", tx("sasir")], ["agr", tx("kiz")]]);
    sec($("aveyl"), [["std", tx("normal")], ["wlk", tx("yuru")], ["sit", tx("otur")], ["wav", tx("el")]]);
    sec($("avotel"), Object.keys(OTEL).map(function (k) { return [k, "habbo" + OTEL[k]]; }));
    $("avotel").value = S.ara;
    SIRA.filter(function (t) { return D.s[t]; }).forEach(function (t) {
      var b = el("button", "", tx(t)); b.type = "button"; b.dataset.t = t;
      b.onclick = function () { S.tur = t; S.renkNo = 0; ciz(); $("avizg").scrollTop = 0; }; $("avsek").appendChild(b);
    });
    $("avsol").onclick = function () { S.yon = (S.yon + 7) % 8; onizle(); };
    $("avsag").onclick = function () { S.yon = (S.yon + 1) % 8; onizle(); };
    $("avpoz").onchange = function () { S.poz = this.value; onizle(); };
    $("aveyl").onchange = function () { S.eylem = this.value; onizle(); };
    $("avotel").onchange = function () { S.ara = this.value; };
    $("avm").onclick = function () { S.g = "M"; ciz(); };
    $("avf").onclick = function () { S.g = "F"; ciz(); };
    $("avr").onclick = rastgele; $("avs0").onclick = function () { varsayilan(); ciz(); };
    $("avy").onclick = kullaniciYukle; $("avu").onkeydown = function (e) { if (e.key === "Enter") kullaniciYukle(); };
    $("avpng").onclick = function () { indir("png"); }; $("avgif").onclick = function () { indir("gif"); };
    $("avonz").onclick = function () { window.open(resimAdres(kod(), { boyut: "l" }), "_blank", "noopener"); };
    $("avonz").style.cursor = "pointer"; $("avonz").title = tx("indir"); $("avonz").fetchPriority = "high";
    ciz();
  }

  // --- Hareketli GIF: Habbo'dan kareleri alıp tarayıcıda GIF olarak birleştirir ---
  var KARE = { wlk: [4, 120], wav: [2, 250] };   // eylem: [kare sayısı, kare başına milisaniye]

  function lzwYaz(o, idx, mc) {
    var clear = 1 << mc, eoi = clear + 1, next = eoi + 1, size = mc + 1, tablo = {}, cur = 0, sh = 0, bytes = [];
    function yaz(code) { cur |= code << sh; sh += size; while (sh >= 8) { bytes.push(cur & 255); cur >>>= 8; sh -= 8; } }
    yaz(clear);
    var kod = idx[0];
    for (var i = 1; i < idx.length; i++) {
      var k = idx[i], key = (kod << 8) | k, v = tablo[key];
      if (v !== undefined) { kod = v; continue; }
      yaz(kod);
      if (next === 4096) { yaz(clear); next = eoi + 1; size = mc + 1; tablo = {}; }
      else { if (next >= (1 << size)) size++; tablo[key] = next++; }
      kod = k;
    }
    yaz(kod); yaz(eoi);
    if (sh > 0) bytes.push(cur & 255);
    o.push(mc);
    for (var j = 0; j < bytes.length; j += 255) {
      var len = Math.min(255, bytes.length - j); o.push(len);
      for (var m = 0; m < len; m++) o.push(bytes[j + m]);
    }
    o.push(0);
  }

  function gifYap(kareler, w, h, ms) {
    var harita, palet, shift, k, p;
    for (shift = 0; shift < 8; shift++) {   // renk sayısı 255'i aşarsa renkleri biraz sadeleştir
      harita = {}; palet = []; var tamam = true;
      for (k = 0; k < kareler.length && tamam; k++) {
        var d = kareler[k];
        for (p = 0; p < d.length; p += 4) {
          if (d[p + 3] < 128) continue;
          var key = ((d[p] >> shift << shift) << 16) | ((d[p + 1] >> shift << shift) << 8) | (d[p + 2] >> shift << shift);
          if (harita[key] === undefined) {
            if (palet.length >= 255) { tamam = false; break; }
            harita[key] = palet.length + 1; palet.push(key);
          }
        }
      }
      if (tamam) break;
    }
    var n = 2; while ((1 << n) < palet.length + 1) n++;
    var o = [], i;
    var b16 = function (v) { o.push(v & 255, (v >> 8) & 255); };
    "GIF89a".split("").forEach(function (c) { o.push(c.charCodeAt(0)); });
    b16(w); b16(h); o.push(0x80 | ((n - 1) << 4) | (n - 1), 0, 0);
    o.push(0, 0, 0);   // 0. renk: saydam
    for (i = 0; i < (1 << n) - 1; i++) {
      var c = palet[i];
      if (c === undefined) o.push(0, 0, 0); else o.push((c >> 16) & 255, (c >> 8) & 255, c & 255);
    }
    o.push(0x21, 0xFF, 0x0B);
    "NETSCAPE2.0".split("").forEach(function (ch) { o.push(ch.charCodeAt(0)); });
    o.push(3, 1, 0, 0, 0);   // sonsuz döngü
    kareler.forEach(function (d) {
      o.push(0x21, 0xF9, 4, 0x09); b16(Math.max(2, Math.round(ms / 10))); o.push(0, 0);
      o.push(0x2C); b16(0); b16(0); b16(w); b16(h); o.push(0);
      var idx = new Uint8Array(w * h);
      for (var q = 0, r = 0; q < idx.length; q++, r += 4) {
        idx[q] = d[r + 3] < 128 ? 0 : harita[((d[r] >> shift << shift) << 16) | ((d[r + 1] >> shift << shift) << 8) | (d[r + 2] >> shift << shift)];
      }
      lzwYaz(o, idx, n);
    });
    o.push(0x3B);
    return new Uint8Array(o);
  }

  function dosyaIndir(blob, ad) {
    var a = document.createElement("a"), obj = URL.createObjectURL(blob);
    a.href = obj; a.download = ad; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(obj); }, 5000); mesaj(tx("indirildi"));
  }

  // Habbo, başka bir siteden doğrudan indirmeye izin vermeyebilir; o zaman ara sunucu üzerinden dene
  var vekil = function (u, gif) { return "https://images.weserv.nl/?url=" + encodeURIComponent(u) + (gif ? "&output=gif&n=-1" : "&output=png"); };
  function blobAl(r) { if (!r.ok) throw 0; return r.blob(); }
  function gorselAl(u, gif) {
    return fetch(u).then(blobAl).catch(function () { return fetch(vekil(u, gif)).then(blobAl); });
  }
  function indirilemedi(u) {   // yeni sekme açmadan, tıklanabilir bağlantı göster
    var m = $("avmsg"); m.textContent = tx("indirilemedi") + " ";
    var a = el("a", "", tx("resmiAc")); a.href = u; a.target = "_blank"; a.rel = "noopener"; m.appendChild(a);
  }
  function esit(a, b) { if (a.length !== b.length) return false; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
  function kareSayisi(bl) {   // GIF dosyasında kaç kare var
    return bl.arrayBuffer().then(function (ab) {
      var d = new Uint8Array(ab), n = 0;
      for (var i = 0; i < d.length - 2; i++) if (d[i] === 0x21 && d[i + 1] === 0xF9 && d[i + 2] === 4) n++;
      return Math.max(n, 1);
    });
  }

  // Kareler birbirinin aynı gelirse Habbo'nun kendi hareketli GIF'ini indirmeyi dene
  function habboGif() {
    return gorselAl(resimAdres(kod(), { boyut: "l", bicim: "gif" }), true).then(function (bl) {
      return kareSayisi(bl).then(function (n) {
        dosyaIndir(bl, "habbo-avatar.gif");
        mesaj(tx("indirildi") + " (" + n + " " + tx("kare") + (n < 2 ? ", " + tx("hareketsiz") : "") + ")");
      });
    });
  }

  function gifIndir() {
    var bilgi = KARE[S.eylem] || [1, 100], u0 = resimAdres(kod(), { boyut: "l" }), istek = [];
    mesaj(tx("hazirlaniyor"));
    for (var i = 0; i < bilgi[0]; i++) {
      istek.push(gorselAl(resimAdres(kod(), { boyut: "l", kare: bilgi[0] > 1 ? i : null })).then(function (bl) { return createImageBitmap(bl); }));
    }
    Promise.all(istek).then(function (bm) {
      var W = 0, H = 0; bm.forEach(function (b) { W = Math.max(W, b.width); H = Math.max(H, b.height); });
      var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
      var cx = cv.getContext("2d", { willReadFrequently: true });
      var kareler = bm.map(function (b) {
        cx.clearRect(0, 0, W, H); cx.drawImage(b, (W - b.width) >> 1, H - b.height);
        return cx.getImageData(0, 0, W, H).data;
      });
      var hareketli = kareler.some(function (k) { return !esit(k, kareler[0]); });
      if (bilgi[0] > 1 && !hareketli) return habboGif();
      dosyaIndir(new Blob([gifYap(kareler, W, H, bilgi[1])], { type: "image/gif" }), "habbo-avatar.gif");
      mesaj(tx("indirildi") + " (" + kareler.length + " " + tx("kare") + ")");
    }).catch(function () { indirilemedi(u0); });
  }

  function pngIndir() {
    var u = resimAdres(kod(), { boyut: "l" });
    mesaj(tx("hazirlaniyor"));
    gorselAl(u).then(function (bl) { dosyaIndir(bl, "habbo-avatar.png"); }).catch(function () { indirilemedi(u); });
  }

  function indir(bicim) { if (bicim === "gif") gifIndir(); else pngIndir(); }

  function mesaj(m) { $("avmsg").textContent = m || ""; }
  function palet(t) { var p = D.p[D.s[t].pal] || []; return p.filter(function (c) { return c[3]; }); }
  function uygun(it) { return it[1] === "U" || it[1] === S.g; }
  function grup(it) { return it[5] ? 1 : (it[2] >= 1 ? 0 : 2); }
  function liste(t) {
    var q = S.q;
    return D.s[t].i.filter(function (it) {
      if (!uygun(it)) return false;
      if (S.suz === "nft" && !it[5]) return false;
      if (!it[4] && !it[5]) return false;
      if (S.suz === "0" && (it[2] !== 0 || !it[4])) return false;
      if (S.suz === "1" && (it[2] < 1 || !it[4])) return false;
      if (q && String(it[0]).indexOf(q) < 0) return false;
      return true;
    }).sort(function (x, y) { return grup(x) - grup(y); });   // sıra: HC, NFT, diğerleri
  }

  function ciz() {
    kok.querySelectorAll("#avsek button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.t === S.tur); });
    $("avm").setAttribute("aria-pressed", S.g === "M"); $("avf").setAttribute("aria-pressed", S.g === "F");
    onizle(); renkler(); izgara();   // önce büyük önizleme istenir
  }

  function secimRengi(t, it) {
    var f = S.f[t], p = palet(t);
    if (f && f[1].length) return f[1][0];
    return p.length ? p[0][0] : 1;
  }
  function parca(t, id) { var l = D.s[t].i; for (var i = 0; i < l.length; i++) if (l[i][0] === id) return l[i]; return null; }
  function katman(it) { if (!it) return 0; return it[6] != null ? it[6] : (it[3] ? 1 : 0); }   // kaç renk katmanı var
  function ilkRenk(t) { var p = palet(t); return p.length ? p[0][0] : 1; }
  function renkListe(t, n) {   // seçili renkleri koru, eksik katmanı ilk renkle doldur
    var f = S.f[t], a = [];
    for (var i = 0; i < n; i++) a.push(f && f[1][i] != null ? f[1][i] : ilkRenk(t));
    return a;
  }

  var kutular = [], kalBtn = null, gozcu = null, gz = 0;
  function kucukAdres(t, it) {
    var n = katman(it);
    return resimAdres(t + "-" + it[0] + (n ? "-" + renkListe(t, n).join("-") : ""), { yon: 2, boyut: "l", bas: BAS[t], poz: "std", eylem: "std" });
  }
  function yukleKucuk(x) { if (x.gor && x.im.getAttribute("src") !== x.u) x.im.src = x.u; }
  function kucukleriYenile() {   // seçim/renk değişince: yalnızca ekranda görünen küçük resimler yenilenir
    var t = S.tur;
    kutular.forEach(function (x) { x.u = kucukAdres(t, x.it); yukleKucuk(x); });
  }

  function izgara() {
    var t = S.tur, kutu = $("avig"), kap = $("avizg"), f = S.f[t], anahtar = t + "|" + S.g + "|" + S.otel;
    if (kutu.dataset.k === anahtar) {   // aynı liste: kutuları yeniden çizme; seçimi hemen, küçük resimleri biraz sonra güncelle
      if (kalBtn) kalBtn.setAttribute("aria-pressed", !f);
      kutular.forEach(function (x) { x.b.setAttribute("aria-pressed", !!(f && f[0] === x.it[0])); });
      clearTimeout(gz); gz = setTimeout(kucukleriYenile, 350);
      return;
    }
    kutu.dataset.k = anahtar; kutular = []; kalBtn = null; clearTimeout(gz);
    if (gozcu) gozcu.disconnect();
    gozcu = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { var x = e.target._x; x.gor = e.isIntersecting; if (x.gor) yukleKucuk(x); });
    }, { root: kap, rootMargin: "300px" }) : null;
    var l = liste(t), st = kap.scrollTop; kutu.textContent = "";
    // Zorunlu olmayan türlerde "çıkar" düğmesi
    if (t !== "hd") {
      var kal = el("button", "av-k av-bos", "✕"); kal.type = "button"; kal.setAttribute("aria-pressed", !f);
      kal.onclick = function () { delete S.f[t]; ciz(); }; kutu.appendChild(kal); kalBtn = kal;
    }
    if (!l.length) kutu.appendChild(el("div", "av-bos", tx("yok")));
    l.forEach(function (it) {
      var b = el("button", "av-k t-" + t); b.type = "button"; b.title = t + "-" + it[0];
      b.setAttribute("aria-pressed", !!(f && f[0] === it[0]));
      var im = new Image(); im.alt = ""; im.fetchPriority = "low";
      b.appendChild(im);
      if (it[5]) b.appendChild(el("i", "n", "NFT")); else if (it[2] >= 1) b.appendChild(el("i", "", "HC"));
      b.onclick = function () {
        var n = katman(it);
        S.f[t] = [it[0], n ? renkListe(t, n) : []]; ciz();
      };
      kutu.appendChild(b);
      var x = { b: b, im: im, it: it, u: kucukAdres(t, it), gor: !gozcu }; b._x = x; kutular.push(x);
      if (gozcu) gozcu.observe(b); else yukleKucuk(x);
    });
    kap.scrollTop = st;
  }

  function renkler() {
    var t = S.tur, kutu = $("avren"), f = S.f[t]; kutu.textContent = "";
    var n = f ? Math.max(f[1].length, katman(parca(t, f[0]))) : 0;
    if (!n) { $("avrenb").hidden = true; return; }
    $("avrenb").hidden = false;
    while (f[1].length < n) f[1].push(ilkRenk(t));
    var pal = palet(t);
    for (var k = 0; k < n; k++) (function (k) {
      var kol = el("div", "av-pal"), sw = el("div", "av-sw");
      kol.appendChild(el("div", "av-et", n > 1 ? tx("renk") + " " + (k + 1) : tx("renk")));
      pal.forEach(function (c) {
        var b = el("button", c[2] ? "h" : ""); b.type = "button"; b.style.background = "#" + c[1]; b.title = "#" + c[0];
        b.setAttribute("aria-pressed", f[1][k] === c[0]);
        b.onclick = function () { f[1][k] = c[0]; renkler(); onizle(); izgara(); };
        sw.appendChild(b);
      });
      kol.appendChild(sw); kutu.appendChild(kol);
    })(k);
  }

  function onizle() {
    var k = kod();
    $("avonz").src = resimAdres(k); mesaj("");
  }

  function rastgele() {
    var f = {};
    SIRA.forEach(function (t) {
      if (!D.s[t]) return;
      var o = D.s[t].i.filter(function (it) { return uygun(it) && it[4] && it[2] === 0 && !it[5]; });
      if (!o.length || (t !== "hd" && t !== "ch" && t !== "lg" && t !== "sh" && t !== "hr" && Math.random() < .7)) return;
      var it = o[Math.floor(Math.random() * o.length)], p = palet(t).filter(function (c) { return !c[2]; });
      var n = katman(it), cl = [];
      for (var i = 0; i < n && p.length; i++) cl.push(p[Math.floor(Math.random() * p.length)][0]);
      f[t] = [it[0], cl];
    });
    S.f = f; S.say = SAYFA; ciz();
  }

  function kullaniciYukle() {
    var v = $("avu").value.trim(); if (!v) return;
    if (v.indexOf("-") > 0 && v.indexOf(".") > 0) {   // avatar kodu da yapıştırılabilir
      var f = oku(v); if (Object.keys(f).length) { S.f = f; ciz(); mesaj(""); return; }
    }
    mesaj(tx("yukleniyor"));
    fetch("https://www.habbo" + OTEL[S.ara] + "/api/public/users?name=" + encodeURIComponent(v), { credentials: "omit" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (u) {
        if (!u || !u.figureString) throw 0;
        S.otel = S.ara;
        S.f = oku(u.figureString); if (/^F/i.test(u.gender || "")) S.g = "F"; else if (/^M/i.test(u.gender || "")) S.g = "M";
        ciz(); mesaj("");
      })
      .catch(function () { mesaj(tx("hata")); });
  }
})();
