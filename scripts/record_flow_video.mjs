#!/usr/bin/env node
/**
 * scripts/record_flow_video.mjs
 * 
 * Records an end-to-end interactive user session in Scalably Design Studio as an MP4 video.
 * Uses Chrome DevTools Protocol (CDP) Screencast and encodes with ffmpeg.
 */

import puppeteer from 'puppeteer'
import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const TEMP_FRAMES_DIR = '/tmp/scalably_flow_frames'
const WORKSPACE_VIDEO_PATH = path.resolve(__dirname, '../reports/videos/flow_recording.mp4')
const ARTIFACT_VIDEO_PATH = '/Users/dagkien/.gemini/antigravity/brain/c5c55b4e-8ddf-42da-a042-871c63620b5b/videos/flow_recording.mp4'

// Ensure directories exist and are clean
if (fs.existsSync(TEMP_FRAMES_DIR)) {
  fs.rmSync(TEMP_FRAMES_DIR, { recursive: true, force: true })
}
fs.mkdirSync(TEMP_FRAMES_DIR, { recursive: true })
fs.mkdirSync(path.dirname(WORKSPACE_VIDEO_PATH), { recursive: true })
fs.mkdirSync(path.dirname(ARTIFACT_VIDEO_PATH), { recursive: true })

async function smoothMoveMouse(page, fromX, fromY, toX, toY, steps = 18) {
  for (let i = 1; i <= steps; i++) {
    const x = fromX + (toX - fromX) * (i / steps)
    const y = fromY + (toY - fromY) * (i / steps)
    await page.mouse.move(x, y)
    await new Promise(r => setTimeout(r, 16))
  }
}

