import {paginar} from "./pdf-escala.mjs"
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
 await p.selectOption('[name=mesEscala]','04')
 await p.fill('[name=setor]','Atendimento · Demonstração')
 await p.fill('[name=entrada]','07:30')
 await p.fill('[name=noite]','11:00')
 for(const [i,ini,fim] of [[0,'11:30','12:30'],[1,'15:00','16:00']]){
  await p.click('.turno47 summary >> nth='+i)
  await p.fill('[name=almoco'+i+']',ini)
  await p.fill('[name=volta'+i+']',fim)
 }
 await p.selectOption('[name=manual]','sim')
 const nomes=['Alice Lima','Bruno Reis','Clara Mota','Davi Costa','Elisa Rocha','Fábio Luz','Iara Dias','João Neves']
 const ciclos=['DDDDDFF','FFDDDDD','DDFFDDD','DDDDFFD','NNNNNFF','NFFNNNN','NNNFFNN','FNNNNNF']
 await p.fill('[name=nomes]',nomes.map((n,i)=>n+' | '+ciclos[i].repeat(5).slice(3,33)).join('\n'))
 await p.click('form .action')
 await p.selectOption('.agenda45>div>select','0')
 const formatos=p.locator('#formatos53 input')
 assert.equal(await formatos.count(),2)
 assert(await formatos.first().isChecked())
 assert(await formatos.last().isVisible())
 await p.click('#mural51 summary')
 const select=i=>p.locator('#mural51 select').nth(i)
 await select(0).selectOption({index:4})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=320))
 const baixar=async nome=>{
  const [d]=await Promise.all([p.waitForEvent('download'),p.click('#equipe52 .action')])
  assert.equal(d.suggestedFilename(),'escala-5x2-2027-04-semana-4'+(nome.endsWith('-sem')?'-sem-horarios':'')+'.pdf')
  if(process.env.MURAL)await d.saveAs(process.env.MURAL+nome+'.pdf')
 }
 await baixar('a4')
 await p.click('#formatos53 label:last-of-type')
 await baixar('a4-sem')
 if(process.env.MURAL)await p.locator('#formatos53').screenshot({path:process.env.MURAL+'mobile.png'})
 await p.click('#formatos53 label:first-of-type')
 await select(1).selectOption({index:1})
 await select(2).selectOption({index:1})
 await baixar('a3')
 await p.click('#formatos53 label:last-of-type')
 await baixar('a3-sem')
}finally{await browser.close();server.kill()}
for(const n of [1,8,12,13,21,45,100])for(const a3 of [true,false]){
 const partes=paginar(n,a3)
 assert.equal(partes.length,Math.ceil(n/(a3?21:12)))
 assert.deepEqual(partes.flatMap(([i,j])=>Array.from({length:j-i},(_,k)=>i+k)),Array.from({length:n},(_,i)=>i))
}
