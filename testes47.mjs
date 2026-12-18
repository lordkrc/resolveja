import {calcular} from './escala.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
const server=spawn(process.execPath,['servidor.mjs'],{env:{...process.env,PORT:'4199'}})
const browser=await chromium.launch({executablePath:'/usr/bin/chromium'})
try{
 const p=await browser.newPage({viewport:{width:320,height:720}})
 await p.route('https://**/*',r=>r.abort())
 await p.addInitScript(()=>localStorage.setItem('resolveja.tutorial.v1','1'))
 p.setDefaultTimeout(3500)
 await p.goto('http://localhost:4199')
 await p.click('#grid article:first-child a')
 await p.selectOption('[name=anoEscala]','2027')
 await p.selectOption('[name=mesEscala]','05')
 await p.fill('[name=semana]','40')
 await p.fill('[name=entrada]','07:15')
 await p.fill('[name=saida0]','16:30')
 await p.fill('[name=noite]','11:15')
 await p.fill('[name=pausa]','60')
 await p.click('.turno47 summary >> nth=0')
 await p.fill('[name=almoco0]','11:45')
 await p.click('form .action')
 assert.match(await p.innerText('output'),/início e o fim/)
 await p.fill('[name=volta0]','13:00')
 assert.match(await p.innerText('#prevTurno0'),/8h de trabalho/)
 assert.match(await p.innerText('#prevTurno1'),/20:15/)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=320))
 await p.click('form .action')
 await p.click('[data-dia="3"]')
 assert.match(await p.innerText('.info47'),/11:45 às 13:00/)
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#equipe52 .action')])
 if(process.env.PDF_TESTE)await dl.saveAs(process.env.PDF_TESTE)
}finally{await browser.close();server.kill()}
import {horario} from './escala.mjs'
const v={entrada:'07:15',semana:40,saida0:'16:30'}
assert.equal(horario(v,0).pausa,75)
assert.equal(horario({...v,saida0:''},0).pausa,60)
assert.throws(()=>horario({...v,almoco0:'06:00',volta0:'07:15'},0))
assert.throws(()=>horario({...v,pausa:60},0))
