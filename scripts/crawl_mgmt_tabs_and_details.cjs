/**
 * Recrawl community management tabs + create/detail pages:
 * Promotions, Gift Event, Members (+ Create Promotion / Create Gift Event / row details)
 */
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

async function save(page, id, note = '') {
  // wait until not stuck on Loading... when possible
  try {
    await page.waitForFunction(
      () => !document.body.innerText.includes('Loading...') || document.body.innerText.length > 5000,
      { timeout: 12000 }
    )
  } catch (_) {}
  await page.waitForTimeout(1500)
  const html = sanitize(await page.evaluate(() => document.body.innerHTML))
  fs.writeFileSync(path.join(OUT, `${id}.html`), html, 'utf8')
  fs.writeFileSync(path.join(RAW, `${id}.html`), html, 'utf8')
  await page.screenshot({ path: path.join(OUT, `${id}.png`), fullPage: true })
  await page.screenshot({ path: path.join(RAW, `${id}.png`), fullPage: true })
  const hasLoading = html.includes('>Loading...</p>') || /<p[^>]*>Loading\.\.\.<\/p>/.test(html)
  console.log(`  ✓ ${id}  ${Math.round(html.length / 1024)}KB  loadingStuck=${hasLoading}  ${note}  ${page.url()}`)
  return { id, url: page.url(), bytes: html.length, hasLoading, note }
}

;(async () => {
  fs.mkdirSync(RAW, { recursive: true })
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()

  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(4000)
  console.log('logged in', page.url())

  const results = []

  // --- Tab list pages ---
  const tabs = [
    { id: 'auth-community-147-promotionCode', url: `${BASE}/en/community/147?tab=promotionCode` },
    { id: 'auth-community-147-giftEvent', url: `${BASE}/en/community/147?tab=giftEvent` },
    { id: 'auth-community-147-members', url: `${BASE}/en/community/147?tab=members` }
  ]
  for (const t of tabs) {
    console.log('\n→', t.id)
    await page.goto(t.url, { waitUntil: 'domcontentloaded', timeout: 45000 })
    await waitSettled(page, 5000)
    // Extra wait for tables
    await page.waitForTimeout(2000)
    results.push(await save(page, t.id, 'tab list'))
  }

  // --- Create Promotion Code ---
  console.log('\n→ Create Promotion Code')
  await page.goto(`${BASE}/en/community/147?tab=promotionCode`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 4000)
  const createPromo = page.locator('button:has-text("Create Promotion Code")').first()
  if (await createPromo.count()) {
    await createPromo.click()
    await waitSettled(page, 4000)
    results.push(await save(page, 'auth-community-147-promotion-create', 'create promo'))
  } else {
    console.log('  ! Create Promotion Code button not found')
  }

  // --- Promotion row detail (first row / card if any) ---
  console.log('\n→ Promotion detail (first row)')
  await page.goto(`${BASE}/en/community/147?tab=promotionCode`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 5000)
  // try common row click targets
  const promoRow = page.locator('table tbody tr, [class*="promotion"] a, button:has-text("Edit"), td').first()
  const promoRows = page.locator('table tbody tr')
  const promoCount = await promoRows.count()
  console.log('  promo rows', promoCount)
  if (promoCount > 0) {
    await promoRows.first().click()
    await waitSettled(page, 4000)
    if (!page.url().includes('tab=promotionCode') || page.url().includes('/promotion')) {
      results.push(await save(page, 'auth-community-147-promotion-detail', 'promo detail'))
    } else {
      // maybe opened drawer — still dump
      results.push(await save(page, 'auth-community-147-promotion-detail', 'promo detail/drawer'))
    }
  }

  // --- Create Gift Event ---
  console.log('\n→ Create Gift Event')
  await page.goto(`${BASE}/en/community/147?tab=giftEvent`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 4000)
  const createGift = page.locator('button:has-text("Create Gift Event")').first()
  if (await createGift.count()) {
    await createGift.click()
    await waitSettled(page, 4000)
    results.push(await save(page, 'auth-community-147-giftEvent-create', 'create gift event'))
  } else {
    console.log('  ! Create Gift Event button not found')
  }

  // --- Gift Event row detail ---
  console.log('\n→ Gift Event detail (first row)')
  await page.goto(`${BASE}/en/community/147?tab=giftEvent`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 5000)
  const giftRows = page.locator('table tbody tr')
  const giftCount = await giftRows.count()
  console.log('  gift rows', giftCount)
  if (giftCount > 0) {
    await giftRows.first().click()
    await waitSettled(page, 4000)
    results.push(await save(page, 'auth-community-147-giftEvent-detail', 'gift event detail'))
  }

  // --- Member detail (click first member card / row) ---
  console.log('\n→ Member detail')
  await page.goto(`${BASE}/en/community/147?tab=members`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 5000)
  // member cards often clickable
  const memberClick = page.locator('a[href*="/member"], a[href*="/profile"], [class*="member"] a').first()
  if (await memberClick.count()) {
    const href = await memberClick.getAttribute('href')
    console.log('  member href', href)
    await memberClick.click()
    await waitSettled(page, 4000)
    results.push(await save(page, 'auth-community-147-member-detail', 'member detail'))
  } else {
    // try clicking a member name / avatar in list
    const nameBtn = page.locator('text=@camtu187').first()
    if (await nameBtn.count()) {
      await nameBtn.click()
      await waitSettled(page, 4000)
      results.push(await save(page, 'auth-community-147-member-detail', 'member detail via @'))
    } else {
      console.log('  ! no member detail target')
    }
  }

  fs.writeFileSync(
    path.join(OUT, '_live_raw', 'mgmt_tabs_crawl_meta.json'),
    JSON.stringify({ at: new Date().toISOString(), results }, null, 2)
  )
  await browser.close()
  console.log('\nDone', results.length, 'pages')
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
