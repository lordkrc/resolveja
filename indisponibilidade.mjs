export function montarIndisponibilidade(form,perfis,alterar){
 const area=form.querySelector('#ind48')
 const pessoa=area.querySelector('select'),grade=area.querySelector('section')
 const resumo=area.querySelector('[role=status]'),limpar=area.querySelector('button')
 const mes=()=>form.elements.mes.value
 const marcados=nome=>[...perfis.get(nome).indisponiveis].filter(d=>d.startsWith(mes()+'-')).sort()
 function atualizar(){
  const nome=pessoa.value
  for(const item of pessoa.options){
   const n=marcados(item.value).length
   item.textContent=item.value+(n?' ('+n+')':'')
  }
  const datas=nome?marcados(nome):[]
  limpar.hidden=!datas.length
  resumo.textContent=!nome?'Informe os nomes acima para escolher um colaborador.':datas.length?
   'Dias indisponíveis neste mês · '+datas.map(d=>d.slice(-2)).join(', '):'Nenhum dia marcado neste mês.'
 }
 function mostrar(){
  const nome=pessoa.value
  pessoa.disabled=!nome
  grade.replaceChildren()
  atualizar()
  if(!nome)return
  const [ano,m]=mes().split('-').map(Number)
  const dias=perfis.get(nome).indisponiveis
  const titulo=document.createElement('strong')
  titulo.textContent=new Date(ano,m-1,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'})
  grade.append(titulo)
  for(const s of ['Seg','Ter','Qua','Qui','Sex','Sáb','Dom']){
   const el=document.createElement('small')
   el.textContent=s
   grade.append(el)
  }
  for(let i=1;i<=new Date(ano,m,0).getDate();i++){
   const data=mes()+'-'+String(i).padStart(2,'0')
   const b=document.createElement('button')
   b.type='button'
   b.textContent=i
   b.dataset.data=data
   if(i===1)b.style.gridColumnStart=(new Date(ano,m-1,1).getDay()+6)%7+1
   b.setAttribute('aria-label','Indisponível em '+data.split('-').reverse().join('/'))
   b.setAttribute('aria-pressed',dias.has(data))
   b.onclick=()=>{
    if(dias.has(data))dias.delete(data)
    else dias.add(data)
    b.setAttribute('aria-pressed',dias.has(data))
    atualizar()
    alterar()
   }
   grade.append(b)
  }
 }
 limpar.onclick=()=>{
  for(const data of marcados(pessoa.value))perfis.get(pessoa.value).indisponiveis.delete(data)
  mostrar()
  alterar()
 }
 pessoa.oninput=e=>e.stopPropagation()
 pessoa.onchange=mostrar
 form.addEventListener('change',e=>{
  if(['anoEscala','mesEscala'].includes(e.target.name))mostrar()
 })
 return nomes=>{
  const atual=pessoa.value
  pessoa.replaceChildren(...[...new Set(nomes)].map(n=>new Option(n,n)))
  if(nomes.includes(atual))pessoa.value=atual
  mostrar()
 }
}
