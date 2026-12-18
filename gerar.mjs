import {directory,sections,structured} from './categorias.mjs'
import {publicar} from './publicar-guias.mjs'
import {posts} from './tutoriais.mjs'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {data,slug,order} from './catalogo.mjs'
const read=f=>readFileSync(f,'utf8'),write=(file,value)=>writeFileSync('dist/'+file,value)
const host='https://resolveja-3ls.pages.dev'
const guides=new Map(read('guias.txt').trim().split(/\r?\n/).map(l=>{let [key,...rest]=l.split('|');return [key,rest]}))
const names=['','Imagens','PDF','Texto','Utilidades','Calculadoras','Finanças e Trabalho']
const home=read('dist/index.html').replace('<link rel="stylesheet" href="/recursos.css">','')
const css=home.slice(home.indexOf('<style>'),home.indexOf('</style>')+8)
const footer=home.match(/<footer>.*?<\/footer>/s)[0]
const logo=home.match(/<a [^>]*class=logo.*?<\/a>/)[0]
const link=i=>'<a href="/'+slug(i)+'">'+data[i][2]+'</a>'
const ad='<aside hidden data-ad-slot="apos-guia" aria-label="Publicidade"></aside>'
write('index.html',home.replace(/<!--categories-->.*?<!--endcategories-->/gs,'').replace('<h2 id=title>','<!--categories--><details class="directoryBox"><summary>Explorar categorias</summary>'+directory+'</details><!--endcategories--><h2 id=title>').replace(/\d+ ferramentas online/g,data.length+' ferramentas online').replace(/<div id=grid>.*?<\/div><div class="guide">/s,'<div id=grid>'+order.map(link).join('')+'</div><div class="guide">')
.replace(/href="#/g,'href="/').replace(/<dialog>.*?<\/dialog>/s,'').replace(/(<aside hidden data-ad-slot=.*?<\/aside>)?<\/main>/,ad+'</main>'))
write('sobre.html',read('dist/sobre.html').replaceAll('href="/#','href="/'))
data.forEach(([cat,icon,title,desc],i)=>{
 const key=slug(i),url=host+'/'+key
 const [how,example,question,answer]=guides.get(key)
 if(!answer)throw Error(key)
 const reference=({52:['https://www.gov.br/pt-br/servicos/simular-aposentadoria','Simulação oficial do INSS'],53:['https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026','Receita Federal · tributação de renda fixa'],54:['https://www.bcb.gov.br/estatisticas/remuneradepositospoupanca','Banco Central · remuneração da poupança']})[i]
 const post=posts.find(row=>row[0]===i)
 const related=({50:[36,34,35],51:[36,50,34],52:[34,53,54],53:[54,27,48],54:[53,27,55],55:[28,24,48],56:[22,35,33],44:[2,6,7],45:[10,40,44],46:[33,34,35],47:[43,38,45],48:[27,24,26],49:[38,1,47],1:[38,5,0],2:[6,7,3],3:[40,10,2],10:[40,3,12],22:[42,33,41],38:[1,43,0],39:[40,10,3],40:[3,12,2],41:[42,24,26],42:[22,33,41],43:[38,39,10],34:[35,36,37],35:[34,36,37],36:[34,35,37],37:[34,35,36],28:[57,29,26],57:[28,29,24],27:[53,54,48],30:[25,26,24],31:[28,29,24],32:[26,24,29],33:[22,26,24]})[i]||data.map((_,j)=>j).filter(j=>j!==i&&data[j][0]===cat).sort((a,b)=>Math.abs(i-a)-Math.abs(i-b)).slice(0,3)
 const description=desc+' '+how
 write(key+'.html',`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} online grátis | ResolveJá</title><meta name="description" content="${description}">
<link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><meta property="og:title" content="${title} | ResolveJá"><meta property="og:description" content="${desc}"><meta property="og:image" content="${host}/box.png">
<link rel="icon" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
${css}<link rel="stylesheet" href="/ferramentas.css"></head>
<body data-tool="${key}"><header><nav>${logo}<a href="/sorteio">Sorteio</a><button id="theme" aria-label="Alternar tema"></button></nav></header>
<main><a class="trail" href="/">← Todas as ferramentas</a>
<div class="columns"><div class="panel"><div class="category"><i data-lucide="${icon}"></i><a href="/${sections[cat-1].key}">${names[cat]}</a></div>
<h1 id="name">${title}</h1><p id="desc">${desc}</p>
<form></form><noscript>Ative o JavaScript para usar esta ferramenta.</noscript><output aria-live="polite"></output>
${[20,21].includes(i)?'<a class="extra" href="/sorteio">Abrir sorteio completo →</a>':''}
<small><i data-lucide="lock-keyhole"></i>Processamento no seu navegador</small></div>
<div class="lesson"><h2>Como usar</h2><p>${how}</p>${reference?'<p><a href="'+reference[0]+'">'+reference[1]+' ↗</a></p>':''}<div class="example"><b>Exemplo</b><p>${example}</p></div>
${i===34?'<p>Tabelas oficiais de 2026 · <a href="https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal">INSS</a> e <a href="https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026">Receita Federal</a></p>':''}<h2>Perguntas frequentes</h2><details open><summary>${question}</summary><p>${answer}</p></details>
${post?'<details><summary>'+post[10]+'</summary><p>'+post[11]+'</p></details>':''}
<details><summary>Como guardar o resultado?</summary><p>${[1,2,3,6,7,8,9,10,11,12,13,38,39,40,43,44,45,47,49].includes(i)?'Clique em Baixar abaixo da prévia ou do formulário. Abra a cópia na pasta de downloads e confira o arquivo antes de fechar a aba.':'Use Copiar resultado e cole o texto onde deseja guardá-lo. Se o navegador bloquear a cópia, selecione o resultado manualmente.'}</p></details></div></div>
${post?'<div class="quick"><a href="/'+post[1]+'">Guia · '+post[2]+' →</a></div>':''}${ad}<div class="more"><h2>Ferramentas relacionadas</h2><div class="row">${related.map(link).join('')}</div></div></main>
${footer}<script src="/app.js"></script></body></html>`)
})
publicar({host,write,css,logo,footer,link})
const urls=readdirSync('dist').filter(f=>f.endsWith('.html')).map(f=>read('dist/'+f).match(/<link rel="canonical" href="([^"]+)"/)?.[1]).filter(Boolean)
if(new Set(urls).size!==urls.length||urls.length<6+data.length||!urls.every(u=>u.startsWith(host+'/')))throw Error('Verifique os endereços canônicos')
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.sort().map(u=>'<url><loc>'+u+'</loc></url>').join('\n')+'\n</urlset>\n')
console.log(urls.length,'URLs no sitemap')

// Apenas páginas do sitemap. O arquivo de propriedade do Search Console permanece intacto.
const publisher='7847850829955790'
const tag='<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-'+publisher+'" crossorigin="anonymous"></script>'
for(const url of urls){
 const name=(new URL(url).pathname.slice(1)||'index')+'.html'
 let html=read('dist/'+name).replace(/<script async src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=ca-pub-\d+" crossorigin="anonymous"><\/script>\s*/g,'')
 if(!html.includes('rel="manifest"'))html=html.replace('</head>','<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#7029ed"></head>')
 if(!html.includes('href="/recursos.css"'))html=html.replace('</head>','<link rel="stylesheet" href="/recursos.css"></head>')
 if(!html.includes('src="/recursos.js"'))html=html.replace('</body>','<script defer src="/recursos.js"></script></body>')
 if(!html.includes('href="/tutoriais"'))html=html.replace('<div class="links">','<div class="links"><a href="/tutoriais">Tutoriais</a>')
 if(name==='index.html'&&!html.includes('id="recent"'))html=html.replace('<h2 id=title>','<div class="quick"><a href="/tutoriais">Tutoriais passo a passo →</a></div><div class="quick" id="recent"></div><h2 id=title>')
 if(name==='privacidade.html'&&!html.includes('id="localInfo"'))html=html.replace('</main>','<h2 id="localInfo">Histórico e métricas</h2><p>Guardamos neste navegador os nomes e caminhos das últimas cinco ferramentas usadas. Limpe a lista na página inicial. Compartilhar envia apenas o link público. Quando configurado e autorizado, o Google Analytics registra páginas e ferramentas usadas, sem os valores dos campos. Você pode alterar a escolha em Métricas no rodapé. A escolha se aplica apenas ao Analytics.</p></main>')
 write(name,structured(html,url,host).replace('</head>',tag+'\n</head>'))
}
write('ads.txt','google.com, pub-'+publisher+', DIRECT, f08c47fec0942fa0\n')
