const round=n=>Math.round((n+1e-9)*100)/100
const reais=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
function inteiro(n,max){
 if(!Number.isInteger(n)||n>max)throw 'Informe um número inteiro entre 0 e '+max+'.'
}
export function trabalho(i,s,a,b,c,d){
 if(!(s>0)||[s,a,b,c,d].some(x=>x!==undefined&&(!Number.isFinite(x)||x<0||x>1e9)))throw 'Informe salário positivo e valores sem sinal negativo (até 1 bilhão).'
 if(i===34){
  const {inss,ir,base,legal}=folha(s,a)
  if(b>s-inss-ir)throw 'Outros descontos superam o líquido disponível.'
  return ['Líquido estimado em 2026 · '+reais(s-inss-ir-b),'Total de descontos · '+reais(inss+ir+b),'Percentual descontado · '+((inss+ir+b)*100/s).toFixed(2).replace('.',',')+'%','INSS · '+reais(inss),'Base do IRRF · '+reais(base)+(legal>607.2?' (deduções legais)':' (simplificado)'),'IRRF · '+reais(ir),'Outros descontos · '+reais(b)].join('\n')
 }
 if(i===35){
  inteiro(a,30)
  if(!a)throw 'Informe de 1 a 30 dias de férias.'
  const ferias=round(s*a/30),extra=round(ferias/3)
  return ['Férias brutas · '+reais(ferias+extra),'Remuneração dos dias · '+reais(ferias),'Terço constitucional · '+reais(extra),'Antes de INSS e IRRF.'].join('\n')
 }
 if(i===36){
  inteiro(a,30);inteiro(b,12);inteiro(c,12);inteiro(d,90)
  const saldo=round(s*a/30),decimo=round(s*b/12),ferias=round(s*c/12),extra=round(ferias/3),aviso=round(s*d/30)
  return ['Subtotal bruto estimado · '+reais(saldo+decimo+ferias+extra+aviso),'Saldo salarial · '+reais(saldo),'13º proporcional · '+reais(decimo),'Férias proporcionais · '+reais(ferias),'Terço constitucional · '+reais(extra),'Aviso indenizado · '+reais(aviso),'Sem FGTS, multa, férias vencidas, adiantamentos ou descontos.'].join('\n')
 }
 inteiro(a,12)
 const total=round(s*a/12)
 if(b>total)throw 'O adiantamento supera o 13º bruto proporcional.'
 const {inss,ir}=folha(total,c??0)
 const saldo=round(total-inss-ir-b)
 return [(saldo<0?'Valor a compensar':'Saldo líquido estimado')+' · '+reais(Math.abs(saldo)),'13º bruto proporcional · '+reais(total),'INSS · '+reais(inss),'IRRF · '+reais(ir),'13º líquido · '+reais(total-inss-ir),'Adiantamento · '+reais(b)].join('\n')
}
function folha(s,a){
  inteiro(a,99)
  let inss=0,from=0
  for(const [to,rate] of [[1621,.075],[2902.84,.09],[4354.27,.12],[8475.55,.14]]){
   inss+=Math.max(0,Math.min(s,to)-from)*rate
   from=to
  }
  inss=round(inss)
  const legal=inss+189.59*a,base=Math.max(0,round(s-Math.max(607.20,legal)))
  const [,rate,ded]=[[2428.80,0,0],[2826.65,.075,182.16],[3751.05,.15,394.16],[4664.68,.225,675.49],[Infinity,.275,908.73]].find(([limit])=>base<=limit)
  const tax=round(base*rate-ded)
  const ir=s<=5000?0:Math.max(0,round(tax-(s<=7350?round(978.62-.133145*s):0)))
  return {inss,ir,base,legal}
}
