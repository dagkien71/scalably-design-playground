const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core')
const fs = require('fs')
const path = require('path')
const BASE = 'https://test-membership.scalably.com'
const OUT = path.join(__dirname, '..', 'src', 'cloned-pages')
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

function sanitize(html) {
  return html
    .replace(/src="\/_next\/image\?url=([^"&]+)[^"]*"/g, (_, u) => {
      let d = decodeURIComponent(u)
      if (!d.startsWith('http')) d = BASE + d
      return `src="${d}"`
    })
    .replace(/(["'\s,(\\])\/_next\//g, `$1${BASE}/_next/`)
}

;(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(4000)

  // From wallet HTML dump extract possible ids near membership names
  const wallet = fs.readFileSync(path.join(OUT, 'auth-my-wallet.html'), 'utf8')
  const candidates = [
    ...new Set(
      [...wallet.matchAll(/"(?:id|nftId|membershipId|templateId)"\s*:\s*(\d+)/g)].map((m) => m[1])
    )
  ].slice(0, 40)
  console.log('candidates from wallet json-ish', candidates.slice(0, 25))

  // Also try known membership ids from playground
  const tryIds = [...new Set(['1502', '1506', '1372', '642', ...candidates])].slice(0, 15)

  for (const id of tryIds) {
    await page.goto(`${BASE}/en/nft/${id}`, { waitUntil: 'domcontentloaded', timeout: 30000 })
    await page.waitForTimeout(2500)
    const info = await page.evaluate(() => {
      const t = document.body.innerText.replace(/\s+/g, ' ').trim()
      return {
        notFound: /NFT not found/i.test(t),
        sample: t.slice(0, 180)
      }
    })
    console.log(id, info.notFound ? 'NOT FOUND' : 'HIT', page.url())
    console.log(' ', info.sample)
    if (!info.notFound) {
      const html = sanitize(await page.evaluate(() => document.body.innerHTML))
      fs.writeFileSync(path.join(OUT, 'auth-nft-placeholder.html'), html)
      await page.screenshot({ path: path.join(OUT, 'auth-nft-placeholder.png'), fullPage: true })
      console.log('SAVED nft', id, Math.round(html.length / 1024) + 'KB')
      break
    }
  }

  await browser.close()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
