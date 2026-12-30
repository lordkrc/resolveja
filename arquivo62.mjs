import {PDFDocument,rgb} from './pdf-lib.mjs'
const navy=rgb(.09,.16,.28),blue=rgb(.13,.29,.47),grey=rgb(.84,.87,.91)
const texto=(s,font)=>{
 const normal=s.normalize('NFC').replace(/[\t\r]/g,' ')
 try{font.encodeText(normal)}catch{throw Error('caractere')}
 return normal
}
function linhas(str,font,size,width){
 const lista=[]
 for(const linha of str.split('\n')){
  let atual=''
  for(const palavra of texto(linha,font).split(/ +/)){
   let proposta=atual?atual+' '+palavra:palavra
   if(font.widthOfTextAtSize(proposta,size)>width){
    if(atual)lista.push(atual)
    atual=''
    for(const c of palavra){
     if(font.widthOfTextAtSize(atual+c,size)>width){lista.push(atual);atual=''}
     atual+=c
    }
   }else atual=proposta
  }
  lista.push(atual)
 }
 return lista
}
async function pdf(doc){
 const file=await PDFDocument.create()
 file.setTitle(doc.titulo)
 const regular=await file.embedFont('Helvetica'),bold=await file.embedFont('Helvetica-Bold')
 const w=495,left=50
 let page,y
 function nova(){page=file.addPage([595.28,841.89]);y=788}
 const cabe=h=>{if(y-h<50)nova()}
 function linha(x,l){page.drawLine({start:{x,y},end:{x:x+l,y},color:grey,thickness:.7})}
 function p(str,font=regular,size=11,color=navy,space=10){
  const list=linhas(str,font,size,w)
  cabe(size*1.42*Math.min(2,list.length)+(font===bold?21:0))
  for(const s of list){
   cabe(size*1.42)
   page.drawText(s,{x:left,y:y-size,size,color,font})
   y-=size*1.42
  }
  y-=space
 }
 function table(rows){
  const widths=rows[0].length===5?[55,110,110,110,110]:[196,60,117,122]
  function row(cells,header){
   const font=header?bold:regular
   const matrix=cells.map((c,i)=>linhas(c,font,9,widths[i]-10))
   const height=7+11*Math.max(...matrix.map(a=>a.length))
   if(y-height<50){nova();if(!header)row(rows[0],true)}
   let x=left
   matrix.forEach((lines,i)=>{
    page.drawRectangle({x,y:y-height,width:widths[i],height,borderColor:grey,borderWidth:.45,color:header?blue:rgb(1,1,1)})
    lines.forEach((s,j)=>page.drawText(s,{x:x+5,y:y-12-j*11,font,size:9,color:header?rgb(1,1,1):navy}))
    x+=widths[i]
   })
   y-=height
  }
  cabe(38)
  rows.forEach((r,i)=>row(r,!i));y-=10
 }
 nova()
 if(doc.logo){
  const logo=await file.embedPng(doc.logo),dim=logo.scaleToFit(110,42)
  page.drawImage(logo,{x:left,y:y-dim.height,...dim});y-=dim.height+13
 }
 if(doc.alerta)p(doc.alerta,bold,9,blue)
 p(doc.titulo,bold,19,navy,6);linha(left,w);y-=16
 for(const item of doc.corpo){
  if(typeof item==='string')p(item)
  else if(item.linhas)table(item.linhas)
  else if(item.assinaturas){
   const width=w/item.assinaturas.length
   const matrix=item.assinaturas.map(s=>linhas(s,regular,10,width-22))
   cabe(40+Math.max(...matrix.map(a=>a.length))*13)
   y-=34
   matrix.forEach((lst,i)=>{
    const x=left+width*i
    linha(x,width-20)
    lst.forEach((s,j)=>page.drawText(s,{x,y:y-15-13*j,size:10,font:regular,color:navy}))
   })
  }else{p(item.titulo,bold,11,blue,3);p(item.texto)}
 }
 const pages=file.getPages()
 pages.forEach((pg,i)=>pg.drawText((i+1)+' / '+pages.length,{x:510,y:25,font:regular,size:9,color:blue}))
 return new Blob([await file.save()],{type:'application/pdf'})
}
async function planilha(doc){
 const src='/xlsx.mjs',X=await import(src)
 const rows=[[doc.titulo]]
 for(const item of doc.corpo){
  if(typeof item==='string')rows.push([item])
  else if(item.linhas){
   for(const [i,row] of item.linhas.entries()){
    const cells=[...row]
    if(i&&doc.id===47)for(let j=1;j<4;j++)cells[j]=Number(cells[j].replace(/R\$\s*|\./g,'').replace(',','.'))
    rows.push(cells)
   }
  }else if(item.titulo)rows.push([item.titulo,item.texto])
 }
 const sheet=X.utils.aoa_to_sheet(rows)
 sheet['!cols']=(doc.id===47?[48,22,20,20]:[40,18,18,18,18]).map(wch=>({wch}))
 const wb=X.utils.book_new()
 X.utils.book_append_sheet(wb,sheet,doc.titulo)
 return new Blob([X.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
export const gerar=(doc,formato)=>formato==='xlsx'?planilha(doc):pdf(doc)
