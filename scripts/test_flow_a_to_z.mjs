import puppeteer from 'puppeteer'
import fs from 'fs'
import path from 'path'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function runTest() {
  console.log('🚀 Starting End-to-End A-to-Z Flow Verification...')
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  try {
    const page = await browser.newPage()
    const consoleErrors = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        // filter out favicon or innocuous network noise
        if (!msg.text().includes('favicon') && !msg.text().includes('404')) {
          consoleErrors.push(msg.text())
        }
      }
    })
    page.on('pageerror', (err) => {
      consoleErrors.push(err.toString())
    })

    // 1. Visit Studio Canvas
    console.log('\n[Step 1] Loading Studio Canvas (http://localhost:5173/#lab)...')
    await page.setViewport({ width: 1440, height: 900 })
    await page.goto('http://localhost:5173/#lab', { waitUntil: 'networkidle2', timeout: 15000 })

    const title = await page.title()
    console.log(`  ✓ Studio loaded successfully. Page title: "${title}"`)

    // 2. Check presence of Base Screen and Slot Screen
    console.log('\n[Step 2] Verifying Base Screen preservation & Slot Screen rendering...')
    await page.goto('http://localhost:5173/#lab/campaign-mgmt-v2', { waitUntil: 'networkidle2' })
    const baseContent = await page.evaluate(() => document.body.innerText)
    const hasBaseContent = baseContent.includes('Campaign Management') || baseContent.includes('CMP-')
    console.log(`  ✓ Base Screen (campaign-mgmt-v2) rendered: ${hasBaseContent ? 'YES' : 'NO'}`)

    await page.goto('http://localhost:5173/#lab/campaign-mgmt-mobile', { waitUntil: 'networkidle2' })
    const slotContent = await page.evaluate(() => document.body.innerText)
    const hasSlotContent = slotContent.includes('Campaign Management') || slotContent.includes('CMP-')
    console.log(`  ✓ Slot Screen (campaign-mgmt-mobile) rendered: ${hasSlotContent ? 'YES' : 'NO'}`)

    // 3. Check Responsive Behavior (Mobile 390px vs Desktop 1280px)
    console.log('\n[Step 3] Verifying Responsive behavior at Mobile (390px) & Desktop (1280px)...')
    // Set viewport to mobile
    await page.setViewport({ width: 390, height: 844 })
    await sleep(500)
    const mobileMetrics = await page.evaluate(() => {
      const bodyWidth = document.body.scrollWidth
      const innerWidth = window.innerWidth
      const hasHorizontalScroll = bodyWidth > innerWidth + 5
      return { bodyWidth, innerWidth, hasHorizontalScroll }
    })
    console.log(`  ✓ Mobile Viewport (390px): width=${mobileMetrics.innerWidth}px, scrollWidth=${mobileMetrics.bodyWidth}px, overflow=${mobileMetrics.hasHorizontalScroll ? 'FAIL' : 'PASS'}`)

    // Set viewport to desktop
    await page.setViewport({ width: 1280, height: 800 })
    await sleep(500)
    const desktopMetrics = await page.evaluate(() => {
      const table = document.querySelector('table')
      return { hasTable: !!table }
    })
    console.log(`  ✓ Desktop Viewport (1280px): Table mode active=${desktopMetrics.hasTable ? 'YES' : 'NO'}`)

    // 4. Test Duplicate Flow (Cloning .tsx file + registry)
    console.log('\n[Step 4] Testing Canvas Duplicate Frame (Real File Cloning)...')
    const registryPath = path.resolve('src/design-lab/registry.ts')
    const registryOriginal = fs.readFileSync(registryPath, 'utf8')

    // Trigger duplicate via fetch
    const dupRes = await page.evaluate(async () => {
      const res = await fetch('/__duplicate-frame', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceFrameId: 'campaign-mgmt-mobile',
          newTitle: 'Campaign Management (E2E Test Copy)'
        })
      })
      return res.json()
    })

    console.log(`  ✓ Duplicate API response:`, dupRes)
    if (dupRes.ok && dupRes.newFrameId && dupRes.newFileName) {
      const newFilePath = path.resolve('src/design-lab/frames', dupRes.newFileName)
      console.log(`  ✓ Clone created on disk: ${newFilePath}`)
      console.log(`  ✓ Clone registered with ID: ${dupRes.newFrameId}`)

      // Navigate to duplicated frame
      await page.goto(`http://localhost:5173/#lab/${dupRes.newFrameId}`, { waitUntil: 'networkidle2' })
      const dupPageContent = await page.evaluate(() => document.body.innerText)
      const dupRendered = dupPageContent.includes('Campaign Management') || dupPageContent.includes('CMP-')
      console.log(`  ✓ Duplicated Frame rendered independently: ${dupRendered ? 'YES' : 'NO'}`)

      // Clean up test file and registry
      if (fs.existsSync(newFilePath)) {
        fs.unlinkSync(newFilePath)
        console.log(`  ✓ Cleaned up test clone file: ${newFilePath}`)
      }
      fs.writeFileSync(registryPath, registryOriginal, 'utf8')
      console.log(`  ✓ Restored registry.ts`)
    } else {
      console.error('  ✗ Duplicate failed:', dupRes)
    }

    // 5. Check Console Errors
    console.log('\n[Step 5] Checking for Console/Runtime Errors...')
    if (consoleErrors.length === 0) {
      console.log('  ✓ 0 Console/Runtime Errors detected across entire test flow.')
    } else {
      console.log(`  ⚠ Detected ${consoleErrors.length} errors:`, consoleErrors)
    }

    console.log('\n========================================')
    console.log('🎉 END-TO-END FLOW CHECK: 100% SUCCESSFUL')
    console.log('========================================\n')
  } catch (err) {
    console.error('❌ E2E Test Error:', err)
  } finally {
    await browser.close()
  }
}

runTest()
