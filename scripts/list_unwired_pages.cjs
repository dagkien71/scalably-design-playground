const fs = require('fs')
const path = require('path')
const dir = 'src/cloned-pages'
const pages = fs.readFileSync('src/types/pages.ts', 'utf8')
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.html'))
const missing = []
for (const f of files) {
  const id = f.replace(/\.html$/, '').replace(/-mobile$/, '')
  const wired = pages.includes(`'${id}'`) || pages.includes(`"${id}"`)
  const sz = Math.round(fs.statSync(path.join(dir, f)).size / 1024)
  if (!wired) missing.push({ f, sz, id })
}
console.log('html dumps', files.length)
console.log('unwired', missing.length)
missing
  .sort((a, b) => b.sz - a.sz)
  .forEach((x) => console.log(x.sz + 'KB', x.f))
