/** Re-crawl Create Promotion / Create Gift Event via button click (authenticated) */
const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core')
const fs = require('fs')
const path = require('path')

const BASE = 'https://test-membership.scalably.com'
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const OUT = path.join(__dirname, '..', 'src', 'cloned-pages')
const RAW = path.join(OUT, '_live_raw', 'desktop')

function sanitize(html) {
  html = html.replace(/src="\/_next\/image\?url=([^"&]+)[^"]*"/g, (_, u) => {
    let d = decodeURIComponent(u)
    if (!d.startsWith('http')) d = BASE + d
    return `src="${d}"`
  })
  return html.replace(/(["'\s,(\\])\/_next\//g, `$1${BASE}/_next/`)
}

async function waitSettled(page, ms = 3000) {
  try {
    await page.waitForLoadState('networkidle', { timeout: 15000 })
  } catch (_) {}
  await page.waitForTimeout(ms)
}

async function save(page, id) {
  const html = sanitize(await page.evaluate(() => document.body.innerHTML))
  fs.writeFileSync(path.join(OUT, `${id}.html`), html, 'utf8')
  fs.writeFileSync(path.join(RAW, `${id}.html`), html, 'utf8')
  await page.screenshot({ path: path.join(OUT, `${id}.png`), fullPage: true })
  const inputs = (html.match(/<input/g) || []).length
  console.log(`✓ ${id} ${Math.round(html.length / 1024)}KB inputs=${inputs} url=${page.url()}`)
}

;(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()

  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(4500)
  console.log('login', page.url())

  // Promotions list (ensure still good) + create
  await page.goto(`${BASE}/en/community/147?tab=promotionCode`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 5000)
  await save(page, 'auth-community-147-promotionCode')
  await page.locator('button:has-text("Create Promotion Code")').first().click()
  await page.waitForURL(/promotion-code\/create/, { timeout: 15000 }).catch(() => null)
  await waitSettled(page, 4000)
  await save(page, 'auth-community-147-promotion-create')

  // Gift Event list + create
  await page.goto(`${BASE}/en/community/147?tab=giftEvent`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 5000)
  await save(page, 'auth-community-147-giftEvent')
  await page.locator('button:has-text("Create Gift Event")').first().click()
  await page.waitForURL(/gift-event\/create/, { timeout: 15000 }).catch(() => null)
  await waitSettled(page, 4000)
  await save(page, 'auth-community-147-giftEvent-create')

  // Members list
  await page.goto(`${BASE}/en/community/147?tab=members`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 5000)
  await save(page, 'auth-community-147-members')

  await browser.close()
  console.log('done')
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
