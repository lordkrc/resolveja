const money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const number=(label,value='',min=0,max=1e9,step=.01)=>'<label>'+label+'<input required type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>'
const select=(label,opts)=>'<label>'+label+'<select>'+opts.map(x=>'<option>'+x+'</option>').join('')+'</select></label>'
const currencies=['BRL','USD','EUR','GBP','JPY','CAD','AUD','CHF','CNY','MXN']
const principal=number('Aplicação inicial (R$)','',.01)
const year=new Date().getFullYear()
const salary=number('Remuneração mensal bruta (R$)','',.01)
const forms=[
 salary+select('Contrato',['CLT comum','Aprendiz'])+number('Meses com a mesma base',12,1,600,1)+number('Outras bases de FGTS no período, incluindo 13º (R$)',0),
 [1,2,3].map(n=>number('Salário bruto '+n+' de 3 (R$)','',.01)).join(''),
 select('Regra urbana comum',['Mulher','Homem'])+select('Primeira filiação ao INSS',['Até 13/11/2019','Depois de 13/11/2019'])+number('Idade em anos completos','',0,120,1)+number('Anos completos de contribuição','',0,90,1)+number('Meses adicionais de contribuição',0,0,11,1)+number('Meses válidos de carência','',0,1080,1),
 principal+number('Taxa prefixada anual (%)','',0,100,.0001)+number('Prazo em dias corridos',365,30,7300,1)+number('Dias úteis de rendimento',252,1,7300,1),
 principal+number('Aniversários mensais completos',12,1,600,1)+number('Meta Selic anual simulada (%)','',0,100,.0001)+number('TR mensal simulada (%)',0,0,5,.0001),
 number('Valor',100,.01)+select('De',['USD','BRL',...currencies.slice(2)])+select('Para',currencies)+'<label>Cotação manual por unidade (opcional)<input type="number" min="0.00000001" step="any" max="1000000"></label>',
 number('Ano',Math.min(2099,Math.max(2024,year)),2024,2099,1)
]
const requireValue=(ok,msg)=>{if(!ok)throw msg}
const duration=m=>Math.floor(m/12)+' ano(s) e '+m%12+' mês(es)'
const dateLabel=d=>d.toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'2-digit',timeZone:'UTC'})
function calendar(y){
 // Algoritmo gregoriano de Meeus para o domingo de Páscoa
 const a=y%19,b=Math.floor(y/100),c=y%100,h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30
 const l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7
 const n=h+l-7*Math.floor((a+11*h+22*l)/451)+114
 const easter=Date.UTC(y,Math.floor(n/31)-1,n%31+1)
 const fixed=[[1,1,'Confraternização Universal'],[4,21,'Tiradentes'],[5,1,'Dia do Trabalho'],[9,7,'Independência do Brasil'],[10,12,'Nossa Senhora Aparecida'],[11,2,'Finados'],[11,15,'Proclamação da República'],[11,20,'Consciência Negra'],[12,25,'Natal']]
 const movable=[[-47,'Carnaval (terça)'],[-2,'Paixão de Cristo'],[0,'Páscoa'],[60,'Corpus Christi']]
 return ['Feriados nacionais fixos · '+y,...fixed.map(([m,d,t])=>dateLabel(new Date(Date.UTC(y,m-1,d)))+' · '+t),'','Datas móveis · confira as regras locais',...movable.map(([d,t])=>dateLabel(new Date(easter+d*86400000))+' · '+t)]
}
async function exchange(amount,from,to,manual){
 requireValue(from!==to,'Escolha moedas diferentes.')
 let rate=manual,source='Cotação manual'
 if(!rate){
  try{
   const response=await fetch('https://api.frankfurter.dev/v2/rates?base=EUR&providers=ECB',{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(9000)})
   if(!response.ok)throw Error()
   const rows=await response.json()
   const row=code=>code==='EUR'?{rate:1}:rows.find(x=>x.base==='EUR'&&x.quote===code)
   const x=row(from),y=row(to),date=x.date||y.date
   rate=y.rate/x.rate
   if(!Number.isFinite(rate)||rate<=0||!date||(x.date&&y.date&&x.date!==y.date))throw Error()
   source='BCE via Frankfurter · '+date.split('-').reverse().join('/')
  }catch{throw 'Cotação indisponível. Tente novamente ou informe quantas unidades da moeda de destino equivalem a uma da origem.'}
 }
 return [(amount*rate).toLocaleString('pt-BR',{style:'currency',currency:to,minimumFractionDigits:2,maximumFractionDigits:2}),'1 '+from+' = '+rate.toLocaleString('pt-BR',{maximumFractionDigits:8})+' '+to,source,'Sem tarifas, spread ou IOF.']
}
export async function calculate(i,[a,b,c,d,e,f]){
 if(i===50){
  const rate=b==='Aprendiz' ? .02 : .08
  const deposit=Math.round(a*rate*100)/100
  return ['Depósitos estimados · '+money(deposit*c+d*rate),'Por mês · '+money(deposit),'Alíquota · '+rate*100+'%','Sobre outras bases · '+money(d*rate),'Sem correção, distribuição de resultados, saques ou multa.']
 }
 if(i===51){
  const avg=Math.round((Math.round(a*100)+Math.round(b*100)+Math.round(c*100))/3)/100
  const value=avg<=2222.17?avg*.8:avg<=3703.99?1777.74+(avg-2222.17)*.5:2518.65
  return ['Parcela estimada · '+money(Math.min(2518.65,Math.max(1621,value))),'Média salarial · '+money(avg),'Tabela de 11/01/2026 · trabalhador formal','A concessão e o número de parcelas dependem da análise oficial.']
 }
 if(i===52){
  requireValue(d*12+e<=c*12+11&&f<=c*12+11,'Confira os períodos. Eles ultrapassam a idade informada.')
  const age=a==='Mulher'?62:65,years=a==='Homem'&&b.startsWith('Depois')?20:15
  const left=Math.max(0,years*12-d*12-e),months=Math.max(0,180-f)
  return [c>=age&&!left&&!months?'Mínimos simulados atingidos':'Há requisitos pendentes','Idade mínima · '+age+' anos'+(c>=age?' (atingida)':' (faltam '+(age-c)+' aniversário(s))'),'Contribuição mínima · '+years+' anos','Contribuição restante · '+duration(left),'Carência restante · '+months+' de 180 meses','Os períodos podem coincidir. Confirme no Meu INSS.']
 }
 if(i===53){
  requireValue(d<=c,'Os dias úteis não podem ultrapassar o prazo em dias corridos.')
  const gain=a*Math.expm1(Math.log1p(b/100)*d/252)
  const ir=c<=180?.225:c<=360?.2:c<=720?.175:.15
  return ['Saldo líquido estimado · '+money(a+gain*(1-ir)),'Ganho bruto · '+money(gain),'IR ('+(ir*100).toLocaleString('pt-BR')+'%) · '+money(gain*ir),'Rendimento líquido · '+money(gain*(1-ir)),'Base de 252 dias úteis, sem taxas.']
 }
 if(i===54){
  const interest=c>8.5 ? .005 : Math.expm1(Math.log1p(.7*c/100)/12)
  const rate=(1+interest)*(1+d/100)-1,total=a*(1+rate)**b
  return ['Saldo estimado · '+money(total),'Rendimento · '+money(total-a),'Taxa mensal com TR · '+rate.toLocaleString('pt-BR',{style:'percent',maximumFractionDigits:5}),'Cenário com taxas constantes, sem saques ou aportes.']
 }
 if(i===55)return exchange(a,b,c,d)
 return calendar(a)
}
export function setup(i,form,out){
 form.innerHTML=forms[i-50]+'<button class="action">'+(i===55?'Converter':i===56?'Ver calendário':'Calcular')+'</button>'
 const button=form.querySelector('button')
 let revision=0
 form.oninput=()=>{revision++;out.replaceChildren()}
 form.onsubmit=async event=>{
  event.preventDefault()
  const id=++revision
  const values=Array.from(form.querySelectorAll('input,select'),el=>el.type==='number'?el.valueAsNumber:el.value)
  button.disabled=true;out.textContent='Calculando…'
  try{
   const text=(await calculate(i,values)).join('\n')
   if(id!==revision)return
   out.textContent=text
   const copy=document.createElement('button')
   copy.textContent='Copiar resultado'
   copy.onclick=async()=>{try{await navigator.clipboard.writeText(text);copy.textContent='Copiado!'}catch{copy.textContent='Selecione o resultado para copiar'}}
   out.append(copy)
   window.dispatchEvent(new Event('resolveja:uso'))
  }catch(error){if(id===revision)out.textContent=typeof error==='string'?error:'Confira os valores informados.'}
  finally{button.disabled=false;out.scrollIntoView({block:'nearest'})}
 }
}
