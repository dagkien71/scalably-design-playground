import puppeteer from 'puppeteer'
import path from 'path'

const SCREENSHOT_DIR = '/Users/dagkien/.gemini/antigravity/brain/c5c55b4e-8ddf-42da-a042-871c63620b5b/screenshots'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function captureCloseUps() {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })
  try {
    const page = await browser.newPage()
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 2 })
    await page.goto('http://localhost:5173/', { waitUntil: 'load', timeout: 10000 })
    await page.evaluate(() => { window.location.hash = '#lab/campaign-mgmt-v2' })
    await sleep(2000)

    // Capture element by frameId
    // Base Frame
    const baseEl = await page.$('[data-frame-id="campaign-mgmt-v2"]')
    if (baseEl) {
      const p = path.join(SCREENSHOT_DIR, 'closeup_base_campaigns_v2.png')
      await baseEl.screenshot({ path: p })
      console.log(`Saved closeup base: ${p}`)
    } else {
      console.log('baseEl not found by selector, checking artboard selector...')
    }

    // Slot Frame
    const slotEl = await page.$('[data-frame-id="campaign-mgmt-mobile"]')
    if (slotEl) {
      const p = path.join(SCREENSHOT_DIR, 'closeup_slot_campaigns_mobile.png')
      await slotEl.screenshot({ path: p })
      console.log(`Saved closeup slot: ${p}`)
    }

  } finally {
    await browser.close()
  }
}

captureCloseUps()
