#!/usr/bin/env node
/**
 * scripts/record_new_page_a_to_z.mjs
 * 
 * Records an end-to-end video of creating and interacting with a brand new Scalably page:
 * "Rewards & Referral Hub" (リワード＆紹介センター - `rewards-hub`).
 * Demonstrates:
 * - Clean Scalably design compliance (flat metric bar, zero container fatigue, strict 4-8px radii)
 * - Copy referral link interactive feedback
 * - Tab switching to Referral History table with live search filtering
 * - Opening LabModal, confirming reward claim, updating live state, closing modal
 * Encodes directly to MP4 and animated GIF.
 */

import puppeteer from 'puppeteer'
import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const TEMP_FRAMES_DIR = '/tmp/scalably_new_page_frames'
const WORKSPACE_MP4 = path.resolve(__dirname, '../reports/videos/new_page_a_to_z.mp4')
const WORKSPACE_GIF = path.resolve(__dirname, '../reports/videos/new_page_a_to_z.gif')
const ARTIFACT_MP4 = '/Users/dagkien/.gemini/antigravity/brain/c5c55b4e-8ddf-42da-a042-871c63620b5b/videos/new_page_a_to_z.mp4'
const ARTIFACT_GIF = '/Users/dagkien/.gemini/antigravity/brain/c5c55b4e-8ddf-42da-a042-871c63620b5b/videos/new_page_a_to_z.gif'

// Clean temp directory
if (fs.existsSync(TEMP_FRAMES_DIR)) {
  fs.rmSync(TEMP_FRAMES_DIR, { recursive: true, force: true })
}
fs.mkdirSync(TEMP_FRAMES_DIR, { recursive: true })
fs.mkdirSync(path.dirname(WORKSPACE_MP4), { recursive: true })
fs.mkdirSync(path.dirname(ARTIFACT_MP4), { recursive: true })

async function smoothMoveMouse(page, fromX, fromY, toX, toY, steps = 16) {
  for (let i = 1; i <= steps; i++) {
    const x = fromX + (toX - fromX) * (i / steps)
    const y = fromY + (toY - fromY) * (i / steps)
    await page.mouse.move(x, y)
    await new Promise(r => setTimeout(r, 14))
  }
}

