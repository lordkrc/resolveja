import {Document,Packer,Paragraph,TextRun,ImageRun,Table,TableRow,TableCell,WidthType} from 'docx'
export async function gerar(doc){
 const children=[],compact=doc.id===62
 const par=(text,bold=false,size=22,after=150,color='152743')=>new Paragraph({
  keepNext:bold,spacing:{after,line:compact?230:295},
  children:text.split('\n').map((line,i)=>new TextRun({text:line,break:i?1:0,bold,size,color,font:'Arial'}))
 })
 if(doc.logo){
  const img=new Image();img.src=doc.logo;await img.decode()
  const scale=Math.min(140/img.width,50/img.height)
  children.push(new Paragraph({children:[new ImageRun({type:'png',data:new Uint8Array(await (await fetch(doc.logo)).arrayBuffer()),transformation:{width:img.width*scale,height:img.height*scale}})]}))
 }
 if(doc.alerta)children.push(par(doc.alerta,true,18))
 children.push(par(doc.titulo,true,34,220))
 for(const item of doc.corpo){
  if(typeof item==='string')children.push(par(item))
  else if(item.linhas){
   const sizes=compact?[11,22,22,22,23]:[40,13,23,24]
   children.push(new Table({width:{size:100,type:WidthType.PERCENTAGE},columnWidths:sizes.map(n=>n*96),
    rows:item.linhas.map((cells,i)=>new TableRow({tableHeader:!i,cantSplit:true,children:cells.map((c,j)=>new TableCell({
     width:{size:sizes[j],type:WidthType.PERCENTAGE},shading:{fill:i?'FFFFFF':'E4ECF6'},
     children:[new Paragraph({spacing:{before:30,after:30},children:[new TextRun({text:c,font:'Arial',bold:!i,size:18})]})]
    }))}))}))
  }else if(item.assinaturas){
   children.push(par(''))
   for(const s of item.assinaturas)children.push(par('__________________________    '+s,false,20,180))
  }else children.push(par(item.titulo,true,22,55,'254A77'),par(item.texto))
 }
 return Packer.toBlob(new Document({title:doc.titulo,creator:'ResolveJá',sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:960,bottom:960,left:1120,right:1120}}},children}]}))
}
