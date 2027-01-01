const biblioteca='/xlsx.mjs'
export function importarEquipe(form){
 const campo=form.querySelector('#excel49'),msg=form.querySelector('#msg49'),f=form.elements
 campo.oninput=e=>e.stopPropagation()
 campo.onchange=async()=>{
  const arquivo=campo.files[0]
  if(!arquivo)return
  campo.disabled=true
  msg.textContent='Lendo planilha…'
  try{
   if(!/\.xlsx?$/i.test(arquivo.name)||arquivo.size>5*1024*1024)throw Error()
   const X=await import(biblioteca)
   const wb=X.read(await arquivo.arrayBuffer(),{sheets:0,sheetRows:102})
   const ws=wb.Sheets[wb.SheetNames[0]]
   const linhas=X.utils.sheet_to_json(ws,{header:1,range:'A1:A102',blankrows:false,raw:false})
   const nomes=linhas.map(r=>String(r[0]??'').trim()).filter(Boolean)
   if(/^(nome( completo)?|colaborador(es)?|funcionários?)$/i.test(nomes[0]))nomes.shift()
   if(!nomes.length||nomes.length>100||nomes.some(n=>n.length>48||/[|\r\n]/.test(n))||
    X.utils.decode_range(ws['!fullref']||ws['!ref']).e.r>100){
    msg.textContent='Revise a primeira coluna. Use até 100 nomes com até 48 caracteres, um por linha.'
    return
   }
   const atuais=f.nomes.value.split(/\r?\n/).map(n=>n.split('|')[0].trim()).filter(Boolean)
   const novos=[...new Set(nomes)].filter(n=>!atuais.includes(n))
   if(atuais.length+novos.length>100){msg.textContent='A equipe ultrapassaria 100 pessoas.';return}
   if(novos.length){
    f.nomes.value=[f.nomes.value.trim(),...novos].filter(Boolean).join('\n')
    f.nomes.dispatchEvent(new Event('input',{bubbles:true}))
   }
   msg.textContent='Nomes adicionados · '+novos.length+' de '+nomes.length+'. Repetidos foram ignorados.'
  }catch{msg.textContent='Não foi possível ler. Escolha um arquivo .xls ou .xlsx de até 5 MB.'}
  finally{campo.disabled=false;campo.value=''}
 }
}
export function relatorio(el,m,tipos,total){
 const painel=document.createElement('details')
 painel.id='res49'
 painel.innerHTML='<summary>Resumo por colaborador</summary><p>Domingos e feriados contam apenas dias trabalhados. Folgas excluem férias, afastamentos e indisponibilidades.</p><table></table>'
 el.append(painel)
 const cab=['Colaborador','Horas','Folgas','Domingos','Feriados','Pendências']
 const linhas=()=>m.pessoas.map(p=>{
  const contar=fn=>p.dias.filter((t,i)=>fn(t,m.lista[i])).length
  return [p.nome,p.dias.includes(4)?'Pendente':total(p.dias,m.dia),contar(t=>t===2),
   contar((t,d)=>t<2&&d.ds===0),contar((t,d)=>t<2&&d.feriado),contar(t=>t===4)]
 })
 function atualizar(){
  const tabela=painel.querySelector('table')
  tabela.replaceChildren()
  for(const [i,linha] of [cab,...linhas()].entries()){
   const tr=tabela.insertRow()
   for(const valor of linha){
    const td=document.createElement(i?'td':'th')
    td.textContent=valor
    tr.append(td)
   }
  }
 }
 painel.ontoggle=()=>{if(painel.open)atualizar()}
 const botao=document.createElement('button')
 botao.textContent='Baixar Excel'
 botao.id='baixar49'
 botao.onclick=async()=>{
  try{
   const X=await import(biblioteca),wb=X.utils.book_new()
   function aba(nome,dados){
    const ws=X.utils.aoa_to_sheet(dados)
    ws['!cols']=dados[0].map((_,i)=>({wch:i===0?30:18}))
    X.utils.book_append_sheet(wb,ws,nome)
   }
   aba('Escala',[['Colaborador',...m.lista.map((d,i)=>String(i+1).padStart(2,'0')+'/'+m.arquivo.split('-').reverse().join('/')+(d.feriado?' *':''))],
    ...m.pessoas.map(p=>[p.nome,...p.dias.map(t=>tipos[t])])])
   if(m.funcoes?.length)aba('Funções',[['Colaborador',...m.lista.map((d,i)=>'Dia '+(i+1))],...m.pessoas.map(p=>[p.nome,...p.dias.map((t,i)=>p.funcoes?.[i]||tipos[t])])])
   aba('Resumo',[cab,...linhas()])
   aba('Turnos',[[m.setor,m.mes],...m.turnos.map(t=>[t.label]),['* Feriado'],...m.lista.flatMap((d,i)=>d.feriado?[[i+1,d.evento]]:[])])
   wb.Sheets.Turnos['!cols']=[{wch:90},{wch:35}]
   X.writeFile(wb,'escala-5x2-'+m.arquivo+'.xlsx')
  }catch{botao.textContent='Falha no Excel · tentar novamente'}
 }
 return {botao,atualizar:()=>{if(painel.open)atualizar()}}
}
