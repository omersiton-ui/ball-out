const version='ballout-092-2'
const files=['./','index.html','math.js','logo.svg','icon192.png','icon512.png','barlow.woff2','barlow-condensed.woff2','manifest.webmanifest','kai.webp','curve.png','roll.png','shield.png',
 ...['app.js','site.css','court.css','circuit.js','controls.js','court.js','prize.js','live.js','social.js','engine.js','render.js','shaders.js','menu.css','menu.js'].map(file=>file+'?v=092b'),'rally.webp?v=092',
 ...'dodge throw curve catch super parry push rescue out boost'.split(' ').map(name=>'lessons/'+name+'.webp?v=092'),
 ...['players.bin','fans.bin','gear.bin'].map(file=>file+'?v=092'),
 ...Array.from({length:9},(_,i)=>'court'+i+'.bin?v=092'),...Array.from({length:63},(_,i)=>'fx'+i+'.wav?v=092'),
 'm1.mp3','m2.mp3','home0.mp3','home1.mp3','home2.mp3','overtime.mp3','victory.wav','defeated.wav','victoryVoice.mp3','defeatedVoice.mp3']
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
