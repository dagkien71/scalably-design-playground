/** Capture membership template IDs from network, then crawl detail pages + reassemble pass tab HTML */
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
  fs.mkdirSync(RAW, { recursive: true })
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()

  const ids = new Set()
  page.on('response', async (res) => {
    try {
      const url = res.url()
      if (!/template|membership|product-offer|pass/i.test(url)) return
      if (!res.ok()) return
      const ct = res.headers()['content-type'] || ''
      if (!ct.includes('json')) return
      const text = await res.text()
      const matches = text.matchAll(/"id"\s*:\s*(\d{3,})/g)
      for (const m of matches) ids.add(m[1])
      // also templateId
      for (const m of text.matchAll(/"templateId"\s*:\s*(\d{3,})/g)) ids.add(m[1])
    } catch (_) {}
  })

  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(4000)

  // Load membership tab and wait for APIs
  await page.goto(`${BASE}/en/community/147/project/394?kind=membership`, {
    waitUntil: 'domcontentloaded',
    timeout: 45000
  })
  await page.waitForTimeout(6000)

  // Also try clicking first card with force on image
  const navigated = await Promise.race([
    (async () => {
      await page.locator('.itemCard .aspect-\\[256\\/343\\], button.itemCard img').first().click({ force: true })
      await page.waitForURL(/\/detail\/\d+/, { timeout: 8000 })
      return page.url()
    })().catch(() => null),
    page.waitForTimeout(9000).then(() => null)
  ])
  console.log('Click navigate:', navigated)

  // Extract IDs from DOM attributes / nearby text if any data-id
  const domIds = await page.evaluate(() => {
    const out = []
    document.querySelectorAll('[data-id], [data-template-id], [data-templateid]').forEach((el) => {
      out.push(el.getAttribute('data-id') || el.getAttribute('data-template-id') || el.getAttribute('data-templateid'))
    })
    // Parse from More menus / links
    document.querySelectorAll('a[href*="/membership/detail/"]').forEach((a) => {
      const m = a.getAttribute('href')?.match(/detail\/(\d+)/)
      if (m) out.push(m[1])
    })
    return out.filter(Boolean)
  })
  domIds.forEach((id) => ids.add(id))

  console.log('Collected IDs sample:', Array.from(ids).slice(0, 30))

  // Try detail URLs for first few numeric ids that work as membership details
  const candidates = Array.from(ids).slice(0, 40)
  let saved = null
  for (const id of candidates) {
    const url = `${BASE}/en/community/147/project/394/membership/detail/${id}`
    console.log('Try detail', url)
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 })
    await page.waitForTimeout(2500)
    const finalUrl = page.url()
    const bodyText = await page.evaluate(() => (document.body?.innerText || '').slice(0, 300))
    const ok =
      finalUrl.includes(`/membership/detail/${id}`) &&
      !/not found|404|something went wrong/i.test(bodyText) &&
      (bodyText.includes('Pass') || bodyText.includes('Invite') || bodyText.includes('Max Supply') || bodyText.includes('Edit'))
    console.log('  final:', finalUrl, 'ok=', ok, 'hint=', bodyText.replace(/\s+/g, ' ').slice(0, 100))
    if (ok) {
      let html = sanitizeHtml(await page.evaluate(() => document.body.innerHTML))
      const fileId = `auth-community-project-pass-detail-${id}`
      fs.writeFileSync(path.join(OUT, `${fileId}.html`), html, 'utf8')
      fs.writeFileSync(path.join(OUT, 'auth-community-project-pass-detail.html'), html, 'utf8')
      await page.screenshot({ path: path.join(OUT, 'auth-community-project-pass-detail.png'), fullPage: true })
      // Also refresh pass tab HTML for project detail assembly
      await page.goto(`${BASE}/en/community/147/project/394?kind=membership`, { waitUntil: 'domcontentloaded' })
      await page.waitForTimeout(4000)
      let passTab = sanitizeHtml(await page.evaluate(() => document.body.innerHTML))
      fs.writeFileSync(path.join(OUT, '_live_raw', 'desktop', 'auth-community-project-detail-pass.html'), passTab, 'utf8')
      fs.mkdirSync(path.join(OUT, '_live_raw', 'desktop'), { recursive: true })
      fs.writeFileSync(path.join(OUT, '_live_raw', 'desktop', 'auth-community-project-detail-pass.html'), passTab, 'utf8')
      saved = { id, url: finalUrl, bytes: html.length }
      console.log('Saved pass detail', saved)
      break
    }
  }

  // If click worked earlier
  if (!saved && navigated && navigated.includes('/detail/')) {
    await page.goto(navigated, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(2500)
    let html = sanitizeHtml(await page.evaluate(() => document.body.innerHTML))
    const id = navigated.match(/detail\/(\d+)/)?.[1] || 'x'
    fs.writeFileSync(path.join(OUT, 'auth-community-project-pass-detail.html'), html, 'utf8')
    saved = { id, url: navigated, bytes: html.length }
  }

  fs.writeFileSync(
    path.join(RAW, 'pass-api-meta.json'),
    JSON.stringify({ ids: Array.from(ids), saved, navigated }, null, 2)
  )
  console.log('Done', saved)
  await browser.close()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
