const fs = require('fs')
const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core')
const path = require('path')

const BASE = 'https://test-membership.scalably.com'
const OUT = path.join(__dirname, '..', 'src', 'cloned-pages')
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

const h = fs.readFileSync(path.join(OUT, 'auth-withdraw.html'), 'utf8')
const nftPaths = [...new Set([...h.matchAll(/\/nft\/(\d+)/g)].map((m) => m[1]))]
console.log('nft paths in withdraw dump:', nftPaths)

const text = h
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()
console.log('withdraw text sample:', text.slice(0, 400))

function sanitizeHtml(html) {
  html = html.replace(/src="\/_next\/image\?url=([^"&]+)[^"]*"/g, (_, encodedUrl) => {
    let decoded = decodeURIComponent(encodedUrl)
    if (!decoded.startsWith('http')) decoded = BASE + decoded
    return `src="${decoded}"`
  })
  return html.replace(/(["'\s,(\\])\/_next\//g, `$1${BASE}/_next/`)
}

;(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(4000)

  await page.goto(`${BASE}/en/withdraw`, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(4500)

  // Collect nft links or card click targets from withdraw inventory
  const found = await page.evaluate(() => {
    const hrefs = [...document.querySelectorAll('a[href*="/nft/"]')].map((a) => a.getAttribute('href'))
    const onclickish = [...document.querySelectorAll('[data-nft-id], [data-id]')].map((el) => ({
      nft: el.getAttribute('data-nft-id'),
      id: el.getAttribute('data-id')
    }))
    // any absolute or relative nft in html
    const htmlIds = [...document.body.innerHTML.matchAll(/\/nft\/(\d+)/g)].map((m) => m[1])
    return { hrefs, onclickish: onclickish.slice(0, 20), htmlIds: [...new Set(htmlIds)].slice(0, 20) }
  })
  console.log('live withdraw nft discovery', found)

  let nftId = found.htmlIds[0] || (found.hrefs[0] || '').match(/\/nft\/(\d+)/)?.[1]
  if (!nftId) {
    // try my-rewards or open first inventory item
    await page.goto(`${BASE}/en/my-rewards`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(4000)
    nftId = await page.evaluate(() => {
      const m = document.body.innerHTML.match(/\/nft\/(\d+)/)
      return m ? m[1] : null
    })
    console.log('from rewards', nftId)
  }

  // Try community membership detail which often owns an NFT
  if (!nftId) {
    await page.goto(`${BASE}/en/community/147/membership/1502`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(4000)
    nftId = await page.evaluate(() => {
      const m =
        document.body.innerHTML.match(/\/nft\/(\d+)/) ||
        document.body.innerHTML.match(/"nftId"\s*:\s*(\d+)/) ||
        document.body.innerHTML.match(/"nft_id"\s*:\s*(\d+)/)
      return m ? m[1] : null
    })
    console.log('from membership 1502', nftId)
  }

  if (nftId) {
    await page.goto(`${BASE}/en/nft/${nftId}`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(4500)
    const html = sanitizeHtml(await page.evaluate(() => document.body.innerHTML))
    fs.writeFileSync(path.join(OUT, 'auth-nft-placeholder.html'), html)
    fs.writeFileSync(path.join(OUT, '_live_raw', 'desktop', 'auth-nft-placeholder.html'), html)
    await page.screenshot({ path: path.join(OUT, 'auth-nft-placeholder.png'), fullPage: true })
    console.log('✓ nft', nftId, Math.round(html.length / 1024) + 'KB', page.url())
    const sample = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 200)
    console.log(sample)
    fs.writeFileSync(path.join(OUT, '_live_raw', 'wallet_check', 'nft_id.txt'), String(nftId))
  } else {
    console.log('NO NFT ID FOUND')
  }

  await browser.close()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
