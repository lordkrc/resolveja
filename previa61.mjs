import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {chromium} from 'playwright'
import {glyph} from './icones.mjs'
import {data,slug,cats,order} from './catalogo.mjs'
import {posts} from './tutoriais.mjs'
import {sections} from './categorias.mjs'

const read=f=>readFileSync('dist/'+f)
export const brand='<div class="brand">'+read('favicon.svg')+'Resolve<b>Já</b></div>'
export const css=`
 @font-face{font-family:Outfit;src:url(data:font/woff2;base64,${read('font.woff2').toString('base64')});font-weight:100 900}
 *{box-sizing:border-box;margin:0}
 body{font-family:Outfit,sans-serif;color:white;background:#101933;overflow:hidden}
 .brand{display:flex;align-items:center;font-size:42px;font-weight:740;letter-spacing:-1.6px}
 .brand svg{width:52px;height:52px;margin-right:14px}
 .brand b{color:#b8abff}
 main{position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 90% 55%,var(--shade),transparent 62%),linear-gradient(120deg,#0d1931,#1f2452)}
 main:before{content:"";position:absolute;inset:0;background:radial-gradient(#fff4 1.5px,transparent 2px) 0 0/28px 28px;mask-image:linear-gradient(90deg,transparent 40%,black);z-index:-1}
 .tag{color:var(--accent);font-weight:600;letter-spacing:3px;text-transform:uppercase}
`
export const browser=()=>chromium.launch({executablePath:process.env.CHROME||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined),args:['--no-sandbox']})
const previewStyle=`
 main{width:1200px;height:630px;padding:62px 72px}
 header,footer{display:flex;align-items:center;justify-content:space-between}
 .copy{height:378px;display:flex;flex-direction:column;justify-content:center;width:690px}
 .tag{font-size:24px;margin-bottom:18px}
 h1{font-size:76px;line-height:1.05;letter-spacing:-.04em;font-weight:700;text-wrap:balance}
 footer{font-size:26px;color:#d6dafa;border-top:1px solid #ffffff38;padding-top:24px}
 footer span{font-weight:500;color:white}
 .stack{position:absolute;right:112px;top:197px;width:225px;height:225px;transform:rotate(-11deg)}
 .stack div{position:absolute;inset:0;border-radius:54px;box-shadow:0 18px 25px #060b2444;background:linear-gradient(140deg,var(--accent),var(--shade));border:2px solid #ffffff7a}
 .stack div:nth-child(1){transform:translate(-42px,22px) rotate(-9deg);opacity:.5}
 .stack div:nth-child(2){transform:translate(-21px,11px) rotate(-4deg);opacity:.85}
 .stack div:last-child{background:linear-gradient(135deg,#fff,#eceaff);color:var(--shade);display:grid;place-content:center}
 .stack svg{width:134px;height:134px;stroke-width:1.6}
`
const palettes=[['#bcadff','#5a45cd'],['#8fcdff','#1754ad'],['#ffbcca','#a83662'],['#c6b7ff','#563cc2'],['#89ede9','#11637f'],['#ffe3ab','#794b95'],['#9de9c9','#146e68'],['#99def4','#156886']]
export function social(html,url){
 const key=new URL(url).pathname.slice(1)||'index'
 const src=new URL('/previa-'+key+'.jpg',url).href
 const title=html.match(/<title>(.*?)<\/title>/)[1]
 const desc=html.match(/<meta name="description" content="([^"]+)"/)[1]
 const attrs={
  'og:site_name':'ResolveJá','og:locale':'pt_BR','og:title':title,'og:url':url,'og:description':desc,
  'og:type':posts.some(row=>row[1]===key)?'article':'website','og:image':src,'og:image:type':'image/jpeg',
  'og:image:width':'1200','og:image:height':'630','og:image:alt':title,
  'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':desc,'twitter:image':src,'twitter:image:alt':title
 }
 const tags=Object.entries(attrs).map(([prop,value])=>'<meta '+(prop.startsWith('og:')?'property':'name')+'="'+prop+'" content="'+value+'">').join('')
 return html.replace(/<meta (?:name|property)="(?:og:|twitter:)[^>]+>/g,'').replace('</title>','</title>'+tags)
}

export async function previews(urls){
 const b=await browser()
 try{
  const page=await b.newPage({viewport:{width:1200,height:630}})
  await page.setContent('<meta charset="utf-8"><style>'+css+previewStyle+'</style><main><header>'+brand+'</header><section class="copy"><div class="tag"></div><h1></h1></section><aside class="stack"><div></div><div></div><div></div></aside><footer><span>resolveja.krcbuilds.com.br</span>Grátis e sem cadastro</footer></main>')
  await page.evaluate(()=>document.fonts.ready)
  for(const url of urls){
   const key=new URL(url).pathname.slice(1)||'index'
   const post=posts.find(row=>row[1]===key)
   const cat=sections.find(s=>s.key===key)
   const id=post?.[0]??order.find(i=>slug(i)===key)
   const [group,icon,name]=data[id]||[]
   const title=post?.[2]||cat?.title||name||({index:'Ferramentas online grátis',tutoriais:'Tutoriais passo a passo',sorteio:'Sorteio de nomes e números',sobre:'Sobre o ResolveJá',privacidade:'Política de privacidade',termos:'Termos de uso',contato:'Contato e sugestões'})[key]
   if(!title)throw Error(key)
   const label=post?'Guia prático':cat?'Ferramentas':cats[group]||'ResolveJá'
   const svg=glyph(icon||cat?.icon||({sorteio:'tickets',tutoriais:'book-open',privacidade:'shield-check',termos:'file-text',contato:'message-circle-more'})[key]||'layout-grid')
   await page.evaluate(({title,label,svg,palette})=>{
    const doc=document.querySelector('main'),h=document.querySelector('h1')
    doc.style.setProperty('--accent',palette[0]);doc.style.setProperty('--shade',palette[1])
    doc.querySelector('.tag').textContent=label
    doc.querySelector('.stack div:last-child').innerHTML=svg
    h.textContent=title
    let size=76
    h.style.fontSize=size+'px'
    while(h.offsetHeight>253||h.scrollWidth>692){
     if(--size<35)throw Error(title)
     h.style.fontSize=size+'px'
    }
   },{title,label,svg,palette:palettes[group||cat?.id||0]})
   writeFileSync('dist/previa-'+key+'.jpg',await page.screenshot({type:'jpeg',quality:88}))
  }
 }finally{await b.close()}
}
