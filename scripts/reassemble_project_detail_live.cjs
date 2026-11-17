/** Reassemble auth-community-project-detail.html from 6 live tab dumps (fresh pass tab). */
const fs = require('fs')
const path = require('path')

const RAW = path.join(__dirname, '..', 'src', 'cloned-pages', '_live_raw', 'desktop')
const OUT = path.join(__dirname, '..', 'src', 'cloned-pages', 'auth-community-project-detail.html')

const labels = ['pass', 'gift', 'products', 'crowdfunding', 'orders', 'members']
const files = labels.map((l) => path.join(RAW, `auth-community-project-detail-${l}.html`))

for (const f of files) {
  if (!fs.existsSync(f)) {
    console.error('Missing', f)
    process.exit(1)
  }
}

const htmlPass = fs.readFileSync(files[0], 'utf8')
const markerEnd = htmlPass.indexOf('<div id="scalably-mobile-bottom-menu"')
const markerPortal = htmlPass.indexOf('<div id="portal"')
const cutEnd = markerEnd !== -1 ? markerEnd : markerPortal !== -1 ? markerPortal : htmlPass.length

let headEnd = htmlPass.indexOf('<div class="pt-3">')
if (headEnd === -1) headEnd = htmlPass.indexOf('id="container"')
if (headEnd === -1) {
  fs.copyFileSync(files[0], OUT)
  console.warn('Fallback: pass tab only')
  process.exit(0)
}

const afterPt3 = htmlPass.indexOf('</div></div></div></div>', headEnd)
const headAndNav =
  afterPt3 !== -1
    ? htmlPass.substring(0, afterPt3 + '</div></div></div></div>'.length)
    : htmlPass.substring(0, headEnd)
const tail = htmlPass.substring(cutEnd)

function extractTabBody(raw) {
  let start = raw.indexOf('<div class="pt-3">')
  if (start === -1) start = raw.indexOf('id="container"')
  if (start === -1) return ''
  const after = raw.indexOf('</div></div></div></div>', start)
  let bodyStart = after !== -1 ? after + '</div></div></div></div>'.length : start
  let end = raw.indexOf('<div id="scalably-mobile-bottom-menu"')
  if (end === -1) end = raw.indexOf('<div id="portal"')
  if (end === -1) end = raw.length
  let content = raw.substring(bodyStart, end).trim()
  for (let i = 0; i < 4; i++) {
    if (content.endsWith('</div>')) content = content.slice(0, -6).trim()
  }
  return content
}

const panes = labels.map((l, i) => {
  const body = extractTabBody(fs.readFileSync(files[i], 'utf8'))
  const display = i === 0 ? '' : ' style="display: none;"'
  return `<div id="tab-content-${l}" class="project-tab-pane"${display}>\n${body}\n</div>`
})

const full = `${headAndNav}\n<div id="project-live-tabs-wrapper" class="w-full" data-live-assembled="true">\n${panes.join('\n')}\n</div>\n${tail}`
fs.writeFileSync(OUT, full, 'utf8')
console.log('Reassembled', OUT, Math.round(full.length / 1024) + 'KB')
console.log('Pass tab has itemCard?', /itemCard/.test(panes[0]), 'count', (panes[0].match(/itemCard/g) || []).length)
