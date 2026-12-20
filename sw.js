const version='ballout-0941-permission-1'
const files=['policies/family.html','policies/privacy.html','policies/delete-account.html','policies/purchases.html','policies/terms.html','policies/policy.css','./','index.html','math.js','logo.svg','icon192.png','icon512.png','barlow.woff2','barlow-condensed.woff2','manifest.webmanifest','kai.webp','curve.png','roll.png','shield.png',
 ...['language.js','family.js','app.js','site.css','court.css','circuit.js','controls.js','court.js','prize.js','live.js','social.js','engine.js','render.js','shaders.js','menu.css','menu.js','collection.js','emotes.js','teams.css','teams.js'].map(file=>file+'?v=0941'+(['court.css','menu.css'].includes(file)?'-2':'')),'rally.webp?v=0941',
 ...'dodge throw curve catch super parry ultimate push rescue out extra boost roll dance tricks skip decoy dash phase'.split(' ').map(name=>'lessons/'+name+'.webp?v=0941'),
 ...['players.bin','runners.bin','fans.bin','gear.bin','meteor.bin'].map(file=>file+'?v=0941'),
 ...Array.from({length:9},(_,i)=>'court'+i+'.bin?v=0941'),...Array.from({length:69},(_,i)=>'fx'+i+'.wav?v=0941'),
 'm1.mp3','m2.mp3','home0.mp3','home1.mp3','home2.mp3','overtime.mp3','victory.wav','defeated.wav','victoryVoice.mp3','defeatedVoice.mp3']
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files.map(url=>new Request(url,{cache:"reload"})))).then(()=>self.skipWaiting()))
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
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))
}
