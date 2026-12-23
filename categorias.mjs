import {data,slug,financas,order} from './catalogo.mjs'
import {posts} from './tutoriais.mjs'
export const sections=[
 ['imagens','Imagens','Ajuste o tamanho, a orientação e o formato das fotos. Para enviar um documento, confira primeiro as dimensões pedidas e depois o limite em KB.'],
 ['pdf','PDF','Organize documentos, extraia páginas ou prepare uma cópia para compartilhar. Guarde o original antes de editar um PDF assinado.'],
 ['texto','Texto','Revise listas e padronize textos. Comece pelos espaços em branco antes de remover linhas repetidas ou organizar nomes.'],
 ['utilidades','Utilidades','Crie códigos, links e documentos para o dia a dia. Use dados de teste para conferir o resultado antes de compartilhar.'],
 ['calculadoras','Calculadoras','Compare preços, planeje viagens e confira contas. Verifique as unidades dos campos, principalmente ao misturar horas, dias e meses.'],
 ['financas-e-trabalho','Finanças e Trabalho','Confira parcelas do salário e simule investimentos. Compare prazos e taxas na mesma unidade e confirme os valores nos documentos oficiais.']
].map(([key,title,desc],i)=>({key:'categoria-'+key,title,desc,ids:order.filter(j=>i===5?financas.has(j):+data[j][0]===i+1)}))
export const directory='<div class="quick directory">'+sections.map(s=>'<a href="/'+s.key+'">'+s.title+'</a>').join('')+'</div>'
export function categories(page){
 for(const {key,title,desc,ids} of sections){
 const guides=posts.filter(([i])=>ids.includes(i))
 page(key,title,desc,'<div class="postList">'+ids.map(i=>'<a href="/'+slug(i)+'"><strong>'+data[i][2]+'</strong><span>'+data[i][3]+'</span></a>').join('')+'</div>'+(guides.length?'<h2>Guias práticos</h2>'+guides.map(([,k,t])=>'<a class="guideLink" href="/'+k+'">'+t+' →</a>').join(''):'')+'<h2>Explore outras categorias</h2>'+directory)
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
