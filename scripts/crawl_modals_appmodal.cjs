/**
 * Crawl Scalably .app-modal portals (from Modal/index.tsx createPortal).
 */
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

async function saveAppModal(page, id) {
  fs.mkdirSync(MODAL_OUT, { recursive: true })
  const html = await page.evaluate(() => {
    const modal = document.querySelector('.app-modal')
    if (modal) return modal.outerHTML
    // drawers / sheets sometimes use other wrappers
    const alt = [...document.querySelectorAll('[class*="drawer"], [class*="Drawer"], [role="dialog"]')].find((el) => {
      const r = el.getBoundingClientRect()
      const s = getComputedStyle(el)
      return r.width > 200 && r.height > 120 && s.display !== 'none'
    })
    return alt ? alt.outerHTML : ''
  })
  if (!html || html.length < 80) {
    console.log('  ✗', id)
    await page.screenshot({ path: path.join(MODAL_OUT, `${id}-miss.png`) })
    return false
  }
  const clean = sanitize(html)
  fs.writeFileSync(path.join(MODAL_OUT, `${id}.html`), clean, 'utf8')
  fs.writeFileSync(path.join(OUT, `${id}.html`), clean, 'utf8')
  await page.screenshot({ path: path.join(MODAL_OUT, `${id}.png`) })
  await page.screenshot({ path: path.join(OUT, `${id}.png`) })
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 120)
  console.log('  ✓', id, Math.round(clean.length / 1024) + 'KB', text)
  return true
}

async function closeModal(page) {
  await page.keyboard.press('Escape').catch(() => {})
  await page.waitForTimeout(400)
  await page.locator('.app-modal button').filter({ hasText: /close|cancel/i }).first().click({ timeout: 1000 }).catch(() => {})
  await page.evaluate(() => document.querySelector('.app-modal')?.remove())
  await page.waitForTimeout(200)
}

;(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await login(page)

  const jobs = [
    {
      id: 'modal-pass-share',
      url: `${MEMBER}/en/community/147/membership/1502`,
      open: async () => {
        // Prefer explicit share control; fallback top-right icon cluster
        const via = await page.evaluate(() => {
          const all = [...document.querySelectorAll('button,a')]
          const labeled = all.find((el) => /share/i.test(`${el.getAttribute('aria-label') || ''}${el.getAttribute('title') || ''}`))
          if (labeled) {
            labeled.click()
            return 'labeled'
          }
          return ''
        })
        if (!via) {
          // membership detail desktop may show share in page actions
          await page.locator('button').filter({ has: page.locator('svg') }).nth(-1).click({ force: true }).catch(() => {})
        }
        await page.waitForSelector('.app-modal', { timeout: 6000 })
      }
    },
    {
      id: 'modal-shop-share',
      url: `${MEMBER}/en/community/147/item/1`,
      open: async () => {
        await page.evaluate(() => {
          const el = [...document.querySelectorAll('button,a')].find((e) =>
            /share/i.test(`${e.getAttribute('aria-label') || ''}${e.getAttribute('title') || ''}`)
          )
          el?.click()
        })
        await page.waitForSelector('.app-modal', { timeout: 6000 })
      }
    },
    {
      id: 'modal-shop-buy',
      url: `${MEMBER}/en/community/147/item/1`,
      open: async () => {
        await page.getByRole('button', { name: /get now|buy|add to cart|checkout/i }).first().click({ timeout: 8000 })
        await page.waitForSelector('.app-modal', { timeout: 6000 })
      }
    },
    {
      id: 'modal-project-pass-more',
      url: `${MEMBER}/en/community/147/project/394?kind=membership`,
      open: async () => {
        await page.locator('#memberCardContainer button:has-text("More")').first().click({ timeout: 10000, force: true })
        await page.waitForSelector('.app-modal, [class*="drawer"], [class*="Drawer"]', { timeout: 6000 })
      }
    },
    {
      id: 'modal-invite-create',
      url: `${MEMBER}/en/community/147?tab=invites`,
      open: async () => {
        await page.locator('button:has-text("Create"), button:has-text("Generate"), button:has-text("New")').first().click({
          timeout: 8000,
          force: true
        })
        await page.waitForSelector('.app-modal', { timeout: 6000 })
      }
    },
    {
      id: 'modal-members-invite',
      url: `${MEMBER}/en/community/147?tab=members`,
      open: async () => {
        await page.locator('button:has-text("Invite")').first().click({ timeout: 8000, force: true })
        await page.waitForSelector('.app-modal', { timeout: 6000 })
      }
    },
    {
      id: 'modal-gifting',
      url: `${MEMBER}/en/community/147/membership/1502`,
      open: async () => {
        await page.locator('button:has-text("Gift"), button:has-text("Send Gift"), a:has-text("Gift")').first().click({
          timeout: 8000,
          force: true
        })
        await page.waitForSelector('.app-modal', { timeout: 6000 })
      }
    }
  ]

  for (const job of jobs) {
    try {
      console.log('→', job.id)
      await page.goto(job.url, { waitUntil: 'domcontentloaded' })
      await page.waitForTimeout(3500)
      await job.open()
      await page.waitForTimeout(800)
      await saveAppModal(page, job.id)
      await closeModal(page)
    } catch (e) {
      console.log('  ✗', job.id, e.message.split('\n')[0])
      await page.screenshot({ path: path.join(MODAL_OUT, `${job.id}-error.png`), fullPage: true }).catch(() => {})
      await closeModal(page)
    }
  }

  // Mobile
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
    for (const job of [
      {
        id: 'modal-pass-share-mobile',
        open: async () => {
          await mobile.goto(`${MEMBER}/en/community/147/membership/1502`, { waitUntil: 'domcontentloaded' })
          await mobile.waitForTimeout(4000)
          await mobile.getByRole('button', { name: /share/i }).first().click({ timeout: 8000 })
          await mobile.waitForSelector('.app-modal', { timeout: 6000 })
        }
      },
      {
        id: 'modal-pass-gallery-all-mobile',
        open: async () => {
          await mobile.goto(`${MEMBER}/en/community/147/membership/1502`, { waitUntil: 'domcontentloaded' })
          await mobile.waitForTimeout(4000)
          await mobile.getByRole('button', { name: /all\s*>/i }).first().click({ timeout: 8000 })
          await mobile.waitForSelector('.app-modal, [role="dialog"]', { timeout: 6000 })
        }
      }
    ]) {
      try {
        console.log('→', job.id)
        await job.open()
        await mobile.waitForTimeout(800)
        await saveAppModal(mobile, job.id)
        await closeModal(mobile)
      } catch (e) {
        console.log('  ✗', job.id, e.message.split('\n')[0])
      }
    }
    await mobile.context().close()
  }

  await browser.close()
  console.log('DONE_APP_MODAL')
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
