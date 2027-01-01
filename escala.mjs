import {configurar,distribuir} from './rodizio.mjs'
import {equipes} from './equipes.mjs'
import {historico} from './historico.mjs'
import {importarEquipe,relatorio} from './planilha-escala.mjs'
import {montarIndisponibilidade} from './indisponibilidade.mjs'
import {preparar,seguinte,trabalho,conta} from './planejador.mjs'
const dias=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado']
import {calendarioLocal,nacionais,moveis} from './feriados.mjs'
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
  const evento=nacionais[pad(m)+'-'+pad(i+1)]
  const feriado=!!evento
  return {ds,folga,feriado,evento,tipo:folga?'Folga':feriado||!ds?'Conferir':'Serviço'}
 })
 return {lista,primeiro,dia,fim,descanso:1440+ini-fim}
}
export function escala(form,out){
 equipes(form.closest('.columns'),montar,limite)
 const hoje=new Date()
 const equipe=document.createElement('div')
 equipe.id='equipe52'
 form.closest('.columns').after(equipe)
 form.innerHTML=`<h3>1. Jornada e turnos</h3>
 <input type="hidden" name="mes" value="${hoje.getFullYear()}-${pad(hoje.getMonth()+1)}">
 <div class="par52"><label>Ano da escala<select name="anoEscala"></select></label><label>Mês<select name="mesEscala"></select></label></div>
 <label>Setor ou equipe (opcional)<input name="setor" maxlength="65"></label>
 <div class="par52"><label>Horas semanais<input required name="semana" type="number" min="1" max="42"></label>
 <label>Pausa padrão (min)<input name="pausa" type="number" min="0" max="120" placeholder="Automática"></label></div>
 <p class="nota52">A saída em branco é calculada pela jornada e pela pausa. Sem pausa informada, usamos o tempo restante até a saída ou o mínimo da jornada.</p>
 ${['Dia','Noite'].map((t,i)=>`<fieldset class="turno47">
 <legend>Turno · ${t}</legend>
 <div class="par52"><label>Entrada<input required name="${i?'noite':'entrada'}" type="time"></label>
 <label>Saída (opcional)<input name="saida${i}" type="time"></label></div>
 <details><summary>Horário de almoço (opcional)</summary>
 <p class="nota52">Estes horários substituem a pausa padrão neste turno.</p>
 <div class="par52"><label>Início do almoço<input name="almoco${i}" type="time"></label>
 <label>Retorno<input name="volta${i}" type="time"></label></div></details>
 <p class="nota52" aria-live="polite" id="prevTurno${i}"></p></fieldset>`).join('')}
 <p class="nota52">Os dois turnos devem ter a mesma duração de trabalho e ficar entre 05h e 22h. Para um só turno, repita a entrada e informe mínimo zero no outro.</p>
 <h3>2. Cobertura diária</h3>
 <div class="par52"><label>Mínimo · Dia<input name="minDia" required type="number" min="0" max="100" value="1"></label>
 <label>Mínimo · Noite<input name="minNoite" required type="number" min="0" max="100" value="1"></label></div>
 <p>Além de segunda a sexta, abrir em</p>
 <div class="dias52"><label><input type="checkbox" name="sabados" checked>Sábados</label><label><input type="checkbox" name="domingos" checked>Domingos</label><label><input type="checkbox" name="feriados" checked>Feriados</label></div>
 <input type="hidden" name="locais">
 <div id="fer46"></div>
 <p class="nota52">Com Feriados marcado, o rodízio busca cobrir os turnos nessas datas, inclusive nos fins de semana. A opção de feriados tem prioridade.</p>
 <h3>3. Equipe</h3>
 <label>Preenchimento<select name="manual"><option value="">Gerar pelos nomes</option><option value="sim">Escala corrida · preencher ou colar</option></select></label>
 <p class="nota52" id="codigos52" hidden>Nome | códigos desde o dia 1. D = Dia, N = Noite, F = Folga, H = Feriado, V = Férias, A = Afastamento, I = Indisponível, ? = pendente. Só o nome cria uma linha pendente.</p>
 <label>Colaboradores · um por linha<textarea name="nomes" placeholder="Até 100 pessoas"></textarea></label>
 <p class="nota52">Deixe vazio para o calendário individual. Use nomes distintos. O histórico fica em Minhas escalas.</p>
 <label>Rodízio de funções (opcional)<textarea name="funcoes" rows="2" maxlength="300" placeholder="Suporte&#10;Rua"></textarea></label>
 <p class="nota52">Uma função por linha, de 2 a 6. Distribuição diária entre os escalados dos dois turnos. Confira a cobertura de cada horário.</p>
 <details id="imp49"><summary>Importar colaboradores do Excel</summary>
 <label>Primeira coluna da primeira aba · até 100 nomes<input id="excel49" type="file" accept=".xls,.xlsx"></label>
 <p class="nota52" id="msg49" role="status">Um nome por linha, com ou sem cabeçalho Nome. Os nomes serão adicionados à lista.</p></details>
 <label>Distribuição<select name="modo"><option value="rodizio">Rodízio com cobertura mínima</option><option value="fixo">Mesmo ciclo semanal para todos</option></select></label>
 <label>Primeiro dia do ciclo fixo<select name="inicio">${dias.map((s,i)=>'<option value="'+i+'" '+(i===1?'selected':'')+'>'+s+'</option>').join('')}</select></label>
 <details id="cfg52"><summary>Turnos fixos, férias e afastamentos</summary><div id="lista52"></div></details>
 <details id="ind48"><summary>Indisponibilidade por dia (opcional)</summary>
 <label>Colaborador<select></select></label>
 <p class="nota52">Marque os dias em que a pessoa não pode trabalhar em nenhum turno. Toque de novo para desmarcar.</p>
 <section aria-label="Dias indisponíveis"></section>
 <p class="nota52" role="status"></p>
 <button type="button" hidden>Limpar os dias desta pessoa no mês</button></details>
 <p class="nota52" id="prev52"></p>
 <button class="action">Calcular escala</button>`
 const f=form.elements
 let anterior=null
 const perfis=new Map()
 const atualizarDias=montarIndisponibilidade(form,perfis,()=>limpar())
 function equipeAtual(){
  const list=form.querySelector('#lista52')
  list.replaceChildren()
  const nomes=f.nomes.value.split(/\r?\n/).map(x=>x.split('|')[0].trim()).filter(Boolean)
  if(!nomes.length)list.textContent='Insira os nomes acima para configurar a equipe.'
  for(const nome of nomes.slice(0,100)){
   if(!perfis.has(nome))perfis.set(nome,{fixo:-1,ausencias:[],indisponiveis:new Set()})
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
  atualizarDias(nomes.slice(0,100))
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
 const locais=new Set()
 const atualizarFeriados=calendarioLocal(form,ajustar,locais)
 const previa=()=>{
  const valores=Object.fromEntries(new FormData(form))
  for(const i of [0,1]){
   const aviso=form.querySelector('#prevTurno'+i)
   aviso.textContent=''
   if(!(i?valores.noite:valores.entrada)||!valores.semana)continue
   try{aviso.textContent=horario(valores,i).label+' · '+dur(+valores.semana*12)+' de trabalho'}
   catch(e){aviso.textContent=e.message}
  }
 }
 form.addEventListener('change',previa)
 importarEquipe(form)
 let atual=null,salvar,recuperando=false
 function gravar(){
  if(recuperando||!salvar)return
  const campos=Object.fromEntries(new FormData(form))
  const ativos=new Set(campos.nomes.split(/\r?\n/).map(n=>n.split('|')[0].trim()))
  const equipeSalva=[...perfis].filter(([nome])=>ativos.has(nome)).map(([n,p])=>[n,{...p,indisponiveis:[...p.indisponiveis]}])
  salvar({campos,perfis:equipeSalva,locais:[...locais],anterior,modelo:atual})
 }
 const limpar=form.oninput=()=>{
  atual=null
  previa()
  form.closest(".columns").hidden=false
  out.replaceChildren()
  equipe.replaceChildren()
  gravar()
 }
 form.addEventListener('change',e=>{if(e.target.matches('[name],#lista52 select,#lista52 input'))gravar()})
 form.addEventListener('salvar',gravar)
 function restaurar(dados){
  recuperando=true
  try{
   limpar()
   anterior=dados.anterior
   perfis.clear()
   for(const [n,p] of dados.perfis)perfis.set(n,{...p,indisponiveis:new Set(p.indisponiveis)})
   locais.clear()
   for(const d of dados.locais)locais.add(d)
   for(const el of form.elements){
    if(!el.name)continue
    if(el.type==='checkbox')el.checked=!!dados.campos[el.name]
    else el.value=dados.campos[el.name]??''
   }
   for(const i of [0,1])f["almoco"+i].closest("details").open=!!(f["almoco"+i].value||f["volta"+i].value)
   form.querySelector("#msg49").textContent="Um nome por linha, com ou sem cabeçalho Nome."
   f.semana.max=limite(f.mes.value)
   atualizarFeriados()
   f.manual.onchange()
   previa()
   form.querySelector('#prev52').textContent=anterior?'Referência anterior · '+anterior.mes:''
   if(dados.modelo)exibir(dados.modelo,dados.campos,dados.campos.nomes.trim()?dados.modelo.pessoas.map(p=>p.nome):[])
  }finally{recuperando=false}
 }
 function exibir(modelo,v,nomes){
   atual=modelo
   equipe.replaceChildren()
   editar(equipe,modelo,()=>{
    anterior=modelo
    f.mes.value=seguinte(v.mes)
    atualizarFeriados()
    f.nomes.value=nomes.join(String.fromCharCode(10))
    f.manual.value=''
    f.manual.onchange()
    ajustar()
    f.semana.value=Math.min(+v.semana,+f.semana.max)
    limpar()
    form.querySelector('#prev52').textContent='Configurações copiadas de '+modelo.mes+'. Confira a equipe, as ausências e os feriados do novo mês.'
    f.anoEscala.scrollIntoView({block:'center'})
   },gravar)
   form.closest('.columns').hidden=true
 }
 salvar=historico(form,restaurar)
 form.onsubmit=e=>{
  e.preventDefault()
  const v=Object.fromEntries(new FormData(form))
  try{
   for(const i of [0,1]){
    try{horario(v,i)}catch(e){throw Error(tipos[i]+' · '+e.message)}
   }
   const linhas=v.nomes.split(/\r?\n/).map(n=>n.trim()).filter(Boolean)
   const nomes=linhas.map(l=>l.split('|')[0].trim())
   if(!v.manual&&linhas.some(l=>l.includes('|')))throw Error('Escolha Escala corrida em Preenchimento para colar turnos.')
   if(v.manual&&(!nomes.length||nomes.includes('')))throw Error('Informe o nome em cada linha.')
   if(nomes.length>100||nomes.some(n=>n.length>48))throw Error('Use até 100 colaboradores e até 48 caracteres por nome.')
   if(new Set(nomes).size!==nomes.length)throw Error('Diferencie os nomes repetidos.')
   if(!nomes.length){v.modo='fixo';v.minNoite=0}
   const modelo=montar(v,nomes.length?nomes:['Individual'])
   if(v.manual)modelo.pessoas=lerEscala(linhas,modelo.lista.length)
   preparar(modelo,v,perfis,anterior)
   configurar(modelo,v.funcoes,anterior)
   const mov=moveis(+v.mes.slice(0,4))
   modelo.lista.forEach((d,i)=>{if(d.feriado&&!d.evento)d.evento=mov[v.mes.slice(5)+'-'+pad(i+1)]||'Feriado local'})
   exibir(modelo,v,nomes)
   gravar()
   window.dispatchEvent(new Event('resolveja:uso'))
   equipe.scrollIntoView()
   return
  }catch(err){out.textContent=err.message}
  out.scrollIntoView({block:'nearest'})
 }
}

const codigos='DNFH?VAI'
export function lerEscala(linhas,n){
 return linhas.map((linha,i)=>{
  const [nome,seq='',...resto]=linha.split('|')
  const texto=seq.toUpperCase().replace(/\s/g,'')||'?'.repeat(n)
  if(resto.length||!nome.trim()||texto.length!==n||/[^DNFH?VAI]/.test(texto))throw Error('Linha '+(i+1)+' · use nome | e '+n+' códigos D, N, F, H, V, A, I ou ? para o mês selecionado.')
  return {nome:nome.trim(),dias:Array.from(texto,c=>codigos.indexOf(c))}
 })
}
const tipos=['Dia','Noite','Folga','Feriado','Pendente','Férias','Afastamento','Indisponível']
const dur=n=>Math.floor(n/60)+'h'+(n%60?pad(n%60):'')
const total=(r,dia)=>dur(r.filter(x=>x===0||x===1).length*dia)
const semanaDias=['seg','ter','qua','qui','sex','sáb','dom']
const minutos=s=>{
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(s))throw Error('Confira os horários informados.')
 return +s.slice(0,2)*60 + +s.slice(3)
}
export function horario(v,i){
 const entrada=i?v.noite:v.entrada
 const saida=v['saida'+i]
 const almoco=v['almoco'+i],volta=v['volta'+i]
 const ini=minutos(entrada),carga=+v.semana*12
 const minimo=carga>360?60:carga>240?15:0
 if(!!almoco!==!!volta)throw Error('Preencha o início e o fim do almoço ou deixe ambos em branco.')
 const pausa=almoco?minutos(volta)-minutos(almoco):
  v.pausa!=null&&v.pausa!==''?Number(v.pausa):saida?minutos(saida)-ini-carga:minimo
 const fim=ini+carga+pausa
 if(almoco&&(minutos(almoco)<=ini||minutos(volta)>=fim||pausa<=0))
  throw Error('O almoço deve começar depois da entrada e terminar antes da saída, com retorno posterior ao início.')
 if(!Number.isInteger(pausa)||pausa<minimo||pausa>120)
  throw Error('Para essa jornada, informe um intervalo de '+minimo+' a 120 minutos ou ajuste a saída.')
 if(ini<300||fim>1320)throw Error('Use horários entre 05:00 e 22:00, incluindo o intervalo.')
 if(saida&&minutos(saida)!==fim)throw Error('Para '+dur(carga)+' de trabalho e '+pausa+' min de pausa, a saída deve ser '+hora(fim)+'.')
 const detalhe=almoco?'almoço '+almoco+' às '+volta:pausa?'intervalo '+pausa+' min':'sem intervalo'
 return {ini,fim,pausa,detalhe,label:tipos[i]+'  '+entrada+' às '+hora(fim)+' · '+detalhe}
}
export function montar(v,nomes){
 const [y,m]=v.mes.split('-').map(Number)
 const turnos=[horario(v,0),horario(v,1)]
 const calc=(entrada,inicio)=>calcular(v.mes,inicio,+v.semana,entrada,turnos[0].pausa)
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
function editar(el,model,avancar,gravar){
 const {mes,setor,semanas,pessoas,turnos,dia,lista}=model
 const add=(parent,tag,text='')=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n}
 const barra=add(el,'header')
 const nomeMes=add(barra,'div')
 add(nomeMes,'h2',mes)
 add(nomeMes,'span',setor+' · '+pessoas.length+' '+(pessoas.length===1?'pessoa':'pessoas')+' · '+dur(dia)+' por turno')
 const alterar=add(barra,'button','Editar configurações')
 alterar.className='editar45'
 alterar.onclick=()=>{
  const col=el.previousElementSibling
  col.hidden=!col.hidden
  alterar.textContent=col.hidden?'Editar configurações':'Recolher configurações'
  if(!col.hidden)col.scrollIntoView()
 }
 const layout=add(el,'div')
 layout.className='agenda45'
 const box=add(layout,'div')
 const escolha=add(box,'select')
 escolha.setAttribute('aria-label','Filtrar calendário por colaborador')
 if(pessoas.length>1)escolha.add(new Option('Toda a equipe','-1'))
 pessoas.forEach((p,i)=>escolha.add(new Option(p.nome,i)))
 const grade=add(box,'div')
 grade.className='mes45'
 for(const ds of semanaDias)add(grade,'b',ds)
 let atual=0
 const lateral=add(layout,'div')
 lateral.className='lateral45'
 const titulo=add(lateral,'h3')
 const resumo=add(lateral,'p')
 resumo.setAttribute('aria-live','polite')
 const turnoInfo=add(lateral,'p')
 turnoInfo.className='info47'
 const listaDia=add(lateral,'div')
 listaDia.className='lista45'
 const legenda=add(box,'p')
 const alertas=add(el,'details')
 const sinal=add(alertas,'summary')
 const status=add(alertas,'p')
 status.setAttribute('role','status')
 const cobertura=add(alertas,'p')
 for(const t of turnos)add(alertas,'p',t.label)
 add(alertas,'p','Mínimo por dia aberto · Dia '+model.min[0]+' / Noite '+model.min[1]+'. Confira os descansos, feriados e horários. Alterar o formulário apaga as edições.')
 const botoes=lista.map((d,k)=>{
  const b=add(grade,'button')
  b.dataset.dia=k+1
  if(k===0)b.style.gridColumn=(d.ds+6)%7+1
  b.onclick=()=>{atual=k;mostrar();if(window.innerWidth<760)lateral.scrollIntoView({block:'nearest'})}
  return b
 })
 function pintar(){
  const pessoa=pessoas[+escolha.value]
  const abrev=['D','N','F','H','?','V','A','I']
  let lacunas=0
  botoes.forEach((b,k)=>{
   const d=lista[k]
   const n=t=>pessoas.filter(p=>p.dias[k]===t).length
   const a=n(0),z=n(1)
   const falta=d.aberto&&(a<model.min[0]||z<model.min[1]||!(a+z))
   const pend=n(4)>0
   if(falta||pend)lacunas++
   b.replaceChildren()
   b.className=(falta||pend?'atencao45 ':'')+(!d.aberto?'fechado45 ':'')+(pessoa?'tipo45-'+pessoa.dias[k]:'')
   b.setAttribute('aria-pressed',k===atual)
   add(b,'b',k+1+(d.feriado?'*':'')+(pend||falta?'!':''))
   add(b,'span',pessoa?abrev[pessoa.dias[k]]:d.aberto||a+z?a+'/'+z:'—')
   b.setAttribute('aria-label',dias[d.ds]+', dia '+(k+1)+(d.feriado?', feriado':'')+', '+(pessoa?tipos[pessoa.dias[k]]:a+' de dia e '+z+' à noite')+(falta?', cobertura insuficiente':'')+(pend?', pendências':''))
  })
  legenda.textContent=(pessoa?'D Dia · N Noite · F Folga · H Feriado · V Férias · A Afastamento · I Indisponível · ? Pendente':'Dia / Noite · Quantidade por turno · — Fechado')+' · * Feriado · ! Revisar'
  const d=lista[atual]
  titulo.textContent=dias[d.ds]+', '+(atual+1)+(d.feriado?' · '+d.evento:'')+(d.aberto?'':' · Fechado')
  resumo.textContent=model.min.map((m,t)=>tipos[t]+' '+pessoas.filter(p=>p.dias[atual]===t).length+(d.aberto?' de '+m+' mín.':'')).join('  ·  ')
  turnoInfo.textContent=turnos.filter((_,t)=>pessoa?pessoa.dias[atual]===t:pessoas.some(p=>p.dias[atual]===t)).map(t=>t.label).join('\n')
  return lacunas
 }
 function mostrar(){
  listaDia.replaceChildren()
  const w=semanas.find(s=>s.ids.includes(atual))
  for(const p of pessoas){
   if(+escolha.value>=0&&p!==pessoas[+escolha.value])continue
   const label=add(listaDia,'label')
   const left=add(label,'span')
   add(left,'b',p.nome+(p.funcoes?.[atual]?' · '+p.funcoes[atual]:''))
   const horas=add(left,'small')
   const sel=add(label,'select')
   sel.setAttribute('aria-label',p.nome+' · dia '+(atual+1))
   tipos.forEach((t,i)=>sel.add(new Option(t,i)))
   sel.value=p.dias[atual]
   sel.disabled=!!p.bloqueios[atual]
   const atualizar=()=>{
    sel.className='turno'+sel.value
    const row=w.ids.map(k=>p.dias[k])
    horas.textContent=(row.includes(4)?'—':total(row,dia))+' na semana · '+(p.dias.includes(4)?'—':total(p.dias,dia))+' no mês'
   }
   atualizar()
   sel.onchange=()=>{
    p.dias[atual]=+sel.value
    distribuir(model)
    if(model.funcoes?.length){
     const scroll=listaDia.scrollTop,idx=[...listaDia.querySelectorAll('select')].indexOf(sel)
     mostrar()
     listaDia.scrollTop=scroll
     listaDia.querySelectorAll('select')[idx]?.focus({preventScroll:true})
    }else atualizar()
    verificar();gravar()
   }
  }
  listaDia.scrollTop=0
  pintar()
 }
 escolha.onchange=mostrar
 mostrar()
 const baixar=document.createElement('button')
 const proximo=add(el,'button','Continuar no próximo mês')
 proximo.onclick=avancar
 proximo.className='next52'

 const copiar=add(el,'button','Copiar escala')
 copiar.type='button'
 copiar.onclick=async()=>{
  const texto=pessoas.map(p=>p.nome+' | '+semanas.map(w=>w.ids.map(k=>codigos[p.dias[k]]||'').join('')).join(' ')).join('\n')
  try{await navigator.clipboard.writeText(texto);copiar.textContent='Copiado!'}catch{const t=add(el,'textarea');t.value=texto;t.select()}
 }

 function verificar(){
  const erros=new Set()
  const avisos=[]
  if(model.semFuncao?.length)avisos.push('Funções sem cobertura · '+model.semFuncao.map(a=>'dia '+a.dia+' ('+a.faltam.join(', ')+')').join(' · '))
  if(model.continuou)avisos.push('Jornadas do mês anterior consideradas na primeira semana.')
  copiar.textContent='Copiar escala'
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

  for(const w of semanas)for(const p of pessoas){
   if(conta(w.ids.map(i=>i<0?p.antes.at(i):p.dias[i]))>5)erros.add(p.nome+' · mais de cinco jornadas na '+w.titulo)
  }
  const lacunas=pintar()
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
  if(pessoas.some(p=>lista.some((d,k)=>d.feriado&&p.dias[k]<2)))avisos.push('Há trabalho previsto em feriado. Confira autorização e compensação.')
  if(dia>480)avisos.push('Confirme o instrumento coletivo para jornadas acima de 8h.')
  status.textContent=erros.size?'Ajuste antes de baixar. '+[...erros].slice(0,3).join(' / '):avisos.join(' ')||'Confira a escala e baixe o PDF ao final.'
  model.alertas=!!(erros.size||faltas.length||vazio.length)
  proximo.disabled=!!erros.size||model.arquivo==='2100-12'
  sinal.textContent=(erros.size?'Ajustes obrigatórios · ':'')+(lacunas?lacunas+(lacunas===1?' dia para revisar · ':' dias para revisar · '):'')+'Horários e avisos'
  if(erros.size)alertas.open=true
  excel.atualizar()
  excel.botao.disabled=baixar.disabled=!!erros.size
 }
 const excel=relatorio(el,model,tipos,total)
 const mural=add(el,'details')
 mural.id='mural51'
 const resumoPDF=add(mural,'summary','PDF para mural · A4 · Mês inteiro')
 function opcao(nome,opcoes){
  const campo=add(add(mural,'label',nome),'select')
  opcoes.forEach(t=>campo.add(new Option(t)))
  return campo
 }
 const periodo=opcao('Período',['Mês inteiro',...semanas.map(w=>w.titulo)])
 const papel=opcao('Papel',['A4','A3'])
 const cores=opcao('Impressão',['Colorido','Preto e branco'])
 const formatos=add(el,'div')
 formatos.id='formatos53'
 formatos.setAttribute('role','group')
 formatos.setAttribute('aria-label','Horários no PDF para mural')
 function formato(titulo,amostra){
  const label=add(formatos,'label')
  const radio=add(label,'input')
  radio.type='radio'
  radio.name='formatoPDF'
  radio.value=titulo
  add(label,'b',titulo)
  add(label,'span',amostra)
  return radio
 }
 const com=formato('Com horários',hora(turnos[0].ini)+' – '+hora(turnos[0].fim))
 com.checked=true
 formato('Sem horários','Turnos A e B')
 const descricao=add(mural,'p')
 mural.onchange=()=>{
  resumoPDF.textContent='PDF para mural · '+papel.value+' · '+periodo.value
  const paginas=Math.ceil(pessoas.length/(papel.selectedIndex?21:12))*(periodo.selectedIndex?1:semanas.length)
  descricao.textContent=paginas+(paginas===1?' página':' páginas')+' em paisagem com toda a equipe, mesmo com filtro ativo. '+(!com.checked?'A e B indicam os turnos, sem entrada, saída ou almoço.':'Entrada e saída aparecem na mesma linha. Apenas o cabeçalho mostra o intervalo.')
 }
 formatos.onchange=mural.onchange
 mural.onchange()
 const aviso=add(el,'p')
 baixar.className='action'
 baixar.textContent='Baixar escala em PDF'
 const acoes=add(el,'footer')
 formatos.append(baixar)
 acoes.append(copiar,proximo,excel.botao)
 verificar()
 baixar.onclick=async()=>{
  baixar.disabled=true
  aviso.textContent='Preparando PDF…'
  try{
   const {pdfEscala}=await import('./pdf-escala.mjs')
   const horarios=com.checked
   const bytes=await pdfEscala(model,total,tipos,semanaDias,{horarios,a3:papel.selectedIndex===1,mono:cores.selectedIndex===1,semana:periodo.selectedIndex-1})
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
   a.download='escala-5x2-'+model.arquivo+(periodo.selectedIndex?'-semana-'+periodo.selectedIndex:'')+(horarios?'':'-sem-horarios')+'.pdf'
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),60000)
   aviso.textContent=''
  }catch(e){aviso.textContent='Falha ao gerar PDF. Confira a conexão e use nomes com letras do alfabeto latino.'}
  finally{verificar()}
 }
}
