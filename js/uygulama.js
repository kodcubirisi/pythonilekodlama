/* Sayfalar ve gezinme */
const ALAN=$('#sayfa');let oyn=null,sinavSay=null;
const TEMA=[['defter','Kareli Defter'],['gece','Gece Kodu'],['uzay','Uzay Yolu'],['okyanus','Okyanus'],['orman','Orman'],['gunbatimi','Gün Batımı'],['retro','Retro Oyun'],['tahta','Kara Tahta'],['seker','Şekerleme'],['net','Net Görüş']];
const AVA=['🦊','🐼','🦁','🐸','🦉','🐙','🦄','🐝','🚀','⚽','🎧','🌵'];
const HARF={K:'Kolay',O:'Orta',Z:'Zor'};
let btz;window.bildir=m=>{const b=$('#bildirim');b.textContent=m;b.classList.add('ac');clearTimeout(btz);btz=setTimeout(()=>b.classList.remove('ac'),4200);};
function temaKur(t){document.documentElement.dataset.tema=t;Kayit.v.tema=t;Kayit.yaz();requestAnimationFrame(()=>{const r=getComputedStyle(document.documentElement).getPropertyValue('--zemin').trim();$('meta[name=theme-color]').content=r;});}
const git=h=>{location.hash=h;};
const yuzde=x=>Math.round(x*100);
const halka=(x,m)=>`<svg class="halka" viewBox="0 0 40 40" role="img" aria-label="Yüzde ${yuzde(x)}"><circle cx="20" cy="20" r="16"/><circle class="d" cx="20" cy="20" r="16" pathLength="100" stroke-dasharray="${yuzde(x)} 100"/><text x="20" y="24.500">${m??yuzde(x)}</text></svg>`;
const bas=(t,geri,alt)=>el('header',{class:'sbasi'},geri?el('a',{class:'geriD',href:'#'+geri,'aria-label':'Geri dön',html:ikon('sol')}):null,el('div',{},el('h1',{},t),alt?el('p',{class:'soluk'},alt):null));
function kapat(){if(oyn){oyn.yok();oyn=null;}Ses.sus();Motor.durdur();clearInterval(sinavSay);sinavSay=null;}
let sinavAcik=false,sinavH='';
function yonlen(){
  if(sinavAcik){if(location.hash!==sinavH){history.replaceState(null,'',sinavH);bildir('Sınav sürüyor. Çıkmak için Sınavı bırak düğmesine bas.');}return;}
  document.body.classList.remove('sinavda');
  const h=location.hash.slice(1)||'dersler',p=h.split('/');
  if(!Kayit.o()&&p[0]!=='ogretmen'){kapat();ALAN.replaceChildren(giris());nav('');return;}
  kapat();sinavAcik=false;
  const F={dersler,bolum:()=>bolum(+p[1]),konu:()=>konuS(+p[1]),ozet:()=>ozetS(+p[1]),is:()=>isS(p[1],+p[2]),dusun:()=>dusunS(+p[1]),proje:()=>projeS(+p[1]),sinavlar,sinav:()=>sinavS(p[1]),alan:()=>alanS(),gelisim,ayarlar,ogretmen,kisi:giris};
  let s;try{s=(F[p[0]]||dersler)();}catch(e){console.error(e);s=dersler();}
  ALAN.replaceChildren(s);ALAN.className='s-'+(F[p[0]]?p[0]:'dersler');scrollTo(0,0);
  nav({bolum:'dersler',konu:'dersler',ozet:'dersler',is:'dersler',dusun:'dersler',proje:'dersler',sinav:'sinavlar',ogretmen:'ayarlar',kisi:'ayarlar'}[p[0]]||p[0]);
}
function nav(a){$$('#nav a').forEach(x=>x.setAttribute('aria-current',x.getAttribute('href')==='#'+a?'page':'false'));document.body.classList.toggle('navsiz',!Kayit.o());}
/* ---- giriş ---- */
function giris(){
  let av=AVA[Math.random()*AVA.length|0];const V=Kayit.v;
  const f=el('form',{class:'pano giris-f',onsubmit:e=>{e.preventDefault();const a=$('#ad',f).value.trim();if(!a){$('#ad',f).focus();return bildir('Adını yazmalısın.');}Kayit.ekle(a,$('#sinif',f).value.trim(),$('#no',f).value.trim(),av);Ses.soyle('merhaba');git('dersler');yonlen();}},
    el('h2',{},V.ogr.length?'Yeni öğrenci':'Kendini tanıt'),
    el('label',{},'Adın',el('input',{id:'ad',autocomplete:'off',maxlength:40,required:true})),
    el('div',{class:'iki'},el('label',{},'Sınıfın',el('input',{id:'sinif',autocomplete:'off',maxlength:10,placeholder:'8-A'})),el('label',{},'Numaran',el('input',{id:'no',autocomplete:'off',inputmode:'numeric',maxlength:8}))),
    el('div',{class:'avalar',role:'radiogroup','aria-label':'Resmini seç'},AVA.map(x=>el('button',{type:'button',role:'radio','aria-checked':String(x===av),onclick:e=>{av=x;$$('.avalar button',f).forEach(b=>b.setAttribute('aria-checked',b===e.currentTarget));}},x))),
    el('button',{class:'dg ana buyuk'},'Derse başla'));
  return el('div',{class:'girisS'},el('div',{class:'hos'},el('div',{class:'hosp',html:PITON}),el('h1',{},'Piton ile Python'),el('p',{},'İzle, dene, hata yap, düzelt. 8 bölümde Python öğren.')),
    V.ogr.length?el('div',{class:'pano'},el('h2',{},'Kim çalışıyor?'),el('div',{class:'kisiler'},V.ogr.map(o=>el('button',{type:'button',onclick:()=>{V.aktif=o.id;Kayit.hemen();git('dersler');yonlen();}},el('span',{class:'em'},o.av),el('b',{},o.ad),el('small',{},o.sinif||''))))):null,f,
    el('p',{class:'soluk orta'},'Bilgilerin yalnızca bu cihazda kalır. ',el('a',{href:'#ogretmen'},'Öğretmen girişi')));
}
/* ---- dersler ---- */
function siradaki(){const o=Kayit.o();for(let b=1;b<=8;b++)for(const k of VERI.bol[b].konular)if(Kayit.konuP(k,o).yz<.999)return k;return null;}
function dersler(){
  const o=Kayit.o(),n=siradaki(),P=Kayit.genelP();
  const k=n&&VERI.konu[n];
  const kahraman=el('section',{class:'kahraman'},el('div',{class:'kp',html:PITON}),el('div',{},
    el('p',{class:'selam'},'Merhaba '+o.ad+'!'),
    k?el('h1',{},P===0?'İlk dersin hazır':'Kaldığın yer'):el('h1',{},'Bütün konuları bitirdin!'),
    k?el('p',{},(k.no<76?k.no+'. konu: ':'')+k.ad):el('p',{},'Genel sınavlarla kendini dene.'),
    el('a',{class:'dg ana buyuk',href:k?'#konu/'+n:'#sinavlar'},k?'▶ '+(P===0?'Başla':'Devam et'):'Sınavlara git')));
  const L=el('div',{class:'bolumler'});
  for(let b=1;b<=8;b++){const B=VERI.bol[b],p=Kayit.bolP(b);L.append(el('a',{class:'bkart b'+b,href:'#bolum/'+b},el('span',{class:'em'},B.simge),el('span',{class:'bt'},el('b',{},b+'. '+B.ad.split(':')[0]),el('small',{},B.konular.length+' konu, 3 sınav')),el('span',{html:halka(p)})));}
  return el('div',{},kahraman,indirKart(),el('h2',{class:'ara'},'Bölümler'),L);
}
function bolum(b){
  const B=VERI.bol[b],o=Kayit.o();
  const sat=(h,s,t,d,x)=>el('a',{class:'ksat',href:h},el('span',{class:'kno'+(d>=.999?' tam':'')},d>=.999?'✓':s),el('span',{class:'bt'},el('b',{},t),x?el('small',{},x):null),d>0&&d<.999?el('span',{class:'mini',style:'--o:'+yuzde(d)+'%'}):null);
  const say=(h,L)=>L.filter((_,i)=>o.soru[h+b+'.'+i]&&o.soru[h+b+'.'+i].d).length;
  const a=say('a',B.atolye),h=say('h',B.hata);
  return el('div',{},bas(b+'. '+B.ad,'dersler'),
    el('div',{class:'liste2'},el('section',{},el('h2',{class:'ara'},'Konular'),B.konular.map(n=>{const k=VERI.konu[n],p=Kayit.konuP(n);return sat('#konu/'+n,n<76?n:'★',k.ad,p.yz,dk(k.sure)+' video, '+k.pratik.length+' alıştırma'+(p.d?' ('+p.d+' tamam)':''));})),
    el('section',{},el('h2',{class:'ara'},'Bölüm sonu'),
      sat('#ozet/'+b,'📋','Bölüm özeti',o.izle['o'+b]?1:0,'Sesli tekrar ve komut tablosu'),
      sat('#is/a/'+b,'🧩','Kod atölyesi',a/B.atolye.length,a+' / '+B.atolye.length+' tamam'),
      sat('#is/h/'+b,'🔍','Hata avı',h/B.hata.length,h+' / '+B.hata.length+' hata düzeltildi'),
      sat('#dusun/'+b,'💭','Düşün ve yaz',B.dusun.every((_,i)=>(o.not['d'+b+'.'+i]||'').trim())?1:0,'3 açık uçlu soru'),
      ['K','O','Z'].map((z,i)=>{const p=Kayit.enIyi(b+z);return sat('#sinav/'+b+z,['🟢','🟡','🔴'][i],'Sınav '+(i+1)+': '+HARF[z],p===null?0:Math.min(1,p/100)>=.5?1:.3,p===null?'5 soru, 100 puan':'En iyi puanın '+p);}),
      sat('#proje/'+b,'🚀','Mini proje: '+B.proje.ad,(o.soru['p'+b+'.0']||{}).d?1:0,'Öğrendiklerini birleştir'))));
}
function videoYap(v,ses,anah,sonra){
  const o=Kayit.o();oyn=new Oynatici(v,ses,{hiz:Kayit.v.hiz||1,alt:Kayit.v.alt!==false,uyari:bildir,basla:(o.izle[anah]||0)*v.sure,
    ilerle:x=>{Kayit.izle(anah,x);if(oyn){Kayit.v.hiz=oyn.hiz;Kayit.v.alt=oyn.alt;}},bitince:sonra});return oyn.el;
}
function konuS(n){
  const k=VERI.konu[n],B=VERI.bol[k.b],i=B.konular.indexOf(n);
  const son=B.konular[i+1];const alt=el('div',{id:'alis'});
  const kok=el('div',{class:'konu'},bas((n<76?n+'. ':'')+k.ad,'bolum/'+k.b));
  const vk=el('div',{class:'vkutu'},el('p',{class:'soluk'},'Video hazırlanıyor…'));kok.append(vk);
  videoAl(k.b).then(V=>{if(!vk.isConnected)return;vk.replaceChildren(videoYap(V[n],'k'+n,n,()=>{bildir('Video bitti. Şimdi alıştırma zamanı!');alt.scrollIntoView({behavior:'smooth'});}));}).catch(()=>{vk.replaceChildren(el('p',{},'Video yüklenemedi. Sayfayı yenile.'));});
  if(k.ornek.length)kok.append(el('details',{class:'pano ornekler'},el('summary',{},'Dersteki örnekler ('+k.ornek.length+')'),k.ornek.map((x,j)=>el('details',{class:'or1'},el('summary',{},x.bas||'Örnek '+(j+1)),ornekAc(x)))));
  kok.append(alt);diziYap(alt,k.pratik,'k'+n+'.','Alıştırmalar',()=>el('div',{class:'pano bitis'},el('div',{class:'bp',html:PITON}),el('h3',{},'Bu konu tamam!'),son?el('a',{class:'dg ana buyuk',href:'#konu/'+son},'Sıradaki konu: '+VERI.konu[son].ad):el('a',{class:'dg ana buyuk',href:'#bolum/'+k.b},'Bölüm sonu çalışmalarına geç')));
  return kok;
}
function ornekAc(x){const kap=el('div',{class:'ornk'},kodKutu(x.kod));const t=terminalYap();let e=null;const kd=kap.firstChild;
  kap.append(el('div',{class:'dugmeler'},calisDugme(t,()=>e?e.deger():x.kod,x.gir),el('button',{class:'dg bos',type:'button',onclick:ev=>{if(e)return;e=editorYap(x.kod);kd.replaceWith(e.el);ev.target.remove();}},'Kodu değiştir')),t.el);return kap;}
