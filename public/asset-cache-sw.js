// Only content-addressed scene assets are retained. App HTML always uses normal HTTP rules.
const CACHE='lab5-scene-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const request=event.request,uri=new URL(request.url),prefix=new URL('assets/optimized/',self.registration.scope);
 if(request.method!=='GET'||!uri.href.startsWith(prefix.href))return;
 event.respondWith((async()=>{
  let cache,saved;
  try{cache=await caches.open(CACHE);saved=await cache.match(request);}catch{}
  const response=saved||await fetch(request);
  if(!saved&&response.ok&&cache){try{await cache.put(request,response.clone());}catch{}}
  const client=await self.clients.get(event.clientId);
  client?.postMessage({type:'lab5-asset',source:saved?'saved':'fetched',url:uri.pathname,bytes:Number(response.headers.get('content-length'))||0});
  return response;
 })());
});
