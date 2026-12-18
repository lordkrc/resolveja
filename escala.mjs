const dias=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado']
const fixos=['01-01','04-21','05-01','09-07','10-12','11-02','11-15','11-20','12-25']
const pad=n=>String(n).padStart(2,'0')
const hora=n=>pad(Math.floor(n/60))+':'+pad(n%60)
export function calcular(mes,inicio,semana,entrada,pausa){
 const [ano,m]=mes.split('-').map(Number)
 const [h,min]=entrada.split(':').map(Number)
 const dia=semana*12,ini=h*60+min,fim=ini+dia+pausa
 const minimo=dia>360?60:dia>240?15:0
 if(!/^\d{4}-\d{2}$/.test(mes)||ano<2024||ano>2100||m<1||m>12)throw Error('Escolha um mês de 2024 a 2100.')
 if(!Number.isInteger(semana)||semana<1||semana>40)throw Error('Informe de 1 a 40 horas semanais inteiras.')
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
 form.innerHTML=`<label>Mês da escala<input required type="month" name="mes" min="2024-01" max="2100-12" value="${hoje.getFullYear()}-${pad(hoje.getMonth()+1)}"></label>
 <label>Primeiro dia após as duas folgas<select name="inicio">${dias.map((s,i)=>'<option value="'+i+'" '+(i===1?'selected':'')+'>'+s+'</option>').join('')}</select></label>
 <label>Horas semanais (até 40)<input required name="semana" type="number" min="1" max="40" value="40"></label>
 <label>Entrada<input required name="entrada" type="time" value="08:00"></label>
 <label>Intervalo em minutos<input required name="pausa" type="number" min="0" max="120" value="60"></label>
 <p class="nota52">Simulação diurna urbana, com cinco jornadas iguais e duas folgas fixas. Confira seu contrato e a norma coletiva antes de aplicar.</p>
 <button class="action">Calcular escala</button>`
 form.oninput=()=>out.replaceChildren()
 form.onsubmit=e=>{
  e.preventDefault()
  const v=Object.fromEntries(new FormData(form)),inicio=+v.inicio
  try{
   const {lista,primeiro,dia,fim,descanso}=calcular(v.mes,inicio,+v.semana,v.entrada,+v.pausa)
   const folgas=lista.filter(x=>x.folga).length
   const revisar=lista.filter(x=>x.tipo==='Conferir').length
   const trabalho=lista.length-folgas
   const resumo=[v.mes+' · '+v.entrada+' às '+hora(fim)+' · pausa de '+v.pausa+' min',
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
