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
 for(const x of ['entrada','noite','pausa','nomes','setor'])assert.equal(await p.inputValue('[name='+x+']'),'')
 await p.selectOption('[name=anoEscala]','2027');await p.selectOption('[name=mesEscala]','03')
 await p.fill('[name=entrada]','06:15')
 await p.fill('[name=noite]','11:45')
 await p.fill('[name=pausa]','75')
 await p.fill('[name=nomes]',Array.from({length:45},(_,i)=>'Pessoa '+(i+1)).join('\n'))
 await p.click('#cfg52 summary')
 await p.selectOption('#lista52 select >> nth=0','1')
 await p.click('#lista52 button >> nth=0')
 await p.fill('#lista52 input >> nth=0','2027-03-01')
 await p.fill('#lista52 input >> nth=1','2027-03-06')
 await p.click('#cfg52 summary')
 await p.click('form .action')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=320))
 assert.equal(await p.locator('.lista45 select').count(),45)
 assert.equal(await p.inputValue('.lista45 select >> nth=0'),'5')
 assert(!await p.isDisabled('#equipe52 .action'),await p.innerText('#equipe52 [role=status]'))
 assert(!await p.isVisible('form'))
 assert((await p.locator('#equipe52').boundingBox()).height<1150)
 if(process.env.SHOTS){
  await p.locator('#equipe52').screenshot({path:'../mobile45.png'})
  await p.setViewportSize({width:1280,height:840})
  await p.click('#theme')
  await p.locator('#equipe52').screenshot({path:'../desktop45.png'})
 }
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#equipe52 .action')])
 if(process.env.PDF_TESTE)await dl.saveAs(process.env.PDF_TESTE)
 await p.click('.next52')
 assert.equal(await p.inputValue('[name=mes]'),'2027-04')
 await p.fill('[name=minDia]','50')
 await p.uncheck('[name=feriados]')
 await p.click('form .action')
 await p.click('[data-dia="21"]')
 await p.click('#equipe52 summary')
 assert((await p.innerText('#equipe52')).includes('Cobertura insuficiente'))
 assert.equal(await p.inputValue('#equipe52 select[aria-label="Pessoa 1 · dia 21"]'),'3')
 assert(!await p.isDisabled('#equipe52 .action'))
}finally{await browser.close();server.kill()}

import {montar,lerEscala} from './escala.mjs'
import {preparar,especial} from './planejador.mjs'
const v={mes:'2027-03',inicio:1,semana:42,entrada:'06:15',noite:'11:45',pausa:'75',setor:'',minDia:2,minNoite:1,sabados:true,domingos:true,feriados:true,modo:'rodizio'}
const ids=['1','2','3','4','5','6']
const m=montar(v,ids)
preparar(m,v,new Map())
for(const p of m.pessoas)assert.equal(p.dias.filter((t,k)=>t<2&&especial(m.lista[k])).length,4)
for(const k of m.lista.keys())for(const t of [0,1])assert(m.pessoas.filter(p=>p.dias[k]===t).length>=m.min[t])
v.mes='2027-04'
const n=montar(v,ids)
preparar(n,v,new Map([['1',{fixo:0,ausencias:[{de:'2027-04-10',ate:'2027-04-15',tipo:6}]}]]),m)
for(const [i,p] of n.pessoas.entries()){
 assert.deepEqual(p.antes,m.pessoas[i].dias.slice(-7))
 assert([...p.antes.slice(-3),...p.dias.slice(0,4)].filter(t=>t<2).length<=5)
}
assert(!n.pessoas[0].dias.includes(1))
assert.deepEqual(n.pessoas[0].dias.slice(9,15),Array(6).fill(6))
assert.deepEqual(lerEscala(['01 | DNFHVA?'],7)[0].dias,[0,1,2,3,5,6,4])
