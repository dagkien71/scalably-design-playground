/** Retry crowdfunding community tab via click; also probe create-scalably logged-out feel */
const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core')
const fs = require('fs')
const path = require('path')

const BASE = 'https://test-membership.scalably.com'
const OUT = path.join(__dirname, '..', 'src', 'cloned-pages')
const RAW = path.join(OUT, '_live_raw', 'desktop')
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

function sanitizeHtml(html) {
  html = html.replace(/src="\/_next\/image\?url=([^"&]+)[^"]*"/g, (_, encodedUrl) => {
    let decoded = decodeURIComponent(encodedUrl)
    if (!decoded.startsWith('http')) decoded = BASE + decoded
    return `src="${decoded}"`
  })
  return html.replace(/(["'\s,(\\])\/_next\//g, `$1${BASE}/_next/`)
}

async function dump(page, id) {
  let html = await page.evaluate(() => document.body.innerHTML)
  html = sanitizeHtml(html)
  fs.mkdirSync(RAW, { recursive: true })
  fs.writeFileSync(path.join(RAW, `${id}.html`), html)
  fs.writeFileSync(path.join(OUT, `${id}.html`), html)
  await page.screenshot({ path: path.join(OUT, `${id}.png`), fullPage: true }).catch(() => {})
  console.log('✓', id, Math.round(html.length / 1024) + 'KB', page.url())
}

;(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(4000)

  await page.goto(`${BASE}/en/community/147`, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(4000)
  const tabs = await page.evaluate(() =>
    [...document.querySelectorAll('a,button,[role="tab"]')]
      .map((el) => ({ text: (el.textContent || '').trim().slice(0, 40), href: el.getAttribute('href') }))
      .filter((t) => /crowd|fund|gift|nft|member|shop|item|project/i.test(t.text + (t.href || '')))
  )
  console.log('tabs sample', tabs.slice(0, 30))

  const clicked = await page.evaluate(() => {
    const el = [...document.querySelectorAll('a,button,[role="tab"]')].find((e) =>
      /crowdfund/i.test(e.textContent || '') || /tab=crowdfunding/.test(e.getAttribute('href') || '')
    )
    if (el) {
      el.click()
      return el.textContent.trim().slice(0, 40)
    }
    return null
  })
  console.log('clicked CF', clicked)
  await page.waitForTimeout(3500)
  if (clicked) await dump(page, 'auth-community-147-crowdfunding')

  // payment completed summary route
  await page.goto(`${BASE}/en/payment/completed/summary`, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(3000)
  await dump(page, 'auth-payment-completed-summary')

  await browser.close()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
