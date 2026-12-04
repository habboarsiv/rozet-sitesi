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
    tr: { baslik: "Avatar editörü", alt: "Saç, kıyafet, aksesuar ve NFT parçalarını dene; avatar kodunu kopyala.", erkek: "Erkek", kadin: "Kadın", ara: "Parça kodu ara", tumu: "Tümü", ucretsiz: "Ücretsiz", hc: "HC", vip: "VIP", nft: "NFT", eski: "Eski/seçilemeyen", daha: "Daha fazla göster", yok: "Parça yok", kullanici: "Kullanıcı adı veya avatar kodu", yukle: "Yükle", rastgele: "Rastgele", kopyala: "Kopyala", kopyalandi: "Kopyalandı", indir: "Resmi aç", sifirla: "Sıfırla", hata: "Avatar yüklenemedi.", veriYok: "Avatar verisi henüz hazırlanmadı. Biraz sonra tekrar dene.", pose: "Poz", normal: "Duruş", yuru: "Yürüme", otur: "Oturma", el: "El sallama", yuz: "Yüz", ifade: "İfade", ifadeN: "Normal", yukleBaslik: "Kullanıcıdan yükle", kodBaslik: "Avatar kodu", renk: "Renk", gul: "Gülümseme", uzgun: "Üzgün", sasir: "Şaşkın", kiz: "Kızgın", yukleniyor: "Yükleniyor...",
      hd: "Kafa/Vücut", hr: "Saç", ha: "Şapka", he: "Başlık", ea: "Gözlük", fa: "Yüz aksesuarı", ch: "Üst", cc: "Ceket", ca: "Takı", lg: "Alt", sh: "Ayakkabı", wa: "Kemer", cp: "Desen" },
    com: { baslik: "Avatar editor", alt: "Try hair, clothes, accessories and NFT items; copy your avatar code.", erkek: "Male", kadin: "Female", ara: "Search part code", tumu: "All", ucretsiz: "Free", hc: "HC", vip: "VIP", nft: "NFT", eski: "Legacy/unselectable", daha: "Show more", yok: "No parts", kullanici: "Username or avatar code", yukle: "Load", rastgele: "Random", kopyala: "Copy", kopyalandi: "Copied", indir: "Open image", sifirla: "Reset", hata: "Couldn't load the avatar.", veriYok: "Avatar data isn't ready yet. Please try again later.", pose: "Pose", normal: "Standing", yuru: "Walking", otur: "Sitting", el: "Waving", yuz: "Face", ifade: "Expression", ifadeN: "Neutral", yukleBaslik: "Load from a user", kodBaslik: "Avatar code", renk: "Color", gul: "Smile", uzgun: "Sad", sasir: "Surprised", kiz: "Angry", yukleniyor: "Loading...",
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
      "&size=" + (o.boyut || "l") + "&img_format=png" + (o.bas ? "&headonly=1" : "");
  }

  window.AVATAR_UI = {
    ac: function () {
      if (kuruldu) return; kuruldu = true;
      kok = document.getElementById("avs");
      kok.textContent = tx("yukleniyor");
      yukle("avatar_veri.js?v=" + surum(), function () {
        if (typeof AVATAR_DATA === "undefined") { kok.textContent = tx("veriYok"); return; }
        D = AVATAR_DATA; varsayilan(); S.otel = DIL.sec(); if (!OTEL[S.otel]) S.otel = "com"; kur();
      });
    }
  };

  function kur() {
    kok.innerHTML =
      '<div class="av-bas"><h2></h2><p></p></div><div class="av-duzen"><div class="av-sol">' +
      '<div class="av-sek" id="avsek" role="group"></div>' +
      '<div class="av-suz" id="avsuz" role="group"></div>' +
      '<div class="av-izg" id="avizg"></div><button class="more" id="avdaha" type="button" hidden></button>' +
      '<div class="av-renb" id="avrenb"><div class="av-et" id="avrenet"></div><div class="av-ren" id="avren"></div></div></div>' +
      '<aside class="av-sag"><div class="av-onz"><img id="avonz" alt=""></div>' +
      '<div class="av-yon"><button id="avsol" type="button" aria-label="←">◀</button><button id="avsag" type="button" aria-label="→">▶</button></div>' +
      '<div class="av-cins" role="group"><button id="avm" type="button"></button><button id="avf" type="button"></button></div>' +
      '<div class="av-alan"><label for="avpoz" id="avl1"></label><select id="avpoz"></select></div>' +
      '<div class="av-alan"><label for="aveyl" id="avl2"></label><select id="aveyl"></select></div>' +
      '<div class="av-btn"><button class="btn ik" id="avr" type="button"></button><button class="btn ik" id="avs0" type="button"></button></div>' +
      '<div class="av-alan"><label for="avu" id="avl3"></label><div class="av-yuk"><input id="avu" type="search" autocomplete="off" spellcheck="false"><button class="btn" id="avy" type="button"></button></div></div>' +
      '<div class="av-alan"><label id="avl4"></label><div class="av-kod" id="avkod"></div><button class="btn ik" id="avkop" type="button"></button></div>' +
      '<div class="av-msg" id="avmsg" role="status" aria-live="polite"></div></aside></div>';
    kok.querySelector("h2").textContent = tx("baslik"); kok.querySelector("p").textContent = tx("alt");
    $("avu").placeholder = tx("kullanici");
    $("avy").textContent = tx("yukle"); $("avr").textContent = tx("rastgele"); $("avs0").textContent = tx("sifirla");
    $("avm").textContent = tx("erkek"); $("avf").textContent = tx("kadin"); $("avdaha").textContent = tx("daha");
    $("avl1").textContent = tx("ifade"); $("avl2").textContent = tx("pose"); $("avl3").textContent = tx("yukleBaslik"); $("avl4").textContent = tx("kodBaslik");
    $("avkop").textContent = tx("kopyala"); $("avrenet").textContent = tx("renk");
    var sec = function (e, l) { l.forEach(function (x) { e.add(new Option(x[1], x[0])); }); };
    sec($("avpoz"), [["std", tx("ifadeN")], ["sml", tx("gul")], ["sad", tx("uzgun")], ["srp", tx("sasir")], ["agr", tx("kiz")]]);
    sec($("aveyl"), [["std", tx("normal")], ["wlk", tx("yuru")], ["sit", tx("otur")], ["wav", tx("el")]]);
    [["", "tumu"], ["0", "ucretsiz"], ["1", "hc"], ["nft", "nft"]].forEach(function (x) {
      var b = el("button", "", tx(x[1])); b.type = "button"; b.dataset.v = x[0];
      b.onclick = function () { S.suz = x[0]; S.say = SAYFA; ciz(); }; $("avsuz").appendChild(b);
    });
    SIRA.filter(function (t) { return D.s[t]; }).forEach(function (t) {
      var b = el("button", "", tx(t)); b.type = "button"; b.dataset.t = t;
      b.onclick = function () { S.tur = t; S.say = SAYFA; S.renkNo = 0; ciz(); }; $("avsek").appendChild(b);
    });
    $("avdaha").onclick = function () { S.say += SAYFA; izgara(); };
    $("avsol").onclick = function () { S.yon = (S.yon + 7) % 8; onizle(); };
    $("avsag").onclick = function () { S.yon = (S.yon + 1) % 8; onizle(); };
    $("avpoz").onchange = function () { S.poz = this.value; onizle(); };
    $("aveyl").onchange = function () { S.eylem = this.value; onizle(); };
    $("avm").onclick = function () { S.g = "M"; S.say = SAYFA; ciz(); };
    $("avf").onclick = function () { S.g = "F"; S.say = SAYFA; ciz(); };
    $("avr").onclick = rastgele; $("avs0").onclick = function () { varsayilan(); ciz(); };
    $("avy").onclick = kullaniciYukle; $("avu").onkeydown = function (e) { if (e.key === "Enter") kullaniciYukle(); };
    var kopyalaKod = function () {
      var k = kod(); if (navigator.clipboard) navigator.clipboard.writeText(k).then(function () { mesaj(tx("kopyalandi")); });
    };
    $("avkop").onclick = kopyalaKod; $("avkod").onclick = kopyalaKod;
    $("avonz").onclick = function () { window.open(resimAdres(kod(), { boyut: "l" }), "_blank", "noopener"); };
    $("avonz").style.cursor = "pointer"; $("avonz").title = tx("indir");
    ciz();
  }

  function mesaj(m) { $("avmsg").textContent = m || ""; }
  function palet(t) { var p = D.p[D.s[t].pal] || []; return p.filter(function (c) { return c[3]; }); }
  function uygun(it) { return it[1] === "U" || it[1] === S.g; }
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
    });
  }

  function ciz() {
    kok.querySelectorAll("#avsek button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.t === S.tur); });
    kok.querySelectorAll("#avsuz button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === S.suz); });
    $("avm").setAttribute("aria-pressed", S.g === "M"); $("avf").setAttribute("aria-pressed", S.g === "F");
    izgara(); renkler(); onizle();
  }

  function secimRengi(t, it) {
    var f = S.f[t], p = palet(t);
    if (f && f[1].length) return f[1][0];
    return p.length ? p[0][0] : 1;
  }
  function izgara() {
    var t = S.tur, kutu = $("avizg"), l = liste(t); kutu.textContent = "";
    // Zorunlu olmayan türlerde "çıkar" düğmesi
    if (t !== "hd") {
      var kal = el("button", "av-k av-bos", "✕"); kal.type = "button"; kal.setAttribute("aria-pressed", !S.f[t]);
      kal.onclick = function () { delete S.f[t]; ciz(); }; kutu.appendChild(kal);
    }
    if (!l.length) kutu.appendChild(el("div", "av-bos", tx("yok")));
    l.slice(0, S.say).forEach(function (it) {
      var b = el("button", "av-k"); b.type = "button"; b.title = t + "-" + it[0];
      b.setAttribute("aria-pressed", !!(S.f[t] && S.f[t][0] === it[0]));
      var im = new Image(); im.alt = ""; im.loading = "lazy";
      var ren = it[3] ? secimRengi(t, it) : 0, fg = t + "-" + it[0] + (it[3] ? "-" + ren : "");
      im.src = resimAdres(fg, { yon: 2, boyut: "l", bas: BAS[t] });
      b.appendChild(im);
      if (it[5]) b.appendChild(el("i", "n", "NFT")); else if (it[2] >= 1) b.appendChild(el("i", "", "HC"));
      b.onclick = function () {
        var eski = S.f[t], p = palet(t), r = eski && eski[1].length ? eski[1] : [p.length ? p[0][0] : 1];
        S.f[t] = [it[0], it[3] ? r : []]; ciz();
      };
      kutu.appendChild(b);
    });
    $("avdaha").hidden = S.say >= l.length;
  }

  function renkler() {
    var t = S.tur, kutu = $("avren"), f = S.f[t]; kutu.textContent = "";
    if (!f || !f[1].length) { $("avrenb").hidden = true; return; }
    $("avrenb").hidden = false;
    if (f[1].length > 1) {   // iki renkli parçalarda hangi katman düzenleniyor
      [0, 1].forEach(function (n) { var b = el("button", "av-k", "R" + (n + 1)); b.style.cssText = "width:auto;aspect-ratio:auto;padding:2px 8px"; b.type = "button"; b.setAttribute("aria-pressed", S.renkNo === n); b.onclick = function () { S.renkNo = n; renkler(); }; kutu.appendChild(b); });
    }
    palet(t).forEach(function (c) {
      var b = el("button", c[2] ? "h" : ""); b.type = "button"; b.style.background = "#" + c[1]; b.title = "#" + c[0];
      b.setAttribute("aria-pressed", f[1][S.renkNo] === c[0]);
      b.onclick = function () { f[1][S.renkNo] = c[0]; renkler(); onizle(); izgara(); };
      kutu.appendChild(b);
    });
  }

  function onizle() {
    var k = kod();
    $("avonz").src = resimAdres(k); $("avkod").textContent = k; mesaj("");
  }

  function rastgele() {
    var f = {};
    SIRA.forEach(function (t) {
      if (!D.s[t]) return;
      var o = D.s[t].i.filter(function (it) { return uygun(it) && it[4] && it[2] === 0 && !it[5]; });
      if (!o.length || (t !== "hd" && t !== "ch" && t !== "lg" && t !== "sh" && t !== "hr" && Math.random() < .7)) return;
      var it = o[Math.floor(Math.random() * o.length)], p = palet(t).filter(function (c) { return !c[2]; });
      f[t] = [it[0], it[3] && p.length ? [p[Math.floor(Math.random() * p.length)][0]] : []];
    });
    S.f = f; S.say = SAYFA; ciz();
  }

  function kullaniciYukle() {
    var v = $("avu").value.trim(); if (!v) return;
    if (v.indexOf("-") > 0 && v.indexOf(".") > 0) {   // avatar kodu
      var f = oku(v); if (Object.keys(f).length) { S.f = f; ciz(); mesaj(""); return; }
    }
    mesaj(tx("yukleniyor"));
    var sira = [S.otel].concat(Object.keys(OTEL).filter(function (k) { return k !== S.otel; }));
    (function dene(i) {
      if (i >= sira.length) { mesaj(tx("hata")); return; }
      fetch("https://www.habbo" + OTEL[sira[i]] + "/api/public/users?name=" + encodeURIComponent(v), { credentials: "omit" })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (u) {
          if (!u || !u.figureString) throw 0;
          S.otel = sira[i];
          S.f = oku(u.figureString); if (/^F/i.test(u.gender || "")) S.g = "F"; else if (/^M/i.test(u.gender || "")) S.g = "M";
          ciz(); mesaj("");
        })
        .catch(function () { dene(i + 1); });
    })(0);
  }
})();
