/**
 * Fix sparse wallet toolbar pages:
 * - Find real NFT id from wallet
 * - Find real payment-completed order if any
 * - Recrawl withdraw/transfer/wallet with settled wait
 * - Hide/replace useless /payment blank page with PaymentSuccess if we can find order
 */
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
  html = html.replace(/(["'\s,(\\])\/_next\//g, `$1${BASE}/_next/`)
  html = html.replace(/src="\/assets\//g, `src="${BASE}/assets/`)
  return html
}

async function waitSettled(page, ms = 3500) {
  try {
    await page.waitForLoadState('networkidle', { timeout: 15000 })
  } catch (_) {}
  await page.waitForTimeout(ms)
}

async function dump(page, id) {
  const html = sanitizeHtml(await page.evaluate(() => document.body.innerHTML))
  fs.mkdirSync(RAW, { recursive: true })
  fs.writeFileSync(path.join(RAW, `${id}.html`), html)
  fs.writeFileSync(path.join(OUT, `${id}.html`), html)
  await page.screenshot({ path: path.join(OUT, `${id}.png`), fullPage: true })
  await page.screenshot({ path: path.join(RAW, `${id}.png`), fullPage: true })
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160)
  console.log('✓', id, Math.round(html.length / 1024) + 'KB', page.url())
  console.log(' ', text)
  return html
}

;(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(4000)

  // Wallet (canonical live = profile wallet tab)
  await page.goto(`${BASE}/en/my-wallet`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 4000)
  await dump(page, 'auth-my-wallet')

  // Discover NFT ids from wallet links / cards
  const nftIds = await page.evaluate(() => {
    const hrefs = [...document.querySelectorAll('a[href*="/nft/"]')].map((a) => a.getAttribute('href') || '')
    const ids = hrefs
      .map((h) => {
        const m = h.match(/\/nft\/(\d+)/)
        return m ? m[1] : null
      })
      .filter(Boolean)
    return [...new Set(ids)]
  })
  console.log('NFT ids from wallet:', nftIds)

  // Also try membership detail links that might unlock nft routes
  const memIds = await page.evaluate(() => {
    const hrefs = [...document.querySelectorAll('a[href*="/membership/"], a[href*="nftId="]')].map(
      (a) => a.getAttribute('href') || ''
    )
    return [...new Set(hrefs)].slice(0, 10)
  })
  console.log('related hrefs sample:', memIds)

  // Click first pass/card if no /nft/ link
  if (!nftIds.length) {
    const clicked = await page.evaluate(() => {
      const card = document.querySelector('[class*="ItemCard"], [class*="item-card"], a[href*="membership"]')
      if (card) {
        ;(card instanceof HTMLElement ? card : null)?.click()
        return true
      }
      // try any clickable pass image
      const img = [...document.querySelectorAll('img')].find((i) => (i.width || 0) > 80)
      const a = img?.closest('a')
      if (a) {
        a.click()
        return a.href
      }
      return false
    })
    console.log('clicked card?', clicked)
    await waitSettled(page, 3000)
    console.log('after click', page.url())
  }

  const nftId = nftIds[0]
  if (nftId) {
    await page.goto(`${BASE}/en/nft/${nftId}`, { waitUntil: 'domcontentloaded' })
    await waitSettled(page, 4000)
    await dump(page, 'auth-nft-placeholder')
    fs.writeFileSync(
      path.join(OUT, '_live_raw', 'wallet_check', 'nft_id.txt'),
      String(nftId)
    )
  } else {
    // Try scraping NEXT_DATA or network for nft
    const fromNext = await page.evaluate(() => {
      const el = document.getElementById('__NEXT_DATA__')
      if (!el) return null
      const raw = el.textContent || ''
      const m = raw.match(/"nftId"\s*:\s*(\d+)/) || raw.match(/"id"\s*:\s*(\d+)[^]{0,40}"tokenId"/)
      return m ? m[1] : null
    })
    console.log('nft from NEXT_DATA', fromNext)
    if (fromNext) {
      await page.goto(`${BASE}/en/nft/${fromNext}`, { waitUntil: 'domcontentloaded' })
      await waitSettled(page, 4000)
      await dump(page, 'auth-nft-placeholder')
    }
  }

  // Transfer / Withdraw recrawl
  await page.goto(`${BASE}/en/transfer`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 3000)
  await dump(page, 'auth-transfer')

  await page.goto(`${BASE}/en/withdraw`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 4000)
  await dump(page, 'auth-withdraw')

  // Offers is Coming Soon by design — still refresh dump/png
  await page.goto(`${BASE}/en/offers`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 2500)
  await dump(page, 'auth-offers')

  // Payment page is intentionally blank in source — skip or note
  await page.goto(`${BASE}/en/payment`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 2000)
  await dump(page, 'auth-payment')

  // Try find order code from order-history for real payment success UI
  await page.goto(`${BASE}/en/order-history`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 4000)
  const orderCode = await page.evaluate(() => {
    const fromLinks = [...document.querySelectorAll('a[href*="/payment/completed/"]')]
      .map((a) => a.getAttribute('href') || '')
      .map((h) => {
        const x = h.match(/\/payment\/completed\/([^/?#]+)/)
        return x ? x[1] : null
      })
      .filter(Boolean)
    if (fromLinks[0]) return fromLinks[0]
    const hrefs = [...document.querySelectorAll('a[href*="order"], a[href*="payment"]')].map((el) =>
      el.getAttribute('href')
    )
    for (const h of hrefs) {
      const x = (h || '').match(/\/payment\/completed\/([^/?#]+)/)
      if (x) return x[1]
    }
    return null
  })
  console.log('orderCode?', orderCode)

  if (orderCode) {
    await page.goto(`${BASE}/en/payment/completed/${orderCode}`, { waitUntil: 'domcontentloaded' })
    await waitSettled(page, 4000)
    await dump(page, 'auth-payment-completed')
  } else {
    await page.goto(`${BASE}/en/payment/completed/summary`, { waitUntil: 'domcontentloaded' })
    await waitSettled(page, 3000)
    await dump(page, 'auth-payment-completed')
  }

  await browser.close()
  console.log('done')
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
