/** Crawl project detail page CSS (pass tab) for exact layout fidelity */
const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core')
const fs = require('fs')
const path = require('path')

const BASE = 'https://test-membership.scalably.com'
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const OUT_CSS = path.join(__dirname, '..', 'src', 'styles', 'project-detail-exact.css')
const OUT_HTML = path.join(__dirname, '..', 'src', 'cloned-pages', 'auth-community-project-detail.html')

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

  await page.goto(`${BASE}/en/community/147/project/394?kind=membership`, {
    waitUntil: 'domcontentloaded',
    timeout: 45000
  })
  try {
    await page.waitForLoadState('networkidle', { timeout: 15000 })
  } catch (_) {}
  await page.waitForTimeout(4000)

  // Ensure cards visible
  const cardCount = await page.locator('.itemCard, #memberCardContainer > *').count()
  console.log('cards:', cardCount)

  // Nested <button.itemCard> + <button>More</button> is invalid HTML.
  // Convert outer cards to divs BEFORE serializing so innerHTML re-parse stays intact.
  await page.evaluate(() => {
    document.querySelectorAll('button.itemCard').forEach((btn) => {
      const div = document.createElement('div')
      for (const attr of Array.from(btn.attributes)) div.setAttribute(attr.name, attr.value)
      div.setAttribute('role', 'button')
      div.setAttribute('tabindex', '0')
      while (btn.firstChild) div.appendChild(btn.firstChild)
      btn.replaceWith(div)
    })
    // Close any open drawers / dialogs that would pollute the dump
    document.querySelectorAll('[role="dialog"], .fixed.inset-0').forEach((el) => {
      const t = (el.textContent || '').slice(0, 80)
      if (/Edit Project|Create Pass|Discard/i.test(t)) el.remove()
    })
  })

  const html = sanitize(await page.evaluate(() => document.body.innerHTML))
  fs.writeFileSync(OUT_HTML, html, 'utf8')
  fs.writeFileSync(
    path.join(__dirname, '..', 'src', 'cloned-pages', '_live_raw', 'desktop', 'auth-community-project-detail-pass.html'),
    html,
    'utf8'
  )
  console.log('HTML saved', html.length)

  const cssChunks = await page.evaluate(async () => {
    const sheets = []
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        if (sheet.href) {
          const res = await fetch(sheet.href)
          sheets.push(`/* from ${sheet.href} */\n` + (await res.text()))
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

  let css = cssChunks.join('\n\n/* ===== CHUNK ===== */\n\n')
  css = css.replace(/body\s*\{\s*display\s*:\s*none\s*;?\s*\}/g, '/* anti-fouc removed */')
  // Prevent live CSS from breaking playground chrome
  css = css.replace(/html\s*\{[^}]*\}/g, (m) => `/* skipped html rule */`)
  fs.writeFileSync(OUT_CSS, css, 'utf8')
  console.log('CSS saved', css.length)

  await page.screenshot({
    path: path.join(__dirname, '..', 'src', 'cloned-pages', 'auth-community-project-detail.png'),
    fullPage: true
  })
  await browser.close()
  console.log('Done')
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
