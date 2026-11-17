/** Capture Scalably Modal portal: .app-modal backdrop + sibling .modal panel */
const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core')
const fs = require('fs')
const path = require('path')

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const MEMBER = 'https://test-membership.scalably.com'
const OUT = path.join(__dirname, '..', 'src', 'cloned-pages')
const MODAL_OUT = path.join(OUT, '_live_raw', 'modals')

function sanitize(html) {
  html = html.replace(/src="\/_next\/image\?url=([^"&]+)[^"]*"/g, (_, u) => {
    let d = decodeURIComponent(u)
    if (!d.startsWith('http')) d = MEMBER + d
    return `src="${d}"`
  })
  return html.replace(/(["'\s,(\\])\/_next\//g, `$1${MEMBER}/_next/`)
}

async function login(page) {
  await page.goto(`${MEMBER}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(4000)
}

async function extractModal(page) {
  return page.evaluate(() => {
    const backdrop = document.querySelector('.app-modal')
    const panel = document.querySelector('.modal')
    if (!backdrop && !panel) {
      // drawer fallback
      const drawer = [...document.querySelectorAll('[class*="Drawer"], [class*="drawer"]')].find((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 280 && r.height > 200
      })
      return drawer ? drawer.outerHTML : ''
    }
    const wrap = document.createElement('div')
    wrap.setAttribute('data-modal-crawl', '1')
    wrap.style.cssText = 'position:relative;min-height:100vh;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:24px;'
    if (backdrop) {
      const b = backdrop.cloneNode(true)
      b.style.position = 'absolute'
      b.style.inset = '0'
      wrap.appendChild(b)
    }
    if (panel) {
      // include the fixed flex wrapper if present
      const shell = panel.parentElement && panel.parentElement !== document.body ? panel.parentElement : panel
      wrap.appendChild(shell.cloneNode(true))
    }
    return wrap.outerHTML
  })
}

async function saveModal(page, id) {
  fs.mkdirSync(MODAL_OUT, { recursive: true })
  const html = await extractModal(page)
  if (!html || html.length < 150) {
    console.log('  ✗', id, 'empty', html.length)
    await page.screenshot({ path: path.join(MODAL_OUT, `${id}-miss.png`) })
    return false
  }
  const clean = sanitize(html)
  fs.writeFileSync(path.join(MODAL_OUT, `${id}.html`), clean, 'utf8')
  fs.writeFileSync(path.join(OUT, `${id}.html`), clean, 'utf8')
  await page.screenshot({ path: path.join(MODAL_OUT, `${id}.png`) })
  await page.screenshot({ path: path.join(OUT, `${id}.png`) })
  console.log('  ✓', id, Math.round(clean.length / 1024) + 'KB', clean.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120))
  return true
}

async function closeModal(page) {
  await page.keyboard.press('Escape').catch(() => {})
  await page.waitForTimeout(500)
  await page.evaluate(() => {
    document.querySelectorAll('.app-modal, .modal').forEach((el) => {
      const root = el.closest('[data-modal-crawl]') || el.parentElement
      el.remove()
      if (root && root !== document.body) root.remove()
    })
  }).catch(() => {})
}

;(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await login(page)

  // Pass share
  {
    console.log('→ modal-pass-share')
    await page.goto(`${MEMBER}/en/community/147/membership/1502`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(4500)
    await page.locator('#itemName + button, button:has(svg)').evaluateAll
    const clicked = await page.evaluate(() => {
      const name = document.querySelector('#itemName')
      const btn = name?.parentElement?.querySelector('button')
      if (btn) {
        btn.click()
        return true
      }
      // fallback class
      const b = document.querySelector('button.hover\\:bg-primary-200')
      if (b) {
        b.click()
        return true
      }
      return false
    })
    console.log('  clicked', clicked)
    await page.waitForSelector('.app-modal, .modal', { timeout: 8000 })
    await page.waitForTimeout(600)
    await saveModal(page, 'modal-pass-share')
    await closeModal(page)
  }

  async function safe(label, fn) {
    try {
      console.log('→', label)
      await fn()
    } catch (e) {
      console.log('  ✗', label, e.message.split('\n')[0])
      await closeModal(page).catch(() => {})
    }
  }

  await safe('modal-shop-share', async () => {
    await page.goto(`${MEMBER}/en/community/147/item/1`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(4000)
    await page.evaluate(() => {
      const name = document.querySelector('#itemName')
      const btn = name?.parentElement?.querySelector('button')
      if (btn) btn.click()
      else document.querySelector('button.hover\\:bg-primary-200')?.click()
    })
    await page.waitForSelector('.app-modal, .modal', { timeout: 8000 })
    await page.waitForTimeout(600)
    await saveModal(page, 'modal-shop-share')
    await closeModal(page)
  })

  await safe('modal-pass-fullscreen', async () => {
    await page.goto(`${MEMBER}/en/community/147/membership/1502`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(3500)
    await page.getByRole('button', { name: /open fullscreen/i }).click({ force: true })
    await page.waitForTimeout(800)
    const html = await page.evaluate(() => {
      const fsEl = document.querySelector('.image-gallery-content.fullscreen, .fullscreen')
      return fsEl ? fsEl.outerHTML : ''
    })
    if (html) {
      const clean = sanitize(`<div data-modal-crawl="1" style="background:#000;min-height:100vh">${html}</div>`)
      fs.writeFileSync(path.join(OUT, 'modal-pass-fullscreen.html'), clean, 'utf8')
      fs.writeFileSync(path.join(MODAL_OUT, 'modal-pass-fullscreen.html'), clean, 'utf8')
      await page.screenshot({ path: path.join(OUT, 'modal-pass-fullscreen.png') })
      console.log('  ✓ modal-pass-fullscreen', Math.round(clean.length / 1024) + 'KB')
    } else console.log('  ✗ fullscreen empty')
    await page.keyboard.press('Escape')
  })

  await safe('modal-project-pass-more', async () => {
    await page.goto(`${MEMBER}/en/community/147/project/394?kind=membership`, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(4500)
    await page.locator('#memberCardContainer button:has-text("More")').first().click({ force: true })
    await page.waitForTimeout(1200)
    await page.waitForSelector('.app-modal, .modal, [class*="drawer" i]', { timeout: 8000 }).catch(() => {})
    await saveModal(page, 'modal-project-pass-more')
    await closeModal(page)
  })

  {
    const mobile = await (
      await browser.newContext({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        userAgent:
          'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
      })
    ).newPage()
    await login(mobile)
    try {
      console.log('→ modal-pass-share-mobile')
      await mobile.goto(`${MEMBER}/en/community/147/membership/1502`, { waitUntil: 'domcontentloaded' })
      await mobile.waitForTimeout(4500)
      await mobile.getByRole('button', { name: /share/i }).first().click()
      await mobile.waitForSelector('.app-modal, .modal', { timeout: 8000 })
      await mobile.waitForTimeout(600)
      await saveModal(mobile, 'modal-pass-share-mobile')
      await closeModal(mobile)
    } catch (e) {
      console.log('  ✗ modal-pass-share-mobile', e.message.split('\n')[0])
    }
    try {
      console.log('→ modal-pass-gallery-all-mobile')
      await mobile.goto(`${MEMBER}/en/community/147/membership/1502`, { waitUntil: 'domcontentloaded' })
      await mobile.waitForTimeout(4000)
      await mobile.getByRole('button', { name: /all\s*>/i }).first().click()
      await mobile.waitForTimeout(1000)
      await mobile.waitForSelector('.app-modal, .modal', { timeout: 5000 }).catch(() => {})
      await saveModal(mobile, 'modal-pass-gallery-all-mobile')
    } catch (e) {
      console.log('  ✗ modal-pass-gallery-all-mobile', e.message.split('\n')[0])
    }
    await mobile.context().close()
  }

  await browser.close()
  console.log('DONE_FINAL_MODALS')
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
