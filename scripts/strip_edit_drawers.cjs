/** Remove off-canvas Edit Project drawers from project-detail dumps */
const fs = require('fs')
const path = require('path')

const files = [
  'auth-community-project-detail.html',
  'auth-community-project-detail-gift.html',
  'auth-community-project-detail-products.html',
  'auth-community-project-detail-crowdfunding.html',
  'auth-community-project-detail-orders.html',
  'auth-community-project-detail-members.html'
]

function stripDrawers(html) {
  // Match fixed right drawers that contain "Edit Project"
  // Pattern: <div class="fixed top-0 right-0 ... translate-x-full ..."> ... Edit Project ... </div>
  let removed = 0
  const marker = 'fixed top-0 right-0 bg-white w-full max-w-[500px]'
  let idx = 0
  while ((idx = html.indexOf(marker, idx)) !== -1) {
    // walk back to opening <div
    let start = html.lastIndexOf('<div', idx)
    if (start < 0) break
    // find matching close by depth
    let depth = 0
    let i = start
    let end = -1
    while (i < html.length) {
      if (html.startsWith('<div', i)) {
        // self-check: ensure it's a tag open
        const next = html[i + 4]
        if (next === ' ' || next === '>' || next === '\n') {
          depth++
          i = html.indexOf('>', i) + 1
          continue
        }
      }
      if (html.startsWith('</div>', i)) {
        depth--
        i += 6
        if (depth === 0) {
          end = i
          break
        }
        continue
      }
      i++
    }
    if (end < 0) break
    const chunk = html.slice(start, end)
    if (/Edit Project/i.test(chunk)) {
      html = html.slice(0, start) + html.slice(end)
      removed++
      // don't advance idx — content shifted
      continue
    }
    idx = end
  }
  return { html, removed }
}

const dir = path.join(__dirname, '..', 'src', 'cloned-pages')
for (const rel of files) {
  const p = path.join(dir, rel)
  if (!fs.existsSync(p)) continue
  const raw = fs.readFileSync(p, 'utf8')
  const { html, removed } = stripDrawers(raw)
  fs.writeFileSync(p, html, 'utf8')
  console.log(rel, 'removed drawers', removed, 'len', raw.length, '->', html.length)
}
