const CACHE='bet-analyzer-v32-20261209';
const ROOT=new URL('./',self.registration.scope).href;
const INDEX=new URL('./index.html',ROOT).href;
const CAPTURE=new URL('./captura.html',ROOT).href;
const CORE=['./index.html'];
const OPTIONAL=['./manifest.webmanifest','./apple-touch-icon.png','./icons/icon-192.png','./icons/icon-512.png','./captura.html','./teste-live.html'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(CORE);await Promise.allSettled(OPTIONAL.map(u=>c.add(u)));}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('bet-analyzer-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 const address=new URL(e.request.url);address.search='';address.hash='';
 const target=address.href===ROOT||address.href===INDEX?INDEX:address.href===CAPTURE?CAPTURE:null;
 if(e.request.mode==='navigate'&&target){
  e.respondWith((async()=>{try{const r=await fetch(e.request,{cache:'no-store'});if(r.ok){const c=await caches.open(CACHE);await c.put(target,r.clone());}return r;}catch{return await caches.match(target)||new Response('Sem internet.',{status:503});}})());return;
 }
 e.respondWith(fetch(e.request).catch(async()=>await caches.match(e.request)||new Response('Sem internet.',{status:503})));
});
