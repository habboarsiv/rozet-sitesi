/* Rozet Çiz sekmesi: 40x40 piksel editörü */
(function(){
  var N=40,px=new Array(N*N).fill(""),geri=[],ileri=[],arac="kalem",boy=1,ayna=false,dolu=false,renk="#000000";
  var kuruldu=false,basla=null,taban=null,tuval,g,kucuk,buyuk,sec,son;
  var PALET="#000000 #ffffff #7f8c8d #c0c8cc #5a3418 #a0642c #f2c28d #ffe0bd #c0261c #ff4d3d #ff8a1f #ffd21f #fff07a #2e7d32 #6fcf3a #b6f27a #0f6e7c #2fc7d6 #1b4fb0 #4aa3ff #5b2a86 #a259d9 #e0479e #ff9fcf #3b3f4a".split(" ");
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function dugme(ad,is){var b=el("button","",ad);b.type="button";b.onclick=is;return b}
  function ciz(){
    [[g,1],[kucuk,1],[buyuk,1]].forEach(function(c){
      c[0].clearRect(0,0,N,N);
      px.forEach(function(r,i){if(r){c[0].fillStyle=r;c[0].fillRect(i%N,i/N|0,1,1)}});
    });
  }
  function kaydet(){try{localStorage.setItem("piksel40",JSON.stringify(px))}catch(e){}}
  function ani(){geri.push(px.slice());if(geri.length>100)geri.shift();ileri=[]}
  function don(a,b){if(!a.length)return;b.push(px.slice());px=a.pop();ciz();kaydet()}
  function nokta(x,y,r){
    for(var dy=0;dy<boy;dy++)for(var dx=0;dx<boy;dx++){
      var X=x+dx,Y=y+dy;if(X<0||Y<0||X>=N||Y>=N)continue;
      px[Y*N+X]=r;if(ayna)px[Y*N+N-1-X]=r;
    }
  }
  function cizgi(a,b,r){
    var x=a[0],y=a[1],dx=Math.abs(b[0]-x),dy=-Math.abs(b[1]-y),sx=x<b[0]?1:-1,sy=y<b[1]?1:-1,h=dx+dy,e;
    for(;;){nokta(x,y,r);if(x===b[0]&&y===b[1])break;e=2*h;if(e>=dy){h+=dy;x+=sx}if(e<=dx){h+=dx;y+=sy}}
  }
  function sekil(a,b){
    var x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]);
    var cx=(x0+x1)/2,cy=(y0+y1)/2,rx=(x1-x0)/2+.5,ry=(y1-y0)/2+.5;
    function ic(x,y){
      if(x<x0||x>x1||y<y0||y>y1)return false;
      return arac!=="daire"||Math.pow((x-cx)/rx,2)+Math.pow((y-cy)/ry,2)<=1;
    }
    for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++)
      if(ic(x,y)&&(dolu||!ic(x-1,y)||!ic(x+1,y)||!ic(x,y-1)||!ic(x,y+1)))nokta(x,y,renk);
  }
  function doldur(x,y){
    var eski=px[y*N+x];if(eski===renk)return;
    var y1=[[x,y]];
    while(y1.length){
      var p=y1.pop(),X=p[0],Y=p[1];
      if(X<0||Y<0||X>=N||Y>=N||px[Y*N+X]!==eski)continue;
      px[Y*N+X]=renk;y1.push([X+1,Y],[X-1,Y],[X,Y+1],[X,Y-1]);
    }
  }
  function kaydir(dx,dy){
    var k=px.slice();
    for(var i=0;i<N*N;i++){var x=(i%N-dx+N*2)%N,y=((i/N|0)-dy+N*2)%N;px[i]=k[y*N+x]}
  }
  function renkSec(r){renk=r;sec.value=r}
  function yer(e){var k=tuval.getBoundingClientRect();return [Math.max(0,Math.min(N-1,Math.floor((e.clientX-k.left)/k.width*N))),Math.max(0,Math.min(N-1,Math.floor((e.clientY-k.top)/k.height*N)))]}
  function hareket(e){
    var p=yer(e);
    if(arac==="kalem"||arac==="silgi")cizgi(son,p,arac==="silgi"?"":renk);
    else{px=taban.slice();
      if(arac==="cizgi")cizgi(basla,p,renk);
      else if(arac==="tasi")kaydir(p[0]-basla[0],p[1]-basla[1]);
      else sekil(basla,p);}
    son=p;ciz();
  }
  function indir(kat){
    var c=el("canvas");c.width=c.height=N*kat;var x=c.getContext("2d");x.imageSmoothingEnabled=false;x.drawImage(tuval,0,0,N*kat,N*kat);
    var a=el("a");a.href=c.toDataURL("image/png");a.download="rozet_"+N*kat+".png";a.click();
  }
  function yukle(dosya){
    if(!dosya)return;var i=new Image(),u=URL.createObjectURL(dosya);
    i.onload=function(){
      var c=el("canvas");c.width=c.height=N;var x=c.getContext("2d"),k=Math.min(1,N/i.width,N/i.height),w=Math.round(i.width*k),h=Math.round(i.height*k);
      x.imageSmoothingEnabled=false;x.drawImage(i,(N-w)>>1,(N-h)>>1,w,h);
      var d=x.getImageData(0,0,N,N).data;ani();
      px=px.map(function(_,n){var o=n*4;return d[o+3]<128?"":"#"+[d[o],d[o+1],d[o+2]].map(function(v){return v.toString(16).padStart(2,"0")}).join("")});
      URL.revokeObjectURL(u);ciz();kaydet();
    };i.src=u;
  }
  function kur(kok){
    var sol=el("div","pk-panel"),sag=el("div","pk-panel"),sahne=el("div","pk-sahne"),izgara=el("div","pk-izgara"),ana=el("div","pk");
    tuval=el("canvas");tuval.width=tuval.height=N;g=tuval.getContext("2d");sahne.append(tuval,izgara);
    var araclar=el("div","pk-grup"),secimler={};
    [["kalem","Kalem (B)","b"],["silgi","Silgi (E)","e"],["dolgu","Dolgu (G)","g"],["damla","Damlalık (I)","i"],["cizgi","Çizgi (L)","l"],["kare","Kare (R)","r"],["daire","Daire (O)","o"],["tasi","Taşı (M)","m"]].forEach(function(a){
      var b=dugme(a[1],function(){arac=a[0];Object.keys(secimler).forEach(function(k){secimler[k].b.setAttribute("aria-pressed",secimler[k].ad===arac)})});
      b.setAttribute("aria-pressed",a[0]===arac);secimler[a[2]]={b:b,ad:a[0]};araclar.appendChild(b);
    });
    var boylar=el("div","pk-grup");
    [1,2,3,4].forEach(function(n){var b=dugme(n+" px",function(){boy=n;Array.from(boylar.children).forEach(function(c){c.setAttribute("aria-pressed",c===b)})});b.setAttribute("aria-pressed",n===1);boylar.appendChild(b)});
    function anahtar(ad,ilk,is){var b=dugme(ad,function(){var v=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",v);is(v)});b.setAttribute("aria-pressed",ilk);return b}
    var ayarlar=el("div","pk-grup");
    ayarlar.append(anahtar("Ayna",false,function(v){ayna=v}),anahtar("Dolu şekil",false,function(v){dolu=v}),anahtar("Izgara",true,function(v){izgara.hidden=!v}),
      dugme("Temizle",function(){ani();px.fill("");ciz();kaydet()}),
      dugme("↶ Geri",function(){don(geri,ileri)}),dugme("↷ İleri",function(){don(ileri,geri)}),
      dugme("⇋ Çevir",function(){ani();var k=px.slice();px=px.map(function(_,i){return k[(i/N|0)*N+N-1-i%N]});ciz();kaydet()}),
      dugme("⟳ Döndür",function(){ani();var k=px.slice();px=px.map(function(_,i){return k[(N-1-i%N)*N+(i/N|0)]});ciz();kaydet()}));
    sol.append(araclar,el("label","","Fırça boyu"),boylar,ayarlar);
    sec=el("input","pk-renk");sec.type="color";sec.value=renk;sec.setAttribute("aria-label","Renk seç");sec.oninput=function(){renk=sec.value};
    var palet=el("div","pk-palet");
    PALET.forEach(function(r){var b=dugme("",function(){renkSec(r)});b.style.background=r;b.title=r;b.setAttribute("aria-label",r);palet.appendChild(b)});
    var on=el("div","pk-onizleme"),c1=el("canvas"),c2=el("canvas");c1.width=c1.height=c2.width=c2.height=N;c2.style.width=c2.style.height="80px";
    kucuk=c1.getContext("2d");buyuk=c2.getContext("2d");on.append(c1,c2);
    var dosya=el("label","pk-dosya","Resim yükle"),giris=el("input");giris.type="file";giris.accept="image/*";giris.hidden=true;giris.onchange=function(){yukle(giris.files[0]);giris.value=""};dosya.appendChild(giris);
    sag.append(el("label","","Renk"),sec,palet,el("label","","Önizleme"),on,dosya,dugme("İndir (40x40)",function(){indir(1)}),dugme("İndir (büyük)",function(){indir(10)}));
    ana.append(sol,sahne,sag);kok.appendChild(ana);
    sahne.onpointerdown=function(e){
      if(e.button)return;e.preventDefault();var p=yer(e);
      if(arac==="damla"){var r=px[p[1]*N+p[0]];if(r)renkSec(r);return}
      ani();
      if(arac==="dolgu"){doldur(p[0],p[1]);ciz();kaydet();return}
      sahne.setPointerCapture(e.pointerId);basla=son=p;taban=px.slice();hareket(e);
    };
    sahne.onpointermove=function(e){if(basla)hareket(e)};
    sahne.onpointerup=sahne.onpointercancel=function(){if(basla){basla=null;kaydet()}};
    addEventListener("keydown",function(e){
      if(kok.hidden||/INPUT|TEXTAREA/.test(e.target.tagName))return;
      var t=e.key.toLowerCase();
      if(e.ctrlKey&&(t==="z"||t==="y")){e.preventDefault();t==="z"?don(geri,ileri):don(ileri,geri)}
      else if(!e.ctrlKey&&secimler[t])secimler[t].b.click();
    });
    try{var k=JSON.parse(localStorage.getItem("piksel40"));if(k&&k.length===N*N)px=k}catch(e){}
    ciz();
  }
  window.PIKSEL_UI={ac:function(){if(kuruldu)return;kuruldu=true;kur(document.getElementById("pks"))}};
})();
