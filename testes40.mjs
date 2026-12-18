import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const server=spawn(process.execPath,['servidor.mjs'],{env:{...process.env,PORT:'4196'}})
const root='http://127.0.0.1:4196'
let b
try{
 b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
 const p=await b.newPage()
 p.setDefaultTimeout(3000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('https://**/*',r=>r.abort())
 await p.addInitScript(()=>localStorage.setItem("resolveja.tutorial.v1","1"))
 const count=async n=>assert.equal(await p.locator('#grid article').count(),n)
 for(const width of [1360,360]){
  await p.setViewportSize({width,height:800})
  await p.goto(root)
  await count(6)
  await p.click('#theme')
  await p.click('#grid article:first-child button')
  await p.reload()
  assert.equal(await p.locator('#saved a').count(),1)
  await p.click('#fav')
  await count(1)
  await p.click('#grid article button')
  await count(0)
  await p.click('#back')
  await p.click('#more4')
  await count(59)
  await p.click('#filters button:first-child')
  assert.equal(await p.locator('#title').textContent(),'PDF')
  await p.fill('#q','holerite')
  await p.click('#matches a:first-child')
  await p.waitForURL('**/calculadora-de-salario-liquido')
  await p.click('.lesson summary:first-of-type >> nth=0')
  assert.equal(await p.locator('.example').evaluate(el=>getComputedStyle(el).position),'static')
  await p.fill('form input:first-of-type >> nth=0','3000')
  await p.click('form .action')
  await p.goto(root)
  assert.equal(await p.locator('#recent a').count(),1)
  await p.click('#recent button')
  await p.click('nav summary')
  await p.click('#all')
  await count(59)
  await p.fill('#q','wifi')
  await p.press('#q','Enter')
  await p.waitForURL('**/gerador-de-qr-code')
 }
 for(const [,path] of readFileSync('dist/sitemap.xml','utf8').matchAll(/pages.dev([^<]+)</g)){
  await p.goto(root+path)
  await p.evaluate(()=>document.fonts.ready)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=361),path)
 }
 assert.deepEqual(errors,[])
 console.log('Navegação e largura aprovadas')
}finally{await b?.close();server.kill()}
