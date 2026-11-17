/**
 * HTML forbids nested <button>. Live React trees serialize with
 * <button.itemCard>...<button>More</button></button>, which the browser
 * "fixes" on innerHTML parse by closing the outer card early — More becomes
 * a sibling grid cell (solid blue column). Convert outer itemCards to divs.
 */
const fs = require('fs')
const path = require('path')

const files = [
  'auth-community-project-detail.html',
  'auth-community-project-detail-gift.html',
  'auth-community-project-detail-products.html',
  'auth-community-project-detail-crowdfunding.html',
  'auth-community-project-detail-orders.html',
  'auth-community-project-detail-members.html',
  '_live_raw/desktop/auth-community-project-detail-pass.html',
  '_live_raw/desktop/auth-community-project-detail-gift.html',
  '_live_raw/desktop/auth-community-project-detail-products.html',
  '_live_raw/desktop/auth-community-project-detail-crowdfunding.html',
  '_live_raw/desktop/auth-community-project-detail-orders.html',
  '_live_raw/desktop/auth-community-project-detail-members.html'
]

function fixHtml(html) {
  const openRe = /<button(\s+[^>]*\bclass="[^"]*\bitemCard\b[^"]*"[^>]*)>/gi
  let out = ''
  let last = 0
  let fixed = 0
  let m
  while ((m = openRe.exec(html))) {
    out += html.slice(last, m.index)
    const attrs = m[1]
    out += `<div role="button" tabindex="0"${attrs}>`
    // Find matching close, accounting for nested buttons
    let depth = 1
    let i = m.index + m[0].length
    const tagRe = /<\/?button\b[^>]*>/gi
    tagRe.lastIndex = i
    let tm
    let end = -1
    while ((tm = tagRe.exec(html))) {
      if (tm[0].startsWith('</')) {
        depth--
        if (depth === 0) {
          end = tm.index
          out += html.slice(i, end) + '</div>'
          last = tm.index + tm[0].length
          fixed++
          openRe.lastIndex = last
          break
        }
      } else {
        depth++
      }
    }
    if (end < 0) {
      // malformed — leave as-is from here
      out += html.slice(i)
      last = html.length
      break
    }
  }
  out += html.slice(last)
  return { html: out, fixed }
}

const dir = path.join(__dirname, '..', 'src', 'cloned-pages')
for (const rel of files) {
  const p = path.join(dir, rel)
  if (!fs.existsSync(p)) {
    console.log('skip missing', rel)
    continue
  }
  const raw = fs.readFileSync(p, 'utf8')
  const before = (raw.match(/<button[^>]*\bitemCard\b/g) || []).length
  const { html, fixed } = fixHtml(raw)
  const afterBtn = (html.match(/<button[^>]*\bitemCard\b/g) || []).length
  const afterDiv = (html.match(/<div[^>]*\bitemCard\b/g) || []).length
  fs.writeFileSync(p, html, 'utf8')
  console.log(rel, { before, fixed, afterBtn, afterDiv })
}