/* Soru dizisi: noktalarla gezilir */
function diziYap(kap,L,on,baslik,bitis){
  let i=0;const o=Kayit.o();const d=k=>(o.soru[on+k]||{}).d;while(i<L.length&&d(i))i++;if(i===L.length)i=0;
  const nk=el('div',{class:'noktalar'}),yer=el('div');kap.append(el('div',{class:'dbas'},el('h2',{},baslik),nk),yer);let son=false;
  const ciz=()=>{nk.replaceChildren(...L.map((q,k)=>el('button',{type:'button',class:(d(k)?'tam':(o.soru[on+k]||{}).g?'gor':'')+(k===i&&!son?' simdi':''),'aria-label':(k+1)+'. soru',onclick:()=>{i=k;son=false;ac();}},d(k)?'✓':String(k+1))));};
  const ac=()=>{Ses.sus();ciz();yer.replaceChildren(alistirma(L[i],{kaydet:(iyi,den)=>{Kayit.soru(on+i,iyi,den);ciz();},gordu:()=>{Kayit.gordu(on+i);ciz();},sonY:L.every((_,k)=>k===i||d(k)||k<i)||i===L.length-1?'Bitir':'Sıradaki',sonraki:()=>{if(i<L.length-1){i++;ac();}else{const e=L.findIndex((_,k)=>!d(k));if(e>=0&&e!==i){i=e;ac();bildir('Tamamlanmamış bir soruya dönüyoruz.');}else{son=true;ciz();yer.replaceChildren(bitis());if(e<0)Ses.soyle('bitti');}}kap.scrollIntoView({behavior:'smooth',block:'start'});}}));};
  ac();
}
function ozetS(b){const B=VERI.bol[b],vk=el('div',{class:'vkutu'});videoAl(b).then(V=>{if(vk.isConnected)vk.replaceChildren(videoYap(V['o'+b],'o'+b,'o'+b));});
  return el('div',{class:'konu'},bas(b+'. bölümün özeti','bolum/'+b),vk,el('div',{class:'pano tabk'},el('table',{html:'<thead><tr>'+B.ozet[0].map(x=>'<th>'+kac(x)+'</th>').join('')+'</tr></thead><tbody>'+B.ozet.slice(1).map(r=>'<tr><td><code>'+kac(r[0])+'</code></td><td>'+kac(r[1])+'</td><td><code>'+kac(r[2])+'</code></td></tr>').join('')+'</tbody>'})),el('p',{class:'pano uyar',html:'<b>En sık yapılan hata:</b> '+mdi(B.sik)}),el('a',{class:'dg ana buyuk',href:'#is/a/'+b},'Kod atölyesine geç'));}
