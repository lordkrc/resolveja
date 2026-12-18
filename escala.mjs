import {preparar,seguinte,trabalho,conta} from './planejador.mjs'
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
 form.innerHTML=`<h3>1. Jornada e turnos</h3>
 <label>Mês da escala<input required type="month" name="mes" min="2024-01" max="2100-12" value="${hoje.getFullYear()}-${pad(hoje.getMonth()+1)}"></label>
 <label>Setor ou equipe (opcional)<input name="setor" maxlength="65"></label>
 <div class="par52"><label>Horas semanais<input required name="semana" type="number" min="1" max="42"></label>
 <label>Pausa em minutos<input required name="pausa" type="number" min="0" max="120"></label></div>
 <div class="par52"><label>Entrada · Dia<input required name="entrada" type="time"></label>
 <label>Entrada · Noite<input required type="time" name="noite"></label></div>
 <p class="nota52">A saída inclui a pausa. Ambos os turnos devem ficar entre 05h e 22h. Para operar com um turno, repita a entrada e informe zero no mínimo do outro.</p>
 <h3>2. Cobertura diária</h3>
 <div class="par52"><label>Mínimo · Dia<input name="minDia" required type="number" min="0" max="100" value="1"></label>
 <label>Mínimo · Noite<input name="minNoite" required type="number" min="0" max="100" value="1"></label></div>
 <p>Além de segunda a sexta, abrir em</p>
 <div class="dias52"><label><input type="checkbox" name="sabados" checked>Sábados</label><label><input type="checkbox" name="domingos" checked>Domingos</label><label><input type="checkbox" name="feriados" checked>Feriados</label></div>
 <label>Feriados locais ou móveis · dias do mês<input name="locais" placeholder="Dias separados por vírgula"></label>
 <p class="nota52">Feriados nacionais fixos já incluídos. A opção de feriados prevalece sobre o dia da semana.</p>
 <h3>3. Equipe</h3>
 <label>Preenchimento<select name="manual"><option value="">Gerar pelos nomes</option><option value="sim">Escala corrida · preencher ou colar</option></select></label>
 <p class="nota52" id="codigos52" hidden>Nome | códigos desde o dia 1. D = Dia, N = Noite, F = Folga, H = Feriado, V = Férias, A = Afastamento, ? = pendente. Só o nome cria uma linha pendente.</p>
 <label>Colaboradores · um por linha<textarea name="nomes" placeholder="Até 100 pessoas"></textarea></label>
 <p class="nota52">Deixe vazio para o calendário individual. Use nomes distintos. Os dados ficam nesta aba até recarregar a página.</p>
 <label>Distribuição<select name="modo"><option value="rodizio">Rodízio com cobertura mínima</option><option value="fixo">Mesmo ciclo semanal para todos</option></select></label>
 <label>Primeiro dia do ciclo fixo<select name="inicio">${dias.map((s,i)=>'<option value="'+i+'" '+(i===1?'selected':'')+'>'+s+'</option>').join('')}</select></label>
 <details id="cfg52"><summary>Turnos fixos, férias e afastamentos</summary><div id="lista52"></div></details>
 <p class="nota52" id="prev52"></p>
 <button class="action">Calcular escala</button>`
 const f=form.elements
 let anterior=null
 const perfis=new Map()
 function equipeAtual(){
  const list=form.querySelector('#lista52')
  list.replaceChildren()
  const nomes=f.nomes.value.split(/\r?\n/).map(x=>x.split('|')[0].trim()).filter(Boolean)
  if(!nomes.length)list.textContent='Insira os nomes acima para configurar a equipe.'
  for(const nome of nomes.slice(0,100)){
   if(!perfis.has(nome))perfis.set(nome,{fixo:-1,ausencias:[]})
   const cfg=perfis.get(nome),box=document.createElement('div')
   box.innerHTML='<label><b></b><select><option value="-1">Rodízio</option><option value="0">Dia fixo</option><option value="1">Noite fixa</option></select></label><button type="button">+ Ausência</button>'
   box.querySelector('b').textContent=nome
   const sel=box.querySelector('select')
   sel.value=cfg.fixo
   sel.onchange=()=>cfg.fixo=+sel.value
   box.querySelector('button').onclick=()=>{cfg.ausencias.push({tipo:5,de:'',ate:''});equipeAtual();limpar()}
   for(const a of cfg.ausencias){
    const row=document.createElement('div')
    row.innerHTML='<select aria-label="Motivo"><option value="5">Férias</option><option value="6">Afastamento</option></select><label>De<input type="date"></label><label>Até<input type="date"></label><button type="button">Remover período</button>'
    const [tipo,de,ate]=row.querySelectorAll('select,input')
    tipo.value=a.tipo;de.value=a.de;ate.value=a.ate
    row.oninput=()=>Object.assign(a,{tipo:+tipo.value,de:de.value,ate:ate.value})
    row.querySelector('button').onclick=()=>{cfg.ausencias.splice(cfg.ausencias.indexOf(a),1);equipeAtual();limpar()}
    box.append(row)
   }
   list.append(box)
  }
  f.inicio.closest('label').hidden=!!f.manual.value||!!nomes.length&&f.modo.value==='rodizio'
 }
 f.nomes.oninput=equipeAtual
 f.modo.onchange=equipeAtual
 equipeAtual()
 f.manual.onchange=()=>{
  const manual=!!f.manual.value
  document.querySelector('#codigos52').hidden=!manual
  for(const campo of [f.inicio,f.modo])campo.closest('label').hidden=manual
  f.nomes.required=manual; equipeAtual()
 }
 const ajustar=()=>{
  f.semana.max=limite(f.mes.value)
  f.semana.value=f.semana.max
 }
 ajustar()
 f.mes.onchange=ajustar
 const limpar=form.oninput=()=>{out.replaceChildren();equipe.replaceChildren()}
 form.onsubmit=e=>{
  e.preventDefault()
  const v=Object.fromEntries(new FormData(form)),inicio=+v.inicio
  try{
   const {lista,primeiro,dia,fim,descanso}=calcular(v.mes,inicio,+v.semana,v.entrada,+v.pausa)
   const linhas=v.nomes.split(/\r?\n/).map(n=>n.trim()).filter(Boolean)
   const nomes=linhas.map(l=>l.split('|')[0].trim())
   if(!v.manual&&linhas.some(l=>l.includes('|')))throw Error('Escolha Escala corrida em Preenchimento para colar turnos.')
   if(v.manual&&(!nomes.length||nomes.includes('')))throw Error('Informe o nome em cada linha.')
   if(nomes.length>100||nomes.some(n=>n.length>48))throw Error('Use até 100 colaboradores e até 48 caracteres por nome.')
   if(new Set(nomes).size!==nomes.length)throw Error('Diferencie os nomes repetidos.')
   if(!nomes.length){v.modo='fixo';v.minNoite=0}
   const modelo=montar(v,nomes.length?nomes:['Individual'])
   if(v.manual)modelo.pessoas=lerEscala(linhas,lista.length)
   preparar(modelo,v,perfis,anterior)
   equipe.replaceChildren()
   editar(equipe,modelo,()=>{
    anterior=modelo
    f.mes.value=seguinte(v.mes)
    f.locais.value=''
    f.nomes.value=nomes.join(String.fromCharCode(10))
    f.manual.value=''
    f.manual.onchange()
    ajustar()
    f.semana.value=Math.min(+v.semana,+f.semana.max)
    limpar()
    form.querySelector('#prev52').textContent='Referência anterior · '+modelo.mes+'. Mantenha os nomes para considerar a semana em andamento e os descansos. Confira os feriados do novo mês.'
    f.mes.scrollIntoView({block:'center'})
   })
   if(nomes.length){
    window.dispatchEvent(new Event('resolveja:uso'))
    equipe.scrollIntoView()
    return
   }
   lista.forEach((d,i)=>{
    d.folga=!trabalho(modelo.pessoas[0].dias[i])
    d.tipo=d.folga?'Folga':d.feriado||!d.ds?'Conferir':'Serviço'
   })
   const folgas=lista.filter(x=>x.folga).length
   const revisar=lista.filter(x=>x.tipo==='Conferir').length
   const jornadas=lista.length-folgas
   const resumo=['Ciclo inicial com feriados configurados',v.mes+' · '+v.entrada+' às '+hora(fim)+' · pausa de '+v.pausa+' min',
    hora(dia)+' por dia · '+v.semana+' h por semana',
    'Folgas · '+dias[(inicio+5)%7]+' e '+dias[(inicio+6)%7],
    'Descanso entre turnos · '+hora(descanso),
    jornadas+' jornadas previstas · '+folgas+' folgas',
    'Horas previstas no mês · '+hora(jornadas*dia)+' (antes de ajustes)',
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

const codigos='DNFH?VA'
export function lerEscala(linhas,n){
 return linhas.map((linha,i)=>{
  const [nome,seq='',...resto]=linha.split('|')
  const texto=seq.toUpperCase().replace(/\s/g,'')||'?'.repeat(n)
  if(resto.length||!nome.trim()||texto.length!==n||/[^DNFH?VA]/.test(texto))throw Error('Linha '+(i+1)+' · use nome | e '+n+' códigos D, N, F, H, V, A ou ? para o mês selecionado.')
  return {nome:nome.trim(),dias:Array.from(texto,c=>codigos.indexOf(c))}
 })
}
const tipos=['Dia','Noite','Folga','Feriado','Pendente','Férias','Afastamento']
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
function editar(el,model,avancar){
 const {mes,setor,semanas,pessoas,turnos,dia,lista}=model
 const add=(parent,tag,text='')=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n}
 add(el,'h2','Escala 5×2 · '+mes)
 add(el,'b',setor)
 add(el,'p','Mínimo por dia aberto · Dia '+model.min[0]+' / Noite '+model.min[1])
 for(const t of turnos)add(el,'p',t.label)
 add(el,'p','Selecione um turno para editar. Feriado e Folga valem zero horas de serviço. Confira domingos, datas locais e o descanso entre meses. Alterar o formulário apaga as edições.')
 const status=add(el,'p')
 status.setAttribute('role','status')
 const baixar=document.createElement('button')
 const proximo=add(el,'button','Continuar no próximo mês')
 proximo.onclick=avancar
 proximo.className='next52'
 const checks=[]
 const cobertura=add(el,'p')
 const copiar=add(el,'button','Copiar escala para reutilizar')
 copiar.type='button'
 copiar.onclick=async()=>{
  const texto=pessoas.map(p=>p.nome+' | '+semanas.map(w=>w.ids.map(k=>codigos[p.dias[k]]||'').join('')).join(' ')).join('\n')
  try{await navigator.clipboard.writeText(texto);copiar.textContent='Copiado!'}catch{const t=add(el,'textarea');t.value=texto;t.select()}
 }

 function verificar(){
  const erros=new Set()
  const avisos=[]
  if(model.continuou)avisos.push('Jornadas do mês anterior consideradas na primeira semana.')
  copiar.textContent='Copiar escala para reutilizar'
  const pendentes=pessoas.reduce((n,p)=>n+p.dias.filter(d=>d===4).length,0)
  if(pendentes)erros.add(pendentes+' células pendentes')
  const faltas=[]
  lista.forEach((d,k)=>{
   if(!d.aberto)return
   model.min.forEach((min,t)=>{
    const n=pessoas.filter(p=>p.dias[k]===t).length
    if(n<min)faltas.push('Dia '+(k+1)+' · '+turnos[t].label.split(' · ')[0]+' ('+n+'/'+min+')')
   })
  })
  const vazio=lista.flatMap((d,k)=>!d.aberto||pessoas.some(p=>p.dias[k]<2)?[]:[k+1])
  cobertura.textContent=faltas.length?'Cobertura insuficiente · '+faltas.join(' / '):vazio.length?'Dias sem ninguém escalado · '+vazio.join(', '):'Há pelo menos uma pessoa escalada por dia. Confira a cobertura de cada horário.'

  for(const fn of checks)fn(erros)
  for(const {dias,nome,antes,fimAnterior,fixo} of pessoas){
   let seq=0
   for(const t of antes)seq=trabalho(t)?seq+1:0
   if(trabalho(dias[0])&&fimAnterior!==null&&1440+turnos[dias[0]].ini-fimAnterior<660)erros.add(nome+' · descanso inferior a 11h na virada do mês')
   dias.forEach((v,k)=>{
    if(v<2&&!lista[k].aberto)erros.add(nome+' · serviço em dia fechado '+(k+1))
    if(v<2&&fixo>=0&&v!==fixo)erros.add(nome+' · turno fixo divergente no dia '+(k+1))
    seq=v<2?seq+1:0
    if(seq===6)avisos.push(nome+' · mais de cinco jornadas seguidas até o dia '+(k+1))
    if(seq===7)erros.add(nome+' · sete jornadas seguidas até o dia '+(k+1))
    if(v<2&&dias[k-1]<2&&1440+turnos[v].ini-turnos[dias[k-1]].fim<660)erros.add(nome+' · descanso inferior a 11h antes do dia '+(k+1))
   })
  }
  const domingos=pessoas.filter(p=>!lista.some((d,k)=>d.ds===0&&p.dias[k]>=2))
  if(domingos.length)avisos.push('Sem domingo livre no mês · '+domingos.map(p=>p.nome).join(', ')+'. Revise o revezamento e as regras da categoria.')
  if(pessoas.some(p=>lista.some((d,k)=>d.feriado&&p.dias[k]<2)))avisos.push('Há trabalho previsto em feriado nacional. Confira autorização e compensação.')
  if(dia>480)avisos.push('Confirme o instrumento coletivo para jornadas acima de 8h.')
  status.textContent=erros.size?'Ajuste antes de baixar. '+[...erros].slice(0,3).join(' / '):avisos.join(' ')||'Confira a escala e baixe o PDF ao final.'
  model.alertas=!!(erros.size||faltas.length||vazio.length)
  proximo.disabled=!!erros.size||model.arquivo==='2100-12'
  baixar.disabled=!!erros.size
 }
 for(const w of semanas){
  add(el,'h3',w.titulo)
  const area=add(el,'div'),table=add(area,'table')
  const head=add(table,'tr')
  add(head,'th','Colaborador')
  w.datas.forEach((d,j)=>add(head,'th',semanaDias[j]+' '+d))
  add(head,'th','Horas')
  for(const {nome,dias,antes,bloqueios} of pessoas){
   const tr=add(table,'tr')
   add(tr,'th',nome)
   for(const k of w.ids){
    const td=add(tr,'td')
    if(dias[k]===undefined){td.textContent='—';continue}
    const sel=add(td,'select')
    sel.setAttribute('aria-label',nome+' · dia '+(k+1))
    tipos.forEach((t,i)=>sel.add(new Option(t,i)))
    sel.value=dias[k];sel.disabled=!!bloqueios[k]
    const style=()=>{sel.className='turno'+sel.value}
    style()
    sel.onchange=()=>{if(pessoas.length===1)document.querySelector('output').replaceChildren();dias[k]=+sel.value;style();verificar()}
   }
   const horas=add(tr,'td')
   checks.push(erros=>{
    const row=w.ids.map(i=>dias[i])
    horas.textContent=row.includes(4)?'—':total(row,dia)
    if(conta(w.ids.map(i=>i<0?antes.at(i):dias[i]))>5)erros.add(nome+' · mais de cinco jornadas na '+w.titulo)
   })
  }
  const totais=add(table,'tr')
  add(totais,'th','Dia / Noite')
  for(const k of w.ids){
   const cell=add(totais,'td','—')
   if(lista[k])checks.push(()=>{
    const n=t=>pessoas.filter(p=>p.dias[k]===t).length
    cell.textContent=n(0)+' / '+n(1)
   })
  }
  add(totais,'td')
 }
 const aviso=add(el,'p')
 baixar.className='action'
 baixar.textContent='Baixar escala em PDF'
 el.append(proximo,baixar)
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
