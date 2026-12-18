const dias=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado']
const fixos=['01-01','04-21','05-01','09-07','10-12','11-02','11-15','11-20','12-25']
const pad=n=>String(n).padStart(2,'0')
const hora=n=>pad(Math.floor(n/60))+':'+pad(n%60)
// Meses de mudança usam a referência menor para evitar misturar jornadas.
const limite=mes=>mes>='2026-12'&&mes<'2027-12'?42:40
export function calcular(mes,inicio,semana,entrada,pausa){
 const [ano,m]=mes.split('-').map(Number)
 const [h,min]=entrada.split(':').map(Number)
 const dia=semana*12,ini=h*60+min,fim=ini+dia+pausa
 const minimo=dia>360?60:dia>240?15:0
 if(!/^\d{4}-\d{2}$/.test(mes)||ano<2024||ano>2100||m<1||m>12)throw Error('Escolha um mês de 2024 a 2100.')
 if(!Number.isInteger(semana)||semana<1||semana>limite(mes))throw Error('Informe de 1 a '+limite(mes)+' horas semanais inteiras.')
 if(!Number.isInteger(pausa)||pausa<minimo||pausa>120)throw Error('Para essa jornada, informe um intervalo de '+minimo+' a 120 minutos.')
 if(!Number.isInteger(ini)||ini<300||fim>1320)throw Error('Use uma jornada diurna entre 05:00 e 22:00, incluindo o intervalo.')
 const primeiro=new Date(Date.UTC(ano,m-1,1)).getUTCDay()
 const lista=Array.from({length:new Date(Date.UTC(ano,m,0)).getUTCDate()},(_,i)=>{
  const ds=(primeiro+i)%7
  const folga=(ds-inicio+7)%7>=5
  const feriado=fixos.includes(pad(m)+'-'+pad(i+1))
  return {ds,folga,feriado,tipo:folga?'Folga':feriado||!ds?'Conferir':'Serviço'}
 })
 return {lista,primeiro,dia,fim,descanso:1440+ini-fim}
}
export function escala(form,out){
 const hoje=new Date()
 const equipe=document.createElement('div')
 equipe.id='equipe52'
 form.closest('.columns').after(equipe)
 form.innerHTML=`<label>Mês da escala<input required type="month" name="mes" min="2024-01" max="2100-12" value="${hoje.getFullYear()}-${pad(hoje.getMonth()+1)}"></label>
 <label>Primeiro dia após as duas folgas<select name="inicio">${dias.map((s,i)=>'<option value="'+i+'" '+(i===1?'selected':'')+'>'+s+'</option>').join('')}</select></label>
 <label>Horas semanais<input required name="semana" type="number" min="1" max="42" value="40"></label>
 <label>Entrada · Dia<input required name="entrada" type="time" value="08:00"></label>
 <label>Intervalo em minutos<input required name="pausa" type="number" min="0" max="120" value="120"></label>
 <label>Setor<input name="setor" maxlength="65" placeholder="Ex. Suporte técnico"></label>
 <label>Colaboradores · um nome por linha<textarea name="nomes" placeholder="Ana Silva&#10;João Costa"></textarea></label>
 <p class="nota52">Deixe em branco para uma escala individual. Os nomes ficam neste navegador durante a edição.</p>
 <label>Distribuição inicial<select name="modo"><option value="fixo">Mesmo ciclo para todos · Dia</option><option value="rodizio">Escalonar folgas e alternar turnos por pessoa</option></select></label>
 <label>Entrada · Noite<input required type="time" name="noite" value="10:36"></label>
 <p class="nota52">O intervalo vale para os dois turnos. Acima de 40 h, confirme a previsão em acordo ou convenção coletiva antes de aplicar a escala. O turno Noite deve terminar até 22h. A distribuição escalonada repete o mesmo padrão semanal. Revise a alternância de domingos por pessoa.</p>
 <button class="action">Calcular escala</button>`
 const f=form.elements
 const ajustar=()=>{
  f.semana.max=limite(f.mes.value)
  f.semana.value=f.semana.max
 }
 ajustar()
 f.mes.onchange=ajustar
 form.oninput=()=>{out.replaceChildren();equipe.replaceChildren()}
 form.onsubmit=e=>{
  e.preventDefault()
  const v=Object.fromEntries(new FormData(form)),inicio=+v.inicio
  try{
   const {lista,primeiro,dia,fim,descanso}=calcular(v.mes,inicio,+v.semana,v.entrada,+v.pausa)
   const nomes=v.nomes.split(/\r?\n/).map(n=>n.trim()).filter(Boolean)
   if(nomes.length>100||nomes.some(n=>n.length>48))throw Error('Use até 100 colaboradores e até 48 caracteres por nome.')
   const modelo=montar(v,nomes.length?nomes:['Individual'])
   equipe.replaceChildren()
   editar(equipe,modelo)
   if(nomes.length){
    window.dispatchEvent(new Event('resolveja:uso'))
    equipe.scrollIntoView()
    return
   }
   const folgas=lista.filter(x=>x.folga).length
   const revisar=lista.filter(x=>x.tipo==='Conferir').length
   const trabalho=lista.length-folgas
   const resumo=['Ciclo original antes de descontar feriados ou editar a tabela',v.mes+' · '+v.entrada+' às '+hora(fim)+' · pausa de '+v.pausa+' min',
    hora(dia)+' por dia · '+v.semana+' h por semana',
    'Folgas · '+dias[(inicio+5)%7]+' e '+dias[(inicio+6)%7],
    'Descanso entre turnos · '+hora(descanso),
    trabalho+' jornadas previstas · '+folgas+' folgas',
    'Horas previstas no mês · '+hora(trabalho*dia)+' (antes de ajustes)',
    revisar+' jornadas a conferir']
   const cal=lista.map(({ds,tipo,feriado},i)=>pad(i+1)+' '+dias[ds]+' · '+tipo+(feriado?' (feriado nacional)':''))
   out.innerHTML='<b>'+resumo[0]+'</b>\n'+resumo.slice(1).join('\n')+
   '<div class="cal52">'+dias.map(d=>'<b>'+d.slice(0,3)+'</b>').join('')+
   lista.map((x,i)=>'<span class="d'+(x.folga?1:x.tipo==='Conferir'?2:0)+'" style="'+(i?'':'grid-column:'+(primeiro+1))+'" aria-label="'+cal[i]+'" title="'+cal[i]+'">'+(i+1)+'<small>'+(x.folga?'F':x.tipo==='Conferir'?'?':'T')+'</small></span>').join('')+
   '</div>T · Serviço　 F · Folga　 ? · Conferir\n'+
   (revisar?'Confira autorização, revezamento e compensação antes de escalar aos domingos ou feriados. Esses dias estão incluídos na previsão.\n':'')+
   'Confira também datas móveis e feriados estaduais e municipais. A previsão não inclui horas extras.'
   const copiar=document.createElement('button')
   copiar.textContent='Copiar resultado'
   copiar.onclick=async()=>{
    const texto=[...resumo,...cal,'Confira domingos e feriados locais e móveis.'].join('\n')
    try{await navigator.clipboard.writeText(texto);copiar.textContent='Copiado!'}catch{const t=document.createElement('textarea');t.value=texto;copiar.replaceWith(t);t.select()}
   }
   out.append(copiar)
   window.dispatchEvent(new Event('resolveja:uso'))
  }catch(err){out.textContent=err.message}
  out.scrollIntoView({block:'nearest'})
 }
}

