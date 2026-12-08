/* Habbo Arşiv - Görevler bölümü.
   Habbo'da her gün 3 görev verilir; burada tüm görevler adıyla ve nasıl yapıldığıyla listelenir.
   Görev listesi gorevler.js dosyasındadır. index.html'deki mod() fonksiyonu sekme açılınca GOREV_UI.ac() çağırır. */
(function () {
  "use strict";

  let kuruldu = false;
  const UI = {};

  const el = (tag, cls, txt) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  };
  // Türkçe harfleri (İ, ı, ş...) karıştırmadan küçültür; aramada büyük/küçük harf fark etmesin
  const kucult = s => String(s || "").toLocaleLowerCase("tr");

  // "Mobiyi bul": Mobiler sekmesini açar ve arama kutusuna mobi adını yazar
  function mobiyeGit(ad) {
    const dugme = document.getElementById("mM");
    if (!dugme) return;
    dugme.click();
    let n = 0;
    const t = setInterval(() => {
      const q = document.getElementById("mbq");
      if (q) {
        q.value = ad;
        q.dispatchEvent(new Event("input", { bubbles: true }));
        clearInterval(t);
      } else if (++n > 40) clearInterval(t);   // en fazla 4 saniye dene
    }, 100);
  }

  function kart(g) {
    const k = el("article", "gv-k");
    const ust = el("div", "gv-ust");
    const ik = el("span", "gv-ik", g.ikon || "⭐"); ik.setAttribute("aria-hidden", "true");
    ust.append(ik, el("h3", "gv-ad", g.ad));
    k.append(ust, el("p", "gv-nasil", g.nasil));
    if (g.mobi) {
      const b = el("button", "gv-mobi", "Mobiyi bul"); b.type = "button";
      b.onclick = () => mobiyeGit(g.mobi);
      k.appendChild(b);
    }
    return k;
  }

  function ciz() {
    const liste = typeof GOREVLER !== "undefined" ? GOREVLER : [];
    const q = kucult(UI.q.value).trim();
    const sonuc = liste.filter(g => !q || kucult(g.ad + " " + g.nasil).includes(q));
    UI.say.textContent = sonuc.length.toLocaleString("tr-TR") + " görev" + (q ? " bulundu" : "");
    UI.grid.innerHTML = "";
    if (!liste.length) {
      UI.grid.appendChild(el("p", "empty gv-bos", "Görev listesi bulunamadı. gorevler.js dosyasının yüklendiğinden emin olun."));
      return;
    }
    if (!sonuc.length) {
      UI.grid.appendChild(el("p", "empty gv-bos", "Sonuç yok. Aramayı kısaltmayı dene."));
      return;
    }
    sonuc.forEach(g => UI.grid.appendChild(kart(g)));
  }

  function kur() {
    const kok = document.getElementById("gs");
    if (!kok) return false;
    const bas = el("div", "gv-bas");
    bas.append(
      el("h2", null, "Günlük görevler"),
      el("p", null, "Habbo'da her gün 3 görev verilir. Sana hangileri geldiyse aşağıdan bul, nasıl yapıldığına bak ve hemen tamamla.")
    );
    const tools = el("div", "gv-tools");
    const q = el("input"); q.type = "search"; q.placeholder = "Görev adında ara"; q.setAttribute("aria-label", "Görev ara");
    q.autocomplete = "off"; q.spellcheck = false;
    tools.appendChild(q);
    UI.q = q;
    UI.say = el("p", "gv-say"); UI.say.setAttribute("aria-live", "polite");
    UI.grid = el("div", "gv-grid");
    const not = el("p", "gv-not", "Sende burada olmayan bir görev mi var? Eksik görevleri yakında ekleyeceğiz.");
    kok.append(bas, tools, UI.say, UI.grid, not);
    let tm;
    q.oninput = () => { clearTimeout(tm); tm = setTimeout(ciz, 120); };
    return true;
  }

  function ac() {
    if (!kuruldu) { if (!kur()) return; kuruldu = true; }
    ciz();
  }

  window.GOREV_UI = { ac };
})();
