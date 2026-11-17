/** Find membership/pass cards on project 394 or alternate projects and crawl details */
const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core')
const fs = require('fs')
const path = require('path')

const BASE = 'https://test-membership.scalably.com'
const OUT = path.join(__dirname, '..', 'src', 'cloned-pages')
const RAW = path.join(OUT, '_live_raw', 'project-details')
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

function sanitizeHtml(html) {
  html = html.replace(/src="\/_next\/image\?url=([^"&]+)[^"]*"/g, (_, encodedUrl) => {
    let decoded = decodeURIComponent(encodedUrl)
    if (!decoded.startsWith('http')) decoded = BASE + decoded
    return `src="${decoded}"`
  })
  html = html.replace(/(["'\s,(\\])\/_next\//g, `$1${BASE}/_next/`)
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

  const projectIds = [394, 407, 1]
  let found = null

  for (const pid of projectIds) {
    const url = `${BASE}/en/community/147/project/${pid}?kind=membership`
    console.log('Trying', url)
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 })
    await page.waitForTimeout(4000)
    const info = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button.itemCard, .itemCard, [class*="itemCard"]'))
      const cards = Array.from(document.querySelectorAll('.grid > div, .grid > button')).filter((el) =>
        /Max Supply|Issued|Draft|Pass/i.test(el.textContent || '')
      )
      return {
        itemCard: buttons.length,
        sample: buttons.slice(0, 3).map((b) => (b.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60)),
        gridCards: cards.length,
        gridSample: cards.slice(0, 3).map((b) => (b.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60)),
        bodyHint: (document.body.innerText || '').slice(0, 500)
      }
    })
    console.log(JSON.stringify(info, null, 2))
    if (info.itemCard > 0 || info.gridCards > 0) {
      found = { pid, info }
      // click first itemCard or grid card
      const sel = info.itemCard > 0 ? 'button.itemCard, .itemCard' : null
      if (sel) {
        await page.locator(sel).first().click()
      } else {
        // click first element that looks like a pass card title
        await page.evaluate(() => {
          const el = Array.from(document.querySelectorAll('.grid > div, .grid > button')).find((e) =>
            /Max Supply|Issued/i.test(e.textContent || '')
          )
          el?.click()
        })
      }
      await page.waitForTimeout(3000)
      try {
        await page.waitForLoadState('networkidle', { timeout: 10000 })
      } catch (_) {}
      console.log('After click:', page.url())
      if (page.url().includes('/detail/')) {
        let html = sanitizeHtml(await page.evaluate(() => document.body.innerHTML))
        const idMatch = page.url().match(/\/detail\/(\d+)/)
        const id = idMatch ? idMatch[1] : 'unknown'
        const fileId = `auth-community-project-pass-detail-${id}`
        fs.writeFileSync(path.join(OUT, `${fileId}.html`), html, 'utf8')
        fs.writeFileSync(path.join(OUT, 'auth-community-project-pass-detail.html'), html, 'utf8')
        await page.screenshot({ path: path.join(OUT, 'auth-community-project-pass-detail.png'), fullPage: true })
        console.log('Saved pass detail', fileId, html.length)
        found.detailUrl = page.url()
        found.fileId = fileId
        break
      }
    }
  }

  fs.writeFileSync(path.join(RAW, 'pass-fallback-meta.json'), JSON.stringify(found, null, 2))
  console.log('Done', found)
  await browser.close()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
