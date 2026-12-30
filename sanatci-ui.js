/* Sanatçılar sekmesi. Veri: sanatci_veri.js (HabboTravel izniyle) */
(function(){
  var kuruldu=false,sinir=60,adlar={},kok,liste,ara,otel,sira,daha,pencere;
  var OTEL={tr:"habbo.com.tr",com:"habbo.com",br:"habbo.com.br",de:"habbo.de",es:"habbo.es",fr:"habbo.fr",it:"habbo.it",nl:"habbo.nl",fi:"habbo.fi"};
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function rozet(k){
    var i=new Image(),y="https://images.habbo.com/c_images/album1584/"+k;
    i.loading="lazy";i.alt=k;i.title=(adlar[k]||k)+" ("+k+")";i.src=y+".png";
    i.onerror=function(){i.onerror=null;i.src=y+".gif"};return i;
  }
  function ac(a){
    var r=el("div","sn-roz"),kapat=el("button","sn-dugme","Kapat");
    a.rozetler.forEach(function(k){r.appendChild(rozet(k))});
    kapat.type="button";kapat.onclick=function(){pencere.close()};
    pencere.replaceChildren(el("h2","",a.ad),el("p","sn-not",(OTEL[a.otel]||a.otel)+", "+a.sayi+" rozet"),r,kapat);
    pencere.showModal();
  }
  function ciz(){
    var q=ara.value.toLocaleLowerCase("tr"),o=otel.value;
    var l=SANATCILAR.filter(function(a){return (!o||a.otel===o)&&a.ad.toLocaleLowerCase("tr").indexOf(q)>=0});
    l.sort(sira.value==="ad"?function(a,b){return a.ad.localeCompare(b.ad,"tr")}:function(a,b){return b.sayi-a.sayi});
    liste.replaceChildren();
    l.slice(0,sinir).forEach(function(a){
      var k=el("button","sn-kart"),av=el("img","sn-avatar"),r=el("span","sn-roz");k.type="button";
      av.alt="";av.loading="lazy";av.src="https://www.habbo.com/habbo-imaging/avatarimage?figure="+encodeURIComponent(a.figur)+"&direction=2&head_direction=3&gesture=sml&size=m";
      a.rozetler.slice(0,3).forEach(function(x){r.appendChild(rozet(x))});
      k.append(av,el("b","",a.ad),el("small","",OTEL[a.otel]||a.otel),el("small","",a.sayi+" rozet"),r);
      k.onclick=function(){ac(a)};liste.appendChild(k);
    });
    if(!l.length)liste.textContent="Sanatçı bulunamadı.";
    daha.hidden=l.length<=sinir;
  }
  function kur(){
    (window.BADGES||(typeof BADGES!=="undefined"?BADGES:[])).forEach(function(b){adlar[b.code]=b.name});
    var arac=el("div","sn-arac"),not=el("p","sn-not","Sanatçı verileri izinle alınmıştır: "),a=el("a","","HabboTravel");
    a.href="https://www.habbotravel.com/artists/";a.target="_blank";a.rel="noopener";not.appendChild(a);
    ara=el("input");ara.type="search";ara.placeholder="Sanatçı ara";ara.setAttribute("aria-label","Sanatçı ara");
    otel=el("select");otel.setAttribute("aria-label","Otel");otel.add(new Option("Tüm oteller",""));
    Object.keys(OTEL).forEach(function(k){otel.add(new Option(OTEL[k],k))});
    sira=el("select");sira.setAttribute("aria-label","Sıralama");sira.add(new Option("En çok rozet","sayi"));sira.add(new Option("Ada göre","ad"));
    liste=el("div","sn-liste");daha=el("button","sn-dugme","Daha fazla göster");daha.type="button";
    pencere=el("dialog","sn-pencere");
    [ara,otel,sira].forEach(function(x){x.oninput=function(){sinir=60;ciz()}});
    daha.onclick=function(){sinir+=60;ciz()};
    arac.append(ara,otel,sira);kok.replaceChildren(arac,not,liste,daha,pencere);ciz();
  }
  window.SANATCI_UI={ac:function(){
    if(kuruldu)return;kuruldu=true;kok=document.getElementById("sns");kok.textContent="Yükleniyor…";
    var s=document.createElement("script");s.src="sanatci_veri.js";s.onload=kur;
    s.onerror=function(){kuruldu=false;kok.textContent="Sanatçılar yüklenemedi, sekmeye tekrar tıkla."};
    document.body.appendChild(s);
  }};
})();
