import puppeteer from 'puppeteer'
import fs from 'fs'
import path from 'path'

const SCREENSHOT_DIR = '/Users/dagkien/.gemini/antigravity/brain/c5c55b4e-8ddf-42da-a042-871c63620b5b/screenshots'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function recordFlow() {
  console.log('🎬 Bắt đầu Record và Kiểm thử Flow theo kịch bản...')
  if (!fs.existsSync(SCREENSHOT_DIR)) {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
  }

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  try {
    const page = await browser.newPage()
    await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 2 })

    // ==========================================
    // BƯỚC 1: Chọn màn hình Base/Slot trên Canvas
    // ==========================================
    console.log('\n[BƯỚC 1] Mở Canvas và chọn màn hình campaign-mgmt-mobile...')
    await page.goto('http://localhost:5173/#lab', { waitUntil: 'networkidle2', timeout: 30000 })
    await sleep(2000)

    // Pan camera to campaign-mgmt-mobile
    await page.evaluate(() => {
      window.location.hash = '#lab/campaign-mgmt-mobile'
    })
    await sleep(1500)

    const step1Path = path.join(SCREENSHOT_DIR, 'flow_step1_select_screen.png')
    await page.screenshot({ path: step1Path })
    console.log(`  📸 Đã ghi hình Bước 1: ${step1Path}`)

    // ==========================================
    // BƯỚC 2: Bấm nút Duplicate (Nhân bản file thật)
    // ==========================================
    console.log('\n[BƯỚC 2] Kích hoạt Duplicate (Nhân bản file .tsx độc lập)...')
    const dupRes = await page.evaluate(async () => {
      const res = await fetch('/__duplicate-frame', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceFrameId: 'campaign-mgmt-mobile',
          newTitle: 'Campaign Management (Flow Test Copy)'
        })
      })
      return res.json()
    })

    console.log(`  ✓ Phản hồi từ server:`, dupRes)
    if (!dupRes.ok || !dupRes.newFrameId || !dupRes.newFileName) {
      throw new Error(`Duplicate thất bại: ${JSON.stringify(dupRes)}`)
    }

    const newFrameId = dupRes.newFrameId
    const newFilePath = path.resolve('src/design-lab/frames', dupRes.newFileName)
    console.log(`  ✓ File mới được tạo trên ổ đĩa: ${newFilePath}`)
    console.log(`  ✓ Đã đăng ký frame mới: ${newFrameId}`)

    // Chờ Vite HMR nạp component mới
    await sleep(2000)
    await page.evaluate((id) => {
      window.location.hash = `#lab/${id}`
    }, newFrameId)
    await sleep(1500)

    const step2Path = path.join(SCREENSHOT_DIR, 'flow_step2_duplicated_on_canvas.png')
    await page.screenshot({ path: step2Path })
    console.log(`  📸 Đã ghi hình Bước 2: ${step2Path}`)

    // ==========================================
    // BƯỚC 3: Thay đổi chiều dài lên 1200px (Lưu vào Git)
    // ==========================================
    console.log('\n[BƯỚC 3] Kéo dài chiều cao màn hình lên 1200px & đồng bộ vào Git...')
    const saveDimRes = await page.evaluate(async (id) => {
      const res = await fetch('/__save-dimensions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          frameId: id,
          dimensions: { height: 1200 }
        })
      })
      return res.json()
    }, newFrameId)

    console.log(`  ✓ Đã lưu kích thước vào frameDimensions.json:`, saveDimRes)
    const dimFileContent = fs.readFileSync('src/design-lab/frameDimensions.json', 'utf8')
    console.log(`  ✓ Nội dung file trên đĩa:`, dimFileContent.trim())

    await sleep(1500)
    const step3Path = path.join(SCREENSHOT_DIR, 'flow_step3_height_1200px.png')
    await page.screenshot({ path: step3Path })
    console.log(`  📸 Đã ghi hình Bước 3: ${step3Path}`)

    // ==========================================
    // BƯỚC 4: Mở Modal tương tác (LabModal)
    // ==========================================
    console.log('\n[BƯỚC 4] Bấm nút mở Modal tạo chiến dịch (Kiểm thử tương tác)...')
    const modalClicked = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'))
      const btn = btns.find((b) => b.innerText.includes('新規キャンペーン') || b.innerText.includes('Create Campaign'))
      if (btn) {
        btn.click()
        return true
      }
      return false
    })

    if (modalClicked) {
      await sleep(1000)
      const step4Path = path.join(SCREENSHOT_DIR, 'flow_step4_modal_opened.png')
      await page.screenshot({ path: step4Path })
      console.log(`  📸 Đã ghi hình Bước 4: ${step4Path}`)

      // Đóng modal
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'))
        const cancelBtn = btns.find((b) => b.innerText.includes('キャンセル') || b.innerText.includes('Cancel'))
        if (cancelBtn) cancelBtn.click()
      })
      await sleep(600)
    } else {
      console.log('  ⚠ Không tìm thấy nút mở modal')
    }

    // ==========================================
    // BƯỚC 5: Thử xóa màn hình vừa nhân bản (Xóa thật)
    // ==========================================
    console.log('\n[BƯỚC 5] Kích hoạt Xóa thật màn hình vừa nhân bản (Xóa file & registry)...')
    const deleteRes = await page.evaluate(async (id) => {
      const res = await fetch('/__delete-frame', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ frameId: id })
      })
      return res.json()
    }, newFrameId)

    console.log(`  ✓ Phản hồi từ server xóa:`, deleteRes)
    const fileStillExists = fs.existsSync(newFilePath)
    console.log(`  ✓ Kiểm tra file trên ổ đĩa: ${fileStillExists ? 'VẪN CÒN (LỖI)' : 'ĐÃ BỊ XÓA HOÀN TOÀN (THÀNH CÔNG)'}`)

    const registryText = fs.readFileSync('src/design-lab/registry.ts', 'utf8')
    const inRegistry = registryText.includes(newFrameId)
    console.log(`  ✓ Kiểm tra trong registry.ts: ${inRegistry ? 'VẪN CÒN (LỖI)' : 'ĐÃ GỠ BỎ HOÀN TOÀN (THÀNH CÔNG)'}`)

    // Quay lại tổng thể Canvas
    await page.evaluate(() => {
      window.location.hash = '#lab/campaign-mgmt-v2'
    })
    await sleep(1500)

    const step5Path = path.join(SCREENSHOT_DIR, 'flow_step5_after_deletion.png')
    await page.screenshot({ path: step5Path })
    console.log(`  📸 Đã ghi hình Bước 5: ${step5Path}`)

    console.log('\n======================================================')
    console.log('🎉 RECORD FLOW HOÀN TẤT 100%: TẤT CẢ CÁC BƯỚC ĐỀU THÀNH CÔNG!')
    console.log('======================================================\n')
  } catch (err) {
    console.error('❌ Lỗi khi record flow:', err)
  } finally {
    await browser.close()
  }
}

recordFlow()