async function record() {
  console.log('\x1b[36m%s\x1b[0m', '🎥 [A-to-Z Flow] Bắt đầu ghi hình video toàn cảnh trang mới Rewards & Referral Hub...')

  const browser = await puppeteer.launch({
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--window-size=1440,920'
    ]
  })

  const page = await browser.newPage()
  await page.setViewport({ width: 1440, height: 920, deviceScaleFactor: 1 })

  // Screencast session
  const client = await page.target().createCDPSession()
  let frameCount = 0

  client.on('Page.screencastFrame', async ({ data, sessionId }) => {
    try {
      frameCount++
      const frameNum = String(frameCount).padStart(5, '0')
      const filePath = path.join(TEMP_FRAMES_DIR, `frame_${frameNum}.jpg`)
      fs.writeFileSync(filePath, Buffer.from(data, 'base64'))
      await client.send('Page.screencastFrameAck', { sessionId })
    } catch {}
  })

  console.log('  ▶ Đang tải Studio Canvas trực tiếp tại frame `rewards-hub`...')
  await page.goto('http://localhost:5173/#lab/rewards-hub', {
    waitUntil: 'networkidle2',
    timeout: 30000
  })

  // Start Screencast at 20fps
  await client.send('Page.startScreencast', {
    format: 'jpeg',
    quality: 85,
    maxWidth: 1440,
    maxHeight: 920,
    everyNthFrame: 1
  })

  // Inject sleek mouse cursor visualizer
  await page.evaluate(() => {
    const cursor = document.createElement('div')
    cursor.id = 'v-cursor'
    cursor.style.cssText = `
      position: fixed;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: #EA3540;
      border: 2px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.35);
      pointer-events: none;
      z-index: 9999999;
      transform: translate(-50%, -50%);
      transition: width 0.12s ease, height 0.12s ease, background-color 0.12s ease;
      left: 120px;
      top: 100px;
    `
    document.body.appendChild(cursor)

    window.addEventListener('mousemove', (e) => {
      cursor.style.left = e.clientX + 'px'
      cursor.style.top = e.clientY + 'px'
    })
    window.addEventListener('mousedown', () => {
      cursor.style.width = '24px'
      cursor.style.height = '24px'
      cursor.style.backgroundColor = '#2772F0'
    })
    window.addEventListener('mouseup', () => {
      cursor.style.width = '18px'
      cursor.style.height = '18px'
      cursor.style.backgroundColor = '#EA3540'
    })
  })

  await new Promise(r => setTimeout(r, 700))

  let curX = 120, curY = 100

  // 1. Zoom and pan cursor smoothly to the new frame header
  console.log('  [1/6] Chuột di chuyển và khảo sát Header trang mới...')
  await smoothMoveMouse(page, curX, curY, 520, 150, 22)
  curX = 520; curY = 150
  await new Promise(r => setTimeout(r, 600))

  // 2. Survey the Flat Metric Strip
  console.log('  [2/6] Khảo sát Dải thống kê phẳng (Unified Metric Bar - divide-x)...')
  await smoothMoveMouse(page, curX, curY, 620, 230, 20)
  curX = 620; curY = 230
  await new Promise(r => setTimeout(r, 500))
  await smoothMoveMouse(page, curX, curY, 820, 230, 18)
  curX = 820; curY = 230
  await new Promise(r => setTimeout(r, 500))

  // 3. Test Copy Referral Link
  console.log('  [3/6] Click nút "リンクをコピー" (Copy Referral Link)...')
  const copyBtnCoords = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'))
    const btn = btns.find(b => b.textContent && (b.textContent.includes('コピー') || b.textContent.includes('Copy')))
    if (btn) {
      const rect = btn.getBoundingClientRect()
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }
    return { x: 920, y: 310 }
  })
  await smoothMoveMouse(page, curX, curY, copyBtnCoords.x, copyBtnCoords.y, 22)
  curX = copyBtnCoords.x; curY = copyBtnCoords.y
  await page.mouse.down()
  await new Promise(r => setTimeout(r, 120))
  await page.mouse.up()
  // Wait to see "コピー完了!" green badge
  await new Promise(r => setTimeout(r, 1000))

  // 4. Switch Tabs to "紹介履歴" (Referral History)
  console.log('  [4/6] Chuyển sang Tab "紹介履歴" (Referral History) & lọc dữ liệu...')
  const tabHistoryCoords = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'))
    const btn = btns.find(b => b.textContent && b.textContent.includes('紹介履歴'))
    if (btn) {
      const rect = btn.getBoundingClientRect()
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }
    return { x: 580, y: 440 }
  })
  await smoothMoveMouse(page, curX, curY, tabHistoryCoords.x, tabHistoryCoords.y, 20)
  curX = tabHistoryCoords.x; curY = tabHistoryCoords.y
  await page.mouse.down()
  await new Promise(r => setTimeout(r, 100))
  await page.mouse.up()
  await new Promise(r => setTimeout(r, 800))

  // Move to search input and type filter
  const searchInputCoords = await page.evaluate(() => {
    const input = document.querySelector('input[placeholder*="検索"]')
    if (input) {
      const rect = input.getBoundingClientRect()
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }
    return { x: 900, y: 440 }
  })
  await smoothMoveMouse(page, curX, curY, searchInputCoords.x, searchInputCoords.y, 18)
  curX = searchInputCoords.x; curY = searchInputCoords.y
  await page.mouse.down()
  await new Promise(r => setTimeout(r, 80))
  await page.mouse.up()
  await page.keyboard.type('Kenji', { delay: 80 })
  await new Promise(r => setTimeout(r, 1000))

  // Clear search and switch back to rewards tab
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Backspace')
  }
  await new Promise(r => setTimeout(r, 500))

  const tabRewardsCoords = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'))
    const btn = btns.find(b => b.textContent && b.textContent.includes('利用可能なリワード'))
    if (btn) {
      const rect = btn.getBoundingClientRect()
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }
    return { x: 460, y: 440 }
  })
  await smoothMoveMouse(page, curX, curY, tabRewardsCoords.x, tabRewardsCoords.y, 18)
  curX = tabRewardsCoords.x; curY = tabRewardsCoords.y
  await page.mouse.down()
  await new Promise(r => setTimeout(r, 100))
  await page.mouse.up()
  await new Promise(r => setTimeout(r, 800))

  // 5. Open LabModal and confirm claim
  console.log('  [5/6] Click nút "報酬を受け取る" mở popup LabModal...')
  const claimBtnCoords = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'))
    const btn = btns.find(b => b.textContent && b.textContent.includes('報酬を受け取る'))
    if (btn) {
      const rect = btn.getBoundingClientRect()
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }
    return { x: 620, y: 640 }
  })
  await smoothMoveMouse(page, curX, curY, claimBtnCoords.x, claimBtnCoords.y, 20)
  curX = claimBtnCoords.x; curY = claimBtnCoords.y
  await page.mouse.down()
  await new Promise(r => setTimeout(r, 120))
  await page.mouse.up()
  await new Promise(r => setTimeout(r, 1000))

  // Click "確認して受け取る" inside LabModal
  console.log('  [6/6] Xác nhận nhận thưởng & cập nhật trạng thái...')
  const confirmBtnCoords = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'))
    const btn = btns.find(b => b.textContent && b.textContent.includes('確認して受け取る'))
    if (btn) {
      const rect = btn.getBoundingClientRect()
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }
    return { x: 740, y: 550 }
  })
  await smoothMoveMouse(page, curX, curY, confirmBtnCoords.x, confirmBtnCoords.y, 18)
  curX = confirmBtnCoords.x; curY = confirmBtnCoords.y
  await page.mouse.down()
  await new Promise(r => setTimeout(r, 120))
  await page.mouse.up()
  // Wait to see success notification and modal close
  await new Promise(r => setTimeout(r, 1800))

  // Stop Screencast
  console.log(`\n  ⏹ Đã thu thập ${frameCount} frames. Đang kết thúc Screencast...`)
  await client.send('Page.stopScreencast')
  await browser.close()

  // Encode with ffmpeg to MP4
  console.log('  🎞 Đang encode thành video MP4 với ffmpeg...')
  const ffmpegMp4 = `/opt/homebrew/bin/ffmpeg -y -framerate 18 -i "${TEMP_FRAMES_DIR}/frame_%05d.jpg" -c:v libx264 -pix_fmt yuv420p -movflags +faststart "${WORKSPACE_MP4}"`
  execSync(ffmpegMp4, { stdio: 'inherit' })
  fs.copyFileSync(WORKSPACE_MP4, ARTIFACT_MP4)

  // Encode with ffmpeg to animated GIF
  console.log('  🖼 Đang tạo bản Animated GIF preview...')
  const ffmpegGif = `/opt/homebrew/bin/ffmpeg -y -i "${WORKSPACE_MP4}" -vf "fps=10,scale=800:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse" -loop 0 "${WORKSPACE_GIF}"`
  execSync(ffmpegGif, { stdio: 'inherit' })
  fs.copyFileSync(WORKSPACE_GIF, ARTIFACT_GIF)

  console.log('\n\x1b[32m%s\x1b[0m', '🎉 ĐÃ HOÀN TẤT RECORD VIDEO TRANG MỚI TỪ A-Z THÀNH CÔNG!')
  console.log(`  📁 Video MP4: ${WORKSPACE_MP4}`)
  console.log(`  📁 Preview GIF: ${WORKSPACE_GIF}`)
}

record().catch(err => {
  console.error('Lỗi khi record video trang mới:', err)
  process.exit(1)
})
