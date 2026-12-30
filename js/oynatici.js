/* Ses dosyaları: çevrim içi/önbellekte dosyayı okuyup ilgili parçayı keser; dosyadan açılınca konumdan çalar */
const Ses=(()=>{
  const bel=new Map();let kisa=null;
  const yerel=location.protocol==='file:';
  async function parca(ad){ // ad: k3, o2, soru:12
    const x=SES[ad];if(!x)return null;const[d,b0,b1,t0,sure]=x,yol='ses/'+d+'.mp3';
    if(yerel)return{yol,t0,sure};
    if(!bel.has(d)){if(bel.size>2)bel.delete(bel.keys().next().value);bel.set(d,fetch(yol).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).catch(e=>{bel.delete(d);throw e;}));}
    const b=await bel.get(d);return{yol:URL.createObjectURL(new Blob([b.slice(b0,b1)],{type:'audio/mpeg'})),t0:0,sure,blob:true};
  }
  function sus(){if(kisa){kisa.pause();kisa=null;}}
  async function soyle(ad){sus();try{const p=await parca(ad);if(!p)return;const a=new Audio(p.yol);kisa=a;if(p.t0){a.currentTime=p.t0;}
    a.ontimeupdate=()=>{if(a.currentTime>=p.t0+p.sure-.02&&!p.blob)a.pause();};await a.play();return a;}catch(e){}}
  return{parca,soyle,sus,bitti:()=>!kisa||kisa.paused};
})();
const metinSes=s=>{const i=SORUSES[s];return i===undefined?null:'s'+i;};

