// Verificação local da versão pronta para publicar. Execute após npm run build.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
const read=name=>readFileSync('dist/'+name,'utf8')
const base='https://resolveja.krcbuilds.com.br/'
const urls=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(match=>match[1])
const pages=new Set(urls)
assert.equal(pages.size,urls.length)
assert.ok(read('robots.txt').includes('Sitemap: '+base+'sitemap.xml'))
const titles=new Set(),descriptions=new Set()
for(const file of readdirSync('dist').filter(name=>name.endsWith('.html')&&!/^(404|google[\da-f]+)\.html$/.test(name))){
 const html=read(file)
 const url=base+(file==='index.html'?'':file.slice(0,-5))
 assert.ok(pages.has(url),url)
 assert.ok(html.includes('<link rel="canonical" href="'+url+'"'),url)
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])
 assert.equal(schema.url,url)
 const title=html.match(/<title>(.*?)<\/title>/s)?.[1]
 const desc=html.match(/<meta name="description" content="([^"]+)"/)?.[1]
 assert.ok(title&&desc&&!titles.has(title)&&!descriptions.has(desc),url)
 titles.add(title)
 descriptions.add(desc)
 for(const [,href] of html.matchAll(/<a\s[^>]*?href=["']([^"']+)["']/gi)){
  const target=new URL(href,url)
  if(target.origin+'/'!==base)continue
  assert.ok(pages.has(target.origin+target.pathname),url+' → '+href)
 }
}
assert.equal(titles.size,pages.size)
console.log(pages.size,'páginas com títulos e descrições únicos, links internos diretos e URLs canônicas no sitemap.')
