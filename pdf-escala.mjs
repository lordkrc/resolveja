const pad=n=>String(n).padStart(2,'0')
const hora=n=>pad(Math.floor(n/60))+':'+pad(n%60)
const data=s=>s.split('/').map(pad).join('/')
const trabalha=t=>t===0||t===1

export function paginar(n,a3){
 const paginas=Math.ceil(n/(a3?21:12))
 // Distribui as linhas para não deixar a última folha quase vazia.
 return Array.from({length:paginas},(_,i)=>[Math.floor(i*n/paginas),Math.floor((i+1)*n/paginas)])
}

export async function pdfEscala(model,total,tipos,ds,{a3=false,mono=false,semana=-1,horarios=true}={}){
 const {PDFDocument,rgb}=await import('./pdf-lib.mjs')
 const pdf=await PDFDocument.create()
 const [normal,bold]=await Promise.all(['Helvetica','Helvetica-Bold'].map(n=>pdf.embedFont(n)))
 const {arquivo,dia,turnos,setor,pessoas,semanas,lista}=model
 pdf.setTitle('Escala 5x2 · '+setor+' · '+model.mes)
 const [W,H]=a3?[1190.55,841.89]:[841.89,595.28]
 const x=a3?36:29,R=W-x,largura=R-x
 const blocos=paginar(pessoas.length,a3)
 const semanasPDF=semana<0?semanas:[semanas[semana]]
 const stamp=new Date().toLocaleString('pt-BR',{dateStyle:'short',timeStyle:horarios?'short':undefined})
 function cor(hex){
  const [r,g,b]=hex.match(/../g).map(c=>parseInt(c,16)/255)
  const l=.299*r+.587*g+.114*b
  return mono?rgb(l,l,l):rgb(r,g,b)
 }
 const [azul,roxo,sub,branco,linha,claro,verde,menta,rodape,lilas]=
  ['162641','5436B7','42536B','FFFFFF','B3C0D1','F1F5FA','11563F','D6F1E6','E4EAF4','F0EDFC'].map(cor)
 let page
 const rect=(u,y,width,height,color)=>page.drawRectangle({x:u,y:H-y-height,width,height,color})
 function texto(s,u,y,w,size=11,font=bold,color=azul,alinha=0){
  s=String(s).normalize('NFC').replace(/\s+/g,' ')
  const largura=font.widthOfTextAtSize(s,size)
  size*=Math.min(1,w/Math.max(1,largura))
  page.drawText(s,{x:u+alinha*(w-font.widthOfTextAtSize(s,size)),y:H-y,font,size,color})
 }
 const [ano,mes]=arquivo.split('-').map(Number)
 const meses=new Date(ano,mes-1,1).toLocaleString('pt-BR',{month:'long'})
 const nomeW=a3?221:157,horasW=a3?75:54,cel=(largura-nomeW-horasW)/7
 const bordas=[x,...Array.from({length:8},(_,j)=>x+nomeW+j*cel),R]
 const centro=(s,j,y,tam,font=bold,color=azul)=>texto(s,bordas[j]+3,y,bordas[j+1]-bordas[j]-6,tam,font,color,.5)
 const faixa=(j,u,y,w,h)=>{
  rect(u,y,w,h,j?roxo:azul)
  texto('AB'[j],u,y+h*.66,w,Math.min(h*.57,15),bold,branco,.5)
 }
 for(const w of semanasPDF){
  const dentro=w.ids.filter(i=>lista[i])
  const titulo=dentro[0]+1+(dentro.length>1?' a '+(dentro.at(-1)+1):'')+' de '+meses+' de '+ano
  const feriados=dentro.filter(k=>lista[k].feriado).map(k=>pad(k+1)+'/'+pad(mes)+' '+(lista[k].evento||'Feriado'))
  const contagem=w.ids.map(k=>lista[k]?pessoas.filter(p=>trabalha(p.dias[k])).length:'—')
  for(const [inicio,fim] of blocos){
   page=pdf.addPage([W,H])
   rect(x,25,4,44,roxo)
   texto(setor+'   /   ESCALA 5×2',x+14,36,largura-215,12,bold,roxo)
   texto(titulo,x+14,64,largura-215,24)
   texto('ResolveJá',R-190,40,190,16,bold,roxo,1)
   texto('Semana '+(semanas.indexOf(w)+1)+'  ·  Equipe '+(inicio+1)+'–'+fim+' de '+pessoas.length,R-210,63,210,11,normal,sub,1)
   turnos.forEach((t,j)=>{
    const tam=(largura-10)/2,u=x+j*(tam+10)
    rect(u,83,tam,34,j?lilas:claro)
    faixa(j,u,83,34,34)
    if(!horarios){
     texto('Turno '+tipos[j],u+46,105,tam-54,13)
     return
    }
    texto(hora(t.ini)+' às '+hora(t.fim),u+44,105,122,12,normal,azul)
    const pausa=t.detalhe||t.label.split(' · ').at(-1)
    texto(pausa[0].toUpperCase()+pausa.slice(1),u+175,105,tam-185,11,normal,sub)
   })
   rect(x,130,largura,40,azul)
   rect(bordas[6],130,cel*2,40,roxo)
   centro('Equipe',0,154,12,bold,branco)
   centro('Horas',8,154,11,bold,branco)
   w.ids.forEach((k,j)=>{
    centro(ds[j].toUpperCase(),j+1,145,10,bold,branco)
    centro(data(w.datas[j])+(lista[k]?.feriado?' *':''),j+1,162,13,bold,branco)
   })
   const h=Math.min(a3?52:40,(H-273)/(fim-inicio))
   let y=170
   for(let i=inicio;i<fim;i++){
    const p=pessoas[i],dias=w.ids.map(k=>p.dias[k])
    const turnosAtivos=new Set(dias.filter(trabalha))
    const misto=turnosAtivos.size>1
    if(i%2)rect(x,y,largura,h,claro)
    const mid=y+h/2
    if(turnosAtivos.size===1)faixa([...turnosAtivos][0],x+6,mid-9,18,18)
    if(misto)texto('A/B',x+3,mid+3,24,10,bold,roxo,.5)
    const nome=p.nome.normalize('NFC').replace(/\s+/g,' '),espaco=nomeW-35
    if(bold.widthOfTextAtSize(nome,10)>espaco){
     let meio=Math.ceil(nome.length/2)
     for(const m of nome.matchAll(/ /g))if(Math.abs(m.index-nome.length/2)<5){meio=m.index;break}
     texto(nome.slice(0,meio),x+30,mid-2,espaco,10)
     texto(nome.slice(meio).trim(),x+30,mid+9,espaco,10)
    }else texto(nome,x+30,mid+4,espaco,12)
    dias.forEach((t,j)=>{
     if(trabalha(t)){
      const letra='AB'[t]
      const role=p.funcoes?.[w.ids[j]]
      if(role){
       centro((misto?letra+' · ':'')+role,j+1,mid+(horarios?-1:4),a3?13:11,bold,roxo)
       if(horarios)centro(hora(turnos[t].ini)+' – '+hora(turnos[t].fim),j+1,mid+10,a3?10:9,normal,sub)
      }else if(horarios){
       const intervalo=hora(turnos[t].ini)+' – '+hora(turnos[t].fim)
       centro((misto?letra+'  ':'')+intervalo,j+1,mid+3.5,a3?12:10.5,normal,sub)
      }else centro(letra,j+1,mid+4,a3?14:12,bold,t?roxo:azul)
     }else if(t===2){
      rect(bordas[j+1],y,cel,h,menta)
      centro('FOLGA',j+1,mid+4,a3?13:11,bold,verde)
     }else centro(tipos[t]??'—',j+1,mid+4,11,normal,sub)
    })
    centro(total(dias,dia),8,mid+4,12)
    rect(x,y,largura,.55,linha)
    y+=h
   }
   rect(x,y,largura,27,rodape)
   texto('Em serviço · equipe toda',x+7,y+17,nomeW-12,10)
   contagem.forEach((v,j)=>centro(v,j+1,y+18,12))
   bordas.forEach(u=>rect(u,170,.55,y+27-170,linha))
   rect(x,y+27,largura,.55,linha)
   texto(feriados.length?'* '+feriados.join('   /   '):'Sem feriado nesta semana do mês',x,y+44,largura,10,bold,roxo)
   texto((horarios?'Entrada – saída.':'A e B indicam os turnos.')+'   O traço indica outro mês.   Horas sem intervalo, apenas nos dias deste mês.',x,y+60,largura,10,normal,sub)
   texto((model.alertas||model.semFuncao?.length?'Revisar escala   ·   ':'')+'Gerada em '+stamp,x,H-17,largura-120,9,bold,sub)
   texto('Página '+pdf.getPageCount()+' de '+blocos.length*semanasPDF.length,R-110,H-17,110,9,bold,sub,1)
  }
 }
 return pdf.save()
}
