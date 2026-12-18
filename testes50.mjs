import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
const server=spawn(process.execPath,['servidor.mjs'],{env:{...process.env,PORT:'4191'}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
try{
 const p=await browser.newPage()
 await p.route('https://**/*',r=>r.abort())
 await p.addInitScript(()=>localStorage.setItem('resolveja.tutorial.v1','1'))
 for(const width of [1360,320,375,768]){
  await p.setViewportSize({width,height:880})
  await p.goto('http://localhost:4191/')
  if(width===375||width===768)await p.click('#theme')
  await p.evaluate(()=>document.fonts.ready)
  assert(await p.evaluate(()=>document.querySelector('#inicio section img').naturalWidth>0))
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  if(process.env.PREVIA)await p.screenshot({path:'../inicio-'+width+'.png'})
  await p.keyboard.press('/')
  assert.equal(await p.evaluate(()=>document.activeElement.id),'q')
  await p.click('#grid article:first-child a')
  await p.waitForSelector('#hist49')
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  if(width>680){
   await p.click('nav a[href="/tutoriais"]')
   await p.waitForSelector('.postList')
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
 }
}finally{await browser.close();server.kill()}