function isS(h,b){const B=VERI.bol[b],a=h==='a';const kap=el('div',{id:'alis'});const kok=el('div',{class:'konu'},bas(a?'Kod atölyesi':'Hata avı','bolum/'+b,a?'Kod oku, boşluk doldur, satırları diz.':'Bu kodların hepsi bozuk ya da yanlış sonuç veriyor.'),kap);
  diziYap(kap,a?B.atolye:B.hata,h+b+'.',b+'. '+B.ad.split(':')[0],()=>el('div',{class:'pano bitis'},el('div',{class:'bp',html:PITON}),el('h3',{},a?'Atölye tamam!':'Bütün hataları gördün!'),el('a',{class:'dg ana buyuk',href:a?'#is/h/'+b:'#sinav/'+b+'K'},a?'Hata avına çık':'İlk sınava geç')));return kok;}
function dusunS(b){const o=Kayit.o();return el('div',{class:'konu'},bas('Düşün ve yaz','bolum/'+b,'Bu soruların tek bir doğru cevabı olmayabilir. Önce yaz, sonra beklenen fikre bak.'),VERI.bol[b].dusun.map((q,i)=>{const k='d'+b+'.'+i,t=el('textarea',{class:'metin',rows:4,placeholder:'Kendi cümlelerinle yaz','aria-label':(i+1)+'. cevabın',oninput:()=>{o.not[k]=t.value;Kayit.yaz();d.disabled=!t.value.trim();}});t.value=o.not[k]||'';const c=el('div',{class:'geri cevap',hidden:true,html:'<p>'+mdi(q.cv)+'</p>'});const d=el('button',{class:'dg bos',type:'button',disabled:!t.value.trim(),onclick:()=>{c.hidden=!c.hidden;}},'Beklenen fikre bak');
  return el('div',{class:'pano'},el('div',{class:'sbas'},el('h3',{html:(i+1)+'. '+mdi(q.s)}),el('button',{class:'kb',type:'button','aria-label':'Soruyu dinle',html:ikon('ses'),onclick:()=>Ses.soyle(metinSes(q.s))})),t,d,c);}));}
