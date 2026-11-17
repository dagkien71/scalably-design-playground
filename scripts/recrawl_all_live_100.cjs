/**
 * Recrawl Scalably test-membership pages as 100% live HTML dumps.
 * No hand-built UI — only document.body.innerHTML after real navigation/clicks.
 */
const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core')
const fs = require('fs')
const path = require('path')

const BASE = 'https://test-membership.scalably.com'
const OUT = path.join(__dirname, '..', 'src', 'cloned-pages')
const RAW = path.join(OUT, '_live_raw')
const META = path.join(RAW, 'crawl_meta.json')

const EMAIL = 'camtu187zz@gmail.com'
const PASSWORD = 'Scablyapp123@'
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const COMMUNITY = 147
const PROJECT = 394 // known populated project from prior crawls

function ensureDirs() {
  for (const d of [OUT, RAW, path.join(RAW, 'desktop'), path.join(RAW, 'mobile')]) {
    fs.mkdirSync(d, { recursive: true })
  }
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
    await page.waitForLoadState('networkidle', { timeout: 15000 })
  } catch (_) {}
  try {
    await page.waitForFunction(() => {
      const shimmers = document.querySelectorAll('[class*="shimmer"], [class*="Skeleton"], [class*="skeleton"]')
      return shimmers.length === 0
    }, { timeout: 8000 })
  } catch (_) {}
  await page.waitForTimeout(ms)
}

async function dump(page, id, note = '') {
  let html = await page.evaluate(() => document.body.innerHTML)
  html = sanitizeHtml(html)
  const viewport = page.viewportSize()?.width >= 1000 ? 'desktop' : 'mobile'
  const rawPath = path.join(RAW, viewport, `${id}.html`)
  fs.writeFileSync(rawPath, html, 'utf8')
  await page.screenshot({
    path: path.join(RAW, viewport, `${id}.png`),
    fullPage: true
  })
  const info = {
    id,
    viewport,
    note,
    url: page.url(),
    bytes: html.length,
    hasNextData: html.includes('__NEXT_DATA__'),
    nextAssetCount: (html.match(/\/_next\//g) || []).length,
    at: new Date().toISOString()
  }
  console.log(`  ✓ [${viewport}] ${id}  ${Math.round(html.length / 1024)}KB  ${page.url()}  ${note}`)
  return { html, info }
}

async function login(page) {
  console.log('Logging in...')
  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded', timeout: 45000 })
  await page.waitForTimeout(1500)
  await page.locator('input[name="email"]').fill(EMAIL)
  await page.locator('input[name="password"]').fill(PASSWORD)
  await Promise.all([
    page.waitForNavigation({ timeout: 25000 }).catch(() => null),
    page.locator('button[type="submit"]').click()
  ])
  await page.waitForTimeout(4000)
  console.log('After login:', page.url())
}

async function gotoDump(page, id, url, note = '') {
  console.log(`→ ${id}`)
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 })
  await waitSettled(page)
  return dump(page, id, note)
}

