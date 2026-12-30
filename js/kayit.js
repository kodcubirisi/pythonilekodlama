/* Öğrenci kayıtları: yalnızca bu cihazda, tarayıcı belleğinde tutulur */
const Kayit=(()=>{
  const AN='piton-ders-v1';let v={ogr:[],aktif:null,sifre:'1234',mod:matchMedia('(pointer:coarse)').matches?'dok':'yaz',tema:'defter',ses:1,gelen:[]};
  try{const o=JSON.parse(localStorage.getItem(AN));if(o)v={...v,...o};}catch(e){}
  let zm=0;const yaz=()=>{clearTimeout(zm);zm=setTimeout(hemen,250);};
  const hemen=()=>{try{localStorage.setItem(AN,JSON.stringify(v));}catch(e){window.bildir&&bildir('Kayıt yapılamadı. Tarayıcının belleği kapalı ya da dolu olabilir.');}};
  addEventListener('pagehide',hemen);
  const o=()=>v.ogr.find(x=>x.id===v.aktif);
  const gunK=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
  let son=Date.now();setInterval(()=>{const n=Date.now(),f=(n-son)/1000;son=n;const x=o();if(!x||document.hidden||f>40||n-(window._dokun||n)>120000)return;const g=gunK();x.gun[g]=(x.gun[g]||0)+f;yaz();},10000);
  ['pointerdown','keydown','scroll'].forEach(e=>addEventListener(e,()=>{window._dokun=Date.now();},{passive:true,capture:true}));window._dokun=Date.now();
  return{v,o,yaz,hemen,gunK,
    mod(m){if(m){v.mod=m;yaz();}return v.mod;},
    ekle(ad,sinif,no,av){const x={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),ad,sinif,no,av,kur:Date.now(),izle:{},soru:{},sinav:{},not:{},gun:{},son:null,d:0,y:0};v.ogr.push(x);v.aktif=x.id;hemen();return x;},
    izle(k,o_){const x=o();if(!x)return;x.izle[k]=Math.max(x.izle[k]||0,Math.round(o_*100)/100);x.son={t:'konu',k};yaz();},
    /* soru kimliği: k3.2 , a1.0 , h1.3 */
    soru(k,iyi,den){const x=o();if(!x)return;const s=x.soru[k]||(x.soru[k]={d:0,y:0});if(iyi){s.d=1;if(s.ilk===undefined)s.ilk=den===1?1:0;x.d++;}else{s.y++;x.y++;if(s.ilk===undefined)s.ilk=0;}s.t=Date.now();yaz();},
    gordu(k){const x=o();if(!x)return;const s=x.soru[k]||(x.soru[k]={d:0,y:0});s.g=1;yaz();},
    sinav(k,r){const x=o();if(!x)return;(x.sinav[k]||(x.sinav[k]=[])).push(r);yaz();},
    konuP(n,x=o()){const K=VERI.konu[n],s=K.pratik.length;let d=0;for(let i=0;i<s;i++)if(x&&x.soru['k'+n+'.'+i]&&x.soru['k'+n+'.'+i].d)d++;const iz=x?Math.min(1,(x.izle[n]||0)/.9):0;return{iz,d,s,yz:(iz+(s?d/s:1))/2};},
    enIyi(k,x=o()){const a=x&&x.sinav[k];return a&&a.length?Math.max(...a.map(r=>r.p)):null;},
    bolP(b,x=o()){const B=VERI.bol[b];let t=0,n=0;for(const k of B.konular){t+=Kayit.konuP(k,x).yz;n++;}for(const[h,L]of[['a',B.atolye],['h',B.hata]]){n++;let d=0;L.forEach((_,i)=>{const s=x&&x.soru[h+b+'.'+i];if(s&&s.d)d++;});t+=d/L.length;}['K','O','Z'].forEach(z=>{n++;const p=Kayit.enIyi(b+z,x);if(p!==null)t+=Math.min(1,p/50);});return t/n;},
    genelP(x=o()){let t=0;for(let b=1;b<=8;b++)t+=Kayit.bolP(b,x);return t/8;},
    seri(x=o()){if(!x)return 0;let n=0;const d=new Date();if(!x.gun[gunK()])d.setDate(d.getDate()-1);for(;;){const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if((x.gun[k]||0)<30)break;n++;d.setDate(d.getDate()-1);}return n;},
    sure:x=>Object.values(x.gun).reduce((a,b)=>a+b,0),
  };
})();
