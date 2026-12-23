import {categories} from './categorias.mjs'
import {posts} from './tutoriais.mjs'
import {data,slug} from './catalogo.mjs'
export function publicar({host,write,css,logo,footer,link}){
 const cards=posts.map(([i,key,title])=>`<a href="/${key}"><small>${data[i][2]}</small><strong>${title}&nbsp;→</strong></a>`).join('')
 function page(key,title,desc,body){
 write(key+'.html',`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${key.startsWith("categoria-")?"Ferramentas online de "+title:key==="tutoriais"?"Tutoriais de ferramentas online":title} | ResolveJá</title><meta name="description" content="${desc}"><link rel="canonical" href="${host}/${key}"><link rel="icon" href="/favicon.svg">${css}</head><body><script>document.body.className=localStorage.theme||''</script><header><nav>${logo}<a href="/">Ferramentas</a></nav></header><main class="reading"><a href="${(key==='tutoriais'||key.startsWith('categoria-'))?'/':'/tutoriais'}">← ${(key==='tutoriais'||key.startsWith('categoria-'))?'Início':'Todos os tutoriais'}</a><h1>${title}</h1><p>${desc}</p>${body}</main>${footer}</body></html>`)
 }
 categories(page)
 page('tutoriais','Tutoriais do ResolveJá','Escolha uma tarefa para ver exemplos e abrir a ferramenta correspondente.','<div class="postList">'+cards+'</div>')
 for(const [i,key,title,desc,h1,p1,h2,p2,h3,p3,q,a,related,url,source] of posts){
 page(key,title,desc,`<a class="goTool" href="/${slug(i)}">Abrir ${data[i][2]} →</a>${[[h1,p1],[h2,p2],[h3,p3],[q,a]].map(([h,p])=>'<h2>'+h+'</h2><p>'+p+'</p>').join('')}${url?'<p>Referência · <a href="'+url+'">'+source+'</a></p>':''}<h2>Ferramentas relacionadas</h2><div class="quick">${[i,...related].map(link).join('')}</div>`)
 }
}
