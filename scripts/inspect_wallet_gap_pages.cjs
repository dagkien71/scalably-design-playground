/** Compare wallet-related dumps vs live: content signals + screenshots */
const { chromium } = require('C:/Users/admin/GitHub/scalably/scalably-membership-web/node_modules/playwright-core')
const fs = require('fs')
const path = require('path')

const BASE = 'https://test-membership.scalably.com'
const OUT = path.join(__dirname, '..', 'src', 'cloned-pages')
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'

const PAGES = [
  { id: 'auth-my-wallet', route: '/en/my-wallet', file: 'auth-my-wallet.html' },
  { id: 'auth-transfer', route: '/en/transfer', file: 'auth-transfer.html' },
  { id: 'auth-withdraw', route: '/en/withdraw', file: 'auth-withdraw.html' },
  { id: 'auth-payment', route: '/en/payment', file: 'auth-payment.html' },
  { id: 'auth-payment-completed', route: '/en/payment/completed/summary', file: 'auth-payment-completed.html' },
  { id: 'auth-offers', route: '/en/offers', file: 'auth-offers.html' },
  { id: 'auth-nft-detail', route: '/en/nft/1', file: 'auth-nft-placeholder.html' }
]

function analyze(html, label) {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const mainish =
    html.includes('app-wrapper') || html.includes('__next') || html.includes('main')
  return {
    label,
    kb: Math.round(html.length / 1024),
    hasNext: html.includes('__next'),
    hasAppWrapper: html.includes('app-wrapper'),
    imgCount: (html.match(/<img /gi) || []).length,
    formCount: (html.match(/<form/gi) || []).length,
    inputCount: (html.match(/<input/gi) || []).length,
    buttonCount: (html.match(/<button/gi) || []).length,
    textLen: text.length,
    textSample: text.slice(0, 220),
    looksEmpty: text.length < 80 || /no (data|content|items)|coming soon|404|not found/i.test(text)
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
  return html
}

;(async () => {
  console.log('=== DUMP ANALYSIS ===')
  for (const p of PAGES) {
    const fp = path.join(OUT, p.file)
    if (!fs.existsSync(fp)) {
      console.log('MISSING FILE', p.id)
      continue
    }
    const a = analyze(fs.readFileSync(fp, 'utf8'), 'dump')
    console.log('\n' + p.id, a)
  }

  const browser = await chromium.launch({ executablePath: CHROME, headless: true })
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await page.goto(`${BASE}/en/login`, { waitUntil: 'domcontentloaded' })
  await page.locator('input[name="email"]').fill('camtu187zz@gmail.com')
  await page.locator('input[name="password"]').fill('Scablyapp123@')
  await page.locator('button[type="submit"]').click()
  await page.waitForTimeout(4000)

  const cmpDir = path.join(OUT, '_live_raw', 'wallet_check')
  fs.mkdirSync(cmpDir, { recursive: true })

  console.log('\n=== LIVE vs DUMP ===')
  for (const p of PAGES) {
    await page.goto(BASE + p.route, { waitUntil: 'domcontentloaded', timeout: 45000 })
    try {
      await page.waitForLoadState('networkidle', { timeout: 12000 })
    } catch (_) {}
    await page.waitForTimeout(3500)
    const liveHtml = sanitizeHtml(await page.evaluate(() => document.body.innerHTML))
    const live = analyze(liveHtml, 'live')
    const dumpPath = path.join(OUT, p.file)
    const dump = analyze(fs.readFileSync(dumpPath, 'utf8'), 'dump')
    await page.screenshot({ path: path.join(cmpDir, `${p.id}-live.png`), fullPage: true })
    const ratio = dump.kb / Math.max(live.kb, 1)
    const flag = ratio < 0.55 || dump.textLen < live.textLen * 0.4 ? 'THIN' : 'ok'
    console.log(`\n${flag} ${p.id}`)
    console.log(`  live ${live.kb}KB text=${live.textLen} btn=${live.buttonCount} img=${live.imgCount} url=${page.url()}`)
    console.log(`  dump ${dump.kb}KB text=${dump.textLen} btn=${dump.buttonCount} img=${dump.imgCount}`)
    console.log(`  live sample: ${live.textSample}`)
    console.log(`  dump sample: ${dump.textSample}`)

    // If dump is thin vs live, rewrite dump from this live capture
    if (flag === 'THIN' || dump.kb < 20) {
      fs.writeFileSync(dumpPath, liveHtml, 'utf8')
      fs.writeFileSync(path.join(OUT, '_live_raw', 'desktop', p.file), liveHtml, 'utf8')
      await page.screenshot({ path: path.join(OUT, p.id.replace('auth-nft-detail', 'auth-nft-placeholder') + '.png'), fullPage: true })
      console.log('  → recrawled & saved')
    }
  }

  await browser.close()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