async function discoverShopAndMembership(page) {
  const result = { itemIds: [], membershipIds: [], shopIds: [], projectIds: [PROJECT] }
  await page.goto(`${BASE}/en/community/${COMMUNITY}?tab=items`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 3000)
  const items = await page.evaluate(() => {
    const hrefs = Array.from(document.querySelectorAll('a[href*="/item/"]')).map((a) => a.getAttribute('href') || '')
    const ids = hrefs
      .map((h) => {
        const m = h.match(/\/item\/(\d+)/)
        return m ? m[1] : null
      })
      .filter(Boolean)
    return Array.from(new Set(ids)).slice(0, 3)
  })
  result.itemIds = items

  await page.goto(`${BASE}/en/community/${COMMUNITY}?tab=membership`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 3000)
  const mems = await page.evaluate(() => {
    const hrefs = Array.from(document.querySelectorAll('a[href*="/membership/"]')).map((a) => a.getAttribute('href') || '')
    const ids = hrefs
      .map((h) => {
        const m = h.match(/\/membership\/(\d+)/)
        return m ? m[1] : null
      })
      .filter(Boolean)
    return Array.from(new Set(ids)).slice(0, 3)
  })
  result.membershipIds = mems

  await page.goto(`${BASE}/en/community/${COMMUNITY}/review`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 3000)
  const shops = await page.evaluate(() => {
    const hrefs = Array.from(document.querySelectorAll('a[href*="/review/shop/"]')).map((a) => a.getAttribute('href') || '')
    const ids = hrefs
      .map((h) => {
        const m = h.match(/\/review\/shop\/(\d+)/)
        return m ? m[1] : null
      })
      .filter(Boolean)
    return Array.from(new Set(ids)).slice(0, 2)
  })
  result.shopIds = shops

  await page.goto(`${BASE}/en/community/${COMMUNITY}?tab=projects`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 3000)
  const projects = await page.evaluate(() => {
    const hrefs = Array.from(document.querySelectorAll('a[href*="/project/"]')).map((a) => a.getAttribute('href') || '')
    const ids = hrefs
      .map((h) => {
        const m = h.match(/\/project\/(\d+)/)
        return m ? m[1] : null
      })
      .filter(Boolean)
    return Array.from(new Set(ids)).slice(0, 5)
  })
  if (projects.length) result.projectIds = projects

  console.log('Discovered:', JSON.stringify(result))
  return result
}

async function captureOpenPortal(page, id, clickSelectors, note) {
  for (const sel of clickSelectors) {
    const loc = page.locator(sel).first()
    if (await loc.count()) {
      try {
        await loc.click({ timeout: 4000 })
        await page.waitForTimeout(2000)
        break
      } catch (_) {}
    }
  }
  // Prefer portal/dialog content if present; still dump full body for fidelity
  return dump(page, id, note)
}

