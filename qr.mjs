import QR from 'qrcode'

export function setupQR(form,reset){
 form.innerHTML=`
 <div class="qrModes" role="group" aria-label="Conteúdo do QR Code">
 <label><input type="radio" name="mode" value="text" checked>Link ou texto</label>
 <label><input type="radio" name="mode" value="wifi">Wi-Fi</label>
 </div>
 <label id="textBox">Link ou texto<input id="contentQR" required placeholder="https://exemplo.com"></label>
 <div id="network">
 <label>Nome da rede (SSID)<input id="ssid" required autocomplete="off"></label>
 <label>Segurança<select id="security"><option value="WPA">WPA / WPA2</option><option>WEP</option><option value="nopass">Sem senha</option></select></label>
 <label id="passBox">Senha da rede<input id="secret" type="password" autocomplete="new-password" required></label>
 <label class="qrCheck"><input type="checkbox" id="hiddenNet">Rede oculta</label>
 <p>Quem tiver o QR Code poderá ler os dados da rede, inclusive a senha. Compartilhe apenas com pessoas de confiança.</p>
 </div>
 <label>Logo da marca (opcional) · PNG, JPG ou WebP<input id="mark" type="file" accept="image/png,image/jpeg,image/webp"></label>
 <div id="brandFields">
 <label>Nome da marca ou do cliente (opcional)<input id="brand" maxlength="36" placeholder="Ex. Café da Praça"></label>
 <label>Frase abaixo do código (opcional)<input id="caption" maxlength="48" placeholder="Ex. Acesse nosso cardápio"></label>
 </div>
 <label class="qrCheck" id="removeBox"><input type="checkbox" id="removeMark">Remover logo</label>
 <button class="action">Gerar QR Code</button>`
 const $=id=>form.querySelector('#'+id)
 const wifi=()=>form.elements.mode.value==='wifi'
 let revision=0
 function sync(){
  revision++
  reset()
  const protectedNet=wifi() && $('security').value!=='nopass'
  $('textBox').hidden=$('contentQR').disabled=wifi()
  $('network').hidden=$('ssid').disabled=$('security').disabled=$('hiddenNet').disabled=!wifi()
  $('passBox').hidden=$('secret').disabled=!protectedNet
  if(!protectedNet) $('secret').value=''
  if($('removeMark').checked){
   $('mark').value=''
   $('removeMark').checked=false
  }
  $('brandFields').hidden=$('removeBox').hidden=!$('mark').files.length
 }
 $('mark').onchange=()=>{ $('brand').value=''; $('caption').value='' }
 form.oninput=sync
 form.onchange=sync
 if(new URLSearchParams(location.search).get('utm_content')==='wifi')form.elements.mode.value='wifi'
 sync()
 return async ()=>{
  const current=revision
  const escape=value=>value.replace(/[\\;,":]/g,'\\$&')
  let text=$('contentQR').value
  if(wifi()){
   const type=$('security').value
   const pass=type==='nopass'?'':'P:'+escape($('secret').value)+';'
   text='WIFI:T:'+type+';S:'+escape($('ssid').value)+';'+pass+($('hiddenNet').checked?'H:true;':'')+';'
  }
  const file=$('mark').files[0]
  let canvas=document.createElement('canvas')
  try{
   await QR.toCanvas(canvas,text,{width:1024,margin:4,errorCorrectionLevel:file?'H':'M'})
  }catch{throw 'O conteúdo é longo demais. Reduza o texto e tente novamente.'}
  if(file){
   if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5242880)
    throw 'Selecione um logo PNG, JPG ou WebP de até 5 MB.'
   let image
   try{image=await createImageBitmap(file)}catch{throw 'Não foi possível abrir o logo. Escolha outra imagem.'}
   try{
    canvas=brandCard(canvas,image,$('brand').value.trim(),$('caption').value.trim()||
      (wifi()?'Escaneie para conectar ao Wi-Fi':'Escaneie com a câmera do celular'))
   }finally{image.close()}
  }
  const blob=await new Promise(resolve=>canvas.toBlob(resolve))
  if(current!==revision)throw 'Os dados mudaram. Gere o QR Code novamente.'
  if(!blob)throw 'Não foi possível criar o PNG.'
  return blob
 }
}

// Prioritize frequent saturated colors over white backgrounds and antialiasing.
function palette(image){
 const sample=document.createElement('canvas')
 sample.width=sample.height=64
 const ctx=sample.getContext('2d')
 ctx.drawImage(image,0,0,64,64)
 const pixels=ctx.getImageData(0,0,64,64).data
 const colors=new Map()
 let best=0,rgb=[35,42,58],weight=0,brightness=0
 for(let i=0;i<pixels.length;i+=4){
  const [r,g,b,a]=pixels.subarray(i,i+4)
  if(a<100)continue
  weight++
  brightness+=(r+g+b)/3
  const saturation=Math.max(r,g,b)-Math.min(r,g,b)
  if(saturation<25)continue
  const key=(r>>5)*64+(g>>5)*8+(b>>5)
  const score=(colors.get(key)||0)+saturation
  colors.set(key,score)
  if(score>best){best=score;rgb=[r,g,b]}
 }
 if(!weight)throw 'O logo está transparente. Escolha outra imagem.'
 const shade=max=>'rgb('+rgb.map(v=>Math.round(v*Math.min(1,max/Math.max(...rgb)))).join(',')+')'
 return {ink:shade(102),accent:shade(208),light:brightness/weight>213&&weight<4050}
}

function brandCard(qr,image,name,caption){
 const {ink,accent,light}=palette(image)
 const card=document.createElement('canvas')
 card.width=1152
 card.height=1472
 const ctx=card.getContext('2d')
 const gradient=ctx.createLinearGradient(0,0,1152,1472)
 gradient.addColorStop(0,accent)
 gradient.addColorStop(1,ink)
 ctx.fillStyle=gradient
 ctx.fillRect(0,0,1152,1472)
 ctx.fillStyle='white'
 ctx.beginPath()
 ctx.roundRect(36,36,1080,1296,48)
 ctx.fill()
 const scale=Math.min(856/image.width,(name?152:216)/image.height)
 const w=image.width*scale,h=image.height*scale,y=name?143:174
 if(light){
  ctx.fillStyle=ink
  ctx.beginPath()
  ctx.roundRect(552-w/2,y-h/2-10,w+48,h+20,22)
  ctx.fill()
 }
 ctx.drawImage(image,576-w/2,y-h/2,w,h)
 function line(text,y,size,color){
  ctx.textAlign='center'
  ctx.fillStyle=color
  do{ctx.font='bold '+size--+'px Outfit, sans-serif'}while(ctx.measureText(text).width>970&&size>16)
  ctx.fillText(text,576,y,970)
 }
 if(name)line(name,288,54,ink)
 // Tint only the dark modules. Keep the original four-module white margin.
 const code=qr.getContext('2d')
 code.globalCompositeOperation='screen'
 code.fillStyle=ink
 code.fillRect(0,0,1024,1024)
 ctx.drawImage(qr,64,308)
 line(caption,1416,44,'white')
 return card
}
