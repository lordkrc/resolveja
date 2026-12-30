import {createServer} from 'node:http'
import {existsSync,createReadStream,readFileSync} from 'node:fs'
import {extname} from 'node:path'
const redirects=new Map(readFileSync('dist/_redirects','utf8').trim().split('\n').map(line=>line.split(' ')))
createServer((req,res)=>{
 const target=redirects.get(req.url.split('?')[0])
 if(target){res.writeHead(301,{Location:target});res.end();return}
 let name=req.url.split('?')[0].slice(1)||'index.html'
 if(!extname(name))name+='.html'
 if(!/^[\w.-]+\.[\w]+$/.test(name)||!existsSync('dist/'+name)){res.statusCode=404;name='404.html'}
 const types={webmanifest:'application/manifest+json',html:'text/html;charset=utf-8',css:'text/css',js:'text/javascript',mjs:'text/javascript',svg:'image/svg+xml',webp:'image/webp',png:'image/png',woff2:'font/woff2',xml:'application/xml'}
 res.setHeader('Content-Type',types[extname(name).slice(1)]||'application/octet-stream')
 createReadStream('dist/'+name).pipe(res)
}).listen(Number(process.env.PORT)||4182,'127.0.0.1')
