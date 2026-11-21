import puppeteer from 'puppeteer'

async function capture() {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })
  try {
    const page = await browser.newPage()
    await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 2 })
    await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => { window.location.hash = '#lab/campaign-mgmt-v2' })
    await new Promise((r) => setTimeout(r, 2000))

    const baseEl = await page.$('[data-frame-id="campaign-mgmt-v2"]')
    if (baseEl) {
      await baseEl.screenshot({ path: '/Users/dagkien/.gemini/antigravity/brain/c5c55b4e-8ddf-42da-a042-871c63620b5b/screenshots/unboxed_desktop.png' })
      console.log('Saved unboxed_desktop.png')
    }

    const slotEl = await page.$('[data-frame-id="campaign-mgmt-mobile"]')
    if (slotEl) {
      await slotEl.screenshot({ path: '/Users/dagkien/.gemini/antigravity/brain/c5c55b4e-8ddf-42da-a042-871c63620b5b/screenshots/unboxed_mobile.png' })
      console.log('Saved unboxed_mobile.png')
    }
  } finally {
    await browser.close()
  }
}

capture()
