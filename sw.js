const version='ballout-083-3'
const files=['./','index.html','app.js','site.css','engine.js','render.js','math.js','shaders.js','logo.svg','icon192.png','icon512.png','barlow.woff2','barlow-condensed.woff2','manifest.webmanifest','kai.webp','curve.png','roll.png','shield.png','players.bin',...Array.from({length:6},(_,i)=>'court'+i+'.bin'),...Array.from({length:52},(_,i)=>'fx'+i+'.wav'),...Array.from({length:3},(_,i)=>'m'+i+'.mp3')]
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ballout-')&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope)||e.request.url.endsWith('.apk'))return
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))
}