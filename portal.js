(function(){
  var $=function(id){return document.getElementById(id)};
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function gun(t){return t?new Date(t).toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"}):"–"}
  function resim(yollar){var i=new Image(),n=0;i.loading="lazy";i.alt="";i.onerror=function(){if(++n<yollar.length)i.src=yollar[n]};i.src=yollar[0];return i}
  function ac(ad,alt,yollar,link){
    $("pmg").replaceChildren(resim(yollar));$("pmad").textContent=ad;$("pmalt").textContent=alt;$("pmlink").href=link;$("pm").showModal();
  }
  function karo(ad,alt,yollar,link){
    var b=el("button","karo");b.type="button";b.title=ad+" ("+alt+")";b.setAttribute("aria-label",b.title);
    b.appendChild(resim(yollar));b.onclick=function(){ac(ad,alt,yollar,link)};return b;
  }
  function yukle(src,sonra){var s=el("script");s.src=src;s.onload=sonra;document.body.appendChild(s)}

  $("baslik").textContent=PORTAL.baslik;$("aciklama").textContent=PORTAL.aciklama;
  PORTAL.duyurular.forEach(function(d){$("duyuru").appendChild(el("li","",d))});
  PORTAL.etiketler.forEach(function(x){var a=el("a","",x[0]);a.href=x[1];$("etiket").appendChild(a)});
  $("tema").onclick=function(){
    var h=document.documentElement,t=h.dataset.tema==="dark"?"light":"dark";h.dataset.tema=t;
    try{localStorage.setItem("tema2",t)}catch(e){}
  };
  $("pmkapat").onclick=function(){$("pm").close()};

  yukle("rozetler.js",function(){
    $("srozet").textContent=BADGES.length.toLocaleString("tr-TR");$("starih").textContent=gun(BUILD.tarih);
    BADGES.filter(function(b){return b.hotels.length}).slice(0,24).forEach(function(b){
      var y="https://images.habbo.com/c_images/album1584/"+encodeURIComponent(b.code);
      $("rozetler").appendChild(karo(b.name,b.code,[y+".png",y+".gif"],"rozetler.html?q="+encodeURIComponent(b.code)));
    });
  });
  yukle("mobiler.js",function(){
    $("smobi").textContent=MOBILER.length.toLocaleString("tr-TR");
    MOBILER.slice(0,16).forEach(function(m){
      var p=m.c.split("*"),k="https://images.habbo.com/dcr/hof_furni/"+m.r+"/"+p[0]+"_icon";
      var y=(p[1]?[k+"_"+p[1]+".png"]:[]).concat(k+".png",k+".gif");
      $("mobiler").appendChild(karo(m.n,m.c,y,"rozetler.html#mobiler"));
    });
  });
  yukle("promolar.js",function(){
    $("spromo").textContent=PROMOS.length.toLocaleString("tr-TR");
    PROMOS.filter(function(p){return p.k==="web"}).slice(0,6).forEach(function(p){
      var b=el("button","promo");b.type="button";b.title=p.n;b.setAttribute("aria-label",p.n);
      var y=[p.u,p.f||p.u];b.appendChild(resim(y));b.onclick=function(){ac(p.n,gun(p.t),y,"rozetler.html#promolar")};$("promolar").appendChild(b);
    });
  });

  function bosHaber(m){$("haberler").replaceChildren(el("p","",m))}
  HESAP.rest("haberler?select=id,baslik,ozet,kapak,etiketler,yayin_tarihi,profiller(habbo_ad)&durum=eq.yayinda&order=yayin_tarihi.desc&limit=3").then(function(r){
    if(!r.ok)throw 0;
    if(!r.v.length)return bosHaber("Henüz yayınlanmış haber yok.");
    $("haberler").replaceChildren();
    r.v.forEach(function(n){
      var a=el("a","haber");a.href="haber.html?id="+n.id;
      var k=el("div","kap");if(n.kapak&&n.kapak.indexOf("https://res.cloudinary.com/")===0)k.appendChild(resim([n.kapak.replace("/upload/","/upload/w_560/")]));
      var g=el("div");
      g.append(el("span","",(n.etiketler||[])[0]||"Haber"),el("h3","",n.baslik),el("p","",n.ozet||""),el("small","",((n.profiller||{}).habbo_ad||"Habbo Arşiv")+", "+gun(n.yayin_tarihi)));
      a.append(k,g);$("haberler").appendChild(a);
    });
  }).catch(function(){bosHaber("Haberler şu an yüklenemedi.")});
})();
