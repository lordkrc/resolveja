document.body.className=localStorage.theme||''
const el=id=>document.getElementById(id)
const [file,status,options,sheet,col,skip,list,count,qty,unique,hint,go]= 'file status options sheet col skip list count qty unique hint go'.split(' ').map(el)
const result=document.querySelector('output')
const prize=el('prize'),review=el('review')
el('back').onclick=el('dismiss').onclick=()=>prize.close()
prize.onclick=e=>{if(e.target===prize && !prize.matches(':hover'))prize.close()}
function stopSparks(){
 prize.getAnimations({subtree:true}).forEach(a=>a.cancel())
 prize.querySelectorAll('.spark').forEach(s=>s.remove())
}
prize.onclose=()=>{if(!prize.open)stopSparks()}
review.onclick=()=>{
 stopSparks()
 prize.showModal()
 prize.scrollTop=0
 celebrate(prize.querySelector('.winners'))
}
let participants=[]
const amount=el('amount')
let numeric=false
function mode(value){
 numeric=value
 el('numeric').hidden=!value
 el('manual').hidden=unique.parentElement.hidden=value
 for(const id of ['names','numbers']){
  const active=(id==='numbers')===value
  el(id).classList.toggle('active',active)
  el(id).setAttribute('aria-pressed',String(active))
 }
 update()
}
el('names').onclick=()=>mode(false)
el('numbers').onclick=()=>{mode(true);amount.focus();amount.select()}
amount.oninput=update
function update(){
 review.hidden=true
 el('stage').replaceChildren()
 result.textContent=''
 if(numeric){
  const size=amount.validity.valid?amount.valueAsNumber:0
  participants=Array.from({length:size},(_,i)=>i+1)
  el('range').textContent=size?(size===1?'Número único: 1':'Números de 1 a '+size.toLocaleString('pt-BR')):'Informe uma quantidade inteira entre 1 e 100.000.'
  count.textContent=''
  hint.textContent='Cada número só pode sair uma vez por sorteio.'
  go.disabled=!size
  return
 }
 go.disabled=file.disabled
 const lines=list.value.split(/\r?\n/).map(n=>n.trim().replace(/\s+/g,' ')).filter(Boolean)
 const seen=new Set()
 participants=lines.filter(n=>{
 const key=n.normalize().toLocaleLowerCase('pt-BR')
 if(unique.checked&&seen.has(key))return false
 seen.add(key);return true
 })
 count.textContent=participants.length+' entrada(s) no sorteio'
 hint.textContent=unique.checked?'Cada nome participa uma vez. Maiúsculas e minúsculas são equivalentes.':'Cada linha vale uma chance. Nomes repetidos podem ganhar mais de uma vez.'
}
list.oninput=unique.onchange=qty.oninput=update
update()
go.onclick=()=>{
 update()
 let n=qty.valueAsNumber,pool=participants.slice(),wins=[]
 if(!pool.length||!qty.validity.valid||!Number.isInteger(n)||n>pool.length){
 result.textContent=pool.length?'Escolha entre 1 e '+pool.length+' ganhador(es).':'Adicione participantes primeiro.';return
 }
 while(wins.length<n){
 let m=pool.length,x
 do{x=crypto.getRandomValues(new Uint32Array(1))[0]}while(x>=4294967296-4294967296%m)
 let j=x%m
 wins.push(numeric ? pool[j] : (wins.length+1)+'. '+pool[j])
 pool[j]=pool[m-1];pool.pop()
 }
 if(numeric){
  review.hidden=false
  const row=document.createElement('div')
  row.className='winners'
  for(const value of wins){const badge=document.createElement('span');badge.textContent=value;row.append(badge)}
  el("stage").append(row)
  window.dispatchEvent(new Event('resolveja:uso'))
  review.onclick()
  return
 }else
 result.textContent='Resultado do sorteio\n'+wins.join('\n')
 result.scrollIntoView({block:'nearest'})
}
async function pdfLines(bytes){
 const pdf=await import('./pdf.min.mjs')
 pdf.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
 const doc=await pdf.getDocument({data:bytes,isEvalSupported:false}).promise
 const names=[]
 try{
 for(let i=1;i<=doc.numPages;i++){
 const page=await doc.getPage(i)
 let line='',y
 for(const item of (await page.getTextContent()).items){
 if(!item.transform)continue
 if(line&&Math.abs(item.transform[5]-y)>3){names.push(line);line=''}
 y=item.transform[5]
 line+=item.str
 if(item.hasEOL){names.push(line);line=''}
 }
 names.push(line)
 }
 }finally{await doc.destroy()}
 if(!names.join('').trim())throw 'PDF sem texto selecionável. Use uma lista em TXT ou planilha.'
 return names.join('\n')
}
function decode(bytes){
 try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
 catch{return new TextDecoder('windows-1252').decode(bytes)}
}
file.onchange=async()=>{
 const f=file.files[0]
 if(!f)return
 file.value=''
 const ext=f.name.split('.').pop().toLowerCase()
 status.textContent='Lendo arquivo…'
 file.disabled=go.disabled=list.disabled=el('numbers').disabled=true
 options.hidden=true
 list.value='';update()
 try{
 const bytes=new Uint8Array(await f.arrayBuffer())
 if(ext==='txt')list.value=decode(bytes)
 else if(ext==='pdf')list.value=await pdfLines(bytes)
 else if(['xls','xlsx','csv','ods'].includes(ext)){
 const X=await import('./xlsx.mjs')
 const book=ext==='csv'?X.read(decode(bytes),{type:'string',raw:true}):X.read(bytes)
 sheet.replaceChildren(...book.SheetNames.map(n=>new Option(n,n)))
 sheet.onchange=()=>{
 const rows=X.utils.sheet_to_json(book.Sheets[sheet.value],{header:1,raw:false,blankrows:false})
 const cols=new Set()
 rows.forEach(row=>row.forEach((v,k)=>{if(String(v??'').trim())cols.add(k)}))
 col.replaceChildren(...[...cols].map(k=>new Option(X.utils.encode_col(k)+' · '+(rows[0]?.[k]||'Sem título'),k)))
 const header=k=>/^(nome(s| completo)?|participantes?|name)$/i.test(String(rows[0]?.[k]).trim())
 const match=[...cols].find(header)
 if(match!=null)col.value=match
 skip.onchange=()=>{list.value=rows.slice(+skip.checked).map(r=>String(r[col.value]??'').replace(/[\r\n]+/g,' ')).join('\n');update()}
 col.onchange=()=>{skip.checked=header(col.value);skip.onchange()}
 col.onchange()
 }
 sheet.onchange();options.hidden=false
 }else throw 'Escolha um dos formatos indicados.'
 status.textContent=f.name+' • Confira a lista e remova títulos ou rodapés.'
 }catch(e){status.textContent=typeof e==='string'?e:'Não foi possível ler o arquivo. Confira o formato e se há senha.'}
 finally{file.disabled=go.disabled=list.disabled=el('numbers').disabled=false;update()}
}

