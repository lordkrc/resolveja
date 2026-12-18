export async function pdfEscala(model,total,tipos,ds){
 const {PDFDocument,rgb}=await import('./pdf-lib.mjs')
 const pdf=await PDFDocument.create()
 const [normal,bold,italic]=await Promise.all(['Helvetica','Helvetica-Bold','Helvetica-Oblique'].map(n=>pdf.embedFont(n)))
 const gray=n=>rgb(n,n,n)
 let page,y
 const {mes,dia,turnos,setor,pessoas,semanas}=model
 const stamp=new Date().toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})
 function text(s,x,t,size=9,font=normal,w=540,center=false){
  s=s.normalize('NFC').replace(/\s+/g,' ')
  const width=font.widthOfTextAtSize(s,size)
  size*=Math.min(1,w/Math.max(1,width))
  if(center)x+=(w-font.widthOfTextAtSize(s,size))/2
  page.drawText(s,{x,y:842-t,font,size,color:gray(.12)})
 }
 const rect=(x,t,width,height,n)=>page.drawRectangle({x,y:842-t-height,width,height,color:gray(n),borderColor:gray(.68),borderWidth:.45})
 function nova(){
  page=pdf.addPage([595,842])
  text('Escala 5×2 · '+mes,26,40,16,bold)
  text((model.alertas?'Revisar cobertura · ':'Rascunho · ')+stamp,407,39,9,normal,160)
  rect(26,50,543,1,.18)
  turnos.forEach((t,i)=>text(t.label,26+i*270,67,9,bold,264))
  text('* Data de feriado     /     Dia e Noite contam horas     /     Feriado = sem serviço     /     — = outro mês',26,82,8)
  text('ResolveJá   ·   Confira domingos, feriados locais e normas coletivas antes de aplicar.',26,818,8)
  text('Página '+pdf.getPageCount(),520,818,8)
  y=97
 }
 const widths=[129,...Array(7).fill(53),43]
 function row(values,header=false){
  let x=26
  const h=header?23:14
  values.forEach((v,j)=>{
   const w=widths[j],ativo=j>0&&j<8&&(v==='Dia'||v==='Noite')
   rect(x,y,w,h,header?.93:1)
   if(ativo)rect(x+3,y+2,w-6,11,v==='Dia'?.89:.76)
   const lines=v.split('\n')
   lines.forEach((l,k)=>text(l,x+3,y+(lines.length>1?9+k*10:header?15:11),header?8.5:9,header||ativo?bold:j>0&&j<8?italic:normal,w-6,j>0))
   x+=w
  })
  y+=h
 }
 nova()
 for(const w of semanas){
  for(let i=0;i<pessoas.length;i+=45){
   const bloco=pessoas.slice(i,i+45)
   if(y+57+14*bloco.length>800)nova()
   text(w.titulo+(i?' · continuação':''),26,y+10,11,bold)
   y+=17
   row(['Colaborador',...w.datas.map((d,k)=>ds[k]+'\n'+d+(model.lista[w.ids[k]]?.feriado?'*':'')),'Horas'],true)
   rect(26,y,543,16,.96)
   text(setor,30,y+11,9,bold)
   y+=16
   for(const p of bloco){
    const turnos=w.ids.map(k=>p.dias[k])
    row([p.nome,...turnos.map(t=>tipos[t]??'—'),total(turnos,dia)])
   }
   y+=13
  }
 }
 return pdf.save()
}
