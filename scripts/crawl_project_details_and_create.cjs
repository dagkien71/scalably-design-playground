/**
 * 1) Discover + crawl project card DETAIL pages (pass/gift/items) by clicking live cards
 * 2) Recrawl Create Pass/Gift/Product/Crowdfunding/Edit with HTML + CSS
 */
const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core')
const fs = require('fs')
const path = require('path')

const BASE = 'https://test-membership.scalably.com'
const COMMUNITY = 147
const PROJECT = 394
const OUT = path.join(__dirname, '..', 'src', 'cloned-pages')
const RAW = path.join(OUT, '_live_raw', 'project-details')
const STYLES = path.join(__dirname, '..', 'src', 'styles')
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const EMAIL = 'camtu187zz@gmail.com'
const PASSWORD = 'Scablyapp123@'

function ensureDirs() {
  fs.mkdirSync(RAW, { recursive: true })
  fs.mkdirSync(path.join(RAW, 'desktop'), { recursive: true })
}

function sanitizeHtml(html) {
  html = html.replace(/src="\/_next\/image\?url=([^"&]+)[^"]*"/g, (_, encodedUrl) => {
    let decoded = decodeURIComponent(encodedUrl)
    if (!decoded.startsWith('http')) decoded = BASE + decoded
    return `src="${decoded}"`
  })
  html = html.replace(/(["'\s,(\\])\/_next\//g, `$1${BASE}/_next/`)
  html = html.replace(/src="\/assets\//g, `src="${BASE}/assets/`)
  html = html.replace(/srcset="\/assets\//g, `srcset="${BASE}/assets/`)
  html = html.replace(/url\(\/_next\//g, `url(${BASE}/_next/`)
  html = html.replace(/url\(\/assets\//g, `url(${BASE}/assets/`)
  html = html.replace(new RegExp(`${BASE}${BASE}`, 'g'), BASE)
  return html
}

async function waitSettled(page, ms = 2500) {
  try {
    await page.waitForLoadState('networkidle', { timeout: 12000 })
  } catch (_) {}
  await page.waitForTimeout(ms)
}

async function dumpCss(page) {
  return page.evaluate(async () => {
    const sheets = []
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        if (sheet.href) {
          try {
            const res = await fetch(sheet.href)
            sheets.push(`/* from ${sheet.href} */\n` + (await res.text()))
          } catch (e) {
            sheets.push(`/* failed ${sheet.href}: ${e} */`)
          }
        } else if (sheet.cssRules) {
          sheets.push(
            `/* inline */\n` +
              Array.from(sheet.cssRules)
                .map((r) => r.cssText)
                .join('\n')
          )
        }
      } catch (e) {
        sheets.push(`/* inaccessible: ${e} */`)
      }
    }
    return sheets
  })
}

async function login(page) {
  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded', timeout: 45000 })
  await page.waitForTimeout(1200)
  await page.locator('input[name="email"]').fill(EMAIL)
  await page.locator('input[name="password"]').fill(PASSWORD)
  await Promise.all([
    page.waitForNavigation({ timeout: 25000 }).catch(() => null),
    page.locator('button[type="submit"]').click()
  ])
  await page.waitForTimeout(3500)
  console.log('Logged in:', page.url())
}

async function savePage(page, id, note = '') {
  // Nested <button.itemCard>…<button>More</button></button> breaks on innerHTML re-parse.
  await page.evaluate(() => {
    document.querySelectorAll('button.itemCard').forEach((btn) => {
      const div = document.createElement('div')
      for (const attr of Array.from(btn.attributes)) div.setAttribute(attr.name, attr.value)
      div.setAttribute('role', 'button')
      div.setAttribute('tabindex', '0')
      while (btn.firstChild) div.appendChild(btn.firstChild)
      btn.replaceWith(div)
    })
    document.querySelectorAll('[role="dialog"], .fixed.inset-0, .fixed.top-0.right-0').forEach((el) => {
      if (/Edit Project/i.test(el.textContent || '')) el.remove()
    })
  })
  let html = sanitizeHtml(await page.evaluate(() => document.body.innerHTML))
  fs.writeFileSync(path.join(RAW, 'desktop', `${id}.html`), html, 'utf8')
  fs.writeFileSync(path.join(OUT, `${id}.html`), html, 'utf8')
  await page.screenshot({ path: path.join(RAW, 'desktop', `${id}.png`), fullPage: true })
  await page.screenshot({ path: path.join(OUT, `${id}.png`), fullPage: true })
  console.log(`  ✓ ${id}  ${Math.round(html.length / 1024)}KB  ${page.url()}  ${note}`)
  return { id, url: page.url(), bytes: html.length, note }
}

async function crawlByClickingCards(page, kind, outPrefix, maxCards = 3) {
  const url = `${BASE}/en/community/${COMMUNITY}/project/${PROJECT}?kind=${kind}`
  console.log(`\n→ Open project tab kind=${kind}`)
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 })
  await waitSettled(page, 3500)

  // Count cards
  const cardCount = await page.locator('button.itemCard, .itemCard').count()
  console.log(`  found ${cardCount} itemCard(s)`)

  const results = []
  const n = Math.min(cardCount, maxCards)
  for (let i = 0; i < n; i++) {
    // Re-open tab each time (navigation leaves page)
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 })
    await waitSettled(page, 2500)

    const cards = page.locator('button.itemCard, .itemCard')
    const count = await cards.count()
    if (i >= count) break

    const card = cards.nth(i)
    // Prefer clicking the title / image area
    const title = ((await card.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim().slice(0, 80)
    console.log(`  click card[${i}]: ${title}`)

    const before = page.url()
    try {
      // Click image area first (goDetail handler), fallback whole card
      const imgArea = card.locator('.aspect-\\[256\\/343\\], img, h3, .cursor-pointer').first()
      if (await imgArea.count()) await imgArea.click({ timeout: 4000 })
      else await card.click({ timeout: 4000 })
    } catch (e) {
      console.log('    click error:', e.message)
      continue
    }

    await page.waitForTimeout(2500)
    try {
      await page.waitForLoadState('networkidle', { timeout: 10000 })
    } catch (_) {}
    await page.waitForTimeout(1000)

    const after = page.url()
    if (after === before || !after.includes('/detail/')) {
      console.log(`    ⚠ did not navigate to detail (still ${after})`)
      // Try extracting id from NEXT_DATA / network — skip
      continue
    }

    const idMatch = after.match(/\/detail\/(\d+)/)
    const detailId = idMatch ? idMatch[1] : String(i + 1)
    const fileId = `${outPrefix}-${detailId}`
    const meta = await savePage(page, fileId, title)
    results.push({ ...meta, kind, detailId, title })
  }
  return results
}

async function crawlCreatePages(page) {
  const pages = [
    ['auth-community-project-create-pass', `${BASE}/en/community/${COMMUNITY}/project/${PROJECT}/membership/create`],
    ['auth-community-project-create-gift', `${BASE}/en/community/${COMMUNITY}/project/${PROJECT}/gift/create`],
    ['auth-community-project-create-crowdfunding', `${BASE}/en/community/${COMMUNITY}/project/${PROJECT}/crowdfunding/create`],
    ['auth-community-project-preview-add-item', `${BASE}/en/community/${COMMUNITY}/project/${PROJECT}/items/preview-add`],
    ['auth-community-project-edit', `${BASE}/en/community/${COMMUNITY}/project/${PROJECT}/edit`]
  ]

  const metas = []
  for (const [id, url] of pages) {
    console.log(`\n→ Recrawl create/edit ${id}`)
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 })
    await waitSettled(page, 3500)
    metas.push(await savePage(page, id, 'create/edit'))

    // Dump CSS once from create-pass (richest layout with Pass Preview)
    if (id === 'auth-community-project-create-pass') {
      console.log('  dumping create-pass CSS...')
      const cssChunks = await dumpCss(page)
      const css = cssChunks
        .join('\n\n/* ==================== STYLESHEET CHUNK ==================== */\n\n')
        .replace(/body\s*\{\s*display\s*:\s*none\s*;?\s*\}/g, '/* anti-fouc removed */')
      fs.writeFileSync(path.join(STYLES, 'project-create-exact.css'), css, 'utf8')
      fs.writeFileSync(path.join(RAW, 'project-create-exact.css'), css, 'utf8')
      console.log(`  ✓ project-create-exact.css ${Math.round(css.length / 1024)}KB`)
    }
  }
  return metas
}

async function main() {
  ensureDirs()
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  await login(page)

  const details = []
  details.push(...(await crawlByClickingCards(page, 'membership', 'auth-community-project-pass-detail', 3)))
  details.push(...(await crawlByClickingCards(page, 'voucher', 'auth-community-project-gift-detail', 2)))
  details.push(...(await crawlByClickingCards(page, 'items', 'auth-community-project-item-detail', 2)))

  const creates = await crawlCreatePages(page)

  // Pick primary detail pages for App wiring (first of each kind)
  const primary = {
    pass: details.find((d) => d.kind === 'membership'),
    gift: details.find((d) => d.kind === 'voucher'),
    item: details.find((d) => d.kind === 'items')
  }
  for (const [key, d] of Object.entries(primary)) {
    if (!d) continue
    const alias =
      key === 'pass'
        ? 'auth-community-project-pass-detail.html'
        : key === 'gift'
          ? 'auth-community-project-gift-detail.html'
          : 'auth-community-project-item-detail.html'
    fs.copyFileSync(path.join(OUT, `${d.id}.html`), path.join(OUT, alias))
    const png = path.join(OUT, `${d.id}.png`)
    if (fs.existsSync(png)) fs.copyFileSync(png, path.join(OUT, alias.replace('.html', '.png')))
    console.log(`Primary ${key} → ${alias} (from ${d.id})`)
  }

  const meta = { details, creates, primary, at: new Date().toISOString() }
  fs.writeFileSync(path.join(RAW, 'meta.json'), JSON.stringify(meta, null, 2))
  console.log('\nDone.', JSON.stringify({ detailCount: details.length, creates: creates.length, primary }, null, 2))
  await browser.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