class Oynatici{
  constructor(v,sesAd,o={}){
    this.v=v;this.o=o;this.t=0;this.hiz=o.hiz||1;this.alt=o.alt!==false;this.son=-1;this.oynuyor=false;this.enUzak=o.basla||0;
    this.el=el('div',{class:'vid'});
    this.perde=el('div',{class:'perde'});this.sahne=el('div',{class:'sahne'});this.altY=el('div',{class:'altyazi','aria-live':'off'});
    this.pit=el('div',{class:'pit',html:PITON});this.buyukD=el('button',{class:'buyukd','aria-label':'Videoyu oynat',html:ikon('oyna'),onclick:e=>{e.stopPropagation();this.gec();}});
    this.perde.append(this.sahne,this.pit,this.altY,this.buyukD);this.perde.addEventListener('click',()=>this.gec());
    this.bO=el('button',{class:'kb ana','aria-label':'Oynat ya da durdur',html:ikon('oyna'),onclick:()=>this.gec()});
    this.cub=el('input',{type:'range',min:0,max:v.sure,step:.1,value:0,'aria-label':'Video konumu'});this.cub.addEventListener('input',()=>this.git(+this.cub.value));
    this.sureY=el('span',{class:'sure'});
    this.bH=el('button',{class:'kb yaz',title:'Hız','aria-label':'Oynatma hızı',onclick:()=>{const h=[.8,1,1.25,1.5];this.hiz=h[(h.indexOf(this.hiz)+1)%4];this.hizla();}});
    this.bA=el('button',{class:'kb yaz','aria-label':'Alt yazı',title:'Alt yazı','aria-pressed':String(this.alt),onclick:()=>{this.alt=!this.alt;this.bA.setAttribute('aria-pressed',this.alt);this.el.classList.toggle('altsiz',!this.alt);}},'Yazı');
    this.bB=el('button',{class:'kb','aria-label':'Tam ekran',title:'Tam ekran',html:ikon('buyut'),onclick:()=>this.tam()});
    this.el.append(this.perde,el('div',{class:'kumanda'},this.bO,el('button',{class:'kb','aria-label':'10 saniye geri',title:'10 saniye geri',html:ikon('geri'),onclick:()=>this.git(this.t-10)}),this.cub,this.sureY,this.bH,this.bA,this.bB));
    this.a=new Audio();this.a.preload='auto';this.a.preservesPitch=true;this.ofs=0;this.sesVar=false;
    this.hizla();this.ciz(0);
    this.sesHaz=Ses.parca(sesAd).then(p=>{if(!p||this.kapali)return;this.a.src=p.yol;this.ofs=p.t0;this.sesVar=true;this.p=p;}).catch(()=>{this.sesVar=false;if(!this.kapali)this.uyar();});
    this.a.addEventListener('error',()=>{if(!this.kapali&&this.a.src){this.sesVar=false;this.uyar();}});
    this.tus=e=>{if(!this.el.isConnected)return;if(e.key==='Escape')this.tam(false);if(/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName))return;if(e.key===' '){e.preventDefault();this.gec();}};document.addEventListener('keydown',this.tus);
  }
  uyar(){this.o.uyari&&this.o.uyari('Ses yüklenemedi. Video alt yazıyla sürüyor. İnternete bağlanıp sesleri bir kez indir.');}
  hizla(){this.bH.textContent=String(this.hiz).replace('.',',')+'x';if(this.a)this.a.playbackRate=this.hiz;}
  async gec(){this.oynuyor?this.dur():await this.oyna();}
  async oyna(){Ses.sus();if(this.t>=this.v.sure-.2)this.git(0);this.oynuyor=true;this.el.classList.add('oynuyor','basladi');this.bO.innerHTML=ikon('dur');
    await this.sesHaz;if(!this.oynuyor)return;
    if(this.sesVar){try{this.a.playbackRate=this.hiz;const h=this.ofs+this.t;if(Math.abs(this.a.currentTime-h)>.15)this.a.currentTime=h;await this.a.play();}catch(e){this.sesVar=false;}}
    this.onc=performance.now();cancelAnimationFrame(this.raf);const d=()=>{if(!this.oynuyor)return;const n=performance.now();
      if(this.sesVar&&!this.a.paused)this.t=Math.max(0,this.a.currentTime-this.ofs);else if(!this.sesVar||this.a.ended)this.t+=(n-this.onc)/1000*this.hiz;this.onc=n;
      if(this.t>=this.v.sure){this.t=this.v.sure;this.ciz(this.t);this.dur();this.bit();return;}
      this.ciz(this.t);this.raf=requestAnimationFrame(d);};d();}
  dur(){this.oynuyor=false;this.a.pause();this.el.classList.remove('oynuyor');this.pit.classList.remove('konus');this.bO.innerHTML=ikon('oyna');cancelAnimationFrame(this.raf);this.o.ilerle&&this.o.ilerle(this.enUzak/this.v.sure);}
  bit(){this.enUzak=this.v.sure;this.o.ilerle&&this.o.ilerle(1);this.o.bitince&&this.o.bitince();this.tam(false);}
  git(t){this.el.classList.add('basladi');this.t=Math.max(0,Math.min(this.v.sure,t));if(this.sesVar)this.a.currentTime=this.ofs+this.t;this.ciz(this.t);}
  tam(d){const h=d===undefined?!this.el.classList.contains('tamekran'):d;this.el.classList.toggle('tamekran',h);document.body.classList.toggle('kilit',h);
    if(h&&this.el.requestFullscreen)this.el.requestFullscreen().catch(()=>{});else if(!h&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    if(h&&!this.fs){this.fs=()=>{if(!document.fullscreenElement)this.tam(false);};document.addEventListener('fullscreenchange',this.fs);}}
  yok(){this.kapali=true;this.dur();this.a.removeAttribute('src');this.a.load();if(this.p&&this.p.blob)URL.revokeObjectURL(this.p.yol);document.removeEventListener('keydown',this.tus);if(this.fs)document.removeEventListener('fullscreenchange',this.fs);this.tam(false);}
  ciz(t){
    if(t>this.enUzak&&this.oynuyor)this.enUzak=t;
    if(this.oynuyor&&performance.now()-(this.kay||0)>8000){this.kay=performance.now();this.o.ilerle&&this.o.ilerle(this.enUzak/this.v.sure);}
    this.cub.value=t;this.cub.style.setProperty('--o',t/this.v.sure*100+'%');this.sureY.textContent=dk(t)+' / '+dk(this.v.sure);
    const S=this.v.sc;let i=S.length-1;while(i>0&&S[i].t0>t+.01)i--;
    if(i!==this.si){this.si=i;this.oi=-2;this.kur(S[i]);}
    const O=S[i].ol;let j=O.length-1;while(j>=0&&O[j].t>t+.01)j--;
    if(j!==this.oi){this.oi=j;this.gun(j);const o=O[j];const tek=!['kod','sekil','resim','tablo'].includes(S[i].tip);if(tek)this.altY.innerHTML='';else if(o&&o.s!==undefined)this.altY.innerHTML='<span>'+mdi(o.s)+'</span>';}
    const o=O[j];this.pit.classList.toggle('konus',!!(this.oynuyor&&o&&o.d&&t<o.t+o.d));
  }
  kur(s){
    const k=this.sahne;k.className='sahne s-'+s.tip+(s.kart&&s.kart.length>4?' cok':'');k.innerHTML='';this.pit.className='pit p-'+s.tip;this.s=s;
    const T=(c,h)=>k.append(el('div',{class:c,html:h}));
    if(s.tip==='bolum')T('dev','<div class="em">'+s.simge+'</div><h2>'+s.n+'. Bölüm</h2><h3>'+kac(s.ad)+'</h3>');
    else if(s.tip==='baslik')T('dev',(s.n?'<div class="no">'+s.n+'</div>':'')+'<h2>'+kac(s.ad)+'</h2>');
    else if(['hayat','metin','hap','dikkat','sira','son','pin'].includes(s.tip)){const b={hayat:'🌍 Hayattan',hap:'💊 Hap bilgi',dikkat:s.sik?'⚠️ En sık yapılan hata':'⚠️ Dikkat',sira:'✏️ Sıra sende',pin:'📌 Aklında kalsın'}[s.tip];
      T('balon',(b?'<h4>'+b+'</h4>':'')+s.ol.map(o=>'<p>'+mdi(s.tip==='sira'?o.s.replace(/^\*\*Sıra sende:\*\*\s*/,''):o.s)+'</p>').join(''));}
    else if(s.tip==='liste')T('balon liste','<ol>'+s.sat.map(x=>'<li>'+mdi(x)+'</li>').join('')+'</ol>');
    else if(s.tip==='sekil')T('sekil'+(s.ok?' ok':''),'<h3>'+kac(s.bas)+'</h3><div class="kartlar">'+s.kart.map(c=>'<div class="kart"><span class="em">'+c[0]+'</span><b>'+kac(c[1])+'</b><small>'+kac(c[2])+'</small></div>').join('')+'</div>');
    else if(s.tip==='resim')k.append(el('img',{class:'resim',src:'gorsel/'+s.ad+'.webp',alt:s.ol.map(o=>o.s).join(' ')}));
    else if(s.tip==='tablo')T('tabk','<table>'+(s.rows[0].some(x=>x)?'<thead><tr>'+s.rows[0].map(x=>'<th>'+kac(x)+'</th>').join('')+'</tr></thead>':'')+'<tbody>'+s.rows.slice(1).map(r=>'<tr>'+r.map((x,i)=>'<td>'+(/[=()\[\]{}"_%+*#]|^\W+$/.test(x)||i===0&&/^[a-z., ]+$/.test(x)?'<code>'+kac(x)+'</code>':kac(x))+'</td>').join('')+'</tr>').join('')+'</tbody></table>');
    else if(s.tip==='kod'){
      this.uz=s.kod.split('\n').length;
      const kd=el('div',{class:'kodp'+(this.uz>16?' uzun':'')});if(s.bas)kd.append(el('div',{class:'kbas'},s.bas));
      const l=el('div',{class:'kl'});s.kod.split('\n').forEach((x,i)=>l.append(el('div',{class:'ks',html:'<em>'+(i+1)+'</em><span>'+(boya(x)||' ')+'</span>'})));kd.append(l);
      this.kl=l;this.ks=$$('.ks',l);k.append(kd);
      if(s.uc){this.kut=el('div',{class:'kutular'});this.uc=el('div',{class:'uc'});const kp=el('div',{class:'kutup'},el('h5',{},'Kutular'),this.kut);k.append(el('div',{class:'yanp'},kp,el('div',{class:'ucp'},el('h5',{},'Ekran'),this.uc)));this.kp=kp;kp.hidden=!s.ol.some(o=>o.v&&(Object.keys(o.v.g||{}).length||o.v.l));
        this.kb={};}
    }
  }
  gun(j){
    const s=this.s,k=this.sahne;
    if(s.tip==='kod')return this.gunKod(j);
    const goster=(l,f)=>l.forEach((e,i)=>{e.classList.toggle('gor',i<=f);e.classList.toggle('simdi',i===f);});
    if(['hayat','metin','hap','dikkat','sira','son','pin'].includes(s.tip))goster($$('.balon p',k),j);
    else if(s.tip==='liste')goster($$('li',k),j);
    else if(s.tip==='sekil')goster($$('.kart',k),j-1);
    else if(s.tip==='tablo'){goster($$('tbody tr',k),j);const r=$$('tbody tr',k)[j],p=$('.tabk',k);if(r&&p)p.scrollTop=r.offsetTop-p.clientHeight/2;}
  }
  gunKod(j){
    const s=this.s,O=s.ol,o=O[j]||{l:0},gor=new Set();let v=null,c=0;
    for(let i=0;i<=j;i++){const x=O[i];if(x.l>0)gor.add(x.l);(x.y||[]).forEach(y=>gor.add(y));if(x.v)v=x.v;if(x.c!==undefined)c=x.c;}
    this.ks.forEach((e,i)=>{const n=i+1;e.className='ks'+(gor.has(n)?' gor':'')+(o.l===n?' et':(o.y||[]).includes(n)?' yor':'')+(o.at&&(s.atl||[]).includes(n)?' atla':'')+(o.k!==undefined&&o.l===n?(o.k?' dogru':' yanlis'):'');});
    if(j<0)this.ks.forEach(e=>e.classList.add('on'));
    const a=this.ks[(o.l>0?o.l:0)-1];if(a){const kl=this.kl;kl.scrollTop=a.offsetTop-kl.offsetTop-kl.clientHeight/2+a.offsetHeight/2;}else if(j<1)this.kl.scrollTop=0;
    if(!s.uc)return;
    const tir=q=>q.replace(/^'([^"]*)'$/,'"$1"');const yeni={};const ekle=(t,on)=>{for(const n in t)yeni[on+n]=[n,t[n],on];};
    if(v){ekle(v.g||{},'');if(v.l&&v.f)ekle(v.l,v.f+'()·');}
    for(const n in this.kb)if(!yeni[n]){this.kb[n].e.remove();delete this.kb[n];}
    for(const n in yeni){const[ad,[tur,d],on]=yeni[n],im=JSON.stringify(d);let x=this.kb[n];if(x&&x.im===im)continue;
      const ic=['list','tuple','set'].includes(tur)?'<span class="tren">'+d.map((q,i)=>'<i>'+kac(tir(q))+(tur!=='set'?'<sub>'+i+'</sub>':'')+'</i>').join('')+(d.length?'':'<i class="bos">boş</i>')+'</span>':tur==='dict'?'<span class="tren">'+d.map(q=>'<i><u>'+kac(tir(q[0]))+'</u>'+kac(tir(q[1]))+'</i>').join('')+'</span>':'<span class="dg">'+kac(tur==='str'?tir(d):d)+'</span>';
      const e=el('div',{class:'kutu t-'+tur+(on?' yerel':''),html:'<b>'+kac((on||'')+ad)+'</b>'+ic+'<small>'+({str:'metin',int:'tam sayı',float:'ondalıklı',bool:'doğru/yanlış',list:'liste',tuple:'demet',set:'küme',dict:'sözlük',date:'tarih'}[tur]||tur)+'</small>'});
      e.classList.add('zip');if(x)x.e.replaceWith(e);else this.kut.append(e);this.kb[n]={e,im};const q=e.offsetTop-this.kut.offsetTop;if(q+e.offsetHeight>this.kp.scrollTop+this.kp.clientHeight-20||q<this.kp.scrollTop)this.kp.scrollTop=q;}
    this.uc.innerHTML=s.uc.slice(0,c).map(([t,x])=>t==='g'?'<b class="gi">'+kac(x)+'</b>':kac(x)).join('')+'<i class="imlec"></i>';this.uc.scrollTop=1e6;
  }
}
