/**
 * Hardened modal + campaign crawl (v2)
 * - Better selectors from membership-web source
 * - campaign-dev SSO via membership login?from=
 * - campaign-mgmt paths without broken /en/ variants
 */
const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core')
const fs = require('fs')
const path = require('path')

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const MEMBER = 'https://test-membership.scalably.com'
const OUT = path.join(__dirname, '..', 'src', 'cloned-pages')
const MODAL_OUT = path.join(OUT, '_live_raw', 'modals')
const CAMP_OUT = path.join(OUT, '_live_raw', 'campaign')
const EMAIL = 'camtu187zz@gmail.com'
const PASS = 'Scablyapp123@'

function sanitize(html, base = MEMBER) {
  html = html.replace(/src="\/_next\/image\?url=([^"&]+)[^"]*"/g, (_, u) => {
    let d = decodeURIComponent(u)
    if (!d.startsWith('http')) d = base + d
    return `src="${d}"`
  })
  return html.replace(/(["'\s,(\\])\/_next\//g, `$1${base}/_next/`)
}

async function waitSettled(page, ms = 2500) {
  try {
    await page.waitForLoadState('networkidle', { timeout: 15000 })
  } catch (_) {}
  await page.waitForTimeout(ms)
}

async function fillLogin(page) {
  const email = page.locator('input[name="email"], input[type="email"]').first()
  const pass = page.locator('input[name="password"], input[type="password"]').first()
  await email.waitFor({ timeout: 10000 })
  await email.fill(EMAIL)
  await pass.fill(PASS)
  await page.locator('button[type="submit"]').first().click()
  await page.waitForTimeout(4500)
}

async function loginMembership(page) {
  await page.goto(`${MEMBER}/en/login`, { waitUntil: 'domcontentloaded' })
  await fillLogin(page)
  console.log('  membership login →', page.url())
}

async function saveHtml(page, id, folder) {
  fs.mkdirSync(folder, { recursive: true })
  let html = await page.evaluate(() => document.body.innerHTML)
  html = sanitize(html)
  fs.writeFileSync(path.join(folder, `${id}.html`), html, 'utf8')
  fs.writeFileSync(path.join(OUT, `${id}.html`), html, 'utf8')
  await page.screenshot({ path: path.join(folder, `${id}.png`), fullPage: true })
  await page.screenshot({ path: path.join(OUT, `${id}.png`), fullPage: true })
  console.log('  ✓ page', id, Math.round(html.length / 1024) + 'KB', page.url())
  return html.length
}

async function extractModalHtml(page) {
  return page.evaluate(() => {
    const candidates = [
      ...document.querySelectorAll('[role="dialog"], [role="alertdialog"]'),
      ...document.querySelectorAll('.ReactModal__Content'),
      ...document.querySelectorAll('[class*="Modal"]'),
      ...document.querySelectorAll('[data-state="open"]')
    ].filter((el) => {
      const r = el.getBoundingClientRect()
      const s = getComputedStyle(el)
      return r.width > 200 && r.height > 120 && s.visibility !== 'hidden' && s.display !== 'none'
    })
    candidates.sort((a, b) => {
      const ar = a.getBoundingClientRect()
      const br = b.getBoundingClientRect()
      return br.width * br.height - ar.width * ar.height
    })
    const pick = candidates[0]
    if (!pick) {
      const fixed = [...document.querySelectorAll('body > div, #__next ~ div, #__next div')].filter((d) => {
        const s = getComputedStyle(d)
        const r = d.getBoundingClientRect()
        return (
          (s.position === 'fixed' || s.position === 'absolute') &&
          r.width > 280 &&
          r.height > 160 &&
          parseInt(s.zIndex || '0', 10) >= 30
        )
      })
      fixed.sort((a, b) => parseInt(getComputedStyle(b).zIndex || '0', 10) - parseInt(getComputedStyle(a).zIndex || '0', 10))
      if (!fixed[0]) return ''
      return fixed[0].outerHTML
    }
    const overlay =
      pick.closest('.ReactModal__Overlay') ||
      document.querySelector('.ReactModal__Overlay') ||
      pick.parentElement
    const wrap = document.createElement('div')
    wrap.setAttribute('data-modal-crawl', '1')
    wrap.appendChild((overlay || pick).cloneNode(true))
    return wrap.outerHTML
  })
}

async function saveModal(page, id) {
  fs.mkdirSync(MODAL_OUT, { recursive: true })
  const html = await extractModalHtml(page)
  if (!html || html.length < 80) {
    console.log('  ✗ no modal', id)
    await page.screenshot({ path: path.join(MODAL_OUT, `${id}-miss.png`), fullPage: true })
    return false
  }
  const clean = sanitize(html)
  fs.writeFileSync(path.join(MODAL_OUT, `${id}.html`), clean, 'utf8')
  fs.writeFileSync(path.join(OUT, `${id}.html`), clean, 'utf8')
  await page.screenshot({ path: path.join(MODAL_OUT, `${id}.png`) })
  await page.screenshot({ path: path.join(OUT, `${id}.png`) })
  console.log('  ✓ modal', id, Math.round(clean.length / 1024) + 'KB')
  return true
}

async function closeModal(page) {
  await page.keyboard.press('Escape').catch(() => {})
  await page.waitForTimeout(350)
  const close = page.locator('button[aria-label*="Close" i], button:has-text("Close"), button:has-text("Cancel")').first()
  if (await close.count()) await close.click({ timeout: 1200 }).catch(() => {})
  await page.waitForTimeout(250)
}

async function clickFirst(page, locators) {
  for (const loc of locators) {
    const el = typeof loc === 'string' ? page.locator(loc).first() : loc
    try {
      if (await el.count()) {
        await el.scrollIntoViewIfNeeded().catch(() => {})
        await el.click({ timeout: 5000, force: true })
        return true
      }
    } catch (_) {}
  }
  return false
}

async function crawlModals(browser) {
  console.log('\n=== Modals v2 ===')
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  await loginMembership(page)

  // Pass detail — desktop share (icon button often has no name)
  {
    await page.goto(`${MEMBER}/en/community/147/membership/1502`, { waitUntil: 'domcontentloaded' })
    await waitSettled(page, 4000)
    const ok = await clickFirst(page, [
      page.getByRole('button', { name: /share/i }),
      'button[aria-label*="Share" i]',
      'button[title*="Share" i]',
      // heuristic: header icon buttons near back
      'button:has(svg):near(:text("Coffee Lover"), 400)',
      '.image-gallery button >> nth=0'
    ])
    // fallback: evaluate click onShare-looking buttons in header
    if (!ok) {
      await page.evaluate(() => {
        const btns = [...document.querySelectorAll('button')]
        const share = btns.find((b) => /share/i.test(b.getAttribute('aria-label') || b.title || b.textContent || ''))
        if (share) share.click()
        else {
          // desktop gallery top-right icon cluster — last icon button in first toolbar
          const toolbar = document.querySelector('.image-gallery-icon, .image-gallery-fullscreen-button')
          const icons = [...document.querySelectorAll('button')].filter((b) => {
            const r = b.getBoundingClientRect()
            return r.top < 120 && r.right > window.innerWidth - 120 && r.width < 60
          })
          icons[icons.length - 1]?.click()
        }
      })
    }
    await page.waitForTimeout(1200)
    await saveModal(page, 'modal-pass-share')
    await closeModal(page)

    // fullscreen gallery
    await clickFirst(page, [
      page.getByRole('button', { name: /fullscreen|open fullscreen/i }),
      '.image-gallery-fullscreen-button',
      'button[aria-label*="Full" i]'
    ])
    await page.waitForTimeout(1000)
    await saveModal(page, 'modal-pass-fullscreen')
    await closeModal(page)
  }

  // Shop item share + checkout/get
  {
    await page.goto(`${MEMBER}/en/community/147/item/1`, { waitUntil: 'domcontentloaded' })
    await waitSettled(page, 4000)
    await page.evaluate(() => {
      const btns = [...document.querySelectorAll('button')]
      const share = btns.find((b) => /share/i.test(b.getAttribute('aria-label') || b.title || ''))
      share?.click()
    })
    await page.waitForTimeout(1000)
    await saveModal(page, 'modal-shop-share')
    await closeModal(page)

    await clickFirst(page, [
      page.getByRole('button', { name: /get now|buy|add to cart|checkout/i }),
      'button:has-text("Get Now")',
      'button:has-text("Buy")'
    ])
    await page.waitForTimeout(1200)
    await saveModal(page, 'modal-shop-buy')
    await closeModal(page)
  }

  // Limited access unlock
  {
    await page.goto(`${MEMBER}/en/community/147/item/500`, { waitUntil: 'domcontentloaded' })
    await waitSettled(page, 4000)
    await clickFirst(page, [
      page.getByRole('button', { name: /unlock|get access|contact|login|request/i }),
      'button:has-text("Unlock")',
      'button:has-text("Get Access")',
      'a:has-text("Login")'
    ])
    await page.waitForTimeout(1200)
    await saveModal(page, 'modal-limited-unlock')
    await closeModal(page)
  }

  // Project More on itemCard (not toolbar)
  {
    await page.goto(`${MEMBER}/en/community/147/project/394?kind=membership`, { waitUntil: 'domcontentloaded' })
    await waitSettled(page, 4500)
    await clickFirst(page, [
      '#memberCardContainer button:has-text("More")',
      '.itemCard button:has-text("More")',
      'button.bg-primary-700:has-text("More")'
    ])
    await page.waitForTimeout(1000)
    await saveModal(page, 'modal-project-pass-more')
    await closeModal(page)
  }

  // Invites tab create
  {
    await page.goto(`${MEMBER}/en/community/147?tab=invites`, { waitUntil: 'domcontentloaded' })
    await waitSettled(page, 4000)
    await clickFirst(page, [
      'button:has-text("Create")',
      'button:has-text("New")',
      'button:has-text("Generate")',
      'button:has-text("Add")',
      page.getByRole('button', { name: /create|generate|new link/i })
    ])
    await page.waitForTimeout(1200)
    await saveModal(page, 'modal-invite-create')
    await closeModal(page)
  }

  // Members invite admin
  {
    await page.goto(`${MEMBER}/en/community/147?tab=members`, { waitUntil: 'domcontentloaded' })
    await waitSettled(page, 4000)
    await clickFirst(page, [
      'button:has-text("Invite")',
      page.getByRole('button', { name: /invite member|invite admin|invite/i })
    ])
    await page.waitForTimeout(1200)
    await saveModal(page, 'modal-members-invite')
    await closeModal(page)
  }

  // Promotions create is a page; open row action modal if any
  {
    await page.goto(`${MEMBER}/en/community/147?tab=promotionCode`, { waitUntil: 'domcontentloaded' })
    await waitSettled(page, 4000)
    await clickFirst(page, [
      'button:has-text("Create")',
      'a:has-text("Create")',
      'button[aria-label*="more" i]',
      'button:has(svg)'
    ])
    await page.waitForTimeout(1000)
    // if navigated to create page, still save; else modal
    if (page.url().includes('promotion-code/create')) {
      await saveHtml(page, 'modal-promo-create-page', MODAL_OUT)
    } else {
      await saveModal(page, 'modal-promo-actions')
    }
    await closeModal(page)
  }

  // Mobile share + all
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
    await loginMembership(mobile)
    await mobile.goto(`${MEMBER}/en/community/147/membership/1502`, { waitUntil: 'domcontentloaded' })
    await waitSettled(mobile, 4000)
    await clickFirst(mobile, [
      mobile.getByRole('button', { name: /share/i }),
      'button[aria-label*="Share" i]'
    ])
    await mobile.waitForTimeout(1000)
    await saveModal(mobile, 'modal-pass-share-mobile')
    await closeModal(mobile)
    await clickFirst(mobile, [mobile.getByRole('button', { name: /all\s*>/i }), 'button:has-text("All")'])
    await mobile.waitForTimeout(1000)
    await saveModal(mobile, 'modal-pass-gallery-all-mobile')
    await mobile.context().close()
  }

  await ctx.close()
}

async function crawlCampaignMgmt(browser) {
  console.log('\n=== campaign-management-dev ===')
  fs.mkdirSync(CAMP_OUT, { recursive: true })
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await page.goto('https://campaign-management-dev.scalably.com/login', { waitUntil: 'domcontentloaded' }).catch(() => {})
  await page.goto('https://campaign-management-dev.scalably.com/en/login', { waitUntil: 'domcontentloaded' })
  await fillLogin(page)
  console.log('  →', page.url())

  // CSS
  try {
    const cssUrls = await page.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.href))
    let css = ''
    for (const u of cssUrls.slice(0, 10)) {
      try {
        const res = await page.request.get(u)
        if (res.ok()) css += `\n/* ${u} */\n` + (await res.text())
      } catch (_) {}
    }
    if (css) {
      fs.writeFileSync(path.join(CAMP_OUT, 'campaign-mgmt-exact.css'), css, 'utf8')
      fs.writeFileSync(path.join(OUT, 'campaign-mgmt-exact.css'), css, 'utf8')
      console.log('  ✓ css', Math.round(css.length / 1024) + 'KB')
    }
  } catch (_) {}

  const routes = [
    { id: 'campaign-mgmt-list', url: 'https://campaign-management-dev.scalably.com/marketing-campaign-level-2' },
    { id: 'campaign-mgmt-home', url: 'https://campaign-management-dev.scalably.com/' },
    { id: 'campaign-mgmt-community', url: 'https://campaign-management-dev.scalably.com/community' },
    { id: 'campaign-mgmt-report', url: 'https://campaign-management-dev.scalably.com/report' },
    { id: 'campaign-mgmt-notification', url: 'https://campaign-management-dev.scalably.com/notification' },
    { id: 'campaign-mgmt-profile', url: 'https://campaign-management-dev.scalably.com/profile' },
    { id: 'campaign-mgmt-offers', url: 'https://campaign-management-dev.scalably.com/offers' }
  ]
  for (const r of routes) {
    try {
      await page.goto(r.url, { waitUntil: 'domcontentloaded', timeout: 30000 })
      await waitSettled(page, 3500)
      await saveHtml(page, r.id, CAMP_OUT)
      // try open create drawer on list
      if (r.id === 'campaign-mgmt-list') {
        const opened = await clickFirst(page, [
          'button:has-text("Create")',
          'button:has-text("New")',
          'button:has-text("Add")',
          page.getByRole('button', { name: /create|new campaign|add/i })
        ])
        if (opened) {
          await page.waitForTimeout(1500)
          await saveModal(page, 'modal-campaign-mgmt-create')
          // also save full page with drawer open
          await saveHtml(page, 'campaign-mgmt-list-create-open', CAMP_OUT)
          await closeModal(page)
        }
        // open first row detail if any
        const row = page.locator('table tbody tr, [class*="card"], a[href*="marketing-campaign"]').first()
        if (await row.count()) {
          await row.click({ timeout: 5000 }).catch(() => {})
          await waitSettled(page, 3000)
          if (page.url().includes('marketing-campaign-level-2/')) {
            await saveHtml(page, 'campaign-mgmt-detail', CAMP_OUT)
          }
        }
      }
    } catch (e) {
      console.log('  ✗', r.id, e.message)
    }
  }
  await page.context().close()
}

