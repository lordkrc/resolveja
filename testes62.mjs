import assert from 'node:assert/strict'
import {browser} from './previa61.mjs'
import {documentos,slug} from './catalogo.mjs'
import {extenso} from './modelos62.mjs'
import {readFileSync,mkdirSync} from 'node:fs'
const dir=process.env.TEST_OUTPUT||'../testes62'
mkdirSync(dir,{recursive:true})
const base='http://127.0.0.1:4182'
assert.equal(extenso(15250),'cento e cinquenta e dois reais e cinquenta centavos')
assert.equal(extenso(100000000),'um milhão de reais')
const b=await browser()
try{
 const p=await b.newPage({viewport:{width:360,height:780},serviceWorkers:'block',locale:'pt-BR'})
 const errors=[]
 p.setDefaultTimeout(4300)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')console.log('Console',e.text().slice(0,260))})
 await p.route('**/*',r=>r.request().url().startsWith(base)||r.request().url().startsWith('data:')?r.continue():r.abort())
 await p.addInitScript(()=>{
  localStorage['resolveja.tutorial.v1']='1'
  localStorage.metricas='nao'
  window.print=()=>window.blank=document.querySelector('#imprimir62')?.innerText||document.querySelector('#imprimir62')?.textContent
 })
 await p.goto(base)
 await p.click('#filters button[value="7"]')
 assert.equal(await p.locator('#grid article').count(),documentos.length)
 assert.equal(await p.locator('#grid a').first().getAttribute('href'),'/'+slug(43))
 await p.fill('#q','carta de demissão')
 assert.equal(await p.locator('#grid a').first().getAttribute('href'),'/'+slug(63))
 await p.goto(base+'/categoria-documentos')
 assert.equal(await p.locator('.postList .doc63 > a:first-child').count(),documentos.length)
 async function checkSize(){
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,p.url())
 }
 await checkSize()
 for(const id of documentos){
  await p.goto(base+'/'+slug(id))
  await p.waitForSelector('.papel62')
  if(id===62){
   await p.fill('[name=mes]','2028-02')
   await p.fill('[name=pessoa]','Exemplo')
   await p.selectOption('[name=dia]','29')
   await p.fill('[name=entrada]','22:00')
   await p.fill('[name=saida]','06:00')
   await p.fill('[name=pausa]','30')
   await p.click('form .action')
   assert.match(await p.innerText('.papel62'),/7h30/)
  }else await p.click('.barra62 button')
  await checkSize()
  if(id===47)assert.match(await p.innerText('.papel62'),/Serviço de revisão[\s\S]*185,00/)
  if(id===43){
   await p.fill('[name=valor]','1.234,56')
   assert.match(await p.innerText('.papel62'),/mil duzentos e trinta e quatro reais e cinquenta e seis centavos/)
   await p.setInputFiles('.logo62 input','dist/apple-touch-icon.png')
   await p.waitForSelector('.papel62 img')
  }
  if(id===64){
   await p.selectOption('select','Para mim')
   assert.ok(!await p.isVisible('[name=morador]'))
   assert.doesNotMatch(await p.innerText('.papel62'),/Alex/)
  }
  if(id===70){
   await p.fill('[name=fim]','2026-01-01')
   assert.equal(await p.evaluate(()=>document.querySelector('form').checkValidity()),false)
   await p.fill('[name=fim]','2027-03-30')
  }
  const invalid=await p.locator('form :invalid').evaluateAll(els=>els.map(e=>e.name))
  assert.deepEqual(invalid,[],slug(id)+' '+invalid.join(','))
  for(const [i,ext] of ([47,62].includes(id)?['pdf','docx','xlsx']:['pdf','docx']).entries()){
   const [file]=await Promise.all([p.waitForEvent('download'),p.locator('.acoes62 button').nth(i).click()])
   await file.saveAs(dir+'/'+id+'.'+ext)
   assert.ok(readFileSync(dir+'/'+id+'.'+ext).length>800)
  }
  await p.locator('.acoes62 button').last().click()
  assert.doesNotMatch(await p.evaluate(()=>window.blank),/Marina Exemplo|Alex Exemplo|Exemplo|1.234,56|185,00/)
  if([43,62,64,70].includes(id)){
   await p.emulateMedia({media:'print'})
   assert.ok(await p.isVisible('#imprimir62'))
   assert.ok(!await p.isVisible('main'))
   await p.pdf({path:dir+'/'+id+'-branco.pdf',preferCSSPageSize:true})
   await p.emulateMedia({media:'screen'})
  }
  console.log('OK',slug(id))
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
