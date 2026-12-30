import {chromium} from 'playwright'
import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {posts} from './tutoriais.mjs'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await browser.newPage({viewport:{width:360,height:800},serviceWorkers:'block'})
 const base='http://127.0.0.1:4182/'
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
 await p.addInitScript(()=>localStorage.metrics='nao')
 p.setDefaultTimeout(2500)
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 let demos=0
 for(const f of readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const html=readFileSync('dist/'+f,'utf8')
  assert.equal(html.includes('adsbygoogle.js'),posts.some(x=>x[1]+'.html'===f),f)
  assert.equal((html.match(/data-ad-slot="8666114884"/g)||[]).length,posts.some(x=>x[1]+'.html'===f)?1:0,f)
  if(f==='index.html')assert.equal(html.match(/google-adsense-account/g)?.length,1)
  if(!html.includes('data-exemplo')&&!html.includes('id="cobertura"'))continue
  await p.goto(base+f.slice(0,-5))
  if(html.includes('data-exemplo')){
   await p.click('[data-exemplo]')
   await p.waitForSelector('output button')
   console.log(f,(await p.innerText('output')).split('\n')[0].slice(0,60))
   demos++
  }else{
   const status=p.locator('#cobertura [role=status]')
   await status.scrollIntoViewIfNeeded()
   await status.waitFor({state:"visible"})
   assert.match(await status.textContent(),/mínimo: 1\./)
   await p.fill('#cobertura input','5')
   assert.match(await status.textContent(),/passa/)
   await p.locator('#cobertura input').nth(2).fill('7')
   assert.match(await status.textContent(),/mínimo: 2\./)
  }
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=360),f)
 }
 assert.equal(demos,26)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
