import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {browser} from './previa61.mjs'
const urls=Array.from(readFileSync('dist/sitemap.xml','utf8').matchAll(/<loc>(.+?)<\/loc>/g),m=>m[1])
const images=new Set()
for(const url of urls){
 const html=readFileSync('dist/'+(new URL(url).pathname.slice(1)||'index')+'.html','utf8')
 const tag=k=>{
  const values=Array.from(html.matchAll(new RegExp('<meta (?:property|name)="'+k+'" content="([^"]+)"','g')),m=>m[1])
  assert.equal(values.length,1,k+' '+url)
  return values[0]
 }
 const img=tag('og:image')
 assert.equal(tag('og:url'),url)
 assert.equal(tag('twitter:image'),img)
 assert.equal(tag('twitter:card'),'summary_large_image')
 assert.ok(img.startsWith('https://resolveja.krcbuilds.com.br/previa-'))
 const file=readFileSync('dist'+new URL(img).pathname)
 const start=file.indexOf(Buffer.from([255,192]))
 assert.ok(start>0)
 assert.equal(file.readUInt16BE(start+5),630)
 assert.equal(file.readUInt16BE(start+7),1200)
 images.add(img)
}
assert.equal(images.size,urls.length)
const b=await browser()
try{
 const base='http://127.0.0.1:4182'
 const p=await b.newPage({viewport:{width:360,height:820},serviceWorkers:'block'})
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(4000)
 await p.addInitScript(()=>{
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>window.copied=url}})
 })
 await p.goto(base+'/gerador-de-qr-code?nome=segredo&utm_source=segredo')
 await p.goto(base+'/gerador-de-qr-code?utm_content=wifi&nome=segredo')
 assert.ok(await p.locator('#ssid').isVisible())
 await p.fill('#secret','segredo')
 const w=await p.locator('.share61 a:last-child').getAttribute('href')
 assert.ok(w.includes('whatsapp')&&!w.includes('segredo'))
 await p.getByText('Copiar link',{exact:true}).click()
 assert.ok(await p.evaluate(()=>!window.dataLayer&&window.copied.includes('utm_source=link')&&!window.copied.includes('segredo')))
 await p.evaluate(()=>localStorage.metricas='sim')
 await p.goto(base+'/comprimir-imagem?utm_source=instagram&utm_medium=social&utm_campaign=resolveja61&utm_content=foto&nome=segredo&utm_term=segredo')
 await p.locator('input[type=file]').setInputFiles('dist/previa-comprimir-imagem.jpg')
 for(const target of [200,500,100]){
  await p.click('.limits61 [value="'+target+'"]')
  assert.equal(await p.inputValue('form input[type=number]'),String(target))
  await p.click('form .action')
  await p.waitForSelector('output a')
  assert.ok(await p.evaluate(async n=>(await (await fetch(document.querySelector('output a').href)).blob()).size<=n*1024,target))
 }
 const events=await p.evaluate(()=>window.dataLayer.map(a=>Array.from(a)))
 assert.equal(events.find(a=>a[0]==='config')[2].page_location,'https://resolveja.krcbuilds.com.br/comprimir-imagem?utm_source=instagram&utm_medium=social&utm_campaign=resolveja61&utm_content=foto')
 assert.equal(events.filter(a=>a[1]==='uso_ferramenta').length,3)
 assert.ok(!JSON.stringify(events).includes('segredo'))
 assert.deepEqual(errors,[])
 console.log('OK imagens, consentimento, privacidade, campanha e três limites de tamanho')
}finally{await b.close()}
