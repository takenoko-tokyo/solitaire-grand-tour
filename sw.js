const CACHE = 'sgt-offline-v2';
const BASE = new URL('./', self.location.href);
const HOME = new URL('index.html', BASE).href;
const ASSETS = ['index.html','manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png'].map(x=>new URL(x,BASE).href);
self.addEventListener('install', e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));});
self.addEventListener('activate', e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('sgt-offline-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch', e=>{const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==BASE.origin||!u.pathname.startsWith(BASE.pathname)) return;
if(e.request.mode==='navigate'){e.respondWith((async()=>{try{const r=await fetch(e.request);if(r.ok){const c=await caches.open(CACHE);await c.put(HOME,r.clone());}return r;}catch(err){return (await caches.match(HOME))||Response.error();}})());return;}
if(ASSETS.includes(u.href)) e.respondWith((async()=>{try{const r=await fetch(e.request);if(r.ok){const c=await caches.open(CACHE);await c.put(e.request,r.clone());}return r;}catch(err){return (await caches.match(e.request))||Response.error();}})());});
