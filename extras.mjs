import barcode from 'jsbarcode'
const BRL=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}).replace(/\u00a0/g,' ')
function check(ok,msg){if(!ok)throw msg}
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
const png=c=>new Promise(resolve=>c.toBlob(resolve))
const field=(name,label,type='text',attrs='')=>`<label>${label}<input name="${name}" type="${type}" required ${attrs}></label>`
const num=(name,label,value='',min=0,max=1e9,step='0.01')=>field(name,label,'number',`min="${min}" max="${max}" step="${step}" value="${value}"`)
const image=label=>field('photo',label,'file','accept="image/png,image/jpeg,image/webp"')
const select=(n,l,opts)=>'<label>'+l+'<select name="'+n+'">'+opts.map(x=>'<option>'+x+'</option>').join('')+'</select></label>'
const item=()=>'<fieldset>'+field('item','Produto ou serviço','text','maxlength=55')+num('qty','Quantidade',1,.01,99999)+num('price','Preço unitário (R$)','',0,9999999)+'<button type="button" class="remove">Excluir item</button></fieldset>'
const forms=[
 image('Foto (PNG, JPG ou WebP)')+field('tol','Tolerância da cor','range','min=0 max=180 value=35')+'<p>Toque na prévia para escolher a cor do fundo.</p>',
 field('doc','Documento PDF','file','accept="application/pdf"')+num('page','Página',1,1,99999,1)+image('Imagem da assinatura')+field('size','Largura da assinatura','range','min=5 max=65 value=28')+'<p>Toque na página para posicionar a assinatura.</p>',
 num('salary','Salário mensal (R$)','',.01)+num('div','Divisor mensal',220,1,744)+num('hours','Horas extras',2,0,744)+num('rate','Adicional (%)',50,0,1000)+num('hours2','Horas com outro adicional',0,0,744)+num('rate2','Outro adicional (%)',100,0,1000),
 field('issuer','Fornecedor e contato','text','maxlength=95')+field('client','Cliente','text','maxlength=95')+'<div id="items">'+item()+'</div><button type="button" id="add">+ Adicionar item</button>'+field('terms','Pagamento, prazo e validade','text','maxlength=180'),
 select('system','Sistema',['Price','SAC'])+num('amount','Valor do bem (R$)','',.01)+num('entry','Entrada (R$)',0)+num('months','Prazo em meses',12,1,600,1)+num('interest','Juros mensais (%)',1,0,100,'0.0001'),
 select('format','Formato',['Code 128','EAN-13'])+field('code','Código','text','maxlength=48')
]
function calc(i,v){
 if(i===46){
 const base=v.salary/v.div,extra=base*(1+v.rate/100)
 const segundo=base*(1+v.rate2/100)*v.hours2
 check(+v.hours + +v.hours2>0 && +v.hours + +v.hours2<=744,'Confira a soma das horas do mês.')
 return ['Total bruto · '+BRL(extra*v.hours+segundo),'Primeiro grupo · '+BRL(extra*v.hours),'Segundo grupo · '+BRL(segundo),'Hora normal · '+BRL(base),'Hora do primeiro grupo · '+BRL(extra)].join('\n')
 }
 const p=v.amount-v.entry,n=+v.months,r=v.interest/100
 check(p>0,'A entrada deve ser menor que o preço do bem.')
 let first,last,total
 if(v.system==='Price'){
 first=last=r?p*r/-Math.expm1(-n*Math.log1p(r)):p/n
 total=first*n
 }else{
 first=p/n+p*r;last=p/n*(1+r);total=(first+last)*n/2
 }
 const outro=v.system==='Price'?'SAC':'Price'
 const outroTotal=outro==='SAC'?p+p*r*(n+1)/2:(r?p*r*n/-Math.expm1(-n*Math.log1p(r)):p)
 return ['Sistema · '+v.system,'Valor financiado · '+BRL(p),'Primeira parcela · '+BRL(first),'Última parcela · '+BRL(last),'Juros · '+BRL(total-p),'Total com entrada · '+BRL(total+Number(v.entry)),'Total com entrada em '+outro+' · '+BRL(outroTotal+Number(v.entry)),'Diferença entre os sistemas · '+BRL(Math.abs(total-outroTotal))].join('\n')
}
async function quote(form,v){
 const {PDFDocument,rgb}=await import('./pdf-lib.mjs')
 const doc=await PDFDocument.create(),regular=await doc.embedFont('Helvetica'),bold=await doc.embedFont('Helvetica-Bold')
 let p,y
 const purple=rgb(.36,.15,.76)
 function text(s,x,width,size=11,font=regular,color=rgb(.1,.11,.21)){
  let row=''
  for(const word of s.trim().split(/\s+/)){
   if(font.widthOfTextAtSize(row+word,size)>width&&row){p.drawText(row,{x,y,font,size,color});y-=size+5;row=''}
   for(const c of word){
    if(font.widthOfTextAtSize(row+c,size)>width){p.drawText(row,{x,y,font,size,color});y-=size+5;row=''}
    row+=c
   }
   row+=' '
  }
  p.drawText(row.trim(),{x,y,font,size,color})
 }
 function page(){
  p=doc.addPage([595,842]);y=774
  p.drawRectangle({x:0,y:827,width:595,height:15,color:purple})
  text('Orçamento',42,320,26,bold,purple);text(new Date().toLocaleDateString('pt-BR'),480,80)
  y-=36;text('Fornecedor · '+v.issuer,42,510,12,bold)
  y-=23;text('Cliente · '+v.client,42,510,12)
  y-=40
  ;['Descrição','Qtd.','Unitário','Subtotal'].forEach((s,j)=>text(s,[42,272,330,440][j],100,11,bold,purple))
  y-=26
 }
 page()
 let total=0
 for(const row of form.querySelectorAll('fieldset')){
  if(y<120)page()
  const [label,q,u]=Array.from(row.querySelectorAll('input'),el=>el.value.trim())
  check(label,'Preencha a descrição dos itens.')
  const cents=Math.round(Math.round(q*100)*Math.round(u*100)/100)
  total+=cents
  text(q,272,55,10);text(BRL(+u),330,105,10);text(BRL(cents/100),440,120,10,bold)
  text(label,42,218);y-=25
 }
 if(y<175)page()
 y-=18;text('Total · '+BRL(total/100),42,510,19,bold,purple)
 y-=35;text(v.terms,42,510,12)
 return new Blob([await doc.save()],{type:'application/pdf'})
}
async function preview(i,v){
 let source,bitmap,viewport
 if(i===45){
  check(v.doc.size&&+v.page>=1,'Escolha um PDF e informe a página.')
  const lib=await import('./pdf.min.mjs')
  lib.GlobalWorkerOptions.workerSrc='/pdf.worker.min.mjs'
  const task=lib.getDocument({data:await v.doc.arrayBuffer(),isEvalSupported:false})
  try{
   const doc=await task.promise
   check(+v.page<=doc.numPages,'O documento tem '+doc.numPages+' página(s).')
   const page=await doc.getPage(+v.page),base=page.getViewport({scale:1})
   viewport=page.getViewport({scale:1600/Math.max(base.width,base.height)})
   source=canvas(Math.ceil(viewport.width),Math.ceil(viewport.height))
   await page.render({canvasContext:source.getContext('2d'),viewport}).promise
  }finally{await task.destroy()}
 }
 check(v.photo.size,'Escolha uma imagem.')
 bitmap=await createImageBitmap(v.photo)
 const scale=Math.min(1,(i===45?1200:3200)/Math.max(bitmap.width,bitmap.height))
 const pic=canvas(Math.max(1,bitmap.width*scale),Math.max(1,bitmap.height*scale))
 pic.getContext('2d').drawImage(bitmap,0,0,pic.width,pic.height);bitmap.close()
 const {width:w,height:h}=source||pic
 const result=canvas(w,h),ctx=result.getContext('2d')
 let x=i===45?.5:0,y=i===45?.8:0,rect
 const original=pic.getContext('2d',{willReadFrequently:true}).getImageData(0,0,pic.width,pic.height)
 function draw(value){
  if(i===44){
   const pixels=new Uint8ClampedArray(original.data)
   const pos=4*(Math.min(h-1,Math.floor(y*h))*w+Math.min(w-1,Math.floor(x*w)))
   const [r,g,b]=pixels.subarray(pos,pos+3)
   for(let j=0;j<pixels.length;j+=4){
    const dist=(pixels[j]-r)**2+(pixels[j+1]-g)**2+(pixels[j+2]-b)**2
    if(dist<=value*value)pixels[j+3]=0
   }
   ctx.putImageData(new ImageData(pixels,w,h),0,0)
  }else{
   ctx.drawImage(source,0,0)
   const factor=Math.min(value*w/100/pic.width,.85*h/pic.height)
   const a=factor*pic.width,b=factor*pic.height
   rect=[Math.min(w-a,Math.max(0,x*w-a/2)),Math.min(h-b,Math.max(0,y*h-b/2)),a,b]
   ctx.drawImage(pic,...rect)
  }
 }
 async function save(){
  if(i===44)return png(result)
  const {PDFDocument,degrees}=await import('./pdf-lib.mjs')
  const doc=await PDFDocument.load(await v.doc.arrayBuffer())
  const image=await doc.embedPng(await (await png(pic)).arrayBuffer())
  const [left,top,a,b]=rect
  const [px,py]=viewport.convertToPdfPoint(left,top+b)
  const k=Math.abs(viewport.transform.find(n=>n!==0))
  doc.getPage(v.page-1).drawImage(image,{x:px,y:py,width:a/k,height:b/k,rotate:degrees(viewport.rotation)})
  return new Blob([await doc.save()],{type:'application/pdf'})
 }
 return {result,draw,save,point:(a,b)=>{x=a;y=b}}
}
export function setup(i,form,out){
 const index=i-44
 form.innerHTML=forms[index]+'<div class="preview"></div><button type="submit" class="action">'+['Gerar PNG','Aplicar assinatura','Calcular','Gerar orçamento','Simular','Gerar código'][index]+'</button>'
 const box=form.querySelector('.preview'),submit=form.querySelector('.action')
 let url,revision=0,current,pending
 const values=()=>Object.fromEntries(Array.from(new FormData(form),([k,v])=>[k,typeof v==='string'?v.trim():v]))
 function clear(){
  revision++
  if(url)URL.revokeObjectURL(url)
  out.replaceChildren()
 }
 if(i===47){
  const items=form.querySelector('#items')
  form.querySelector('#add').onclick=()=>{items.insertAdjacentHTML('beforeend',item());clear()}
  items.onclick=e=>{if(e.target.matches('.remove')&&items.children.length>1){e.target.closest('fieldset').remove();clear()}}
 }
 const range=form.querySelector('[type=range]')
 form.oninput=e=>{
  clear()
  if(!range)return
  if(e.target===range){current?.draw(range.value);return}
  const v=values()
  current=null;pending=null;box.replaceChildren()
  if(!v.photo.size||i===45&&(!v.doc.size||!v.page))return
  box.textContent='Preparando prévia…'
  const request=pending=preview(i,v)
  request.then(obj=>{
   if(request!==pending)return
   current=obj;box.replaceChildren(obj.result);obj.draw(range.value)
   obj.result.onclick=e=>{
    clear()
    const r=obj.result.getBoundingClientRect()
    obj.point((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
    obj.draw(range.value)
   }
  }).catch(err=>{if(request===pending)box.textContent=typeof err==='string'?err:'Confira os arquivos. Use PDF sem senha e imagem PNG, JPG ou WebP.'})
 }
 form.onsubmit=async e=>{
  e.preventDefault();clear()
  const id=revision,v=values()
  submit.disabled=true
  try{
   check(Object.values(v).every(x=>x!==''),'Preencha todos os campos.')
   if(i===46||i===48){
    const text=calc(i,v)
    out.textContent=text
    const copy=document.createElement('button')
    copy.textContent='Copiar resultado'
    copy.onclick=async()=>{try{await navigator.clipboard.writeText(text);copy.textContent='Copiado!'}catch{copy.textContent='Selecione o texto para copiar'}}
    out.append(copy)
   }else{
    let blob
    if(i===49){
     const c=canvas(1,1),ean=v.format==='EAN-13'
     check(ean?/^\d{12,13}$/.test(v.code):/^[ -~]+$/.test(v.code),'Use 12 ou 13 dígitos para EAN-13 ou caracteres sem acentos para Code 128.')
     try{barcode(c,v.code,{format:ean?'EAN13':'CODE128',width:4,height:190,margin:52,fontSize:32})}catch{throw 'Confira o código e o dígito verificador.'}
     blob=await png(c)
    }else if(i===47)blob=await quote(form,v)
    else{
     if(!current&&pending)await pending
     if(id!==revision)return
     check(current,'Confira os arquivos e a prévia.')
     blob=await current.save()
    }
    if(id!==revision)return
    url=URL.createObjectURL(blob)
    if(i===49){const img=document.createElement('img');img.src=url;img.alt='Código de barras';out.append(img)}
    const a=document.createElement('a')
    a.href=url;a.download=['sem-fundo.png','assinado.pdf','','orcamento.pdf','','etiqueta.png'][index]
    a.textContent='Baixar '+a.download.split('.')[1].toUpperCase()
    out.append(a)
   }
   window.dispatchEvent(new Event('resolveja:uso'))
  }catch(err){if(id===revision)out.textContent=typeof err==='string'?err:'Confira os arquivos e remova emojis ou caracteres especiais.'}
  finally{submit.disabled=false;out.scrollIntoView({block:'nearest'})}
 }
}
