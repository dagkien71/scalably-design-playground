/**
 * Login → click sidebar avatar → capture destination URL + HTML + CSS (100% live).
 */
const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core')
const fs = require('fs')
const path = require('path')

const BASE = 'https://test-membership.scalably.com'
const OUT = path.join(__dirname, '..', 'src', 'cloned-pages')
const RAW = path.join(OUT, '_live_raw', 'avatar-click')
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const EMAIL = 'camtu187zz@gmail.com'
const PASSWORD = 'Scablyapp123@'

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

async function dumpCss(page) {
  return page.evaluate(async () => {
    const sheets = []
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        const href = sheet.href
        if (href) {
          try {
            const res = await fetch(href)
            sheets.push(`/* from ${href} */\n` + (await res.text()))
          } catch (e) {
            sheets.push(`/* failed fetch ${href}: ${e} */`)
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
        sheets.push(`/* inaccessible sheet: ${e} */`)
      }
    }
    return sheets
  })
}

async function main() {
  fs.mkdirSync(RAW, { recursive: true })
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()

  console.log('1. Login...')
  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded', timeout: 45000 })
  await page.waitForTimeout(1500)
  await page.locator('input[name="email"]').fill(EMAIL)
  await page.locator('input[name="password"]').fill(PASSWORD)
  await Promise.all([
    page.waitForNavigation({ timeout: 25000 }).catch(() => null),
    page.locator('button[type="submit"]').click()
  ])
  await page.waitForTimeout(4000)
  console.log('   after login:', page.url())

  // Start from community 147 so sidebar avatar is visible (wide sidebar)
  console.log('2. Open community 147 (sidebar visible)...')
  await page.goto(`${BASE}/en/community/147`, { waitUntil: 'domcontentloaded', timeout: 45000 })
  try {
    await page.waitForLoadState('networkidle', { timeout: 15000 })
  } catch (_) {}
  await page.waitForTimeout(2500)
  await page.screenshot({ path: path.join(RAW, '01-before-avatar-click.png'), fullPage: true })

  // Locate avatar candidates
  const avatarInfo = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img[alt="sidebar.avatar"], img[alt*="avatar" i], .absolute.w-full.left-0.bottom-0 img'))
    return imgs.slice(0, 8).map((img) => {
      const clickable = img.closest('a,button,[role="button"],.cursor-pointer,div')
      return {
        alt: img.getAttribute('alt'),
        src: (img.getAttribute('src') || '').slice(0, 120),
        parentTag: clickable?.tagName,
        parentHref: clickable?.getAttribute?.('href') || null,
        parentClass: (clickable?.className || '').toString().slice(0, 160)
      }
    })
  })
  console.log('   avatar candidates:', JSON.stringify(avatarInfo, null, 2))

  console.log('3. Click sidebar avatar...')
  const selectors = [
    'img[alt="sidebar.avatar"]',
    '.absolute.w-full.left-0.bottom-0 img',
    '.border-y.border-base-gray-50 img',
    'div.hover\\:bg-primary-50.cursor-pointer:has(img)'
  ]

  let clicked = false
  for (const sel of selectors) {
    const loc = page.locator(sel).first()
    if (await loc.count()) {
      try {
        // Prefer clicking the clickable parent
        const parent = loc.locator('xpath=ancestor::*[contains(@class,"cursor-pointer") or self::a or self::button][1]')
        if (await parent.count()) {
          await parent.click({ timeout: 5000 })
        } else {
          await loc.click({ timeout: 5000 })
        }
        clicked = true
        console.log('   clicked via', sel)
        break
      } catch (e) {
        console.log('   click failed', sel, e.message)
      }
    }
  }

  if (!clicked) {
    // Fallback: evaluate click on first sidebar.avatar
    clicked = await page.evaluate(() => {
      const img = document.querySelector('img[alt="sidebar.avatar"]')
      if (!img) return false
      const el = img.closest('a,button,.cursor-pointer') || img.parentElement
      el?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
      el?.click?.()
      return true
    })
    console.log('   evaluate click:', clicked)
  }

  await page.waitForTimeout(3500)
  try {
    await page.waitForLoadState('networkidle', { timeout: 12000 })
  } catch (_) {}
  await page.waitForTimeout(1500)

  const finalUrl = page.url()
  const title = await page.title()
  console.log('4. Destination URL:', finalUrl)
  console.log('   Title:', title)

  await page.screenshot({ path: path.join(RAW, '02-after-avatar-click.png'), fullPage: true })

  let html = await page.evaluate(() => document.body.innerHTML)
  html = sanitizeHtml(html)
  fs.writeFileSync(path.join(RAW, 'avatar-destination.html'), html, 'utf8')
  fs.writeFileSync(path.join(OUT, 'auth-sidebar-avatar-destination.html'), html, 'utf8')
  await page.screenshot({ path: path.join(OUT, 'auth-sidebar-avatar-destination.png'), fullPage: true })

  console.log('5. Dumping CSS...')
  const cssChunks = await dumpCss(page)
  const css = cssChunks
    .join('\n\n/* ==================== STYLESHEET CHUNK ==================== */\n\n')
    .replace(/body\s*\{\s*display\s*:\s*none\s*;?\s*\}/g, '/* anti-fouc removed */')
  fs.writeFileSync(path.join(RAW, 'avatar-destination.css'), css, 'utf8')
  fs.writeFileSync(path.join(__dirname, '..', 'src', 'styles', 'avatar-destination-exact.css'), css, 'utf8')

  // Also capture mobile
  console.log('6. Mobile dump of same URL...')
  const mobile = await context.newPage()
  await mobile.setViewportSize({ width: 390, height: 844 })
  await mobile.goto(finalUrl, { waitUntil: 'domcontentloaded', timeout: 45000 })
  try {
    await mobile.waitForLoadState('networkidle', { timeout: 12000 })
  } catch (_) {}
  await mobile.waitForTimeout(2000)
  let mobileHtml = sanitizeHtml(await mobile.evaluate(() => document.body.innerHTML))
  fs.writeFileSync(path.join(OUT, 'auth-sidebar-avatar-destination-mobile.html'), mobileHtml, 'utf8')
  await mobile.screenshot({ path: path.join(OUT, 'auth-sidebar-avatar-destination-mobile.png'), fullPage: true })

  const meta = {
    clickedFrom: `${BASE}/en/community/147`,
    destinationUrl: finalUrl,
    title,
    desktopBytes: html.length,
    mobileBytes: mobileHtml.length,
    cssBytes: css.length,
    avatarCandidates: avatarInfo,
    at: new Date().toISOString()
  }
  fs.writeFileSync(path.join(RAW, 'meta.json'), JSON.stringify(meta, null, 2))
  console.log('Done.', JSON.stringify(meta, null, 2))

  await browser.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
