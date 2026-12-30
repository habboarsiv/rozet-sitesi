# HabboTravel'dan (izinle) rozet sanatçılarını çeker -> sanatci_veri.js
# Deneme: python sanatci_cek.py deneme     Tamamı: python sanatci_cek.py
import html, json, re, sys, time, urllib.request

KOK = "https://www.habbotravel.com/artists/"

def al(url):
    r = urllib.request.Request(url, headers={"User-Agent": "HabboArsiv/1.0 (+https://habboarsiv.com)"})
    with urllib.request.urlopen(r, timeout=30) as c:
        s = c.read().decode("utf-8", "replace")
    time.sleep(1)  # karşı siteyi yormamak için
    return html.unescape(s)

def liste(s):
    sonuc = {}
    for m in re.finditer(r'<a\b[^>]*href=["\'][^"\']*/artists/([^/"\'?#]+)/["\'][^>]*>(.*?)</a>', s, re.S):
        slug, ic = m.group(1), m.group(2)
        figur = re.search(r'figure=([\w.\-]+)', ic)
        bayrak = re.search(r'<img[^>]*flag_([a-z.]+)\.png[^>]*>', ic)
        if not bayrak:
            continue
        once = [t.strip() for t in re.split(r'<[^>]+>', ic[:bayrak.start()]) if t.strip()]
        sayi = re.search(r'\d+', re.sub(r'<[^>]+>', ' ', ic[bayrak.end():]))
        otel = bayrak.group(1).replace("com.br", "br").replace("com.tr", "tr")
        sonuc[slug] = {"slug": slug, "ad": once[-1] if once else slug, "otel": otel,
                       "sayi": int(sayi.group()) if sayi else 0,
                       "figur": figur.group(1) if figur else "", "rozetler": kodlar(ic)}
    return sonuc

def kodlar(s):
    return list(dict.fromkeys(re.findall(r'album1584/([\w\-]+)\.(?:png|gif)', s)))

def tum_liste():
    hepsi = liste(al(KOK))  # liste sayfası tüm sanatçıları tek seferde veriyor
    print("Sanatçı: %d bulundu" % len(hepsi))
    return list(hepsi.values())

def main():
    deneme = "deneme" in sys.argv
    sanatcilar = tum_liste()
    if not sanatcilar:
        sys.exit("Hiç sanatçı okunamadı. Dosya değiştirilmedi.")
    if not deneme and len(sanatcilar) < 400:
        sys.exit("Liste eksik geldi. Dosya değiştirilmedi.")
    secilen = sanatcilar[:3] if deneme else sanatcilar
    for i, a in enumerate(secilen, 1):
        try:
            a["rozetler"] = kodlar(al(KOK + a["slug"] + "/")) or a["rozetler"]
        except Exception as e:
            print("  Alınamadı:", a["ad"], e)
        print("%d/%d %s: %d / %d rozet" % (i, len(secilen), a["ad"], len(a["rozetler"]), a["sayi"]))
    if deneme:
        print("Deneme bitti, dosya değiştirilmedi.")
        return
    with open("sanatci_veri.js", "w", encoding="utf-8") as f:
        f.write("var SANATCILAR = " + json.dumps(secilen, ensure_ascii=False) + ";\n")
    print("sanatci_veri.js yazıldı.")

main()
