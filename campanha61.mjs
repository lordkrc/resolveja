// Gera materiais de divulgação locais, fora da pasta do site.
import {mkdirSync,writeFileSync} from 'node:fs'
import {browser,css,brand} from './previa61.mjs'
import {data,slug} from './catalogo.mjs'
import {glyph} from './icones.mjs'
import {cards63} from './campanha63.mjs'
import {posts} from './tutoriais.mjs'
const docs=process.argv.includes('--documentos')
const out=process.argv[2]&&!process.argv[2].startsWith('--')?process.argv[2]:docs?'../divulgacao63':'../divulgacao61'
mkdirSync(out,{recursive:true})
const cards=docs?cards63:[
 {i:58,key:'escala',tag:'Escala 5×2',head:'Quatro pessoas dão conta da semana?',hook:'Com três vagas por dia, falta uma jornada.',demo:['7 dias × 3 vagas','21 jornadas','4 pessoas × 5 dias','20 jornadas'],action:'Confira a cobertura e monte a escala em PDF.',text:'Se você precisa de 3 pessoas por dia, de segunda a domingo, são 21 jornadas por semana. Quatro pessoas em escala 5×2 cobrem no máximo 20. Antes de fechar as folgas, teste a cobertura da sua equipe no ResolveJá e confira cada turno.'},
 {i:2,key:'foto',tag:'Comprimir imagem',head:'O formulário só aceita até 100 KB?',hook:'Escolha o limite e baixe uma cópia em JPEG.',demo:['Limite do arquivo','100 KB','Outras opções','200 ou 500 KB'],action:'Comprima a foto sem enviá-la ao servidor.',text:'Uma foto pesada travou a inscrição? Escolha o limite em KB, baixe o JPEG e amplie os números pequenos para conferir a leitura. A foto é processada no navegador. Guarde o arquivo original.'},
 {i:33,key:'horas',tag:'Horas trabalhadas',head:'Seu turno terminou no dia seguinte?',hook:'Veja como descontar a pausa da madrugada.',demo:['Das 22h às 6h','8 horas','Com 30 min de pausa','7h30'],action:'Calcule a duração do turno em horas e minutos.',text:'Entrou às 22h e saiu às 6h? Com meia hora de pausa, foram 7h30 de trabalho, ou 7,5 horas decimais. Calcule a duração do seu turno no ResolveJá. O cálculo considera horas de relógio e não inclui adicionais.'},
 {i:1,key:'wifi',tag:'QR Code de Wi-Fi',head:'Ainda soletra a senha do Wi-Fi?',hook:'Crie um código para a rede de convidados.',demo:['No gerador','Escolha Wi-Fi','Antes de imprimir','Teste a leitura'],action:'Adicione seu logo e baixe o QR Code em PNG.',text:'Para receber visitas, crie um QR Code da rede de convidados. Teste com um celular que ainda não conhece a rede. Quem tiver o código poderá ler a senha, então deixe a imagem apenas onde as visitas autorizadas possam vê-la.'}
]
const style=css+`
 main{width:1080px;height:100vh;--shade:#4934ad;--accent:#c5baff;display:flex;align-items:center;justify-content:center}
 .content{width:906px}
 header,footer,.row,.top{display:flex;align-items:center;justify-content:space-between}
 header{margin-bottom:66px}
 .brand{font-size:48px}
 .brand svg{width:58px;height:58px}
 .tag{font-size:25px}
 h1{font-size:88px;line-height:1.04;letter-spacing:-3px;text-wrap:balance}
 h1 em{color:#c6baff;font-style:normal}
 p{font-size:39px;line-height:1.2;margin:32px 0 52px;color:#e7e6ff}
 article{background:#fff;border-radius:36px;box-shadow:0 18px 0 #a08dff,0 32px 0 #6755d0;color:#142444;padding:42px 46px}
 .top{color:#5b44c9;font-size:34px;font-weight:630;margin-bottom:18px}
 .top svg{width:54px;height:54px}
 .row{border-top:2px solid #e0e4ef;font-size:35px;padding:23px 0 15px}
 .row b{font-size:42px;letter-spacing:-1px}
 .row:last-child b{color:#593dcc}
 footer{margin-top:94px;display:block}
 footer b{font-size:35px;font-weight:540}
 footer div{font-size:30px;color:#c5baff;margin-top:15px}
 @media(min-height:1600px){header{margin-bottom:94px}h1{font-size:98px}p{margin:38px 0 78px}footer{margin-top:125px}}
`
const b=await browser()
let guide=`RESOLVEJÁ  •  SEMANA DE DIVULGAÇÃO

Publique a versão 6.1 no Cloudflare Pages antes de divulgar.
As imagens de feed medem 1080 × 1350. As de stories medem 1080 × 1920.
No Instagram, use o link no adesivo do story ou na bio. Nos demais canais, cole o link depois da legenda. Use apenas espaços onde a divulgação seja permitida.

Em 7 e 28 dias, abra o GA4 em Relatórios → Aquisição → Aquisição de tráfego.
Filtre a campanha da sessão por resolveja61. Compare a origem da sessão e a contagem do evento uso_ferramenta. O mesmo visitante pode usar mais de uma vez. As métricas dependem de consentimento.
No Search Console, confira as impressões, cliques e CTR de cada página separadamente. Links das redes sociais não contam como cliques da Pesquisa Google.
`
if(docs)guide=guide.replace('6.1','6.3').replace('resolveja61','resolveja63').replace('uso_ferramenta','exportar_documento')+`
Os links desta campanha levam aos tutoriais. O botão Abrir leva ao modelo do mesmo assunto.
No GA4, compare abrir_ferramenta (clique no guia), abrir_documento (visita ao editor), inicio_documento (primeira edição) e exportar_documento (geração de arquivo ou abertura da impressão).
Para contar somente arquivos, filtre o parâmetro formato por pdf, docx e xlsx. impressao e branco indicam abertura da janela de impressão. Os eventos não confirmam que a pessoa salvou o arquivo.
Para ver ferramenta e formato nas explorações, cadastre esses parâmetros como dimensões personalizadas de escopo Evento no GA4, se ainda não existirem.
Use a mesma janela de datas em cada comparação. Registre os resultados após 7 dias e faça a segunda leitura depois de 28 dias. Não some cliques de pesquisa e eventos do Analytics como visitantes únicos.
`
try{
 const p=await b.newPage()
 for(const [idx,c] of cards.entries()){
  const label=data[c.i][2]
  const line=n=>'<div class="row"><span>'+c.demo[n]+'</span><b>'+c.demo[n+1]+'</b></div>'
  for(const [format,height] of [['feed',1350],['story',1920]]){
   await p.setViewportSize({width:1080,height})
   await p.setContent(`<meta charset="utf-8"><style>${style}</style><main><div class="content"><header>${brand}<span class="tag">${c.tag}</span></header><h1>${c.head}</h1><p>${c.hook}</p><article><div class="top">${label}${glyph(data[c.i][1])}</div>${line(0)}${line(2)}</article><footer><b>${c.action}</b><div>resolveja.krcbuilds.com.br</div></footer></div></main>`)
   await p.evaluate(()=>document.fonts.ready)
   if(!await p.evaluate(()=>document.querySelector('.content').getBoundingClientRect().top>(innerHeight===1350?42:220)&&[...document.querySelectorAll('.row')].every(r=>r.scrollWidth<=r.clientWidth)))throw Error(c.key+' '+format)
   await p.screenshot({path:out+'/'+(idx+1)+'-'+c.key+'-'+format+'.jpg',type:'jpeg',quality:94})
  }
  guide+='\n\nDIA '+(idx*2+1)+'   •   '+c.tag+'\n\n'+c.text+'\n\n'
  for(const source of ['whatsapp','instagram','facebook','linkedin']){
   guide+=source+'\nhttps://resolveja.krcbuilds.com.br/'+(docs?posts.find(p=>p[0]===c.i)[1]:slug(c.i))+'?utm_source='+source+'&utm_medium=social&utm_campaign='+(docs?'resolveja63':'resolveja61')+'&utm_content='+c.key+'\n\n'
  }
 }
 writeFileSync(out+'/Legendas-e-links.txt',guide)
}finally{await b.close()}
