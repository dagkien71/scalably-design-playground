/** Click into promotion / gift-event / member row details more carefully */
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
    await page.waitForLoadState('networkidle', { timeout: 12000 })
  } catch (_) {}
  await page.waitForTimeout(ms)
}

async function save(page, id, note) {
  const html = sanitize(await page.evaluate(() => document.body.innerHTML))
  fs.writeFileSync(path.join(OUT, `${id}.html`), html, 'utf8')
  fs.writeFileSync(path.join(RAW, `${id}.html`), html, 'utf8')
  await page.screenshot({ path: path.join(OUT, `${id}.png`), fullPage: true })
  console.log(`  ✓ ${id} ${Math.round(html.length / 1024)}KB url=${page.url()} ${note}`)
  return page.url()
}

;(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  page.on('console', (m) => {
    if (m.type() === 'error') console.log('  console', m.text().slice(0, 120))
  })

  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(4000)

  // Inspect promotion table structure
  console.log('\n→ Inspect promotions table')
  await page.goto(`${BASE}/en/community/147?tab=promotionCode`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 5000)
  const promoInfo = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('table tbody tr')]
    return rows.slice(0, 3).map((tr, i) => ({
      i,
      cells: [...tr.querySelectorAll('td')].map((td) => td.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)),
      links: [...tr.querySelectorAll('a')].map((a) => a.getAttribute('href')),
      buttons: [...tr.querySelectorAll('button')].map((b) => (b.getAttribute('aria-label') || b.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40))
    }))
  })
  console.log(JSON.stringify(promoInfo, null, 2))

  // Try clicking first promo code name / first cell link / actions
  if (promoInfo.length) {
    const before = page.url()
    // click first cell of first row
    await page.locator('table tbody tr').first().locator('td').first().click({ force: true })
    await waitSettled(page, 3000)
    console.log('  after first-cell click', page.url(), 'changed=', page.url() !== before)
    // check for drawer/modal
    const drawer = await page.evaluate(() => {
      const dialogs = [...document.querySelectorAll('[role="dialog"], .fixed.inset-0, .fixed.top-0.right-0')]
      return dialogs.map((d) => ({
        cls: String(d.className).slice(0, 80),
        text: d.textContent.replace(/\s+/g, ' ').trim().slice(0, 100),
        visible: getComputedStyle(d).display !== 'none' && !String(d.className).includes('translate-x-full')
      }))
    })
    console.log('  drawers', JSON.stringify(drawer.slice(0, 5), null, 2))
    await save(page, 'auth-community-147-promotion-detail', 'after row click')
  }

  // Gift events
  console.log('\n→ Inspect gift events')
  await page.goto(`${BASE}/en/community/147?tab=giftEvent`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 5000)
  const giftInfo = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('table tbody tr')]
    return rows.slice(0, 3).map((tr, i) => ({
      i,
      cells: [...tr.querySelectorAll('td')].map((td) => td.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)),
      links: [...tr.querySelectorAll('a')].map((a) => a.getAttribute('href')),
      buttons: [...tr.querySelectorAll('button')].map((b) => (b.getAttribute('aria-label') || b.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40))
    }))
  })
  console.log(JSON.stringify(giftInfo, null, 2))
  if (giftInfo.length) {
    await page.locator('table tbody tr').first().locator('td').first().click({ force: true })
    await waitSettled(page, 3000)
    console.log('  after gift cell click', page.url())
    await save(page, 'auth-community-147-giftEvent-detail', 'after row click')
  }

  // Try known URL patterns by guessing from network or next routes
  // Look at next.js build manifests / window for routes
  const routeHints = await page.evaluate(async () => {
    const scripts = [...document.querySelectorAll('script[src*="/_next/"]')].map((s) => s.src)
    return scripts.slice(0, 5)
  })
  console.log('scripts', routeHints)

  // Members - open profile
  console.log('\n→ Member profile click')
  await page.goto(`${BASE}/en/community/147?tab=members`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 4000)
  // Prefer navigating known profile
  await page.goto(`${BASE}/en/profile/camtu187?tab=settings`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 3000)
  // That's settings - try community member management URL patterns
  const candidates = [
    `${BASE}/en/community/147/members`,
    `${BASE}/en/community/147/member`,
    `${BASE}/en/community/147?tab=members&memberId=1`
  ]
  for (const u of candidates) {
    const res = await page.goto(u, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null)
    console.log('  try', u, 'status', res && res.status(), 'final', page.url())
  }

  // Click member row more menu / name in members tab
  await page.goto(`${BASE}/en/community/147?tab=members`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 4000)
  const memberStruct = await page.evaluate(() => {
    // find first admin card
    const cards = [...document.querySelectorAll('a, button, [role="button"]')].filter((el) =>
      /@camtu187|Admin/.test(el.textContent || '')
    )
    return cards.slice(0, 8).map((el) => ({
      tag: el.tagName,
      href: el.getAttribute('href'),
      text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60),
      cls: String(el.className).slice(0, 60)
    }))
  })
  console.log('member clickables', JSON.stringify(memberStruct, null, 2))

  await browser.close()
  console.log('done')
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
