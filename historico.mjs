const chave='resolveja.escalas.v1'
export function historico(form,restaurar){
 const painel=document.createElement('details')
 painel.id='hist49'
 painel.innerHTML=`<summary>Minhas escalas <span aria-live="polite"></span></summary>
 <label><input type="checkbox" checked> Salvar automaticamente neste navegador</label>
 <p>Nomes, ausências e horários ficam neste dispositivo. Em computador compartilhado, desative o salvamento e apague as cópias locais.</p>
 <p>O último rascunho volta ao abrir a página. Cada mês e setor guarda a última escala calculada com suas edições. Use setores distintos para separar equipes.</p>
 <select aria-label="Escalas salvas"></select>
 <button type="button">Abrir escala</button><button type="button">Apagar tudo</button>`
 form.closest('.columns').before(painel)
 const status=painel.querySelector('span'),ativo=painel.querySelector('input'),lista=painel.querySelector('select')
 const [abrir,apagar]=painel.querySelectorAll('button')
 const ler=()=>JSON.parse(localStorage.getItem(chave)||'{"itens":[]}')
 function atualizar(db){
  lista.replaceChildren(...db.itens.map(({modelo:m},i)=>new Option(m.mes+' · '+m.setor,i)))
  abrir.disabled=lista.disabled=!db.itens.length
  if(!db.itens.length)lista.add(new Option('Nenhuma escala calculada'))
  status.textContent=!ativo.checked?'Salvamento desligado':db.ultimo?'Salvo neste navegador':'Salvamento automático'
 }
 function falha(){
  status.textContent='Não foi possível acessar ou salvar os dados locais. Exporte uma cópia.'
 }
 function salvar(dados){
  if(!ativo.checked)return
  try{
   const db=ler(),m=dados.modelo
   if(m){
    db.itens=db.itens.filter(x=>x.modelo.arquivo!==m.arquivo||x.modelo.setor!==m.setor)
    db.itens.unshift(dados)
   }
   db.ultimo=m?'escala':dados
   localStorage.setItem(chave,JSON.stringify(db))
   atualizar(db)
  }catch{falha()}
 }
 ativo.onchange=()=>{
  try{
   localStorage.setItem(chave+'.ativo',String(ativo.checked))
   atualizar(ler())
   if(ativo.checked)form.dispatchEvent(new Event('salvar'))
  }catch{falha()}
 }
 abrir.onclick=()=>{
  try{
   const dados=ler().itens[lista.selectedIndex]
   if(!confirm('Abrir esta escala e substituir o que está na tela?'))return
   restaurar(dados)
   painel.open=false
   salvar(dados)
  }catch{falha()}
 }
 apagar.onclick=()=>{
  if(!confirm('Apagar todas as escalas e o rascunho deste navegador e limpar a tela?'))return
  try{localStorage.removeItem(chave);location.reload()}catch{falha()}
 }
 try{
  ativo.checked=localStorage.getItem(chave+'.ativo')!=='false'
  const db=ler()
  atualizar(db)
  if(ativo.checked&&db.ultimo)restaurar(db.ultimo==='escala'?db.itens[0]:db.ultimo)
 }catch{falha()}
 return salvar
}
