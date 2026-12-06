const V='wdmm-v8',CDN='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.0/dist/umd/supabase.js',
A=['./','index.html','style.css','core.js','expenses.js','habits.js','todo.js','journal.js','notes.js','hub.js','config.js','manifest.json','apple-touch-icon.png','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(async c=>{await c.addAll(A);await c.add(new Request(CDN,{mode:'no-cors'})).catch(()=>{})}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Cache first for speed and offline use, refreshed quietly in the background. Only our own files and the pinned library are cached; API calls go straight to the network.
self.addEventListener('fetch',e=>{
  const u=e.request.url;
  if(e.request.method!=='GET'||!(new URL(u).origin===location.origin||u===CDN))return;
  e.respondWith(caches.match(e.request,{ignoreSearch:u!==CDN}).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')caches.open(V).then(c=>c.put(e.request,r.clone()));return r}).catch(()=>hit||(e.request.mode==='navigate'?caches.match('index.html'):Response.error()));
    return hit||net;
  }));
});
