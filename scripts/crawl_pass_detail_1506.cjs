const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core')
const fs = require('fs')
const path = require('path')

const BASE = 'https://test-membership.scalably.com'
const OUT = path.join(__dirname, '..', 'src', 'cloned-pages')
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

function sanitize(html) {
  html = html.replace(/src="\/_next\/image\?url=([^"&]+)[^"]*"/g, (_, u) => {
    let d = decodeURIComponent(u)
    if (!d.startsWith('http')) d = BASE + d
    return `src="${d}"`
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

  // Prefer the ID from successful click navigate
  for (const id of ['1506', '1976', '1970', '1974']) {
    const url = `${BASE}/en/community/147/project/394/membership/detail/${id}`
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 })
    await page.waitForTimeout(3000)
    const text = await page.evaluate(() => document.body.innerText.slice(0, 500))
    console.log(id, page.url(), text.replace(/\s+/g, ' ').slice(0, 160))
    if (
      page.url().includes(`/detail/${id}`) &&
      /Coffee Lover|Invite Link|Max Supply|Pass Name|Edit|Issued/i.test(text)
    ) {
      const html = sanitize(await page.evaluate(() => document.body.innerHTML))
      fs.writeFileSync(path.join(OUT, `auth-community-project-pass-detail-${id}.html`), html)
      fs.writeFileSync(path.join(OUT, 'auth-community-project-pass-detail.html'), html)
      await page.screenshot({ path: path.join(OUT, 'auth-community-project-pass-detail.png'), fullPage: true })
      console.log('SAVED', id, html.length)
      break
    }
  }

  await page.goto(`${BASE}/en/community/147/project/394?kind=membership`, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(4500)
  const passTab = sanitize(await page.evaluate(() => document.body.innerHTML))
  fs.mkdirSync(path.join(OUT, '_live_raw', 'desktop'), { recursive: true })
  fs.writeFileSync(path.join(OUT, '_live_raw', 'desktop', 'auth-community-project-detail-pass.html'), passTab)
  console.log('pass tab bytes', passTab.length)
  await browser.close()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
