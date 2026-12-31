import {glyph} from './icones.mjs'
import {cobertura} from './casos.mjs'
import {dicas} from './guias58.mjs'
import {categories} from './categorias.mjs'
import {posts} from './tutoriais.mjs'
import {exemplos} from './guias63.mjs'
import {data,slug,documentos} from './catalogo.mjs'
export function publicar({host,write,css,logo,footer,link}){
 const topics=['Trabalho e RH','PDF','Imagens','Finanças e cálculos','Utilidades','Documentos']
 const topic=i=>documentos.includes(i)?5:[34,35,36,46,50,51,58,59,60,61].includes(i)?0:[10,12].includes(i)?1:[2,6].includes(i)?2:[53,55,25,31,32,48].includes(i)?3:4
 const cards=posts.map(([i,key,title])=>`<a data-topic="${topic(i)}" href="/${key}">${glyph(data[i][1])}<small>${data[i][2]}</small><strong>${title}&nbsp;→</strong></a>`).join('')
 const filters=`<div id="guideSearch" hidden><label>Buscar nos tutoriais<input type="search" placeholder="Ex. folgas, Wi-Fi, PDF" autocomplete="off"></label><label>Assunto<select><option value="">Todos os assuntos</option>${topics.map((name,i)=>'<option value="'+i+'">'+name+'</option>').join('')}</select></label><button type="button">Limpar</button></div><p role="status" id="guideCount"></p>`
 function page(key,title,desc,body){
 write(key+'.html',`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${key==="categoria-documentos"?"Modelos de documentos grátis em PDF e Word":key.startsWith("categoria-")?"Ferramentas online de "+title:key==="tutoriais"?"Tutoriais de ferramentas online":title} | ResolveJá</title><meta name="description" content="${desc}"><link rel="canonical" href="${host}/${key}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${host}/${key}"><meta property="og:type" content="${posts.some(p=>p[1]===key)?'article':'website'}"><link rel="icon" href="/favicon.svg">${css}</head><body><script>document.body.className=localStorage.theme||''</script><header><nav>${logo}<a href="/">Ferramentas</a></nav></header><main class="reading"><a href="${(key==='tutoriais'||key.startsWith('categoria-'))?'/':'/tutoriais'}">← ${(key==='tutoriais'||key.startsWith('categoria-'))?'Início':'Todos os tutoriais'}</a><h1>${title}</h1><p>${desc}</p>${body}</main>${footer}</body></html>`)
 }
 categories(page)
 page('tutoriais','Tutoriais do ResolveJá','Encontre exemplos de cálculos, escalas, imagens e documentos. Cada guia leva à ferramenta para praticar.',filters+'<div class="postList">'+cards+'</div>')
 for(const [i,key,title,desc,h1,p1,h2,p2,h3,p3,q,a,related,url,source] of posts){
 const next=posts.filter(([j])=>i!==j&&(related.includes(j)||topic(i)===topic(j)))
  .sort(([a],[b])=>Number(related.includes(b))-Number(related.includes(a))).slice(0,2)
 const more=next.length?'<h2>Continue lendo</h2>'+next.map(([,k,t])=>'<a class="guideLink" href="/'+k+'">'+t+' →</a>').join(''):''
 const exemplo=exemplos[i]?`<aside class="exemplo63"><div><b>${i===74?'Lista de conferência':i===62?'Exemplo de jornada':'Exemplo para adaptar'}</b><button type="button" hidden>Copiar exemplo</button></div><p>${exemplos[i]}</p><small role="status"></small></aside>`:''
 const blocks=[[h1,p1],[h2,p2],[h3,p3]]
 if(dicas[i])blocks.push(dicas[i])
 blocks.push([q,a])
 page(key,title,desc,`${exemplo?'<div class="volta63"><a href="/categoria-documentos">Todos os modelos</a></div>':''}<a class="goTool" href="/${slug(i)}">Abrir ${data[i][2]} →</a>${blocks.map(([h,p],j)=>'<h2>'+h+'</h2><p>'+p+'</p>'+(j===1?exemplo:'')+(i===58&&j===1?cobertura:'')).join('')}${url?'<p>Referência · <a href="'+url+'">'+source+'</a></p>':''}<h2>Ferramentas relacionadas</h2><div class="quick">${(exemplo?related:[i,...related]).map(link).join('')}</div>${more}`)
 }
}