function celebrate(row){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 row.style.position='relative'
 const colors=['#ffac19','#ff5094','#29cbb2','#a76aff','#419aff']
 const badges=Array.from(row.children).slice(0,24)
 const centers=badges.map(b=>[b.offsetLeft+b.offsetWidth/2,b.offsetTop+b.offsetHeight/2])
 badges.forEach((badge,i)=>{
  const delay=i*Math.min(180,1200/badges.length)
  badge.animate([{transform:'scale(.65)'},{transform:'scale(1.14)',offset:.45,boxShadow:'0 0 25px #ffbc38'},{transform:'scale(1)'}],{duration:580,delay,easing:'ease-out',fill:'backwards'})
  for(let j=0;j<22;j++){
   const spark=document.createElement('i')
   spark.className='spark'
   spark.setAttribute('aria-hidden','true')
   const angle=j*360/22+i*17
   const radius=68+Math.random()*50
   spark.style.cssText='left:'+(centers[i][0]-6)+'px;top:'+(centers[i][1]-2)+'px;color:'+colors[j%5]
   row.append(spark)
   const frame=(r,y,s,opacity)=>({transform:'translateY('+y+'px) rotate('+angle+'deg) translateX('+r+'px) scale('+s+')',opacity})
   spark.animate([frame(18,0,.35,0),frame(radius*.72,1,1,1),frame(radius,14,.6,.9),frame(radius+10,46,.15,0)],{iterations:Infinity,duration:1250,delay:delay+90+(j%2)*480,fill:'both',easing:'ease-out'})
  }
 })
}
