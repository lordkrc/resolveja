const uso=()=>window.dispatchEvent(new Event('resolveja:uso'))
const pad=n=>String(n).padStart(2,'0')
const tempo=min=>Math.floor(min/60)+'h'+pad(min%60)
const minutos=t=>Number(t.slice(0,2))*60+Number(t.slice(3))

export function organizar(texto,{letras,espacos,acentos,duplicatas,ordenar}){
 let valor=texto
 if(espacos)valor=valor.split('\n').map(l=>l.trim().replace(/\s+/g,' ')).filter(Boolean).join('\n')
 if(acentos)valor=valor.normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 if(letras==='maiusculas')valor=valor.toLocaleUpperCase('pt-BR')
 if(letras==='minusculas')valor=valor.toLocaleLowerCase('pt-BR')
 let linhas=valor?valor.split('\n'):[]
 let removidas=0
 if(duplicatas){
  const preenchidas=linhas.map(l=>l.trim()).filter(Boolean)
  linhas=[...new Set(preenchidas)]
  removidas=preenchidas.length-linhas.length
 }
 if(ordenar)linhas.sort(new Intl.Collator('pt-BR',{numeric:true}).compare)
 return {valor:linhas.join('\n'),linhas:linhas.length,removidas}
}

export function organizador(form,out){
 form.className='editor60'
 form.innerHTML=`
  <label>Texto original<textarea name="original" placeholder="Cole um texto ou um item por linha"></textarea></label>
  <div class="bar60"><button type="button" id="teste60">Usar exemplo</button><button type="reset">Limpar tudo</button></div>
  <label>Formato das letras<select name="letras"><option value="">Manter como está</option><option value="maiusculas">Maiúsculas</option><option value="minusculas">Minúsculas</option></select></label>
  <div class="ops60">${[['espacos','Limpar espaços'],['acentos','Remover acentos'],['duplicatas','Remover duplicatas'],['ordenar','Ordem alfabética']].map(([id,n])=>'<label><input type="checkbox" name="'+id+'">'+n+'</label>').join('')}</div>
  <label>Resultado<textarea readonly name="resultado" placeholder="A prévia aparece aqui"></textarea></label>
  <p id="stats60"></p>
  <button type="button" class="action" id="copy60">Copiar resultado</button>`
 const f=form.elements
 const mode=new URLSearchParams(location.search).get('modo')
 if(['maiusculas','minusculas'].includes(mode))f.letras.value=mode
 const opt={'limpar-espacos':'espacos','remover-acentos':'acentos','remover-duplicatas':'duplicatas','ordem-alfabetica':'ordenar'}[mode]
 if(opt&&f[opt]?.type==='checkbox')f[opt].checked=true
 const copy=form.querySelector('#copy60')
 let used=false
 function refresh(){
  const {valor,linhas,removidas}=organizar(f.original.value,{
   letras:f.letras.value,espacos:f.espacos.checked,acentos:f.acentos.checked,
   duplicatas:f.duplicatas.checked,ordenar:f.ordenar.checked
  })
  f.resultado.value=valor
  const counts=[[Array.from(valor).length,'caractere','caracteres'],[valor.match(/\S+/g)?.length||0,'palavra','palavras'],[linhas,'linha','linhas']]
  if(f.duplicatas.checked)counts.push([removidas,'duplicata removida','duplicatas removidas'])
  form.querySelector('#stats60').textContent=counts.map(([n,s,p])=>n+' '+(n===1?s:p)).join(' · ')
  copy.disabled=!valor
  out.textContent=''
  if(valor&&!used){used=true;uso()}
 }
 form.oninput=refresh
 form.onreset=()=>queueMicrotask(refresh)
 form.querySelector('#teste60').onclick=()=>{
  if(f.original.value&&!confirm('Substituir o texto pelo exemplo?'))return
  f.original.value='  André   Lima\nBia\nAndré Lima\nAna'
  f.espacos.checked=f.duplicatas.checked=f.ordenar.checked=true
  refresh()
 }
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(f.resultado.value);out.textContent='Resultado copiado.'}
  catch{f.resultado.select();out.textContent='O navegador bloqueou a cópia. Copie o texto selecionado.'}
 }
 refresh()
}

