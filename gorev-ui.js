/* Habbo Arşiv - Görevler bölümü.
   Habbo'da her gün 3 görev verilir; burada tüm görevler adıyla ve nasıl yapıldığıyla listelenir.
   Görev listesi gorevler.js dosyasındadır. index.html'deki mod() fonksiyonu sekme açılınca GOREV_UI.ac() çağırır. */
(function () {
  "use strict";

  let kuruldu = false;
  const UI = {};
  let tur = "";   // seçili grup ("" = hepsi)

  const el = (tag, cls, txt) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  };
  // Türkçe harfleri (İ, ı, ş...) karıştırmadan küçültür; aramada büyük/küçük harf fark etmesin
  const kucult = s => String(s || "").toLocaleLowerCase("tr");

  // Mobiye tıklayınca: Mobiler sekmesini açar ve arama kutusuna mobi adını yazar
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

  // Mobinin küçük resmi (Habbo'nun herkese açık görselleri). Yüklenmezse resim kaldırılır, ad ve kod yine görünür.
  function mobiResmi(m) {
    const kap = el("span", "gv-mr");
    if (m.kod && m.r) {
      const im = new Image();
      im.alt = ""; im.loading = "lazy";
      im.src = "https://images.habbo.com/dcr/hof_furni/" + m.r + "/" + m.kod.replace(/\*/g, "_") + "_icon.png";
      im.onerror = () => { im.remove(); };
      kap.appendChild(im);
    }
    return kap;
  }

  function kart(g) {
    const k = el("article", "gv-k");
    const ust = el("div", "gv-ust");
    const ik = el("span", "gv-ik", g.ikon || "⭐"); ik.setAttribute("aria-hidden", "true");
    ust.append(ik, el("h3", "gv-ad", g.ad));
    k.append(ust, el("p", "gv-nasil", g.nasil));
    if (g.adimlar && g.adimlar.length) {
      const ol = el("ol", "gv-adim");
      g.adimlar.forEach(a => ol.appendChild(el("li", null, a)));
      k.appendChild(ol);
    }
    if (g.mobi && g.mobi.length) {
      k.appendChild(el("p", "gv-mbas", g.mobi.length > 1 ? "Kullanılacak mobiler" : "Kullanılacak mobi"));
      const liste = el("div", "gv-ml");
      g.mobi.forEach(m => {
        const b = el("button", "gv-mobi"); b.type = "button";
        b.title = "Mobiler sekmesinde göster";
        const met = el("span", "gv-mm");
        met.append(el("b", null, m.ad), el("small", null, m.kod || ""));
        b.append(mobiResmi(m), met);
        b.onclick = () => mobiyeGit(g.ara || m.ad);
        liste.appendChild(b);
      });
      k.appendChild(liste);
      k.appendChild(el("p", "gv-ipucu", "Mobiye tıklayınca Mobiler sekmesinde açılır."));
    }
    return k;
  }

  function ciz() {
    const liste = typeof GOREVLER !== "undefined" ? GOREVLER : [];
    const q = kucult(UI.q.value).trim();
    const sonuc = liste.filter(g => (!tur || g.tur === tur) && (!q || kucult(g.ad + " " + g.nasil + " " + (g.mobi || []).map(m => m.ad).join(" ")).includes(q)));
    UI.turler.querySelectorAll(".gv-tur").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.t === tur)));
    UI.say.textContent = sonuc.length.toLocaleString("tr-TR") + " görev" + (q || tur ? " bulundu" : "");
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
      el("p", null, "Günlük görevlerin nasıl yapıldığına buradan bakabilirsiniz. Size verilen görevi bulun, adımları izleyin ve kullanılacak mobiyi görün.")
    );
    const tools = el("div", "gv-tools");
    const q = el("input"); q.type = "search"; q.placeholder = "Görev adında ara"; q.setAttribute("aria-label", "Görev ara");
    q.autocomplete = "off"; q.spellcheck = false;
    tools.appendChild(q);
    UI.q = q;
    const liste = typeof GOREVLER !== "undefined" ? GOREVLER : [];
    const sayilar = {}, sira = [];
    liste.forEach(g => { if (g.tur) { if (!sayilar[g.tur]) { sayilar[g.tur] = 0; sira.push(g.tur); } sayilar[g.tur]++; } });
    UI.turler = el("div", "gv-turler"); UI.turler.setAttribute("role", "group"); UI.turler.setAttribute("aria-label", "Görev grubu");
    [["", "Tümü", liste.length]].concat(sira.map(t => [t, t, sayilar[t]])).forEach(x => {
      const b = el("button", "gv-tur", x[1] + " (" + x[2].toLocaleString("tr-TR") + ")"); b.type = "button"; b.dataset.t = x[0];
      b.onclick = () => { tur = x[0]; ciz(); };
      UI.turler.appendChild(b);
    });
    UI.say = el("p", "gv-say"); UI.say.setAttribute("aria-live", "polite");
    UI.grid = el("div", "gv-grid");
    const not = el("p", "gv-not", "Burada olmayan bir görev mi geldi? Eksik görevleri yakında ekleyeceğiz.");
    kok.append(bas, tools, UI.turler, UI.say, UI.grid, not);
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
