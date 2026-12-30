import {nacionais} from './feriados.mjs'

const pad=n=>String(n).padStart(2,'0')
const iso=d=>d.toISOString().slice(0,10)
const date=s=>new Date(s+'T00:00:00Z')
const day=(s,n)=>iso(new Date(+date(s)+n*86400000))
const clock=n=>pad(Math.floor(n/60))+':'+pad(n%60)
const hour=n=>(n<0?'−':'')+clock(Math.abs(n))
const short=s=>s.slice(8)+'/'+s.slice(5,7)
const now=new Date(),today=[now.getFullYear(),pad(now.getMonth()+1),pad(now.getDate())].join('-')
const mins=s=>{
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(s))throw Error('Confira os horários.')
 return Number(s.slice(0,2))*60+Number(s.slice(3))
}
function span(start,end){
 const delta=(mins(end)-mins(start)+1440)%1440
 if(!delta)throw Error('Entrada e saída devem ser diferentes.')
 return delta
}
export function balance(rows,prior){
 let net=prior,worked=0,expected=0
 const dates=new Set()
 const lines=rows.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(r=>{
  if(dates.has(r.date))throw Error('Há dois registros em '+short(r.date)+'. Use um por data.')
  dates.add(r.date)
  if(!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!Number.isFinite(+date(r.date))||iso(date(r.date))!==r.date)throw Error('Confira a data da jornada.')
  const length=r.off?0:span(r.start,r.end)
  const actual=r.off?0:length-r.pause
  if(!r.off&&(!Number.isInteger(r.pause)||r.pause<0||actual<=0))throw Error('Confira o intervalo de '+short(r.date)+'.')
  const planned=mins(r.planned)
  worked+=actual;expected+=planned;net+=actual-planned
  return [r.date,planned,actual,actual-planned,net]
 })
 return {lines,worked,expected,net}
}
export function cycle(month,ref,start,end,is12){
 if(!/^(19|20)\d{2}-(0[1-9]|1[0-2])$/.test(month)||!/^\d{4}-\d{2}-\d{2}$/.test(ref)||!Number.isFinite(+date(ref))||iso(date(ref))!==ref)throw Error('Confira o mês e a data de referência.')
 const first=month+'-01',anchor=date(ref)
 const len=is12?720:span(start,end),ini=mins(start)
 const list=[]
 for(let i=-1;i<31;i++){
  const key=day(first,i)
  if(i>=0&&!key.startsWith(month))break
  const distance=(date(key)-anchor)/86400000
  const duty=is12?distance%2===0:distance%7!==0
  const fromYesterday=!!list.at(-1)?.overnight
  list.push({key,duty,fromYesterday,overnight:duty&&ini+len>=1440,holiday:nacionais[key.slice(5)]})
 }
 return {list:list.slice(1),start,end:clock((ini+len)%1440)}
}
function agenda(model,is12){
 const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z')
 const dt=(d,t)=>d.replaceAll('-','')+'T'+t.replace(':','')+'00'
 const kind=is12?'12x36':'6x1'
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ResolveJa//Escalas//PT-BR','CALSCALE:GREGORIAN']
 for(const d of model.list.filter(d=>d.duty)){
  const start=dt(d.key,model.start)
  lines.push('BEGIN:VEVENT','UID:'+kind+'-'+start+'@resolveja.krcbuilds.com.br','DTSTAMP:'+stamp,'DTSTART:'+start,'DTEND:'+dt(day(d.key,Number(d.overnight)),model.end),'SUMMARY:Trabalho '+kind,'END:VEVENT')
 }
 return [...lines,'END:VCALENDAR',''].join('\r\n')
}
function download(out,label,filename,type,content){
 const b=document.createElement('button')
 b.type='button';b.textContent=label;b.className='action'
 b.onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}))
  a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 out.append(b)
}
const input=(label,key,type,value,extra='')=>'<label>'+label+'<input required name="'+key+'" type="'+type+'" value="'+value+'" '+extra+'></label>'
const limits='min="1900-01-01" max="2099-12-31"'
function bank(form,out){
 form.innerHTML='<div class="pair57"><label>Saldo anterior<select name="sign"><option value="1">Crédito</option><option value="-1">Débito</option></select></label>'+input('Horas e minutos','prior','text','00:00','maxlength="7" placeholder="HH:MM"')+'</div><div class="entries57"></div><button type="button" class="add57">＋ Adicionar dia</button><p class="note57">Uma jornada por data de entrada. A saída anterior à entrada indica o dia seguinte. O cálculo usa minutos corridos, sem adicionais nem multiplicadores.</p><button class="action">Calcular saldo</button>'
 const entries=form.querySelector('.entries57')
 function add(){
  const last=entries.lastElementChild
  const get=(k,f)=>last?.querySelector('[name='+k+']').value||f
  if(last&&get('date',today)>='2099-12-31'){out.textContent='Última data disponível. Ajuste a data para adicionar outro dia.';return}
  const row=document.createElement('fieldset')
  row.innerHTML='<legend>Registro diário</legend><div class="pair57">'+input('Data','date','date',last?day(get('date',today),1):today,limits)+input('Previsto','planned','time',get('planned','08:00'))+'</div><label class="off57"><input type="checkbox" name="off"> Sem expediente</label><div class="times57"><div class="pair57">'+input('Entrada','start','time',get('start','08:00'))+input('Saída','end','time',get('end','17:00'))+'</div>'+input('Intervalo em minutos','pause','number',get('pause','60'),'min="0" max="1439"')+'</div><button type="button">Remover dia</button>'
  const area=row.querySelector('.times57')
  row.querySelector('[name=off]').onchange=e=>{
   area.hidden=e.target.checked
   area.querySelectorAll('input').forEach(el=>el.disabled=area.hidden)
  }
  row.querySelector('button').onclick=()=>{row.remove();out.replaceChildren()}
  entries.append(row);out.replaceChildren()
  if(last)row.querySelector('input').focus()
 }
 form.querySelector('.add57').onclick=add
 add()
 return ()=>{
  const {prior,sign}=form.elements
  if(!/^\d{1,4}:[0-5]\d$/.test(prior.value))throw Error('Use horas e minutos no saldo anterior, por exemplo 12:30.')
  const opening=Number(sign.value)*(Number(prior.value.split(':')[0])*60+Number(prior.value.slice(-2)))
  const rows=Array.from(entries.children,row=>{
   const val=k=>row.querySelector('[name='+k+']').value
   return {date:val('date'),off:row.querySelector('[name=off]').checked,planned:val('planned'),start:val('start'),end:val('end'),pause:Number(val('pause'))}
  })
  if(!rows.length)throw Error('Adicione pelo menos um dia.')
  const {net,worked,expected,lines}=balance(rows,opening)
  out.innerHTML='<h2>'+(net<0?'Débito':net?'Crédito':'Saldo')+' de '+clock(Math.abs(net))+'</h2><p>Previsto '+clock(expected)+' · Trabalhado '+clock(worked)+'</p><p>Saldo anterior '+hour(opening)+' · Período '+hour(worked-expected)+'</p><div class="ledger57"><b>Data</b><b>Diferença</b><b>Saldo</b>'+lines.map(([d,,,delta,s])=>'<span>'+short(d)+'</span><span>'+hour(delta)+'</span><span>'+hour(s)+'</span>').join('')+'</div>'
  const csv=['Data;Previsto (min);Trabalhado (min);Diferença (min);Saldo (min)','Anterior;;;;'+opening,...lines.map(r=>r.join(';'))]
  download(out,'Baixar extrato em CSV','banco-de-horas.csv','text/csv','\uFEFF'+csv.join('\r\n'))
 }
}
function schedule(form,out,is12){
 form.innerHTML=input('Mês da escala','month','month',today.slice(0,7),'min="1900-01" max="2099-12"')+input(is12?'Início de um plantão conhecido':'Data de uma folga conhecida','ref','date',today,limits)+'<div class="pair57">'+input('Entrada','start','time','', '')+(is12?'<label>Saída após 12h<input name="end" readonly placeholder="Automática"></label>':input('Saída','end','time',''))+'</div><p class="note57">Simulação de ciclo fixo. Feriados e domingos mantêm a sequência. Confira a legislação e o acordo da categoria antes de aplicar.</p><button class="action">Gerar calendário</button>'
 const {month,ref,start,end}=form.elements
 if(is12)start.oninput=()=>end.value=start.value?clock((mins(start.value)+720)%1440):''
 return ()=>{
  const m=cycle(month.value,ref.value,start.value,end.value,is12)
  const shifts=m.list.filter(d=>d.duty).length
  const offset=(date(m.list[0].key).getUTCDay()+6)%7
  const holidays=m.list.filter(d=>d.holiday)
  out.innerHTML='<h2>'+date(m.list[0].key).toLocaleDateString('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'})+'</h2><p>'+shifts+' inícios de turno · '+m.start+' às '+m.end+(m.end<m.start?' do dia seguinte':'')+'</p><div class="month57">'+['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(d=>'<b>'+d+'</b>').join('')+'<span></span>'.repeat(offset)+m.list.map(d=>'<div class="'+(d.duty?'duty57':'rest57')+'"><strong>'+d.key.slice(-2)+(d.holiday?'*':'')+'</strong><br>'+(d.fromYesterday?(d.duty?'ST':'S'):d.duty?'T':'F')+'</div>').join('')+'</div><p class="note57">T = inicia turno · F = sem novo turno'+(m.end<m.start?' · S = saída às '+m.end+' do turno anterior'+(is12?'':' · ST = saída e nova entrada') :'')+'</p>'+holidays.map(d=>'<p class="note57">* '+short(d.key)+' · '+d.holiday+'</p>').join('')
  download(out,'Baixar agenda (.ics)','escala-'+(is12?'12x36':'6x1')+'-'+month.value+'.ics','text/calendar',agenda(m,is12))
 }
}
export function setup(i,form,out){
 form.className='rh57';out.className='rh57'
 const run=i===59?bank(form,out):schedule(form,out,i===60)
 form.oninput=()=>out.replaceChildren()
 form.onsubmit=e=>{
  e.preventDefault()
  try{run();window.dispatchEvent(new Event('resolveja:uso'))}
  catch(error){out.textContent=error.message}
  out.scrollIntoView({block:'nearest'})
 }
}
