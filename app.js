const moduloEscala='/escala.mjs'
import {nova} from './novas.mjs'
import {createIcons} from 'lucide'
import {icons,glyph} from './icones.mjs'
import {organizador,folha} from './ferramentas60.mjs'
import {setupQR} from './qr.mjs'
const $=x=>document.querySelector(x), out=$('output'),dlg=$('dialog'),form=$('form'),q=$('#q'),grid=$('#grid'),fav=new Set(JSON.parse(localStorage.fav||'[]').map(ativo))
import {trabalho} from './trabalho.mjs'
import {documentos,data,norm,slug,order,categoryOrder,categoryIcons,cats,antigos,ativo} from './catalogo.mjs'
const standalone=document.body.dataset.tool
const draw=()=>createIcons({icons})
const aliases={75:'presenca comprovante horario',76:'referencia profissional trabalho simples',77:'autorizacao de retirada por terceiros correios pacote pedido',78:'simples editar imprimir mensal locacao pagamento',59:'credito debito saldo ponto jornada compensacao',60:'12 por 36 12/36 plantao noturno',61:'6 por 1 6/1 folgas',2:'diminuir foto reduzir kb imagem leve comprimir jpg',3:'juntar fotos em pdf jpg para pdf',10:'unir pdf combinar mesclar arquivos',33:'ponto jornada expediente calcular horas',34:'contracheque holerite descontos',58:'rodizio funcoes revezamento escala de trabalho modelo escala 5/2 cinco por dois jornada expediente folga plantão serviço',0:'zap whats whatsapp conversa',1:'wifi wi-fi senha rede qrcode',6:'pixels dimensões tamanho',12:'separar dividir pdf',17:'contador de caracteres palavras maiusculas minusculas limpar espacos remover duplicatas ordem alfabetica remover acentos repetidos duplicados ordenar listas',62:'registro de ponto horas folha mensal expediente entrada saida',20:'sorteio nomes',21:'sorteio numeros',57:'km/l gasolina etanol diesel autonomia abastecimento',27:'rendimento aportes',37:'13º 13 salario natalina',36:'demissao acerto',38:'pix copia cola',39:'cv emprego',40:'pdf imagem jpg',44:'tirar fundo transparente',45:'assinar pdf',48:'prestacao parcelas',55:'dolar euro cambio'}
const compact=s=>norm(s).replaceAll('×','x').replace(/[^a-z0-9%]/g,'')
let cat=0,only=false
const highlights=[58,1,2,34,10,'sorteio']
const info=i=>i==='sorteio'?[4,'tickets','Sorteio','Sorteie nomes ou números.']:data[i]
const path=i=>i==='sorteio'?'/sorteio':'/'+slug(i)
const listing=['sorteio',...order]
let expanded=false
function preferred(){
 let counts={}
 try{counts=JSON.parse(localStorage.frequencia||'{}')||{}}catch{}
 const count=i=>Number(counts[path(i)])||0
 const top=listing.filter(i=>count(i)>=2).sort((a,b)=>count(b)-count(a)).slice(0,3)
 return [...new Set([...top,...highlights])].slice(0,6)
}
function render(){
 const query=compact(q.value)
 const picks=preferred()
 const initial=!cat&&!only&&!query&&!expanded
 $('#title').textContent=initial?(picks.some((v,i)=>v!==highlights[i])?'Destaques para você':'Ferramentas em destaque'):only?'Seus favoritos':query?'Resultados da busca':cat===7?'Modelos de documentos':cat?cats[cat]:'Todas as ferramentas'
 $('#fav').className=only?'liked':''
 $('#fav').setAttribute('aria-pressed',only)
 $('#personal').hidden=$('#more4').hidden=!initial
 $('#back').hidden=initial
 const verGuias=$('#abrir63')
 if(verGuias)verGuias.hidden=cat!==7
 for(const el of $('#filters').children)el.setAttribute('aria-pressed',+el.value===cat)
 grid.replaceChildren()
 const words=q.value.split(/\s+/).map(compact).filter(w=>w&&!['de','do','da','em','para'].includes(w))
 const matches=$('#matches')
 matches.replaceChildren()
 const found=[]
 for(const i of initial?picks:cat===7?documentos:listing){
  const [c,,n,d]=info(i)
  if((cat&&cat!==7&&cat!=c)||only&&!fav.has(i))continue
  const title=compact(n),alias=compact((aliases[i]||'')+(documentos.includes(i)?' documentos modelos de '+n+' docx word pdf imprimir '+({43:'recibo simples pagamento aluguel',39:'jovem aprendiz',63:'carta de demissao aviso previo',64:'endereco inquilino terceiros',65:'escola autonomo',70:'locacao',74:'crianca adolescente'}[i]||''):''))
  const content=compact(n+d+cats[c]+alias)
  if(query&&!content.includes(query)&&(!words.length||!words.every(w=>content.includes(w))))continue
  const rank=!query?0:title.startsWith(query)?0:title.includes(query)?1:alias.includes(query)?2:3
  found.push({i,rank})
 }
 found.sort((a,b)=>a.rank-b.rank)
 matches.hidden=!query||!found.length||document.activeElement!==q
 if(!matches.hidden){
  for(const {i} of found.slice(0,4)){
   const link=document.createElement('a')
   link.href=path(i);link.innerHTML=glyph(info(i)[1]);link.append(info(i)[2]);matches.append(link)
  }
 }
 const saved=$('#saved')
 saved.replaceChildren()
 for(const i of fav){
  if(!listing.includes(i))continue
  if(!saved.children.length){
   const label=document.createElement('strong')
   label.textContent='Seus favoritos'
   saved.append(label)
  }
  const a=document.createElement('a')
  a.href=path(i);a.innerHTML=glyph(info(i)[1]);a.append(info(i)[2]);saved.append(a)
 }
 found.forEach(({i})=>{
 const [c,icon,n,d]=info(i)
 const card=document.createElement('article')
 const short=({43:'Recibo simples',47:'Orçamento de serviços',58:'Escala de serviço 5×2',59:'Banco de horas',60:'Escala de serviço 12×36',61:'Escala de serviço 6×1',35:'Férias',36:'Rescisão CLT',37:'Décimo terceiro',46:'Horas extras',50:'FGTS',51:'Seguro-desemprego',1:'Gerador de QR Code',34:'Salário líquido',39:'Currículo'})[i]||n
 const desc=({1:'Crie códigos para links e Wi-Fi.',2:'Reduza o tamanho de uma foto.',34:'Confira o valor após descontos.',10:'Una arquivos em um só PDF.',39:'Monte e baixe seu currículo.'})[i]||d
 card.innerHTML='<a href="'+path(i)+'"><strong data-category="'+(cat===7?7:c)+'"><i data-lucide="'+icon+'"></i></strong><h3>'+short+'</h3><p>'+desc+'</p></a><button aria-label="Favoritar '+n+'" aria-pressed="'+fav.has(i)+'" class="'+(fav.has(i)?'liked':'')+'"><i data-lucide="heart"></i></button>'
 card.lastChild.onclick=()=>{
  const pos=[...grid.children].indexOf(card)
  fav.has(i)?fav.delete(i):fav.add(i)
  localStorage.fav=JSON.stringify([...fav]);render()
  ;(grid.children[pos]?.lastChild||$('#title')).focus({preventScroll:true})
 }
 grid.append(card)
 })
 if(!grid.children.length)grid.textContent=only?'Toque no coração de uma ferramenta para salvá-la aqui.':'Nenhuma ferramenta encontrada. Tente outra busca.'
 draw()
}
if(grid){
 // Manter favoritos, histórico e frequência após a consolidação dos textos.
 try{
  localStorage.fav=JSON.stringify([...fav])
  const key=path(17), old=new Set(Object.values(antigos).map(k=>'/'+k))
  const freq=JSON.parse(localStorage.frequencia||'{}')
  for(const url of old)if(freq[url]){
   freq[key]=Number(freq[key]||0)+Number(freq[url])
   delete freq[url]
  }
  localStorage.frequencia=JSON.stringify(freq)
  const seen=new Set()
  localStorage.recentes=JSON.stringify(JSON.parse(localStorage.recentes||'[]')
   .map(x=>old.has(x.path)?{path:key,title:data[17][2]}:x)
   .filter(x=>!seen.has(x.path)&&seen.add(x.path)))
 }catch{}

 const recent=$('#recent')
 const menu=$('nav details')
 const personal=$('#personal')
 $('#filters').after(personal)
 const saved=$('#saved')
 // Registrar apenas o destino público do clique. O termo pesquisado fica no aparelho.
 $('#inicio').addEventListener('click',e=>{
  const a=e.target.closest('#recent a,#grid a,#matches a')
  if(!a)return
  const origem=a.closest('#recent')?'recentes':q.value.trim()?'busca':''
  if(origem&&listing.some(i=>path(i)===a.pathname))
   window.dispatchEvent(new CustomEvent('resolveja:atalho',{detail:{origem,ferramenta:a.pathname}}))
 })
 const shortcuts=document.createElement('details')
 shortcuts.id='shortcuts'
 shortcuts.innerHTML='<summary>Seus favoritos</summary>'
 personal.append(shortcuts)
 shortcuts.append(saved)
 const sync=()=>{
  shortcuts.hidden=!saved.querySelector('a')
  for(const a of recent.querySelectorAll('a:not(:has(svg))')){
   const i=listing.find(id=>path(id)===a.pathname)
   if(i===undefined){a.remove();continue}
   a.insertAdjacentHTML('afterbegin',glyph(info(i)[1]))
  }
  if(!recent.querySelector('a')&&recent.children.length)recent.replaceChildren()
 }
 new MutationObserver(sync).observe(personal,{childList:true,subtree:true})
 sync()
 window.addEventListener('storage',e=>{
  if(e.key==='fav'||!e.key){
   fav.clear()
   try{for(const i of JSON.parse(localStorage.fav||'[]'))if(listing.includes(ativo(i)))fav.add(ativo(i))}catch{}
  }
  render()
 })
 $('#matches').onkeydown=e=>{
  if(!['ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault()
  const next=e.key==='ArrowUp'?e.target.previousElementSibling:e.target.nextElementSibling
  if(next)next.focus()
  else if(e.key==='ArrowUp')q.focus()
 }
 q.setAttribute('aria-label','Buscar por ferramenta ou tarefa')
 q.placeholder='O que você quer fazer?'

 menu.querySelector('summary').setAttribute('aria-label','Ferramentas')
 function show(category=0,favorites=false,full=false){
  cat=category;only=favorites;expanded=full;q.value=''
  menu.open=false;render()
  $('#title').focus({preventScroll:true})
  if($('#filters').getBoundingClientRect().top<0)$('#filters').scrollIntoView()
 }
 for(const i of categoryOrder){
  const b=document.createElement('button')
  b.value=i
  b.innerHTML='<i data-lucide="'+categoryIcons[i]+'"></i>'+cats[i]
  b.onclick=()=>show(cat===i?0:i)
  $('#filters').append(b)
 }
 $('#all').onclick=$('#more4').onclick=()=>show(0,false,true)
 $('#back').onclick=()=>show()
 $('#fav').onclick=()=>show(0,!only)
 q.oninput=()=>{only=false;cat=0;expanded=false;render()}
 q.onfocus=render
 const hide=()=>$('#matches').hidden=true
 document.addEventListener('click',e=>{
  if(!menu.contains(e.target))menu.open=false
  if(!e.target.closest('section'))hide()
 })
 document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.closest('input,textarea,select,dialog,[contenteditable]')){e.preventDefault();q.focus();return}
  if(e.key==='Escape'){
   menu.open=false
   if(!$('#matches').hidden){e.preventDefault();q.focus();hide()}
  }
 })
 $('section').onfocusout=e=>{if(!$('section').contains(e.relatedTarget))hide()}
 q.onkeydown=e=>{
  if(e.isComposing)return
  const link=$('#matches:not([hidden]) a')
  if(link&&['Enter','ArrowDown'].includes(e.key)){
   e.preventDefault()
   if(e.key==='Enter')link.click()
   else link.focus()
  }
 }
 window.addEventListener('resolveja:limpar',render)
 window.addEventListener('pageshow',render)
}
function theme(){document.body.className=localStorage.theme||'';$('#theme').innerHTML='<i data-lucide="'+(document.body.className?'sun':'moon')+'"></i>';draw()}
$('#theme').onclick=()=>{localStorage.theme=document.body.className?'':'dark';theme()}
theme();if(grid)render()
let url
function reset(){out.replaceChildren();if(url)URL.revokeObjectURL(url)}
function openTool(){
 if(!standalone&&Object.values(antigos).includes(location.hash.slice(1))){
  location.replace(path(17)+'?modo='+location.hash.slice(1));return
 }
 let i=data.findIndex((_,j)=>(standalone||location.hash.slice(1))===slug(j))
 if(i<0)return
 if(!standalone){location.replace('/'+slug(i));return}
 reset()
 let [,,n,d,fields]=data[i]
 $('#name').textContent=n;$('#desc').textContent=d
 if(i===17)return organizador(form,out)
 if(documentos.includes(i)){
  const src='/documentos.mjs'
  form.textContent='Carregando modelo…'
  return import(src).then(m=>m.editor(i,form,out,folha)).catch(err=>{
   console.error(err)
   form.textContent='Não foi possível abrir o modelo. Verifique a conexão e recarregue a página.'
  })
 }
 let generateQR
 if(i>=59&&i<=61){
  form.textContent='Carregando…'
  const src='/jornadas.mjs'
  return import(src).then(m=>m.setup(i,form,out)).catch(()=>{form.textContent='Confira sua conexão e recarregue a página.'})
 }
 if(i===58){
  form.textContent='Carregando escala…'
  return import(moduloEscala).then(m=>m.escala(form,out)).catch(()=>{
   form.textContent='Não foi possível carregar a escala. Verifique a conexão e atualize a página.'
  })
 }
 if(i>=44&&i<=56){
  const src=i>=50?'/financas.mjs':'/extras.mjs'
  form.textContent='Carregando…'
  import(src).then(m=>m.setup(i,form,out)).catch(()=>form.textContent='Reconecte e atualize a página.')
  return
 }
 if(i>=38&&i<=43)return nova(i,form,out,reset)
 if(i===1)generateQR=setupQR(form,reset)
 else form.innerHTML=fields.split(';').map(f=>{
 if(f.includes("~")){const [label,time]=f.split("~");return '<label>'+label+'<input required type=time value="'+time+'"></label>'}
 let [l,v]=f.split(/[#:\!\?]/)
 let file=/^[@%]/.test(f)
 return '<label>'+(file?(f[0]=='@'?'Imagem (JPG, PNG ou WebP)':'Arquivo PDF'):f=='*'?'Texto ou lista (um item por linha)':l)+(file?'<input required type=file accept="'+(f[0]=='@'?'image/jpeg,image/png,image/webp':'application/pdf')+'" '+(f.includes('+')?'multiple':'')+'>':f=='*'?'<textarea required></textarea>':f.includes(':')?'<select>'+v.split(',').map(x=>'<option>'+x+'</option>').join('')+'</select>':'<input '+(f.endsWith('?')?'':'required ')+(f.includes('#')?'type=number step=any value="'+v+'"':f.endsWith('!')?'type=date':'')+'>')+'</label>'
 }).join('')+'<button class=action>'+(i>=24?'Calcular':i==20||i==21?'Sortear':i==3||i>=10&&i<=13?'Gerar PDF':fields.startsWith('@')?'Processar imagem':i==4?'Contar':'Gerar resultado')+'</button>'
 if(i===2){
  const limit=form.querySelector('input[type=number]')
  const options=document.createElement('div')
  options.className='limits61'
  options.setAttribute('role','group')
  options.setAttribute('aria-label','Limites de tamanho sugeridos')
  function update(){
   for(const btn of options.children)btn.setAttribute('aria-pressed',Number(btn.value)===limit.valueAsNumber)
   reset()
  }
  for(const n of [100,200,500]){
   const btn=document.createElement('button')
   btn.type='button'
   btn.value=n
   btn.textContent=n+' KB'
   btn.onclick=()=>{limit.value=n;update()}
   options.append(btn)
  }
  limit.min=1
  limit.oninput=update
  form.querySelector('input[type=file]').onchange=reset
  limit.closest('label').after(options)
  update()
 }
 form.onsubmit=async e=>{
 e.preventDefault();reset();out.textContent='Processando…'
 let btn=form.querySelector('.action')||form.querySelector('button');btn.disabled=true
 try{
 let r=generateQR?await generateQR():await run(i,...[...form.elements].filter(x=>x.type!="submit"&&!x.closest(".limits61")).map(x=>x.files?[...x.files]:x.type=='number'?x.valueAsNumber:x.value))
 if(!btn.isConnected)return
 reset()
 if(r instanceof Blob){
 url=URL.createObjectURL(r)
 if(r.type.startsWith('image')){let im=new window.Image();im.src=url;out.append(im)}
 let a=document.createElement('a');a.href=url;a.download='resolveja.'+r.type.split('/')[1];a.textContent='Baixar '+r.type.split('/')[1].toUpperCase()+' • '+(r.size/1024).toFixed(1)+' KB';out.append(a)
 }else{
 check(!/^(NaN|Infinity|-?∞)$/.test(String(r)))
 out.textContent=String(r)
 let copy=document.createElement('button');copy.textContent='Copiar resultado';copy.onclick=async()=>{try{await navigator.clipboard.writeText(String(r));copy.textContent='Copiado!'}catch{copy.textContent='Selecione o texto para copiar'}};out.append(copy)
 }
 window.dispatchEvent(new Event('resolveja:uso'))
 }catch(err){out.textContent=typeof err=='string'?err:'Confira os dados e use arquivos válidos, sem senha.'}
 btn.disabled=false;out.scrollIntoView({block:'nearest'})
 }

}
window.onhashchange=openTool;openTool()
function check(x,msg='Confira os valores informados.'){if(!x)throw msg}

async function run(i,a,b,c,d,e){
if(i>=34&&i<=37)return trabalho(i,a,b,c,d,e)
const money=x=>{check(Number.isFinite(x));return x.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
if(i==0){let n=a.replace(/\D/g,'');check(/^(55)?[1-9]\d{9,10}$/.test(n),'Informe o DDD e o telefone brasileiro.');return 'https://wa.me/'+(n.length<12?'55':'')+n+(b?'?text='+encodeURIComponent(b):'')}
if(i==5){let chars='abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*';check(Number.isInteger(a)&&a>=8&&a<=128);return [...crypto.getRandomValues(new Uint8Array(a))].map(x=>chars[x%chars.length]).join('')}
if(i>=2&&i<=13){
const {PDFDocument,degrees}=i==3||i>=10 ? await import('./pdf-lib.mjs') : {}
let pdf=PDFDocument ? await PDFDocument.create() : null
if(i>=10){
check(i!=10||a.length>1,'Selecione pelo menos dois PDFs.')
for(let f of a){
let src=await PDFDocument.load(await f.arrayBuffer()),ids=src.getPageIndices()
if(i==11||i==12){let list=b.split(',').map(x=>Number(x)-1);check(list.every(x=>ids.includes(x)),'Página inválida. O PDF tem '+ids.length+' página(s).');ids=i==11?ids.filter(x=>!list.includes(x)):list;check(ids.length,'Mantenha pelo menos uma página.')}
for(let p of await pdf.copyPages(src,ids)){if(i==13)p.setRotation(degrees((p.getRotation().angle+90)%360));pdf.addPage(p)}
}
}else for(let f of a){
let im=await createImageBitmap(f),can=document.createElement('canvas'),ctx=can.getContext('2d'),w=i==6?b:im.width,h=Math.max(1,Math.round(im.height*w/im.width)),angle=i==8?+b:0
check(Number.isInteger(w)&&w>0&&w*h<=40000000&&Math.max(w,h)<=16384,'Dimensões inválidas ou imagem muito grande.')
can.width=angle%180?h:w;can.height=angle%180?w:h
let type=i==7?b:i==2||i==3?'jpeg':'png'
if(type=='jpeg'){ctx.fillStyle='white';ctx.fillRect(0,0,w,h)}
ctx.translate(can.width/2,can.height/2);ctx.rotate(angle*Math.PI/180)
if(i==9)ctx.filter='grayscale(1)'
ctx.drawImage(im,-w/2,-h/2,w,h);im.close()
let blob=q=>new Promise(resolve=>can.toBlob(resolve,'image/'+type,q))
if(i==2){check(b>0);for(let j=0;j<9;j++){for(let quality of [.94,.8,.62,.42,.25]){let r=await blob(quality);if(r.size<=b*1024)return r}
let small=document.createElement('canvas');small.width=Math.max(1,can.width*.7);small.height=Math.max(1,can.height*.7);small.getContext('2d').drawImage(can,0,0,small.width,small.height);can=small}
throw 'Tente um limite maior em KB.'}
if(i!=3)return blob(.94)
let pic=await pdf.embedJpg(await (await blob(.94)).arrayBuffer());pdf.addPage([w,h]).drawImage(pic)
}
return new Blob([await pdf.save()],{type:'application/pdf'})
}
if(i===20){
let lines=a.split('\n').map(x=>x.trim()).filter(Boolean);check(lines.length)
return lines[Math.floor(Math.random()*lines.length)]
}
switch(i){
case 21:check(Number.isSafeInteger(a)&&Number.isSafeInteger(b)&&b>=a);return Math.floor(Math.random()*(b-a+1))+a
case 22:return Math.abs(Date.parse(a)-Date.parse(b))/86400000+' dia(s)'
case 23:return encodeURIComponent(a)
case 24:return +(a*b/100).toPrecision(12)
case 25:check(a>=0&&b>=0&&b<=100);return money(a*(1-b/100))
case 26:check(a!==0);return b*c/a
case 27:{
 check(a>=0&&b>=-100&&Number.isInteger(c)&&c>=0&&c<=1200&&d>=0,'Use até 1.200 meses inteiros, valores positivos ou zero e taxa a partir de −100%.')
 let saldo=a
 for(let mes=0;mes<c;mes++)saldo=saldo*(1+b/100)+d
 const investido=a+d*c
 return ['Saldo final · '+money(saldo),'Total aplicado · '+money(investido),'Juros acumulados · '+money(saldo-investido)].join('\n')
}
case 57:{
 check(a>=0&&b>a&&c>0&&d>=0,'Confira se a leitura final supera a inicial e se os litros são positivos.')
 const km=b-a
 const fmt=x=>{check(Number.isFinite(x));return x.toLocaleString('pt-BR',{maximumFractionDigits:3})}
 const linhas=['Consumo médio · '+fmt(km/c)+' km/l','Distância · '+fmt(km)+' km','Litros por 100 km · '+fmt(100*c/km)]
 if(d>0)linhas.push('Custo por km · '+money(c*d/km),'Total abastecido · '+money(c*d))
 return linhas.join('\n')
}
case 28:check(a>=0&&b>0&&c>=0);return money(a/b*c)
case 30:{
 check([a,b,c,d].every(x=>x>0),'Preços e pesos precisam ser positivos.')
 const x=a*1000/b,y=c*1000/d
 return ['A · '+money(x)+'/kg','B · '+money(y)+'/kg',Math.abs(x-y)<1e-9?'Mesmo preço por kg.':(x<y?'A':'B')+' custa menos por kg. Diferença de '+(Math.abs(x-y)<.005?'menos de R$ 0,01':money(Math.abs(x-y)))+' por kg.'].join('\n')
}
case 31:{
 check([a,b,c,d].every(x=>x>0),'Preços e rendimentos precisam ser positivos.')
 const x=a/b,y=c/d
 return ['Etanol · '+money(100*x)+' a cada 100 km','Gasolina · '+money(100*y)+' a cada 100 km',Math.abs(x-y)<1e-9?'Custo por km igual.':(x<y?'Etanol':'Gasolina')+' custa menos por km.','Preço de equilíbrio do etanol · '+money(c*b/d)+'/l'].join('\n')
}
case 32:{
 check(a>0&&b>=0&&b<=24&&Number.isInteger(c)&&c>=1&&c<=31&&d>=0,'Confira a potência e a tarifa. Use de 0 a 24 horas e de 1 a 31 dias inteiros.')
 const kwh=a*b*c/1000
 return kwh.toLocaleString('pt-BR',{maximumFractionDigits:5})+' kWh no mês\nGasto estimado · '+money(kwh*d)
}
case 33:{
 const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5))
 const total=(minutes(b)-minutes(a)+1440)%1440
 check(total>0,'Use horários diferentes para uma jornada inferior a 24 horas.')
 check(Number.isInteger(c)&&c>=0&&c<=total,'Informe o intervalo em minutos inteiros, de 0 a '+total+'.')
 const worked=total-c
 return Math.floor(worked/60)+'h'+String(worked%60).padStart(2,'0')+' trabalhadas\n'+(worked/60).toLocaleString('pt-BR',{maximumFractionDigits:4})+' horas decimais'+(a>b?'\nSaída no dia seguinte.':'')
}
case 29:check(a>=0&&b>0&&Number.isInteger(b));return money(a/b)
}
}

import {tutorial} from './tutorial.mjs'
if(grid) tutorial()
