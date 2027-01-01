// A alocação é independente da geração dos turnos e nunca altera p.dias.
export function lerFuncoes(texto=''){
 if(typeof texto!=='string'||texto.length>300)throw Error('Confira a lista de funções.')
 const lista=texto.split(/[,;\n]/).map(x=>x.trim().replace(/\s+/g,' ')).filter(Boolean)
 if(!lista.length)return lista
 if(lista.length<2||lista.length>6||new Set(lista.map(x=>x.toLowerCase())).size!==lista.length)
  throw Error('Informe de 2 a 6 funções diferentes ou deixe o campo vazio.')
 if(lista.some(x=>!/^[A-Za-zÀ-ÖØ-öø-ÿ0-9][A-Za-zÀ-ÖØ-öø-ÿ0-9 ./&()+-]{0,19}$/.test(x)))
  throw Error('Use até 20 caracteres por função, começando por uma letra ou número.')
 return lista
}
export function configurar(m,texto,anterior,fora=[]){
 m.funcoes=lerFuncoes(texto)
 if(!m.funcoes.length)return
 const [ano,mes]=m.arquivo.split('-').map(Number)
 const segue=anterior?.arquivo===new Date(Date.UTC(ano,mes-2,1)).toISOString().slice(0,7)
  &&anterior.setor===m.setor&&JSON.stringify(anterior.funcoes)===JSON.stringify(m.funcoes)
 for(const p of m.pessoas){
  p.participa=!fora.includes(p.nome)
  if(segue&&p.participa)p.inicioFuncao=anterior.pessoas.find(x=>x.nome===p.nome)?.saldoFuncao
 }
 distribuir(m)
}
// Cada rodada de até seis pessoas ocupa postos diferentes. Entre as
// combinações, priorizar a troca de função e equilibrar os totais individuais.
function atribuir(grupo,n){
 const memo=new Map()
 function escolher(i,usados){
  if(i===grupo.length)return {custo:0,ids:[]}
  if(memo.has(usados))return memo.get(usados)
  const {ultimo,vezes,seguidas}=grupo[i]
  let best
  for(let j=0;j<n;j++){
   const bit=1<<j
   if(usados&bit)continue
   const resto=escolher(i+1,usados|bit)
   const custo=resto.custo+(j===ultimo?100000*seguidas:0)+vezes[j]*50+(j-ultimo-1+n)%n
   if(!best||best.custo>custo)best={custo,ids:[j,...resto.ids]}
  }
  memo.set(usados,best)
  return best
 }
 return escolher(0,0).ids
}
export function distribuir(m){
 const n=m.funcoes?.length
 if(!n)return
 const participantes=m.pessoas.filter(p=>p.participa).map(p=>{
  p.funcoes=m.lista.map(()=>null)
  p.saldoFuncao=structuredClone(p.inicioFuncao||{ultimo:-1,seguidas:0,vezes:Array(n).fill(0)})
  return p
 })
 m.semFuncao=[]
 m.lista.forEach((dia,k)=>{
  const ativos=participantes.filter(p=>p.dias[k]===0||p.dias[k]===1)
  const cobertas=new Set()
  for(let i=0;i<ativos.length;i+=n){
   const grupo=ativos.slice(i,i+n)
   const indices=atribuir(grupo.map(p=>p.saldoFuncao),n)
   grupo.forEach((p,j)=>{
    const idx=indices[j],estado=p.saldoFuncao
    estado.seguidas=estado.ultimo===idx?estado.seguidas+1:1
    estado.ultimo=idx
    estado.vezes[idx]++
    p.funcoes[k]=m.funcoes[idx]
    cobertas.add(p.funcoes[k])
   })
  }
  if(dia.aberto&&cobertas.size<n)m.semFuncao.push({dia:k+1,faltam:m.funcoes.filter(f=>!cobertas.has(f))})
 })
}
