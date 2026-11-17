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
  page.on('response', async (res) => {
    const u = res.url()
    if (/\/nft\/\d+|nft-detail|nfts\//i.test(u) && res.status() < 400) {
      console.log('API', res.status(), u.slice(0, 160))
    }
  })

  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(4000)

  await page.goto(`${BASE}/en/my-wallet`, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(5000)
  console.log('wallet url', page.url())

  // List clickable candidates
  const candidates = await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('a, button, [role="button"], .cursor-pointer')]
    return nodes
      .map((el) => {
        const r = el.getBoundingClientRect()
        const t = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60)
        return {
          tag: el.tagName,
          href: el.getAttribute('href'),
          t,
          w: Math.round(r.width),
          h: Math.round(r.height),
          x: Math.round(r.x),
          y: Math.round(r.y)
        }
      })
      .filter((n) => n.w > 100 && n.h > 80 && n.y > 80 && n.y < 900)
      .slice(0, 25)
  })
  console.log('clickable large', candidates)

  // Click first large card-like element in main area
  const box = candidates.find((c) => c.w > 140 && c.h > 140) || candidates[0]
  if (box) {
    console.log('clicking', box)
    await page.mouse.click(box.x + box.w / 2, box.y + box.h / 2)
    await page.waitForTimeout(4000)
    console.log('after click url', page.url())
  }

  // If still on wallet, try getByText pass names from withdraw
  if (page.url().includes('wallet') || page.url().includes('profile')) {
    const names = ['Coffee Lover', 'Member Card', 'Pass Card', 'Test Multiple']
    for (const name of names) {
      const loc = page.getByText(name, { exact: false }).first()
      if (await loc.count()) {
        console.log('click text', name)
        await loc.click({ timeout: 3000 }).catch(() => null)
        await page.waitForTimeout(3500)
        console.log('url', page.url())
        if (page.url().includes('/nft/')) break
      }
    }
  }

  if (page.url().includes('/nft/')) {
    const html = sanitize(await page.evaluate(() => document.body.innerHTML))
    fs.writeFileSync(path.join(OUT, 'auth-nft-placeholder.html'), html)
    await page.screenshot({ path: path.join(OUT, 'auth-nft-placeholder.png'), fullPage: true })
    console.log('SAVED', page.url(), Math.round(html.length / 1024) + 'KB')
  } else {
    // intercept owned nfts API by visiting withdraw and watching
    await page.goto(`${BASE}/en/withdraw`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(5000)
    const apiIds = await page.evaluate(async () => {
      // try scrape any numeric ids near membership JSON in scripts
      const scripts = [...document.querySelectorAll('script')]
        .map((s) => s.textContent || '')
        .join('\n')
      const ids = [...scripts.matchAll(/"nftId"\s*:\s*(\d+)/g)].map((m) => m[1])
      const ids2 = [...document.body.innerHTML.matchAll(/nftId\\?":\s*(\d+)/g)].map((m) => m[1])
      return [...new Set([...ids, ...ids2])]
    })
    console.log('apiIds', apiIds)

    // Use CDP to get last responses body for inventory
    const idsFromPerf = await page.evaluate(() => {
      const html = document.body.innerHTML
      // look for patterns like "id":12345 near "membership"
      const all = [...html.matchAll(/"id":(\d{4,})/g)].map((m) => m[1])
      return [...new Set(all)].slice(0, 30)
    })
    console.log('html ids', idsFromPerf)

    for (const id of idsFromPerf.slice(0, 8)) {
      await page.goto(`${BASE}/en/nft/${id}`, { waitUntil: 'domcontentloaded' })
      await page.waitForTimeout(2000)
      const ok = await page.evaluate(() => !/NFT not found/i.test(document.body.innerText))
      console.log('try', id, ok ? 'OK' : 'no')
      if (ok) {
        const html = sanitize(await page.evaluate(() => document.body.innerHTML))
        fs.writeFileSync(path.join(OUT, 'auth-nft-placeholder.html'), html)
        await page.screenshot({ path: path.join(OUT, 'auth-nft-placeholder.png'), fullPage: true })
        console.log('SAVED', id, Math.round(html.length / 1024) + 'KB')
        break
      }
    }
  }

  await browser.close()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
