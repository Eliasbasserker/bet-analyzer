const CACHE='bet-analyzer-v2-capture-test-20261209';
const ROOT=new URL('./',self.registration.scope).href;
const INDEX=new URL('./index.html',ROOT).href;
const CAPTURE=new URL('./captura.html',ROOT).href;
const URLS=['./','./index.html','./manifest.webmanifest','./apple-touch-icon.png','./icons/icon-192.png','./icons/icon-512.png','./captura.html'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(URLS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('bet-analyzer-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 const address=new URL(e.request.url);address.search='';address.hash='';
 const target=address.href===ROOT||address.href===INDEX?INDEX:address.href===CAPTURE?CAPTURE:null;
 if(e.request.mode==='navigate'&&target){
  e.respondWith((async()=>{try{const r=await fetch(e.request);if(r.ok){const c=await caches.open(CACHE);await c.put(target,r.clone());}return r;}catch{const cached=await caches.match(target);return cached||new Response('Sem internet.',{status:503});}})());return;
 }
 e.respondWith(fetch(e.request).catch(async()=>await caches.match(e.request)||new Response('Sem internet.',{status:503})));
});
