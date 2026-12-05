# Habbo Arşiv - avatar verisi: Habbo'nun figuredata (+figuremap) dosyasını sade bir JS dosyasına çevirir.
# Çıktı: avatar_veri.js  ->  var AVATAR_DATA = {...}
import json, sys, datetime, urllib.request
import xml.etree.ElementTree as ET

KOKLER = ["https://www.habbo.com", "https://www.habbo.com.tr"]

def al(ad):
    for k in KOKLER:
        for yol in (f"/gamedata/{ad}/1", f"/gamedata/{ad}/0", f"/gamedata/{ad}"):
            u = k + yol
            try:
                r = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 HabboArsiv"}), timeout=90)
                d = r.read()
                if d.lstrip()[:1] == b"<":
                    print("tamam:", u); return ET.fromstring(d)
            except Exception as e:
                print("olmadı:", u, e)
    return None

fd = al("figuredata")
if fd is None:
    sys.exit("figuredata alınamadı")

# NFT parçaları: figuremap'te kütüphane adında "nft" geçenler
nft = set()
fm = al("figuremap")
if fm is not None:
    for lib in fm.iter("lib"):
        if "nft" in (lib.get("id") or "").lower():
            for p in lib.iter("part"):
                nft.add((p.get("type"), p.get("id")))

# NFT giysileri: Habbo bunları figuremap'te değil, furnidata'da "furniline" alanında "nft" geçen
# kıyafet eşyaları olarak işaretler. Eşyanın customparams alanında giysinin parça numarası yazar.
nft_set = set()
fu = al("furnidata_xml")
if fu is not None:
    for ft in fu.iter("furnitype"):
        hat = (ft.findtext("furniline") or "").lower()
        ad = (ft.get("classname") or "").lower()
        if "nft" in hat and "clothing" in ad:
            for x in (ft.findtext("customparams") or "").replace(";", ",").split(","):
                if x.strip().isdigit():
                    nft_set.add(int(x.strip()))
    print("furnidata'dan bulunan NFT giysi numarası:", len(nft_set))
else:
    print("furnidata alınamadı, NFT tespiti yalnızca figuremap'e dayanıyor")

paletler = {}
for pal in fd.iter("palette"):
    paletler[pal.get("id")] = [[int(c.get("id")), (c.text or "").strip(), int(c.get("club", "0")), int(c.get("selectable", "1"))] for c in pal.iter("color")]

def katman(s):
    """Parçanın kaç renk katmanı var (0 = renklenmez, 1 = tek renk, 2 = iki renk...)."""
    if int(s.get("colorable", "1")) == 0:
        return 0
    m = 0
    for pr in s.iter("part"):
        if pr.get("colorable", "1") == "1":
            try:
                m = max(m, int(pr.get("colorindex", "0")))
            except ValueError:
                pass
    return m if m else 1

setler = {}
for st in fd.iter("settype"):
    tip = st.get("type"); liste = []
    for s in st.iter("set"):
        n = 1 if (int(s.get("id")) in nft_set or any((p.get("type"), p.get("id")) in nft for p in s.iter("part"))) else 0
        liste.append([int(s.get("id")), s.get("gender", "U"), int(s.get("club", "0")), int(s.get("colorable", "1")), int(s.get("selectable", "1")), n, katman(s)])
    setler[tip] = {"pal": st.get("paletteid"), "i": liste}

veri = {"t": datetime.date.today().isoformat(), "p": paletler, "s": setler}
with open("avatar_veri.js", "w", encoding="utf-8") as f:
    f.write("var AVATAR_DATA=" + json.dumps(veri, separators=(",", ":"), ensure_ascii=False) + ";")
print("parça türü:", len(setler), "| toplam parça:", sum(len(v["i"]) for v in setler.values()), "| iki+ renkli parça:", sum(1 for v in setler.values() for i in v["i"] if i[6] > 1))
