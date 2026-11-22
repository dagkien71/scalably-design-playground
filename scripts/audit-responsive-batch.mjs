import puppeteer from 'puppeteer'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ARTIFACTS_SCREENSHOTS = '/Users/dagkien/.gemini/antigravity/brain/c5c55b4e-8ddf-42da-a042-871c63620b5b/screenshots'
const REPORT_SCREENSHOTS = path.resolve(__dirname, '../reports/screenshots')

for (const dir of [ARTIFACTS_SCREENSHOTS, REPORT_SCREENSHOTS]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

const FRAMES = [
  { id: 'campaign-mgmt-v2', name: 'CampaignManagement' },
  { id: 'community-crowdfunding-v2', name: 'CommunityCrowdfunding' },
  { id: 'community-members-v2', name: 'CommunityMembers' },
  { id: 'project-create-pass-v2', name: 'ProjectCreatePass' },
  { id: 'project-pass-detail-v2', name: 'ProjectPassDetail' }
]

const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'desktop', width: 1280, height: 900 }
]

async function run() {
  console.log('🚀 Running Batch Visual QA for 5 responsive screens...')
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  const page = await browser.newPage()

  for (const frame of FRAMES) {
    for (const vp of VIEWPORTS) {
      await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 2 })
      const url = `http://localhost:5173/#lab/${frame.id}`
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 })
      await new Promise(r => setTimeout(r, 1500))

      // Check overflow
      const overflow = await page.evaluate(() => {
        return {
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: window.innerWidth,
          hasOverflow: document.documentElement.scrollWidth > window.innerWidth
        }
      })

      const filename = `${frame.id}_${vp.name}.png`
      const artPath = path.join(ARTIFACTS_SCREENSHOTS, filename)
      const repPath = path.join(REPORT_SCREENSHOTS, filename)

      await page.screenshot({ path: artPath, fullPage: false })
      fs.copyFileSync(artPath, repPath)

      console.log(`✅ [${frame.id}] ${vp.name.toUpperCase()} (${vp.width}px): scrollWidth=${overflow.scrollWidth}, clientWidth=${overflow.clientWidth}, overflow=${overflow.hasOverflow ? 'FAIL ❌' : 'PASS ✔'}`)
    }
  }

  await browser.close()
  console.log('🎉 Batch Visual QA completed successfully!')
}

run().catch(err => {
  console.error('Batch Visual QA failed:', err)
  process.exit(1)
})
