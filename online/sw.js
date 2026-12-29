const release="0.4.5-dev.4-compat.2-4569167cfdc15774";
const shell=["index.html","app.webmanifest","icon-192.png","icon-512.png","assets/index-BwuJZoc1.css","assets/index-K_07mh3Z.js","assets/pdf-D_liaiYd.js","assets/pdf-unused-Bqb0WDQl.js","assets/react-DazSBHO2.js","assets/supabase-gggzLGR4.js","assets/typefaces-BZgj9ptd.js"];
// Only prebuilt files on the private static origin. No runtime cache writes.
const scope=self.registration.scope
const prefix='orcaponto-shell:'+scope+':'
const nameForCache=prefix+release
const urls=shell.map(path=>new URL(path,scope).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(nameForCache)
 await cache.addAll(urls.map(url=>new Request(url,{credentials:'omit',cache:'reload',redirect:'error'})))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==nameForCache)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('message',event=>{
 if(event.data==='APPLY_UPDATE'&&event.source?.url.startsWith(scope))event.waitUntil(self.skipWaiting())
})
self.addEventListener('fetch',event=>{
 const r=event.request
 if(r.method!=='GET'||r.headers.has('authorization')||r.headers.has('range'))return
 const path=r.url.split('#')[0]
 const url=path===scope&&r.mode==='navigate'?urls[0]:path
 if(!urls.includes(url)||!(r.mode==='navigate'||['image','style','script','manifest'].includes(r.destination)))return
 event.respondWith(caches.open(nameForCache).then(c=>c.match(url)).then(hit=>hit||fetch(r)))
})

async function clean(){
 for(const key of await caches.keys()){
  if(!key.startsWith(prefix))continue
  if(key!==nameForCache)continue
  const cache=await caches.open(key)
  for(const req of await cache.keys())if(!urls.includes(req.url)||req.headers.has('authorization'))await cache.delete(req)
 }
}
self.addEventListener('activate',e=>e.waitUntil(clean()))
self.addEventListener('message',e=>{
 if(e.data==='CLEAN'&&e.source?.url.startsWith(scope))e.waitUntil(clean())
})
