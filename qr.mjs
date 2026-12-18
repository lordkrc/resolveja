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
 <label>Logo de fundo (opcional) · PNG, JPG ou WebP<input id="mark" type="file" accept="image/png,image/jpeg,image/webp"></label>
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
  $('removeBox').hidden=!$('mark').files.length
 }
 form.oninput=sync
 form.onchange=sync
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
  const canvas=document.createElement('canvas')
  try{
   await QR.toCanvas(canvas,text,{width:1024,margin:4,errorCorrectionLevel:file?'H':'M'})
  }catch{throw 'O conteúdo é longo demais. Reduza o texto e tente novamente.'}
  if(file){
   if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5242880)
    throw 'Selecione um logo PNG, JPG ou WebP de até 5 MB.'
   let image
   try{image=await createImageBitmap(file)}catch{throw 'Não foi possível abrir o logo. Escolha outra imagem.'}
   const ctx=canvas.getContext('2d')
   const scale=660/Math.max(image.width,image.height)
   const w=image.width*scale,h=image.height*scale
   ctx.translate(512,512)
   ctx.globalCompositeOperation="multiply"
   ctx.globalAlpha=0.34
   ctx.drawImage(image,-w/2,-h/2,w,h)
   image.close()
  }
  const blob=await new Promise(resolve=>canvas.toBlob(resolve))
  if(current!==revision)throw 'Os dados mudaram. Gere o QR Code novamente.'
  if(!blob)throw 'Não foi possível criar o PNG.'
  return blob
 }
}
