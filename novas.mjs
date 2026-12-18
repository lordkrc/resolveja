import QR from 'qrcode'
const requireValue=(pass,message)=>{if(!pass)throw message}
const localDate=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
const layouts=[
 ['Gerar Pix','Tipo de chave:CPF,CNPJ,Telefone,E-mail,Aleatória','Chave Pix','Nome do recebedor','Cidade','Valor em R$ (opcional)?'],
 ['Gerar currículo','Nome completo','Contato (telefone ou e-mail)','Cargo desejado','Resumo profissional*?','Experiência*?','Formação*','Habilidades e cursos*?'],
 ['Converter para JPG','Arquivo PDF@','Número da página#1'],
 ['Calcular IMC','Peso em kg#','Altura em cm#'],
 ['Calcular idade','Data de nascimento!','Data de referência!'],
 ['Gerar recibo','Nome de quem recebeu','Nome de quem pagou','Valor em R$','Referente a*','Cidade','Data do pagamento!']
]
function field(label){
 const required=!label.endsWith('?')
 const [title,options]=label.replace(/\?$/,'').split(/[:*!@#]/)
 const attrs=required?'required':''
 let control
 if(label.includes(':'))control='<select>'+options.split(',').map(t=>'<option>'+t+'</option>').join('')+'</select>'
 else if(label.includes('*'))control='<textarea maxlength="3500" rows="4" '+attrs+'></textarea>'
 else{
 const props=label.includes('@')?'type=file accept="application/pdf"':label.includes('!')?'type=date max="9999-12-31" value="'+(title.includes('nascimento')?'':localDate())+'"':label.includes('#')?'type=number min="0.01" step="any" value="'+options+'"':'maxlength=180'
 control='<input '+attrs+' '+props+'>'
 }
 return '<label>'+title+control+'</label>'
}
const money=v=>{
 requireValue(/^\d{1,9}([,.]\d{1,2})?$/.test(v)&&+v.replace(',','.')>0,'Digite um valor positivo, sem separador de milhares. Exemplo: 1250,50.')
 return Number(v.replace(',','.')).toFixed(2)
}
function documentOK(key){
 if(/^(\d)\1+$/.test(key))return false
 for(let len=key.length-2;len<key.length;len++){
 let sum=0
 for(let j=0;j<len;j++)sum+=Number(key[j])*(key.length===11?len+1-j:(len-1-j)%8+2)
 if((sum*10%11)%10!==Number(key[len]))return false
 }
 return true
}
export function pix([type,key,name,city,value]){
 const digits=key.replace(/[.()\s/+-]/g,'')
 if(type==='CPF'||type==='CNPJ'){
 requireValue(/^[\d./ -]+$/.test(key)&&/^\d+$/.test(digits)&&digits.length===(type==='CPF'?11:14)&&documentOK(digits),'Confira os dígitos do documento.')
 key=digits
 }else if(type==='Telefone'){
 requireValue(/^\+?[\d ()-]+$/.test(key),'Confira o telefone.')
 key='+'+(digits.length<=11?'55':'')+digits
 requireValue(/^\+55[1-9]\d(?:9\d{8}|[2-5]\d{7})$/.test(key),'Informe um telefone brasileiro com DDD.')
 }else if(type==='E-mail'){
 key=key.toLowerCase()
 requireValue(/^[a-z0-9.!#$%&'*+/=?^_{}|~-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(key)&&key.length<=77,'Confira o e-mail da chave.')
 }else{
 key=key.toLowerCase()
 requireValue(/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(key),'Confira a chave aleatória.')
 }
 const clean=(s,n)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9 ]/g,' ').replace(/\s+/g,' ').trim().slice(0,n)
 name=clean(name,25);city=clean(city,15)
 requireValue(name&&city,'Confira o nome e a cidade.')
 const tag=(id,s)=>id+String(s.length).padStart(2,'0')+s
 const data='000201'+tag('26',tag('00','br.gov.bcb.pix')+tag('01',key))+'520400005303986'+(value?tag('54',money(value)):'')+'5802'+tag('59',name)+tag('60',city)+'62070503***6304'
 let crc=65535
 for(const char of data){
 crc^=char.charCodeAt(0)<<8
 for(let j=0;j<8;j++)crc=((crc<<1)^((crc&32768)?0x1021:0))&65535
 }
 return data+crc.toString(16).toUpperCase().padStart(4,'0')
}
async function pdfFile(cv,[a,b,c,d,e,f,g]){
 const {PDFDocument,rgb}=await import('./pdf-lib.mjs')
 const doc=await PDFDocument.create()
 const normal=await doc.embedFont('Helvetica'),bold=await doc.embedFont('Helvetica-Bold')
 let page,y
 const ink=rgb(.10,.12,.23),purple=rgb(.35,.16,.76)
 function add(){
 page=doc.addPage([595,842]);y=766
 page.drawRectangle({x:0,y:828,width:595,height:14,color:purple})
 }
 add()
 function text(value,size=12,font=normal,color=ink){
 for(const line of value.normalize('NFC').split('\n')){
 let row=''
 const width=t=>font.widthOfTextAtSize(t,size)
 function draw(){
 if(y<54)add()
 page.drawText(row.trim(),{x:48,y,size,font,color})
 y-=size*1.5;row=''
 }
 for(const word of line.trim().split(/\s+/)){
 if(row&&width(row+' '+word)>496)draw()
 if(row)row+=' '
 for(const ch of word){
 if(width(row+ch)>496)draw()
 row+=ch
 }
 }
 draw()
 }
 }
 try{
 if(cv){
 text(a,25,bold);text(c,15,bold,purple);text(b)
 for(const [label,value] of [['Resumo profissional',d],['Experiência',e],['Formação',f],['Habilidades e cursos',g]]){
 if(!value)continue
 y-=18;if(y<95)add()
 text(label,14,bold,purple);text(value)
 }
 }else{
 const price=Number(money(c)).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}).replace(/\u00a0/g,' ')
 text('Recibo de pagamento',25,bold);text(price,21,bold,purple)
 y-=30;text('Recebi de '+b+' a quantia de '+price+' referente a '+d+'.',14)
 y-=25;text(e+', '+f.split('-').reverse().join('/'),13)
 y-=95;if(y<120)add()
 page.drawLine({start:{x:48,y:y+18},end:{x:400,y:y+18},color:ink})
 text(a,14,bold);text('Assinatura de quem recebeu')
 }
 }catch{throw 'Remova emojis e caracteres especiais incompatíveis com o PDF.'}
 return new Blob([await doc.save()],{type:'application/pdf'})
}
async function jpg(file,n){
 requireValue(Number.isInteger(+n)&&n>0,'Escolha uma página inteira a partir de 1.')
 const path='./pdf.min.mjs'
 const lib=await import(path)
 lib.GlobalWorkerOptions.workerSrc='/pdf.worker.min.mjs'
 const job=lib.getDocument({data:await file.arrayBuffer(),isEvalSupported:false})
 try{
 const doc=await job.promise
 requireValue(n<=doc.numPages,'O PDF tem '+doc.numPages+' página(s). Escolha uma página válida.')
 const page=await doc.getPage(+n),base=page.getViewport({scale:1})
 const viewport=page.getViewport({scale:Math.min(3,3000/Math.max(base.width,base.height))})
 const canvas=document.createElement('canvas')
 canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
 await page.render({canvasContext:canvas.getContext('2d'),viewport,background:'white'}).promise
 return await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.94))
 }finally{await job.destroy()}
}
function calculate(i,[a,b]){
 if(i===41){
 requireValue(+a>0&&+b>=50&&+b<=280&&+a<=800,'Confira o peso e informe a altura em centímetros.')
 const imc=a/(b/100)**2
 return 'IMC · '+imc.toFixed(2).replace('.',',')+' kg/m²\n'+(imc<18.5?'Baixo peso':imc<25?'Peso adequado':imc<30?'Sobrepeso':'Obesidade')+'\nTriagem para adultos de 20 a 59 anos, fora da gestação.'
 }
 requireValue(a<=b,'A referência deve ser igual ou posterior ao nascimento.')
 const years=Number(b.slice(0,4))-Number(a.slice(0,4))-Number(b.slice(5)<a.slice(5))
 const days=(Date.parse(b)-Date.parse(a))/86400000
 return years+(years===1?' ano completo':' anos completos')+'\n'+days.toLocaleString('pt-BR')+(days===1?' dia de vida':' dias de vida')
}
export function nova(i,form,out,reset){
 const [action,...fields]=layouts[i-38]
 form.innerHTML=fields.map(field).join('')+'<button class="action">'+action+'</button>'
 const button=form.querySelector('button')
 let url,rev=0
 form.oninput=()=>{
 rev++;reset()
 if(url)URL.revokeObjectURL(url)
 }
 form.onsubmit=async event=>{
 event.preventDefault()
 form.oninput()
 const id=rev
 button.disabled=true
 out.textContent='Processando…'
 try{
 const values=Array.from(form.querySelectorAll('input,select,textarea'),el=>{
 const v=el.files?el.files[0]:el.value.trim()
 requireValue(v||!el.required,'Preencha os campos obrigatórios.')
 return v
 })
 if(i===41||i===42){
  const result=calculate(i,values)
  out.textContent=result
  const copy=document.createElement('button')
  copy.textContent='Copiar resultado'
  copy.onclick=async()=>{
   try{await navigator.clipboard.writeText(result);copy.textContent='Copiado!'}
   catch{copy.textContent='Selecione o resultado para copiar'}
  }
  out.append(copy)
  window.dispatchEvent(new Event('resolveja:uso'))
  return
 }
 let blob,code
 if(i===38){
 code=pix(values)
 const canvas=document.createElement('canvas')
 await QR.toCanvas(canvas,code,{width:1024,margin:4})
 blob=await new Promise(resolve=>canvas.toBlob(resolve))
 }else blob=i===40?await jpg(...values):await pdfFile(i===39,values)
 if(id!==rev)return
 const ext=({38:'png',39:'pdf',40:'jpg',43:'pdf'})[i]
 url=URL.createObjectURL(blob)
 out.replaceChildren()
 if(blob.type.startsWith('image')){
 const img=document.createElement('img')
 img.src=url;img.alt='Prévia do arquivo';out.append(img)
 }
 const link=document.createElement('a')
 link.href=url;link.download=({38:'pix',39:'curriculo',40:'pagina-'+values[1],43:'recibo'})[i]+'.'+ext
 link.textContent='Baixar '+ext.toUpperCase();out.append(link)
 if(code){
 const area=document.createElement('textarea'),copy=document.createElement('button')
 area.readOnly=true;area.value=code;area.setAttribute('aria-label','Pix Copia e Cola')
 copy.textContent='Copiar Pix'
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(code);copy.textContent='Pix copiado'}catch{area.select();copy.textContent='Copie o texto selecionado'}}
 out.append(area,copy,document.createTextNode('\nConfira a chave e o titular no aplicativo do banco antes de pagar.'))
 }
 window.dispatchEvent(new Event('resolveja:uso'))
 }catch(err){if(id===rev)out.textContent=typeof err==='string'?err:'Não foi possível gerar o arquivo. Confira os dados e use um PDF sem senha.'}
 finally{button.disabled=false;out.scrollIntoView({block:'nearest'})}
 }
}
