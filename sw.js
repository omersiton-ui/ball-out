const version='ballout-089-1'
const files=['./','index.html','app.js?v=8','site.css?v=9','engine.js?v=9','render.js?v=8','math.js','shaders.js','logo.svg','icon192.png','icon512.png','barlow.woff2','barlow-condensed.woff2','manifest.webmanifest','kai.webp','curve.png','roll.png','shield.png','players.bin',...Array.from({length:6},(_,i)=>'court'+i+'.bin'),...Array.from({length:52},(_,i)=>'fx'+i+'.wav'),...Array.from({length:3},(_,i)=>'m'+i+'.mp3'+(i===0?'?v=8':''))]
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files.map(url=>new Request(url,{cache:"reload"})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ballout-')&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope)||new URL(e.request.url).pathname.endsWith('.apk'))return
 if(e.request.mode==='navigate'){
  // Home must refresh even when an earlier install has cached the same URL.
  e.respondWith((async()=>{
   const cache=await caches.open(version)
   try{
    const page=await fetch(e.request,{cache:'no-store'})
    if(page.ok)return page
   }catch{}
   return (await cache.match('./'))||Response.error()
  })())
  return
 }
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))
}
