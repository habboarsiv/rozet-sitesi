/* Sanatçılar sekmesi. Veri: sanatci_veri.js (HabboTravel izniyle) */
(function(){
  var kuruldu=false,sinir=48,adlar={},kodlar={},kok,liste,ara,otel,sira,daha,pencere;
  var OTEL={tr:"habbo.com.tr",com:"habbo.com",br:"habbo.com.br",de:"habbo.de",es:"habbo.es",fr:"habbo.fr",it:"habbo.it",nl:"habbo.nl",fi:"habbo.fi"};
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function rozet(k){
    var i=new Image(),y="https://images.habbo.com/c_images/album1584/"+k;
    i.loading="lazy";i.alt=k;i.title=(adlar[k]||k)+" ("+k+")";i.src=y+".png";
    i.onerror=function(){i.onerror=null;i.src=y+".gif"};return i;
  }
  function sahne(a){
    var s=el("span","sn-sahne"),f=el("img","sn-fircasi"),av=el("img","sn-avatar");
    f.src="salincak.png";f.alt="";f.loading="lazy";av.alt="";av.loading="lazy";
    av.src=(a.figur?"https://www.habbo.com/habbo-imaging/avatarimage?figure="+encodeURIComponent(a.figur):"https://www.habbo.com.tr/habbo-imaging/avatarimage?user="+encodeURIComponent(a.ad))+"&direction=2&head_direction=3&action=sit&gesture=sml&size=l";
    s.append(f,av);return s;
  }
  function veri(k){return kodlar[k]||{code:k,name:k,desc:"",hotels:[],t:""}}
  function enYeni(a){return a.rozetler.reduce(function(m,k){var t=veri(k).t||"";return t>m?t:m},"")}
  function rozetKarti(b){
    var k=el("button","sn-rk"),g=el("i");k.type="button";g.appendChild(rozet(b.code));
    k.append(g,el("b","",b.name),el("small","",b.code));
    k.onclick=function(){item(b).click()}; // sitenin kendi rozet bilgi penceresi (açıklama, tarih, oteller, sahipler)
    return k;
  }
  function ac(a){
    var bas=el("div","sn-bas"),yazi=el("div"),bul=el("input"),izgara=el("div","sn-roz"),daha=el("button","sn-dugme","Daha fazla rozet"),kapat=el("button","sn-dugme","Kapat"),n=60;
    var tum=a.rozetler.map(veri).sort(function(x,y){return (y.t||"").localeCompare(x.t||"")});
    yazi.append(el("h2","",a.ad),el("p","sn-alt",(OTEL[a.otel]||a.otel)+" · "+a.sayi+" rozet"));
    if(enYeni(a))yazi.appendChild(el("span","sn-etiket","En yeni rozeti: "+tarih(enYeni(a))));
    bas.append(sahne(a),yazi);
    bul.type="search";bul.placeholder="Bu sanatçının rozetlerinde ara";bul.setAttribute("aria-label",bul.placeholder);
    daha.type=kapat.type="button";
    function diz(){
      var q=bul.value.toLocaleLowerCase("tr"),l=tum.filter(function(b){return (b.name+" "+b.code).toLocaleLowerCase("tr").indexOf(q)>=0});
      izgara.replaceChildren.apply(izgara,l.slice(0,n).map(rozetKarti));
      if(!l.length)izgara.textContent="Rozet bulunamadı.";
      daha.hidden=l.length<=n;
    }
    bul.oninput=function(){n=60;diz()};daha.onclick=function(){n+=60;diz()};kapat.onclick=function(){pencere.close()};
    var sag=el("div","sn-sag"),kayan=el("div","sn-kayan");
    kayan.append(izgara,daha);sag.append(bul,kayan);
    kapat.className="sn-kapat";kapat.textContent="✕";kapat.setAttribute("aria-label","Kapat");
    pencere.replaceChildren(bas,sag,kapat);diz();pencere.showModal();kayan.scrollTop=0;pencere.scrollTop=0;
  }
  function ciz(){
    var q=ara.value.toLocaleLowerCase("tr"),o=otel.value;
    var l=SANATCILAR.filter(function(a){return (!o||a.otel===o)&&a.ad.toLocaleLowerCase("tr").indexOf(q)>=0});
    l.sort(sira.value==="yeni"?function(a,b){return enYeni(b).localeCompare(enYeni(a))}:sira.value==="ad"?function(a,b){return a.ad.localeCompare(b.ad,"tr")}:function(a,b){return b.sayi-a.sayi});
    liste.replaceChildren();
    l.slice(0,sinir).forEach(function(a){
      var k=el("button","sn-kart"),uc=el("span","sn-uc"),t=enYeni(a);k.type="button";
      a.rozetler.slice(0,3).forEach(function(x){var g=el("span");g.appendChild(rozet(x));uc.appendChild(g)});
      k.append(sahne(a),el("b","",a.ad),el("small","",(OTEL[a.otel]||a.otel)+" · "+a.sayi+" rozet"));
      if(t)k.appendChild(el("span","sn-etiket","En yeni: "+tarih(t)));
      k.appendChild(uc);
      k.onclick=function(){ac(a)};liste.appendChild(k);
    });
    if(!l.length)liste.textContent="Sanatçı bulunamadı.";
    daha.hidden=l.length<=sinir;
  }
  function ekle(){
    (window.SANATCI_EK||[]).forEach(function(e){
      var v=SANATCILAR.find(function(a){return a.otel===e.otel&&a.ad.toLowerCase()===e.ad.toLowerCase()});
      if(!v){v={ad:e.ad,otel:e.otel,figur:"",sayi:0,rozetler:[]};SANATCILAR.push(v)}
      e.rozetler.forEach(function(k){if(v.rozetler.indexOf(k)<0){v.rozetler.push(k);v.sayi++}});
    });
  }
  function kur(){
    (window.BADGES||(typeof BADGES!=="undefined"?BADGES:[])).forEach(function(b){adlar[b.code]=b.name;kodlar[b.code]=b});
    var arac=el("div","sn-arac");
    ara=el("input");ara.type="search";ara.placeholder="Sanatçı ara";ara.setAttribute("aria-label","Sanatçı ara");
    otel=el("select");otel.setAttribute("aria-label","Otel");otel.add(new Option("Tüm oteller",""));
    Object.keys(OTEL).forEach(function(k){otel.add(new Option(OTEL[k],k))});
    sira=el("select");sira.setAttribute("aria-label","Sıralama");sira.add(new Option("En çok rozet","sayi"));sira.add(new Option("Ada göre","ad"));sira.add(new Option("En yeni rozet","yeni"));
    liste=el("div","sn-liste");daha=el("button","sn-dugme","Daha fazla göster");daha.type="button";
    pencere=el("dialog","sn-pencere");
    [ara,otel,sira].forEach(function(x){x.oninput=function(){sinir=48;ciz()}});
    daha.onclick=function(){sinir+=48;ciz()};
    arac.append(ara,otel,sira);kok.replaceChildren(arac,liste,daha,pencere);ciz();
  }
  window.SANATCI_UI={ac:function(){
    if(kuruldu)return;kuruldu=true;kok=document.getElementById("sns");kok.textContent="Yükleniyor…";
    var s=document.createElement("script");s.src="sanatci_veri.js";s.onload=function(){
      var e=document.createElement("script");e.src="sanatci_ek.js";
      e.onload=function(){ekle();kur()};e.onerror=kur;document.body.appendChild(e);
    };
    s.onerror=function(){kuruldu=false;kok.textContent="Sanatçılar yüklenemedi, sekmeye tekrar tıkla."};
    document.body.appendChild(s);
  }};
})();
