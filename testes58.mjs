import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {posts} from './tutoriais.mjs'
import {slug} from './catalogo.mjs'

const read = key => readFileSync('dist/' + key + '.html', 'utf8')
const hub = read('tutoriais')
assert.equal(new Set(posts.map(p => p[1])).size, posts.length)
for (const [i,key] of posts) {
  const link = 'href="/' + key + '"'
  assert.ok(hub.includes(link), 'Central → ' + key)
  assert.ok(read(slug(i)).includes(link), slug(i) + ' → ' + key)
  const page = read(key)
  assert.ok(page.includes('class="goTool" href="/' + slug(i) + '"'), key + ' → ' + slug(i))
  assert.ok(page.includes('href="/tutoriais"'), key + ' → central')
}
console.log(posts.length + ' tutoriais e links conferidos')
