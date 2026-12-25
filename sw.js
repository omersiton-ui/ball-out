const version='ballout-0948-signature1'
const revised=['app.js', 'controls.js', 'ui.css', 'court.js', 'render.js', 'visuals.js', 'play.css', 'language.js', 'engine.js', 'shaders.js', 'heroes.js', 'circuit.js']
const files=['policies/family.html','policies/privacy.html','policies/delete-account.html','policies/purchases.html','policies/terms.html','policies/policy.css','./','index.html','math.js','logo.svg','icon192.png','icon512.png','barlow.woff2','barlow-condensed.woff2','manifest.webmanifest','kai.webp',
 ...['language.js','family.js','app.js','results.js','site.css','court.css','circuit.js','play.js','heroes.js','shop.js','rewards.js','ui.css','play.css','heroes.css','moments.css','controls.js','court.js','prize.js','live.js','social.js','engine.js','visuals.js','render.js','shaders.js','menu.css','menu.js','collection.js','emotes.js','teams.css','teams.js'].map(file=>file+'?v=0948'+(['court.css','menu.css'].includes(file)?'-2':revised.includes(file)?'-heroes1':'')),'rally.webp?v=0948',
 ...'dodge throw curve catch super parry ultimate push rescue out extra boost roll dance tricks skip decoy dash phase'.split(' ').map(name=>'lessons/'+name+'.webp?v=0948'),
 ...['players.bin','runners.bin','fans.bin','gear.bin','meteor.bin'].map(file=>file+'?v=0948'),
 ...['court0.bin?v=0948'],...Array.from({length:69},(_,i)=>'fx'+i+'.wav?v=0948')]
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files.map(url=>new Request(url,{cache:"no-cache"})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ballout-')&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope)||new URL(e.request.url).pathname.endsWith('.apk'))return
 if(e.request.mode==='navigate'){
  if(new URL(e.request.url).pathname.includes('/policies/')){
   e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))
   return
  }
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
 // Courts, music and the pictures of the modes: keep each one after its first use.
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(r=>{
  if(r.status===200&&/\.(bin|mp3|wav)$|\/modes\//.test(new URL(e.request.url).pathname)){const copy=r.clone();caches.open(version).then(c=>c.put(e.request,copy))}
  return r
 })))
}
