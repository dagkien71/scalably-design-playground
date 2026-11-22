import puppeteer from 'puppeteer'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ARTIFACTS_SCREENSHOTS = '/Users/dagkien/.gemini/antigravity/brain/c5c55b4e-8ddf-42da-a042-871c63620b5b/screenshots'

if (!fs.existsSync(ARTIFACTS_SCREENSHOTS)) {
  fs.mkdirSync(ARTIFACTS_SCREENSHOTS, { recursive: true })
}

const FRAMES = [
  { id: 'campaign-mgmt-v2', name: 'CampaignManagement' },
  { id: 'rewards-hub', name: 'RewardsHub' },
  { id: 'community-crowdfunding-v2', name: 'CommunityCrowdfunding' },
  { id: 'community-members-v2', name: 'CommunityMembers' },
  { id: 'project-create-pass-v2', name: 'ProjectCreatePass' },
  { id: 'project-pass-detail-v2', name: 'ProjectPassDetail' },
  { id: 'checkout-v3', name: 'CheckoutV3' }
]

const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'desktop', width: 1280, height: 900 }
]

async function run() {
  console.log('🚀 Running Deep Layout & Content Outbox Audit...')
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  const page = await browser.newPage()
  let totalIssues = 0

  for (const frame of FRAMES) {
    for (const vp of VIEWPORTS) {
      await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 2 })
      const url = `http://localhost:5173/#lab/${frame.id}`
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 })
      await new Promise(r => setTimeout(r, 1200))

      // Click the artboard or resize to match viewport if needed
      await page.evaluate((targetFrameId, targetWidth) => {
        // Find artboard
        const artboard = document.querySelector(`[data-frame-id="${targetFrameId}"]`)
        if (artboard) {
          artboard.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' })
        }
      }, frame.id, vp.width)
      await new Promise(r => setTimeout(r, 500))

      // Deep DOM evaluation scoped specifically to the target frame's artboard
      const analysis = await page.evaluate((targetFrameId) => {
        const artboard = document.querySelector(`[data-frame-id="${targetFrameId}"]`)
        if (!artboard) {
          return { error: `Artboard for frame ${targetFrameId} not found` }
        }

        const designRoot = artboard.querySelector('.design-lab-root') || artboard
        const rootRect = designRoot.getBoundingClientRect()
        const outboxElements = []
        const squishedElements = []

        const children = designRoot.querySelectorAll('*')
        for (const el of children) {
          const rect = el.getBoundingClientRect()
          if (rect.width === 0 || rect.height === 0) continue

          const style = window.getComputedStyle(el)
          const isScrollable = style.overflowX === 'auto' || style.overflowX === 'scroll'

          // 1. Check if element spills out of the Artboard container (Content Outbox)
          if (!isScrollable && rect.right > rootRect.right + 2) {
            const tag = el.tagName.toLowerCase()
            const text = (el.innerText || '').slice(0, 30).trim()
            outboxElements.push(`${tag}${el.className ? '.' + el.className.split(' ')[0] : ''} ("${text}") [right=${Math.round(rect.right)} > artboardRight=${Math.round(rootRect.right)}]`)
          }

          // 2. Check if text node is severely squished (< 45px for multi-word text)
          if (['p', 'span', 'h1', 'h2', 'h3'].includes(el.tagName.toLowerCase())) {
            const text = (el.innerText || '').trim()
            if (text.length > 25 && rect.width < 45 && !el.closest('button')) {
              squishedElements.push(`${el.tagName.toLowerCase()} ("${text.slice(0, 20)}...") squished to width ${Math.round(rect.width)}px`)
            }
          }
        }

        return {
          artboardWidth: Math.round(rootRect.width),
          outboxCount: outboxElements.length,
          outboxSample: outboxElements.slice(0, 3),
          squishedCount: squishedElements.length,
          squishedSample: squishedElements.slice(0, 3)
        }
      }, frame.id)

      if (analysis.error) {
        console.error(`❌ [${frame.id}] Error: ${analysis.error}`)
        totalIssues++
        continue
      }

      const isPass = analysis.outboxCount === 0 && analysis.squishedCount === 0
      if (!isPass) totalIssues++

      console.log(`[${frame.id}] ${vp.name.toUpperCase()} (artboardWidth=${analysis.artboardWidth}px): ${isPass ? 'PASS ✔' : 'FAIL ❌'} | Outbox: ${analysis.outboxCount} | Squished: ${analysis.squishedCount}`)
      if (analysis.outboxCount > 0) {
        console.log(`   ⚠ Outbox samples:`, analysis.outboxSample)
      }
      if (analysis.squishedCount > 0) {
        console.log(`   ⚠ Squished samples:`, analysis.squishedSample)
      }
    }
  }

  await browser.close()

  if (totalIssues === 0) {
    console.log('🎉 100% PASS: Zero Content Outbox, Zero Squished Layout across all 5 screens!')
  } else {
    console.error(`❌ Found issues in ${totalIssues} test runs.`)
    process.exit(1)
  }
}

run().catch(err => {
  console.error('Batch Visual QA failed:', err)
  process.exit(1)
})
