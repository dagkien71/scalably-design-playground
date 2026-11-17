const fs = require('fs')
const html = fs.readFileSync('src/cloned-pages/auth-community-project-detail.html', 'utf8')

// Find with leading <
const i = html.indexOf('<button class="itemCard')
console.log('idx', i)
if (i < 0) {
  console.log('no <button class=itemCard — try without <')
  console.log('alt', html.indexOf('button class="itemCard'))
  process.exit(0)
}

let chunk = html.slice(i, i + 20000)
chunk = chunk.replace(/srcset="[^"]*"/g, 'srcset=".."').replace(/src="[^"]*"/g, 'src=".."')

let depth = 0
const re = /<\/?button\b[^>]*>/gi
let m
while ((m = re.exec(chunk))) {
  const tag = m[0]
  const isClose = tag.startsWith('</')
  if (isClose) {
    depth--
    console.log('CLOSE d=' + depth, m.index, tag)
    if (depth === 0) {
      console.log('OUTER END', m.index + tag.length)
      console.log('--- structure (compact) ---')
      const card = chunk.slice(0, m.index + tag.length)
      const compact = card
        .replace(/<svg[\s\S]*?<\/svg>/gi, '<svg/>')
        .replace(/<img[^>]*>/gi, '<img/>')
        .replace(/>([^<]{0,40})</g, (a, t) => (t.trim() ? `>${t.trim().slice(0, 40)}<` : '><'))
      console.log(compact.slice(0, 2500))
      console.log('...')
      console.log(compact.slice(-800))
      break
    }
  } else {
    depth++
    console.log('OPEN d=' + depth, m.index, tag.slice(0, 120))
  }
}

// Simulate HTML5 parser breakage via DOMParser in happy-dom/linkedom if available
// Fallback: use regex to show what browser does - outer button closed before nested
const outerOpen = chunk.match(/^<button\b[^>]*>/)[0]
const nestedIdx = chunk.indexOf('<button', outerOpen.length)
console.log('\nnested button at', nestedIdx)
console.log('before nested (last 200):', chunk.slice(nestedIdx - 200, nestedIdx + 80).replace(/\s+/g, ' '))

// Check grid wrapper around cards
const wrapIdx = html.lastIndexOf('memberCardContainer', i)
const wrapIdx2 = html.indexOf('id="memberCardContainer"')
console.log('\nmemberCardContainer', wrapIdx2)
if (wrapIdx2 >= 0) {
  console.log(html.slice(wrapIdx2, wrapIdx2 + 300))
}

// Create New card nearby
const createIdx = html.indexOf('Create New')
console.log('\nCreate New at', createIdx)
if (createIdx > 0) console.log(html.slice(createIdx - 200, createIdx + 100).replace(/\s+/g, ' '))
