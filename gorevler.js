/* Habbo Arşiv - Günlük görev listesi (veri dosyası).
   Yeni görev eklemek için listeye, virgülle ayırarak yeni bir { ... } bloğu ekleyin.
   ad     : görevin adı (Habbo'da göründüğü gibi)
   ikon   : kartta görünen küçük resim (bir emoji)
   nasil  : görevin kısa tarifi
   adimlar: adım adım yapılışı (her biri tırnak içinde, virgülle ayrılmış)
   mobi   : (isteğe bağlı) görevde kullanılan mobiler. Her biri { ad: "Mobi adı", kod: "mobi_kodu", r: sürüm numarası }
            kod ve r, Mobiler sekmesindeki mobi kartında / mobiler.js dosyasında yazar.
   ara    : (isteğe bağlı) mobiye tıklayınca Mobiler sekmesinde aranacak yazı. Yazılmazsa mobinin adı aranır. */
var GOREVLER = [
  { ad: "Vitamin C Avı!", ikon: "🍊",
    nasil: "Portakal varili mobisini kullan.",
    adimlar: ["Portakal varili mobisinin bulunduğu bir odaya gir ya da mobiyi kendi odana koy.", "Portakal varili mobisine tıkla ve kullan."],
    mobi: [{ ad: "Portakal varili", kod: "pirate_barrel2", r: 56737 }] },

  { ad: "Vitamin A Avı!", ikon: "🥕",
    nasil: "Buzdolabı mobisini kullanarak bir havuç al.",
    adimlar: ["Buzdolabı mobisinin bulunduğu bir odaya gir ya da mobiyi kendi odana koy.", "Buzdolabına tıkla ve kullan.", "Buzdolabından havuç al."],
    mobi: [{ ad: "Koyu Pura Buzdolabı", kod: "purablk_c16_fridge", r: 61856 }] },

  { ad: "Dans Partisi Ver!", ikon: "💃",
    nasil: "Odanda 2 arkadaşınla ya da 2 botla birlikte dans et.",
    adimlar: ["Kendi odana gir.", "Odana 2 arkadaşını çağır. Arkadaşın yoksa odana 2 bot yerleştir.", "Siz de, arkadaşların ya da botlar da aynı anda dans etsin."],
    mobi: [] },

  { ad: "Tekne Turu!", ikon: "🚣",
    nasil: "Şişme bot mobisine tıkla.",
    adimlar: ["Şişme bot mobisinin bulunduğu bir odaya gir ya da mobiyi kendi odana koy.", "Şişme bot mobisine tıkla."],
    mobi: [{ ad: "Pembe Şişme Bot", kod: "bw_boat_p", r: 48082 }, { ad: "Sarı Şişme Bot", kod: "bw_boat", r: 48082 }, { ad: "Yeşil Şişme Bot", kod: "bw_boat_g", r: 48082 }],
    ara: "Şişme Bot" },

  { ad: "Mutlu Saatler!", ikon: "🥤",
    nasil: "Soğutucu mobisine çift tıkla.",
    adimlar: ["Soğutucu mobisinin bulunduğu bir odaya gir ya da mobiyi kendi odana koy.", "Soğutucu mobisine çift tıkla."],
    mobi: [{ ad: "Soğutucu", kod: "summer_icebox", r: 48082 }] },

  { ad: "Erimeden Tadını Çıkar", ikon: "🍦",
    nasil: "Kömür dondurma standı mobisini kullan ve bir dondurma al.",
    adimlar: ["Kömür dondurma standı mobisinin bulunduğu bir odaya gir ya da mobiyi kendi odana koy.", "Kömür dondurma standını kullan.", "Bir dondurma al."],
    mobi: [{ ad: "Kömür dondurma standı", kod: "fest_c19_coalicecream", r: 64917 }] },

  { ad: "Smoothie Keyfi", ikon: "🍌",
    nasil: "Muzlu içecek makinesi mobisini kullanarak bir içecek al.",
    adimlar: ["Muzlu içecek makinesi mobisinin bulunduğu bir odaya gir ya da mobiyi kendi odana koy.", "Muzlu içecek makinesini kullan.", "Bir içecek al."],
    mobi: [{ ad: "Muzlu İçecek Makinesi", kod: "lm_bananadrink", r: 53176 }] },

  { ad: "Sıcak Bir İçecek Zamanı", ikon: "☕",
    nasil: "Espresso makinesi mobisini kullanarak bir espresso al.",
    adimlar: ["Espresso makinesi mobisinin bulunduğu bir odaya gir ya da mobiyi kendi odana koy.", "Espresso makinesini kullan.", "Bir espresso al."],
    mobi: [{ ad: "Espresso Makinesi", kod: "hc2_coffee", r: 45512 }] }
];