export function jornada(entrada,saida,pausa){
 const duracao=(minutos(saida)-minutos(entrada)+1440)%1440
 if(!duracao||!Number.isInteger(pausa)||pausa<0||pausa>=duracao)return null
 return duracao-pausa
}
export function folha(form,out,atualizar=()=>{}){
 const hoje=new Date()
 form.className='editor60'
 form.innerHTML=`
  <label>Colaborador (opcional)<input name="pessoa" maxlength="80" autocomplete="off" placeholder="Nome para a impressão"></label>
  <label>Mês de referência<input type="month" name="mes" required value="${hoje.getFullYear()}-${pad(hoje.getMonth()+1)}" min="1900-01" max="9999-12"></label>
  <div class="pair57"><label>Dia<select name="dia"></select></label>
  <label>Pausa (min)<input type="number" name="pausa" min="0" required value="0"></label></div>
  <div class="pair57"><label>Entrada<input name="entrada" type="time" required></label><label>Saída<input name="saida" type="time" required></label></div>
  <button class="action">Registrar dia</button>
  <p id="note60" role="status">Os dados ficam nesta aba. Salve a folha antes de sair.</p>`
 const f=form.elements
 const note=form.querySelector('#note60')
 const records=new Map()
 const painel=document.createElement('section')
 painel.id='registro60'
 painel.hidden=true
 painel.innerHTML=`<h2></h2><p></p><table><thead><tr><th>Dia</th><th>Entrada</th><th>Saída</th><th>Pausa</th><th>Total</th></tr></thead><tbody></tbody></table>
 <strong></strong><small>+1 indica saída no dia seguinte. As horas contam na data de entrada.</small>
 <div class="bar60"><button type="button">Excluir dia selecionado</button></div>
 <button class="action" type="button">Imprimir / Salvar PDF</button>`
 form.after(painel)
 const remove=painel.querySelector('.bar60 button')
 const imprimir=painel.querySelector('.action')
 const submit=form.querySelector('.action')
 function selectDay(){
  const r=records.get(f.mes.value)?.get(f.dia.value)
  f.entrada.value=r?.entrada||''
  f.saida.value=r?.saida||''
  f.pausa.value=r?.pausa??0
  submit.textContent=r?'Atualizar dia '+f.dia.value:'Registrar dia'
  remove.disabled=!r
  remove.textContent='Excluir dia '+f.dia.value
  note.textContent='Os dados ficam nesta aba. Salve a folha antes de sair.'
 }
 function render(){
  const dias=records.get(f.mes.value)
  atualizar(dias)
  painel.hidden=!dias?.size
  if(painel.hidden)return
  const [ano,mes]=f.mes.value.split('-')
  painel.querySelector('h2').textContent='Folha de ponto · '+mes+'/'+ano
  painel.querySelector('p').textContent=f.pessoa.value
  let total=0
  painel.querySelector('tbody').innerHTML=[...dias.entries()].sort(([a],[b])=>Number(a)-Number(b)).map(([dia,r])=>{
   total+=r.min
   return `<tr><td><button type="button" data-dia="${dia}" aria-label="Editar dia ${dia}">${pad(dia)}</button></td><td>${r.entrada}</td><td>${r.saida}${r.saida<r.entrada?' +1':''}</td><td>${r.pausa} min</td><td>${tempo(r.min)}</td></tr>`
  }).join('')
  painel.querySelector('strong').textContent='Total do mês · '+tempo(total)
 }
 function month(){
  const [y,m]=f.mes.value.split('-').map(Number)
  const valid=f.mes.validity.valid && y>=1900 && y<=9999 && m>0 && m<=12
  submit.disabled=!valid
  f.dia.innerHTML=valid?Array.from({length:new Date(y,m,0).getDate()},(_,i)=>'<option>'+(i+1)+'</option>').join(''):''
  selectDay()
  render()
 }
 f.mes.onchange=month
 f.pessoa.oninput=render
 f.dia.onchange=selectDay
 form.onsubmit=e=>{
  e.preventDefault()
  const entrada=f.entrada.value,saida=f.saida.value,pausa=f.pausa.valueAsNumber
  const min=jornada(entrada,saida,pausa)
  if(min===null){note.textContent='Use horários diferentes e uma pausa menor que a jornada.';return}
  if(!records.has(f.mes.value))records.set(f.mes.value,new Map())
  const dia=f.dia.value
  records.get(f.mes.value).set(dia,{entrada,saida,pausa,min})
  selectDay()
  render()
  note.textContent='Dia '+dia+' registrado · '+tempo(min)+'. Selecione outro dia para continuar.'
  uso()
 }
 painel.querySelector('tbody').onclick=e=>{
  if(!e.target.dataset.dia)return
  f.dia.value=e.target.dataset.dia
  selectDay()
  f.entrada.focus()
 }
 remove.onclick=()=>{
  if(!confirm('Excluir o registro do dia '+f.dia.value+'?'))return
  records.get(f.mes.value).delete(f.dia.value)
  selectDay()
  render()
 }
 imprimir.onclick=()=>window.print()
 form.addEventListener("reset",()=>{records.clear();queueMicrotask(month)})
 month()
}
