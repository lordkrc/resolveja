import {data,documentos,slug,categoryOrder,categoryIcons,order,cats} from './catalogo.mjs'
import {posts} from './tutoriais.mjs'
import {glyph} from './icones.mjs'
const groups=[
 ['imagens','Imagens','Ajuste o tamanho, a orientação e o formato das fotos. Para enviar um documento, confira primeiro as dimensões pedidas e depois o limite em KB.'],
 ['pdf','PDF','Organize documentos, extraia páginas ou prepare uma cópia para compartilhar. Guarde o original antes de editar um PDF assinado.'],
 ['trabalho-e-rh','Trabalho e RH','Monte escalas, registre o ponto e confira o banco de horas. Para simular pagamentos e benefícios, consulte também o contracheque e o acordo da sua categoria.'],
 ['utilidades','Utilidades','Organize textos e listas ou crie códigos, links e documentos para o dia a dia. Use dados de teste para conferir o resultado antes de compartilhar.'],
 ['calculadoras','Calculadoras','Compare preços, planeje viagens e confira contas. Verifique as unidades dos campos, principalmente ao misturar horas, dias e meses.'],
 ['financas','Finanças','Simule financiamentos, câmbio e investimentos. Compare prazos e taxas na mesma unidade e confirme os valores nos documentos oficiais.'],
 ['documentos','Documentos','Escolha um dos 16 modelos. Preencha no navegador, confira a prévia e baixe em PDF ou Word. Também é possível imprimir em branco.']
]
export const sections=categoryOrder.map(id=>{
 const [key,,desc]=groups[id-1]
 return {id,key:'categoria-'+key,title:cats[id],desc,icon:categoryIcons[id],ids:id===7?documentos:order.filter(j=>+data[j][0]===id)}
})
export const directory='<div class="quick directory">'+sections.map(s=>'<a href="/'+s.key+'">'+glyph(s.icon)+s.title+'</a>').join('')+'</div>'
export function categories(page){
 for(const {key,title,desc,ids} of sections){
 const guides=posts.filter(([i])=>ids.includes(i))
 page(key,key==="categoria-documentos"?"Modelos de documentos":title,desc,'<div class="postList">'+ids.map(i=>'<a href="/'+slug(i)+'">'+glyph(data[i][1])+'<strong>'+data[i][2]+'</strong><span>'+data[i][3]+'</span></a>').join('')+'</div>'+(guides.length?'<h2>Guias práticos</h2>'+guides.map(([,k,t])=>'<a class="guideLink" href="/'+k+'">'+t+' →</a>').join(''):'')+'<h2>Explore outras categorias</h2>'+directory)
 }
}
export function structured(html,url,host){
 const key=url.slice(host.length+1)
 const i=data.findIndex((_,j)=>slug(j)===key)
 const section=sections.find(s=>s.key===key)
 const post=posts.find(p=>p[1]===key)
 const title=html.match(/<title>(.*?)<\/title>/s)[1].split(' | ')[0]
 const node={'@context':'https://schema.org','@type':!key?'WebSite':post?'Article':section||key==='tutoriais'?'CollectionPage':i>=0||key==='sorteio'?'WebApplication':'WebPage',url,name:key?title:'ResolveJá',inLanguage:'pt-BR'}
 node.description=html.match(/<meta name="description" content="([^"]+)"/)?.[1]
 if(key)node.isPartOf={'@type':'WebSite',name:'ResolveJá',url:host+'/'}
 if(key==='tutoriais')node.mainEntity={'@type':'ItemList',itemListElement:posts.map((p,n)=>({'@type':'ListItem',position:n+1,name:p[2],url:host+'/'+p[1]}))}
 if(post)Object.assign(node,{headline:post[2],description:post[3],mainEntityOfPage:url,about:{'@type':'WebApplication',name:data[post[0]][2],url:host+'/'+slug(post[0])},author:{'@type':'Organization',name:'ResolveJá',url:host+'/'}})
 if(node['@type']==='WebApplication')Object.assign(node,{applicationCategory:'UtilitiesApplication',operatingSystem:'Web',offers:{'@type':'Offer',price:'0',priceCurrency:'BRL'}})
 if(section)node.mainEntity={'@type':'ItemList',itemListElement:section.ids.map((j,n)=>({'@type':'ListItem',position:n+1,name:data[j][2],url:host+'/'+slug(j)}))}
 return html.replace(/<script type="application\/ld\+json">.*?<\/script>/gs,'').replace('</head>','<script type="application/ld+json">'+JSON.stringify(node)+'</script></head>')
}