function projeS(b){const P=VERI.bol[b].proje,o=Kayit.o();const q={t:'kod',s:P.s,coz:P.coz,gir:[P.gir],cik:P.cik,ek:/random/.test(P.coz)?{rast:1}:{}};const kap=el('div');
  const kok=el('div',{class:'konu'},bas('🚀 '+P.ad,'bolum/'+b),el('div',{class:'pano'},el('h3',{},'Adımlar'),el('ol',{class:'adimlar'},P.adim.map((a,i)=>{const k='ad'+b+'.'+i;const c=el('input',{type:'checkbox',onchange:()=>{o.not[k]=c.checked?'1':'';Kayit.yaz();}});c.checked=!!o.not[k];return el('li',{},el('label',{},c,el('span',{html:mdi(a)})));})),P.ist?el('p',{class:'soluk',html:'⭐ <b>Geliştir:</b> '+mdi(P.ist)}):null),kap);
  kap.append(alistirma(q,{kaydet:(i,d)=>Kayit.soru('p'+b+'.0',i,d),gordu:()=>Kayit.gordu('p'+b+'.0'),sonY:'Bölüme dön',sonraki:()=>git('bolum/'+b)}));return kok;}
/* ---- sınavlar ---- */
function sinavlar(){
  const s=(k,t)=>{const p=Kayit.enIyi(k),n=(Kayit.o().sinav[k]||[]).length;return el('a',{class:'skart'+(p===null?'':p>=50?' iyi':' az'),href:'#sinav/'+k},el('b',{},t),el('span',{},p===null?'Çözülmedi':p+' puan'),n>1?el('small',{},n+' deneme'):null);};
  return el('div',{},bas('Sınavlar',null,'Her bölümde kolay, orta ve zor birer sınav var. Her sınav 100 puan.'),
    Object.values(VERI.bol).map(B=>el('section',{class:'ssec'},el('h2',{},B.simge+' '+B.n+'. '+B.ad.split(':')[0]),el('div',{class:'sler'},s(B.n+'K','🟢 Kolay'),s(B.n+'O','🟡 Orta'),s(B.n+'Z','🔴 Zor')))),
    el('section',{class:'ssec'},el('h2',{},'📝 Genel sınavlar'),el('p',{class:'soluk'},'İlk 4 bölümün tamamından 10\'ar soru. Gittikçe zorlaşır.'),el('div',{class:'sler'},[1,2,3,4,5].map(i=>s('G'+i,['Kolay','Kolay-Orta','Orta','Orta-Zor','Zor'][i-1])))));
}
const sinavBul=k=>k[0]==='G'?{ad:'Genel Sınav '+k[1],L:VERI.genel[k[1]-1].soru,geri:'sinavlar'}:{ad:VERI.bol[k[0]].n+'. bölüm sınavı: '+HARF[k[1]],L:VERI.bol[k[0]].sinav['KOZ'.indexOf(k[1])],geri:'bolum/'+k[0]};
function sinavS(k){
  const X=sinavBul(k),L=X.L;const kok=el('div',{class:'konu'});
  const eski=Kayit.o().sinav[k]||[];
  kok.append(bas(X.ad,X.geri),el('div',{class:'pano sgiris'},el('div',{class:'bp',html:PITON}),el('p',{},L.length+' soru var, her soru '+L[0].p+' puan. Süre sınırı yok ama ne kadar sürdüğü kaydedilir.'),el('p',{},'Sınav boyunca ipucu ve doğru cevap görünmez. Kodlarını çalıştırıp deneyebilirsin.'),modSec(()=>{},'x'),el('button',{class:'dg ana buyuk',type:'button',onclick:basla},'Sınava başla')),
    eski.length?el('div',{class:'pano'},el('h3',{},'Önceki denemelerin'),el('ul',{class:'deneme'},eski.slice(-6).reverse().map(r=>el('li',{},el('b',{},r.p+' puan'),' ',new Date(r.t).toLocaleDateString('tr-TR'),', ',dk(r.sn))))):null);
  function basla(){
    sinavAcik=true;sinavH=location.hash;document.body.classList.add('sinavda');Ses.soyle('sinav');const t0=Date.now();const S=L.map(()=>null),MD=L.map(()=>null);let i=0;
    const nk=el('div',{class:'noktalar'}),sy=el('span',{class:'saat'},'0:00'),yer=el('div'),alt=el('div',{class:'dugmeler alt'}),on=el('div',{hidden:true,class:'pano onay'});
    sinavSay=setInterval(()=>{sy.textContent=dk((Date.now()-t0)/1000);},1000);
    let bk=0;const br=el('button',{class:'dg kucuk bos',type:'button',onclick:()=>{if(!bk++){br.textContent='Emin misin? Cevapların silinir';setTimeout(()=>{bk=0;br.textContent='Sınavı bırak';},4000);return;}sinavAcik=false;const g='#'+X.geri;if(location.hash===g)yonlen();else location.hash=g;}},'Sınavı bırak');
    kok.replaceChildren(bas(X.ad,null),el('div',{class:'dbas yap'},nk,sy),yer,on,alt,el('div',{class:'dugmeler'},br));
    const ciz=()=>nk.replaceChildren(...L.map((q,j)=>el('button',{type:'button',class:(S[j]&&S[j].dolu()?'dolu':'')+(j===i?' simdi':''),'aria-label':(j+1)+'. soru',onclick:()=>{i=j;ac();}},String(j+1))));
    const kur=j=>{MD[j]=Kayit.mod();S[j]=soruYap(L[j],{mod:Kayit.mod(),sinav:1,degis:()=>setTimeout(ciz)});};
    const ac=()=>{Ses.sus();Motor.durdur();on.hidden=true;const q=L[i];if(!S[i])kur(i);const g=el('div',{},S[i].el);
      const m=modSec(()=>{kur(i);g.replaceChildren(S[i].el);ciz();},q.t);
      yer.replaceChildren(el('div',{class:'alis'},el('div',{class:'sbas'},el('h3',{html:(i+1)+'. '+mdi(q.s)}),metinSes(q.s)?el('button',{class:'kb',type:'button','aria-label':'Soruyu dinle',html:ikon('ses'),onclick:()=>Ses.soyle(metinSes(q.s))}):null),m||'',g));
      alt.replaceChildren(el('button',{class:'dg bos',type:'button',disabled:i===0,onclick:()=>{i--;ac();}},'Önceki'),i<L.length-1?el('button',{class:'dg ana',type:'button',onclick:()=>{i++;ac();}},'Sonraki'):el('button',{class:'dg ana',type:'button',onclick:sor},'Sınavı bitir'));ciz();scrollTo(0,0);};
    const sor=()=>{const b=L.filter((_,j)=>!S[j]||!S[j].dolu()).length;on.hidden=false;on.replaceChildren(el('p',{},b?b+' soruyu boş bıraktın. Yine de bitirmek istiyor musun?':'Bütün soruları cevapladın. Sınavı bitirelim mi?'),el('div',{class:'dugmeler'},el('button',{class:'dg ana',type:'button',onclick:bitir},'Bitir ve puanımı gör'),el('button',{class:'dg bos',type:'button',onclick:()=>{on.hidden=true;}},'Sorulara dön')));on.scrollIntoView({behavior:'smooth',block:'center'});};
    async function bitir(){clearInterval(sinavSay);Motor.durdur();const sn=(Date.now()-t0)/1000;const R=[];
      const y=el('p',{class:'soluk orta'},'Cevapların kontrol ediliyor…');kok.replaceChildren(bas(X.ad,null),y);
      for(let j=0;j<L.length;j++){y.textContent='Cevapların kontrol ediliyor: '+(j+1)+' / '+L.length;if(!S[j]||!S[j].dolu()){R.push({tam:0,bos:1});continue;}try{R.push(await S[j].bak());}catch(e){R.push({tam:0,mesaj:'Kontrol edilemedi.'});}}
      const pu=()=>Math.round(R.reduce((a,r,j)=>a+r.tam*L[j].p,0));const kay={t:Date.now(),sn:Math.round(sn),p:pu(),c:R.map(r=>r.tam)};Kayit.sinav(k,kay);sinavAcik=false;document.body.classList.remove('sinavda');
      const ps=el('strong',{class:'puan'},String(pu())),p0=pu();Ses.soyle(p0>=70?'sonuc1':p0>=45?'sonuc2':'sonuc3');
      const sinir=el('div',{class:'pano sonuc'},el('div',{class:'bp',html:PITON}),ps,el('p',{},p0>=70?'Tebrikler, çok başarılı!':p0>=45?'İyi gidiyorsun. Eksiklerine aşağıdan bak.':'Biraz daha çalışalım. Yanlışlarını incele, sonra yeniden dene.'),el('p',{class:'soluk'},R.filter(r=>r.tam===1).length+' doğru, '+R.filter(r=>r.tam>0&&r.tam<1).length+' kısmen doğru, '+R.filter(r=>!r.tam).length+' yanlış ya da boş. Süre: '+dk(sn)));
      kok.replaceChildren(bas(X.ad,X.geri),sinir,...L.map((q,j)=>{const r=R[j],d=el('details',{class:'pano sson '+(r.tam===1?'dogru':r.tam?'yarim':'yanlis'),open:r.tam<1});const pz=el('span',{class:'pz'},Math.round(r.tam*q.p)+' / '+q.p);
        d.append(el('summary',{},el('span',{html:(j+1)+'. '+mdi(q.s)}),pz));if(!r.bos&&r.mesaj)d.append(el('p',{class:'soluk'},r.mesaj));
        if(r.bos)d.append(el('p',{class:'soluk'},'Boş bıraktın.'));else{d.append(el('h5',{},'Senin cevabın'),['kod','hata'].includes(q.t)?kodKutu(S[j].deger()):el('p',{class:'senin'},S[j].deger()));}
        d.append(el('h5',{},'Doğru cevap'),(S[j]||soruYap(q,{mod:'dok'})).cevap());if(q.ac&&q.t==='cikti')d.append(el('p',{html:mdi(q.ac)}));
        if(r.oz)d.append(el('div',{class:'ozp'},'Cevabına kaç puan verirsin?',[0,.5,1].map(z=>el('button',{type:'button',class:'dg kucuk'+(r.tam===z?' ana':' bos'),onclick:e=>{r.tam=z;pz.textContent=Math.round(z*q.p)+' / '+q.p;kay.p=pu();kay.c[j]=z;ps.textContent=pu();Kayit.yaz();$$('.ozp button',d).forEach(b=>{b.className='dg kucuk bos';});e.currentTarget.className='dg kucuk ana';}},String(z*q.p)))));
        return d;}),el('div',{class:'dugmeler'},el('button',{class:'dg ana',type:'button',onclick:()=>yonlen()},'Yeniden çöz'),el('a',{class:'dg bos',href:'#'+X.geri},'Geri dön')));scrollTo(0,0);}
    ac();
  }
  return kok;
}
/* ---- kod alanı ---- */
function alanS(){const o=Kayit.o();const t=terminalYap();const e=editorYap(o.not.alan??'# Burası senin alanın. İstediğini dene!\nad = input("Adın ne? ")\nprint("Merhaba", ad)',{en:10,degis:v=>{o.not.alan=v;Kayit.yaz();},calistir:()=>c.click()});const c=calisDugme(t,e.deger,[]);
  const sec=el('select',{'aria-label':'Örnek programlar',onchange:()=>{const[n,i]=sec.value.split('.');if(!n)return;e.ayarla(VERI.konu[n].ornek[i].kod);sec.value='';t.bosalt();}},el('option',{value:''},'Kitaptan örnek aç…'),Object.values(VERI.bol).map(B=>el('optgroup',{label:B.n+'. '+B.ad.split(':')[0]},B.konular.flatMap(n=>VERI.konu[n].ornek.map((x,i)=>el('option',{value:n+'.'+i},(n<76?n+'. ':'')+VERI.konu[n].ad.split(' – ')[0]+(x.bas?': '+x.bas.replace(/^Örnek \d+ – /,''):VERI.konu[n].ornek.length>1?' ('+(i+1)+')':'')))))));
  t.bosalt('Çalıştır düğmesine basınca sonuç burada görünür.');
  return el('div',{class:'alanS'},bas('Kod alanı',null,'İstediğin programı yaz ve çalıştır. Yukarıdaki parçalara dokunarak da yazabilirsin.'),el('div',{class:'alan2'},el('div',{},el('div',{class:'dugmeler'},c,sec,el('button',{class:'dg bos',type:'button',onclick:()=>{e.ayarla('');t.bosalt();e.odak();}},'Temizle')),e.el),t.el));}
