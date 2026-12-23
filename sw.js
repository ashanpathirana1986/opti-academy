const prefix='opti-academy:'+self.registration.scope+':'
const cacheName=prefix+'5.1'
const assets=['index.html','game.js','fleet.js','traffic.js','race.js','boats.js','zoom.js','view.js','install.js','bay.png','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
const urls=assets.map(a=>new URL(a,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(urls))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 let u=new URL(e.request.url)
 u.search=''
 const key=u.href===self.registration.scope?urls[0]:u.href
 if(!urls.includes(key))return
 e.respondWith(caches.open(cacheName).then(async c=>(await c.match(key))||fetch(e.request)))
})
