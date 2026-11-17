/**
 * Crawl missing membership-web pages into src/cloned-pages (desktop dumps).
 */
const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core')
const fs = require('fs')
const path = require('path')

const BASE = 'https://test-membership.scalably.com'
const OUT = path.join(__dirname, '..', 'src', 'cloned-pages')
const RAW = path.join(OUT, '_live_raw', 'desktop')
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const EMAIL = 'camtu187zz@gmail.com'
const PASSWORD = 'Scablyapp123@'
const C = 147
const ANT = 'YB9MMM9VQUZH'
const LUM = 'TMCNJABURC5L'

function sanitizeHtml(html) {
  html = html.replace(/src="\/_next\/image\?url=([^"&]+)[^"]*"/g, (_, encodedUrl) => {
    let decoded = decodeURIComponent(encodedUrl)
    if (!decoded.startsWith('http')) decoded = BASE + decoded
    return `src="${decoded}"`
  })
  html = html.replace(/(["'\s,(\\])\/_next\//g, `$1${BASE}/_next/`)
  html = html.replace(/src="\/assets\//g, `src="${BASE}/assets/`)
  html = html.replace(/srcset="\/assets\//g, `srcset="${BASE}/assets/`)
  html = html.replace(/url\(\/_next\//g, `url(${BASE}/_next/`)
  html = html.replace(/url\(\/assets\//g, `url(${BASE}/assets/`)
  html = html.replace(new RegExp(`${BASE}${BASE}`, 'g'), BASE)
  return html
}

async function waitSettled(page, ms = 2800) {
  try {
    await page.waitForLoadState('networkidle', { timeout: 12000 })
  } catch (_) {}
  try {
    await page.waitForFunction(() => {
      const shimmers = document.querySelectorAll('[class*="shimmer"], [class*="Skeleton"], [class*="skeleton"]')
      return shimmers.length === 0
    }, { timeout: 6000 })
  } catch (_) {}
  await page.waitForTimeout(ms)
}

async function login(page) {
  console.log('Logging in...')
  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded', timeout: 45000 })
  await page.waitForTimeout(1200)
  await page.locator('input[name="email"]').fill(EMAIL)
  await page.locator('input[name="password"]').fill(PASSWORD)
  await Promise.all([
    page.waitForNavigation({ timeout: 25000 }).catch(() => null),
    page.locator('button[type="submit"]').click()
  ])
  await page.waitForTimeout(3500)
  console.log('After login:', page.url())
}

async function dump(page, id, note = '') {
  fs.mkdirSync(RAW, { recursive: true })
  let html = await page.evaluate(() => document.body.innerHTML)
  html = sanitizeHtml(html)
  const finalUrl = page.url()
  const isLogin = /\/login/.test(finalUrl)
  const kb = Math.round(html.length / 1024)
  fs.writeFileSync(path.join(RAW, `${id}.html`), html, 'utf8')
  fs.writeFileSync(path.join(OUT, `${id}.html`), html, 'utf8')
  await page.screenshot({ path: path.join(RAW, `${id}.png`), fullPage: true }).catch(() => {})
  await page.screenshot({ path: path.join(OUT, `${id}.png`), fullPage: true }).catch(() => {})
  const flag = isLogin ? '⚠ LOGIN' : kb < 8 ? '⚠ TINY' : '✓'
  console.log(`  ${flag} ${id}  ${kb}KB  ${finalUrl}  ${note}`)
  return { html, url: finalUrl, kb, isLogin }
}

async function gotoDump(page, id, url, note = '') {
  console.log(`→ ${id}`)
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 })
    await waitSettled(page)
    return dump(page, id, note)
  } catch (e) {
    console.log(`  ✗ ${id}`, e.message)
    return null
  }
}

const STATIC_JOBS = [
  // Money / wallet flows
  ['auth-transfer', `${BASE}/en/transfer`],
  ['auth-withdraw', `${BASE}/en/withdraw`],
  ['auth-payment', `${BASE}/en/payment`],
  ['auth-payment-completed', `${BASE}/en/payment/completed`],
  ['auth-offers', `${BASE}/en/offers`],
  ['auth-create-scalably', `${BASE}/en/create-scalably`],
  ['auth-blue-badge-success', `${BASE}/en/blue-badge/success`],
  ['auth-scalably-credit-success', `${BASE}/en/scalably-credit/success`],

  // Community tabs / pages
  ['auth-community-147-crowdfunding', `${BASE}/en/community/${C}?tab=crowdfunding`],
  ['auth-community-147-nftGifting', `${BASE}/en/community/${C}?tab=nftGifting`],
  ['auth-community-nft-gifting', `${BASE}/en/community/${C}/nft-gifting`],
  ['auth-community-policy', `${BASE}/en/community/${C}/policy`],
  ['auth-community-onboarding', `${BASE}/en/community/${C}/onboarding`],
  ['auth-community-edit', `${BASE}/en/community/${C}/edit`],
  ['auth-community-request-member', `${BASE}/en/community/${C}/request-member`],
  ['auth-community-members-page', `${BASE}/en/community/${C}/members`],
  ['auth-community-campaign-management', `${BASE}/en/community/${C}/campaign-management`],

  // Dashboard extras
  ['auth-dashboard-subscription', `${BASE}/en/community/${C}/dashboard/subscription`],
  ['auth-dashboard-feed-all', `${BASE}/en/community/${C}/dashboard/feed-all`],
  ['auth-dashboard-direct-marketing', `${BASE}/en/community/${C}/dashboard?tab=direct-marketing`],
  ['auth-dashboard-tracking-link', `${BASE}/en/community/${C}/dashboard?tab=tracking-link`],
  ['auth-dashboard-reviews-templates', `${BASE}/en/community/${C}/dashboard/reviews/templates`],
  ['auth-dashboard-reviews-shops', `${BASE}/en/community/${C}/dashboard/reviews/shops`],
  ['auth-dashboard-reviews-items', `${BASE}/en/community/${C}/dashboard/reviews/items`],
  ['auth-dashboard-reviews-campaigns', `${BASE}/en/community/${C}/dashboard/reviews/campaigns`],
  ['auth-dashboard-reviews-articles', `${BASE}/en/community/${C}/dashboard/reviews/articles`],
  ['auth-dashboard-reviews-report', `${BASE}/en/community/${C}/dashboard/reviews/report`],
  ['auth-dashboard-reviews-digital-cards', `${BASE}/en/community/${C}/dashboard/reviews/digital-cards`],

  // Direct marketing
  ['auth-dm-create', `${BASE}/en/community/${C}/direct-marketing/create`],

  // Review extras
  ['auth-community-review-write', `${BASE}/en/community/${C}/review/write-review`],
  ['auth-community-review-tips', `${BASE}/en/community/${C}/review/tips`],
  ['auth-community-review-membership', `${BASE}/en/community/${C}/review/membership`],
  ['auth-community-review-item', `${BASE}/en/community/${C}/review/item`],
  ['auth-community-review-campaigns', `${BASE}/en/community/${C}/review/campaigns`],
  ['auth-community-review-articles', `${BASE}/en/community/${C}/review/articles`],
  ['auth-community-review-search', `${BASE}/en/community/${C}/review/search`],

  // Invite variants
  ['invite-ant-item', `${BASE}/en/invites/${ANT}/item`],
  ['invite-ant-crowdfunding', `${BASE}/en/invites/${ANT}/crowdfunding`],
  ['invite-ant-nft', `${BASE}/en/invites/${ANT}/nft`],
  ['invite-lumaris-item', `${BASE}/en/invites/${LUM}/item`],
  ['invite-lumaris-crowdfunding', `${BASE}/en/invites/${LUM}/crowdfunding`],
  ['invite-lumaris-nft', `${BASE}/en/invites/${LUM}/nft`],

  // NFT
  ['auth-nft-placeholder', `${BASE}/en/nft/1`]
]

;(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  await login(page)

  const results = []
  for (const [id, url] of STATIC_JOBS) {
    const r = await gotoDump(page, id, url)
    if (r) results.push({ id, ...r })
  }

  // Discover checkout order detail + tracking-link detail from live lists
  console.log('→ discover order detail')
  await page.goto(`${BASE}/en/community/${C}/dashboard/order`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 3500)
  const orderHref = await page.evaluate(() => {
    const a = [...document.querySelectorAll('a[href*="/checkout/order/"], a[href*="/order/"]')].find((el) =>
      /\/(checkout\/)?order\/\d+/.test(el.getAttribute('href') || '')
    )
    return a ? a.getAttribute('href') : null
  })
  if (orderHref) {
    const abs = orderHref.startsWith('http') ? orderHref : BASE + orderHref.replace(/^\/en/, '/en').replace(/^(?!\/en)/, (m) => (orderHref.startsWith('/en') ? '' : '') || (orderHref.startsWith('/') ? '' : '/'))
    let url = orderHref
    if (!url.startsWith('http')) url = BASE + (url.startsWith('/en') ? url : url.startsWith('/') ? '/en' + url.replace(/^\/en/, '') : '/' + url)
    // normalize
    if (!orderHref.startsWith('http')) {
      url = orderHref.startsWith('/en') ? BASE + orderHref : BASE + '/en' + (orderHref.startsWith('/') ? orderHref : '/' + orderHref)
      // if already /community/... without /en
      if (orderHref.startsWith('/community')) url = BASE + '/en' + orderHref
      if (orderHref.startsWith('/en/')) url = BASE + orderHref
    } else url = orderHref
    await gotoDump(page, 'auth-checkout-order-detail', url, 'discovered')
  } else {
    console.log('  (no order link found)')
  }

  // Discover DM campaign detail if list has rows
  console.log('→ discover DM / tracking link')
  await page.goto(`${BASE}/en/community/${C}/dashboard?tab=direct-marketing`, {
    waitUntil: 'domcontentloaded'
  })
  await waitSettled(page, 3500)
  const dmHref = await page.evaluate(() => {
    const a = [...document.querySelectorAll('a[href*="/direct-marketing/"]')].find((el) => {
      const h = el.getAttribute('href') || ''
      return /\/direct-marketing\/\d+/.test(h) || /\/direct-marketing\/[^/]+\/edit/.test(h)
    })
    return a ? a.getAttribute('href') : null
  })
  if (dmHref) {
    let url = dmHref
    if (!url.startsWith('http')) url = BASE + (url.startsWith('/en') ? url : '/en' + (url.startsWith('/') ? url : '/' + url))
    if (dmHref.startsWith('/community')) url = BASE + '/en' + dmHref
    await gotoDump(page, 'auth-dm-detail', url, 'discovered')
  } else {
    console.log('  (no DM detail link)')
  }

  await page.goto(`${BASE}/en/community/${C}/dashboard?tab=tracking-link`, {
    waitUntil: 'domcontentloaded'
  })
  await waitSettled(page, 3500)
  const tlHref = await page.evaluate(() => {
    const a = [...document.querySelectorAll('a[href*="/tracking-link/"]')].find((el) =>
      /\/tracking-link\/\d+/.test(el.getAttribute('href') || '')
    )
    return a ? a.getAttribute('href') : null
  })
  if (tlHref) {
    let url = tlHref
    if (!url.startsWith('http')) {
      url = tlHref.startsWith('/en')
        ? BASE + tlHref
        : tlHref.startsWith('/community')
          ? BASE + '/en' + tlHref
          : BASE + '/en' + (tlHref.startsWith('/') ? tlHref : '/' + tlHref)
    }
    await gotoDump(page, 'auth-tracking-link-detail', url, 'discovered')
  } else {
    console.log('  (no tracking-link detail)')
  }

  // Member detail from members tab if unwired dump stale — re-crawl first member link
  await page.goto(`${BASE}/en/community/${C}?tab=members`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 3000)
  const memHref = await page.evaluate(() => {
    const a = [...document.querySelectorAll('a[href*="/member/"]')].find((el) =>
      /\/member\/\d+/.test(el.getAttribute('href') || '')
    )
    return a ? a.getAttribute('href') : null
  })
  if (memHref) {
    let url = memHref.startsWith('http')
      ? memHref
      : memHref.startsWith('/en')
        ? BASE + memHref
        : BASE + '/en' + (memHref.startsWith('/') ? memHref : '/' + memHref)
    if (memHref.startsWith('/community')) url = BASE + '/en' + memHref
    await gotoDump(page, 'auth-community-147-member-detail', url, 'discovered')
  }

  fs.writeFileSync(
    path.join(OUT, '_live_raw', 'crawl_missing_gap_meta.json'),
    JSON.stringify(
      {
        at: new Date().toISOString(),
        count: results.length,
        results: results.map((r) => ({ id: r.id, kb: r.kb, url: r.url, isLogin: r.isLogin }))
      },
      null,
      2
    )
  )

  await browser.close()
  console.log('\nDone. crawled', results.length, 'static + discoveries')
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
