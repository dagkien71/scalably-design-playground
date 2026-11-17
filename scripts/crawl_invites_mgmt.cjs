/** Recrawl community invites management until real content loads */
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

;(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(4500)

  for (const url of [
    `${BASE}/en/community/147/invites`,
    `${BASE}/en/community/147?tab=invites`,
    `${BASE}/en/community/147?tab=listInvite`
  ]) {
    console.log('\ntry', url)
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 })
    try {
      await page.waitForLoadState('networkidle', { timeout: 20000 })
    } catch (_) {}
    await page.waitForTimeout(5000)
    // wait for invite UI keywords
    try {
      await page.waitForFunction(
        () => /Create Invite|Invitation Link|Invite Link|Copy Link|Expire|Max Use/i.test(document.body.innerText),
        { timeout: 15000 }
      )
    } catch (_) {}
    await page.waitForTimeout(2000)
    const text = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 400))
    console.log('text', text)
    const html = sanitize(await page.evaluate(() => document.body.innerHTML))
    const good = /Create Invite|Invitation Link|Invite Link|Copy Link/i.test(html)
    console.log('good=', good, 'KB=', Math.round(html.length / 1024), 'url=', page.url())
    if (good || url.includes('/invites')) {
      fs.writeFileSync(path.join(OUT, 'auth-community-invites.html'), html, 'utf8')
      fs.writeFileSync(path.join(RAW, 'auth-community-invites.html'), html, 'utf8')
      await page.screenshot({ path: path.join(OUT, 'auth-community-invites.png'), fullPage: true })
      await page.screenshot({ path: path.join(RAW, 'auth-community-invites.png'), fullPage: true })
      if (good) break
    }
  }

  // If still empty, open via sidebar "Invite" link from community
  const htmlNow = fs.readFileSync(path.join(OUT, 'auth-community-invites.html'), 'utf8')
  if (!/Create Invite|Invitation Link|Invite Link/i.test(htmlNow)) {
    console.log('\nfallback: from community sidebar')
    await page.goto(`${BASE}/en/community/147`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(4000)
    const clicked = await page.evaluate(() => {
      const el = [...document.querySelectorAll('a, button, span, p')].find((n) =>
        /^(Invite|Invites|Invitation Links)$/i.test((n.textContent || '').trim())
      )
      if (!el) return false
      ;(el.closest('a, button') || el).click()
      return true
    })
    console.log('sidebar click', clicked)
    await page.waitForTimeout(5000)
    console.log('url', page.url())
    const html = sanitize(await page.evaluate(() => document.body.innerHTML))
    fs.writeFileSync(path.join(OUT, 'auth-community-invites.html'), html, 'utf8')
    fs.writeFileSync(path.join(RAW, 'auth-community-invites.html'), html, 'utf8')
    await page.screenshot({ path: path.join(OUT, 'auth-community-invites.png'), fullPage: true })
    console.log('KB', Math.round(html.length / 1024), 'good', /Invite/i.test(html))
  }

  await browser.close()
  console.log('done')
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
