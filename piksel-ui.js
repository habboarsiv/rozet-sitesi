/* Rozet Çiz: Piskel tarzı 40x40 editör (kareler, katmanlar, GIF) */
(function(){
  var N=40,T=N*N,kareler,katmanlar,f=0,l=0,geri=[],ileri=[],arac="kalem",boy=1,secim=new Set(),pano=null,bas=null,son,taban,secTaban,boya,gorulen,soluk=false,fps=8,an=0,kuruldu=false;
  var kok,tuval,g,oniz,c1,c2,seritEl,katEl,palEl,bilgi,secPal;
  var HAZIR="#000000 #ffffff #7f8c8d #c0c8cc #5a3418 #a0642c #f2c28d #ffe0bd #c0261c #ff4d3d #ff8a1f #ffd21f #fff07a #2e7d32 #6fcf3a #b6f27a #0f6e7c #2fc7d6 #1b4fb0 #4aa3ff #5b2a86 #a259d9 #e0479e #ff9fcf".split(" ");
  var ARAC=[["kalem","Kalem","p","M4 20l4-1L19 8l-3-3L5 16z"],["ayna","Ayna kalemi","v","M12 3v18M4 17l5-10M20 17l-5-10"],["dolgu","Dolgu","b","M5 11l7-7 7 7-7 7zM20 15v4"],["ayni","Aynı rengi boya","a","M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0"],["silgi","Silgi","e","M4 15l9-9 7 7-6 6H8zM9 10l7 7"],["cizgi","Çizgi","l","M5 19L19 5"],["kare","Dikdörtgen (Shift: dolu)","r","M4 6h16v12H4z"],["daire","Daire (Shift: dolu)","c","M12 12m-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0"],["tasi","Taşı","m","M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3"],["degnek","Sihirli değnek","z","M4 20L15 9M17 3v4M15 5h4"],["sec","Dikdörtgen seçim","s","M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"],["kement","Kement seçim","h","M6 17C1 11 6 4 13 5s10 8 3 11-8-1-8 2 2 3 2 3"],["isik","Aç (Shift: koyulaştır)","u","M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M12 2v3M12 19v3M2 12h3M19 12h3"],["tara","Tarama (dither)","t","M5 5h4v4H5zM13 13h4v4h-4zM13 5h4M5 15h4"],["damla","Damlalık","o","M4 20l2-5 8-8 3 3-8 8zM13 5l6 6"]];
  var dugmeler={},renk1,renk2,sira=[];
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function dg(ad,is,c){var b=el("button",c,ad);b.type="button";b.onclick=is;return b}
  function bos(){return new Array(T).fill("")}
  function katman(){return kareler[f][l]}
  function birlestir(k,c){
    c=c||el("canvas");c.width=c.height=N;var x=c.getContext("2d");x.clearRect(0,0,N,N);
    kareler[k].forEach(function(p,i){if(katmanlar[i].v)p.forEach(function(r,n){if(r){x.fillStyle=r;x.fillRect(n%N,n/N|0,1,1)}})});
    return c;
  }
  function ciz(){
    g.clearRect(0,0,N,N);
    if(soluk&&f){g.globalAlpha=.3;g.drawImage(birlestir(f-1),0,0);g.globalAlpha=1}
    g.drawImage(birlestir(f),0,0);
    g.fillStyle="rgba(70,160,255,.45)";secim.forEach(function(n){g.fillRect(n%N,n/N|0,1,1)});
  }
  function durum(){return JSON.stringify({k:kareler,l:katmanlar,f:f,a:l})}
  function yukleDurum(s){var d=JSON.parse(s);kareler=d.k;katmanlar=d.l;f=d.f;l=d.a;secim.clear()}
  function ani(){geri.push(durum());if(geri.length>60)geri.shift();ileri=[]}
  function don(a,b){if(!a.length)return;b.push(durum());yukleDurum(a.pop());yenile()}
  function yenile(){
    ciz();try{localStorage.setItem("piksel40v2",durum())}catch(e){}
    seritEl.replaceChildren();
    kareler.forEach(function(_,i){var b=dg("",function(){f=i;secim.clear();yenile()},"pk-kare");b.setAttribute("aria-pressed",i===f);b.append(birlestir(i),el("span","",i+1));seritEl.appendChild(b)});
    seritEl.append(dg("+ Yeni kare",function(){ani();kareler.splice(++f,0,katmanlar.map(bos));yenile()}),
      dg("Kopyala",function(){ani();kareler.splice(f+1,0,kareler[f].map(function(p){return p.slice()}));f++;yenile()}),
      dg("Kareyi sil",function(){if(kareler.length<2)return;ani();kareler.splice(f,1);f=Math.max(0,f-1);yenile()}));
    katEl.replaceChildren();
    for(var i=katmanlar.length-1;i>=0;i--)(function(i){
      var s=el("div","pk-sira"),ad=dg("Katman "+(i+1),function(){l=i;secim.clear();yenile()},"pk-katman"),goz=dg(katmanlar[i].v?"👁":"–",function(){katmanlar[i].v=!katmanlar[i].v;yenile()});
      ad.setAttribute("aria-pressed",i===l);goz.style.flex="0 0 34px";s.append(ad,goz);katEl.appendChild(s);
    })(i);
    palet();
  }
  function palet(){
    var r=HAZIR;
    if(secPal.value==="cizim"){var s=new Set();kareler.forEach(function(k){k.forEach(function(p){p.forEach(function(c){if(c)s.add(c)})})});r=Array.from(s)}
    palEl.replaceChildren();r.forEach(function(c){var b=dg("",function(){renk1.value=c});b.style.background=c;b.title=c;b.oncontextmenu=function(e){e.preventDefault();renk2.value=c};palEl.appendChild(b)});
  }
  function katmanIs(t){
    var n=katmanlar.length;
    if((t==="sil"||t==="birlestir")&&n<2)return;if(t==="birlestir"&&!l)return;if(t==="yukari"&&l===n-1)return;if(t==="asagi"&&!l)return;
    ani();
    if(t==="yeni"){katmanlar.splice(l+1,0,{v:true});kareler.forEach(function(k){k.splice(l+1,0,bos())});l++}
    else if(t==="sil"){katmanlar.splice(l,1);kareler.forEach(function(k){k.splice(l,1)});l=Math.max(0,l-1)}
    else if(t==="birlestir"){kareler.forEach(function(k){k[l].forEach(function(c,i){if(c)k[l-1][i]=c});k.splice(l,1)});katmanlar.splice(l,1);l--}
    else{var m=t==="yukari"?l+1:l-1;[katmanlar].concat(kareler).forEach(function(k){var x=k[l];k[l]=k[m];k[m]=x});l=m}
    yenile();
  }
  function ton(c,d){return "#"+[1,3,5].map(function(i){return Math.max(0,Math.min(255,parseInt(c.substr(i,2),16)+d)).toString(16).padStart(2,"0")}).join("")}
  function nokta(x,y,r){
    for(var dy=0;dy<boy;dy++)for(var dx=0;dx<boy;dx++){
      var X=x+dx,Y=y+dy;if(X<0||Y<0||X>=N||Y>=N)continue;var n=Y*N+X,p=katman();
      if(arac==="isik"){if(p[n]&&!gorulen.has(n)){p[n]=ton(p[n],bas.shift?-28:28);gorulen.add(n)}continue}
      if(arac==="tara"&&(X+Y)%2)continue;
      p[n]=r;if(arac==="ayna")p[Y*N+N-1-X]=r;
    }
  }
  function cizgi(a,b,fn){
    var x=a[0],y=a[1],dx=Math.abs(b[0]-x),dy=-Math.abs(b[1]-y),sx=x<b[0]?1:-1,sy=y<b[1]?1:-1,h=dx+dy,e;
    for(;;){fn(x,y);if(x===b[0]&&y===b[1])break;e=2*h;if(e>=dy){h+=dy;x+=sx}if(e<=dx){h+=dx;y+=sy}}
  }
  function sekil(a,b,dolu,fn){
    var x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]);
    function ic(x,y){return x>=x0&&x<=x1&&y>=y0&&y<=y1&&(arac!=="daire"||Math.pow((x-(x0+x1)/2)/((x1-x0)/2+.5),2)+Math.pow((y-(y0+y1)/2)/((y1-y0)/2+.5),2)<=1)}
    for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++)if(ic(x,y)&&(dolu||!ic(x-1,y)||!ic(x+1,y)||!ic(x,y-1)||!ic(x,y+1)))fn(x,y);
  }
  function bolge(x,y){
    var p=katman(),eski=p[y*N+x],s=new Set(),y1=[[x,y]];
    while(y1.length){var q=y1.pop(),X=q[0],Y=q[1],n=Y*N+X;if(X<0||Y<0||X>=N||Y>=N||s.has(n)||p[n]!==eski)continue;s.add(n);y1.push([X+1,Y],[X-1,Y],[X,Y+1],[X,Y-1])}
    return s;
  }
  function icinde(x,y,yol){
    var s=false;for(var i=0,j=yol.length-1;i<yol.length;j=i++){var a=yol[i],b=yol[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])s=!s}return s;
  }
  function tasi(dx,dy){
    var p=taban.slice(),src=secTaban.size?Array.from(secTaban):taban.map(function(_,i){return i}),yeni=new Set();
    src.forEach(function(n){p[n]=""});
    src.forEach(function(n){var X=n%N+dx,Y=(n/N|0)+dy;if(X<0||Y<0||X>=N||Y>=N)return;var m=Y*N+X;if(taban[n])p[m]=taban[n];yeni.add(m)});
    kareler[f][l]=p;if(secTaban.size)secim=yeni;
  }
  function yer(e){var k=tuval.getBoundingClientRect();return [Math.max(0,Math.min(N-1,Math.floor((e.clientX-k.left)/k.width*N))),Math.max(0,Math.min(N-1,Math.floor((e.clientY-k.top)/k.height*N)))]}
  function hareket(e){
    var q=yer(e),a=bas.p,koy=function(x,y){nokta(x,y,boya)};
    if(["kalem","ayna","silgi","isik","tara"].indexOf(arac)>=0)cizgi(son,q,koy);
    else if(arac==="sec"){secim.clear();sekil(a,q,true,function(x,y){secim.add(y*N+x)})}
    else if(arac==="kement"){bas.yol.push(q);secim.clear();for(var n=0;n<T;n++)if(icinde(n%N+.01,(n/N|0)+.01,bas.yol))secim.add(n)}
    else{kareler[f][l]=taban.slice();
      if(arac==="tasi")tasi(q[0]-a[0],q[1]-a[1]);else if(arac==="cizgi")cizgi(a,q,koy);else sekil(a,q,e.shiftKey,koy)}
    son=q;bilgi.textContent="["+N+"x"+N+"]  "+q[0]+" , "+q[1];ciz();
  }
  function bastir(e){
    e.preventDefault();var q=yer(e),n=q[1]*N+q[0];
    boya=arac==="silgi"?"":(e.button===2?renk2:renk1).value;
    if(arac==="damla"){var c=birlestir(f).getContext("2d").getImageData(q[0],q[1],1,1).data;if(c[3])(e.button===2?renk2:renk1).value="#"+[c[0],c[1],c[2]].map(function(v){return v.toString(16).padStart(2,"0")}).join("");return}
    if(arac==="degnek"){secim=bolge(q[0],q[1]);ciz();return}
    if(arac!=="sec"&&arac!=="kement")ani();
    if(arac==="dolgu"){bolge(q[0],q[1]).forEach(function(m){katman()[m]=boya});yenile();return}
    if(arac==="ayni"){var eski=katman()[n];kareler[f][l]=katman().map(function(c){return c===eski?boya:c});yenile();return}
    tuval.setPointerCapture(e.pointerId);bas={p:q,yol:[q],shift:e.shiftKey};son=q;taban=katman().slice();secTaban=new Set(secim);gorulen=new Set();hareket(e);
  }
  function donustur(fn){ani();var p=katman().slice();kareler[f][l]=p.map(function(_,i){var x=i%N,y=i/N|0,s=fn(x,y);return s[0]>=0&&s[0]<N&&s[1]>=0&&s[1]<N?p[s[1]*N+s[0]]:""});secim.clear();yenile()}
  function ortala(){
    var x=[],y=[];katman().forEach(function(c,i){if(c){x.push(i%N);y.push(i/N|0)}});if(!x.length)return;
    var dx=Math.floor((N-Math.min.apply(0,x)-Math.max.apply(0,x))/2),dy=Math.floor((N-Math.min.apply(0,y)-Math.max.apply(0,y))/2);
    donustur(function(a,b){return [a-dx,b-dy]});
  }
  function indirUrl(u,ad){var a=el("a");a.href=u;a.download=ad;a.click()}
  function png(kat,serit){
    var n=serit?kareler.length:1,c=el("canvas");c.width=N*kat*n;c.height=N*kat;var x=c.getContext("2d");x.imageSmoothingEnabled=false;
    for(var i=0;i<n;i++)x.drawImage(birlestir(serit?i:f),i*N*kat,0,N*kat,N*kat);
    indirUrl(c.toDataURL("image/png"),serit?"rozet_kareler.png":"rozet.png");
  }
  function gif(){
    var renkler=[[0,0,0]],harita={},veri=kareler.map(function(_,k){
      var d=birlestir(k).getContext("2d").getImageData(0,0,N,N).data,p=[];
      for(var i=0;i<T;i++){var o=i*4;if(d[o+3]<128){p.push(0);continue}var a=d[o]+","+d[o+1]+","+d[o+2];
        if(!(a in harita)){if(renkler.length<256){harita[a]=renkler.length;renkler.push([d[o],d[o+1],d[o+2]])}else harita[a]=1}p.push(harita[a])}
      return p;
    });
    var b=[71,73,70,56,57,97,N,0,N,0,247,0,0];
    for(var i=0;i<256;i++)b.push.apply(b,renkler[i]||[0,0,0]);
    b.push(33,255,11);"NETSCAPE2.0".split("").forEach(function(c){b.push(c.charCodeAt(0))});b.push(3,1,0,0,0);
    veri.forEach(function(p){
      var gec=Math.round(100/fps);b.push(33,249,4,9,gec&255,gec>>8,0,0,44,0,0,0,0,N,0,N,0,0,8);
      var bit=0,say=0,cikis=[];
      function yaz(k){bit|=k<<say;say+=9;while(say>=8){cikis.push(bit&255);bit>>=8;say-=8}}
      p.forEach(function(v,i){if(i%250===0)yaz(256);yaz(v)});yaz(257);if(say)cikis.push(bit&255);
      for(var j=0;j<cikis.length;j+=255){var d=cikis.slice(j,j+255);b.push(d.length);b.push.apply(b,d)}b.push(0);
    });
    b.push(59);indirUrl(URL.createObjectURL(new Blob([new Uint8Array(b)],{type:"image/gif"})),"rozet.gif");
  }
  function ac(d){
    if(!d)return;
    if(/\.(json|piskel40)$/i.test(d.name)){d.text().then(function(s){var o=JSON.parse(s);if(!o.k||o.k[0][0].length!==T)return;ani();yukleDurum(s);yenile()});return}
    var i=new Image(),u=URL.createObjectURL(d);
    i.onload=function(){
      var c=el("canvas");c.width=c.height=N;var x=c.getContext("2d"),k=Math.min(1,N/i.width,N/i.height),w=Math.round(i.width*k),h=Math.round(i.height*k);
      x.imageSmoothingEnabled=false;x.drawImage(i,(N-w)>>1,(N-h)>>1,w,h);var v=x.getImageData(0,0,N,N).data;ani();
      kareler[f][l]=bos().map(function(_,n){var o=n*4;return v[o+3]<128?"":"#"+[v[o],v[o+1],v[o+2]].map(function(z){return z.toString(16).padStart(2,"0")}).join("")});
      URL.revokeObjectURL(u);yenile();
    };i.src=u;
  }
  function kutu(ad){var s=el("fieldset");s.appendChild(el("legend","",ad));for(var i=1;i<arguments.length;i++)s.appendChild(arguments[i]);return s}
  function satir(){var s=el("div","pk-sira");s.append.apply(s,arguments);return s}
  function sec(a){arac=a;Object.keys(dugmeler).forEach(function(k){dugmeler[k].setAttribute("aria-pressed",k===a)})}
  function kur(){
    var ana=el("div","pk"),sol=el("div","pk-sol"),orta=el("div","pk-orta"),sag=el("div","pk-sag"),sahne=el("div","pk-sahne"),izgara=el("div","pk-izgara");
    seritEl=el("div","pk-kareler");katEl=el("div");palEl=el("div","pk-palet");bilgi=el("div","pk-bilgi","[40x40]");
    var boylar=el("div","pk-iki");[1,2,3,4].forEach(function(n){var b=dg(n+"px",function(){boy=n;Array.from(boylar.children).forEach(function(c){c.setAttribute("aria-pressed",c===b)})});b.setAttribute("aria-pressed",n===1);boylar.appendChild(b)});
    var izg=el("div","pk-iki");ARAC.forEach(function(a){var b=dg("",function(){sec(a[0])},"pk-arac");b.title=a[1]+" ("+a[2].toUpperCase()+")";b.setAttribute("aria-label",b.title);b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+a[3]+'"/></svg>';dugmeler[a[0]]=b;izg.appendChild(b)});
    renk1=el("input");renk1.type="color";renk1.value="#000000";renk1.title="Sol tık rengi";renk2=el("input");renk2.type="color";renk2.value="#ffffff";renk2.title="Sağ tık rengi";
    var renkler=el("div","pk-renkler");renkler.append(renk1,renk2,dg("⇄",function(){var x=renk1.value;renk1.value=renk2.value;renk2.value=x}));
    sol.append(boylar,izg,renkler);
    tuval=el("canvas");tuval.width=tuval.height=N;g=tuval.getContext("2d");sahne.append(tuval,izgara);orta.append(sahne,bilgi);
    oniz=el("canvas","pk-oniz");oniz.width=oniz.height=N;
    var hiz=el("input"),yazi=el("span","",fps+" FPS");hiz.type="range";hiz.min=1;hiz.max=24;hiz.value=fps;hiz.oninput=function(){fps=+hiz.value;yazi.textContent=fps+" FPS"};
    function anahtar(ad,ilk,is){var b=dg(ad,function(){var v=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",v);is(v)});b.setAttribute("aria-pressed",ilk);return b}
    secPal=el("select");secPal.add(new Option("Hazır palet","hazir"));secPal.add(new Option("Çizimdeki renkler","cizim"));secPal.onchange=palet;
    var dosya=el("label","pk-dosya","Aç / resim yükle"),giris=el("input");giris.type="file";giris.accept="image/*,.json";giris.hidden=true;giris.onchange=function(){ac(giris.files[0]);giris.value=""};dosya.appendChild(giris);
    sag.append(oniz,satir(yazi,hiz),satir(anahtar("Izgara",true,function(v){izgara.hidden=!v}),anahtar("Önceki kare izi",false,function(v){soluk=v;ciz()})),
      satir(dg("↶ Geri",function(){don(geri,ileri)}),dg("↷ İleri",function(){don(ileri,geri)})),
      kutu("Katmanlar",satir(dg("+",function(){katmanIs("yeni")}),dg("▲",function(){katmanIs("yukari")}),dg("▼",function(){katmanIs("asagi")}),dg("Birleştir",function(){katmanIs("birlestir")}),dg("✕",function(){katmanIs("sil")})),katEl),
      kutu("Dönüştür",satir(dg("⇋ Çevir",function(){donustur(function(x,y){return [N-1-x,y]})}),dg("⇅ Çevir",function(){donustur(function(x,y){return [x,N-1-y]})})),satir(dg("⟳ Döndür",function(){donustur(function(x,y){return [y,N-1-x]})}),dg("Ortala",ortala),dg("Temizle",function(){ani();kareler[f][l]=bos();secim.clear();yenile()}))),
      kutu("Palet",secPal,palEl),
      kutu("Kaydet",satir(dg("PNG",function(){png(1)}),dg("PNG 10x",function(){png(10)})),satir(dg("GIF",gif),dg("Kare şeridi",function(){png(1,true)})),satir(dg("Proje",function(){indirUrl(URL.createObjectURL(new Blob([durum()])),"rozet.piskel40")}),dosya)));
    ana.append(sol,seritEl,orta,sag);kok.replaceChildren(ana);
    tuval.onpointerdown=bastir;tuval.oncontextmenu=function(e){e.preventDefault()};
    tuval.onpointermove=function(e){if(bas)hareket(e)};
    tuval.onpointerup=tuval.onpointercancel=function(){if(bas){bas=null;yenile()}};
    addEventListener("keydown",function(e){
      if(kok.hidden||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;var t=e.key.toLowerCase();
      if(e.ctrlKey){
        if(t==="z"){e.preventDefault();don(geri,ileri)}else if(t==="y"){e.preventDefault();don(ileri,geri)}
        else if(t==="c"&&secim.size)pano=Array.from(secim).map(function(n){return [n,katman()[n]]});
        else if(t==="v"&&pano){e.preventDefault();ani();secim.clear();pano.forEach(function(p){if(p[1])katman()[p[0]]=p[1];secim.add(p[0])});sec("tasi");yenile()}
      }else if(e.key==="Delete"&&secim.size){ani();secim.forEach(function(n){katman()[n]=""});yenile()}
      else if(e.key==="Escape"){secim.clear();ciz()}
      else if(t==="x"){var x=renk1.value;renk1.value=renk2.value;renk2.value=x}
      else ARAC.forEach(function(a){if(a[2]===t)sec(a[0])});
    });
    setInterval(function tik(){var c=oniz.getContext("2d");if(kok.hidden)return;an=(an+1)%(kareler.length*24);var k=Math.floor(an*fps/24)%kareler.length;c.clearRect(0,0,N,N);c.drawImage(birlestir(k),0,0)},1000/24);
    kareler=[[bos()]];katmanlar=[{v:true}];
    try{var s=localStorage.getItem("piksel40v2"),eski=JSON.parse(localStorage.getItem("piksel40"));if(s)yukleDurum(s);else if(eski&&eski.length===T)kareler=[[eski]]}catch(e){}
    sec("kalem");yenile();
  }
  window.PIKSEL_UI={ac:function(){if(kuruldu)return;kuruldu=true;kok=document.getElementById("pks");kur()}};
})();
