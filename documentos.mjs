import {modelos,reais} from './modelos62.mjs'
const pad=n=>String(n).padStart(2,'0')
const tempo=m=>Math.floor(m/60)+'h'+pad(m%60)
const el=(tag,text,cls)=>{
 const node=document.createElement(tag)
 if(text!==undefined)node.textContent=text
 if(cls)node.className=cls
 return node
}
function btn(name,fn,cls){
 const b=el('button',name,cls);b.type='button';b.onclick=fn;return b
}
function campo([key,label,ex,tipo]){
 const op=label.endsWith('?')
 const wrap=el('label',op?label.slice(0,-1)+' (opcional)':label)
 const control=el(Array.isArray(tipo)?'select':tipo==='area'?'textarea':'input')
 if(Array.isArray(tipo))for(const t of tipo)control.add(new Option(t,t))
 else if(tipo==='date'||tipo==='time')control.type=tipo
 else{
  control.placeholder=ex
  control.maxLength=tipo==='area'?2500:180
  if(tipo==='moeda'||tipo==='saldo')control.inputMode='decimal'
 }
 control.name=key;control.required=!op;wrap.append(control)
 return wrap
}
function moeda(texto){
 const s=texto.trim()
 if(!/^(?:\d{1,9}(?:[.,]\d{1,2})?|\d{1,3}(?:\.\d{3}){1,2}(?:,\d{1,2})?)$/.test(s))return null
 const n=s.includes(',')||/\.\d{3}$/.test(s)?s.replaceAll('.','').replace(',','.'):s
 return Math.round(Number(n)*100)
}
function mostrar(doc,box){
 box.replaceChildren()
 if(doc.logo){const img=el('img');img.src=doc.logo;img.alt='Logotipo';box.append(img)}
 if(doc.alerta)box.append(el('div',doc.alerta,'aviso62'))
 box.append(el('h2',doc.titulo))
 for(const item of doc.corpo){
  if(typeof item==='string')box.append(el('p',item))
  else if(item.linhas){
   const table=el('table')
   item.linhas.forEach((row,i)=>{
    const tr=table.insertRow()
    row.forEach(c=>tr.append(el(i?'td':'th',c)))
   })
   box.append(table)
  }else if(item.assinaturas){
   const div=el('div',undefined,'assinaturas62')
   for(const nome of item.assinaturas)div.append(el('span',nome))
   box.append(div)
  }else box.append(el('h3',item.titulo),el('p',item.texto))
 }
}
async function imagem(file){
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024)throw Error('Selecione uma imagem PNG, JPG ou WebP de até 5 MB.')
 const img=await createImageBitmap(file)
 const scale=Math.min(1,640/img.width,260/img.height)
 const canvas=el('canvas')
 canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale))
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
 img.close()
 return canvas.toDataURL('image/png')
}
function ponto(f,records,branco){
 const [ano,mes]=f.mes.value.split('-').map(Number)
 const dias=ano&&mes?new Date(ano,mes,0).getDate():31
 const itens=[['Dia','Entrada','Saída','Pausa','Total']]
 let total=0
 for(let i=1;i<=dias;i++){
  const r=!branco&&records?.get(String(i))
  if(r)total+=r.min
  itens.push(r?[pad(i),r.entrada,r.saida+(r.saida<r.entrada?' +1':''),r.pausa+' min',tempo(r.min)]:[pad(i),'','','',''])
 }
 return {nome:!branco&&f.pessoa.value.trim()||'__________________',mes:mes?pad(mes)+'/'+ano:'__/____',itens,total:branco?'________':tempo(total)}
}
function orcamento(form,v,branco){
 let sum=0,ok=true
 v.itens=[['Descrição','Qtd.','Unitário','Subtotal']]
 const rows=[...form.querySelectorAll('#items fieldset')]
 if(branco){for(let x=0;x<6;x++)v.itens.push(['','','','']);v.total='________';return}
 for(const row of rows){
  const {qty,price}=row.elements
  const item=row.elements.namedItem('item')
  const n=qty.valueAsNumber,c=moeda(price.value)
  price.setCustomValidity(c===null?'Informe um valor como 125,50.':'')
  const valid=c!==null&&qty.validity.valid&&n>0
  const sub=valid?Math.round(n*c):0
  sum+=sub
  ok=ok&&valid
  v.itens.push([item.value.trim()||'________',qty.value.replace('.',','),c===null?'—':reais(c/100),valid?reais(sub/100):'—'])
 }
 v.total=ok?reais(sum/100):'—'
}
export function editor(id,form,out,folha){
 const modelo=modelos[id],campos=modelo.campos||[],f=form.elements
 const main=form.closest('main'),cols=form.closest('.columns'),lesson=cols.querySelector('.lesson')
 main.classList.add('editor62')
 const nome=main.querySelector('#name')
 if(id===39||id===47||id===43)nome.textContent=({39:'Currículo',43:'Recibo simples',47:'Orçamento de serviços'})[id]
 form.replaceChildren()
 form.autocomplete='off'
 const preview=el('div',undefined,'previa62')
 const top=el('div',undefined,'top62'),paper=el('div',undefined,'papel62'),actions=el('div',undefined,'acoes62')
 const status=el('div',undefined,'msg62')
 status.setAttribute('role','status')
 top.append(el('h2','Prévia do documento'),el('span','A4'))
 preview.id='previa';preview.append(top,paper,actions,status)
 cols.after(lesson);cols.append(preview)
 let logo='',imgRev=0,ocupado=false,registros,started=false
 const warning=id===75?'A instituição deve conferir e assinar. Esta declaração não substitui atestado médico nem garante abono de faltas.':id===77?'Consulte o ponto de retirada antes de usar. Ele pode exigir formulário próprio, documentos e cópias.':id===74?'Rascunho para conferência. Consulte o formulário oficial e as exigências de viagem antes do embarque.':id>=70&&id<=73?'Minuta para revisão. Confira as condições e formalidades com um profissional antes de assinar.':''
 const toolbar=el('div',undefined,'barra62')
 form.before(toolbar)
 if(warning)toolbar.before(el('p',warning,'nota62'))
 const go=btn('Ver prévia ↓',()=>{preview.scrollIntoView({block:'start'});preview.focus({preventScroll:true})},'mobile62')
 preview.tabIndex=-1
 const option=el('div',undefined,'logo62'),file=el('input')
 file.type='file';file.accept='image/jpeg,image/png,image/webp';file.hidden=true
 const limparLogo=btn('Remover logo',()=>{imgRev++;logo='';file.value='';limparLogo.hidden=true;atualizar()})
 limparLogo.hidden=true
 option.append(file,btn('+ Adicionar logo',()=>file.click()),limparLogo)
 file.onchange=async()=>{
  const selected=file.files[0]
  if(!selected)return
  const current=++imgRev
  status.textContent='Preparando logo…'
  try{
   const result=await imagem(selected)
   if(current!==imgRev)return
   logo=result;limparLogo.hidden=false;atualizar()
  }catch(e){if(current===imgRev){file.value='';status.textContent='Use PNG, JPG ou WebP válido de até 5 MB.';status.scrollIntoView({block:'nearest'})}}
 }
 const select=key=>form.querySelector('[name="'+key+'"]')
 function addItem(text='',n=1,c=''){
  const row=el('fieldset')
  const label=campo(['item','Produto ou serviço','Revisão técnica'])
  const qty=campo(['qty','Quantidade','1'])
  const price=campo(['price','Unitário em R$','80,00','moeda'])
  const pair=el('div',undefined,'pair57');pair.append(qty,price)
  row.append(label,pair,btn('Excluir item',()=>{row.remove();atualizar()},'remove'))
  row.elements.namedItem('item').value=text
  Object.assign(row.elements.qty,{type:'number',step:'0.01',min:'0.01',max:'99999',value:n})
  row.elements.price.value=c
  form.querySelector('#items').append(row)
 }
 function documento(branco=false){
  const v={}
  if(id===62)Object.assign(v,ponto(f,registros,branco))
  for(const [k,label,,type,cond] of campos){
   if(type==='itens'){orcamento(form,v,branco);continue}
   const input=select(k)
   if(!branco){
    input.disabled=!!cond&&!cond(v)
    input.parentElement.hidden=input.disabled
    input.setCustomValidity(input.required&&input.value&&!input.value.trim()?'Preencha este campo.':'')
   }
   if(input.disabled)continue
   const value=branco&&!Array.isArray(type)?'':input.value.trim()
   v[k]=value||(label.endsWith('?')&&!branco?'':branco&&type==='area'?'______________________________\n______________________________':'____________')
   if(type==='date'&&value)v[k]=value.split('-').reverse().join('/')
   if((type==='moeda'||type==='saldo')&&!branco){
    const cents=moeda(value)
    if(type==='moeda')v.centavos=cents
    if(cents>0)v[k]=reais(cents/100)
    else{input.setCustomValidity('Informe um valor positivo, por exemplo 150,00.');v[k]='____________'}
   }
  }
  if(!branco){
   if(id===75&&select('chegada').value&&select('partida').value&&select('partida').value<=select('chegada').value)select('partida').setCustomValidity('A saída precisa ser posterior à chegada no mesmo dia.')
   const fim=select('fim')||select('saida')
   const ini=select('inicio')||select('data')
   if(fim&&ini&&fim.type==='date'&&fim.value&&ini.value>fim.value)fim.setCustomValidity('A data final deve ser igual ou posterior à inicial.')
  }
  if(id===39&&branco)v.nome='Nome · __________________________'
  return {titulo:id===39&&v.nome!=='____________'?v.nome:modelo.titulo,corpo:modelo.corpo(v).filter(Boolean),alerta:warning,logo,id}
 }
 function atualizar(){
  status.textContent=''
  mostrar(documento(),paper)
 }
 function exemplo(){
  if([...form.querySelectorAll('input:not([type=number]),textarea')].some(x=>x.value)&&!confirm('Substituir os dados atuais por um exemplo fictício?'))return
  for(const [k,,ex,type] of campos){
   if(type==='itens'){form.querySelector('#items').replaceChildren();addItem('Serviço de revisão',2,'80,00');addItem('Material',1,'25,00')}
   else select(k).value=ex
  }
  atualizar()
  status.textContent='Exemplo fictício carregado. Substitua os dados antes de usar.'
 }
 if(id===62){
  folha(form,out,dias=>{registros=dias;atualizar()})
  toolbar.append(btn('Usar exemplo',()=>{
   if(registros?.has('1')&&!confirm('Substituir o dia 1 pelo exemplo de jornada?'))return
   f.dia.value='1';f.entrada.value='08:00';f.saida.value='17:00';f.pausa.value=60
   form.requestSubmit()
   status.textContent='Dia 1 registrado como exemplo. Revise ou exclua essa linha antes de usar a folha.'
  }))
  form.querySelector('#note60').textContent='Registre cada dia para incluí-lo na prévia. Para imprimir em branco, basta escolher o mês.'
 }else{
  toolbar.append(btn('Usar exemplo',exemplo))
  for(const field of campos){
   if(field[3]==='itens'){
    const box=el('div');box.id='items';form.append(box,btn('+ Adicionar item',()=>{addItem();atualizar();box.lastChild.elements.namedItem('item').focus()}))
    addItem()
   }else form.append(campo(field))
  }
  form.onsubmit=e=>{e.preventDefault();go.click()}
  form.append(btn('Ver prévia e baixar ↓',()=>go.click(),'action mobile62'))
 }
 toolbar.append(btn('Limpar',()=>{
  if(!confirm('Apagar os dados deste modelo, incluindo o logo e todos os registros desta aba?'))return
  form.reset()
  if(id===47){form.querySelector('#items').replaceChildren();addItem()}
  limparLogo.click();started=false
 }),go)
 form.before(option)
 if(id===74){
  const dica=el('p','Para viagens internacionais, consulte também as orientações do ')
  const link=el('a','Portal Consular brasileiro ↗')
  link.href='https://www.gov.br/mre/pt-br/assuntos/portal-consular'
  link.target='_blank';link.rel='noopener noreferrer'
  dica.append(link)
  lesson.querySelector('details .example').before(dica)
 }
 form.addEventListener('input',()=>{
  if(!started){metric('inicio');started=true}
  atualizar()
 })
 form.addEventListener('change',atualizar)
 const metric=op=>window.dispatchEvent(new CustomEvent('resolveja:documento',{detail:op}))
 const actionsList=[['pdf','Baixar PDF'],['docx','Word (.docx)'],...([62,47].includes(id)?[['xlsx','Excel (.xlsx)']]:[]),['impressao','Imprimir'],['branco','Imprimir em branco']]
 for(const [op,label] of actionsList)actions.append(btn(label,()=>exportar(op),op==='pdf'?'principal62':''))
 function imprimir(doc){
  const copy=el('div',undefined,'papel62')
  copy.id='imprimir62'
  mostrar(doc,copy)
  document.querySelector('#imprimir62')?.remove()
  document.body.append(copy)
  window.addEventListener('afterprint',()=>copy.remove(),{once:true})
  window.print()
 }
 async function exportar(op){
  if(ocupado)return
  const blank=op==='branco'
  const doc=documento(blank)
  if(id===62&&!f.mes.reportValidity())return
  if(!blank&&id!==62&&!form.reportValidity())return
  if(!blank&&id===62&&!registros?.size){status.textContent='Registre pelo menos um dia ou use “Imprimir em branco”.';return}
  ocupado=true
  try{
   if(blank||op==='impressao')imprimir(doc)
   else{
    status.textContent='Preparando arquivo…'
    const path=op==='docx'?'/word62.mjs':'/arquivo62.mjs'
    const arquivo=await import(path)
    const blob=await arquivo.gerar(doc,op)
    const a=el('a')
    a.download=document.body.dataset.tool+'.'+op
    const url=a.href=URL.createObjectURL(blob)
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
   }
   status.textContent=op==='impressao'||blank?'':'Arquivo gerado. Confira a pasta de downloads.'
   metric(op)
   window.dispatchEvent(new Event('resolveja:uso'))
  }catch(e){
   console.error(e)
   status.textContent=e.message==='caractere'?'Há símbolos incompatíveis com o PDF. Use Imprimir e escolha Salvar como PDF, ou baixe o Word.':'Falha ao gerar o arquivo. Confira a conexão e tente novamente.'
  }finally{ocupado=false}
 }
 atualizar()
}
