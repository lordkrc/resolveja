import {nacionais} from './feriados.mjs'
import {preparar} from './planejador.mjs'
export function equipes(columns,montar,limit){
 const root=document.createElement('div')
 const more=document.createElement('details')
 more.innerHTML='<summary style="margin:22px 0">Escala individual ou avançada · dois turnos, ausências, Excel e histórico</summary>'
 columns.before(root,more)
 more.append(columns)
 root.innerHTML=`<div id="rjeq" lang="pt-BR" aria-label="Gerador de escala por equipe">
<style>
#rjeq{--bg:light-dark(#f5f7fc,#10172a);--paper:light-dark(#fff,#1a243b);--ink:light-dark(#182642,#f3f6ff);--mut:light-dark(#50607a,#c1cbe3);--p:light-dark(#5838c8,#bfaaff);--soft:light-dark(#f0edff,#322e58);--line:light-dark(#d9e0ee,#3d4965);--g:light-dark(#116b51,#82e2be);--mint:light-dark(#e4f6ef,#163c34);--warn:light-dark(#894410,#ffcc89);--amber:light-dark(#fff4de,#422e1e);background:var(--bg);color:var(--ink);font:14px/1.45 system-ui,sans-serif;border-radius:15px;container-type:inline-size;border:1px solid var(--line);overflow:hidden}
#rjeq [hidden]{display:none!important}body.dark #rjeq{color-scheme:dark}#rjeq{color-scheme:light}#rjeq *{box-sizing:border-box}
#rjeq :is(h1,h2,h3,p){margin:0;font-family:inherit;color:inherit;letter-spacing:normal}
#rjeq button,#rjeq input,#rjeq select,#rjeq textarea{font:inherit;color:inherit;background:var(--paper);border:1px solid var(--line);border-radius:8px;padding:9px 11px;min-width:0;min-height:41px;box-shadow:none}
#rjeq :is(input,select,textarea){width:100%;display:block;margin-top:5px;font-weight:400}
#rjeq button{cursor:pointer;font-weight:600}
#rjeq button:hover{border-color:var(--p)}
#rjeq .row{margin:0;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between}
#rjeq header{padding:15px 3%;background:var(--paper);border-bottom:1px solid var(--line);display:flex;align-items:center;gap:15px}
#rjeq header strong{font-size:20px;font-weight:800;letter-spacing:-1px;display:flex;align-items:center}
#rjeq header strong:before{content:'';width:10px;height:10px;border-radius:3px;background:#7456dc;box-shadow:12px 0 #997bf7,0 12px #5538c4,12px 12px #7254dd;margin:0 19px 12px 0}
#rjeq header b,#rjeq .purple{color:var(--p)}
#rjeq small{font-size:12px;font-weight:450;color:var(--mut)}
#rjeq main{padding:20px 3%}
#rjeq h1{font-size:24px;letter-spacing:-.8px;line-height:1.25}
#rjeq h2{font-size:17px;letter-spacing:-.3px}
#rjeq .box{background:var(--paper);border:1px solid var(--line);border-radius:13px;padding:17px;min-width:0}
#rjeq .layout{display:grid;grid-template-columns: minmax(175px,24%) minmax(0,1fr);gap:14px;align-items:start;margin:16px 0}
#rjeq aside.box{padding:13px}
#rjeq #groups{display:grid;gap:7px;margin:12px 0}
#rjeq #groups button{display:block;overflow-wrap:anywhere;text-align:left;font-size:14px;padding:11px}
#rjeq #groups small{display:block;margin-top:4px}
#rjeq #groups button[aria-pressed=true]{background:var(--soft);border-color:var(--p);box-shadow:inset 3px 0 var(--p);color:var(--p)}
#rjeq #addTeam{width:100%;border:1px dashed var(--p);color:var(--p)}
#rjeq label{display:block;height:auto;width:auto;padding:0;background:none;color:inherit;box-shadow:none;font-weight:600;font-size:13px;min-width:0}
#rjeq #tabs{display:flex;gap:15px;border-bottom:1px solid var(--line);margin-bottom:15px}
#rjeq #tabs button{padding:0 1px 9px;border:0;border-bottom:3px solid transparent;border-radius:0;color:var(--mut);font-size:13px;line-height:1.3;flex-shrink:1}
#rjeq #tabs button[aria-pressed=true]{border-color:var(--p);color:var(--p)}
#rjeq .rule{display:grid;grid-template-columns:minmax(130px,1fr) minmax(180px,1.25fr);align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}
#rjeq .rule select{margin:0;font-size:14px}
#rjeq .rule small{display:block;margin-top:2px}
#rjeq .fields{display:grid;grid-template-columns:1fr 1fr;gap:14px}
#rjeq .hint{padding:10px 12px;color:var(--mut);background:var(--bg);border-radius:8px;font-size:13px;margin-top:14px}
#rjeq .flag{background:var(--amber);color:var(--warn)}
#rjeq .good{background:var(--mint);color:var(--g)}
#rjeq .pill{font-size:12px;padding:4px 9px;border-radius:6px;font-weight:600}
#rjeq .primary{background:#5a3dce;color:white;border-color:#5a3dce}
#rjeq .actions{margin-top:16px}
#rjeq .week{margin-top:14px}
#rjeq .week h2{overflow-wrap:anywhere}
#rjeq .sheet{display:grid;grid-template-columns:1.9fr repeat(7,1fr) 1fr;margin:14px 0 8px;font-size:12px;gap:1px;background:var(--line);border:1px solid var(--line);border-radius:8px;overflow:hidden}
#rjeq .sheet>div{padding:9px 2px;text-align:center;background:var(--paper);overflow-wrap:anywhere;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0}
#rjeq .sheet .hd{background:#1a2948;color:white;font-weight:600}
#rjeq .sheet b{color:inherit}#rjeq .sheet .special{background:#49368d}
#rjeq .sheet .nm{align-items:flex-start;text-align:left;padding-left:8px;font-weight:600}
#rjeq .sheet .rest{color:var(--g);background:var(--mint);font-weight:600}
#rjeq .sheet .missing{color:var(--warn);background:var(--amber);font-weight:700}
#rjeq .sheet .tot{background:var(--bg);font-weight:600}
#rjeq .compact{display:none}
#rjeq #message{color:var(--warn);margin-top:8px;font-weight:600}
#rjeq #message:empty{display:none}
@container(max-width:740px){
#rjeq .layout{grid-template-columns:1fr}
#rjeq #groups{grid-template-columns:repeat(auto-fit,minmax(min(135px,100%),1fr))}
#rjeq .rule{grid-template-columns:1fr 1.15fr}
#rjeq .compact{display:inline}
#rjeq .wide{display:none}
#rjeq .sheet{grid-template-columns:2fr repeat(7,1fr) 1.1fr}
}
@container(max-width:520px){
#rjeq .box{padding:12px}
#rjeq .rule,#rjeq .fields{grid-template-columns:1fr;gap:6px}
#rjeq #tabs{gap:9px}
#rjeq .actions button{width:100%}
#rjeq .sheet{font-size:11px;grid-template-columns:2.6fr repeat(7,1fr) 1.5fr}
#rjeq .sheet .nm{padding-left:3px}
#rjeq .sheet>div{padding:8px 0}
#rjeq .week.box{padding:10px 4px}
#rjeq .week .row{padding:0 5px}
#rjeq #groups{grid-template-columns:repeat(2,1fr)}
#rjeq #groups button{padding:8px}
#rjeq h1{font-size:21px}
#rjeq .rule select{font-size:15px}
}
</style>

<div style="padding:18px 3%">
<div class="row"><div><h1>Escala por equipe</h1><small>Planejamento mensal</small></div><label>Mês da escala<input type="month" id="period" min="2024-01" max="2100-12"></label></div>
<details style="margin-top:12px"><summary>Feriados do mês e datas locais</summary><div id="national"></div><label>Feriados locais · dias separados por vírgula<input id="localDays" placeholder="Ex. 10, 23"></label></details>
<div class="row" style="margin-top:12px;justify-content:flex-start;gap:7px">
<button class="purple" id="saveModel">Salvar como modelo</button>
<button id="useModel" hidden>Usar modelo</button>
<button id="deleteModel" hidden>Excluir modelo</button>
<small role="status" id="modelInfo"></small>
</div>
<div id="askModel" hidden class="box" style="margin-top:10px">
<div class="row"><span id="question"></span><div class="row"><button id="cancelModel">Cancelar</button><button class="primary" id="confirmModel">Confirmar</button></div></div>
</div>
<div class="layout">
<aside class="box"><div class="row"><h2>Equipes</h2><span id="count" class="pill good"></span></div><div id="groups"></div><button id="addTeam">＋ Adicionar equipe</button></aside>
<section class="box"><div id="tabs"><button>Equipe</button><button>Jornada</button><button>Folgas e feriados</button></div>
<div id="editor"></div>
<div id="message" role="alert"></div>
</section></div>
<div class="row actions"><button class="purple" id="one">Gerar desta equipe</button><button class="primary" id="all">Gerar todas as escalas</button></div>
<div id="tools" hidden><div class="row" style="margin-top:14px"><label>Semana exibida<select id="week"></select></label><div class="row"><button class="purple" id="withTimes">PDF com horários</button><button class="purple" id="noTimes">PDF sem horários</button></div></div><small>PDF do mês para o mural. Confira a cobertura e as normas da categoria antes de publicar.</small><div role="status" id="pdfStatus"></div></div>
<div id="results" aria-live="polite"></div>
</div>
</div>`
 const q=s=>root.querySelector(s)
const tabs=[...q('#tabs').children]
const fresh=()=>({name:'',people:'',hours:42,start:'',pause:60,min:1,rules:['','',''],holiday:''})
const teams=[fresh()]
let active=0,tab=0,all=false,models=[]
const period=q('#period'),week=q('#week'),local=q('#localDays'),now=new Date()
period.value=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')
function month(){
 local.value=''
 const m=period.value.slice(5)
 q('#national').textContent=Object.entries(nacionais).filter(([date])=>date.startsWith(m+'-')).map(([date,name])=>date.slice(3)+'/'+m+' · '+name).join(' • ')||'Sem feriados nacionais fixos neste mês.'
 week.replaceChildren()
}
month()
teams[0].hours=limit(period.value)
const names=t=>t.people.split(/[,;\r\n]+/).map(v=>v.trim()).filter(Boolean)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const policies=[['','Escolha uma regra'],['off','Folga para todos'],['rod','Plantão em rodízio'],['work','Toda a equipe trabalha']]
const labels=['Sábados','Domingos','Feriados']
const days=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom']
const select=(opts,val,key)=>'<select required data-key="'+key+'">'+opts.map(([v,label])=>'<option value="'+v+'" '+(v===val?'selected':'')+'>'+label+'</option>').join('')+'</select>'
function groups(){
 q('#count').textContent=teams.length
 q('#groups').innerHTML=teams.map((t,i)=>'<button aria-pressed="'+(active===i)+'">'+esc(t.name.trim()||'Nova equipe')+'<small>'+names(t).length+' pessoas · '+(t.rules.includes('')?'Definir folgas':t.hours+'h semanais')+'</small></button>').join('')
 Array.from(q('#groups').children).forEach((b,i)=>b.onclick=()=>{active=i;all=false;render()})
}
function editor(){
 const t=teams[active]
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',tab===i))
 const input=(key,label,type='text',props='')=>'<label>'+label+'<input required data-key="'+key+'" type="'+type+'" '+props+' value="'+esc(t[key])+'"></label>'
 let html=''
 if(tab===0)html=input('name','Nome da equipe','text','maxlength="48"')+'<label style="margin-top:12px">Colaboradores · um por linha<textarea rows="5" data-key="people" placeholder="Digite ou cole os nomes">'+esc(t.people.replaceAll(', ',String.fromCharCode(10)))+'</textarea></label><div class="hint">Os nomes e as regras ficam separados por equipe.</div>'
 if(tab===1)html='<div class="fields">'+input('hours','Horas semanais','number','min="1" max="42"')+input('start','Entrada','time')+input('pause','Intervalo em minutos','number','min="0" max="120"')+input('min','Mínimo por dia aberto','number','min="1" max="100"')+'</div><div class="hint">Um turno por equipe. A saída inclui o intervalo.</div>'
 if(tab===2){
  
  html='<div class="row"><h2>'+esc(t.name||'Nova equipe')+'</h2><span class="pill purple" style="background:var(--soft)">Regras obrigatórias</span></div>'
  html+='<label class="rule"><span>Descanso semanal *</span>'+select([['','Escolha uma regra'],['both','Sábado e domingo seguidos'],['custom','Configurar cada dia']],t.pair===undefined?'':t.pair?'both':'custom','pair')+'</label>'
  if(t.pair===false)html+=labels.slice(0,2).map((n,i)=>'<label class="rule"><span>'+n+' *</span>'+select(policies,t.rules[i],i)+'</label>').join('')
  html+='<label class="rule"><span>Feriados *</span>'+select(policies.map(([v,l])=>[v,v==='off'?'Feriado é folga':l]),t.rules[2],2)+'</label>'
  if(!t.pair&&t.rules[2]==='off')html+='<label class="rule"><span>Feriado em dia útil *</span>'+select([['','Escolha uma regra'],['extra','Folga adicional'],['incl','Uma das duas folgas']],t.holiday,'holiday')+'</label>'
  const hint=t.pair?'Sábado e domingo são reservados para descanso, mesmo quando coincidem com um feriado.':'O feriado tem prioridade sobre a regra do dia da semana.'
  html+='<div class="hint">'+hint+'</div>'
 }
 q('#editor').innerHTML=html
 if(!tab&&teams.length>1){
 const remove=document.createElement('button')
 remove.textContent='Remover equipe'
 remove.onclick=()=>{const target=t;confirmChange('Remover a equipe selecionada?',()=>{const i=teams.indexOf(target);if(i>=0)teams.splice(i,1);active=0;all=false;render();info()})}
 q('#editor').append(remove)
 }
 q('#editor').querySelectorAll('[data-key]').forEach(el=>el.oninput=()=>{
  const k=el.dataset.key
  if(k==='pair'){t.pair=el.value===''?undefined:el.value==='both';t.rules[0]=t.rules[1]=t.pair?'off':'';if(t.pair)t.holiday='extra';editor()}
  else if(/^\d$/.test(k)){t.rules[+k]=el.value;if(k==='2'){t.holiday=t.pair?'extra':'';editor()}}
  else t[k]=el.type==='number'?Number(el.value):el.value
  all=false;groups();preview()
 })
}
function problem(t){
 const ns=names(t)
 if(!period.value||!period.validity.valid)return [0,'Selecione um mês válido.']
 if(!t.name.trim()||!ns.length)return [0,'Informe a equipe e os colaboradores.']
 if(teams.some(u=>u!==t&&u.name.trim().toLowerCase()===t.name.trim().toLowerCase()))return [0,'Diferencie os nomes das equipes.']
 if(ns.length>100||new Set(ns).size!==ns.length)return [0,'Use até 100 nomes distintos por equipe.']
 if(!/^\d{2}:\d{2}$/.test(t.start)||!Number.isInteger(t.hours)||t.hours<1||t.hours>42||!Number.isInteger(t.pause)||t.pause<0||t.pause>120||!Number.isInteger(t.min)||t.min<1||t.min>100||end(t)>=1440)return [1,'Confira a jornada, o intervalo e o mínimo da equipe.']
 if(t.hours>limit(period.value))return [1,'Para este mês, ajuste a jornada para até '+limit(period.value)+' horas.']
 if(t.rules.includes('')||t.rules[2]==='off'&&!t.holiday)return [2,'Selecione todas as regras de folga e feriados.']
 if(t.rules.every(v=>v==='off')&&t.holiday==='incl')return [2,'Há três dias fechados. Escolha folga adicional ou abra um dia para plantão.']
}
function end(t){let [h,m]=t.start.split(':').map(Number);return h*60+m+t.hours*12+t.pause}
const pad=x=>String(x).padStart(2,'0')
function build(t){
 const v={mes:period.value,semana:t.hours,entrada:t.start,noite:t.start,pausa:t.pause,inicio:1,modo:'rodizio',setor:t.name,minDia:t.min,minNoite:0,locais:local.value,sabados:t.rules[0]!=='off',domingos:t.rules[1]!=='off',feriados:t.rules[2]!=='off',regras:t.rules,par:t.pair,extra:t.holiday==='extra'}
 const m=montar(v,names(t))
 preparar(m,v,new Map(),null)
 m.turnos.length=1
 m.lista.forEach((d,i)=>{
  d.cover=m.pessoas.filter(p=>p.dias[i]===0).length
  d.gap=d.aberto&&d.cover<Math.max(t.min,d.todos?m.pessoas.length:0)
 })
 m.alertas=m.lista.some(d=>d.gap)
 return m
}
function sheet(m){
 const w=m.semanas[week.selectedIndex],tr=m.turnos[0],fmt=n=>pad(Math.floor(n/60))+':'+pad(n%60)
 const cell=(v,c='')=>'<div class="'+c+'">'+v+'</div>'
 const dual=(a,b)=>'<span class="wide">'+a+'</span><span class="compact">'+b+'</span>'
 const cols=fn=>w.ids.map((k,j)=>m.lista[k]?fn(m.lista[k],k,j):cell('–','tot')).join('')
 let grid=cell('Equipe','hd nm')+cols((d,k,j)=>cell(dual(days[j],days[j][0])+'<b>'+pad(k+1)+(d.feriado?'*':'')+'</b>',d.feriado||j>4?'hd special':'hd'))+cell('Horas','hd')
 for(const p of m.pessoas){
  let mins=0
  grid+=cell(esc(p.nome),'nm')+cols((d,k)=>{
   if(p.dias[k]!==0)return cell(d.feriado&&!d.aberto?dual('Folga<br>feriado','H'):dual('Folga','F'),'rest')
   mins+=m.dia
   return cell(dual(fmt(tr.ini)+'<br>'+fmt(tr.fim),'T'))
  })+cell(fmt(mins),'tot')
 }
 grid+=cell('Em serviço','nm tot')+cols(d=>cell(d.aberto?d.cover:'–',d.gap?'missing':'tot'))+cell('','tot')
 const gaps=m.lista.flatMap((d,i)=>d.gap?[i+1]:[])
 return '<section class="week box"><div class="row"><h2>'+esc(m.setor)+'</h2><span class="pill '+(gaps.length?'flag':'good')+'">'+m.pessoas.length+' pessoas</span></div><small>'+esc(tr.label)+' · Mínimo de '+m.min[0]+'</small><div class="sheet">'+grid+'</div><small><span class="compact">T = Trabalho · F = Folga · H = Feriado livre · </span>* Feriado</small>'+(gaps.length?'<div class="hint flag">Cobertura insuficiente nos dias '+gaps.join(', ')+'. Revise antes de publicar.</div>':'')+'</section>'
}
function show(){q('#results').innerHTML=models.map(sheet).join('')}
week.onchange=show
function touched(){return tab!==0||teams[active].people.trim()||teams[active].name.trim()}
function preview(generated=false){
 models=[]
 q('#tools').hidden=true
 q('#results').replaceChildren()
 q('#pdfStatus').textContent=''
 const err=problem(teams[active])
 q('#message').textContent=err&&(generated||touched())?err[1]:''
 if(err||!generated)return
 try{
  models=(all?teams:[teams[active]]).map(build)
  const pos=week.selectedIndex
  week.replaceChildren(...models[0].semanas.map(w=>new Option(w.titulo)))
  week.selectedIndex=Math.max(0,Math.min(pos,week.length-1))
  q('#tools').hidden=false
  show()
 }catch(e){q('#message').textContent=e.message}
}
async function download(horarios){
 const snapshot=models
 const status=q('#pdfStatus')
 status.textContent='Preparando PDF…'
 try{
  const {pdfEscala}=await import('./pdf-escala.mjs')
  const {PDFDocument}=await import('./pdf-lib.mjs')
  const pdf=await PDFDocument.create()
  const total=(r,dia)=>{const n=r.filter(x=>x===0).length*dia;return Math.floor(n/60)+'h'+pad(n%60)}
  for(const m of snapshot){
   const bytes=await pdfEscala(m,total,['Dia','Noite','Folga','Feriado'],days,{horarios})
   const doc=await PDFDocument.load(bytes)
   for(const page of await pdf.copyPages(doc,doc.getPageIndices()))pdf.addPage(page)
  }
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([await pdf.save()],{type:'application/pdf'}))
  a.download='Escala-'+snapshot[0].arquivo+(horarios?'-horarios':'')+'.pdf'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  status.textContent=''
 }catch(e){status.textContent='Erro ao criar o PDF. '+e.message}
}
q('#withTimes').onclick=()=>download(true)
q('#noTimes').onclick=()=>download(false)
function render(){groups();editor();preview()}
tabs.forEach((b,i)=>b.onclick=()=>{tab=i;editor()})
q('#addTeam').onclick=()=>{
 teams.push({...fresh(),hours:limit(period.value)})
 active=teams.length-1;tab=0;all=false;render();q('[data-key=name]').focus()
}
function generate(every){
 const i=every?teams.findIndex(t=>problem(t)):active
 if(i>=0&&problem(teams[i])){active=i;tab=problem(teams[i])[0];all=false;render();preview(true);q('#editor').querySelector('input,textarea,select')?.focus();return}
 all=every;preview(true)
}
q('#one').onclick=()=>generate(false)
q('#all').onclick=()=>generate(true)
period.onchange=()=>{month();all=false;render();info()}; local.oninput=()=>preview()
const key='resolveja.5x2.equipes.v1'
let saved=null,temporary=false
try{
 const data=JSON.parse(localStorage.getItem(key))
 if(Array.isArray(data)&&data.length&&data.every(t=>typeof t.name==='string'&&typeof t.people==='string'&&/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(t.start)&&Array.isArray(t.rules)&&t.rules.length===3&&t.rules.every(r=>['work','off','rod'].includes(r))&&[t.hours,t.pause,t.min].every(Number.isInteger)))saved=data
}catch{}
function info(note=''){
 q('#useModel').hidden=q('#deleteModel').hidden=!saved
 q('#askModel').hidden=true
 q('#modelInfo').textContent=[note,saved?(temporary?'Disponível só nesta sessão':'Modelo neste navegador')+' · '+saved.length+' equipes · '+saved.reduce((n,t)=>n+names(t).length,0)+' pessoas':''].filter(Boolean).join(' · ')
}
function confirmChange(message,action){
 q('#question').textContent=message
 q('#askModel').hidden=false
 q('#confirmModel').onclick=()=>{info();action()}
 q('#cancelModel').focus()
}
q('#cancelModel').onclick=()=>info()
function save(){
 if(teams.some(t=>problem(t))){generate(true);info('Revise a equipe indicada antes de salvar.');return}
 try{teams.forEach(build)}catch(e){info(e.message);return}
 saved=structuredClone(teams)
 try{localStorage.setItem(key,JSON.stringify(saved));temporary=false}catch{temporary=true}
 info(temporary?'Armazenamento bloqueado.':'Modelo salvo')
}
q('#saveModel').onclick=()=>confirmChange(saved?'Substituir o modelo salvo pelas configurações atuais?':'Guardar equipes, nomes, jornadas e regras para outro mês?',save)
q('#useModel').onclick=()=>confirmChange('Substituir as equipes atuais e gerar o mês selecionado?',()=>{
 teams.splice(0,teams.length,...structuredClone(saved))
 active=Math.min(active,teams.length-1);all=false;render();generate(true);info('Modelo aplicado')
})
q('#deleteModel').onclick=()=>confirmChange('Excluir o modelo e manter a escala em tela?',()=>{
 try{localStorage.removeItem(key)}catch{if(!temporary){info('Não foi possível excluir.');return}}
 saved=null;info('Modelo excluído')
})
info()
render()
}
