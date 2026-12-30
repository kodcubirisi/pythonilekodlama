/* Python motoru: Skulpt üzerine giriş, dosya, durdurma ve Türkçe hata açıklaması ekler */
const Motor=(()=>{
  const ILK={'notlar.txt':'Ada 90\nÇınar 75\nElif 88\n','kitaplar.txt':'Küçük Prens\nNutuk\nPal Sokağı Çocukları\n','sinif.txt':'Ada 90\nCan 60\nElif 75\n','liste.txt':'Eski not\n',
    'okul_araclari.py':'def ortalama(notlar):\n    return sum(notlar) / len(notlar)\n\ndef gecti_mi(puan):\n    return puan >= 50\n'};
  let dosyalar={...ILK},hazir=false,dur=false,calisiyor=false;
  const YOL={
'src/lib/_vfs.js':`var $builtinmodule=function(){var m={};var J=Sk.ffi.remapToJs,P=Sk.ffi.remapToPy;
m.var_mi=new Sk.builtin.func(function(a){return P(window.Motor.dosyaVar(J(a)))});
m.oku=new Sk.builtin.func(function(a){return new Sk.builtin.str(window.Motor.dosyaOku(J(a)))});
m.yaz=new Sk.builtin.func(function(a,b){window.Motor.dosyaYaz(J(a),J(b));return Sk.builtin.none.none$});return m;}`,
'src/lib/_dosya.py':`import _vfs
class FileNotFoundError(IOError):
    pass
class _Dosya:
    def __init__(self, ad, mod):
        self.name = ad
        self.mode = mod
        self.closed = False
        self._yer = 0
        self._m = ''
        if 'r' in mod:
            if not _vfs.var_mi(ad):
                raise FileNotFoundError("[Errno 2] No such file or directory: '" + ad + "'")
            self._m = _vfs.oku(ad)
        elif 'a' in mod:
            self._m = _vfs.oku(ad) if _vfs.var_mi(ad) else ''
            _vfs.yaz(ad, self._m)
        else:
            _vfs.yaz(ad, '')
    def _bak(self, yaz):
        if self.closed:
            raise ValueError('I/O operation on closed file.')
        if yaz and 'r' in self.mode:
            raise IOError('not writable')
        if not yaz and 'r' not in self.mode:
            raise IOError('not readable')
    def write(self, m):
        self._bak(True)
        if not isinstance(m, str):
            raise TypeError('write() argument must be str, not ' + type(m).__name__)
        self._m = self._m + m
        _vfs.yaz(self.name, self._m)
        return len(m)
    def writelines(self, l):
        for x in l:
            self.write(x)
    def read(self):
        self._bak(False)
        m = self._m[self._yer:]
        self._yer = len(self._m)
        return m
    def readline(self):
        self._bak(False)
        if self._yer >= len(self._m):
            return ''
        k = self._m.find('\\n', self._yer)
        k = len(self._m) if k < 0 else k + 1
        s = self._m[self._yer:k]
        self._yer = k
        return s
    def readlines(self):
        r = []
        s = self.readline()
        while s:
            r.append(s)
            s = self.readline()
        return r
    def __iter__(self):
        return iter(self.readlines())
    def close(self):
        self.closed = True
    def __enter__(self):
        return self
    def __exit__(self, a, b, c):
        self.closed = True
        return False
def open(file, mode='r', encoding=None, newline=None):
    return _Dosya(file, mode)
`};
  function oku(ad){
    if(YOL[ad]!==undefined) return YOL[ad];
    const k=ad.replace(/^\.?\//,'').replace(/^src\/lib\//,'');
    if(dosyalar[k]!==undefined&&k.endsWith('.py')) return dosyalar[k];
    const f=Sk.builtinFiles&&Sk.builtinFiles.files[ad];
    if(f===undefined) throw "Dosya yok: '"+ad+"'";
    return f;
  }
  class Durdu extends Error{}
  async function kur(ciz){
    Sk.configure({output:()=>{},read:oku,__future__:Sk.python3,killableWhile:true,killableFor:true,yieldLimit:60,inputfunTakesPrompt:true,execLimit:Infinity,inputfun:()=>''});
    const m=await Sk.misceval.asyncToPromise(()=>Sk.importModule('_dosya',false,true));
    Sk.builtins.open=m.$d.open; Sk.builtins.FileNotFoundError=m.$d.FileNotFoundError;
    hazir=true;
  }
  /* secenek: cikti(metin,tur), girdi(soru)->Promise|string, sinirMs, sinirHarf, tuval */
  async function calistir(kod,sec){
    if(calisiyor){dur=true;for(let i=0;i<80&&calisiyor;i++)await new Promise(r=>setTimeout(r,25));}
    if(!hazir) await kur();
    calisiyor=true;dur=false;kod=duzelt(kod);
    let harf=0,bekle=0;const t0=performance.now();let neden='';
    const yaz=(s,t)=>{harf+=s.length;if(harf>(sec.sinirHarf||60000)){dur=true;neden='uzun';throw new Durdu();}sec.cikti&&sec.cikti(s,t||'c');};
    Sk.configure({output:s=>yaz(s),read:oku,__future__:Sk.python3,killableWhile:true,killableFor:true,yieldLimit:60,inputfunTakesPrompt:true,execLimit:Infinity,
      inputfun:p=>{const b=performance.now();if(p)yaz(String(p),'p');const r=sec.girdi(String(p||''));
        return Promise.resolve(r).then(v=>{bekle+=performance.now()-b;if(v===null||v===undefined)throw new Sk.builtin.EOFError('girdi bitti');yaz(v+'\n','g');return v;});}});
    if(sec.tuval){sec.tuval.innerHTML='';Sk.TurtleGraphics={target:sec.tuval,width:300,height:300,animate:true};}
    const son={hata:null};
    try{
      const kesen=()=>{if(dur)throw new Durdu();if(sec.sinirMs&&performance.now()-t0-bekle>sec.sinirMs){neden='sure';throw new Durdu();}return null;};
      await Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody('<stdin>',false,kod,true),{'*':kesen});
    }catch(e){ son.hata= e instanceof Durdu?{tur:neden?'Sonsuz':'Durdu',mesaj:'',satir:0}:hataCoz(e,kod); }
    calisiyor=false;
    if(son.hata) son.hata.tr=acikla(son.hata,kod);
    return son;
  }
  const duzelt=k=>k.replace(/[“”„]/g,'"').replace(/[‘’]/g,"'").replace(/\u00a0/g,' ').replace(/\t/g,'    ').replace(/\r/g,'')+'\n';
  function hataCoz(e,kod){
    let tur=(e&&e.tp$name)||(e&&e.name)||'Hata',mesaj='',satir=0;
    try{mesaj=e.args?Sk.ffi.remapToJs(e.args.v?e.args.v[0]:e.args)||'':e.message||String(e);if(Array.isArray(mesaj))mesaj=mesaj[0];}catch(_){mesaj=String(e);}
    if(e&&e.traceback&&e.traceback.length)satir=e.traceback[0].lineno||0;
    if(!satir&&e&&e.args&&e.args.v&&typeof e.args.v[2]!=='undefined'){try{satir=Sk.ffi.remapToJs(e.args.v[2])||0;}catch(_){}}
    mesaj=String(mesaj);
    if(/IOError|OSError/.test(tur)&&/No such file/.test(mesaj))tur='FileNotFoundError';
    if(/SyntaxError|IndentationError|TokenError|ParseError/.test(tur)||/bad input|bad token/i.test(mesaj)){
      const d=yazimDenetle(kod);if(d){tur=d.tur;mesaj=d.mesaj;satir=d.satir;return{tur,mesaj,satir,ozel:d.tr};}
      tur='SyntaxError';mesaj='invalid syntax';
    }
    return{tur,mesaj,satir};
  }
  /* Yazım hatasının en olası nedenini bulur */
  function yazimDenetle(kod){
    const L=kod.split('\n');let ac=[];
    const S=(satir,mesaj,tr,tur='SyntaxError')=>({satir,mesaj,tr,tur});
    let onceBlok=0,girinti=[0];
    for(let i=0;i<L.length;i++){
      let l=L[i],n=i+1,k='',q=null;
      const disari=ac.length===0;
      for(let j=0;j<l.length;j++){const c=l[j];
        if(q){if(c==='\\'){j++;k+='__';continue;}if(c===q)q=null;k+=c===q?c:'_';if(!q)k=k.slice(0,-1)+'"';continue;}
        if(c==='"'||c==="'"){if(l.substr(j,3)===c+c+c)return null;q=c;k+='"';continue;}
        if(c==='#')break;
        k+=c;
        if('([{'.includes(c))ac.push([c,n]);
        if(')]}'.includes(c)){const o=ac.pop();if(!o)return S(n,"unmatched '"+c+"'",'Fazladan bir kapatma işareti var: '+c);if({'(':')','[':']','{':'}'}[o[0]]!==c)return S(n,"closing parenthesis '"+c+"' does not match",'Açılan '+o[0]+' işareti '+c+' ile kapanmış. Aynı türden işaretle kapat.');}
      }
      if(q)return S(n,'unterminated string literal','Tırnak kapanmamış. Metnin sonuna '+q+' koy.');
      const s=k.trim();if(!s)continue;
      if(!disari)continue;
      const g=l.length-l.trimStart().length;
      if(onceBlok){if(g<=girinti[girinti.length-1])return S(n,'expected an indented block',onceBlok+'. satır iki nokta ile bitiyor. Bu satır 4 boşluk içeriden başlamalı.','IndentationError');girinti.push(g);onceBlok=0;}
      else if(g>girinti[girinti.length-1])return S(n,'unexpected indent','Bu satır gereğinden fazla içeride. Başındaki boşlukları azalt.','IndentationError');
      else{while(girinti.length&&girinti[girinti.length-1]>g)girinti.pop();if(girinti[girinti.length-1]!==g)return S(n,'unindent does not match any outer indentation level','Girinti üstteki satırlarla aynı hizada değil.','IndentationError');}
      const b=/^(if|elif|else|for|while|def|try|except|with|class)\b/.exec(s);
      if(b){
        if(b[1]==='else'&&/^else\s+[^:]/.test(s))return S(n,"expected ':'",'else koşul almaz. Yalnızca else: yaz.');
        if(ac.length===0&&!s.endsWith(':')&&!/:\s*\S/.test(s.replace(/\[[^\]]*\]|\{[^}]*\}/g,'')))return S(n,"expected ':'",'Satırın sonunda iki nokta (:) eksik.');
        if(/^(if|elif|while)\b/.test(s)&&/[^=!<>+\-*\/%]=[^=]/.test(s.replace(/\([^)]*\)/g,'')))return S(n,"invalid syntax. Maybe you meant '=='",'Karşılaştırmak için == yazılır. Tek = kutuya değer koyar.');
        if(/^(if|elif|while)\b.*(and|or)\s*(<|>|==)/.test(s))return S(n,'invalid syntax','and ya da or işaretinden sonra değişkenin adını tekrar yaz.');
        if(s.endsWith(':'))onceBlok=n;
      }
      const m=/^([^=!<>+\-*\/%]+)=[^=]/.exec(s);
      if(m&&!b){const ad=m[1].trim();
        if(/^\d+\w*[a-zçğıöşü_]/i.test(ad))return S(n,'invalid decimal literal','Değişken adı rakamla başlayamaz.');
        if(/^[\wçğıöşüÇĞİÖŞÜ]+ [\wçğıöşüÇĞİÖŞÜ]+$/.test(ad))return S(n,'invalid syntax','Değişken adında boşluk olamaz. Boşluk yerine _ kullan.');
        if(/^[\wçğıöşü]+-[\wçğıöşü]+$/i.test(ad))return S(n,'cannot assign to expression','Değişken adında tire olamaz. Tire yerine _ kullan.');}
      if(/=>|=<|=!/.test(s))return S(n,'invalid syntax','İşaretin sırası ters. >= , <= ve != yazılır.');
      if(/\d\s*x\s*\d/.test(s))return S(n,'invalid syntax','Çarpma işareti x değil, * olmalı.');
      if(/"\s*[A-Za-z_çğıöşü]\w*|[\w)]\s+"/.test(s.replace(/\b(in|and|or|not|if|else|return|print|f|r|import|for|is)\b\s*"/g,'"').replace(/"\s*(in|and|or|not|if|else|for|is|as)\b/g,'"').replace(/f"/g,'"'))&&ac.length===0&&!/,/.test(s))return S(n,'invalid syntax','Metin ile değişken arasında virgül ya da + eksik olabilir.');
    }
    if(ac.length)return S(ac[0][1],"'"+ac[0][0]+"' was never closed",'Açılan '+ac[0][0]+' işareti kapanmamış.');
    if(onceBlok)return S(onceBlok,'expected an indented block',onceBlok+'. satırın altına en az bir girintili satır yazmalısın.','IndentationError');
    return null;
  }
  function acikla(h,kod){
    if(h.ozel)return h.ozel;const m=h.mesaj;let k;
    switch(h.tur){
      case'Durdu':return'Programı durdurdun.';
      case'Sonsuz':return'Program çok uzun sürdü. Döngü hiç bitmiyor olabilir. Koşulu değiştiren satırı yazdın mı?';
      case'NameError':k=/name '(.+?)'/.exec(m);if(k){const a=k[1];
        if(/^(Print|Input|İnput|Int|If|For|While|PRINT)$/.test(a))return a+' komutu küçük harfle yazılır: '+a.toLowerCase().replace('i̇','i');
        if(['random','math','time','datetime','date','turtle'].includes(a))return a+' kütüphanesini kullanmak için en üste import satırı yazmalısın.';
        return a+' diye bir ad tanımlı değil. Metinse tırnak içine al, değişkense yazımını kontrol et.';}return'Tanımlı olmayan bir ad kullandın.';
      case'TypeError':if(/concatenate|must be str|unsupported operand.*str|cannot concatenate/i.test(m))return'Metin ile sayı + ile birleşmez. Virgül kullan ya da int() / str() ile çevir.';
        if(/not supported between|unorderable/i.test(m))return'Metin ile sayı karşılaştırılamaz. input() cevabını int() ile çevir.';
        if(/argument|positional/i.test(m))return'Fonksiyona eksik ya da fazla bilgi verdin. Parantezin içini kontrol et.';
        if(/not callable/.test(m))return'Fonksiyon olmayan bir şeyi parantezle çağırdın.';
        if(/not iterable/.test(m))return'for ile sayının üzerinde gezilemez. range() kullan.';
        return'Türler birbirine uymuyor. Metin ve sayı karışmış olabilir.';
      case'ValueError':if(/invalid literal|could not convert|for int|for float/i.test(m))return'Bu metin sayıya çevrilemez. Yalnızca rakam yazılmalı.';if(/not in list|remove/.test(m))return'Silmek istediğin eleman listede yok.';if(/unpack/.test(m))return'Parça sayısı ile değişken sayısı aynı değil.';return'Türü doğru ama değeri uygun değil.';
      case'ZeroDivisionError':return'Bir sayı 0\'a bölünemez.';
      case'IndexError':return'Listede öyle bir sıra yok. Saymaya 0\'dan başlandığını unutma.';
      case'KeyError':return'Sözlükte böyle bir anahtar yok. Büyük ve küçük harfe dikkat et.';
      case'AttributeError':return'Bu türde öyle bir komut yok. Komutun adını ve değişkenin türünü kontrol et.';
      case'ImportError':case'ModuleNotFoundError':return'Böyle bir kütüphane bulunamadı. Adını kontrol et.';
      case'FileNotFoundError':return'Böyle bir dosya yok. Önce dosyayı "w" ile oluştur.';
      case'EOFError':return'Program beklenenden fazla soru sordu.';
      case'UnboundLocalError':return'Fonksiyonun dışındaki değişkeni değiştirmek için global yazmalısın.';
      case'IndentationError':return'Girintide bir sorun var. Satırın başındaki boşluklara bak.';
      case'SyntaxError':return'Python bu satırı anlayamadı. İki nokta, parantez ve tırnakları kontrol et.';
    }return'Hata mesajını oku, satır numarasına bak ve o satırı kontrol et.';
  }
  return{calistir,durdur(){dur=true;},calisiyor:()=>calisiyor,duzelt,
    dosyaVar:a=>dosyalar[a]!==undefined,dosyaOku:a=>dosyalar[a]||'',dosyaYaz:(a,b)=>{dosyalar[a]=b;},dosyalar:()=>dosyalar,sifirla(){dosyalar={...ILK};}};
})();
window.Motor=Motor;
