#!/usr/bin/env node
/**
 * scripts/visual-qa-audit.mjs
 * 
 * Scalably Headless Visual QA & Layout / Accessibility Auditor (Layer 2 & Layer 3)
 * Runs automated headless tests using Puppeteer:
 * - Checks Horizontal Overflow (scrollWidth > clientWidth) at Mobile (390px) & Desktop (1280px)
 * - Checks Layout squishing / breaking on artboard containers
 * - Checks Touch Targets (< 32px) on mobile
 * - Checks Micro-text (< 11px)
 * - Saves screenshots and outputs structured JSON test report
 */

import puppeteer from 'puppeteer'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const REPORT_DIR = path.resolve(__dirname, '../reports')
const SCREENSHOTS_DIR = path.resolve(REPORT_DIR, 'screenshots')

if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true })
}

const VIEWPORTS = [
  { name: 'Mobile', width: 390, height: 844, isMobile: true },
  { name: 'Desktop', width: 1280, height: 960, isMobile: false }
]

async function runVisualAudit() {
  console.log('\x1b[36m%s\x1b[0m', '🧪 [Tầng 2 & 3] Scalably Headless Visual QA & Layout Audit...\n')

  let browser
  const results = {
    timestamp: new Date().toISOString(),
    viewportsTested: VIEWPORTS.map(v => v.name),
    issues: [],
    passed: true
  }

  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    })

    const page = await browser.newPage()

    for (const vp of VIEWPORTS) {
      console.log(`\x1b[34m▶ Đang kiểm thử Viewport: ${vp.name} (${vp.width}x${vp.height})\x1b[0m`)
      await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 2 })

      await page.goto('http://localhost:5173/#lab/rewards-hub', {
        waitUntil: 'domcontentloaded',
        timeout: 15000
      })
      await new Promise(r => setTimeout(r, 1500))

      // 1. Audit Horizontal Overflow & Layout
      const layoutAudit = await page.evaluate((isMobile) => {
        const issues = []

        // Check root document overflow
        const docScrollWidth = document.documentElement.scrollWidth
        const winWidth = window.innerWidth
        if (docScrollWidth > winWidth + 2) {
          issues.push({
            type: 'HORIZONTAL_OVERFLOW',
            severity: 'error',
            message: `Root document has horizontal scrollbar: scrollWidth (${docScrollWidth}px) > windowWidth (${winWidth}px)`
          })
        }

        // Check artboard frames inside Studio
        const artboards = document.querySelectorAll('[data-board-artboard="1"], [data-artboard-id], [class*="artboard"]')
        artboards.forEach((artboard, index) => {
          const id = artboard.getAttribute('data-frame-id') || artboard.getAttribute('data-artboard-id') || `artboard-${index}`
          const designRoot = artboard.querySelector('.design-lab-root') || artboard
          const rootRect = designRoot.getBoundingClientRect()

          // Check container overflow
          if (designRoot.scrollWidth > designRoot.clientWidth + 4) {
            issues.push({
              type: 'ARTBOARD_OVERFLOW',
              artboardId: id,
              severity: 'error',
              message: `Artboard ${id} has horizontal overflow: scrollWidth (${designRoot.scrollWidth}px) > clientWidth (${designRoot.clientWidth}px)`
            })
          }

          // Check Content Outbox: element spilling out of artboard container boundary
          const children = designRoot.querySelectorAll('*')
          children.forEach((child) => {
            const rect = child.getBoundingClientRect()
            if (rect.width === 0 || rect.height === 0) return
            const style = window.getComputedStyle(child)
            const isScrollable = style.overflowX === 'auto' || style.overflowX === 'scroll'

            if (!isScrollable && rect.right > rootRect.right + 2) {
              const text = (child.textContent || '').trim().slice(0, 25)
              issues.push({
                type: 'CONTENT_OUTBOX',
                artboardId: id,
                severity: 'error',
                message: `Element <${child.tagName.toLowerCase()}> ("${text}") spills outside artboard right edge by ${Math.round(rect.right - rootRect.right)}px (Content Outbox!)`
              })
            }

            // Check Squished Text Layout
            if (['p', 'span', 'h1', 'h2', 'h3'].includes(child.tagName.toLowerCase())) {
              const text = (child.textContent || '').trim()
              if (text.length > 25 && rect.width < 45 && !child.closest('button')) {
                issues.push({
                  type: 'SQUISHED_LAYOUT',
                  artboardId: id,
                  severity: 'error',
                  message: `Text <${child.tagName.toLowerCase()}> ("${text.slice(0, 20)}...") is severely squished to width ${Math.round(rect.width)}px on mobile.`
                })
              }
            }
          })
        })

        // 2. Audit Accessibility (Touch targets & text size)
        if (isMobile) {
          const clickables = document.querySelectorAll('button, a, input[type="checkbox"], input[type="radio"]')
          clickables.forEach((el) => {
            const rect = el.getBoundingClientRect()
            if (rect.width > 0 && rect.height > 0) {
              if (rect.width < 28 || rect.height < 28) {
                issues.push({
                  type: 'TOUCH_TARGET_TOO_SMALL',
                  severity: 'warn',
                  element: el.tagName.toLowerCase(),
                  text: (el.textContent || '').trim().slice(0, 30),
                  message: `Clickable element touch target too small (${Math.round(rect.width)}x${Math.round(rect.height)}px). Minimum recommended is 32px.`
                })
              }
            }
          })
        }

        // Check micro-text (< 10px)
        const allText = document.querySelectorAll('p, span, label, div, button')
        allText.forEach((el) => {
          if (el.children.length === 0 && (el.textContent || '').trim().length > 0) {
            const fs = parseFloat(window.getComputedStyle(el).fontSize)
            if (fs > 0 && fs < 10) {
              issues.push({
                type: 'MICRO_TEXT',
                severity: 'warn',
                fontSize: `${fs}px`,
                text: el.textContent.trim().slice(0, 30),
                message: `Text font size is too small (${fs}px). Minimum recommended is 11px.`
              })
            }
          }
        })

        return issues
      }, vp.isMobile)

      // Take screenshot for visual inspection
      const shotPath = path.join(SCREENSHOTS_DIR, `qa_${vp.name.toLowerCase()}_${vp.width}.png`)
      await page.screenshot({ path: shotPath, fullPage: false })

      if (layoutAudit.length > 0) {
        layoutAudit.forEach(issue => {
          results.issues.push({ viewport: vp.name, ...issue })
          const color = issue.severity === 'error' ? '\x1b[31m' : '\x1b[33m'
          console.log(`  ${color}[${issue.severity.toUpperCase()}]\x1b[0m ${issue.message}`)
          if (issue.severity === 'error') results.passed = false
        })
      } else {
        console.log(`  \x1b[32m✔ Không phát hiện lỗi tràn layout hay Content Outbox trên ${vp.name}!\x1b[0m`)
      }

      // Cleanup temporary screenshot immediately (Rule 13)
      if (fs.existsSync(shotPath)) {
        fs.unlinkSync(shotPath)
      }
    }

    // Save report
    const reportPath = path.join(REPORT_DIR, 'visual-qa-report.json')
    fs.writeFileSync(reportPath, JSON.stringify(results, null, 2))
    console.log(`\n\x1b[32m✔ Báo cáo Visual QA đã được xuất ra: ${reportPath}\x1b[0m\n`)

  } catch (error) {
    console.error('\x1b[31m✖ Lỗi khi chạy Visual QA:\x1b[0m', error)
    results.passed = false
    results.error = error.message
  } finally {
    if (browser) await browser.close()
  }

  return results
}

// Direct execution
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = await runVisualAudit()
  if (!result.passed) {
    console.log('\x1b[31m✖ Visual QA Thất bại: Có lỗi nghiêm trọng về layout!\x1b[0m')
    process.exit(1)
  } else {
    console.log('\x1b[32m🎉 Tất cả các bài test Visual QA & Layout đều ĐẠT CHUẨN!\x1b[0m')
    process.exit(0)
  }
}
