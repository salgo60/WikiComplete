// Shell-only installation; remote OSM tiles and APIs are never cached by us.
const CACHE='wikicomplete-0.1.0';
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('wikicomplete-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;event.respondWith(fetch(event.request).catch(()=>new Response('WikiComplete 0.1 kräver internetanslutning.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})))});