/* ---- gelişim ---- */
function zayif(x){const Z=[];for(const n in VERI.konu){const k=VERI.konu[n];let y=0,c=0;k.pratik.forEach((_,i)=>{const s=x.soru['k'+n+'.'+i];if(s){y+=s.y+(s.g?2:0);if(!s.d)c++;}});if(y>=2||c)Z.push([n,y+c]);}return Z.sort((a,b)=>b[1]-a[1]).slice(0,5);}
function ozetVeri(x){const kt=Object.keys(VERI.konu).filter(n=>Kayit.konuP(n,x).yz>.999).length,vd=Object.keys(VERI.konu).filter(n=>(x.izle[n]||0)>=.9).length;const S=Object.values(x.sinav).flat();return{kt,vd,dogru:x.d,yanlis:x.y,oran:x.d+x.y?Math.round(x.d/(x.d+x.y)*100):0,sn:Kayit.sure(x),sinav:S.length,ort:Object.keys(x.sinav).length?Math.round(Object.keys(x.sinav).reduce((a,k)=>a+Kayit.enIyi(k,x),0)/Object.keys(x.sinav).length):null};}
function raporEl(x,tam){const O=ozetVeri(x),Z=zayif(x);const ist=(b,t)=>el('div',{class:'ist'},el('b',{},String(b)),el('span',{},t));
  const adS=k=>k[0]==='G'?'Genel Sınav '+k[1]:k[0]+'. bölüm '+HARF[k[1]].toLocaleLowerCase('tr');
  const G=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');G.push([d.toLocaleDateString('tr-TR',{weekday:'short'}),(x.gun[k]||0)/60]);}const mx=Math.max(10,...G.map(g=>g[1]));
  return el('div',{class:'rapor'},el('div',{class:'istler'},ist(O.kt+' / 76','konu tamamlandı'),ist(O.dogru,'doğru'),ist(O.yanlis,'yanlış'),ist('%'+O.oran,'doğruluk'),ist(O.ort===null?'–':O.ort,'sınav ortalaması'),ist(Math.round(O.sn/60)+' dk','çalışma')),
    el('div',{class:'liste2'},el('section',{class:'pano'},el('h3',{},'Bölümler'),Object.values(VERI.bol).map(B=>{const p=Kayit.bolP(B.n,x);return el('div',{class:'cubuk'},el('span',{},B.simge+' '+B.ad.split(':')[0]),el('i',{style:'--o:'+yuzde(p)+'%'}),el('b',{},'%'+yuzde(p)));})),
    el('section',{class:'pano'},el('h3',{},'Son 7 gün (dakika)'),el('div',{class:'gunler'},G.map(g=>el('div',{},el('b',{},g[1]>=1?String(Math.round(g[1])):''),el('i',{style:'height:'+Math.max(2,g[1]/mx*80)+'px'}),el('span',{},g[0])))),el('p',{class:'soluk'},Kayit.seri(x)?Kayit.seri(x)+' gündür ara vermeden çalışıyor'+(tam?'.':'sun.'):'Bugün 1 dakika çalışınca seri başlar.'))),
    el('div',{class:'liste2'},el('section',{class:'pano'},el('h3',{},'Tekrar etmesi iyi olur'),Z.length?el('ul',{class:'zayif'},Z.map(([n])=>el('li',{},el(tam?'span':'a',tam?{}:{href:'#konu/'+n},(n<76?n+'. ':'')+VERI.konu[n].ad)))):el('p',{class:'soluk'},'Şimdilik zorlandığı bir konu görünmüyor.'.replace('zorlandığı',tam?'zorlandığı':'zorlandığın'))),
    el('section',{class:'pano'},el('h3',{},'Sınavlar'),Object.keys(x.sinav).length?el('table',{class:'stab',html:'<thead><tr><th>Sınav</th><th>En iyi</th><th>Son</th><th>Deneme</th></tr></thead><tbody>'+Object.keys(x.sinav).sort().map(k=>'<tr><td>'+adS(k)+'</td><td>'+Kayit.enIyi(k,x)+'</td><td>'+x.sinav[k].at(-1).p+'</td><td>'+x.sinav[k].length+'</td></tr>').join('')+'</tbody>'}):el('p',{class:'soluk'},'Henüz sınav çözülmedi.'))),
    tam?el('details',{class:'pano'},el('summary',{},'Konu konu ayrıntı'),el('div',{class:'tabk'},el('table',{class:'stab',html:'<thead><tr><th>Konu</th><th>Video</th><th>Alıştırma</th><th>Yanlış</th></tr></thead><tbody>'+Object.keys(VERI.konu).map(n=>{const p=Kayit.konuP(n,x),y=VERI.konu[n].pratik.reduce((a,_,i)=>a+((x.soru['k'+n+'.'+i]||{}).y||0),0);return p.yz||y?'<tr><td>'+(n<76?n+'. ':'')+kac(VERI.konu[n].ad)+'</td><td>%'+yuzde(Math.min(1,x.izle[n]||0))+'</td><td>'+p.d+' / '+p.s+'</td><td>'+y+'</td></tr>':'';}).join('')+'</tbody>'}))):null);}
