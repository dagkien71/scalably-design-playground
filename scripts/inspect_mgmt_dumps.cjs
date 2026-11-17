const fs = require('fs')
const ids = [
  'auth-community-147-promotionCode',
  'auth-community-147-promotion-create',
  'auth-community-147-promotion-detail',
  'auth-community-147-giftEvent',
  'auth-community-147-giftEvent-create',
  'auth-community-147-giftEvent-detail',
  'auth-community-147-members',
  'auth-community-147-member-detail'
]
for (const id of ids) {
  const h = fs.readFileSync('src/cloned-pages/' + id + '.html', 'utf8')
  const markers = []
  if (/>Loading\.\.\.<\/p>/.test(h)) markers.push('LOADING')
  if (h.includes('Create Promotion Code')) markers.push('promo-cta')
  if (h.includes('Create Gift Event')) markers.push('gift-cta')
  if (h.includes('Assign Group Leader')) markers.push('members-ui')
  if (/Discount|Expiration|Promotion Code Name|Code name/i.test(h)) markers.push('promo-fields')
  if (/Gift Event Name|Event name|Select Pass|gift-event/i.test(h)) markers.push('gift-fields')
  if (h.includes('<table') || h.includes('tbody')) markers.push('table')
  if (/Edit Promotion|Promotion Detail|Edit Gift Event|Gift Event Detail/i.test(h)) markers.push('detail-ui')
  if (/fixed top-0 right-0/.test(h) && /translate-x-0|translate-x-full/.test(h)) markers.push('drawer')
  console.log(id, Math.round(h.length / 1024) + 'KB', markers.join(','))
}
