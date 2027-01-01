import {lerFuncoes,configurar,distribuir} from './rodizio.mjs'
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
#rjeq .sheet button{display:block;width:100%;height:100%;padding:2px 0;border:0;background:transparent;color:inherit;font-weight:500;min-height:40px}
#rjeq .sheet button:hover,#rjeq .sheet button:focus-visible{background:var(--soft);color:var(--p);outline:2px solid var(--p);outline-offset:-2px}
#rjeq .sheet .editable{padding:0}
#rjeq #modelPanel,#rjeq .monthly{margin:10px 0}
#rjeq .monthly .row{padding:6px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
#rjeq #askModel,#rjeq #modelInfo{overflow-wrap:anywhere}
#rjeq #modelPanel .fields{margin:8px 0}
#rjeq .rule{height:auto}
#rjeq .position{display:block;font-weight:700;color:var(--p);overflow-wrap:anywhere;line-height:1.2}
#rjeq .roleList{display:flex;gap:8px;flex-wrap:wrap;max-height:165px;overflow:auto;padding:6px 0}
#rjeq .roleList label{display:flex;align-items:center;gap:6px;padding:7px;background:var(--soft);border-radius:8px;overflow-wrap:anywhere}
#rjeq .roleList input{width:17px;height:17px;min-height:0;margin:0;accent-color:var(--p);flex:none}
#rjeq .roleGaps{color:var(--warn);margin-top:8px;overflow-wrap:anywhere}
#rjeq .roleGaps div{max-height:135px;overflow:auto}
@container (max-width:480px){#rjeq #tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px}#rjeq #tabs button{padding:8px 2px}}
</style>

<div style="padding:18px 3%">
<div class="row"><div><h1>Escala por equipe</h1><small>Planejamento mensal</small></div><label>Mês da escala<input type="month" id="period" min="2024-01" max="2100-12"></label></div>
<details style="margin-top:12px"><summary>Feriados do mês e datas locais</summary><div id="national"></div><label>Feriados locais · dias separados por vírgula<input id="localDays" placeholder="Ex. 10, 23"></label></details>
<details id="modelPanel"><summary>Meus modelos · salvar e importar</summary>
<div class="fields"><label>Nome do modelo<input id="modelName" maxlength="64" placeholder="Ex. Equipe de atendimento"></label>
<label id="libraryLabel">Modelos salvos<select id="library"></select></label></div>
<small>Use outro nome para criar uma cópia. O modelo guarda equipes, pessoas, jornadas, regras e funções. Use Próximo mês para continuar o rodízio. Alterações no calendário e feriados locais valem só para o mês em tela.</small>
<div class="row" style="margin-top:10px;justify-content:flex-start;gap:7px">
<button class="primary" id="saveModel">Salvar como modelo</button>
<button class="purple" id="useModel">Usar modelo</button>
<button id="importModel">Importar JSON</button><input id="fileModel" type="file" accept=".json,application/json" hidden>
<button id="exportModel">Exportar JSON</button><button id="deleteModel">Excluir modelo</button>
</div></details>
<small role="status" id="modelInfo"></small>
<div id="askModel" hidden class="box" style="margin-top:10px">
<div class="row"><span id="question"></span><div class="row"><button id="cancelModel">Cancelar</button><button class="primary" id="confirmModel">Confirmar</button></div></div>
</div>
<div class="layout">
<aside class="box"><div class="row"><h2>Equipes</h2><span id="count" class="pill good"></span></div><div id="groups"></div><button id="addTeam">＋ Adicionar equipe</button></aside>
<section class="box"><div id="tabs"><button>Equipe</button><button>Jornada</button><button>Folgas e feriados</button><button>Funções</button></div>
<div id="editor"></div>
<div id="message" role="alert"></div>
</section></div>
<div class="row actions"><button class="purple" id="one">Gerar desta equipe</button><button class="primary" id="all">Gerar todas as escalas</button></div>
<div id="tools" hidden><div class="row" style="margin-top:14px"><label>Semana exibida<select id="week"></select></label><div class="row"><button id="nextMonth">Próximo mês</button><button class="purple" id="withTimes">PDF com horários</button><button class="purple" id="noTimes">PDF sem horários</button></div></div><small>Toque em um dia aberto para alternar entre trabalho e folga. Baixe o PDF antes de mudar as configurações, pois isso limpa as edições. Gere todas as equipes para conferir horários de pessoas com o mesmo nome. Confira a cobertura e as normas da categoria antes de publicar.</small><div role="status" id="pdfStatus"></div></div>
<div id="results" aria-live="polite"></div>
</div>
</div>`
 const q=s=>root.querySelector(s)
const tabs=[...q('#tabs').children]
const fresh=()=>({name:'',people:'',hours:42,start:'',pause:60,min:1,rules:['','',''],holiday:'',roles:'',excluded:[]})
const teams=[fresh()]
let anteriores=[]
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
 Array.from(q('#groups').children).forEach((b,i)=>b.onclick=()=>{active=i;groups();editor();if(!models.length)preview()})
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
 if(tab===3){
  html='<div class="row"><h2>Rodízio de funções</h2><span class="pill good">Opcional</span></div>'+
   '<label style="margin-top:12px">Funções · uma por linha<textarea data-key="roles" maxlength="300" rows="3" placeholder="Suporte&#10;Rua">'+esc(t.roles)+'</textarea></label>'+
   '<div class="hint">Informe de 2 a 6 funções ou deixe vazio para desativar. Quem trabalha sozinho alterna. Quando há mais pessoas, a escala distribui as funções e evita repetições sempre que possível. Turnos e folgas não mudam.</div>'+
   '<strong>Participantes</strong><div class="roleList">'+names(t).map((nome,i)=>'<label><input type="checkbox" data-person="'+i+'" '+(t.excluded.includes(nome)?'':'checked')+'>'+esc(nome)+'</label>').join('')+'</div>'+
   (names(t).length?'<small>Desmarque quem não participa. Essa pessoa mantém o horário, sem função atribuída.</small>':'<small>Adicione os nomes na aba Equipe.</small>')
 }
 q('#editor').innerHTML=html
 q('#editor').querySelectorAll('[data-person]').forEach(box=>box.onchange=()=>{
  t.excluded=[...q('#editor').querySelectorAll('[data-person]:not(:checked)')].map(b=>names(t)[+b.dataset.person])
  all=false;preview()
 })
 if(!tab&&teams.length>1){
 const remove=document.createElement('button')
 remove.textContent='Remover equipe'
 remove.onclick=()=>{const target=t;confirmChange('Remover a equipe '+(t.name||'sem nome')+'?',()=>{const i=teams.indexOf(target);if(i>=0)teams.splice(i,1);active=0;all=false;render();info()})}
 q('#editor').append(remove)
 }
 q('#editor').querySelectorAll('[data-key]').forEach(el=>el.oninput=()=>{
  const k=el.dataset.key
  if(k==='pair'){t.pair=el.value===''?undefined:el.value==='both';t.rules[0]=t.rules[1]=t.pair?'off':'';if(t.pair)t.holiday='extra';editor()}
  else if(/^\d$/.test(k)){t.rules[+k]=el.value;if(k==='2'){t.holiday=t.pair?'extra':'';editor()}}
  else t[k]=el.type==='number'?Number(el.value):el.value
  if(k==='people')t.excluded=t.excluded.filter(n=>names(t).includes(n))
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
 try{
  if(lerFuncoes(t.roles).length&&!ns.some(n=>!t.excluded.includes(n)))return [3,'Selecione pelo menos um participante.']
 }catch(e){return [3,e.message]}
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
 configurar(m,t.roles,anteriores.find(a=>a.setor===m.setor),t.excluded)
 return m
}
function sheet(m,mi){
 const w=m.semanas[week.selectedIndex],tr=m.turnos[0],fmt=n=>pad(Math.floor(n/60))+':'+pad(n%60)
 const cell=(v,c='')=>'<div class="'+c+'">'+v+'</div>'
 const dual=(a,b)=>'<span class="wide">'+a+'</span><span class="compact">'+b+'</span>'
 const cols=fn=>w.ids.map((k,j)=>m.lista[k]?fn(m.lista[k],k,j):cell('–','tot')).join('')
 let grid=cell('Equipe','hd nm')+cols((d,k,j)=>cell(dual(days[j],days[j][0])+'<b>'+pad(k+1)+(d.feriado?'*':'')+'</b>',d.feriado||j>4?'hd special':'hd'))+cell('Horas','hd')
 for(const p of m.pessoas){
  let mins=0
  grid+=cell(esc(p.nome),'nm')+cols((d,k)=>{
   if(!d.aberto)return cell(d.feriado?dual('Folga<br>feriado','H'):dual('Folga','F'),'rest')
   const on=p.dias[k]===0
   if(on)mins+=m.dia
   const role=p.funcoes?.[k]
   const roleTag=role?'<span class="position">'+dual(esc(role),String(m.funcoes.indexOf(role)+1))+'</span>':''
   const label=esc(p.nome)+' · dia '+(k+1)+(role?' · '+esc(role):'')+(on?' · Marcar folga':' · Marcar trabalho')
   return cell('<button data-shift="'+mi+'-'+m.pessoas.indexOf(p)+'-'+k+'" aria-label="'+label+'">'+(on?roleTag+dual(fmt(tr.ini)+'<br>'+fmt(tr.fim),role?'':'T'):dual('Folga','F'))+'</button>',on?'editable':'editable rest')
  })+cell(fmt(mins),'tot')
 }
 grid+=cell('Em serviço','nm tot')+cols(d=>cell(d.aberto?d.cover:'–',d.gap?'missing':'tot'))+cell('','tot')
 const legenda=m.funcoes.length?'<small>Funções · '+m.funcoes.map((f,i)=>(i+1)+' = '+esc(f)).join(' · ')+'</small>':''
 const avisos=m.semFuncao?.length?'<details class="roleGaps"><summary>Funções sem cobertura em '+m.semFuncao.length+(m.semFuncao.length===1?' dia':' dias')+' do mês</summary><div>'+m.semFuncao.map(a=>'<p>Dia '+pad(a.dia)+' · '+esc(a.faltam.join(', '))+'</p>').join('')+'</div></details>':''
 const gaps=m.lista.flatMap((d,i)=>d.gap?[i+1]:[])
 return '<section class="week box"><div class="row"><h2>'+esc(m.setor)+'</h2><span class="pill '+(m.alertas?'flag':'good')+'">'+m.pessoas.length+' pessoas</span></div><small>'+esc(tr.label)+' · Mínimo de '+m.min[0]+'</small>'+legenda+'<div class="sheet">'+grid+'</div><small><span class="compact">T = Trabalho · F = Folga · H = Feriado livre · </span>* Feriado</small>'+(gaps.length?'<div class="hint flag">Cobertura insuficiente nos dias '+gaps.join(', ')+'. Revise antes de publicar.</div>':'')+avisos+summary(m)+'</section>'
}
function review(){
 const roster=new Map()
 for(const m of models){
  distribuir(m)
  m.issues=new Set()
  m.lista.forEach((d,i)=>{
   d.cover=m.pessoas.filter(p=>p.dias[i]===0).length
   d.gap=d.aberto&&d.cover<Math.max(m.min[0],d.todos?m.pessoas.length:0)
  })
  for(const p of m.pessoas){
   const person=p.nome.trim().toLowerCase().replace(/\s+/g,' ')
   if(!roster.has(person))roster.set(person,[])
   const shifts=roster.get(person)
   p.dias.forEach((v,k)=>{
    if(v===0)shifts.push({m,k,name:p.nome,start:k*1440+m.turnos[0].ini,end:k*1440+m.turnos[0].fim})
   })
   for(const w of m.semanas){
    if(w.ids.filter(k=>p.dias[k]===0).length>5-w.ids.filter(k=>m.lista[k]?.extra).length)m.issues.add(p.nome+' · limite semanal excedido na semana de '+w.datas[0])
   }
  }
 }
 for(const shifts of roster.values()){
  shifts.sort((a,b)=>a.start-b.start)
  let run=0
  shifts.forEach((s,i)=>{
   const prev=shifts[i-1]
   if(prev&&s.start-prev.end<660){
    const msg=s.name+' · '+(s.start<prev.end?'horários sobrepostos':'descanso inferior a 11h')+' no dia '+(s.k+1)
    s.m.issues.add(msg);prev.m.issues.add(msg)
   }
   run=!prev||prev.k+1<s.k?1:run+Number(prev.k!==s.k)
   if(run===6)s.m.issues.add(s.name+' · seis dias seguidos até o dia '+(s.k+1))
  })
 }
 for(const m of models)m.alertas=!!m.semFuncao?.length||m.issues.size>0||m.lista.some(d=>d.gap)
}
function summary(m){
 return '<details class="monthly"><summary>Horas por colaborador no mês'+(m.funcoes.length?' e totais por função':'')+'</summary>'+m.pessoas.map(p=>{
  const count=p.dias.filter(v=>v===0).length,n=count*m.dia
  const stats=p.funcoes?'<small>'+m.funcoes.map(f=>esc(f)+' · '+p.funcoes.filter(x=>x===f).length).join(' / ')+'</small>':''
  return '<div class="row"><span>'+esc(p.nome)+stats+'</span><strong>'+count+' dias · '+Math.floor(n/60)+'h'+pad(n%60)+'</strong></div>'
 }).join('')+'</details>'+[...m.issues].map(msg=>'<div class="hint flag">'+esc(msg)+'</div>').join('')
}
function show(){
 review()
 const opened=[...q('#results').querySelectorAll('.monthly')].map(d=>d.open)
 q('#results').innerHTML=models.map(sheet).join('')
 q('#results').querySelectorAll('.monthly').forEach((d,i)=>d.open=!!opened[i])
}
q('#results').onclick=e=>{
 const b=e.target.closest('[data-shift]')
 if(!b)return
 const [mi,pi,k]=b.dataset.shift.split('-').map(Number)
 const m=models[mi],p=m.pessoas[pi]
 if(!m.lista[k].aberto)return
 m.edited=true
 p.dias[k]=p.dias[k]===0?2:0
 show()
 q('[data-shift="'+b.dataset.shift+'"]').focus({preventScroll:true})
}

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
  window.dispatchEvent(new Event('resolveja:uso'))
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
function regenerate(every){
 if(models.some(m=>m.edited))confirmChange('Gerar novamente vai descartar as edições manuais. Continuar?',()=>generate(every))
 else generate(every)
}
q('#one').onclick=()=>regenerate(false)
q('#all').onclick=()=>regenerate(true)
period.onchange=()=>{anteriores=[];month();all=false;render();info()}; local.oninput=()=>preview()
const key='resolveja.5x2.equipes.v2',oldKey='resolveja.5x2.equipes.v1'
const picker=q('#library'),title=q('#modelName')
let library=[],temporary=false
function clean(item){
 if(!item||typeof item.name!=='string'||!item.name.trim()||item.name.length>64||!Array.isArray(item.teams)||!item.teams.length||item.teams.length>100)throw Error()
 const seen=new Set()
 const list=item.teams.map(t=>{
  const ok=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max
  if(typeof t.name!=='string'||!t.name.trim()||t.name.length>48||seen.has(t.name.trim().toLowerCase())||
   typeof t.people!=='string'||!names(t).length||names(t).length>100||new Set(names(t)).size!==names(t).length||
   typeof t.start!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(t.start)||!ok(t.hours,1,42)||!ok(t.min,1,100)||!ok(t.pause,t.hours>30?60:t.hours>20?15:0,120)||
   end(t)>1320||Number(t.start.slice(0,2))<5||typeof t.pair!=='boolean'||!Array.isArray(t.rules)||t.rules.length!==3||
   !t.rules.every(x=>['rod','off','work'].includes(x))||t.pair&&t.rules.slice(0,2).some(x=>x!=='off')||
   !['extra','incl',''].includes(t.holiday)||t.rules[2]==='off'&&(!t.holiday||t.rules.every(x=>x==='off')&&t.holiday==='incl'))throw Error()
  t.roles??=''
  t.excluded??=[]
  const ns=names(t)
  if(!Array.isArray(t.excluded)||t.excluded.length>ns.length||t.excluded.some(x=>!ns.includes(x))||
   (lerFuncoes(t.roles).length&&ns.every(n=>t.excluded.includes(n))))throw Error()
  seen.add(t.name.trim().toLowerCase())
  return Object.fromEntries(Object.keys({...fresh(),pair:false}).map(k=>[k,structuredClone(t[k])]))
 })
 return {name:item.name.trim(),teams:list}
}
try{
 const raw=localStorage.getItem(key)
 if(raw)library=JSON.parse(raw).map(clean)
 else if(localStorage.getItem(oldKey))library=[clean({name:'Meu modelo',teams:JSON.parse(localStorage.getItem(oldKey))})]
}catch{temporary=true}
function info(note=''){
 q('#askModel').hidden=true
 q('#modelInfo').textContent=[note,temporary?'Alterações disponíveis apenas nesta sessão.':'',library.length?library.length+(library.length===1?' modelo neste navegador':' modelos neste navegador'):''].filter(Boolean).join(' · ')
}
function refresh(index=0){
 picker.replaceChildren(...library.map(m=>new Option(m.name)))
 picker.selectedIndex=library.length?index:-1
 for(const id of ['#libraryLabel','#useModel','#deleteModel','#exportModel'])q(id).hidden=!library.length
 title.value=library[index]?.name||''
}
function confirmChange(message,action){
 q('#question').textContent=message
 q('#askModel').hidden=false
 q('#confirmModel').onclick=()=>{info();action()}
 q('#cancelModel').focus();q('#askModel').scrollIntoView({block:'nearest'})
}
q('#cancelModel').onclick=()=>info()
function persist(index,message){
 try{
  if(!temporary){
   localStorage.setItem(key,JSON.stringify(library))
   localStorage.removeItem(oldKey)
  }
 }catch{temporary=true}
 refresh(index);info(message)
}
function store(item){
 const i=library.findIndex(x=>x.name.toLowerCase()===item.name.toLowerCase())
 const save=()=>{
  if(i<0)library.unshift(item)
  else library[i]=item
  persist(Math.max(i,0),'Modelo salvo')
 }
 if(i>=0)confirmChange('Substituir o modelo “'+library[i].name+'”?',save)
 else save()
}
picker.onchange=()=>{title.value=library[picker.selectedIndex].name;info()}
q('#saveModel').onclick=()=>{
 if(!title.value.trim()){title.focus();info('Dê um nome ao modelo.');return}
 if(teams.some(t=>problem(t))){generate(true);info('Revise a equipe indicada.');return}
 try{teams.forEach(build)}catch(e){info(e.message);return}
 try{store(clean({name:title.value,teams}))}catch{info('Confira os dados e o limite de 100 equipes.')}
}
q('#useModel').onclick=()=>{
 const item=library[picker.selectedIndex]
 confirmChange('Substituir as equipes e gerar o mês com “'+item.name+'”?',()=>{
  anteriores=[]
  teams.splice(0,teams.length,...structuredClone(item.teams))
  active=0;tab=0;all=false;render();generate(true);info('Modelo aplicado')
 })
}
q('#deleteModel').onclick=()=>{
 const item=library[picker.selectedIndex]
 confirmChange('Excluir “'+item.name+'” e manter a escala em tela?',()=>{
  library=library.filter(x=>x!==item);persist(0,'Modelo removido')
 })
}
q('#exportModel').onclick=()=>{
 const item=library[picker.selectedIndex],a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,model:item})],{type:'application/json'}))
 a.download='ResolveJa-'+item.name.replace(/[^a-zA-Z0-9_-]+/g,'-')+'.json'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 info('Arquivo com nomes e configurações. Guarde em local seguro.')
}
q('#importModel').onclick=()=>q('#fileModel').click()
q('#fileModel').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value=''
 try{
  if(file.size>5000000)throw Error()
  const data=JSON.parse(await file.text())
  if(data.version!==1)throw Error()
  store(clean(data.model))
 }catch{info('Arquivo inválido. Selecione um modelo JSON do ResolveJá de até 5 MB.')}
}
q('#nextMonth').onclick=()=>{
 if(!period.value||!period.validity.valid||period.value==='2100-12'){info('Revise o mês selecionado.');return}
 const [y,m]=period.value.split('-').map(Number)
 const every=all
 confirmChange('Copiar configurações para o próximo mês? Os plantões serão recalculados. Baixe o PDF atual antes de continuar.',()=>{
  anteriores=models
  period.value=new Date(Date.UTC(y,m,1)).toISOString().slice(0,7)
  month();render();generate(every);info('Confira os feriados locais do novo mês.')
 })
}
refresh();info();render()
}
