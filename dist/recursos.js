;(()=>{
 const measurementId='G-LSV29TWNX3'
 const url=document.querySelector('link[rel=canonical]').href
 const path=new URL(url).pathname
 const main=document.querySelector('main')
 const nav=document.querySelector('body>header nav')
 if(nav&&path!=='/'){
  const logo=nav.querySelector('.logo')
  for(const [href,text] of [['/tutoriais','Tutoriais'],['/','Ferramentas']]){
   if(!logo||[...nav.querySelectorAll('a')].some(a=>a.textContent===text))continue
   const link=document.createElement('a')
   link.className='atalho50'
   link.href=href
   link.textContent=text
   if(path===href)link.setAttribute('aria-current','page')
   logo.after(link)
  }
 }
 const button=(text,action)=>{
  const el=document.createElement('button')
  el.type='button';el.textContent=text;el.onclick=action
  return el
 }
 const bar=document.createElement('div')
 bar.className='quick'
 bar.append(button('Compartilhar página',async e=>{
  const b=e.currentTarget
  if(navigator.share){
   try{await navigator.share({url,title:document.title});return}
   catch(err){if(err.name==='AbortError')return}
  }
  try{await navigator.clipboard.writeText(url);b.textContent='Link copiado'}
  catch{prompt('Copie o link da página',url)}
 }))
 main.append(bar)
 const recent=document.querySelector('#recent')
 function get(){
  try{return JSON.parse(localStorage.recentes).filter(x=>/^\/[a-z0-9-]+$/.test(x.path)&&typeof x.title==='string').slice(0,5)}
  catch{return []}
 }
 function render(){
  if(!recent)return
  recent.replaceChildren()
  const list=get()
  if(!list.length)return
  const label=document.createElement('strong')
  label.textContent='Usadas recentemente'
  recent.append(label)
  for(const item of list){
   const a=document.createElement('a')
   a.href=item.path;a.textContent=item.title;recent.append(a)
  }
  recent.append(button('Limpar histórico',()=>{localStorage.removeItem('recentes');localStorage.removeItem('frequencia');render();window.dispatchEvent(new Event('resolveja:limpar'))}))
 }
 render()
 window.addEventListener('pageshow',render)
 window.addEventListener('storage',render)
 let track=()=>{}
 window.addEventListener('resolveja:uso',()=>{
  const title=(document.querySelector('h1#name')||document.querySelector('h1'))?.textContent.trim()||document.title
  try{
   const counts=JSON.parse(localStorage.frequencia||'{}')||{}
   counts[path]=(Number(counts[path])||0)+1
   localStorage.frequencia=JSON.stringify(counts)
  }catch{}
  try{localStorage.recentes=JSON.stringify([{title,path},...get().filter(x=>x.path!==path)].slice(0,5))}catch{}
  track('event','uso_ferramenta',{ferramenta:path})
 })
 if(!/^G-[A-Z0-9]+$/.test(measurementId))return
 const panel=document.createElement('div')
 panel.id='metrics';panel.className='quick'
 const choice=localStorage.metricas
 panel.append((choice==='sim'?'Métricas permitidas. ':choice==='nao'?'Métricas recusadas. ':'')+'Permitir que o Google Analytics use cookies para medir visitas e uso das ferramentas? Essa escolha vale apenas para as métricas. Alterar a preferência recarrega a página.')
 const choose=value=>{if(value===choice){panel.remove();return}localStorage.metricas=value;location.reload()}
 panel.append(button('Permitir',()=>choose('sim')),button('Recusar',()=>choose('nao')))
 const policy=document.createElement('a')
 policy.href='/privacidade';policy.textContent='Privacidade';panel.append(policy)
 const show=()=>{main.append(panel);panel.scrollIntoView({block:'nearest'})}
 bar.append(button('Métricas',show))
 if(!localStorage.metricas)main.append(panel)
 if(localStorage.metricas!=='sim')return
 window.dataLayer=window.dataLayer||[]
 track=function(){window.dataLayer.push(arguments)}
 track('js',new Date())
 track('config',measurementId,{page_location:url,allow_google_signals:false,allow_ad_personalization_signals:false})
 const script=document.createElement('script')
 script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+measurementId
 document.head.append(script)
})()
;(()=>{
 if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})
 const row=document.querySelector('#inicio > .quick')
 if(!row||navigator.standalone||matchMedia('(display-mode: standalone)').matches)return
 let request
 const install=document.createElement('button'),help=document.createElement('p')
 install.textContent='Instalar ResolveJá'
 help.hidden=true
 help.textContent='No iPhone ou iPad, use Compartilhar no Safari e escolha Adicionar à Tela de Início. No Chrome ou Edge, procure Instalar aplicativo ou Adicionar à tela inicial no menu. Se a opção não aparecer, verifique se o navegador oferece instalação.'
 row.append(install,help)
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();request=e})
 install.onclick=async()=>{
  if(!request){help.hidden=!help.hidden;return}
  await request.prompt();request=null
 }
 addEventListener('appinstalled',()=>{install.remove();help.remove()})
})()
;(()=>{
 const filters=document.querySelector('#guideSearch')
 if(!filters)return
 const search=filters.querySelector('input'),select=filters.querySelector('select')
 const count=document.querySelector('#guideCount')
 const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/×/g,'x').replace(/[^a-z0-9]/g,'')
 const cards=Array.from(document.querySelectorAll('.postList [data-topic]'),el=>({el,text:normalize(el.textContent)}))
 function update(){
  const terms=search.value.split(/\s+/).map(normalize).filter(w=>w&&!['de','do','da','a','o','para','em','como'].includes(w))
  let total=0
  for(const {el,text} of cards){
   el.hidden=!!(select.value&&select.value!==el.dataset.topic)||!terms.every(term=>text.includes(term))
   if(!el.hidden)total++
  }
  count.textContent=total?total===1?'1 tutorial':total+' tutoriais':'Nenhum tutorial encontrado. Tente outro termo ou limpe os filtros.'
 }
 search.oninput=select.onchange=update
 filters.querySelector('button').onclick=()=>{select.value=search.value='';update();search.focus()}
 filters.hidden=false
 update()
})()

