/** Re-crawl Pass/Card detail at true mobile viewport */
const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core')
const fs = require('fs')
const path = require('path')

const BASE = 'https://test-membership.scalably.com'
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const OUT = path.join(__dirname, '..', 'src', 'cloned-pages')
const RAW_M = path.join(OUT, '_live_raw', 'mobile')
const RAW_D = path.join(OUT, '_live_raw', 'desktop')

function sanitize(html) {
  html = html.replace(/src="\/_next\/image\?url=([^"&]+)[^"]*"/g, (_, u) => {
    let d = decodeURIComponent(u)
    if (!d.startsWith('http')) d = BASE + d
    return `src="${d}"`
  })
  return html.replace(/(["'\s,(\\])\/_next\//g, `$1${BASE}/_next/`)
}

async function waitSettled(page, ms = 3500) {
  try {
    await page.waitForLoadState('networkidle', { timeout: 15000 })
  } catch (_) {}
  await page.waitForTimeout(ms)
}

async function login(page) {
  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(4000)
}

async function save(page, id, folderOut, folderRaw) {
  const html = sanitize(await page.evaluate(() => document.body.innerHTML))
  fs.writeFileSync(path.join(folderOut, `${id}.html`), html, 'utf8')
  fs.writeFileSync(path.join(folderRaw, `${id}.html`), html, 'utf8')
  await page.screenshot({ path: path.join(folderOut, `${id}.png`), fullPage: true })
  await page.screenshot({ path: path.join(folderRaw, `${id}.png`), fullPage: true })
  console.log('✓', id, Math.round(html.length / 1024) + 'KB', page.url())
}

;(async () => {
  fs.mkdirSync(RAW_M, { recursive: true })
  fs.mkdirSync(RAW_D, { recursive: true })
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })

  // Desktop refresh
  {
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
    await login(page)
    await page.goto(`${BASE}/en/community/147/membership/1502`, { waitUntil: 'domcontentloaded' })
    await waitSettled(page, 4500)
    await save(page, 'auth-card-detail', OUT, RAW_D)
    await page.context().close()
  }

  // Mobile true viewport (iPhone-ish)
  {
    const page = await (
      await browser.newContext({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        userAgent:
          'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
      })
    ).newPage()
    await login(page)
    await page.goto(`${BASE}/en/community/147/membership/1502`, { waitUntil: 'domcontentloaded' })
    await waitSettled(page, 5000)
    // ensure pass title visible
    await page.waitForSelector('text=Coffee Lover', { timeout: 15000 }).catch(() => null)
    await save(page, 'auth-card-detail-mobile', OUT, RAW_M)
    // also copy raw name without -mobile for _live_raw/mobile convention
    const html = fs.readFileSync(path.join(OUT, 'auth-card-detail-mobile.html'), 'utf8')
    fs.writeFileSync(path.join(RAW_M, 'auth-card-detail.html'), html, 'utf8')
    fs.copyFileSync(path.join(OUT, 'auth-card-detail-mobile.png'), path.join(RAW_M, 'auth-card-detail.png'))
    await page.context().close()
  }

  await browser.close()
  console.log('done')
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
