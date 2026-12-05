/* Habbo Arşiv - animasyonlar
   1) Rozet kartlarında fareyle eğilme ve ışık efekti
   2) Sağ altta, imleci takip eden maskot avatar (ara sıra el sallar, tıklayınca konuşur) */
(function () {
  "use strict";
  var azalt = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1) Rozet kartları ---------- */
  if (!azalt) {
    var kart = null, bekle = false, px = 0, py = 0, ozel = ["--rx", "--ry", "--mx", "--my"];
    var sifirla = function (k) {
      if (!k) return;
      k.classList.remove("fx"); ozel.forEach(function (p) { k.style.removeProperty(p); });
    };
    var uygula = function () {
      bekle = false; if (!kart) return;
      var r = kart.getBoundingClientRect(), x = (px - r.left) / r.width, y = (py - r.top) / r.height;
      kart.style.setProperty("--rx", ((0.5 - y) * 10).toFixed(2) + "deg");
      kart.style.setProperty("--ry", ((x - 0.5) * 12).toFixed(2) + "deg");
      kart.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      kart.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    };
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var k = e.target && e.target.closest ? e.target.closest(".out.grid .b") : null;
      if (k !== kart) { sifirla(kart); kart = k; if (k) k.classList.add("fx"); }
      if (!k) return;
      px = e.clientX; py = e.clientY;
      if (!bekle) { bekle = true; requestAnimationFrame(uygula); }
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", function () { sifirla(kart); kart = null; });
  }

  /* ---------- 2) Maskot avatar ---------- */
  try { if (sessionStorage.getItem("maskotKapali") === "1") return; } catch (e) {}
  var FIG = "hd-180-1.hr-100-61.ch-210-66.lg-270-82.sh-290-80";   // varsayılan görünüş
  try { FIG = localStorage.getItem("maskotFigur") || FIG; } catch (e) {}
  var OTEL = { tr: ".com.tr", com: ".com", br: ".com.br", de: ".de", es: ".es", fi: ".fi", fr: ".fr", it: ".it", nl: ".nl" };
  var otel = "tr", turkce = true;
  try { if (window.DIL && DIL.sec) { otel = DIL.sec(); turkce = otel === "tr"; } } catch (e) {}
  if (!OTEL[otel]) otel = "com";
  var SOZ = turkce ? ["Merhaba!", "Hoş geldin!", "Rozetlere göz atmayı unutma!", "İyi eğlenceler!"]
                   : ["Hello!", "Welcome!", "Don't forget to check out the badges!", "Have fun!"];

  var adres = function (yon, eylem) {
    return "https://www.habbo" + OTEL[otel] + "/habbo-imaging/avatarimage?figure=" + encodeURIComponent(FIG) +
      "&direction=" + yon + "&head_direction=" + yon + "&gesture=std&action=" + eylem + "&size=l&img_format=png";
  };

  var kok = document.createElement("div");
  kok.className = "maskot";
  kok.innerHTML = '<div class="maskot-balon" hidden></div><img class="maskot-img" alt="" draggable="false">' +
    '<button class="maskot-x" type="button" aria-label="' + (turkce ? "Maskotu gizle" : "Hide mascot") + '">✕</button>';
  var img = kok.querySelector(".maskot-img"), balon = kok.querySelector(".maskot-balon");
  var yon = 3, anahtar = "3-std", dalgada = false, bt;

  function goster(d, eylem) {
    var k = d + "-" + eylem; if (k === anahtar) return;
    anahtar = k; if (eylem === "std") yon = d; img.src = adres(d, eylem);
  }
  img.onerror = function () { kok.remove(); };
  img.onload = function () { kok.classList.add("hazir"); };
  img.src = adres(3, "std");
  document.body.appendChild(kok);

  // Dönüş görüntülerini önceden yükle
  setTimeout(function () {
    for (var d = 0; d < 8; d++) new Image().src = adres(d, "std");
    new Image().src = adres(3, "wav");
  }, 1200);

  kok.querySelector(".maskot-x").onclick = function () {
    try { sessionStorage.setItem("maskotKapali", "1"); } catch (e) {}
    kok.remove();
  };

  // İmleci takip et (yalnızca fareyle)
  if (!azalt) {
    var mx = 0, my = 0, bek = false;
    var bak = function () {
      bek = false; if (dalgada) return;
      var r = img.getBoundingClientRect(), dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height * 0.28);
      if (Math.hypot(dx, dy) < 50) { goster(3, "std"); return; }
      var a = Math.atan2(dy, dx) * 180 / Math.PI; if (a < 0) a += 360;
      goster(((Math.round((a + 45) / 45) % 8) + 8) % 8, "std");   // 0:↗ 1:→ 2:↘ 3:↓ 4:↙ 5:← 6:↖ 7:↑
    };
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY;
      if (!bek) { bek = true; requestAnimationFrame(bak); }
    }, { passive: true });
  }

  // El sallama
  function dalga(adet) {
    if (dalgada || document.hidden || !kok.isConnected) return;
    dalgada = true; var n = 0, son = yon;
    goster(3, "wav");
    var t = setInterval(function () {
      n++; goster(3, n % 2 ? "std" : "wav");
      if (n >= (adet || 6)) { clearInterval(t); dalgada = false; goster(son, "std"); }
    }, 380);
  }
  function planla() { setTimeout(function () { if (!azalt) dalga(6); planla(); }, 12000 + Math.random() * 10000); }
  planla();

  // Tıklayınca el salla ve konuş
  img.addEventListener("click", function () {
    if (!azalt) dalga(6);
    balon.textContent = SOZ[Math.floor(Math.random() * SOZ.length)]; balon.hidden = false;
    clearTimeout(bt); bt = setTimeout(function () { balon.hidden = true; }, 2800);
  });
})();