;(()=>{
 const demo=document.querySelector('[data-exemplo]')
 if(demo){
  demo.hidden=false
  demo.onclick=()=>{
   const form=document.querySelector('.panel form')
   const fields=Array.from(form.querySelectorAll('input,textarea'))
   const values=JSON.parse(demo.dataset.exemplo)
   if(!fields.length||fields.length!==values.length)return
   if(fields.some(el=>el.value!==el.defaultValue)&&!confirm('Substituir os dados preenchidos pelos valores do exemplo?'))return
   fields.forEach((el,j)=>el.value=values[j])
   form.requestSubmit()
  }
 }
 const section=document.getElementById('cobertura')
 if(!section)return
 const form=section.querySelector('form'),status=section.querySelector('[role=status]')
 form.onsubmit=e=>e.preventDefault()
 function update(){
  if(!form.checkValidity()){status.textContent='Preencha os quatro campos com números inteiros de 0 a 10.000 e pelo menos uma pessoa.';return}
  const [n,d,s,u]=Array.from(form.elements,el=>el.valueAsNumber)
  const total=d*5+s+u, min=Math.max(d,s,u,Math.ceil(total/5))
  const gap=Math.max(0,total-5*n,5*Math.max(0,d-n)+Math.max(0,s-n)+Math.max(0,u-n))
  status.textContent='Demanda de '+total+' jornadas para uma capacidade de '+5*n+'. Mínimo teórico de pessoas na equipe: '+min+'. '+(gap?'Vagas sem cobertura na semana, no mínimo: '+gap+'.':'A capacidade passa na verificação inicial.')
 }
 form.oninput=update
 update()
})()
