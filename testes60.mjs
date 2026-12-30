import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {data,categoryIcons,order,slug,antigos} from './catalogo.mjs'
import {sections} from './categorias.mjs'
import {glyph} from './icones.mjs'
import {organizar,jornada} from './ferramentas60.mjs'

const base='http://127.0.0.1:4182'
const nomes=[...order.map(i=>data[i][1]),'tickets',...categoryIcons.slice(1)]
assert.equal(new Set(nomes.map(glyph)).size,nomes.length)
assert.deepEqual([...new Set(sections.flatMap(s=>s.ids))].sort(),[...order].sort())
assert.equal(jornada('21:20','05:30',40),450)
assert.equal(jornada('10:00','10:00',0),null)
assert.equal(jornada('10:00','11:00',60),null)
assert.equal(organizar('A2\nA10\nA1',{ordenar:true}).valor,'A1\nA2\nA10')
for(const line of readFileSync('dist/_redirects','utf8').trim().split('\n')){
 const [path,dest]=line.split(' ')
 if(!path.startsWith('/'))continue
 const res=await fetch(base+path,{redirect:'manual'})
 assert.equal(res.status,301)
 assert.equal(res.headers.get('location'),dest)
 assert.equal((await fetch(base+dest)).status,200)
}
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage({viewport:{width:360,height:800},serviceWorkers:'block',locale:'pt-BR'})
 const errors=[]
 p.setDefaultTimeout(3500)
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
 await p.addInitScript(()=>{
  localStorage['resolveja.tutorial.v1']='1'
  localStorage.metricas='nao'
  if(!localStorage.fav){
   localStorage.fav='[4,14,17,58]'
   localStorage.recentes='[{"path":"/maiusculas","title":"Maiúsculas"}]'
  }
 })
 await p.goto(base)
 assert.deepEqual(await p.locator('#filters button').allTextContents(),sections.map(s=>s.title))
 assert.equal(await p.locator('#saved a').count(),2)
 assert.equal(await p.locator('#recent a').first().getAttribute('href'),'/'+slug(17))
 for(const section of sections){
  await p.click('#filters button[value="'+section.id+'"]')
  assert.equal(await p.locator('#grid strong svg').count(),section.ids.length+Number(section.id===4))
 }
 await p.click('#back');await p.click('#more4')
 assert.equal(await p.locator('#grid article').count(),order.length+1)
 assert.equal(await p.locator('#grid strong svg').count(),order.length+1)
 for(const name of Object.values(antigos)){
  await p.fill('#q',name.replaceAll('-',' '))
  assert.ok(await p.locator('#grid a[href="/'+slug(17)+'"]').count(),name)
 }
 for(const [mode,result] of Object.entries({'contador-de-caracteres':'B\ná\nB',maiusculas:'B\nÁ\nB',minusculas:'b\ná\nb','limpar-espacos':'B\ná\nB','remover-duplicatas':'B\ná','ordem-alfabetica':'á\nB\nB','remover-acentos':'B\na\nB'})){
  await p.goto(base+'/'+mode)
  await p.fill('[name=original]','B\ná\nB')
  assert.equal(await p.inputValue('[name=resultado]'),result)
 }
 p.once('dialog',d=>d.accept())
 await p.click('#teste60')
 assert.equal(await p.inputValue('[name=resultado]'),'Ana\nAndre Lima\nBia')
 await p.selectOption('[name=letras]','maiusculas')
 assert.equal(await p.inputValue('[name=resultado]'),'ANA\nANDRE LIMA\nBIA')
 await p.click('[type=reset]')
 assert.equal(await p.inputValue('[name=resultado]'),'')
 await p.goto(base+'/folha-de-ponto')
 await p.fill('[name=mes]','2028-02')
 assert.equal(await p.locator('[name=dia] option').count(),29)
 async function log(day,ini,end,breakTime){
  await p.selectOption('[name=dia]',day)
  await p.fill('[name=entrada]',ini)
  await p.fill('[name=saida]',end)
  await p.fill('[name=pausa]',breakTime)
  await p.click('form .action')
 }
 await log('29','22:00','06:00','30')
 await log('3','09:00','18:00','60')
 assert.match(await p.innerText('#registro60 strong'),/15h30/)
 await log('3','09:00','17:00','60')
 assert.match(await p.innerText('#registro60 strong'),/14h30/)
 await p.emulateMedia({media:'print'})
 assert.ok(await p.locator('#registro60 table').isVisible())
 assert.ok(!await p.locator('form').isVisible())
 await p.emulateMedia({media:'screen'})
 await p.fill('[name=mes]','2028-03')
 assert.ok(!await p.locator('#registro60 table').isVisible())
 await p.fill('[name=mes]','2028-02')
 await p.click('[data-dia="29"]')
 p.once('dialog',d=>d.accept())
 await p.click('#registro60 .bar60 button')
 assert.match(await p.innerText('#registro60 strong'),/7h00/)
 assert.deepEqual(errors,[])
 console.log('OK categorias, ícones exclusivos, favoritos, 27 rotas antigas, busca, organização de textos e folha de ponto')
}finally{await b.close()}
