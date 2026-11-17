/** Re-check final URLs for gap pages against test-membership (HEAD/GET after login). */
const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core')
const fs = require('fs')
const path = require('path')

const BASE = 'https://test-membership.scalably.com'
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const pagesTs = fs.readFileSync(path.join(__dirname, '../src/types/pages.ts'), 'utf8')

// Gap page ids we added (from GAP_HTML + related)
const IDS = [
  'invite-ant-item',
  'invite-ant-nft',
  'invite-ant-crowdfunding',
  'invite-lumaris-item',
  'invite-lumaris-nft',
  'invite-lumaris-crowdfunding',
  'auth-community-147-member-detail',
  'auth-community-147-nftGifting',
  'auth-community-nft-gifting',
  'auth-community-policy',
  'auth-community-onboarding',
  'auth-community-edit',
  'auth-community-request-member',
  'auth-community-members-page',
  'auth-community-campaign-management',
  'auth-dashboard-subscription',
  'auth-dashboard-feed-all',
  'auth-dashboard-direct-marketing',
  'auth-dashboard-tracking-link',
  'auth-dashboard-reviews-templates',
  'auth-dashboard-reviews-shops',
  'auth-dashboard-reviews-items',
  'auth-dashboard-reviews-campaigns',
  'auth-dashboard-reviews-articles',
  'auth-dashboard-reviews-report',
  'auth-dashboard-reviews-digital-cards',
  'auth-dm-create',
  'auth-community-review-write',
  'auth-community-review-tips',
  'auth-community-review-membership',
  'auth-community-review-item',
  'auth-community-review-campaigns',
  'auth-community-review-articles',
  'auth-community-review-search',
  'auth-transfer',
  'auth-withdraw',
  'auth-payment',
  'auth-payment-completed',
  'auth-offers',
  'auth-nft-detail'
]

function routeOf(id) {
  const re = new RegExp(`id: '${id}'[^}]*route: '([^']+)'`)
  const m = pagesTs.match(re)
  return m ? m[1] : null
}

function pathKey(url) {
  try {
    const u = new URL(url)
    return u.pathname + u.search
  } catch {
    return url
  }
}

function sameish(intended, finalUrl) {
  const a = intended.replace(/^\/en/, '').replace(/\/$/, '') || '/'
  const b = pathKey(finalUrl).replace(/^\/en/, '').replace(/\/$/, '') || '/'
  if (a === b) return 'exact'
  // query order / extra params
  const ap = a.split('?')[0]
  const bp = b.split('?')[0]
  if (ap === bp && a.includes('tab=') && b.includes(a.split('tab=')[1]?.split('&')[0] || '___')) return 'exact-tab'
  if (ap === bp) return 'same-path'
  // payment completed summary was intended as /payment/completed/summary
  if (intended.includes('/payment/completed') && b.includes('/payment/completed')) return 'same-family'
  return 'redirected'
}

;(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage()
  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(3500)

  const rows = []
  for (const id of IDS) {
    const route = routeOf(id)
    if (!route) {
      rows.push({ id, status: 'NO_ROUTE' })
      continue
    }
    const url = route.startsWith('http') ? route : BASE + route
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => null)
    await page.waitForTimeout(1800)
    const finalUrl = page.url()
    const status = sameish(route, finalUrl)
    const title = await page.title().catch(() => '')
    const bodyHint = await page
      .evaluate(() => document.body?.innerText?.replace(/\s+/g, ' ').trim().slice(0, 100) || '')
      .catch(() => '')
    rows.push({ id, route, final: pathKey(finalUrl), status, title, bodyHint })
    const mark = status.startsWith('exact') || status === 'same-path' || status === 'same-family' ? '✓' : '✗'
    console.log(`${mark} ${status.padEnd(12)} ${id}`)
    console.log(`    want ${route}`)
    console.log(`    got  ${pathKey(finalUrl)}`)
  }

  const ok = rows.filter((r) => r.status === 'exact' || r.status === 'exact-tab' || r.status === 'same-path' || r.status === 'same-family')
  const bad = rows.filter((r) => r.status === 'redirected' || r.status === 'NO_ROUTE')
  console.log('\n=== SUMMARY ===')
  console.log('OK', ok.length, '/ BAD', bad.length, '/ TOTAL', rows.length)
  if (bad.length) {
    console.log('\nRedirected / not real at that URL:')
    bad.forEach((r) => console.log('-', r.id, '→', r.final))
  }

  fs.writeFileSync(
    path.join(__dirname, '../src/cloned-pages/_live_raw/verify_gap_urls.json'),
    JSON.stringify({ at: new Date().toISOString(), ok: ok.length, bad: bad.length, rows }, null, 2)
  )
  await browser.close()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