const indir=(ad,ic,tur)=>{const a=el('a',{href:URL.createObjectURL(new Blob([ic],{type:tur})),download:ad});document.body.append(a);a.click();a.remove();};
async function raporVer(x){const ad='python-'+x.ad.replace(/[^\wçğıöşüÇĞİÖŞÜ]+/g,'-')+'.json',ic=JSON.stringify({tur:'piton-rapor',s:1,o:x});try{const f=new File([ic],ad,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches){await navigator.share({files:[f],title:'Python çalışma raporum'});return;}}catch(e){if(e.name==='AbortError')return;}indir(ad,ic,'application/json');bildir('Rapor dosyası indirildi. Öğretmenine gönderebilirsin.');}
function gelisim(){const x=Kayit.o();return el('div',{},bas('Gelişimim',null,x.av+' '+x.ad+(x.sinif?', '+x.sinif:'')),raporEl(x),el('div',{class:'dugmeler'},el('button',{class:'dg ana',type:'button',onclick:()=>raporVer(x)},'Raporumu öğretmenime gönder'),el('button',{class:'dg bos',type:'button',onclick:()=>print()},'Yazdır')));}
/* ---- ayarlar ---- */
function ayarlar(){const x=Kayit.o();
  const tl=el('div',{class:'temalar',role:'radiogroup','aria-label':'Tema'},TEMA.map(([k,a])=>el('button',{type:'button',role:'radio','data-tema':k,'aria-checked':String(Kayit.v.tema===k),onclick:()=>{temaKur(k);$$('.temalar button').forEach(b=>b.setAttribute('aria-checked',b.dataset.tema===k));}},el('span',{class:'ton'},el('i'),el('i'),el('i')),el('b',{},a),el('code',{},'print("Aa")'))));
  return el('div',{},bas('Ayarlar'),el('section',{class:'pano'},el('h2',{},'Tema'),tl),
    el('section',{class:'pano'},el('h2',{},'Cevap verme biçimi'),el('p',{class:'soluk'},'Dokunarak seçersen kod parçalarını dizersin. Yazarak seçersen klavye kullanırsın. Her soruda değiştirebilirsin.'),modSec(()=>{},'x')),
    indirKart(1),
    el('section',{class:'pano'},el('h2',{},'Öğrenci'),el('p',{},x.av+' '+x.ad+(x.sinif?', '+x.sinif:'')),el('div',{class:'dugmeler'},el('a',{class:'dg bos',href:'#kisi'},'Öğrenci değiştir'),el('a',{class:'dg bos',href:'#ogretmen'},'Öğretmen sayfası'))),
    el('section',{class:'pano'},el('h2',{},'Hakkında'),el('p',{},'Bu uygulama 8 bölüm ve 75 konuluk Python Ders Kitabı\'ndan hazırlandı.'),el('p',{class:'soluk'},'Sesler yapay zekâ ile üretilmiştir (EMA Lightning, Apache-2.0). Python motoru: Skulpt.')));}