async function record() {
  console.log('\x1b[36m%s\x1b[0m', '🎥 Bắt đầu ghi hình video E2E tương tác thực tế...')

  const browser = await puppeteer.launch({
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--window-size=1440,900'
    ]
  })

  const page = await browser.newPage()
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })

  // Setup CDP screencast session
  const client = await page.target().createCDPSession()
  let frameCount = 0

  client.on('Page.screencastFrame', async ({ data, sessionId }) => {
    try {
      frameCount++
      const frameNum = String(frameCount).padStart(5, '0')
      const filePath = path.join(TEMP_FRAMES_DIR, `frame_${frameNum}.jpg`)
      fs.writeFileSync(filePath, Buffer.from(data, 'base64'))
      await client.send('Page.screencastFrameAck', { sessionId })
    } catch {
      /* ignore ack errors on shutdown */
    }
  })

  console.log('  ▶ Đang tải Studio Canvas...')
  await page.goto('http://localhost:5173/#lab/campaign-mgmt-mobile', {
    waitUntil: 'networkidle2',
    timeout: 30000
  })

  // Start Screencast at 24fps
  await client.send('Page.startScreencast', {
    format: 'jpeg',
    quality: 85,
    maxWidth: 1440,
    maxHeight: 900,
    everyNthFrame: 1
  })

  // Inject visible mouse cursor with click visualizer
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
      left: 100px;
      top: 100px;
    `
    document.body.appendChild(cursor)

    window.addEventListener('mousemove', (e) => {
      cursor.style.left = e.clientX + 'px'
      cursor.style.top = e.clientY + 'px'
    })
    window.addEventListener('mousedown', () => {
      cursor.style.width = '26px'
      cursor.style.height = '26px'
      cursor.style.backgroundColor = '#2772F0'
    })
    window.addEventListener('mouseup', () => {
      cursor.style.width = '18px'
      cursor.style.height = '18px'
      cursor.style.backgroundColor = '#EA3540'
    })
  })

  await new Promise(r => setTimeout(r, 800))

  console.log('  [1/6] Chuột di chuyển trên Canvas và chọn frame Mobile...')
  let curX = 100, curY = 100
  await smoothMoveMouse(page, curX, curY, 680, 220, 25)
  curX = 680; curY = 220
  await page.mouse.down()
  await new Promise(r => setTimeout(r, 120))
  await page.mouse.up()
  await new Promise(r => setTimeout(r, 900))

  console.log('  [2/6] Nhân bản màn hình (Duplicate) tạo frame độc lập...')
  // Call duplicate endpoint to clone CampaignManagementMobileFrame
  await page.evaluate(async () => {
    await fetch('/__duplicate-frame', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ baseFrameId: 'campaign-mgmt-mobile' })
    })
  })
  // Give time for HMR to mount duplicated frame
  await new Promise(r => setTimeout(r, 1600))

  console.log('  [3/6] Điều chỉnh chiều cao lên 1100px và đồng bộ Git...')
  // Move cursor to inspector panel
  await smoothMoveMouse(page, curX, curY, 1340, 260, 20)
  curX = 1340; curY = 260
  await page.mouse.down()
  await new Promise(r => setTimeout(r, 100))
  await page.mouse.up()
  
  await page.evaluate(async () => {
    await fetch('/__save-dimensions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        frameId: 'campaign-mgmt-mobile',
        dimensions: { height: 1100 }
      })
    })
  })
  await new Promise(r => setTimeout(r, 1200))

  console.log('  [4/6] Click nút "+ 新規キャンペーン" mở modal...')
  // Find the "+ 新規キャンペーン" button position
  const btnBox = await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'))
    const btn = buttons.find(b => b.textContent && b.textContent.includes('新規キャンペーン'))
    if (btn) {
      const rect = btn.getBoundingClientRect()
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }
    return { x: 720, y: 175 }
  })

  await smoothMoveMouse(page, curX, curY, btnBox.x, btnBox.y, 25)
  curX = btnBox.x; curY = btnBox.y
  await page.mouse.down()
  await new Promise(r => setTimeout(r, 140))
  await page.mouse.up()
  await new Promise(r => setTimeout(r, 1400))

  console.log('  [5/6] Nhập tên chiến dịch vào Form Modal...')
  const inputBox = await page.evaluate(() => {
    const input = document.querySelector('input[type="text"], input:not([type])')
    if (input) {
      const rect = input.getBoundingClientRect()
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }
    return { x: curX, y: curY + 60 }
  })

  await smoothMoveMouse(page, curX, curY, inputBox.x, inputBox.y, 20)
  curX = inputBox.x; curY = inputBox.y
  await page.mouse.down()
  await new Promise(r => setTimeout(r, 100))
  await page.mouse.up()
  await page.keyboard.type('Spring 2026 Global Promo', { delay: 60 })
  await new Promise(r => setTimeout(r, 1200))

  console.log('  [6/6] Đóng modal hoàn tất kịch bản kiểm thử...')
  const closeBtnBox = await page.evaluate(() => {
    const closeBtn = document.querySelector('[aria-label="Close"], button.lab-modal-close, button:has(svg)')
    if (closeBtn) {
      const rect = closeBtn.getBoundingClientRect()
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }
    return { x: curX + 160, y: curY - 140 }
  })

  await smoothMoveMouse(page, curX, curY, closeBtnBox.x, closeBtnBox.y, 20)
  curX = closeBtnBox.x; curY = closeBtnBox.y
  await page.mouse.down()
  await new Promise(r => setTimeout(r, 120))
  await page.mouse.up()
  await new Promise(r => setTimeout(r, 1500))

  // Stop screencast
  console.log(`\n  ⏹ Đã thu thập ${frameCount} frames. Đang dừng Screencast...`)
  await client.send('Page.stopScreencast')
  await browser.close()

  // Clean up duplicated frame so canvas stays clean
  try {
    const frames = fs.readdirSync(path.resolve(__dirname, '../src/design-lab/frames'))
    const copyFile = frames.find(f => f.includes('Copy'))
    if (copyFile) {
      const copyId = copyFile.replace('Frame.tsx', '').replace(/([A-Z])/g, '-$1').toLowerCase().slice(1)
      await fetch('http://localhost:5173/__delete-frame', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ frameId: copyId })
      }).catch(() => {})
    }
  } catch {}

  // Encode with ffmpeg
  console.log('  🎞 Đang encode thành video MP4 chất lượng cao với ffmpeg...')
  const ffmpegCmd = `/opt/homebrew/bin/ffmpeg -y -framerate 20 -i "${TEMP_FRAMES_DIR}/frame_%05d.jpg" -c:v libx264 -pix_fmt yuv420p -movflags +faststart "${WORKSPACE_VIDEO_PATH}"`
  execSync(ffmpegCmd, { stdio: 'inherit' })

  // Copy to artifacts dir
  fs.copyFileSync(WORKSPACE_VIDEO_PATH, ARTIFACT_VIDEO_PATH)

  console.log('\n\x1b[32m%s\x1b[0m', '🎉 ĐÃ XUẤT VIDEO GHI HÌNH THÀNH CÔNG!')
  console.log(`  📁 Workspace: ${WORKSPACE_VIDEO_PATH}`)
  console.log(`  📁 Artifact:  ${ARTIFACT_VIDEO_PATH}`)
}

record().catch(err => {
  console.error('Lỗi khi record video:', err)
  process.exit(1)
})
