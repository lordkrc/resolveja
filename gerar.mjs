import {social,previews} from './previa61.mjs'
import {caso,cobertura} from './casos.mjs'
import {directory,sections,structured} from './categorias.mjs'
import {publicar} from './publicar-guias.mjs'
import {posts} from './tutoriais.mjs'
import {readFileSync,writeFileSync,readdirSync,rmSync} from 'node:fs'
import {documentos,data,slug,order,antigos,cats} from './catalogo.mjs'
const read=f=>readFileSync(f,'utf8'),write=(file,value)=>writeFileSync('dist/'+file,value)
const host='https://resolveja.krcbuilds.com.br'
const guides=new Map(read('guias.txt').trim().split(/\r?\n/).map(l=>{let [key,...rest]=l.split('|');return [key,rest]}))
import {fontes} from './fontes62.mjs'
import {glyph} from './icones.mjs'
const redirects={
 ...Object.fromEntries(Object.values(antigos).map(name=>[name,slug(17)+'?modo='+name])),
 'categoria-texto':slug(17),
 'categoria-financas-e-trabalho':'categoria-trabalho-e-rh'
}
for(const key of Object.keys(redirects))rmSync('dist/'+key+'.html',{force:true})
const routes=Object.entries(redirects).flatMap(([from,to])=>['','/','.html'].map(end=>'/'+from+end+' /'+to+' 301'))
write('_redirects',[...routes,'https://resolveja-3ls.pages.dev/* '+host+'/:splat 301',''].join('\n'))
const home=read('dist/index.html').replace('<link rel="stylesheet" href="/recursos.css">','')
const css=home.slice(home.indexOf('<style>'),home.indexOf('</style>')+8)
const footer=home.match(/<footer>.*?<\/footer>/s)[0]
const logo=home.match(/<a [^>]*class=logo.*?<\/a>/)[0]
const link=i=>'<a href="/'+slug(i)+'">'+glyph(data[i][1])+data[i][2]+'</a>'
const ad='<aside hidden data-ad-slot="apos-guia" aria-label="Publicidade"></aside>'
const inicio=`<header><nav>${logo}<details><summary><i data-lucide="list-filter"></i><span>Ferramentas</span><i data-lucide="chevron-down"></i></summary><div id="menu"><button id="all">${glyph("layout-grid")}Todas as ferramentas</button>${sections.map(x=>'<a href="/'+x.key+'">'+glyph(x.icon)+x.title+'</a>').join('')}<a href="/tutoriais">${glyph("book-open")}Tutoriais</a></div></details><button id="tourStart" aria-label="Rever tutorial"><i data-lucide="circle-question-mark"></i><span>Tutorial</span></button><button id=fav aria-label="Favoritos"><i data-lucide=heart></i><span>Favoritos</span></button><button id=theme aria-label="Alternar tema"></button></nav></header>
<main id="inicio"><section><img src=camadas.svg fetchpriority=high alt=""><h1>Ferramentas online <em>grátis</em></h1><p>Crie documentos, organize escalas e edite PDFs sem cadastro.</p><label><i data-lucide=search></i><input type=search placeholder="Buscar ${order.length+1} ferramentas" id=q autocomplete=off aria-label="Buscar ferramentas" aria-controls="matches" aria-keyshortcuts="/"><kbd aria-hidden="true">/</kbd></label><div id="matches" hidden></div></section>
<div id="filters" aria-label="Categorias"></div>
<div class="head4"><h2 id=title tabindex="-1" aria-live="polite">Ferramentas em destaque</h2><button id="back" hidden>Voltar ao início</button></div>
<a id="abrir63" href="/categoria-documentos" hidden>Filtrar por assunto e ver tutoriais →</a>
<div id=grid>${order.map(i=>'<a href="/'+slug(i)+'">'+data[i][2]+'</a>').join('')}</div>
<button id="more4">Ver todas as ferramentas <i data-lucide="arrow-down"></i></button>
<div id="personal"><div class="quick" id="recent"></div><div class="quick" id="saved"></div></div>${ad}</main>`
write('index.html',home.replace(/<header>.*?<\/main>/s,inicio).replace(/\d+ ferramentas online/g,order.length+' ferramentas online'))
write('sobre.html',read('dist/sobre.html').replaceAll('href="/#','href="/'))
order.forEach(i=>{
 const [cat,icon,title,desc]=data[i]
 const key=slug(i),url=host+'/'+key
 const [how,example,question,answer]=guides.get(key)
 if(!answer)throw Error(key)
 const reference=fontes[i]||({58:['https://www2.camara.leg.br/legin/fed/declei/1940-1949/decreto-lei-5452-1-maio-1943-415500-normaatualizada-pe.html','CLT · arts. 58, 66 a 73 e 611-A'],52:['https://www.gov.br/pt-br/servicos/simular-aposentadoria','Simulação oficial do INSS'],53:['https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026','Receita Federal · tributação de renda fixa'],54:['https://www.bcb.gov.br/estatisticas/remuneradepositospoupanca','Banco Central · remuneração da poupança']})[i]
 const post=posts.find(row=>row[0]===i)
 const related=({43:[47,66,71],39:[65,63,64],47:[66,43,71],63:[65,39,62],64:[70,69,65],65:[62,39,64],66:[47,43,71],67:[68,69,65],68:[69,67,73],69:[68,64,73],70:[64,43,73],71:[47,66,43],72:[43,47,73],73:[69,68,64],74:[64,69,73],75:[65,62,69],76:[39,65,63],77:[73,69,64],78:[70,43,64]})[i]||({0:[1,38,47],17:[20,23,39],62:[33,59,46],5:[1,23,0],6:[2,7,44],7:[2,6,3],11:[12,10,13],12:[11,10,40],13:[11,12,10],20:[21,17,0],21:[20,24,26],23:[1,0,17],24:[25,26,27],25:[24,26,30],26:[24,25,30],58:[60,61,59],59:[62,46,58],60:[58,61,59],61:[58,60,59],50:[36,34,35],51:[36,50,34],52:[34,53,54],53:[54,27,48],54:[53,27,55],55:[28,24,48],56:[58,22,35],44:[2,6,7],45:[10,40,44],46:[33,34,59],47:[43,38,45],48:[27,24,26],49:[38,1,47],1:[38,5,0],2:[6,7,3],3:[40,10,2],10:[40,3,12],22:[42,33,41],38:[1,43,0],39:[40,10,3],40:[3,12,2],41:[42,24,26],42:[22,33,41],43:[38,39,10],34:[35,36,37],35:[34,36,37],36:[34,35,37],37:[34,35,36],28:[57,29,26],57:[28,29,24],27:[53,54,48],30:[25,26,24],31:[28,29,24],32:[26,24,29],33:[62,46,59]})[i]||order.filter(j=>j!==i&&data[j][0]===cat).sort((a,b)=>Math.abs(i-a)-Math.abs(i-b)).slice(0,3)
 const pageTitle=({
  43:'Recibo simples de pagamento em PDF e Word',39:'Currículo simples para preencher em PDF e Word',47:'Orçamento de serviços em PDF e Word',
  34:'Calcular salário líquido com INSS e IRRF de 2026',
  35:'Calculadora de férias com adicional de um terço',
  37:'Calcular 13º salário proporcional e segunda parcela',
  46:'Calcular horas extras com adicional e divisor da jornada',
  38:'Gerador de QR Code Pix com valor e Copia e Cola',
  59:'Banco de horas online com saldo e extrato por dia',
  60:'Escala 12x36 com calendário de plantões e folgas',
  61:'Escala 6x1 com calendário mensal de folgas',
  0:'Gerador de link para WhatsApp com mensagem',
  1:'Gerador de QR Code para Wi-Fi, links e texto com logo',
  2:'Comprimir imagem para 100 KB, 200 KB ou 500 KB',
  3:'Converter imagens em PDF e juntar fotos online',
  17:'Organizador de textos e listas, contador de caracteres e palavras',62:'Folha de ponto mensal para preencher e imprimir',
  10:'Juntar PDFs em um único arquivo online',
  11:'Remover páginas de um PDF online',
  12:'Extrair páginas de um PDF online',
  14:'Converter texto para letras maiúsculas',
  15:'Converter texto para letras minúsculas',
  24:'Calculadora de porcentagem online',
  33:'Calcular horas trabalhadas com intervalo e virada de dia',
  75:'Modelo de declaração de comparecimento em PDF e Word',
  76:'Carta de recomendação profissional para preencher',
  77:'Autorização de retirada de encomenda por terceiros',
  78:'Recibo de aluguel simples para editar e imprimir',
  58:'Escala de revezamento 5x2 com rodízio de funções e PDF'
 })[i]||(documentos.includes(i)?title+' em PDF e Word':title+' online grátis')
 const summary=desc+' '+how.split(/(?<=[.!?]) +/)[0]
 const description=({
  75:'Preencha uma declaração de comparecimento com data e horários de entrada e saída. Confira o exemplo e baixe o modelo em PDF ou Word.',
  76:'Faça uma carta de recomendação profissional com cargo, período e exemplos de resultados. Edite o texto e baixe em Word ou PDF.',
  77:'Preencha uma autorização para retirada de encomenda por terceiros. Informe o código, a unidade e a validade. Confira os requisitos antes de imprimir.',
  78:'Crie um recibo de aluguel simples para editar e imprimir. Inclua valor por extenso, endereço e saldo de pagamento parcial. Baixe em PDF ou Word.',
  33:'Informe a entrada, a saída e os minutos de pausa. Confira as horas trabalhadas em horas e minutos e em formato decimal, inclusive ao passar da meia-noite.',
  62:'Preencha a folha de ponto mensal, desconte as pausas e confira o total de horas. Imprima ou salve em PDF pelo navegador, sem cadastro.',
  35:'Simule o valor bruto das férias para os dias de descanso escolhidos e veja o adicional de um terço separado do salário do período.',
  59:'Calcule créditos e débitos do banco de horas com saldo anterior, pausas e turnos que atravessam a meia-noite. Baixe o extrato em CSV.',
  60:'Informe um plantão conhecido e veja as entradas e saídas da escala 12x36 no mês. Exporte os turnos para a agenda do celular.',
  61:'Use uma folga conhecida para simular o ciclo 6x1 no calendário mensal. Veja quando vai trabalhar e exporte as jornadas para sua agenda.',
  0:'Crie um link de WhatsApp com DDD e mensagem pronta. Copie o endereço para compartilhar nas redes sociais ou enviar a clientes.',
  1:'Gere um QR Code para compartilhar sua rede Wi-Fi, um link ou um texto. Personalize com um logo e baixe a imagem em PNG.',
  2:'Escolha um limite de 100, 200 ou 500 KB ou digite outro valor. Comprima a foto no navegador e baixe em JPEG sem enviar o arquivo ao servidor.',
  10:'Reúna vários PDFs em um arquivo. Selecione dois ou mais documentos sem senha e baixe o PDF combinado direto no navegador.',
  58:'Monte uma escala 5x2 por equipe. Alterne funções, configure folgas e feriados e baixe o PDF para o mural com ou sem horários.'
 })[i]||(summary.length<=160?summary:desc)

 write(key+'.html',`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${pageTitle} | ResolveJá</title><meta name="description" content="${description}">
<link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><meta property="og:title" content="${pageTitle} | ResolveJá"><meta property="og:description" content="${description}"><meta property="og:image" content="${host}/box.png">
<link rel="icon" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
${i===58?'<link rel="modulepreload" href="/escala.mjs">':i>=59&&i<=61?'<link rel="modulepreload" href="/jornadas.mjs">':''}${css}<link rel="stylesheet" href="/ferramentas.css">${documentos.includes(i)?'<link rel="stylesheet" href="/documentos.css"><link rel="modulepreload" href="/documentos.mjs">':''}</head>
<body data-tool="${key}"><header><nav>${logo}<a href="/sorteio">Sorteio</a><button id="theme" aria-label="Alternar tema"></button></nav></header>
<main><a class="trail" href="/">← Início</a>
<div class="columns"><div class="panel"><div class="category"><i data-lucide="${icon}"></i><a href="/${documentos.includes(i)?"categoria-documentos":sections.find(s=>s.id==cat).key}">${documentos.includes(i)?"Documentos":cats[cat]}</a>${documentos.includes(i)&&post?'<a class="guia63" href="/'+post[1]+'">Ler tutorial →</a>':''}</div>
<h1 id="name">${title}</h1><p id="desc">${desc}</p>
<form></form><noscript>Ative o JavaScript para usar esta ferramenta.</noscript><output aria-live="polite"></output>
${[20,21].includes(i)?'<a class="extra" href="/sorteio">Abrir sorteio completo →</a>':''}
<small><i data-lucide="lock-keyhole"></i>Processamento no seu navegador</small></div>
<div class="lesson">${i===58||i>=63?"":caso(i)}${i===58?'<h2>Regras consideradas</h2><p>O simulador admite até 42 horas semanais de dezembro de 2026 a novembro de 2027 e até 40 nos demais meses. São limites do modelo. Dividir 42 horas em cinco jornadas resulta em 8h24 por dia. Confira com o responsável pela jornada se a compensação está prevista para sua equipe. As duas folgas são consecutivas, preferencialmente incluindo o domingo. O descanso entre jornadas deve ser de pelo menos 11 horas.</p><p>Acima de 4 e até 6 horas de trabalho, reserve ao menos 15 minutos. Acima de 6 horas, o modelo exige 1 hora. O intervalo deve ocorrer durante o expediente e fica fora da carga trabalhada.</p><p>A simulação não valida normas coletivas nem abrange trabalho noturno urbano após 22h ou regimes especiais. Confira também as semanas que atravessam dois meses.</p>':''}<details open><summary>Como usar esta ferramenta</summary><p>${how}</p>${reference?'<p><a href="'+reference[0]+'">'+reference[1]+' ↗</a></p>':''}<div class="example"><b>Exemplo</b><p>${example}</p></div>
${i===34?'<p>Tabelas oficiais de 2026 · <a href="https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal">INSS</a> e <a href="https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026">Receita Federal</a></p>':''}</details><h2>Perguntas frequentes</h2><details><summary>${question}</summary><p>${answer}</p></details>
${post?'<details><summary>'+post[10]+'</summary><p>'+post[11]+'</p></details>':''}
</div></div>
${i===58?caso(i)+cobertura:""}${post&&!documentos.includes(i)?'<div class="quick"><a href="/'+post[1]+'">Guia · '+post[2]+' →</a></div>':''}${ad}<div class="more"><h2>Ferramentas relacionadas</h2><div class="row">${related.map(link).join('')}</div></div></main>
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
const artigos=new Set(posts.map(p=>p[1]+'.html'))
for(const url of urls){
 const name=(new URL(url).pathname.slice(1)||'index')+'.html'
 let html=read('dist/'+name).replace(/<script async src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=ca-pub-\d+" crossorigin="anonymous"><\/script>\s*/g,'')
 if(!html.includes('rel="manifest"'))html=html.replace('</head>','<link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#7029ed"></head>')
 if(!html.includes('href="/recursos.css"'))html=html.replace('</head>','<link rel="stylesheet" href="/recursos.css"></head>')
 if(!html.includes('src="/recursos.js"'))html=html.replace('</body>','<script defer src="/recursos.js"></script></body>')
 if(!html.includes('href="/tutoriais"'))html=html.replace('<div class="links">','<div class="links"><a href="/tutoriais">Tutoriais</a>')
 if(name==='privacidade.html'&&!html.includes('id="localInfo"'))html=html.replace('</main>','<h2 id="localInfo">Histórico e métricas</h2><p>Guardamos neste navegador os nomes e caminhos das últimas cinco ferramentas usadas. Limpe a lista na página inicial. Compartilhar envia apenas o link público. Quando configurado e autorizado, o Google Analytics registra páginas e ferramentas usadas, sem os valores dos campos. Você pode alterar a escolha em Métricas no rodapé. A escolha se aplica apenas ao Analytics.</p></main>')
 html=html.replace(/href="\/?(index|sorteio|sobre|contato|privacidade|termos)\.html"/g,(_,key)=>'href="/'+(key==='index'?'':key)+'"')
  .replace('src:url(font.woff2)}','src:url(font.woff2);font-display:swap}')
 if(html.includes('url(font.woff2)')&&!html.includes('as="font"'))html=html.replace('<style>','<link rel="preload" href="/font.woff2" as="font" type="font/woff2" crossorigin><style>')
 html=html.replace(/<meta name="google-adsense-account" content="ca-pub-\d+">\s*/g,'')
 const ads=artigos.has(name)?tag:name==='index.html'?'<meta name="google-adsense-account" content="ca-pub-'+publisher+'">':''
 write(name,social(structured(html,url,host),url).replace(/\s*<\/head>/,(ads?ads+'\n':'')+'</head>'))
}
write('ads.txt','google.com, pub-'+publisher+', DIRECT, f08c47fec0942fa0\n')
await previews(urls)
