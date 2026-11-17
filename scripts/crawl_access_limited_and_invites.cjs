/**
 * Crawl Access Limited card/detail + Invitation link pages (high-priority playground surfaces)
 */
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

async function waitSettled(page, ms = 3000) {
  try {
    await page.waitForLoadState('networkidle', { timeout: 15000 })
  } catch (_) {}
  await page.waitForTimeout(ms)
}

async function save(page, id, note = '') {
  const html = sanitize(await page.evaluate(() => document.body.innerHTML))
  fs.writeFileSync(path.join(OUT, `${id}.html`), html, 'utf8')
  fs.writeFileSync(path.join(RAW, `${id}.html`), html, 'utf8')
  await page.screenshot({ path: path.join(OUT, `${id}.png`), fullPage: true })
  await page.screenshot({ path: path.join(RAW, `${id}.png`), fullPage: true })
  const markers = {
    accessLimited: /Access Limited/i.test(html),
    limitedAccess: /Limited Access/i.test(html),
    invite: /Invite|Invitation/i.test(html)
  }
  console.log(`✓ ${id} ${Math.round(html.length / 1024)}KB ${JSON.stringify(markers)} ${page.url()} :: ${note}`)
  return { id, url: page.url(), bytes: html.length, markers, note }
}

async function login(page) {
  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(4000)
  console.log('logged in', page.url())
}