/* ---- öğretmen ---- */
let ogrGir=false;
function ogretmen(){
  const V=Kayit.v,kok=el('div',{});const geri=Kayit.o()?'ayarlar':'kisi';
  if(!ogrGir){const f=el('form',{class:'pano giris-f',onsubmit:e=>{e.preventDefault();if($('input',f).value===V.sifre){ogrGir=true;yonlen();}else{bildir('Şifre yanlış.');$('input',f).select();}}},el('label',{},'Öğretmen şifresi',el('input',{type:'password',autocomplete:'off'})),V.sifre==='1234'?el('p',{class:'soluk'},'İlk şifre 1234. Girdikten sonra değiştir.'):null,el('button',{class:'dg ana'},'Gir'));kok.append(bas('Öğretmen sayfası',geri),f);return kok;}
  const hep=()=>{const m=new Map();for(const x of [...V.gelen,...V.ogr]){const e=m.get(x.id);if(!e||x.d+x.y>=e.d+e.y)m.set(x.id,x);}return[...m.values()].sort((a,b)=>(a.sinif||'').localeCompare(b.sinif||'','tr')||a.ad.localeCompare(b.ad,'tr'));};
  const ay=el('div');
  const dos=el('input',{type:'file',accept:'.json,application/json',multiple:true,hidden:true,onchange:async()=>{let n=0;for(const f of dos.files){try{const j=JSON.parse(await f.text());const L=j.tur==='piton-rapor'?[j.o]:j.tur==='piton-sinif'?j.l:[];for(const o of L){if(!o||!o.id||!o.soru)continue;const t={id:String(o.id),ad:String(o.ad||'').slice(0,40),sinif:String(o.sinif||'').slice(0,10),no:String(o.no||'').slice(0,8),av:AVA.includes(o.av)?o.av:'🐸',kur:+o.kur||0,izle:o.izle||{},soru:o.soru,sinav:o.sinav||{},not:{},gun:o.gun||{},d:+o.d||0,y:+o.y||0};for(const k in t.sinav)if(!/^([1-8][KOZ]|G[1-5])$/.test(k)||!Array.isArray(t.sinav[k]))delete t.sinav[k];else t.sinav[k]=t.sinav[k].map(r=>({t:+r.t||0,sn:+r.sn||0,p:+r.p||0,c:[]}));V.gelen=V.gelen.filter(g=>g.id!==t.id);V.gelen.push(t);n++;}}catch(e){}}Kayit.hemen();bildir(n?n+' öğrenci raporu eklendi.':'Seçilen dosyalarda rapor bulunamadı.');yonlen();}});
  const L=hep();
  kok.append(bas('Öğretmen sayfası',geri,'Öğrenciler raporlarını Gelişimim sayfasından gönderir. Gelen dosyaları buraya ekle.'),dos,el('div',{class:'dugmeler'},el('button',{class:'dg ana',type:'button',onclick:()=>dos.click()},'Rapor dosyası ekle'),el('button',{class:'dg bos',type:'button',onclick:()=>{const S=[['Ad','Sınıf','No','Tamamlanan konu','İzlenen video','Doğru','Yanlış','Doğruluk %','Sınav sayısı','Sınav ortalaması','Çalışma (dk)','Genel ilerleme %'],...hep().map(x=>{const o=ozetVeri(x);return[x.ad,x.sinif,x.no,o.kt,o.vd,o.dogru,o.yanlis,o.oran,o.sinav,o.ort??'',Math.round(o.sn/60),yuzde(Kayit.genelP(x))];})];indir('python-sinif-raporu.csv','\ufeff'+S.map(r=>r.map(c=>{c=String(c??'');if(/^[=+\-@]/.test(c))c="'"+c;return '"'+c.replace(/"/g,'""')+'"';}).join(';')).join('\r\n'),'text/csv');}},'Excel için indir (CSV)'),el('button',{class:'dg bos',type:'button',onclick:()=>indir('python-sinif-yedek.json',JSON.stringify({tur:'piton-sinif',l:hep()}),'application/json')},'Yedek al')),
    el('div',{class:'pano tabk'},L.length?el('table',{class:'stab ogr'},el('thead',{},el('tr',{},['Öğrenci','Sınıf','İlerleme','Doğru','Yanlış','Sınav ort.',''].map(t=>el('th',{},t)))),el('tbody',{},L.map(x=>{const o=ozetVeri(x);return el('tr',{},el('td',{},x.av+' '+x.ad),el('td',{},x.sinif||''),el('td',{},'%'+yuzde(Kayit.genelP(x))),el('td',{},String(o.dogru)),el('td',{},String(o.yanlis)),el('td',{},o.ort===null?'–':String(o.ort)),el('td',{},el('button',{class:'dg kucuk',type:'button',onclick:()=>{ay.replaceChildren(el('h2',{class:'ara'},x.av+' '+x.ad),raporEl(x,1),silD(x));ay.scrollIntoView({behavior:'smooth'});}},'Aç')));}))):el('p',{class:'soluk'},'Henüz öğrenci yok.')),ay,
    el('form',{class:'pano giris-f',onsubmit:e=>{e.preventDefault();const s=$('#ys').value.trim();if(s.length<4)return bildir('Şifre en az 4 karakter olmalı.');V.sifre=s;Kayit.hemen();$('#ys').value='';bildir('Şifre değişti.');}},el('label',{},'Yeni öğretmen şifresi',el('input',{id:'ys',type:'password',autocomplete:'new-password'})),el('button',{class:'dg bos'},'Şifreyi değiştir')));
  function silD(x){let e=0;const b=el('button',{class:'dg tehlike',type:'button',onclick:()=>{if(!e++){b.textContent='Emin misin? Silmek için yeniden bas';return;}V.ogr=V.ogr.filter(o=>o.id!==x.id);V.gelen=V.gelen.filter(o=>o.id!==x.id);if(V.aktif===x.id)V.aktif=null;Kayit.hemen();yonlen();}},'Bu öğrencinin kaydını sil');return b;}
  return kok;
}
/* ---- çevrimdışı ---- */
let cevrim={durum:'bilinmiyor',n:0};
function indirKart(hep){
  if(location.protocol==='file:')return hep?el('section',{class:'pano'},el('h2',{},'İnternetsiz kullanım'),el('p',{},'Uygulama bilgisayarındaki klasörden açıldı. İnternet gerekmez.')):null;
  if(!('serviceWorker'in navigator))return null;if(cevrim.durum==='tamam'&&!hep)return null;
  const k=el('section',{class:'pano indirk'});const ciz=()=>{const T={bilinmiyor:'Denetleniyor…',yok:'Sesleri bir kez indir, sonra uygulama internetsiz çalışır ('+SESMB+' MB).',iniyor:'İndiriliyor: '+cevrim.n+' / '+SESDOSYA.length,tamam:'Hazır. Uygulama bu cihazda internetsiz çalışır.',hata:'İndirme yarım kaldı. Bağlantını kontrol edip yeniden dene.'}[cevrim.durum];
    k.replaceChildren(el('div',{},el('b',{},'📥 İnternetsiz kullanım'),el('p',{class:'soluk'},T)));if(['yok','hata'].includes(cevrim.durum))k.append(el('button',{class:'dg ana',type:'button',onclick:sesIndir},'İndir'));if(cevrim.durum==='iniyor')k.append(el('progress',{max:SESDOSYA.length,value:cevrim.n}));if(cevrim.durum==='tamam'&&!hep)k.remove();};
  k.ciz=ciz;ciz();k.classList.add('ck');return k;}
const cevCiz=()=>$$('.ck').forEach(k=>k.ciz());
async function cevBak(){if(!('caches'in window)||location.protocol==='file:')return;try{const c=await caches.open('piton-ses-'+SURUM);const v=await Promise.all(SESDOSYA.map(d=>c.match('ses/'+d+'.mp3')));cevrim.n=v.filter(Boolean).length;cevrim.durum=cevrim.n===SESDOSYA.length?'tamam':'yok';}catch(e){cevrim.durum='yok';}cevCiz();}
async function sesIndir(){cevrim.durum='iniyor';cevrim.n=0;cevCiz();try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist();const c=await caches.open('piton-ses-'+SURUM);for(const d of SESDOSYA){const y='ses/'+d+'.mp3';if(!await c.match(y)){const r=await fetch(y);if(!r.ok)throw 0;await c.put(y,r);}cevrim.n++;cevCiz();}cevrim.durum='tamam';bildir('Hazır! Artık internet olmadan da çalışabilirsin.');}catch(e){cevrim.durum='hata';}cevCiz();}
/* ---- video verisi bölüm bölüm yüklenir ---- */
const vBel={};window.VIDEO={};
function videoAl(b){return vBel[b]||(vBel[b]=new Promise((c,h)=>{const s=el('script',{src:'veri/video'+b+'.js?'+SURUM});s.onload=()=>c(VIDEO[b]);s.onerror=()=>{delete vBel[b];h();};document.head.append(s);}));}
/* ---- başlat ---- */
$('#nav').append(...[['dersler','Dersler','ders'],['sinavlar','Sınavlar','sinav'],['alan','Kod alanı','kod'],['gelisim','Gelişimim','gelisim'],['ayarlar','Ayarlar','ayar']].map(([h,t,i])=>el('a',{href:'#'+h,html:ikon(i)+'<span>'+t+'</span>'})));
temaKur(Kayit.v.tema);
addEventListener('hashchange',yonlen);addEventListener('beforeunload',e=>{if(sinavAcik){e.preventDefault();e.returnValue='';}});
yonlen();cevBak();
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
