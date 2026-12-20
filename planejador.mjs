export const trabalho=t=>t===0||t===1
export const conta=a=>a.filter(trabalho).length
export const especial=d=>d.feriado||d.ds===0||d.ds===6
export function seguinte(mes){
 const [y,m]=mes.split('-').map(Number)
 return new Date(Date.UTC(y,m,1)).toISOString().slice(0,7)
}
export function preparar(model,v,preferencias,anterior){
 const {pessoas,lista,semanas,turnos,arquivo}=model
 const manual=!!v.manual,auto=!manual&&v.modo==='rodizio'
 model.min=[+v.minDia,+v.minNoite]
 const locais=(v.locais||'').trim().split(/[ ,;]+/).filter(Boolean).map(Number)
 if(locais.some(k=>!Number.isInteger(k)||!lista[k-1]))throw Error('Revise os dias dos feriados locais.')
 lista.forEach((d,i)=>{
  d.feriado ||= locais.includes(i+1)
  d.aberto=d.feriado?!!v.feriados:d.ds===0?!!v.domingos:d.ds===6?!!v.sabados:true
  if(v.regras){
   const fim=d.ds===0||d.ds===6
   const regra=v.par&&fim?'off':d.feriado?v.regras[2]:fim?v.regras[d.ds===6?0:1]:'normal'
   d.aberto=regra!=='off'
   d.todos=regra==='work'
   d.extra=v.extra&&d.feriado&&!fim&&!d.aberto
  }
 })
 const antigo=anterior&&seguinte(anterior.arquivo)===arquivo?anterior:null
 model.continuou=!!antigo
 for(const p of pessoas){
  const old=antigo?.pessoas.find(x=>x.nome===p.nome)
  p.antes=old?.dias.slice(-7)||[]
  p.fimAnterior=old&&trabalho(p.antes.at(-1))?antigo.turnos[p.antes.at(-1)].fim:null
  p.plantoes=old?old.plantoes+old.dias.filter((t,k)=>trabalho(t)&&especial(antigo.lista[k])).length:0
  p.noites=old?old.noites+old.dias.filter(t=>t===1).length:0
  const cfg=preferencias.get(p.nome)
  p.fixo=cfg?.fixo??-1
  p.bloqueios=[]
  for(const a of cfg?.ausencias||[]){
   if(!a.de||!a.ate||a.de>a.ate)throw Error('Confira o período de ausência de '+p.nome+'.')
   lista.forEach((_,k)=>{
    const data=arquivo+'-'+String(k+1).padStart(2,'0')
    if(data>=a.de&&data<=a.ate)p.bloqueios[k]=a.tipo
   })
  }
  lista.forEach((d,k)=>{
   if(cfg?.indisponiveis?.has(arquivo+'-'+String(k+1).padStart(2,'0')))p.bloqueios[k] ||= 7
   if(p.bloqueios[k])p.dias[k]=p.bloqueios[k]
   else if(!manual){
    if(!d.aberto)p.dias[k]=d.feriado?3:2
    else if(auto||d.folga)p.dias[k]=2
    else p.dias[k]=p.fixo===1?1:0
   }
  })
 }
 if(!auto)return
 // Atenda os mínimos primeiro. Depois complete as jornadas disponíveis.
 const disponivel=(p,k,t,w)=>{
  if(p.dias[k]!==2||!lista[k].aberto||p.fixo>=0&&p.fixo!==t)return false
  if(conta(w.ids.map(i=>i<0?p.antes.at(i):p.dias[i]))>=Math.max(0,5-w.ids.filter(i=>lista[i]?.extra).length))return false
  const ant=k?p.dias[k-1]:p.antes.at(-1),prox=p.dias[k+1]
  if(trabalho(ant)&&1440+turnos[t].ini-(k?turnos[ant].fim:p.fimAnterior)<660)return false
  if(trabalho(prox)&&1440+turnos[prox].ini-turnos[t].fim<660)return false
  const seq=[...p.antes,...p.dias],pos=p.antes.length+k
  let n=1
  for(let i=pos-1;trabalho(seq[i]);i--)n++
  for(let i=pos+1;trabalho(seq[i]);i++)n++
  return n<=5
 }
 for(const w of semanas){
  const ids=w.ids.filter(k=>lista[k]?.aberto)
  const peso=(p,k,t)=>conta(p.dias)*3+(especial(lista[k])?20*(p.plantoes+p.dias.filter((v,j)=>trabalho(v)&&especial(lista[j])).length):0)+(t?1:-1)*(p.noites+p.dias.filter(v=>v===1).length)
  for(const k of [...ids].sort((a,b)=>Number(!!lista[b].todos)-Number(!!lista[a].todos)||Number(especial(lista[b]))-Number(especial(lista[a])))){
   for(const t of [1,0]){
    const op=pessoas.filter(p=>disponivel(p,k,t,w))
    op.sort((a,b)=>Number(a.fixo<0)-Number(b.fixo<0)||peso(a,k,t)-peso(b,k,t))
    for(const p of op.slice(0,!t&&lista[k].todos?pessoas.length:model.min[t]))p.dias[k]=t
   }
  }
  for(const p of pessoas){
   const load=k=>pessoas.filter(x=>trabalho(x.dias[k])).length
   const dias=[...ids].sort((a,b)=>Number(especial(lista[a]))-Number(especial(lista[b]))||load(a)-load(b))
   for(const k of dias){
    const ordem=model.min[1]&&(!model.min[0]||p.dias.filter(t=>t===1).length<conta(p.dias)/2)?[1,0]:[0,1]
    const t=ordem.find(t=>disponivel(p,k,t,w))
    if(t!==undefined)p.dias[k]=t
   }
  }
 }
}