const tipos=['Dia','Noite','Folga','Feriado']
const dur=n=>Math.floor(n/60)+'h'+(n%60?pad(n%60):'')
const total=(r,dia)=>dur(r.filter(x=>x===0||x===1).length*dia)
const semanaDias=['seg','ter','qua','qui','sex','sáb','dom']
export function montar(v,nomes){
 const [y,m]=v.mes.split('-').map(Number)
 const calc=(entrada,inicio)=>calcular(v.mes,inicio,+v.semana,entrada,+v.pausa)
 const turnos=[v.entrada,v.noite].map((entrada,i)=>{
  const {fim,dia}=calc(entrada,+v.inicio)
  return {fim,ini:fim-dia-Number(v.pausa),label:tipos[i]+'  '+entrada+' às '+hora(fim)+' · intervalo '+v.pausa+' min'}
 })
 const {primeiro,lista,dia}=calc(v.entrada,+v.inicio)
 const off=(primeiro+6)%7
 const pessoas=nomes.map((nome,i)=>{
  const j=v.modo==='rodizio'?i:0
  const dias=calc(v.entrada,(+v.inicio+j)%7).lista.map(d=>d.folga?2:d.feriado?3:j%2)
  return {nome,dias}
 })
 const semanas=[]
 for(let a=-off;a<lista.length;a+=7){
  const data=k=>{const d=new Date(Date.UTC(y,m-1,k+1));return d.getUTCDate()+'/'+(d.getUTCMonth()+1)}
  const ids=Array.from({length:7},(_,i)=>a+i)
  semanas.push({titulo:'Semana de '+data(Math.max(0,a))+' a '+data(Math.min(lista.length-1,a+6)),datas:ids.map(data),ids})
 }
 const mes=new Date(y,m-1,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'})
 return {mes,arquivo:v.mes,setor:v.setor.trim()||'Equipe',semanas,pessoas,turnos,dia,lista}
}
function editar(el,model){
 const {mes,setor,semanas,pessoas,turnos,dia,lista}=model
 const add=(parent,tag,text='')=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n}
 add(el,'h2','Escala 5×2 · '+mes)
 add(el,'b',setor)
 for(const t of turnos)add(el,'p',t.label)
 add(el,'p','Selecione um turno para editar. Feriado e Folga valem zero horas de serviço. Confira domingos, datas locais e o descanso entre meses. Alterar o formulário apaga as edições.')
 const status=add(el,'p')
 status.setAttribute('role','status')
 const baixar=document.createElement('button')
 const checks=[]
 function verificar(){
  const erros=new Set()
  for(const fn of checks)fn(erros)
  for(const {dias,nome} of pessoas){
   let seq=0
   dias.forEach((v,k)=>{
    seq=v<2?seq+1:0
    if(seq>5)erros.add(nome+' · mais de cinco jornadas seguidas até o dia '+(k+1))
    if(v<2&&dias[k-1]<2&&1440+turnos[v].ini-turnos[dias[k-1]].fim<660)erros.add(nome+' · descanso inferior a 11h antes do dia '+(k+1))
   })
  }
  const domingos=pessoas.filter(p=>!lista.some((d,k)=>d.ds===0&&p.dias[k]>=2))
  const avisos=[]
  if(domingos.length)avisos.push('Sem domingo livre no mês · '+domingos.map(p=>p.nome).join(', ')+'. Revise o revezamento e as regras da categoria.')
  if(pessoas.some(p=>lista.some((d,k)=>d.feriado&&p.dias[k]<2)))avisos.push('Há trabalho previsto em feriado nacional. Confira autorização e compensação.')
  if(dia>480)avisos.push('Confirme o instrumento coletivo para jornadas acima de 8h.')
  status.textContent=erros.size?'Ajuste antes de baixar. '+[...erros].slice(0,3).join(' / '):avisos.join(' ')||'Confira a escala e baixe o PDF ao final.'
  baixar.disabled=!!erros.size
 }
 for(const w of semanas){
  add(el,'h3',w.titulo)
  const area=add(el,'div'),table=add(area,'table')
  const head=add(table,'tr')
  add(head,'th','Colaborador')
  w.datas.forEach((d,j)=>add(head,'th',semanaDias[j]+' '+d))
  add(head,'th','Horas')
  for(const {nome,dias} of pessoas){
   const tr=add(table,'tr')
   add(tr,'th',nome)
   for(const k of w.ids){
    const td=add(tr,'td')
    if(dias[k]===undefined){td.textContent='—';continue}
    const sel=add(td,'select')
    sel.setAttribute('aria-label',nome+' · dia '+(k+1))
    tipos.forEach((t,i)=>sel.add(new Option(t,i)))
    sel.value=dias[k]
    const style=()=>{sel.className='turno'+sel.value}
    style()
    sel.onchange=()=>{if(pessoas.length===1)document.querySelector('output').replaceChildren();dias[k]=+sel.value;style();verificar()}
   }
   const horas=add(tr,'td')
   checks.push(erros=>{
    const row=w.ids.map(i=>dias[i])
    horas.textContent=total(row,dia)
    if(row.filter(x=>x<2).length>5)erros.add(nome+' · mais de cinco jornadas na '+w.titulo)
   })
  }
 }
 const aviso=add(el,'p')
 baixar.className='action'
 baixar.textContent='Baixar escala em PDF'
 el.append(baixar)
 verificar()
 baixar.onclick=async()=>{
  baixar.disabled=true
  aviso.textContent='Preparando PDF…'
  try{
   const {pdfEscala}=await import('./pdf-escala.mjs')
   const bytes=await pdfEscala(model,total,tipos,semanaDias)
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
   a.download='escala-5x2-'+model.arquivo+'.pdf'
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),60000)
   aviso.textContent=''
  }catch(e){aviso.textContent='Falha ao gerar PDF. Confira a conexão e use nomes com letras do alfabeto latino.'}
  finally{verificar()}
 }
}
