;(()=>{
 const measurementId='G-LSV29TWNX3'
 const url=document.querySelector('link[rel=canonical]').href
 const path=new URL(url).pathname
 const main=document.querySelector('main')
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
 function counts(){
  try{return Object.values(JSON.parse(localStorage.frequencia)).filter(x=>/^\/[a-z0-9-]+$/.test(x.path)&&Number.isInteger(x.n)&&typeof x.title==='string')}catch{return []}
 }
 function render(){
  if(!recent)return
  recent.replaceChildren()
  const list=get()
  const top=counts().filter(x=>x.n>1).sort((a,b)=>b.n-a.n).slice(0,3)
  if(top.length){
   const group=document.createElement('div')
   group.className='quick frequent'
   group.textContent='Mais usadas por você'
   for(const item of top){
    const a=document.createElement('a')
    a.href=item.path;a.textContent=item.title+' · '+item.n+'×';group.append(a)
   }
   recent.append(group)
  }
  if(!list.length&&!top.length)return
  const label=document.createElement('strong')
  label.textContent='Usadas recentemente'
  recent.append(label)
  for(const item of list){
   const a=document.createElement('a')
   a.href=item.path;a.textContent=item.title;recent.append(a)
  }
  recent.append(button('Limpar histórico',()=>{localStorage.removeItem('recentes');localStorage.removeItem('frequencia');render()}))
 }
 render()
 window.addEventListener('pageshow',render)
 window.addEventListener('storage',render)
 let track=()=>{}
 window.addEventListener('resolveja:uso',()=>{
  const title=document.querySelector('h1').textContent.trim()
  try{localStorage.recentes=JSON.stringify([{title,path},...get().filter(x=>x.path!==path)].slice(0,5))}catch{}
  try{
   const values=Object.fromEntries(counts().map(x=>[x.path,x]))
   values[path]={path,title,n:(values[path]?.n||0)+1}
   localStorage.frequencia=JSON.stringify(values)
  }catch{}
  track('event','uso_ferramenta',{ferramenta:path})
 })
 if(!/^G-[A-Z0-9]+$/.test(measurementId))return
 const panel=document.createElement('div')
 panel.id='metrics';panel.className='quick'
 panel.append('Permitir ao Google Analytics medir páginas e ferramentas usadas?')
 const choose=choice=>{localStorage.metricas=choice;location.reload()}
 panel.append(button('Permitir',()=>choose('sim')),button('Recusar',()=>choose('nao')))
 const policy=document.createElement('a')
 policy.href='/privacidade';policy.textContent='Privacidade';panel.append(policy)
 const show=()=>{main.append(panel);panel.scrollIntoView({block:'nearest'})}
 bar.append(button('Métricas',show))
 if(!localStorage.metricas)main.prepend(panel)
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
 const row=document.querySelector('#recent')?.previousElementSibling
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
