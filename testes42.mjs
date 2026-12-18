import {calcular} from './escala.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
const calc=(horas,pausa,entrada='08:00')=>calcular('2028-02',1,horas,entrada,pausa)
assert.equal(calc(40,60).lista.length,29)
assert.equal(calc(40,60).fim,1020)
assert.equal(calc(30,15).fim,855)
assert.equal(calc(20,0).fim,720)
assert.throws(()=>calc(40,59))
assert.throws(()=>calc(30,14))
assert.throws(()=>calc(41,60))
assert.throws(()=>calc(40,60,'14:00'))
for(let i=0;i<7;i++){
 const a=calcular('2026-12',i,40,'08:00',60)
 for(let j=0;j<25;j++)assert.equal(a.lista.slice(j,j+7).filter(x=>x.folga).length,2)
}
const server=spawn(process.execPath,['servidor.mjs'],{env:{...process.env,PORT:'4199'}})
const browser=await chromium.launch({executablePath:'/usr/bin/chromium'})
try{
 const p=await browser.newPage({viewport:{width:320,height:720}})
 await p.route('https://**/*',r=>r.abort())
 await p.addInitScript(()=>localStorage.setItem('resolveja.tutorial.v1','1'))
 p.setDefaultTimeout(3500)
 await p.goto('http://localhost:4199')
 await p.click('#grid article:first-child a')
 await p.selectOption('[name=anoEscala]','2026');await p.selectOption('[name=mesEscala]','12')
 await p.fill('[name=semana]','40')
 await p.fill('[name=pausa]','60')
 await p.fill('[name=entrada]','07:30'); await p.fill('[name=noite]','11:15')
 await p.click('form .action')
 assert.equal(await p.locator('.mes45 button').count(),31)
 await p.click('#equipe52 summary')
 assert.match(await p.innerText('#equipe52'),/16:30/)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=320))
 await p.click('.editar45')
 await p.fill('[name=pausa]','30')
 await p.fill('[name=entrada]','07:30'); await p.fill('[name=noite]','11:15')
 await p.click('form .action')
 assert.match(await p.innerText('output'),/60 a 120/)
}finally{await browser.close();server.kill()}
