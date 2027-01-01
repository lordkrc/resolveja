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
 let track=()=>{}
 const shared=method=>track('event','share',{method,content_type:'pagina',item_id:path})
 const shareUrl=source=>url+'?utm_source='+source+'&utm_medium=social&utm_campaign=compartilhar'
 const title=document.title.split(' | ')[0]
 const copy=button('Copiar link',async()=>{
  try{
   await navigator.clipboard.writeText(shareUrl('link'))
   shared('copiar')
   copy.textContent='Link copiado'
   setTimeout(()=>copy.textContent='Copiar link',2500)
  }catch{prompt('Copie o endereço desta página',shareUrl('link'))}
 })
 if(navigator.share)bar.append(button('Compartilhar página',async()=>{
  try{await navigator.share({url:shareUrl('compartilhar'),title});shared('nativo')}
  catch(err){if(err.name!=='AbortError')copy.click()}
 }))
 bar.append(copy)
 function whatsapp(){
  const w=document.createElement('a')
  w.textContent='Enviar pelo WhatsApp'
  w.href='https://wa.me/?text='+encodeURIComponent(title+' · ResolveJá\n'+shareUrl('whatsapp'))
  w.target='_blank'
  w.rel='noopener noreferrer'
  w.title='Compartilhar somente o link público desta página'
  w.onclick=()=>track('event','abrir_whatsapp',{pagina:path})
  return w
 }
 const trail=main.querySelector(':scope > .trail')
 if(trail){
  const row=document.createElement('div')
  row.className='share61'
  trail.before(row)
  row.append(trail,whatsapp())
 }else bar.append(whatsapp())
 const grupos=document.getElementById('grupos63')
 if(grupos){
  grupos.hidden=false
  const fichas=main.querySelectorAll('.doc63')
  for(const filtro of grupos.children)filtro.onclick=()=>{
   for(const b of grupos.children)b.setAttribute('aria-pressed',String(b===filtro))
   for(const ficha of fichas)ficha.hidden=filtro.value!=='0'&&ficha.dataset.grupo!==filtro.value
  }
 }
 const copiar=main.querySelector('.exemplo63 button')
 if(copiar){
  copiar.hidden=false
  copiar.onclick=async()=>{
   const alvo=main.querySelector('.exemplo63 p'),status=main.querySelector('.exemplo63 small')
   try{
    await navigator.clipboard.writeText(alvo.textContent)
    status.textContent='Exemplo copiado.'
   }catch{
    const range=document.createRange()
    range.selectNodeContents(alvo)
    const s=window.getSelection();s.removeAllRanges();s.addRange(range)
    status.textContent='Use a opção Copiar do navegador.'
   }
  }
 }
 main.querySelector('.goTool')?.addEventListener('click',e=>track('event','abrir_ferramenta',{guia:path,ferramenta:e.currentTarget.pathname}))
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
  const links=document.createElement('div')
  links.className='recentLinks'
  links.setAttribute('aria-label','Últimas ferramentas usadas')
  links.setAttribute('role','navigation')
  recent.append(label)
  for(const item of list){
   const a=document.createElement('a')
   a.href=item.path;a.textContent=item.title;links.append(a)
  }
  recent.append(button('Limpar histórico',()=>{localStorage.removeItem('recentes');localStorage.removeItem('frequencia');render();document.getElementById('q')?.focus();window.dispatchEvent(new Event('resolveja:limpar'))}))
  recent.append(links)
 }
 render()
 window.addEventListener('pageshow',render)
 window.addEventListener('storage',render)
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
 window.addEventListener('resolveja:documento',e=>{
  if(['inicio','pdf','docx','xlsx','impressao','branco'].includes(e.detail))
   track('event',e.detail==='inicio'?'inicio_documento':'exportar_documento',{ferramenta:path,formato:e.detail})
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
 // Somente códigos de campanha conhecidos. Nunca encaminhar a consulta completa.
 const tags=new URLSearchParams(location.search)
 const landing=new URL(url)
 const permitidos={
  utm_source:['whatsapp','instagram','facebook','linkedin','link','compartilhar'],
  utm_medium:['social'],utm_campaign:['compartilhar','resolveja61','resolveja63'],
  utm_content:['escala','horas','foto','wifi','recibo','curriculo','orcamento','ponto']
 }
 for(const [k,opts] of Object.entries(permitidos)){
  const v=tags.get(k)
  if(opts.includes(v))landing.searchParams.set(k,v)
 }
 track('config',measurementId,{page_location:landing.href,allow_google_signals:false,allow_ad_personalization_signals:false})
 if(path==='/')window.addEventListener('resolveja:atalho',({detail})=>{
  const {origem,ferramenta}=detail
  if(['busca','recentes'].includes(origem)&&/^\/[a-z0-9-]+$/.test(ferramenta))
   track('event','abrir_por_'+origem,{ferramenta})
 })
 if(main.querySelector('.guia63'))track('event','abrir_documento',{ferramenta:path})
 for(const link of main.querySelectorAll('.ler63,.guia63'))link.addEventListener('click',()=>{
  track('event','abrir_guia_documento',{guia:link.pathname,ferramenta:link.closest('.doc63')?.querySelector('a').pathname||path})
 })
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
