export function tutorial(){
 const start=document.querySelector('#tourStart')
 if(!start||!window.HTMLDialogElement)return
 const key='resolveja.tutorial.v1'
 const steps=[
  ['#inicio label','Encontre uma ferramenta','Digite o que quer fazer, como “juntar PDF”. Escolha uma sugestão ou pressione Enter para abrir a primeira.'],
  ['#filters','Explore por categoria','Toque em Imagens para ver as ferramentas de foto. Toque de novo na mesma categoria para voltar aos destaques.'],
  ['#grid article button','Guarde seus favoritos','Toque no coração de um cartão para salvar a ferramenta. Abra Favoritos no topo da página para encontrá-la neste navegador.'],
  ['nav summary','Veja todas as ferramentas','Abra este menu para acessar a lista completa e os tutoriais. Para rever este passo a passo, use o botão de interrogação ao lado.']
 ]
 const dialog=document.createElement('dialog')
 dialog.id='tour'
 dialog.setAttribute('aria-labelledby','tourTitle')
 dialog.setAttribute('aria-describedby','tourText')
 dialog.innerHTML=`<div class="spot" aria-hidden="true"></div>
 <div class="tourCard">
 <div class="tourTop"><strong id="tourCount"></strong><button id="tourExit" aria-label="Fechar tutorial">×</button></div>
 <div class="tourProgress" aria-hidden="true">${'<i></i>'.repeat(steps.length)}</div>
 <div aria-live="polite" aria-atomic="true"><h2 id="tourTitle"></h2><p id="tourText"></p></div>
 <div class="tourActions"><button id="tourSkip">Pular</button><button id="tourPrev">Voltar</button><button id="tourNext" autofocus></button></div>
 </div>`
 document.body.append(dialog)
 const get=s=>dialog.querySelector(s)
 const card=get('.tourCard'),spot=get('.spot'),next=get('#tourNext')
 let index=0,origin
 function position(){
  if(!dialog.open)return
  const target=document.querySelector(steps[index][0])||document.querySelector('#fav')
  const w=dialog.clientWidth,h=dialog.clientHeight
  const pad=14
  card.style.maxHeight=(h-2*pad)+'px'
  const height=card.offsetHeight
  const rect=target.getBoundingClientRect()
  const below=rect.bottom+height+34<=h
  const above=rect.top-height-34>=0
  if((!below&&!above)||rect.top<6||rect.bottom>h-6){
   window.scrollBy({top:rect.top-12,behavior:'instant'})
  }
  const r=target.getBoundingClientRect()
  const left=Math.max(6,r.left-5),right=Math.min(w-6,r.right+5)
  Object.assign(spot.style,{top:r.top-5+'px',left:left+'px',width:right-left+'px',height:r.height+10+'px'})
  const up=h-r.bottom<height+34&&r.top>h-r.bottom
  const room=up?r.top:h-r.bottom
  card.style.maxHeight=Math.max(100,room-34)+'px'
  const x=Math.max(pad,Math.min(w-card.offsetWidth-pad,(left+right-card.offsetWidth)/2))
  card.style.left=x+'px'
  card.style.top=(up?r.top-card.offsetHeight-20:r.bottom+20)+'px'
 }
 function show(i){
  if(i===steps.length)return dialog.close()
  index=i
  get('#tourCount').textContent='PASSO '+(i+1)+' DE '+steps.length
  get('#tourTitle').textContent=steps[i][1]
  get('#tourText').textContent=steps[i][2]
  get('#tourPrev').hidden=i===0
  get('#tourSkip').hidden=i===steps.length-1
  next.textContent=i===steps.length-1?'Começar':'Próximo →'
  dialog.querySelectorAll('.tourProgress i').forEach((el,n)=>el.classList.toggle('done',n<=i))
  position()
  next.focus({preventScroll:true})
  card.scrollTop=0
 }
 function open(){
  origin=scrollY
  document.querySelector('nav details').open=false
  dialog.showModal()
  show(0)
 }
 next.onclick=()=>show(index+1)
 get('#tourPrev').onclick=()=>show(index-1)
 get('#tourSkip').onclick=get('#tourExit').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 dialog.onkeydown=e=>{
  if(e.key==='ArrowRight')show(index+1)
  if(e.key==='ArrowLeft'&&index)show(index-1)
 }
 dialog.onclose=()=>{
  try{localStorage.setItem(key,'1')}catch{}
  window.scrollTo({top:origin,behavior:'instant'})
  start.focus({preventScroll:true})
 }
 start.onclick=open
 window.addEventListener('resize',position)
 document.fonts.ready.then(position)
 try{if(!localStorage.getItem(key)&&!location.hash)open()}catch{}
}
