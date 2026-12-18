import {chromium} from 'playwright'
import {slug} from './catalogo.mjs'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
const server=spawn(process.execPath,['servidor.mjs'],{env:{...process.env,PORT:'4197'}})
let browser
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
 const page=await browser.newPage({viewport:{width:360,height:800}})
 page.setDefaultTimeout(3500)
 await page.route('https://**/*',r=>r.abort())
 for(const [id,inputs,expected] of [
 [34,[3000,0,0],'2.751,40'],[34,[6000,0,0],'IRRF · R$ 385,10'],
 [37,[3600,8,1200,0],'1.008,31'],[37,[3000,13,0,0],'inteiro'],
 [46,[2200,220,2,50,1,100],'50,00'],
 [48,['Price',12000,2000,10,0],'Diferença entre os sistemas · R$ 0,00'],
 [48,['SAC',1000,0,2,10],'Diferença entre os sistemas · R$ 2,38'],
 [27,[1000,1,2,100],'1.221,10'],[27,[0,0,12,100],'1.200,00'],
 [57,[12000,12420,35,6],'12 km/l'],[57,[100,100,20,6],'leitura final']]){
  await page.goto('http://127.0.0.1:4197/'+slug(id))
  const fields=page.locator('form input,form select')
  for(const [i,v] of inputs.entries()){
   if(typeof v==='string')await fields.nth(i).selectOption(v)
   else await fields.nth(i).fill(String(v))
  }
  await page.locator('form button.action').first().click()
  const result=(await page.locator('output').innerText()).replaceAll('\u00a0',' ')
  assert(result.includes(expected),id+' '+result)
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=361))
 }
 console.log('11 casos aprovados')
}finally{await browser?.close();server.kill()}
