/* Alıştırma ve sınav soruları. Her soru dokunarak ya da yazarak çözülebilir. */
const PARCA=[['⇥','sag','Girintiyi artır'],['⇤','sol','Girintiyi azalt'],['print()','print(|)'],['" "','"|"'],['input()','input("|")'],['int(input())','int(input("|"))'],['( )','(|)'],[':',':'],['=',' = '],[',',', '],['+',' + '],['-',' - '],['*',' * '],['/',' / '],['//',' // '],['%',' % '],['**',' ** '],['==',' == '],['!=',' != '],['>',' > '],['<',' < '],['>=',' >= '],['<=',' <= '],['if','if |:'],['elif','elif |:'],['else','else:'],['and',' and '],['or',' or '],['for','for i in range(|):'],['while','while |:'],['+=',' += '],['break','break'],['continue','continue'],['[ ]','[|]'],['{ }','{|}'],['.append()','.append(|)'],['len()','len(|)'],['def','def |():'],['return','return '],['f" "','f"|"'],['float()','float(|)'],['str()','str(|)'],['round()','round(|, 2)'],['try','try:'],['except','except ValueError:'],['import','import '],['#','# ']];
function editorYap(ilk='',o={}){
  const ta=el('textarea',{class:'yz',spellcheck:'false',autocapitalize:'off',autocorrect:'off',autocomplete:'off',wrap:'off','aria-label':o.ad||'Kod yazma alanı',placeholder:o.yer||'Kodunu buraya yaz'});
  const pr=el('pre',{class:'gz','aria-hidden':'true'}),no=el('div',{class:'nolar','aria-hidden':'true'});ta.value=ilk;
  const gun=()=>{const v=ta.value;pr.innerHTML=boya(v)+'\n';const n=v.split('\n').length;no.innerHTML=Array.from({length:Math.max(n,o.en||4)},(_,i)=>'<i>'+(i+1)+'</i>').join('');ta.style.height=pr.style.minHeight=Math.max(n,o.en||4)*1.6+1.4+'em';o.degis&&o.degis(v);};
  const koy=(a,b,s,e)=>{ta.focus({preventScroll:true});ta.setSelectionRange(s??ta.selectionStart,e??ta.selectionEnd);if(!document.execCommand('insertText',false,a)){const x=ta.selectionStart;ta.setRangeText(a,ta.selectionStart,ta.selectionEnd,'end');}if(b!==undefined){const p=ta.selectionStart-b;ta.setSelectionRange(p,p);}gun();};
  const satirBas=()=>ta.value.lastIndexOf('\n',ta.selectionStart-1)+1;
  const girinti=y=>{const b=satirBas(),p=ta.selectionStart;const l=/^ */.exec(ta.value.slice(b))[0].length;if(y>0){ta.setRangeText('    ',b,b);ta.setSelectionRange(p+4,p+4);}else if(l){const k=Math.min(4,l);ta.setRangeText('',b,b+k);ta.setSelectionRange(Math.max(b,p-k),Math.max(b,p-k));}gun();ta.focus({preventScroll:true});};
  ta.addEventListener('input',()=>{const p=ta.selectionStart,d=ta.value.replace(/[“”„]/g,'"').replace(/[‘’]/g,"'");if(d!==ta.value){ta.value=d;ta.setSelectionRange(p,p);}gun();});
  ta.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();girinti(e.shiftKey?-1:1);}
    else if(e.key==='Enter'&&!e.isComposing){e.preventDefault();if(e.ctrlKey&&o.calistir)return o.calistir();const l=ta.value.slice(satirBas(),ta.selectionStart);koy('\n'+/^ */.exec(l)[0]+(/:\s*(#.*)?$/.test(l)?'    ':/^\s*(break|continue|return\b.*)$/.test(l)?'':''));}
    else if(e.key==='Backspace'&&ta.selectionStart===ta.selectionEnd){const l=ta.value.slice(satirBas(),ta.selectionStart);if(l&&/^ +$/.test(l)&&l.length%4===0){e.preventDefault();girinti(-1);}}});
  ta.addEventListener('scroll',()=>{pr.scrollLeft=ta.scrollLeft;});
  const cub=el('div',{class:'parcalar',role:'toolbar','aria-label':'Kod parçaları'},PARCA.map(p=>el('button',{type:'button',title:p[2]||p[0],onmousedown:e=>e.preventDefault(),onclick:()=>{if(p[1]==='sag')return girinti(1);if(p[1]==='sol')return girinti(-1);const i=p[1].indexOf('|');koy(p[1].replace('|',''),i<0?undefined:p[1].length-1-i);}},p[0])));
  const kok=el('div',{class:'editor'},cub,el('div',{class:'yazialan'},no,el('div',{class:'ust'},pr,ta)));gun();
  return{el:kok,deger:()=>ta.value,ayarla:v=>{ta.value=v;gun();},odak:()=>ta.focus()};
}
function terminalYap(o={}){
  const ek=el('div',{class:'term',role:'log','aria-label':'Ekran çıktısı'}),kap=el('div',{class:'kaplumbaga',id:'kap'+Math.random().toString(36).slice(2)}),b=el('div',{class:'termk'},ek,kap);kap.hidden=true;
  let bek=null;
  async function calistir(kod,ornek=[]){
    ek.innerHTML='';let son=null,i=0;const gor=[];kap.hidden=!/turtle/.test(kod);
    b.classList.add('calis');
    const yaz=(s,t)=>{if(!son||son.t!==t){son=el('span',{class:'t-'+t});son.t=t;ek.append(son);}son.append(s);ek.scrollTop=ek.scrollHeight;};
    const r=await Motor.calistir(kod,{tuval:kap.hidden?null:kap,sinirMs:20000,cikti:yaz,girdi:()=>new Promise(c=>{
      const g=el('input',{class:'giris',autocomplete:'off',autocapitalize:'off','aria-label':'Programa cevap yaz',enterkeyhint:'send'});
      const h=ornek[i++];const bit=v=>{f.remove();bek=null;c(v);};bek=()=>bit(null);
      const f=el('form',{class:'girisf',onsubmit:e=>{e.preventDefault();bit(g.value);}},g,el('button',{class:'dg kucuk'},'Gönder'),h!==undefined?el('button',{type:'button',class:'dg kucuk bos',onclick:()=>bit(h)},'Örnek: '+h):null);
      ek.append(f);ek.scrollTop=ek.scrollHeight;son=null;if(matchMedia('(pointer:fine)').matches)g.focus();else g.focus({preventScroll:true});})});
    b.classList.remove('calis');bek=null;
    if(r.hata&&r.hata.tur!=='Durdu'){ek.append(el('div',{class:'hatak',html:'<b>'+(r.hata.satir?r.hata.satir+'. satır: ':'')+kac(r.hata.tr)+'</b>'+(r.hata.tur!=='Sonsuz'?'<small>'+kac(r.hata.tur+': '+r.hata.mesaj)+'</small>':'')}));}
    else if(r.hata)ek.append(el('div',{class:'hatak'},'Program durduruldu.'));
    else if(!ek.textContent.trim()&&kap.hidden)ek.append(el('i',{class:'soluk'},'Program çalıştı ama ekrana bir şey yazmadı.'));
    ek.scrollTop=ek.scrollHeight;return r;
  }
  return{el:b,calistir,dur(){Motor.durdur();bek&&bek();},bosalt(m){ek.innerHTML=m?'<i class="soluk">'+m+'</i>':'';}};
}
function calisDugme(term,al,ornek,o={}){
  let c=false;const d=el('button',{class:'dg calistir',type:'button'},'▶ Çalıştır');
  d.onclick=async()=>{if(c){term.dur();return;}c=true;d.textContent='■ Durdur';try{await term.calistir(al(),ornek);}finally{c=false;d.textContent='▶ Çalıştır';o.sonra&&o.sonra();}};return d;
}
/* ---- kodu dokunarak kurma ---- */
const yorumAt=k=>k.split('\n').map(l=>l.replace(/^((?:[^#"']|"[^"]*"|'[^']*')*)#.*$/,'$1').trimEnd()).filter(l=>l.trim());
const simge=l=>l.trim().match(/f?"[^"]*"|f?'[^']*'|\.?[A-Za-z_çğıöşü][\wçğıöşü]*\(|\.[A-Za-z_]\w*|[A-Za-z_çğıöşü][\wçğıöşü]*|\d+(?:\.\d+)?|\*\*|\/\/|[=!<>+\-*\/%]=|[^\s]/g)||[];
const birles=a=>{let s='';a.forEach((x,i)=>{const o=a[i-1];const bos=i&&!/^[,):\]}.]/.test(x)&&!(o&&/[(\[{]$/.test(o))&&!(x==='['&&/[\w\])]$/.test(o)&&!ANAHTAR.has(o))&&!(x==='('&&/\w$/.test(o)&&!ANAHTAR.has(o))&&!(o==='-'&&(i===1||/^[=,:]$|[(\[{]$/.test(a[i-2])||ANAHTAR.has(a[i-2])));s+=(bos?' ':'')+x;});return s;};
const CELD={'print(':'input(','input(':'print(','int(':'str(','==':'=','=':'==','//':'/','%':'//','**':'*','+':'-','for':'while','if':'for','len(':'sum(','.append(':'.remove(','return':'print('};
function celdSatir(L){for(const l of L){if(/^\s*(if|while|elif)\b.*==/.test(l))return l.replace('==','=');}for(const l of L){if(/^\s*(if|for|while|def)\b.*:$/.test(l))return l.slice(0,-1);}for(const l of L){if(l.includes('int(input'))return l.replace(/int\((input\(.*?\))\)/,'$1');}for(const l of L){if(l.includes('//'))return l.replace('//','/');if(l.includes('+='))return l.replace('+=','=');}for(const l of L)if(/print\(/.test(l))return l.replace('print(','Print(');return null;}
function parcaKur(coz,o={}){
  const L=o.yorum?coz.split('\n').filter(l=>l.trim()):yorumAt(coz);
  if(L.length<=3&&!o.satir&&!o.yorum)return simgeKur(L,o);
  let B=[];if(L.length>14){const k=Math.ceil(L.length/12);for(let i=0;i<L.length;i+=k)B.push(L.slice(i,i+k).join('\n'));}else B=L;
  const cl=o.cel||(L.length<=14?[celdSatir(L)].filter(x=>x&&!L.includes(x)):[]);
  const hv=karistir([...B,...cl].map((x,i)=>({x,i})));if(hv.length>1&&hv.slice(0,B.length).every((h,i)=>h.x===B[i]))hv.reverse();
  const kon=[];let sec=-1;const hed=el('div',{class:'hedef satirh'}),hav=el('div',{class:'havuz satirh'});
  const ciz=()=>{hed.innerHTML='';hav.innerHTML='';
    if(!kon.length)hed.append(el('p',{class:'soluk'},'Aşağıdaki satırlara sırayla dokun.'));
    kon.forEach((h,i)=>{const s=el('div',{class:'ssat'+(sec===i?' secili':'')},el('button',{type:'button',class:'sk',html:'<em>'+(i+1)+'</em><code>'+boya(h.x)+'</code>',onclick:()=>{sec=sec===i?-1:i;ciz();}}));
      if(sec===i)s.append(el('div',{class:'oklar'},el('button',{type:'button','aria-label':'Yukarı taşı',disabled:i===0,onclick:()=>{[kon[i-1],kon[i]]=[kon[i],kon[i-1]];sec--;ciz();}},'↑'),el('button',{type:'button','aria-label':'Aşağı taşı',disabled:i===kon.length-1,onclick:()=>{[kon[i+1],kon[i]]=[kon[i],kon[i+1]];sec++;ciz();}},'↓'),el('button',{type:'button','aria-label':'Çıkar',onclick:()=>{kon.splice(i,1);sec=-1;ciz();}},'✕')));hed.append(s);});
    hv.filter(h=>!kon.includes(h)).forEach(h=>hav.append(el('button',{type:'button',class:'sk',html:'<code>'+boya(h.x)+'</code>',onclick:()=>{if(sec>=0)kon.splice(++sec,0,h);else kon.push(h);ciz();}})));
    if(!hav.children.length)hav.append(el('p',{class:'soluk'},'Bütün satırlar yerleşti.'));o.degis&&o.degis();};
  ciz();
  return{el:el('div',{class:'kurucu'},hed,el('div',{class:'havb'},cl.length?'Satırlar (biri fazla)':'Satırlar'),hav),deger:()=>kon.map(h=>h.x).join('\n'),dolu:()=>kon.length>0,
    ipucu(){let i=0;while(i<B.length&&kon[i]&&kon[i].x===B[i])i++;if(i>=B.length)return;kon.length=i;const h=hv.find(h=>h.x===B[i]&&!kon.includes(h));h&&kon.push(h);sec=-1;ciz();}};
}
function simgeKur(L,o){
  const D=L.map(simge),hep=D.flat(),cl=[];for(const t of hep){const c=CELD[t];if(c&&!hep.includes(c)&&!cl.includes(c)&&cl.length<2)cl.push(c);}
  const hv=karistir([...hep,...cl].map(x=>({x})));const R=L.map(()=>[]);let sr=0;const gir=L.map(l=>/^ */.exec(l)[0]);
  const hed=el('div',{class:'hedef simgeh'}),hav=el('div',{class:'havuz simgeh'});
  const ciz=()=>{hed.innerHTML='';hav.innerHTML='';
    R.forEach((r,i)=>hed.append(el('div',{class:'srow'+(i===sr?' secili':''),onclick:()=>{sr=i;ciz();}},el('em',{},String(i+1)),el('div',{class:'sic',style:'padding-left:'+gir[i].length*.55+'em'},r.map((h,k)=>el('button',{type:'button',class:'cip',title:'Çıkar',onclick:e=>{e.stopPropagation();r.splice(k,1);sr=i;ciz();}},h.x)),i===sr?el('i',{class:'imlec'}):null))));
    const ku=new Set(R.flat());hv.filter(h=>!ku.has(h)).forEach(h=>hav.append(el('button',{type:'button',class:'cip',onclick:()=>{R[sr].push(h);if(R[sr].length>=D[sr].length&&sr<L.length-1&&!R[sr+1].length)sr++;ciz();}},h.x)));
    if(!hav.children.length)hav.append(el('p',{class:'soluk'},'Bütün parçalar yerleşti.'));o.degis&&o.degis();};
  ciz();
  return{el:el('div',{class:'kurucu'},hed,el('div',{class:'havb'},cl.length?'Parçalar (bazıları fazla)':'Parçalar'),hav),deger:()=>R.map((r,i)=>r.length?gir[i]+birles(r.map(h=>h.x)):'').filter(Boolean).join('\n'),dolu:()=>R.some(r=>r.length),
    ipucu(){for(let i=0;i<D.length;i++)for(let k=0;k<D[i].length;k++)if(!R[i][k]||R[i][k].x!==D[i][k]){R[i].length=k;const ku=new Set(R.flat());let h=hv.find(h=>h.x===D[i][k]&&!ku.has(h));if(!h){for(const r of R){const z=r.findIndex((h,q)=>h.x===D[i][k]&&!(r===R[i]&&q<k));if(z>=0){h=r.splice(z,1)[0];break;}}}h&&R[i].push(h);sr=i;ciz();return;}}};
}
/* ---- soru türleri ---- */
const kodKutu=(k,s)=>el('div',{class:'kodk '+(s||'')},k.split('\n').map((l,i)=>el('div',{class:'ks on',html:'<em>'+(i+1)+'</em><span>'+(boya(l)||' ')+'</span>'})));
const cikKutu=(c,b)=>el('div',{class:'ucp duz'},b?el('h5',{},b):null,el('div',{class:'uc'},c));
function secenek(L,o={}){let s=null;const k=el('div',{class:'secenek'+(o.kod?' kodlu':''),role:'radiogroup'},L.map(x=>{const b=el('button',{type:'button',role:'radio','aria-checked':'false',onclick:()=>{s=x;$$('button',k).forEach(y=>y.setAttribute('aria-checked',y===b));o.degis&&o.degis();}});if(o.kod)b.innerHTML='<pre>'+(o.boya?boya(x):kac(x))+'</pre>';else b.textContent=x;b.v=x;return b;}));return{el:k,deger:()=>s,isaretle(d){$$('button',k).forEach(b=>{b.disabled=true;if(b.v===d)b.classList.add('dogru');else if(b.v===s)b.classList.add('yanlis');});}};}
function soruYap(q,o){ // o: mod('dok'|'yaz'), sinav
  const kok=el('div',{class:'soru t-'+q.t});let ic={};const dok=o.mod!=='yaz';
  const S=h=>kok.append(h);
  if(q.t==='sec'){const s=secenek(karistir(q.o),{degis:o.degis});S(s.el);ic={dolu:()=>s.deger()!==null,deger:s.deger,bak:async()=>({tam:s.deger()===q.o[0]?1:0}),cevap:()=>el('p',{class:'dc'},q.o[0])};}
  else if(q.t==='metin'){
    if(dok){const s=secenek(karistir(q.o),{degis:o.degis});S(s.el);ic={dolu:()=>s.deger()!==null,deger:s.deger,bak:async()=>({tam:s.deger()===q.o[0]?1:0})};}
    else{const t=el('textarea',{class:'metin',rows:4,placeholder:'Cevabını kendi cümlelerinle yaz','aria-label':'Cevabın',oninput:()=>o.degis&&o.degis()});S(t);
      ic={dolu:()=>t.value.trim().length>0,deger:()=>t.value,bak:async()=>metinBak(t.value,q)};}
    ic.cevap=()=>el('p',{class:'dc',html:mdi(q.cv||q.o[0])});
  }
  else if(q.t==='cikti'){S(kodKutu(q.kod));if(q.gir.length)S(el('p',{class:'soluk'},'Kullanıcının yazdıkları: '+q.gir.join(', ')));
    if(dok){const s=secenek(karistir([q.c,...q.o]),{kod:1,degis:o.degis});S(s.el);ic={dolu:()=>s.deger()!==null,deger:s.deger,bak:async()=>({tam:s.deger()===q.c?1:0})};}
    else{const t=el('textarea',{class:'metin kod',rows:Math.min(8,q.c.split('\n').length+1),spellcheck:'false',autocapitalize:'off',placeholder:'Ekranda ne görünür?','aria-label':'Tahmin ettiğin çıktı',oninput:()=>o.degis&&o.degis()});S(t);ic={dolu:()=>t.value.trim().length>0,deger:()=>t.value,bak:async()=>({tam:Denetim.cikti(t.value,q.c)?1:0})};}
    ic.cevap=()=>cikKutu(q.c,'Doğru çıktı');}
  else if(q.t==='bosluk'){
    const D=q.b.map(()=>'');let akt=0;const kk=el('div',{class:'kodk'});
    const ciz=()=>{kk.innerHTML='';q.kod.split('\n').forEach((l,i)=>{const sp=el('span');l.split(/(⟦\d+⟧)/).forEach(p=>{const m=/⟦(\d+)⟧/.exec(p);if(!m){sp.append(el('span',{html:boya(p)}));return;}const n=+m[1];
        if(dok)sp.append(el('button',{type:'button',class:'bosl'+(n===akt?' secili':'')+(D[n]?' dolu':''),'aria-label':(n+1)+'. boşluk',onclick:()=>{akt=n;D[n]='';ciz();}},D[n]||'   ?   '));
        else{const g=el('input',{class:'bosl',size:Math.max(5,q.b[n].length+1),autocapitalize:'off',autocorrect:'off',spellcheck:'false','aria-label':(n+1)+'. boşluk',value:D[n],oninput:()=>{D[n]=g.value.trim();o.degis&&o.degis();}});sp.append(g);}});
      kk.append(el('div',{class:'ks on'},el('em',{},String(i+1)),sp));});o.degis&&o.degis();};ciz();S(kk);
    if(dok)S(el('div',{class:'havuz simgeh'},q.o.map(x=>el('button',{type:'button',class:'cip',onclick:()=>{if(D[akt]){const b=D.indexOf('');if(b>=0)akt=b;}D[akt]=x;const b=D.indexOf('');if(b>=0)akt=b;ciz();}},x))));
    const dol=b=>b.reduce((k,x,i)=>k.replace('⟦'+i+'⟧',()=>x),q.kod);
    ic={dolu:()=>D.every(Boolean),deger:()=>D.join(', '),bak:async()=>{if(D.every((x,i)=>x===q.b[i]))return{tam:1};if(q.rast)return{tam:D.filter((x,i)=>x===q.b[i]).length/D.length>=1?1:0};const r=await Denetim.sessiz(dol(D),q.gir),c=await Denetim.sessiz(dol(q.b),q.gir);if(!r.h&&Denetim.satirli(r.c)===Denetim.satirli(c.c)&&c.c.trim())return{tam:1};return{tam:0,mesaj:r.h?r.h.tr:'Boşluklardan biri ya da ikisi yanlış.'};},cevap:()=>kodKutu(dol(q.b))};}
  else if(q.t==='sirala'){const p=parcaKur(q.sat.join('\n'),{satir:1,cel:q.cel,degis:o.degis});S(p.el);
    ic={dolu:p.dolu,deger:p.deger,ipucu:p.ipucu,bak:async()=>{const v=p.deger();if(v===q.sat.join('\n'))return{tam:1};const r=await Denetim.sessiz(v,q.gir),c=await Denetim.sessiz(q.sat.join('\n'),q.gir);if(!r.h&&Denetim.satirli(r.c)===Denetim.satirli(c.c)&&(c.c.trim()||/random/.test(v))&&v.split('\n').length>=q.sat.length)return{tam:1};return{tam:0,mesaj:r.h?(r.h.satir?r.h.satir+'. satır: ':'')+r.h.tr:'Program çalışıyor ama sonuç farklı. Sırayı yeniden düşün.'};},cevap:()=>kodKutu(q.sat.join('\n'))};}
  else if(q.t==='hata'){
    const A=q.bz.split('\n');let bul=-1,p2=null,al=null;const kk=el('div',{class:'kodk secilir'}),ik=el('div',{class:'adim2'}),y=el('p',{class:'yonerge'},'1. adım: Hatalı satıra dokun.');
    A.forEach((l,i)=>kk.append(el('button',{type:'button',class:'ks on',disabled:!l.trim(),html:'<em>'+(i+1)+'</em><span>'+(boya(l)||' ')+'</span>',onclick:()=>{if(bul>=0)return;const b=kk.children[i];if(q.yer.includes(i)){bul=i;b.classList.add('bulundu');y.textContent='2. adım: Doğrusunu '+(dok&&q.o?'seç.':dok?'satırları dizerek kur.':'yaz.');duz();}else{b.classList.add('degil');o.yanlisSatir&&o.yanlisSatir();setTimeout(()=>b.classList.remove('degil'),700);}}})));
    S(kk);S(cikKutu(q.ms,'Çalıştırınca'));S(y);S(ik);
    function duz(){if(dok&&q.o){p2=secenek(karistir(q.o),{kod:1,boya:1,degis:o.degis});ik.append(p2.el);al=()=>{const d=q.dg.split('\n');const v=p2.deger();if(v===null)return'';return A.map((l,i)=>i===q.yer[0]?v:l).join('\n');};}
      else if(dok){p2=parcaKur(q.dg,{satir:1,degis:o.degis});ik.append(p2.el);al=p2.deger;}
      else{const e=editorYap(q.bz,{degis:o.degis,en:A.length});const t=terminalYap();ik.append(e.el,el('div',{class:'dugmeler'},calisDugme(t,e.deger,q.gir)),t.el);al=e.deger;}o.degis&&o.degis();}
    ic={dolu:()=>!!(al&&al().trim()),deger:()=>al?al():'',ipucu:()=>p2&&p2.ipucu&&p2.ipucu(),bak:async()=>{const v=al();if(Denetim.satirli(v)===Denetim.satirli(q.dg))return{tam:1};if(Denetim.satirli(v)===Denetim.satirli(q.bz))return{tam:0,mesaj:'Bu hâlâ hatalı kod. Hatalı satırı değiştir.'};
      const r=await Denetim.kod({s:q.s,coz:q.dg,gir:[q.gir],ek:{kati:1,...(q.ts?{ts:q.ts}:{}),...(/random/.test(q.dg)?{rast:1}:{})}},v);return r.tam===1?r:{...r,tam:0};},cevap:()=>kodKutu(q.dg)};}
  else if(q.t==='kod'){
    if(q.bz){S(el('p',{class:'soluk'},'Hatalı kod:'));S(kodKutu(q.bz,'bozuk'));}
    if(q.cik)S(el('details',{class:'orn',open:true},el('summary',{},'Program çalışınca böyle görünsün'),cikKutu(q.cik)));
    const t=terminalYap();let al,ip,dl;
    if(dok){const p=parcaKur(q.coz,{degis:o.degis,yorum:(q.ek.re||[]).includes('#')});S(p.el);al=p.deger;ip=p.ipucu;dl=p.dolu;}
    else{const e=editorYap(q.bz||'',{degis:o.degis,en:5});S(e.el);al=e.deger;dl=()=>al().trim().length>0;}
    S(el('div',{class:'dugmeler'},calisDugme(t,al,q.gir[0]||[])));S(t.el);
    ic={dolu:dl,deger:al,ipucu:ip,dur:()=>t.dur(),bak:async()=>{t.dur();return Denetim.kod(q,al());},cevap:()=>el('div',{},q.ac?el('p',{html:mdi(q.ac)}):null,kodKutu(q.coz))};}
  return Object.assign(ic,{el:kok,q});
}
/* Yazılı cevabı örnek cevapla karşılaştırır: ortak anahtar sözcük oranı */
function metinBak(v,q){
  const D=new Set('bir ve ile için olan olur ama de da bu o ki gibi örnek değil sonra ya'.split(' '));
  const kok=s=>Denetim.sade(s).split(' ').filter(x=>x&&!D.has(x)).map(x=>/^\d/.test(x)||x.length<5?x:x.slice(0,5));
  const a=new Set(kok(v)),puan=t=>{const b=[...new Set(kok(t))];return b.filter(x=>a.has(x)).length/Math.max(1,b.length);};
  const en=Math.max(puan(q.o[0]),puan((q.cv||'').replace(/\*\*|`/g,'')));const kotu=Math.max(...q.o.slice(1).map(puan));
  const s=q.o[0].length<30;return{tam:s?(en>.95?1:en>.6?.5:0):en>=.42&&en>=kotu?1:en>=.22?.5:0,oz:1,mesaj:'Cevabını örnek cevapla karşılaştır. Puanı sen de değiştirebilirsin.'};
}
/* Ders içindeki soru: kontrol, ipucu, cevap ve geri bildirim */
function alistirma(q,o){
  let s,den=0,bitti=false;const kap=el('div',{class:'alis'}),gv=el('div'),gb=el('div',{class:'geri','aria-live':'polite'}),mo=modSec(()=>kur(),q.t);
  const kb=el('button',{class:'dg ana',type:'button',onclick:bak},'Kontrol et'),ib=el('button',{class:'dg bos',type:'button',onclick:ipucu},'💡 İpucu'),cb=el('button',{class:'dg bos',type:'button',onclick:goster},'Cevabı gör'),sn=el('button',{class:'dg ana',type:'button',onclick:()=>o.sonraki()},o.sonY||'Sıradaki');
  let ip=0;
  const bas=el('div',{class:'sbas'},el('h3',{html:mdi(q.s)}),metinSes(q.s)?el('button',{class:'kb',type:'button','aria-label':'Soruyu dinle',html:ikon('ses'),onclick:()=>Ses.soyle(metinSes(q.s))}):null);
  kap.append(bas,mo||'',gv,gb,el('div',{class:'dugmeler alt'},kb,ib,cb,sn));
  function kur(){bitti=false;ip=0;gb.innerHTML='';gb.className='geri';gv.innerHTML='';s=soruYap(q,{mod:Kayit.mod(),degis:()=>{if(s)kb.disabled=!s.dolu();},yanlisSatir:()=>{den++;o.kaydet(false,den);bildir('yanlis','Hata bu satırda değil. '+(q.ip||''));}});gv.append(s.el);kb.disabled=!s.dolu();kb.hidden=false;ib.hidden=!(q.ip||s.ipucu);cb.hidden=den<2;sn.hidden=true;}
  function bildir(t,m,ek){gb.className='geri '+t;gb.innerHTML='';gb.append(el('p',{html:mdi(m)}));ek&&gb.append(ek);}
  async function bak(){if(bitti)return;kb.disabled=true;kb.textContent='Bakıyorum…';const r=await s.bak();kb.textContent='Kontrol et';kb.disabled=false;den++;const iyi=r.tam===1;o.kaydet(iyi,den);
    if(iyi){bitti=true;bildir('dogru','Doğru! '+(q.ac&&q.t!=='kod'?q.ac:r.mesaj||''),q.t==='kod'?el('details',{},el('summary',{},'Örnek çözüme bak'),s.cevap()):null);kb.hidden=ib.hidden=cb.hidden=true;sn.hidden=false;Ses.soyle('dogru'+(1+Math.random()*4|0));kutla(gb);}
    else{bildir('yanlis',r.mesaj||'Bu sefer olmadı. Bir daha dene.',r.fark&&r.fark.bek!==null?el('div',{class:'fark'},r.fark.g&&r.fark.g.length?el('p',{class:'soluk'},'Denenen giriş: '+r.fark.g.join(', ')):null,cikKutu(r.fark.bek.trimEnd(),'Beklenen'),cikKutu(r.fark.gel.trimEnd()||'(boş)','Senin sonucun')):null);cb.hidden=den<2;Ses.soyle('yanlis'+(1+Math.random()*3|0));}
    gb.scrollIntoView({block:'nearest',behavior:'smooth'});}
  function ipucu(){if(ip===0&&q.ip){bildir('ipucu','💡 '+q.ip);ip=1;if(!s.ipucu)ib.hidden=true;}else if(s.ipucu){s.ipucu();bildir('ipucu','Sıradaki doğru parçayı yerleştirdim.');}}
  function goster(){bitti=true;bildir('cevap','Doğrusu böyle. Nedenini anlamaya çalış'+(q.ac&&q.t!=='kod'?': '+q.ac:'.'),s.cevap());kb.hidden=ib.hidden=cb.hidden=true;sn.hidden=false;o.gordu&&o.gordu();}
  kur();return kap;
}
function modSec(degis,tur){if(tur==='sec'||tur==='sirala')return null;const k=el('div',{class:'mod',role:'group','aria-label':'Cevap verme biçimi'});const c=()=>{k.innerHTML='';[['dok','👆 Dokunarak'],['yaz','⌨️ Yazarak']].forEach(([m,t])=>k.append(el('button',{type:'button','aria-pressed':String(Kayit.mod()===m),onclick:()=>{if(Kayit.mod()===m)return;Kayit.mod(m);c();degis();}},t)));};c();return k;}
function kutla(y){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const k=el('div',{class:'konfeti'});for(let i=0;i<14;i++)k.append(el('i',{style:`--x:${(Math.random()*2-1)*150}px;--y:${-60-Math.random()*120}px;--d:${Math.random()*540}deg;background:var(--${['ana','ek','iyi'][i%3]})`}));y.append(k);setTimeout(()=>k.remove(),1100);}
