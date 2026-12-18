const cacheName='resolveja-3.4'
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(['/','/app.js','/recursos.js','/recursos.css','/font.woff2','/box.png','/extras.mjs','/financas.mjs','/pdf-lib.mjs','/pdf.min.mjs','/pdf.worker.min.mjs','/ferramentas.css']))))
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('resolveja-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==location.origin||url.search||!['document','script','style','worker','font','image'].includes(req.destination))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  try{
   const response=await fetch(req)
   if(response.ok&&!response.redirected&&response.status===200)await cache.put(req,response.clone()).catch(()=>{})
   return response
  }catch{
   return await cache.match(req)||new Response('<meta charset=utf-8><meta name=viewport content="width=device-width"><p>Esta página precisa de conexão no primeiro acesso.</p><a href="/">Voltar ao ResolveJá</a>',{status:503,headers:{'Content-Type':'text/html'}})
  }
 })())
})
