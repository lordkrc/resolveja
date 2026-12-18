import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
const server=spawn(process.execPath,['servidor.mjs'],{env:{...process.env,PORT:'4198'}})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
try{
 for(const [width,height] of [[1360,800],[375,700],[320,568],[740,360]]){
  const p=await browser.newPage({viewport:{width,height}})
  p.setDefaultTimeout(2200)
  await p.route('https://**/*',r=>r.abort())
  if(width===375)await p.addInitScript(()=>localStorage.theme='dark')
  await p.goto('http://localhost:4198')
  for(let n=1;n<=4;n++){
   assert.equal(await p.innerText('#tourCount'),'PASSO '+n+' DE 4')
   if(process.env.SHOTS)await p.screenshot({path:'../tour'+width+'-'+n+'.png'})
   const s=await p.locator('.spot').boundingBox(),c=await p.locator('.tourCard').boundingBox()
   assert(s.y>=0&&s.y+s.height<=height&&c.y>=0&&c.y+c.height<=height&&(s.y+s.height<c.y||c.y+c.height<s.y),JSON.stringify({width,n,s,c}))
   if(n===2){await p.click('#tourPrev');await p.keyboard.press('ArrowRight')}
   await p.click('#tourNext')
  }
  await p.waitForFunction(()=>localStorage.getItem('resolveja.tutorial.v1'))
  await p.reload()
  assert(!await p.isVisible('#tour'))
  await p.click('#tourStart')
  await p.click('#tourSkip')
  await p.click('#tourStart')
  await p.keyboard.press('Escape')
  assert(!await p.isVisible('#tour'))
  await p.close()
 }
}finally{await browser.close();server.kill()}
