import {createIcons,icons} from 'lucide'
import QR from 'qrcode'
import {PDFDocument} from 'pdf-lib'
const $=x=>document.querySelector(x), out=$('output'),dlg=$('dialog'),form=$('form'),q=$('#q'),grid=$('#grid'),cats=['Todas','Imagens','PDF','Texto','Utilidades','Calculadoras'],fav=new Set(JSON.parse(localStorage.fav||'[]'))
const data=`4|message-circle-more|Link para WhatsApp|Crie um link direto para conversar.|Telefone com DDD;Mensagem opcional?
4|qr-code|Gerador de QR Code|Transforme um link em QR Code.|Link ou texto
1|image|Comprimir imagem|Reduza o tamanho de uma foto.|@;Limite em KB#100
2|file-image|Imagem para PDF|Junte suas fotos em um PDF.|@+
3|case-sensitive|Contador de caracteres|Conte letras e palavras.|*
4|shield-check|Gerador de senhas|Crie senhas fortes e aleatórias.|Quantidade de caracteres (8 a 128)#16
1|scaling|Redimensionar imagem|Ajuste a largura mantendo a proporção.|@;Largura em pixels#800
1|refresh-cw|Converter imagem|Escolha entre JPG, PNG e WebP.|@;Formato:jpeg,png,webp
1|rotate-cw|Girar imagem|Gire a foto no sentido horário.|@;Graus:90,180,270
1|contrast|Preto e branco|Remova as cores de uma foto.|@
2|files|Juntar PDFs|Combine os arquivos na ordem selecionada.|%+
2|file-minus|Remover páginas|Indique as páginas a excluir do PDF.|%;Páginas separadas por vírgulas
2|file-output|Extrair páginas|Escolha as páginas do novo PDF.|%;Páginas em ordem, separadas por vírgulas
2|rotate-ccw|Girar PDF|Gire todas as páginas em 90°.|%
3|arrow-up|Maiúsculas|Converta o texto para letras maiúsculas.|*
3|arrow-down|Minúsculas|Converta o texto para letras minúsculas.|*
3|eraser|Limpar espaços|Remova espaços extras em cada linha.|*
3|list-filter|Remover duplicatas|Mantenha uma cópia de cada linha.|*
3|list-ordered|Ordem alfabética|Ordene uma lista de A a Z.|*
3|type|Remover acentos|Simplifique letras acentuadas.|*
4|shuffle|Sorteador de nomes|Sorteie uma pessoa da lista.|*
4|dice-5|Sorteador de números|Escolha um número inteiro ao acaso.|Mínimo#1;Máximo#100
4|calendar-days|Dias entre datas|Calcule a distância entre duas datas.|Data inicial!;Data final!
4|link|Codificar URL|Prepare um texto para um parâmetro de URL.|*
5|percent|Porcentagem|Descubra quanto uma porcentagem representa.|Porcentagem#10;Valor#100
5|tag|Desconto|Calcule o preço com desconto.|Preço em R$#100;Desconto em %#15
5|calculator|Regra de três|Resolva a proporção A/B = C/X.|A#2;B#10;C#6
5|trending-up|Juros compostos|Simule o saldo sem novos depósitos.|Capital em R$#1000;Taxa mensal em %#1;Meses#12
5|fuel|Custo da viagem|Estime o gasto com combustível.|Distância em km#100;Rendimento em km/l#10;Preço por litro em R$#6
5|split|Dividir conta|Calcule o valor por pessoa.|Total em R$#120;Pessoas#4`.split('\n').map(x=>x.split('|'))
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),slug=i=>norm(data[i][2]).replaceAll(' ','-'),draw=()=>createIcons({icons})
let cat=0,only=false
function render(){
 $('#title').textContent=only?'Favoritos':q.value?'Resultados da busca':cats[cat]||'Ferramentas populares'
 if(!cat&&!only&&!q.value)$('#title').textContent='Ferramentas populares'
 $('#fav').className=only?'liked':''
 $('#filters').innerHTML=cats.map((c,i)=>'<button class="'+(cat===i?'active':'')+'">'+c+'</button>').join('')
 grid.innerHTML=''
 data.forEach(([c,icon,n,d],i)=>{
 if(cat&&cat!=c||only&&!fav.has(i)||!norm(n+' '+d+' '+cats[c]).includes(norm(q.value.trim())))return
 let card=document.createElement('article')
 card.innerHTML='<a href="#'+slug(i)+'"><strong style="color:#'+['0cb664','8135fa','2386f7','ee425a','ed8708','00a690'][i%6]+'"><i data-lucide="'+icon+'"></i></strong><h3>'+n+'</h3><p>'+d+'</p></a><button aria-label="Favoritar '+n+'" aria-pressed="'+fav.has(i)+'" class="'+(fav.has(i)?'liked':'')+'"><i data-lucide="heart"></i></button>'
 card.lastChild.onclick=()=>{fav.has(i)?fav.delete(i):fav.add(i);localStorage.fav=JSON.stringify([...fav]);render()}
 grid.append(card)
 })
 if(!grid.children.length)grid.textContent=only&&!fav.size?'Toque no coração de uma ferramenta para salvá-la aqui.':'Nenhuma ferramenta encontrada. Tente outra busca ou categoria.'
 draw()
}
$('#menu').innerHTML=cats.map(c=>'<button>'+c+'</button>').join('')
for(let el of [$('#menu'),$('#filters')])el.onclick=e=>{if(e.target.tagName!='BUTTON')return;cat=cats.indexOf(e.target.textContent);if(el.id=='menu'){only=false;q.value=''}$('details').open=false;render()}
$('#fav').onclick=()=>{only=!only;cat=0;q.value='';render()}
q.oninput=render
function theme(){document.body.className=localStorage.theme||'';$('#theme').innerHTML='<i data-lucide="'+(document.body.className?'sun':'moon')+'"></i>';draw()}
$('#theme').onclick=()=>{localStorage.theme=document.body.className?'':'dark';theme()}
theme();render()
let url
function reset(){out.replaceChildren();if(url)URL.revokeObjectURL(url)}
function openTool(){
 let i=data.findIndex((_,j)=>location.hash=='#'+slug(j))
 if(i<0){dlg.close();return}
 reset()
 let [,,n,d,fields]=data[i]
 $('#name').textContent=n;$('#desc').textContent=d
 form.innerHTML=fields.split(';').map(f=>{
 let [l,v]=f.split(/[#:\!\?]/)
 let file=/^[@%]/.test(f)
 return '<label>'+(file?(f[0]=='@'?'Imagem (JPG, PNG ou WebP)':'Arquivo PDF'):f=='*'?'Texto ou lista (um item por linha)':l)+(file?'<input required type=file accept="'+(f[0]=='@'?'image/jpeg,image/png,image/webp':'application/pdf')+'" '+(f.includes('+')?'multiple':'')+'>':f=='*'?'<textarea required></textarea>':f.includes(':')?'<select>'+v.split(',').map(x=>'<option>'+x+'</option>').join('')+'</select>':'<input '+(f.endsWith('?')?'':'required ')+(f.includes('#')?'type=number step=any value="'+v+'"':f.endsWith('!')?'type=date':'')+'>')+'</label>'
 }).join('')+'<button class=action>'+(i>=24?'Calcular':i==20||i==21?'Sortear':i==3||i>=10&&i<=13?'Gerar PDF':fields.startsWith('@')?'Processar imagem':i==4?'Contar':'Gerar resultado')+'</button>'
 form.onsubmit=async e=>{
 e.preventDefault();reset();out.textContent='Processando…'
 let btn=form.querySelector('button');btn.disabled=true
 try{
 let r=await run(i,...[...form.elements].map(x=>x.files?[...x.files]:x.type=='number'?x.valueAsNumber:x.value))
 if(!btn.isConnected)return
 reset()
 if(r instanceof Blob){
 url=URL.createObjectURL(r)
 if(r.type.startsWith('image')){let im=new Image();im.src=url;out.append(im)}
 let a=document.createElement('a');a.href=url;a.download='resolveja.'+r.type.split('/')[1];a.textContent='Baixar '+r.type.split('/')[1].toUpperCase()+' • '+(r.size/1024).toFixed(1)+' KB';out.append(a)
 }else{
 check(!/^(NaN|Infinity|-?∞)$/.test(String(r)))
 out.textContent=String(r)
 let copy=document.createElement('button');copy.textContent='Copiar resultado';copy.onclick=async()=>{try{await navigator.clipboard.writeText(String(r));copy.textContent='Copiado!'}catch{copy.textContent='Selecione o texto para copiar'}};out.append(copy)
 }
 }catch(err){out.textContent=typeof err=='string'?err:'Confira os dados e use arquivos válidos, sem senha.'}
 btn.disabled=false;out.scrollIntoView({block:'nearest'})
 }
 dlg.showModal()
}
$('#close').onclick=()=>dlg.close()
dlg.onclose=()=>{if(!dlg.open){reset();if(location.hash)history.replaceState(null,'',location.pathname)}}
window.onhashchange=openTool;openTool()
function check(x,msg='Confira os valores informados.'){if(!x)throw msg}
import {degrees} from 'pdf-lib'
async function run(i,a,b,c){
const money=x=>{check(Number.isFinite(x));return x.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
if(i==0){let n=a.replace(/\D/g,'');check(/^(55)?[1-9]\d{9,10}$/.test(n),'Informe o DDD e o telefone brasileiro.');return 'https://wa.me/'+(n.length<12?'55':'')+n+(b?'?text='+encodeURIComponent(b):'')}
if(i==1)return (await fetch(await QR.toDataURL(a,{width:600}))).blob()
if(i==5){let chars='abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*';check(Number.isInteger(a)&&a>=8&&a<=128);return [...crypto.getRandomValues(new Uint8Array(a))].map(x=>chars[x%chars.length]).join('')}
if(i==4)return [...a].length+' caracteres • '+(a.match(/\S+/g)||[]).length+' palavras'
if(i>=2&&i<=13){
let pdf=await PDFDocument.create()
if(i>=10){
check(i!=10||a.length>1,'Selecione pelo menos dois PDFs.')
for(let f of a){
let src=await PDFDocument.load(await f.arrayBuffer()),ids=src.getPageIndices()
if(i==11||i==12){let list=b.split(',').map(x=>Number(x)-1);check(list.every(x=>ids.includes(x)),'Página inválida. O PDF tem '+ids.length+' página(s).');ids=i==11?ids.filter(x=>!list.includes(x)):list;check(ids.length,'Mantenha pelo menos uma página.')}
for(let p of await pdf.copyPages(src,ids)){if(i==13)p.setRotation(degrees((p.getRotation().angle+90)%360));pdf.addPage(p)}
}
}else for(let f of a){
let im=await createImageBitmap(f),can=document.createElement('canvas'),ctx=can.getContext('2d'),w=i==6?b:im.width,h=Math.max(1,Math.round(im.height*w/im.width)),angle=i==8?+b:0
check(Number.isInteger(w)&&w>0&&w*h<=40000000&&Math.max(w,h)<=16384,'Dimensões inválidas ou imagem muito grande.')
can.width=angle%180?h:w;can.height=angle%180?w:h
let type=i==7?b:i==2||i==3?'jpeg':'png'
if(type=='jpeg'){ctx.fillStyle='white';ctx.fillRect(0,0,w,h)}
ctx.translate(can.width/2,can.height/2);ctx.rotate(angle*Math.PI/180)
if(i==9)ctx.filter='grayscale(1)'
ctx.drawImage(im,-w/2,-h/2,w,h);im.close()
let blob=q=>new Promise(resolve=>can.toBlob(resolve,'image/'+type,q))
if(i==2){check(b>0);for(let j=0;j<9;j++){for(let quality of [.94,.8,.62,.42,.25]){let r=await blob(quality);if(r.size<=b*1024)return r}
let small=document.createElement('canvas');small.width=Math.max(1,can.width*.7);small.height=Math.max(1,can.height*.7);small.getContext('2d').drawImage(can,0,0,small.width,small.height);can=small}
throw 'Tente um limite maior em KB.'}
if(i!=3)return blob(.94)
let pic=await pdf.embedJpg(await (await blob(.94)).arrayBuffer());pdf.addPage([w,h]).drawImage(pic)
}
return new Blob([await pdf.save()],{type:'application/pdf'})
}
if(i<=20){
let lines=a.split('\n').map(x=>x.trim()).filter(Boolean);check(lines.length)
return [()=>a.toUpperCase(),()=>a.toLowerCase(),()=>lines.map(x=>x.replace(/\s+/g,' ')).join('\n'),()=>[...new Set(lines)].join('\n'),()=>lines.sort((x,y)=>x.localeCompare(y,'pt-BR')).join('\n'),()=>a.normalize('NFD').replace(/[\u0300-\u036f]/g,''),()=>lines[Math.floor(Math.random()*lines.length) ]][i-14]()
}
switch(i){
case 21:check(Number.isSafeInteger(a)&&Number.isSafeInteger(b)&&b>=a);return Math.floor(Math.random()*(b-a+1))+a
case 22:return Math.abs(Date.parse(a)-Date.parse(b))/86400000+' dia(s)'
case 23:return encodeURIComponent(a)
case 24:return +(a*b/100).toPrecision(12)
case 25:check(a>=0&&b>=0&&b<=100);return money(a*(1-b/100))
case 26:check(a!==0);return b*c/a
case 27:check(a>=0&&b>=-100&&Number.isInteger(c)&&c>=0);return money(a*(1+b/100)**c)
case 28:check(a>=0&&b>0&&c>=0);return money(a/b*c)
case 29:check(a>=0&&b>0&&Number.isInteger(b));return money(a/b)
}
}
