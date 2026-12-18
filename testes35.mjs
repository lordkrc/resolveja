import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=file=>readFileSync('dist/'+file,'utf8')
const urls=new Set([...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]))
const types={}
for(const url of urls){
 const file=(new URL(url).pathname.slice(1)||'index')+'.html'
 const html=read(file)
 const blocks=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)]
 assert.equal(blocks.length,1,file)
 const schema=JSON.parse(blocks[0][1])
 assert.equal(schema.url,url)
 types[schema['@type']]=(types[schema['@type']]||0)+1
 for(const v of ['adsbygoogle.js','rel="manifest"','src="/recursos.js"','rel="canonical"'])assert.equal(html.split(v).length,2,file+' '+v)
 for(const [,path] of html.matchAll(/href="(\/[a-z0-9-]*)"/g))assert(urls.has(new URL(path,url).href),file+path)
}
console.log(urls.size, types)
