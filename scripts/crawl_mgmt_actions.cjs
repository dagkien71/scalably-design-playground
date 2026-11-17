/** Open promotion/gift row action menus + create forms; probe detail URLs */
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

async function waitSettled(page, ms = 2500) {
  try {
    await page.waitForLoadState('networkidle', { timeout: 10000 })
  } catch (_) {}
  await page.waitForTimeout(ms)
}

async function save(page, id, note) {
  const html = sanitize(await page.evaluate(() => document.body.innerHTML))
  fs.writeFileSync(path.join(OUT, `${id}.html`), html, 'utf8')
  fs.writeFileSync(path.join(RAW, `${id}.html`), html, 'utf8')
  await page.screenshot({ path: path.join(OUT, `${id}.png`), fullPage: true })
  console.log(`  ✓ ${id} ${Math.round(html.length / 1024)}KB ${page.url()} :: ${note}`)
}

;(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()

  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(4000)

  // Promo: click last-cell button (kebab)
  console.log('\n→ Promo row action')
  await page.goto(`${BASE}/en/community/147?tab=promotionCode`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 5000)
  const promoBtn = page.locator('table tbody tr').first().locator('td').last().locator('button').first()
  if (await promoBtn.count()) {
    await promoBtn.click()
    await page.waitForTimeout(1000)
    const menu = await page.evaluate(() =>
      [...document.querySelectorAll('[role="menu"], [role="menuitem"], .absolute, li, button')]
        .filter((el) => /Edit|Detail|View|Delete|Pause|Copy|Duplicate/i.test(el.textContent || ''))
        .slice(0, 15)
        .map((el) => ({
          tag: el.tagName,
          role: el.getAttribute('role'),
          text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 50),
          href: el.getAttribute('href')
        }))
    )
    console.log('menu', JSON.stringify(menu, null, 2))
    // click Edit if present
    const edit = page.locator('text=Edit').first()
    if (await edit.count()) {
      await edit.click()
      await waitSettled(page, 3500)
      await save(page, 'auth-community-147-promotion-detail', 'via Edit action')
    } else {
      await save(page, 'auth-community-147-promotion-detail', 'menu open only')
    }
  }

  // Try URL patterns for promo detail/edit
  console.log('\n→ Promo URL probes')
  for (const u of [
    `${BASE}/en/community/147/promotion-code/create`,
    `${BASE}/en/community/147/promotion-code/P500`,
    `${BASE}/en/community/147/promotion-code/edit/P500`,
    `${BASE}/en/community/147/promotionCode/P500`
  ]) {
    const res = await page.goto(u, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null)
    console.log(u.replace(BASE, ''), '->', res && res.status(), page.url().replace(BASE, ''))
    if (res && res.status() === 200 && page.url().includes('promotion')) {
      const title = await page.evaluate(() => document.body.innerText.slice(0, 200).replace(/\s+/g, ' '))
      console.log('  text', title.slice(0, 120))
    }
  }
  // Save create again cleanly
  await page.goto(`${BASE}/en/community/147/promotion-code/create`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 3500)
  await save(page, 'auth-community-147-promotion-create', 'direct create url')

  // Gift event action
  console.log('\n→ Gift row action')
  await page.goto(`${BASE}/en/community/147?tab=giftEvent`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 5000)
  const giftLast = page.locator('table tbody tr').first().locator('td').last()
  const giftBtn = giftLast.locator('button').first()
  // sometimes the whole cell is clickable or has svg
  if (await giftBtn.count()) {
    await giftBtn.click()
  } else {
    await giftLast.click({ force: true })
  }
  await page.waitForTimeout(1000)
  const giftMenu = await page.evaluate(() =>
    [...document.querySelectorAll('[role="menu"], [role="menuitem"], button, a, li')]
      .filter((el) => /Edit|Detail|View|Delete|Pause|Copy|Duplicate|Resend/i.test(el.textContent || ''))
      .slice(0, 15)
      .map((el) => ({
        tag: el.tagName,
        text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 50),
        href: el.getAttribute('href')
      }))
  )
  console.log('gift menu', JSON.stringify(giftMenu, null, 2))
  const giftEdit = page.getByText('Edit', { exact: true }).first()
  if (await giftEdit.count()) {
    await giftEdit.click()
    await waitSettled(page, 3500)
    await save(page, 'auth-community-147-giftEvent-detail', 'via Edit')
  }

  console.log('\n→ Gift URL probes')
  for (const u of [
    `${BASE}/en/community/147/gift-event/create`,
    `${BASE}/en/community/147/gift-event/154`,
    `${BASE}/en/community/147/gift-event/edit/154`,
    `${BASE}/en/community/147/giftEvent/154`
  ]) {
    const res = await page.goto(u, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null)
    console.log(u.replace(BASE, ''), '->', res && res.status(), page.url().replace(BASE, ''))
  }
  await page.goto(`${BASE}/en/community/147/gift-event/create`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 3500)
  await save(page, 'auth-community-147-giftEvent-create', 'direct create url')

  // Members alternate route
  console.log('\n→ /community/147/members')
  await page.goto(`${BASE}/en/community/147/members`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 4000)
  await save(page, 'auth-community-147-member-detail', 'members path')

  // Inspect create form markers
  const createPromo = fs.readFileSync(path.join(OUT, 'auth-community-147-promotion-create.html'), 'utf8')
  console.log(
    '\ncreate promo markers',
    {
      hasInput: (createPromo.match(/<input/g) || []).length,
      hasTextarea: (createPromo.match(/<textarea/g) || []).length,
      cancel: createPromo.includes('Cancel'),
      save: /Save|Create|Submit/i.test(createPromo),
      loading: createPromo.includes('Loading...')
    }
  )

  await browser.close()
  console.log('done')
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