async function runViewport(browser, viewportName, size, discovered) {
  console.log(`\n======== ${viewportName.toUpperCase()} ${size.width}x${size.height} ========`)
  const context = await browser.newContext({
    viewport: size,
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    storageState: undefined
  })
  const page = await context.newPage()
  const meta = []

  await login(page)
  await context.storageState({ path: path.join(OUT, 'auth-session.json') })

  const projectId = discovered.projectIds[0] || PROJECT
  const itemId = discovered.itemIds[0] || '1'
  const itemId2 = discovered.itemIds[1] || discovered.itemIds[0] || '2'
  const membershipId = discovered.membershipIds[0] || '1502'
  const shopId = discovered.shopIds[0] || '1'

  // --- Batch A: Rewards + Wallet ---
  meta.push((await gotoDump(page, 'auth-my-rewards', `${BASE}/en/my-rewards`, 'rewards')).info)
  meta.push((await gotoDump(page, 'auth-my-wallet', `${BASE}/en/my-wallet`, 'wallet')).info)

  // --- Batch E partial: Settings, Archived ---
  meta.push((await gotoDump(page, 'auth-settings', `${BASE}/en/setting`, 'account settings')).info)
  meta.push((await gotoDump(page, 'auth-community-archived', `${BASE}/en/community/archived`, 'archived')).info)

  // --- Community store + management tabs ---
  meta.push((await gotoDump(page, 'auth-community-147', `${BASE}/en/community/${COMMUNITY}`, 'community home')).info)
  meta.push((await gotoDump(page, 'auth-community-147-items', `${BASE}/en/community/${COMMUNITY}?tab=items`, 'product list')).info)
  meta.push((await gotoDump(page, 'auth-community-147-membership', `${BASE}/en/community/${COMMUNITY}?tab=membership`, 'member cards')).info)
  meta.push((await gotoDump(page, 'auth-community-147-projects', `${BASE}/en/community/${COMMUNITY}?tab=projects`, 'mgmt projects')).info)
  meta.push((await gotoDump(page, 'auth-community-147-promotionCode', `${BASE}/en/community/${COMMUNITY}?tab=promotionCode`, 'mgmt promotions')).info)
  meta.push((await gotoDump(page, 'auth-community-147-giftEvent', `${BASE}/en/community/${COMMUNITY}?tab=giftEvent`, 'mgmt gift event')).info)
  meta.push((await gotoDump(page, 'auth-community-147-members', `${BASE}/en/community/${COMMUNITY}?tab=members`, 'mgmt members')).info)

  // Shop gear: open settings gear if visible on community
  await page.goto(`${BASE}/en/community/${COMMUNITY}`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 2000)
  meta.push(
    (
      await captureOpenPortal(
        page,
        'auth-community-147-shop-gear',
        [
          'button:has(svg):near(:text("Shop"))',
          '[class*="hover:rotate"]',
          'h5:has-text("Shop") + div span',
          'div:has(> h5:has-text("Shop")) button',
          'div:has(> h5:has-text("Shop")) [class*="cursor-pointer"] svg'
        ],
        'shop gear open attempt'
      )
    ).info
  )

  // --- Batch C: Review + banner config (real route) ---
  meta.push((await gotoDump(page, 'auth-community-review', `${BASE}/en/community/${COMMUNITY}/review`, 'review')).info)
  meta.push(
    (
      await gotoDump(
        page,
        'auth-community-review-banner',
        `${BASE}/en/community/${COMMUNITY}/review/banner`,
        'review banner edit'
      )
    ).info
  )
  meta.push(
    (
      await gotoDump(
        page,
        'auth-community-review-shop',
        `${BASE}/en/community/${COMMUNITY}/review/shop/${shopId}`,
        `review shop ${shopId}`
      )
    ).info
  )

  // Review gear click (sidebar) — capture open submenu if any
  await page.goto(`${BASE}/en/community/${COMMUNITY}/review`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 2000)
  meta.push(
    (
      await captureOpenPortal(
        page,
        'auth-community-review-gear',
        [
          'div:has(> h5:has-text("Review")) [class*="cursor-pointer"]',
          'h5:has-text("Review") + div',
          'button[title*="Edit"]',
          'a[href*="/review/banner"]'
        ],
        'review gear open attempt'
      )
    ).info
  )

  // --- Batch D: Detail item + membership ---
  meta.push(
    (
      await gotoDump(
        page,
        'auth-shop-item-detail',
        `${BASE}/en/community/${COMMUNITY}/item/${itemId}`,
        `item ${itemId}`
      )
    ).info
  )
  meta.push(
    (
      await gotoDump(
        page,
        'auth-shop-item-detail-2',
        `${BASE}/en/community/${COMMUNITY}/item/${itemId2}`,
        `item ${itemId2}`
      )
    ).info
  )
  meta.push(
    (
      await gotoDump(
        page,
        'auth-card-detail',
        `${BASE}/en/community/${COMMUNITY}/membership/${membershipId}`,
        `membership ${membershipId}`
      )
    ).info
  )

  // --- Batch B: Project detail tabs + real create/edit routes ---
  const kinds = [
    ['membership', 'pass'],
    ['voucher', 'gift'],
    ['items', 'products'],
    ['crowdfunding', 'crowdfunding'],
    ['orders', 'orders'],
    ['members', 'members']
  ]
  for (const [kind, label] of kinds) {
    meta.push(
      (
        await gotoDump(
          page,
          `auth-community-project-detail-${label}`,
          `${BASE}/en/community/${COMMUNITY}/project/${projectId}?kind=${kind}`,
          `project ${projectId} ${kind}`
        )
      ).info
    )
  }

  meta.push(
    (
      await gotoDump(
        page,
        'auth-community-project',
        `${BASE}/en/community/${COMMUNITY}/project`,
        'project list route'
      )
    ).info
  )
  meta.push(
    (
      await gotoDump(
        page,
        'auth-community-project-create',
        `${BASE}/en/community/${COMMUNITY}/project/create`,
        'create project wizard'
      )
    ).info
  )
  meta.push(
    (
      await gotoDump(
        page,
        'auth-community-project-edit',
        `${BASE}/en/community/${COMMUNITY}/project/${projectId}/edit`,
        'edit project'
      )
    ).info
  )
  meta.push(
    (
      await gotoDump(
        page,
        'auth-community-project-create-pass',
        `${BASE}/en/community/${COMMUNITY}/project/${projectId}/membership/create`,
        'create pass PAGE (not fake modal)'
      )
    ).info
  )
  meta.push(
    (
      await gotoDump(
        page,
        'auth-community-project-create-gift',
        `${BASE}/en/community/${COMMUNITY}/project/${projectId}/gift/create`,
        'create gift PAGE'
      )
    ).info
  )
  meta.push(
    (
      await gotoDump(
        page,
        'auth-community-project-create-crowdfunding',
        `${BASE}/en/community/${COMMUNITY}/project/${projectId}/crowdfunding/create`,
        'create crowdfunding PAGE'
      )
    ).info
  )
  meta.push(
    (
      await gotoDump(
        page,
        'auth-community-project-preview-add-item',
        `${BASE}/en/community/${COMMUNITY}/project/${projectId}/items/preview-add`,
        'add product PAGE'
      )
    ).info
  )

  // Publish desktop copies into cloned-pages (primary files used by App)
  if (viewportName === 'desktop') {
    const publishMap = {
      'auth-my-rewards': 'auth-my-rewards.html',
      'auth-my-wallet': 'auth-my-wallet.html',
      'auth-settings': 'auth-settings.html',
      'auth-community-archived': 'auth-community-archived.html',
      'auth-community-147': 'auth-community-147.html',
      'auth-community-review': 'auth-community-review.html',
      'auth-community-review-shop': 'auth-community-review-shop.html',
      'auth-shop-item-detail': 'auth-shop-item-detail.html',
      'auth-shop-item-detail-2': 'auth-shop-item-detail-2.html',
      'auth-card-detail': 'auth-card-detail.html',
      'auth-community-project': 'auth-community-project.html',
      'auth-community-project-create': 'auth-community-project-create.html'
    }
    for (const [srcId, destName] of Object.entries(publishMap)) {
      const src = path.join(RAW, 'desktop', `${srcId}.html`)
      if (fs.existsSync(src)) {
        fs.copyFileSync(src, path.join(OUT, destName))
        const pngSrc = path.join(RAW, 'desktop', `${srcId}.png`)
        if (fs.existsSync(pngSrc)) fs.copyFileSync(pngSrc, path.join(OUT, destName.replace('.html', '.png')))
      }
    }
    // Keep mobile detail dumps as companion files
  }

  if (viewportName === 'mobile') {
    for (const id of ['auth-shop-item-detail', 'auth-shop-item-detail-2', 'auth-card-detail', 'auth-my-rewards', 'auth-my-wallet']) {
      const src = path.join(RAW, 'mobile', `${id}.html`)
      if (fs.existsSync(src)) {
        fs.copyFileSync(src, path.join(OUT, `${id}-mobile.html`))
        const pngSrc = path.join(RAW, 'mobile', `${id}.png`)
        if (fs.existsSync(pngSrc)) fs.copyFileSync(pngSrc, path.join(OUT, `${id}-mobile.png`))
      }
    }
    // checkout-style: also publish mobile card/item as primary companions already named *-mobile.html
  }

  await context.close()
  return meta
}

