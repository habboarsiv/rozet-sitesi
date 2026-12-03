/* Habbo Arşiv - NOEL TEMASI davranışları (noel.css ile birlikte çalışır).
   <head> içinde, senkron yüklenir: tema sınıfını sayfa çizilmeden ekler, süslemeleri sayfa hazır olunca kurar.
   Ekledikleri: ışık zinciri, Noel Baba şapkası + hediye kurdelesi (logo), hero yıldızları, fare parıltı izi,
   sol alttaki 🎄 (tema aç/kapat) ve ✨ (fare izi aç/kapat) düğmeleri. Seçimler tarayıcıda saklanır. */
(function () {
  "use strict";
  var root = document.documentElement;
  var azalt = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function oku(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function yaz(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* depolama kapalı */ } }

  var acik = oku("noel") !== "0";        // varsayılan: açık
  var iz = oku("noelIz") !== "0" && !azalt;
  root.classList.toggle("noel", acik);   // sayfa çizilmeden önce, titreme olmasın

  var NS = "http://www.w3.org/2000/svg";
  var RENK = ["#ff3b4a", "#ffd25e", "#35d07f", "#4dabff", "#ff8ad0"];
  var HAT = '<svg viewBox="0 0 40 34" aria-hidden="true"><path d="M4 28C6 12 16 3 30 6 26 9 27 17 36 28Z" fill="#e5232e"/>' +
    '<path d="M4 28C7 14 15 6 26 5.5 21 10 24 20 14 28Z" fill="#ff6b6f" opacity=".55"/>' +
    '<rect x="1" y="24.5" width="38" height="8.5" rx="4.25" fill="#fff"/><circle cx="32" cy="6" r="4.6" fill="#fff"/></svg>';
  var meta = null, metaEski = null;

  /* ---- ışık zinciri ---- */
  function isik() {
    var hd = document.getElementById("siteHeader") || document.querySelector(".sh");
    if (!hd) return;
    var g = hd.querySelector(".nl-garland");
    if (!g) { g = document.createElement("div"); g.className = "nl-garland"; g.setAttribute("aria-hidden", "true"); hd.appendChild(g); }
    var n = Math.ceil(innerWidth / 56) + 1;
    if (g.childNodes.length === n) return;
    g.textContent = "";
    for (var i = 0; i < n; i++) {
      var b = document.createElement("i"); b.className = "nl-b";
      b.style.left = (i * 56 + 28) + "px";
      b.style.setProperty("--bc", RENK[i % RENK.length]);
      b.style.setProperty("--d", ((i * 0.37) % 1.9).toFixed(2) + "s");
      g.appendChild(b);
    }
  }

  /* ---- logoya şapka ve kurdele ---- */
  function sapka() {
    document.querySelectorAll(".sh-logo,.ft-logo").forEach(function (a) {
      if (a.querySelector(".nl-hat")) return;
      var s = document.createElement("span"); s.className = "nl-hat"; s.setAttribute("aria-hidden", "true"); s.innerHTML = HAT;
      a.appendChild(s);
    });
    var KUR = [["8.95,7.51 21.45,14.76 23.05,11.99 10.55,4.74", "#ffd25e"],
               ["8.15,12.45 11.35,14.31 11.35,27.8 8.15,25.95", "#d9a82e"],
               ["20.65,14.3 23.85,12.45 23.85,25.95 20.65,27.8", "#f0bf45"]];
    document.querySelectorAll("svg.logo").forEach(function (s) {
      if (s.querySelector(".nl-rib")) return;
      var g = document.createElementNS(NS, "g"); g.setAttribute("class", "nl-rib");
      KUR.forEach(function (k) {
        var p = document.createElementNS(NS, "polygon"); p.setAttribute("points", k[0]); p.setAttribute("fill", k[1]); g.appendChild(p);
      });
      s.insertBefore(g, s.querySelector(".lg-g") || s.querySelector(".lg-o"));
    });
  }

  /* ---- hero yıldızları ---- */
  function yildiz() {
    var h = document.querySelector(".hero");
    if (!h || h.querySelector(".nl-star")) return;
    var c = ["#ffd25e", "#fff7ec", "#ff8f70", "#9be564"];
    for (var i = 0; i < 16; i++) {
      var s = document.createElement("i"); s.className = "nl-star"; s.setAttribute("aria-hidden", "true");
      s.style.setProperty("--x", (Math.random() * 96 + 1).toFixed(1) + "%");
      s.style.setProperty("--y", (Math.random() * 88 + 4).toFixed(1) + "%");
      s.style.setProperty("--s", (6 + Math.random() * 10).toFixed(0) + "px");
      s.style.setProperty("--c", c[i % c.length]);
      s.style.setProperty("--t", (2.6 + Math.random() * 3).toFixed(1) + "s");
      s.style.setProperty("--d", (-Math.random() * 5).toFixed(1) + "s");
      h.appendChild(s);
    }
  }

  /* ---- sol alt düğmeler ---- */
  var btnT = null, btnI = null;
  function dugme() {
    if (document.getElementById("nlBar") || !document.body) return;
    var bar = document.createElement("div"); bar.className = "nl-bar"; bar.id = "nlBar";
    btnT = document.createElement("button"); btnT.type = "button"; btnT.textContent = "🎄";
    btnT.title = "Noel temasını aç/kapat"; btnT.setAttribute("aria-label", "Noel temasını aç veya kapat");
    btnI = document.createElement("button"); btnI.type = "button"; btnI.className = "nl-iz"; btnI.textContent = "✨";
    btnI.title = "Fare parıltısını aç/kapat"; btnI.setAttribute("aria-label", "Fare parıltısını aç veya kapat");
    btnT.onclick = function () { acik = !acik; yaz("noel", acik ? "1" : "0"); uygula(); };
    btnI.onclick = function () { iz = !iz; yaz("noelIz", iz ? "1" : "0"); uygula(); };
    bar.appendChild(btnT); bar.appendChild(btnI); document.body.appendChild(bar);
    uygula();
  }
  function uygula() {
    root.classList.toggle("noel", acik);
    if (btnT) btnT.setAttribute("aria-pressed", acik);
    if (btnI) btnI.setAttribute("aria-pressed", iz);
    if (!meta) { meta = document.querySelector('meta[name="theme-color"]'); if (meta) metaEski = meta.getAttribute("content"); }
    if (meta) meta.setAttribute("content", acik ? "#07120d" : metaEski);
  }

  /* ---- fare parıltı izi ---- */
  var son = 0, canli = 0, CH = ["✦", "❄", "✧", "❅", "✦"], CR = ["#ffd25e", "#fff7ec", "#ff8f70", "#9be564", "#fff"];
  addEventListener("pointermove", function (e) {
    if (!acik || !iz || azalt || e.pointerType !== "mouse" || !document.body) return;
    var t = performance.now();
    if (t - son < 55 || canli > 36) return;
    son = t; canli++;
    var p = document.createElement("i"); p.className = "nl-sp"; p.setAttribute("aria-hidden", "true");
    p.textContent = CH[Math.floor(Math.random() * CH.length)];
    p.style.left = e.clientX + "px"; p.style.top = e.clientY + "px";
    p.style.fontSize = (10 + Math.random() * 10).toFixed(0) + "px";
    p.style.setProperty("--c", CR[Math.floor(Math.random() * CR.length)]);
    p.style.setProperty("--dx", ((Math.random() - 0.5) * 36).toFixed(0) + "px");
    p.style.setProperty("--dy", (14 + Math.random() * 30).toFixed(0) + "px");
    p.style.setProperty("--r", ((Math.random() - 0.5) * 160).toFixed(0) + "deg");
    p.addEventListener("animationend", function () { p.remove(); canli--; });
    document.body.appendChild(p);
  }, { passive: true });

  /* ---- kurulum: üst çubuk site.js tarafından sonradan eklenebilir, o yüzden gözlemle ---- */
  function kur() { isik(); sapka(); yildiz(); dugme(); }
  var bekle = 0;
  function planla() { if (bekle) return; bekle = requestAnimationFrame(function () { bekle = 0; kur(); }); }
  function basla() {
    kur();
    if (window.MutationObserver) {
      var mo = new MutationObserver(planla);
      mo.observe(document.body, { childList: true });
      setTimeout(function () { mo.disconnect(); }, 8000);
    }
    addEventListener("load", kur);
    var rz = 0; addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(isik, 150); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", basla); else basla();
})();
