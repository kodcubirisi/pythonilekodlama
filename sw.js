/* Çevrimdışı çalışma: uygulama dosyaları ilk açılışta, sesler "İndir" düğmesiyle saklanır */
const S='4660c7fc',CEK='piton-uyg-'+S,SES='piton-ses-3a78408e';
const D=["./", "css/stil.css", "css/yazitipi.css", "gorsel/12.webp", "gorsel/15.webp", "gorsel/16.webp", "gorsel/21.webp", "gorsel/22.webp", "gorsel/32.webp", "gorsel/41.webp", "gorsel/42.webp", "gorsel/44.webp", "gorsel/simge-192.png", "gorsel/simge-512.png", "index.html", "js/denetim.js", "js/etkinlik.js", "js/kayit.js", "js/motor.js", "js/oynatici.js", "js/uygulama.js", "js/yardim.js", "kutuphane/skulpt-stdlib.js", "kutuphane/skulpt.min.js", "manifest.webmanifest", "veri/icerik.js", "veri/sesler.js", "veri/video1.js", "veri/video2.js", "veri/video3.js", "veri/video4.js", "veri/video5.js", "veri/video6.js", "veri/video7.js", "veri/video8.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CEK).then(c=>c.addAll(D.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('piton-')&&x!==CEK&&x!==SES).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const y=e.request.mode==='navigate'?'index.html':e.request;
    const c=await caches.match(y,{ignoreSearch:true});if(c)return c;
    try{const r=await fetch(e.request);if(r.ok&&r.status===200&&/\/ses\/.+\.mp3$/.test(u.pathname)&&!e.request.headers.has('range')){const k=r.clone();caches.open(SES).then(c=>c.put(e.request.url,k)).catch(()=>{});}return r;}
    catch(x){return caches.match('index.html');}
  })());
});
