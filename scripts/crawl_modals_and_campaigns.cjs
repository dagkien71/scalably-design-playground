/**
 * Crawl: (1) key membership modals by opening actions on live pages
 *         (2) campaign-management-dev + campaign-dev sites
 */
const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core')
const fs = require('fs')
const path = require('path')

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const MEMBER = 'https://test-membership.scalably.com'
const OUT = path.join(__dirname, '..', 'src', 'cloned-pages')
const MODAL_OUT = path.join(OUT, '_live_raw', 'modals')
const CAMP_OUT = path.join(OUT, '_live_raw', 'campaign')

function sanitize(html) {
  html = html.replace(/src="\/_next\/image\?url=([^"&]+)[^"]*"/g, (_, u) => {
    let d = decodeURIComponent(u)
    if (!d.startsWith('http')) d = MEMBER + d
    return `src="${d}"`
  })
  return html.replace(/(["'\s,(\\])\/_next\//g, `$1${MEMBER}/_next/`)
}

async function waitSettled(page, ms = 2500) {
  try {
    await page.waitForLoadState('networkidle', { timeout: 12000 })
  } catch (_) {}
  await page.waitForTimeout(ms)
}

async function loginMembership(page) {
  await page.goto(`${MEMBER}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(4000)
}

async function saveModal(page, id, label) {
  fs.mkdirSync(MODAL_OUT, { recursive: true })
  // Prefer role=dialog / modal portals
  const html = await page.evaluate(() => {
    const dialogs = [
      ...document.querySelectorAll('[role="dialog"], [role="alertdialog"], .ReactModal__Content, [data-state="open"]')
    ]
    const overlay = document.querySelector('.ReactModal__Overlay, [class*="fixed"][class*="inset-0"][class*="z-"]')
    const pick = dialogs.sort((a, b) => b.getBoundingClientRect().width * b.getBoundingClientRect().height - a.getBoundingClientRect().width * a.getBoundingClientRect().height)[0]
    if (pick) {
      const wrap = document.createElement('div')
      wrap.setAttribute('data-modal-crawl', '1')
      if (overlay) wrap.appendChild(overlay.cloneNode(true))
      wrap.appendChild(pick.cloneNode(true))
      return wrap.outerHTML
    }
    // fallback: largest fixed overlay-ish node
    const fixed = [...document.querySelectorAll('div')].filter((d) => {
      const s = getComputedStyle(d)
      const r = d.getBoundingClientRect()
      return s.position === 'fixed' && r.width > 280 && r.height > 200 && parseInt(s.zIndex || '0', 10) >= 40
    })
    if (fixed[0]) return fixed[0].outerHTML
    return ''
  })
  if (!html) {
    console.log('  ✗ no modal DOM for', id, label)
    await page.screenshot({ path: path.join(MODAL_OUT, `${id}-miss.png`), fullPage: true })
    return false
  }
  const clean = sanitize(html)
  fs.writeFileSync(path.join(MODAL_OUT, `${id}.html`), clean, 'utf8')
  fs.writeFileSync(path.join(OUT, `${id}.html`), clean, 'utf8')
  await page.screenshot({ path: path.join(MODAL_OUT, `${id}.png`), fullPage: false })
  await page.screenshot({ path: path.join(OUT, `${id}.png`), fullPage: false })
  console.log('  ✓', id, Math.round(clean.length / 1024) + 'KB', label)
  return true
}

async function closeModal(page) {
  await page.keyboard.press('Escape').catch(() => {})
  await page.waitForTimeout(400)
  // click outside / close buttons
  const close = page.locator('button[aria-label="Close"], button:has-text("Close"), button:has-text("Cancel"), [data-dismiss]').first()
  if (await close.count()) await close.click({ timeout: 1500 }).catch(() => {})
  await page.waitForTimeout(300)
}

async function crawlMembershipModals(browser) {
  console.log('\n=== Membership modals ===')
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await loginMembership(page)

  const jobs = [
    {
      id: 'modal-pass-share',
      url: `${MEMBER}/en/community/147/membership/1502`,
      open: async () => {
        const btn = page.getByRole('button', { name: /share/i }).first()
        await btn.click({ timeout: 8000 })
      }
    },
    {
      id: 'modal-pass-gallery-all',
      url: `${MEMBER}/en/community/147/membership/1502`,
      open: async () => {
        // mobile gallery "All >" may be hidden on desktop — try fullscreen / All
        const all = page.getByRole('button', { name: /all\s*>/i }).first()
        if (await all.count()) await all.click({ timeout: 5000 })
        else await page.getByRole('button', { name: /open fullscreen|fullscreen/i }).first().click({ timeout: 5000 })
      }
    },
    {
      id: 'modal-shop-share',
      url: `${MEMBER}/en/community/147/item/1`,
      open: async () => {
        await page.getByRole('button', { name: /share/i }).first().click({ timeout: 8000 })
      }
    },
    {
      id: 'modal-limited-unlock',
      url: `${MEMBER}/en/community/147/item/500`,
      open: async () => {
        const unlock = page.getByRole('button', { name: /unlock|get access|login/i }).first()
        await unlock.click({ timeout: 8000 })
      }
    },
    {
      id: 'modal-project-more-menu',
      url: `${MEMBER}/en/community/147/project/394?kind=membership`,
      open: async () => {
        // first card More button
        await page.locator('button:has-text("More")').first().click({ timeout: 8000 })
      }
    },
    {
      id: 'modal-invite-links-create',
      url: `${MEMBER}/en/community/147?tab=invites`,
      open: async () => {
        const create = page.getByRole('button', { name: /create|new invite|generate/i }).first()
        await create.click({ timeout: 8000 })
      }
    },
    {
      id: 'modal-members-invite',
      url: `${MEMBER}/en/community/147?tab=members`,
      open: async () => {
        const invite = page.getByRole('button', { name: /invite/i }).first()
        await invite.click({ timeout: 8000 })
      }
    },
    {
      id: 'modal-wallet-actions',
      url: `${MEMBER}/en/my-wallet`,
      open: async () => {
        // try transfer / withdraw / filter chips
        const btn = page.getByRole('button', { name: /transfer|withdraw|filter|detail/i }).first()
        await btn.click({ timeout: 8000 })
      }
    }
  ]

  for (const job of jobs) {
    try {
      console.log('→', job.id)
      await page.goto(job.url, { waitUntil: 'domcontentloaded' })
      await waitSettled(page, 3500)
      await job.open()
      await page.waitForTimeout(1200)
      await saveModal(page, job.id, job.url)
      await closeModal(page)
    } catch (e) {
      console.log('  ✗', job.id, e.message)
      await page.screenshot({ path: path.join(MODAL_OUT, `${job.id}-error.png`), fullPage: true }).catch(() => {})
      await closeModal(page)
    }
  }

  // Mobile-viewport pass detail share + All gallery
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
    try {
      await mobile.goto(`${MEMBER}/en/community/147/membership/1502`, { waitUntil: 'domcontentloaded' })
      await waitSettled(mobile, 4000)
      await mobile.getByRole('button', { name: /share/i }).first().click({ timeout: 8000 })
      await mobile.waitForTimeout(1000)
      await saveModal(mobile, 'modal-pass-share-mobile', 'mobile share')
      await closeModal(mobile)
      await mobile.getByRole('button', { name: /all\s*>/i }).first().click({ timeout: 8000 })
      await mobile.waitForTimeout(1000)
      await saveModal(mobile, 'modal-pass-gallery-all-mobile', 'mobile all gallery')
    } catch (e) {
      console.log('  ✗ mobile modals', e.message)
    }
    await mobile.context().close()
  }

  await page.context().close()
}

async function tryLoginCampaign(page, base) {
  // Try common login paths
  for (const p of ['/en/login', '/login', '/']) {
    try {
      await page.goto(base + p, { waitUntil: 'domcontentloaded', timeout: 20000 })
      await page.waitForTimeout(1500)
      const email = page.locator('input[name="email"], input[type="email"], input[placeholder*="mail" i]').first()
      const pass = page.locator('input[name="password"], input[type="password"]').first()
      if ((await email.count()) && (await pass.count())) {
        await email.fill('camtu187zz@gmail.com')
        await pass.fill('Scablyapp123@')
        await page.locator('button[type="submit"], button:has-text("Login"), button:has-text("Sign in")').first().click()
        await page.waitForTimeout(4500)
        console.log('  logged in via', p, '→', page.url())
        return true
      }
    } catch (_) {}
  }
  return false
}

async function crawlSite(browser, base, prefix, routes) {
  console.log('\n=== Crawl', base, '===')
  fs.mkdirSync(CAMP_OUT, { recursive: true })
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await tryLoginCampaign(page, base)

  // Capture CSS once
  try {
    const cssUrls = await page.evaluate(() =>
      [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.href).filter(Boolean)
    )
    let cssBundle = ''
    for (const u of cssUrls.slice(0, 8)) {
      try {
        const res = await page.request.get(u)
        if (res.ok()) cssBundle += `\n/* ${u} */\n` + (await res.text())
      } catch (_) {}
    }
    if (cssBundle) {
      fs.writeFileSync(path.join(CAMP_OUT, `${prefix}-exact.css`), cssBundle, 'utf8')
      fs.writeFileSync(path.join(OUT, `${prefix}-exact.css`), cssBundle, 'utf8')
      console.log('  ✓ css', Math.round(cssBundle.length / 1024) + 'KB')
    }
  } catch (e) {
    console.log('  css fail', e.message)
  }

  for (const route of routes) {
    const id = `${prefix}-${route.id}`
    try {
      const url = route.url.startsWith('http') ? route.url : base + route.url
      console.log('→', id, url)
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 })
      await waitSettled(page, 3500)
      let html = await page.evaluate(() => document.body.innerHTML)
      html = sanitize(html)
      fs.writeFileSync(path.join(CAMP_OUT, `${id}.html`), html, 'utf8')
      fs.writeFileSync(path.join(OUT, `${id}.html`), html, 'utf8')
      await page.screenshot({ path: path.join(CAMP_OUT, `${id}.png`), fullPage: true })
      await page.screenshot({ path: path.join(OUT, `${id}.png`), fullPage: true })
      console.log('  ✓', id, Math.round(html.length / 1024) + 'KB', page.url())

      // open first modal-ish action if specified
      if (route.openModal) {
        try {
          await route.openModal(page)
          await page.waitForTimeout(1200)
          await saveModal(page, `${id}-modal`, route.id + ' modal')
          await closeModal(page)
        } catch (e) {
          console.log('  modal skip', e.message)
        }
      }
    } catch (e) {
      console.log('  ✗', id, e.message)
    }
  }
  await page.context().close()
}

;(async () => {
  fs.mkdirSync(MODAL_OUT, { recursive: true })
  fs.mkdirSync(CAMP_OUT, { recursive: true })
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })

  await crawlMembershipModals(browser)

  await crawlSite(browser, 'https://campaign-management-dev.scalably.com', 'campaign-mgmt', [
    { id: 'home', url: '/' },
    { id: 'login', url: '/en/login' },
    { id: 'campaigns', url: '/en/marketing-campaign-level-2' },
    { id: 'campaigns-nolang', url: '/marketing-campaign-level-2' },
    {
      id: 'campaigns-create',
      url: '/en/marketing-campaign-level-2',
      openModal: async (page) => {
        await page.getByRole('button', { name: /create|new|add/i }).first().click({ timeout: 8000 })
      }
    },
    { id: 'reports', url: '/en/report' },
    { id: 'notifications', url: '/en/notification' },
    { id: 'communities', url: '/en/community' },
    { id: 'profile', url: '/en/profile' }
  ])

  await crawlSite(browser, 'https://campaign-dev.scalably.com', 'campaign-dev', [
    { id: 'home', url: '/' },
    { id: 'login', url: '/en/login' },
    { id: 'campaigns', url: '/en/marketing-campaign-level-2' },
    { id: 'campaigns-nolang', url: '/marketing-campaign-level-2' },
    { id: 'invite-co', url: '/en/invite/demo' },
    { id: 'offers', url: '/en/offers' },
    { id: 'profile', url: '/en/profile' }
  ])

  await browser.close()
  console.log('\nDONE')
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
