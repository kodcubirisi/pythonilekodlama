/* Cevap denetimi: öğrencinin programını örnek çözümle aynı girişlerle çalıştırır, sonuçları karşılaştırır */
const Denetim=(()=>{
  const kucuk=s=>s.replace(/İ/g,'i').replace(/I/g,'ı').toLocaleLowerCase('tr');
  const sadeH=(s,h)=>(h?s:kucuk(s)).replace(/[.,:;!?'"“”’=\-–_()\[\]{}|]/g,' ').replace(/\s+/g,' ').trim();
  const sade=s=>sadeH(s);
  const satirli=s=>s.split('\n').map(x=>x.trimEnd()).join('\n').trim();
  const sayilar=s=>(s.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
  async function sessiz(kod,gir,ek){
    let c='',i=0;const rast=ek&&ek.rast;Motor.sifirla();
    const r=await Motor.calistir(kod,{sinirMs:rast?2500:3000,sinirHarf:20000,cikti:(s,t)=>{if(t==='c')c+=s;},
      girdi:()=>i<gir.length?gir[i++]:rast?(i++<400?String(((i-gir.length-1)%100)+1):null):null});
    return{c,h:r.hata,kalan:gir.length-i};
  }
  const sirada=(a,b,es)=>{let j=0;for(const x of a){while(j<b.length&&!es(x,b[j]))j++;if(j>=b.length)return false;j++;}return true;};
  const ayniSayi=(a,b)=>Math.abs(a-b)<=0.0101;
  function benzer(model,ogr,q,gir){
    if(satirli(model)===satirli(ogr))return 2;
    if(!/[\p{L}\d]/u.test(model)||q.ek&&q.ek.tam||/^\s*\*/m.test(model))return 0;
    const h=/\.(upper|lower|title|capitalize)\(/.test(q.coz)||q.ek&&q.ek.kati;
    if(sadeH(model,h)===sadeH(ogr,h))return 2;if(q.ek&&q.ek.kati)return 0;
    if(h){const g0=new Set(gir.flatMap(x=>x.split(/\s+/)));const mt=sadeH(model,1).split(' ').filter(x=>g0.size&&[...g0].some(y=>kucuk(y)===kucuk(x)));if(!mt.every(x=>sadeH(ogr,1).split(' ').includes(x)))return 0;}
    if(!sirada(sayilar(model),sayilar(ogr),ayniSayi))return 0;
    const tf=s=>s.match(/\b(True|False)\b/g)||[];if(tf(model).join()!==tf(ogr).join())return 0;
    const M=' '+sade(model)+' ',O=' '+sade(ogr)+' ';
    const tir=(q.s.match(/[“"]([^”"]+)[”"]/g)||[]).map(x=>sade(x.replace(/\*\*/g,''))).filter(x=>x&&!/^\d+$/.test(x));
    for(const t of tir)if(M.includes(' '+t+' ')!==O.includes(' '+t+' ')&&!(O.includes(' '+t+' ')&&tir.some(u=>u!==t&&u.includes(t))))return 0;
    const g=new Set(gir.flatMap(x=>sade(x).split(' ')).filter(x=>x&&!/^\d/.test(x)));
    const mk=M.trim().split(' '),ok=O.trim().split(' ');
    const gerek=gir.length?mk.filter(x=>g.has(x)):mk.filter(x=>!/^\d/.test(x));
    if(!sirada(gerek,ok,(a,b)=>a===b))return 0;
    return 1;
  }
  const imza=(s,gir)=>{const g=new Set(gir.map(sade));return sade(s).replace(/-?\d+(?:[. ]\d+)?/g,'#').split(' ').filter(x=>!g.has(x)).join(' ');};
  /* Sonuç: {tam:0..1, mesaj} */
  async function kod(q,cevap){
    const ek=q.ek||{},K=Motor.duzelt(cevap),yorumsuz=K.replace(/#.*$/gm,'');
    if(!yorumsuz.trim())return{tam:0,mesaj:'Henüz kod yazmadın.'};
    const ts=ek.ts?'\n'+ek.ts:'';
    let ilk=await sessiz(K,q.gir[0]||[],ek);
    if(ilk.h)return{tam:0,mesaj:(ilk.h.satir?ilk.h.satir+'. satır: ':'')+ilk.h.tr,hata:ilk.h};
    for(const p of ek.re||[])if(!new RegExp(p).test(K))return{tam:.3,mesaj:kural(p)};
    for(const p of ek.yok||[])if(new RegExp(p).test(yorumsuz))return{tam:.3,mesaj:'Program çalışıyor ama soruda yasaklanan komutu kullandın. Kendin çözmeyi dene.'};
    if(ek.rast)return ilk.c.trim()?{tam:1,mesaj:'Program çalışıyor.'}:{tam:.2,mesaj:'Program ekrana bir şey yazmadı.'};
    if(ek.ser){
      const S=ilk.c.split('\n').filter(x=>x.trim());
      if(ek.satir&&S.length<ek.satir)return{tam:.3,mesaj:ek.satir>1?'Ekranda en az '+ek.satir+' satır görünmeli.':'Program ekrana bir şey yazmadı.'};
      if(ek.tekrar){const n={};let en=0;for(const w of ilk.c.split(/\s+/).filter(Boolean))en=Math.max(en,n[w]=(n[w]||0)+1);if(en!==ek.tekrar)return{tam:.3,mesaj:'Adın '+ek.tekrar+' kere görünmeli. Şu an '+en+' kere görünüyor.'};}
      return{tam:1,mesaj:'Program çalışıyor.'};
    }
    let gecen=0,ilkFark=null;const m=[],o=[],G=q.gir.length?q.gir:[[]];
    for(const g of G){
      const a=await sessiz(q.coz+ts,g,ek),b=await sessiz(K+ts,g,ek);
      m.push(imza(a.c,g));o.push(imza(b.c,g));
      const iyi=!b.h&&benzer(a.c,b.c,q,g);
      if(iyi)gecen++;else if(!ilkFark)ilkFark={g,bek:a.c,gel:b.h?'❌ '+b.h.tr:b.c};
    }
    Motor.sifirla();
    if(gecen===G.length){
      for(let i=0;i<m.length;i++)for(let j=i+1;j<m.length;j++)if((m[i]===m[j])!==(o[i]===o[j])&&m[i]!==m[j])
        return{tam:.5,mesaj:'Farklı girişlerde aynı sonucu yazıyorsun. Koşullarını kontrol et.',fark:{g:G[j],bek:null,gel:null}};
      return{tam:1,mesaj:G.length>1?G.length+' farklı girişle denendi, hepsi doğru.':'Sonuç doğru.'};
    }
    return{tam:gecen?.5:.2,mesaj:gecen?'Program bazı girişlerde doğru, bazılarında yanlış sonuç veriyor.':'Program çalışıyor ama sonuç beklenenden farklı.',fark:ilkFark};
  }
  function kural(p){
    const t=p.replace(/\\b|\\s\*|\\s\+|\\|\[\^\]\*?/g,' ').replace(/\(\?.*?\)/g,'').replace(/\s+/g,' ').trim();
    const o={'#':'Bir yorum satırı (#) eklemelisin.','for for':'İç içe iki for döngüsü kullanmalısın.','f["\']':'f-string kullanmalısın. Tırnağın önüne f koy.'};
    if(o[t])return o[t];
    const a=t.replace(/[()\[\]]+$/,'').split('|')[0].trim();
    if(/^def \w/.test(a))return'Fonksiyonun adı '+/def (\w+)/.exec(a)[1]+' olmalı. Yazımını kontrol et.';
    if(/^print/.test(a))return'Soruda istenen print komutunu kontrol et. Metin tırnaklı, sayı tırnaksız olmalı.';
    if(/=$/.test(a)&&/^[a-z]/.test(a))return'Değişkenin adı '+a.replace(/\s*=$/,'')+' olmalı.';
    return'Program çalışıyor ama soruda istenen '+a+' kısmını kullanmadın.';
  }
  const cikti=(a,b)=>{const n=s=>satirli(s).split('\n').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean).join('\n');return n(a)===n(b);};
  return{kod,cikti,sessiz,sade,satirli};
})();
