const pad=n=>String(n).padStart(2,'0')
export const nacionais={
 '01-01':'Confraternização Universal','04-21':'Tiradentes','05-01':'Dia do Trabalho',
 '09-07':'Independência do Brasil','10-12':'Nossa Senhora Aparecida',
 '11-02':'Finados','11-15':'Proclamação da República','11-20':'Consciência Negra','12-25':'Natal'
}
export function moveis(y){
 // Páscoa gregoriana, algoritmo de Meeus
 const a=y%19,b=Math.floor(y/100),c=y%100
 const h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30
 const l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7
 const n=h+l-7*Math.floor((a+11*h+22*l)/451)+114
 const pascoa=Date.UTC(y,Math.floor(n/31)-1,n%31+1)
 return Object.fromEntries([[-48,'Carnaval · seg'],[-47,'Carnaval · ter'],[-2,'Sexta-feira Santa'],[0,'Páscoa'],[60,'Corpus Christi']].map(([delta,nome])=>[new Date(pascoa+delta*86400000).toISOString().slice(5,10),nome]))
}
export function calendarioLocal(form,ajustar){
 const f=form.elements,root=form.querySelector('#fer46')
 const locais=new Set()
 const add=(parent,tag,text)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
 for(let y=2024;y<=2100;y++)f.anoEscala.add(new Option(y,y))
 for(let i=0;i<12;i++)f.mesEscala.add(new Option(new Date(2024,i,1).toLocaleString('pt-BR',{month:'long'}),pad(i+1)))
 function atualizar(){
  const [ano,mes]=f.mes.value.split('-')
  f.anoEscala.value=ano
  f.mesEscala.value=mes
  const mov=moveis(+ano),prefix=mes+'-',chave=d=>ano+'-'+d
  const diaMes=d=>d.slice(3)+'/'+d.slice(0,2)
  const selecionados=()=>[...locais].filter(s=>s.startsWith(f.mes.value+'-')).sort().map(s=>s.slice(-5))
  root.replaceChildren()
  add(root,'b','Feriados de '+f.mesEscala.selectedOptions[0].text)
  const resumo=add(root,'p','')
  resumo.setAttribute('aria-live','polite')
  const anual=add(root,'details','')
  add(anual,'summary','Nacionais de '+ano+' · 9 datas')
  const ul=add(anual,'ul','')
  for(const [key,nome] of Object.entries(nacionais))add(ul,'li',diaMes(key)+' · '+nome)
  const box=add(root,'details','')
  box.open=root.dataset.aberto==='sim'
  add(box,'summary','Marcar feriados locais e móveis')
  box.ontoggle=()=>{if(box.isConnected)root.dataset.aberto=box.open?'sim':'nao'}
  const controles=[]
  function marcar(d){
   const key=chave(d)
   if(locais.has(key))locais.delete(key);else locais.add(key)
   pintar()
   f.locais.dispatchEvent(new Event('input',{bubbles:true}))
  }
  function botao(parent,d,label){
   const btn=add(parent,'button',label)
   btn.type='button'
   btn.disabled=!!nacionais[d]
   btn.setAttribute('aria-label',diaMes(d)+' '+(nacionais[d]||mov[d]||'feriado local'))
   btn.onclick=()=>marcar(d)
   controles.push([btn,d])
  }
  const sugestoes=Object.entries(mov).filter(([d])=>d.startsWith(prefix)&&!nacionais[d])
  if(sugestoes.length){
   add(box,'p','Confirme as datas móveis que se aplicam à sua cidade.')
   for(const [d,nome] of sugestoes)botao(box,d,diaMes(d)+' · '+nome)
  }
  const grade=add(box,'div','')
  grade.className='mini46'
  for(const d of ['S','T','Q','Q','S','S','D'])add(grade,'b',d)
  const offset=(new Date(Date.UTC(+ano,+mes-1,1)).getUTCDay()+6)%7
  for(let i=1;i<=new Date(Date.UTC(+ano,+mes,0)).getUTCDate();i++){
   botao(grade,prefix+pad(i),i)
   if(i===1)grade.lastChild.style.gridColumn=offset+1
  }
  add(box,'p','Nacionais fixos estão bloqueados. Toque em outro dia para marcar ou desmarcar. As escolhas ficam nesta aba até recarregar.')
  function pintar(){
   const locaisMes=selecionados()
   f.locais.value=locaisMes.map(d=>d.slice(3)).join(',')
   const datas=Object.keys(nacionais).filter(d=>d.startsWith(prefix)).concat(locaisMes).sort()
   resumo.textContent=datas.map(d=>diaMes(d)+' · '+(nacionais[d]||mov[d]||'Local')).join('  /  ')||'Nenhum feriado marcado neste mês.'
   for(const [btn,d] of controles)btn.setAttribute('aria-pressed',!!nacionais[d]||locais.has(chave(d)))
  }
  pintar()
 }
 f.anoEscala.onchange=f.mesEscala.onchange=()=>{
  const horas=f.semana.value===f.semana.max?null:f.semana.value
  f.mes.value=f.anoEscala.value+'-'+f.mesEscala.value
  ajustar()
  if(horas&&+horas<=+f.semana.max)f.semana.value=horas
  atualizar()
 }
 atualizar()
 return atualizar
}