async function assembleProjectDetail() {
  // Merge 6 live tab dumps into one playground page (DOM from live only)
  const labels = ['pass', 'gift', 'products', 'crowdfunding', 'orders', 'members']
  const files = labels.map((l) => path.join(RAW, 'desktop', `auth-community-project-detail-${l}.html`))
  if (!files.every((f) => fs.existsSync(f))) {
    console.warn('Skip assemble: missing tab dumps')
    return
  }

  const htmlPass = fs.readFileSync(files[0], 'utf8')
  const markerEnd = htmlPass.indexOf('<div id="scalably-mobile-bottom-menu"')
  const markerPortal = htmlPass.indexOf('<div id="portal"')
  const cutEnd = markerEnd !== -1 ? markerEnd : markerPortal !== -1 ? markerPortal : htmlPass.length

  // Find main content start after tabs: look for pt-3 block used in live project pages
  let headEnd = htmlPass.indexOf('<div class="pt-3">')
  if (headEnd === -1) headEnd = htmlPass.indexOf('id="container"')
  if (headEnd === -1) {
    // Fallback: publish pass tab alone
    fs.copyFileSync(files[0], path.join(OUT, 'auth-community-project-detail.html'))
    console.warn('Assemble fallback: used pass tab only')
    return
  }

  // Keep everything up to end of first tab strip — heuristic: include through first </div></div></div></div> after pt-3
  const afterPt3 = htmlPass.indexOf('</div></div></div></div>', headEnd)
  const headAndNav = afterPt3 !== -1 ? htmlPass.substring(0, afterPt3 + '</div></div></div></div>'.length) : htmlPass.substring(0, headEnd)
  const tail = htmlPass.substring(cutEnd)

  function extractTabBody(raw) {
    let start = raw.indexOf('<div class="pt-3">')
    if (start === -1) start = raw.indexOf('id="container"')
    if (start === -1) return ''
    const after = raw.indexOf('</div></div></div></div>', start)
    let bodyStart = after !== -1 ? after + '</div></div></div></div>'.length : start
    let end = raw.indexOf('<div id="scalably-mobile-bottom-menu"')
    if (end === -1) end = raw.indexOf('<div id="portal"')
    if (end === -1) end = raw.length
    let content = raw.substring(bodyStart, end).trim()
    // trim trailing wrapper divs lightly
    for (let i = 0; i < 4; i++) {
      if (content.endsWith('</div>')) content = content.slice(0, -6).trim()
    }
    return content
  }

  const panes = labels.map((l, i) => {
    const body = extractTabBody(fs.readFileSync(files[i], 'utf8'))
    const display = i === 0 ? '' : ' style="display: none;"'
    return `<div id="tab-content-${l}" class="project-tab-pane"${display}>\n${body}\n</div>`
  })

  // Append LIVE create/edit page bodies as hidden full-page overlays? Better: keep as separate navigable dumps.
  // Still append nothing hand-built. Only live tab panes.
  const full = `${headAndNav}\n<div id="project-live-tabs-wrapper" class="w-full" data-live-assembled="true">\n${panes.join('\n')}\n</div>\n${tail}`
  fs.writeFileSync(path.join(OUT, 'auth-community-project-detail.html'), full, 'utf8')
  console.log('Assembled auth-community-project-detail.html from 6 LIVE tab dumps')

  // Also copy create/edit pages into cloned-pages for wiring
  const extras = [
    'auth-community-project-edit',
    'auth-community-project-create-pass',
    'auth-community-project-create-gift',
    'auth-community-project-create-crowdfunding',
    'auth-community-project-preview-add-item',
    'auth-community-review-banner',
    'auth-community-147-projects',
    'auth-community-147-promotionCode',
    'auth-community-147-giftEvent',
    'auth-community-147-members',
    'auth-community-147-items',
    'auth-community-147-membership'
  ]
  for (const id of extras) {
    const src = path.join(RAW, 'desktop', `${id}.html`)
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(OUT, `${id}.html`))
  }
}

async function main() {
  ensureDirs()
  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: true
  })

  // Discovery pass (desktop)
  const discoverCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const discoverPage = await discoverCtx.newPage()
  await login(discoverPage)
  const discovered = await discoverShopAndMembership(discoverPage)
  fs.writeFileSync(path.join(RAW, 'discovered.json'), JSON.stringify(discovered, null, 2))
  await discoverCtx.close()

  const allMeta = []
  allMeta.push(...(await runViewport(browser, 'desktop', { width: 1440, height: 900 }, discovered)))
  allMeta.push(...(await runViewport(browser, 'mobile', { width: 390, height: 844 }, discovered)))

  await assembleProjectDetail()

  fs.writeFileSync(META, JSON.stringify({ discovered, pages: allMeta }, null, 2))
  console.log('\nDone. Meta:', META)
  await browser.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
