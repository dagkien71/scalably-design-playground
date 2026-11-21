import puppeteer from 'puppeteer'
import fs from 'fs'
import path from 'path'

const SCREENSHOT_DIR = '/Users/dagkien/.gemini/antigravity/brain/c5c55b4e-8ddf-42da-a042-871c63620b5b/screenshots'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function runVisualAudit() {
  console.log('📸 Starting Visual Step-by-Step E2E Audit...')
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  try {
    const page = await browser.newPage()

    // Step 1: Canvas Overview
    console.log('\n[Step 1] Capturing Studio Canvas Overview...')
    await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 2 })
    await page.goto('http://localhost:5173/#lab', { waitUntil: 'networkidle2', timeout: 20000 })
    await sleep(2000)
    const step1Path = path.join(SCREENSHOT_DIR, 'step1_canvas_overview.png')
    await page.screenshot({ path: step1Path })
    console.log(`  ✓ Saved: ${step1Path}`)

    // Step 2: Base Screen (Preserved Original)
    console.log('\n[Step 2] Capturing Base Screen (campaign-mgmt-v2)...')
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 })
    await page.goto('http://localhost:5173/#lab/campaign-mgmt-v2', { waitUntil: 'networkidle2' })
    await sleep(1000)
    const step2Path = path.join(SCREENSHOT_DIR, 'step2_base_screen_preserved.png')
    await page.screenshot({ path: step2Path })
    console.log(`  ✓ Saved: ${step2Path}`)

    // Step 3: Slot Screen on Mobile (390px)
    console.log('\n[Step 3] Capturing Slot Screen on Mobile (390px)...')
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 })
    await page.goto('http://localhost:5173/#lab/campaign-mgmt-mobile', { waitUntil: 'networkidle2' })
    await sleep(1000)
    const step3Path = path.join(SCREENSHOT_DIR, 'step3_slot_mobile_390.png')
    await page.screenshot({ path: step3Path })
    console.log(`  ✓ Saved: ${step3Path}`)

    // Step 4: Slot Screen on Desktop (1280px)
    console.log('\n[Step 4] Capturing Slot Screen on Desktop (1280px)...')
    await page.setViewport({ width: 1280, height: 850, deviceScaleFactor: 2 })
    await page.goto('http://localhost:5173/#lab/campaign-mgmt-mobile', { waitUntil: 'networkidle2' })
    await sleep(1000)
    const step4Path = path.join(SCREENSHOT_DIR, 'step4_slot_desktop_1280.png')
    await page.screenshot({ path: step4Path })
    console.log(`  ✓ Saved: ${step4Path}`)

    // Step 5: Duplicate Frame Test
    console.log('\n[Step 5] Testing & Capturing Duplicate Frame...')
    const registryPath = path.resolve('src/design-lab/registry.ts')
    const registryOriginal = fs.readFileSync(registryPath, 'utf8')

    const dupRes = await page.evaluate(async () => {
      const res = await fetch('/__duplicate-frame', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceFrameId: 'campaign-mgmt-mobile',
          newTitle: 'Campaign Management (Independent Clone)'
        })
      })
      return res.json()
    })

    if (dupRes.ok && dupRes.newFrameId && dupRes.newFileName) {
      const newFilePath = path.resolve('src/design-lab/frames', dupRes.newFileName)
      await sleep(1000)
      await page.goto(`http://localhost:5173/#lab/${dupRes.newFrameId}`, { waitUntil: 'networkidle2' })
      await sleep(1000)
      const step5Path = path.join(SCREENSHOT_DIR, 'step5_duplicate_rendered.png')
      await page.screenshot({ path: step5Path })
      console.log(`  ✓ Saved: ${step5Path}`)

      // Cleanup
      if (fs.existsSync(newFilePath)) {
        fs.unlinkSync(newFilePath)
      }
      fs.writeFileSync(registryPath, registryOriginal, 'utf8')
      console.log(`  ✓ Cleaned up duplicate test files`)
    }

    // Step 6: Interactive LabModal
    console.log('\n[Step 6] Testing & Capturing Interactive LabModal...')
    await page.setViewport({ width: 1280, height: 850, deviceScaleFactor: 2 })
    await page.goto('http://localhost:5173/#lab/campaign-mgmt-mobile', { waitUntil: 'networkidle2' })
    await sleep(1000)

    // Click "Create Campaign" or "新規キャンペーン"
    const clicked = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'))
      const createBtn = btns.find((b) => b.innerText.includes('Create Campaign') || b.innerText.includes('新規キャンペーン'))
      if (createBtn) {
        createBtn.click()
        return true
      }
      return false
    })

    if (clicked) {
      await sleep(600)
      const step6Path = path.join(SCREENSHOT_DIR, 'step6_interactive_modal.png')
      await page.screenshot({ path: step6Path })
      console.log(`  ✓ Saved: ${step6Path}`)
    } else {
      console.log(`  ⚠ Could not find Create Campaign button`)
    }

    console.log('\n✅ Visual E2E Audit Finished successfully!')
  } catch (err) {
    console.error('❌ Error during visual audit:', err)
  } finally {
    await browser.close()
  }
}

runVisualAudit()
