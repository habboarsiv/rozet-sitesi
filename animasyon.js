/* Habbo Arşiv - animasyonlar: rozet kartlarında fareyle eğilme ve ışık efekti */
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
})();
