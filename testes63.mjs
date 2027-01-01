import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {posts} from './tutoriais.mjs'
import {documentos,slug} from './catalogo.mjs'
import {browser} from './previa61.mjs'
const base='http://127.0.0.1:4182'
const host='https://resolveja.krcbuilds.com.br'
const read=f=>readFileSync('dist/'+f,'utf8')
const urls=Array.from(read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1])
assert.equal(urls.length,new Set(urls).size)
const html=k=>read(k+'.html')
for(const url of urls){
 const k=new URL(url).pathname.slice(1)||'index'
 const s=html(k)
 assert.ok(s.includes('rel="canonical" href="'+url+'"'),k)
 assert.equal(JSON.parse(s.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]).url,url)
 for(const [,ref] of s.matchAll(/(?:href|src)="\/(.*?)"/g)){
  const target=ref.split(/[?#]/)[0]
  assert.ok(!target||existsSync('dist/'+target)||urls.includes(host+'/'+target),k+' → '+ref)
 }
}
for(const i of documentos){
 const guias=posts.filter(p=>p[0]===i)
 assert.equal(guias.length,1)
 const [,key]=guias[0]
 assert.ok(html(key).includes('class="exemplo63"'))
 assert.ok(html(slug(i)).includes('class="guia63" href="/'+key+'"'))
 assert.ok(html('categoria-documentos').includes('href="/'+key+'"'))
}
const b=await browser()
try{
 const p=await b.newPage({serviceWorkers:'block',viewport:{width:360,height:780}})
 p.setDefaultTimeout(6000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
 await p.addInitScript(()=>{
  localStorage['resolveja.tutorial.v1']='1'
  localStorage.metricas=localStorage.choice||'nao'
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async v=>window.copiado=v}})
 })
 await p.goto(base)
 await p.click('#filters button[value="7"]')
 await p.click('#abrir63')
 await p.waitForSelector('.docs63')
 for(const [value,n] of [20,6,5,3,3,3].entries()){
  await p.click('#grupos63 button[value="'+value+'"]')
  assert.equal(await p.locator('.doc63:visible').count(),n)
 }
 await p.click('#grupos63 button[value="0"]')
 const size=async w=>{
  await p.setViewportSize({width:w,height:840})
  await p.evaluate(()=>document.fonts.ready)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url()+' '+w)
 }
 for(const w of [320,390,768,1240]){
  await size(w)
  if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/docs'+w+'.png'})
 }
 await p.locator('.ler63').first().click()
 await p.waitForSelector('.exemplo63 button')
 await p.locator('.exemplo63 button').click()
 assert.equal(await p.evaluate(()=>window.copiado),await p.textContent('.exemplo63 p'))
 assert.equal(await p.evaluate(()=>!!window.dataLayer),false)
 await p.evaluate(()=>{localStorage.choice='sim';localStorage.theme='dark'})
 await p.goto(base+'/tutoriais')
 await p.selectOption('#guideSearch select',{label:'Documentos'})
 assert.equal(await p.locator('.postList a:visible').count(),documentos.length)
 await p.fill('#guideSearch input','demissao')
 assert.equal(await p.locator('.postList a:visible').count(),1)
 await p.locator('.postList a:visible').click()
 await p.waitForSelector('.goTool')
 await size(375)
 if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/guia375.png'})
 await p.click('.goTool')
 await p.waitForSelector('input[name=nome]')
 await p.fill('[name=nome]','NAO_ENVIAR')
 const events=await p.evaluate(()=>JSON.stringify(window.dataLayer))
 assert.ok(events.includes('abrir_documento')&&events.includes('inicio_documento')&&!events.includes('NAO_ENVIAR'))
 await size(320)
 await p.goto(base+'/como-fazer-recibo-simples?utm_source=instagram&utm_medium=social&utm_campaign=resolveja63&utm_content=recibo&nome=NAO_ENVIAR')
 const dados=await p.evaluate(()=>JSON.stringify(window.dataLayer))
 assert.ok(dados.includes('utm_campaign=resolveja63')&&dados.includes('utm_content=recibo')&&!dados.includes('NAO_ENVIAR'))
 assert.deepEqual(errors,[])
 console.log(urls.length+' URLs, links, dados estruturados, grupos, cópia e métricas OK')
}finally{await b.close()}
