/**
 * Continue: Access Limited detail + invites (robust clicks)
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
    await page.waitForLoadState('networkidle', { timeout: 12000 })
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
    limitedAccessTitle: /Limited Access/i.test(html),
    contactOwner: /Contact Group|Group Owner|Members Only/i.test(html)
  }
  console.log(`✓ ${id} ${Math.round(html.length / 1024)}KB ${JSON.stringify(markers)} ${page.url()} :: ${note}`)
  return { id, url: page.url(), bytes: html.length, markers, note }
}

;(async () => {
  fs.mkdirSync(RAW, { recursive: true })
  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const results = []

  // --- Logged in ---
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(4000)

  // Invites — wait longer / click Create if empty
  console.log('\n→ Invites mgmt')
  await page.goto(`${BASE}/en/community/147/invites`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 6000)
  // dismiss toasts
  const inviteText = await page.evaluate(() => document.body.innerText.slice(0, 500))
  console.log('invites text', inviteText.replace(/\s+/g, ' ').slice(0, 300))
  results.push(await save(page, 'auth-community-invites', 'mgmt'))

  // Membership — find Access Limited and click parent card
  console.log('\n→ Membership Access Limited click')
  await page.goto(`${BASE}/en/community/147?tab=membership`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 5000)
  results.push(await save(page, 'auth-access-limited-cards', 'membership cards'))

  const clicked = await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('span, div, p, button')]
    const badge = nodes.find((el) => (el.textContent || '').trim() === 'Access Limited')
    if (!badge) return { ok: false, reason: 'no badge' }
    // walk up to find card with image / price
    let el = badge
    for (let i = 0; i < 12 && el; i++) {
      const cls = String(el.className || '')
      if (el.tagName === 'A' || el.tagName === 'BUTTON' || cls.includes('cursor-pointer') || cls.includes('card')) {
        el.click()
        return { ok: true, tag: el.tagName, cls: cls.slice(0, 80), text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80) }
      }
      el = el.parentElement
    }
    badge.parentElement?.click()
    return { ok: true, fallback: true }
  })
  console.log('click result', clicked)
  await waitSettled(page, 5000)
  console.log('after click url', page.url())
  results.push(await save(page, 'auth-access-limited-detail', 'logged-in limited click'))

  // Also try scrolling membership and clicking cards that say Group Members
  await page.goto(`${BASE}/en/community/147?tab=membership`, { waitUntil: 'domcontentloaded' })
  await waitSettled(page, 4000)
  const groupCard = await page.evaluate(() => {
    const all = [...document.querySelectorAll('button, a, [class*="cursor-pointer"]')]
    const hit = all.find((el) => /Group Members only|Members Only|Access Limited/i.test(el.textContent || ''))
    if (!hit) return null
    hit.click()
    return (hit.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100)
  })
  console.log('group card click', groupCard)
  await waitSettled(page, 4500)
  if (page.url().includes('/membership/') || page.url().includes('/item/')) {
    results.push(await save(page, 'auth-access-limited-detail', 'group members card'))
  }

  await ctx.close()

  // --- Guest ---
  console.log('\n→ Guest invites + limited')
  const guestCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const guest = await guestCtx.newPage()

  await guest.goto(`${BASE}/en/invites/YB9MMM9VQUZH/member`, { waitUntil: 'domcontentloaded' })
  await waitSettled(guest, 5000)
  results.push(await save(guest, 'invite-ant', 'guest'))

  await guest.goto(`${BASE}/en/invites/TMCNJABURC5L/member`, { waitUntil: 'domcontentloaded' })
  await waitSettled(guest, 5000)
  results.push(await save(guest, 'invite-lumaris', 'guest'))

  // NFT invite pages
  for (const [id, url] of [
    ['invite-ant-nft', `${BASE}/en/invites/YB9MMM9VQUZH/nft`],
    ['invite-lumaris-nft', `${BASE}/en/invites/TMCNJABURC5L/nft`]
  ]) {
    const res = await guest.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null)
    if (res && res.ok()) {
      await waitSettled(guest, 4500)
      results.push(await save(guest, id, 'nft invite'))
    } else {
      console.log('skip', id, res && res.status())
    }
  }

  // Guest community — often shows Access Limited more
  await guest.goto(`${BASE}/en/community/147?tab=membership`, { waitUntil: 'domcontentloaded' })
  await waitSettled(guest, 5000)
  const guestCount = await guest.evaluate(() => (document.body.innerText.match(/Access Limited/g) || []).length)
  console.log('guest Access Limited mentions', guestCount)
  if (guestCount > 0) {
    results.push(await save(guest, 'auth-access-limited-cards', 'guest membership'))
    await guest.evaluate(() => {
      const badge = [...document.querySelectorAll('span, div, p')].find((el) => (el.textContent || '').trim() === 'Access Limited')
      let el = badge
      for (let i = 0; i < 12 && el; i++) {
        if (el.tagName === 'A' || el.tagName === 'BUTTON' || String(el.className).includes('cursor-pointer')) {
          el.click()
          return
        }
        el = el.parentElement
      }
    })
    await waitSettled(guest, 5000)
    results.push(await save(guest, 'auth-access-limited-detail', 'guest detail'))
  }

  // Guest items
  await guest.goto(`${BASE}/en/community/147?tab=items`, { waitUntil: 'domcontentloaded' })
  await waitSettled(guest, 5000)
  const guestItems = await guest.evaluate(() => (document.body.innerText.match(/Access Limited/g) || []).length)
  console.log('guest items Access Limited', guestItems)

  // Probe item details as guest looking for Limited Access panel
  for (const id of [1, 2, 3, 4, 5, 10, 20, 50, 100, 200, 500, 642]) {
    const u = `${BASE}/en/community/147/item/${id}`
    const res = await guest.goto(u, { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => null)
    if (!res || !res.ok()) continue
    await guest.waitForTimeout(1500)
    const info = await guest.evaluate(() => ({
      limited: /Limited Access|Access Limited/i.test(document.body.innerText),
      title: document.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 100)
    }))
    console.log('item', id, 'limited=', info.limited, info.title.slice(0, 60))
    if (info.limited) {
      await waitSettled(guest, 2000)
      results.push(await save(guest, 'auth-access-limited-detail', 'guest item/' + id))
      break
    }
  }

  // Probe membership details
  for (const id of [1502, 1506, 1372, 1000, 500, 100]) {
    const u = `${BASE}/en/community/147/membership/${id}`
    const res = await guest.goto(u, { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => null)
    if (!res || !res.ok()) continue
    await guest.waitForTimeout(1500)
    const info = await guest.evaluate(() => ({
      limited: /Limited Access|Access Limited|Members Only/i.test(document.body.innerText),
      title: document.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 100)
    }))
    console.log('membership', id, 'limited=', info.limited, info.title.slice(0, 60))
    if (info.limited) {
      await waitSettled(guest, 2000)
      results.push(await save(guest, 'auth-access-limited-detail', 'guest membership/' + id))
      break
    }
  }

  await guestCtx.close()
  await browser.close()

  fs.writeFileSync(
    path.join(OUT, '_live_raw', 'access_limited_invites_meta2.json'),
    JSON.stringify({ at: new Date().toISOString(), results }, null, 2)
  )
  console.log('\nDone', results.length)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