async function crawlCampaignDev(browser) {
  console.log('\n=== campaign-dev (SSO) ===')
  fs.mkdirSync(CAMP_OUT, { recursive: true })
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()

  // Hit campaign-dev so it redirects to membership login?from=
  await page.goto('https://campaign-dev.scalably.com/marketing-campaign-level-2', {
    waitUntil: 'domcontentloaded',
    timeout: 30000
  })
  await page.waitForTimeout(2000)
  console.log('  redirect', page.url())
  if (page.url().includes('login')) {
    await fillLogin(page)
    await page.waitForTimeout(3000)
    // if still on membership, manually go back to campaign-dev with cookies
    if (!page.url().includes('campaign-dev')) {
      await page.goto('https://campaign-dev.scalably.com/marketing-campaign-level-2', {
        waitUntil: 'domcontentloaded',
        timeout: 30000
      })
      await waitSettled(page, 4000)
    }
  }
  console.log('  after auth', page.url())

  // CSS
  try {
    const cssUrls = await page.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.href))
    let css = ''
    for (const u of cssUrls.slice(0, 10)) {
      try {
        const res = await page.request.get(u)
        if (res.ok()) css += `\n/* ${u} */\n` + (await res.text())
      } catch (_) {}
    }
    if (css) {
      fs.writeFileSync(path.join(CAMP_OUT, 'campaign-dev-exact.css'), css, 'utf8')
      fs.writeFileSync(path.join(OUT, 'campaign-dev-exact.css'), css, 'utf8')
      console.log('  ✓ css', Math.round(css.length / 1024) + 'KB')
    }
  } catch (_) {}

  const routes = [
    { id: 'campaign-dev-list', url: 'https://campaign-dev.scalably.com/marketing-campaign-level-2' },
    { id: 'campaign-dev-home', url: 'https://campaign-dev.scalably.com/' },
    { id: 'campaign-dev-offers', url: 'https://campaign-dev.scalably.com/offers' },
    { id: 'campaign-dev-profile', url: 'https://campaign-dev.scalably.com/profile' },
    { id: 'campaign-dev-community', url: 'https://campaign-dev.scalably.com/community' },
    { id: 'campaign-dev-notification', url: 'https://campaign-dev.scalably.com/notification' }
  ]
  for (const r of routes) {
    try {
      await page.goto(r.url, { waitUntil: 'domcontentloaded', timeout: 30000 })
      await waitSettled(page, 3500)
      // if bounced to login again, stop
      if (page.url().includes('/login')) {
        console.log('  ✗ still login wall', r.id, page.url())
        await saveHtml(page, r.id + '-loginwall', CAMP_OUT)
        continue
      }
      await saveHtml(page, r.id, CAMP_OUT)
      if (r.id === 'campaign-dev-list') {
        const opened = await clickFirst(page, [
          'button:has-text("Create")',
          'button:has-text("New")',
          page.getByRole('button', { name: /create|new|add/i })
        ])
        if (opened) {
          await page.waitForTimeout(1500)
          await saveModal(page, 'modal-campaign-dev-create')
          await saveHtml(page, 'campaign-dev-list-create-open', CAMP_OUT)
          await closeModal(page)
        }
      }
    } catch (e) {
      console.log('  ✗', r.id, e.message)
    }
  }
  await page.context().close()
}

;(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  await crawlModals(browser)
  await crawlCampaignMgmt(browser)
  await crawlCampaignDev(browser)
  await browser.close()
  console.log('\nDONE_V2')
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