;(async () => {
  fs.mkdirSync(RAW, { recursive: true })
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const results = []

  // ========== AUTHENTICATED CONTEXT ==========
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  await login(page)

  // Invites management
  console.log('\n→ Invitation Links management')
  await page.goto(`${BASE}/en/community/147/invites`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 4500)
  results.push(await save(page, 'auth-community-invites', 'mgmt invites'))

  // Membership tab — find Access Limited cards
  console.log('\n→ Membership store (Access Limited cards)')
  await page.goto(`${BASE}/en/community/147?tab=membership`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 5000)
  const membershipInfo = await page.evaluate(() => {
    const texts = [...document.querySelectorAll('button, a, [class*="card"], [class*="Card"]')]
      .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
      .filter((t) => /Access Limited|Group Members|Members Only|Limited/i.test(t))
      .slice(0, 20)
    const limitedEls = [...document.querySelectorAll('*')].filter(
      (el) => el.childNodes.length && [...el.childNodes].some((n) => n.nodeType === 3 && /Access Limited/i.test(n.textContent || ''))
    )
    return {
      count: limitedEls.length,
      samples: texts,
      hrefs: [...document.querySelectorAll('a[href*="/membership/"], a[href*="/item/"]')]
        .map((a) => a.getAttribute('href'))
        .filter(Boolean)
        .slice(0, 15)
    }
  })
  console.log('membership limited', JSON.stringify(membershipInfo, null, 2))
  results.push(await save(page, 'auth-access-limited-cards', 'membership tab cards'))

  // Items tab
  console.log('\n→ Items tab Access Limited')
  await page.goto(`${BASE}/en/community/147?tab=items`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 5000)
  const itemsInfo = await page.evaluate(() => {
    const limited = [...document.querySelectorAll('*')].filter(
      (el) =>
        el.children.length < 5 &&
        /Access Limited/i.test(el.textContent || '') &&
        (el.textContent || '').trim().length < 40
    )
    // Find parent card with link/button
    const cards = limited.map((el) => {
      const card = el.closest('a, button, [role="button"], [class*="card"]') || el.parentElement
      return {
        text: (card?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80),
        href: card?.getAttribute?.('href') || card?.closest?.('a')?.getAttribute('href') || null,
        tag: card?.tagName
      }
    })
    return { limitedCount: limited.length, cards: cards.slice(0, 10) }
  })
  console.log('items limited', JSON.stringify(itemsInfo, null, 2))
  // Prefer items dump as the "Access Limited cards" list if it has badges
  if (itemsInfo.limitedCount > 0) {
    results.push(await save(page, 'auth-access-limited-cards', 'items tab cards w/ badge'))
  }

  // Click first Access Limited card if possible
  console.log('\n→ Click Access Limited card → detail')
  const limitedCard = page.locator('text=Access Limited').first()
  if (await limitedCard.count()) {
    // click nearest clickable ancestor
    await limitedCard.evaluate((el) => {
      const clickable = el.closest('a, button, [role="button"]') || el.parentElement
      clickable?.click()
    })
    await waitSettled(page, 4500)
    results.push(await save(page, 'auth-access-limited-detail', 'after click limited card'))
  } else {
    // Try Grant item by title
    const grant = page.locator('text=Item Physical | Grant').first()
    if (await grant.count()) {
      await grant.click()
      await waitSettled(page, 4500)
      results.push(await save(page, 'auth-access-limited-detail', 'grant item click'))
    } else {
      console.log('  ! no Access Limited / Grant card found while logged in')
    }
  }

  // Probe known membership/item detail URLs that might be gated
  console.log('\n→ Probe gated detail URLs')
  for (const u of [
    `${BASE}/en/community/147/item/1`,
    `${BASE}/en/community/147/item/2`,
    `${BASE}/en/community/147/membership/1502`
  ]) {
    await page.goto(u, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null)
    await waitSettled(page, 2500)
    const has = await page.evaluate(() => ({
      limitedPanel: /Limited Access|Access Limited|Members Only|Contact Group/i.test(document.body.innerText),
      title: document.body.innerText.slice(0, 120).replace(/\s+/g, ' ')
    }))
    console.log(u.replace(BASE, ''), has)
    if (has.limitedPanel && !results.find((r) => r.id === 'auth-access-limited-detail' && r.markers.limitedAccess)) {
      results.push(await save(page, 'auth-access-limited-detail', 'probe ' + u))
    }
  }

  await ctx.close()

  // ========== GUEST CONTEXT (more likely locked / Access Limited) ==========
  console.log('\n→ Guest context for locked Access Limited detail')
  const guestCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const guest = await guestCtx.newPage()

  // Public invite landings
  console.log('\n→ Invite Ant')
  await guest.goto(`${BASE}/en/invites/YB9MMM9VQUZH/member`, { waitUntil: 'domcontentloaded' })
  await waitSettled(guest, 4500)
  results.push(await save(guest, 'invite-ant', 'invite ant member'))

  console.log('\n→ Invite Lumaris')
  await guest.goto(`${BASE}/en/invites/TMCNJABURC5L/member`, { waitUntil: 'domcontentloaded' })
  await waitSettled(guest, 4500)
  results.push(await save(guest, 'invite-lumaris', 'invite lumaris member'))

  // Invite NFT variants if exist
  for (const [id, url] of [
    ['invite-ant-nft', `${BASE}/en/invites/YB9MMM9VQUZH/nft`],
    ['invite-lumaris-nft', `${BASE}/en/invites/TMCNJABURC5L/nft`]
  ]) {
    const res = await guest.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null)
    console.log(id, res && res.status(), guest.url())
    if (res && res.status() === 200) {
      await waitSettled(guest, 4000)
      results.push(await save(guest, id, 'invite nft'))
    }
  }

  // Guest view of community items — Access Limited badges + locked detail
  await guest.goto(`${BASE}/en/community/147?tab=items`, { waitUntil: 'domcontentloaded' })
  await waitSettled(guest, 5000)
  const guestItems = await guest.evaluate(() => {
    const labels = [...document.querySelectorAll('*')].filter(
      (el) => el.children.length === 0 && /Access Limited/i.test(el.textContent || '')
    )
    return {
      count: labels.length,
      nearby: labels.slice(0, 5).map((el) => (el.parentElement?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100))
    }
  })
  console.log('guest items Access Limited', guestItems)
  if (guestItems.count > 0) {
    results.push(await save(guest, 'auth-access-limited-cards', 'guest items list'))
    await guest.locator('text=Access Limited').first().evaluate((el) => {
      const clickable = el.closest('a, button, [role="button"]') || el.parentElement?.parentElement
      clickable?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    })
    await waitSettled(guest, 4500)
    results.push(await save(guest, 'auth-access-limited-detail', 'guest limited detail'))
  } else {
    // membership tab as guest
    await guest.goto(`${BASE}/en/community/147?tab=membership`, { waitUntil: 'domcontentloaded' })
    await waitSettled(guest, 5000)
    const guestMem = await guest.evaluate(() =>
      (document.body.innerText.match(/Access Limited/gi) || []).length
    )
    console.log('guest membership Access Limited count', guestMem)
    if (guestMem > 0) {
      results.push(await save(guest, 'auth-access-limited-cards', 'guest membership list'))
      await guest.locator('text=Access Limited').first().evaluate((el) => {
        const clickable = el.closest('a, button, [role="button"]') || el.parentElement?.parentElement
        clickable?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
      })
      await waitSettled(guest, 4500)
      results.push(await save(guest, 'auth-access-limited-detail', 'guest membership limited detail'))
    }
  }

  // Direct item probes as guest
  for (const u of [`${BASE}/en/community/147/item/1`, `${BASE}/en/community/147/item/2`]) {
    await guest.goto(u, { waitUntil: 'domcontentloaded' }).catch(() => null)
    await waitSettled(guest, 3000)
    const has = await guest.evaluate(() => /Limited Access|Access Limited|Members Only/i.test(document.body.innerText))
    console.log('guest probe', u.replace(BASE, ''), 'limited=', has)
    if (has) results.push(await save(guest, 'auth-access-limited-detail', 'guest probe ' + u))
  }

  await guestCtx.close()
  await browser.close()

  fs.writeFileSync(
    path.join(OUT, '_live_raw', 'access_limited_invites_meta.json'),
    JSON.stringify({ at: new Date().toISOString(), results }, null, 2)
  )
  console.log('\nDone', results.length, 'saves')
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
