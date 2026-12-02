const V='mpv-v1';
const CORE=['./','index.html','cards.json','manifest.webmanifest','icon-180.png','icon-192.png'];
const AUDIO=Array.from({length:20},(_,i)=>'audio/'+String(i+1).padStart(2,'0')+'.json');
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{
  const fill=c=>Promise.all(AUDIO.map(u=>c.match(u).then(m=>m||c.add(u).catch(()=>{}))));
  e.waitUntil(caches.keys()
    .then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
    .then(()=>caches.open(V)).then(fill));
});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const isPage=r.mode==='navigate'||/index\.html$|\/$/.test(new URL(r.url).pathname);
  if(isPage){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put('index.html',cp));return res}).catch(()=>caches.match('index.html')));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})))});
