const fs = require('fs')
const files = [
  'auth-community-147-promotionCode.html',
  'auth-community-147-giftEvent.html',
  'auth-community-147-members.html',
  'auth-community-147-projects.html'
]
for (const f of files) {
  const p = 'src/cloned-pages/' + f
  if (!fs.existsSync(p)) {
    console.log('missing', f)
    continue
  }
  const h = fs.readFileSync(p, 'utf8')
  console.log('\n==', f, 'len', h.length)
  const aria = [...h.matchAll(/aria-label="([^"]+)"/g)]
    .map((x) => x[1])
    .filter((t) => /Promo|Gift|Member|Project/i.test(t))
  console.log(' aria', [...new Set(aria)].slice(0, 20))
  const hrefs = [...h.matchAll(/href="([^"]+)"/g)]
    .map((x) => x[1])
    .filter((u) => /promo|gift|member|event|code|create/i.test(u) && !u.includes('_next'))
  console.log(' hrefs', [...new Set(hrefs)].slice(0, 20))
  for (const l of [
    'Create Promotion Code',
    'Create Gift Event',
    'Create Promotion',
    'Invite',
    'Add Member',
    'No data',
    'Empty'
  ]) {
    if (h.includes(l)) console.log(' has', l)
  }
  // sample buttons near Create
  const i = h.search(/Create (Promotion|Gift)/)
  if (i >= 0) console.log(' create ctx', h.slice(Math.max(0, i - 80), i + 120).replace(/\s+/g, ' '))
}
