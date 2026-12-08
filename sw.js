const CACHE = 'sgt-offline-v27';
const BASE = new URL('./', self.location.href);
const HOME = new URL('index.html', BASE).href;
const ASSETS = ['index.html','manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png'].map(x=>new URL(x,BASE).href);
self.addEventListener('install', e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate', e=>e.waitUntil((async()=>{
 for(const k of await caches.keys()) if(k.startsWith('sgt-offline-')&&k!==CACHE) await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch', e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==BASE.origin||!u.pathname.startsWith(BASE.pathname))return;
 const nav=e.request.mode==='navigate';
 if(!nav&&!ASSETS.includes(u.href))return;
 e.respondWith((async()=>{
 const c=await caches.open(CACHE); const key=nav?HOME:e.request;
 try{const r=await fetch(e.request,{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);await c.put(key,r.clone());return r;}
 catch(err){return (await c.match(key))||Response.error();}
 })());
});
