#!/usr/bin/env node
/**
 * scripts/visual-qa-audit.mjs
 *
 * Scalably Headless Visual QA & Mobile Zero-Scroll / Zero-Outbox Auditor (Layer 2 & Layer 3)
 * Usage:
 *   node scripts/visual-qa-audit.mjs
 *   node scripts/visual-qa-audit.mjs --frame=flow-checkin-scan,flow-checkin-confirm
 *
 * Audits real Lab artboards (Mobile 390px & Desktop 1280px) via Chrome/Edge CDP:
 * - ZERO horizontal overflow on root/artboard (`scrollWidth <= clientWidth`)
 * - ZERO horizontal scroll containers on Mobile (`overflow-x: auto/scroll` with `scrollWidth > clientWidth`)
 * - ZERO content outbox (`rect.right <= rootRect.right`)
 * - ZERO hidden clipping on Mobile text/controls (`overflow-x: hidden` without `text-overflow: ellipsis` cutting content)
 * - ZERO squished layout / tiny mobile touch targets
 */

import { spawn } from 'node:child_process'
import http from 'node:http'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { WebSocket } from 'ws'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const SCREENSHOTS_DIR = path.resolve(__dirname, '../reports/screenshots')

const args = process.argv.slice(2)
const frameArg = args.find((a) => a.startsWith('--frame='))
const TARGET_FRAMES = frameArg
  ? frameArg.replace('--frame=', '').split(',').map((s) => s.trim()).filter(Boolean)
  : ['flow-checkin-scan', 'flow-checkin-confirm', 'flow-checkin-done']

const VIEWPORTS = [
  { name: 'Mobile', presetId: 'mobile-390', width: 390, height: 844, isMobile: true },
  { name: 'Desktop', presetId: 'desktop-1280', width: 1280, height: 960, isMobile: false }
]

const BROWSER_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium'
]

function findBrowser() {
  return BROWSER_CANDIDATES.find((p) => fs.existsSync(p)) || null
}

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

function getJson(url) {
  return new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        let data = ''
        res.on('data', (c) => (data += c))
        res.on('end', () => {
          try {
            resolve(JSON.parse(data))
          } catch (e) {
            reject(e)
          }
        })
      })
      .on('error', reject)
  })
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl)
    this.id = 0
    this.callbacks = new Map()
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.ws.on('open', resolve)
      this.ws.on('error', reject)
      this.ws.on('message', (raw) => {
        const msg = JSON.parse(raw.toString())
        if (msg.id && this.callbacks.has(msg.id)) {
          const cb = this.callbacks.get(msg.id)
          this.callbacks.delete(msg.id)
          if (msg.error) cb.reject(new Error(msg.error.message))
          else cb.resolve(msg.result)
        }
      })
    })
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++this.id
      this.callbacks.set(id, { resolve, reject })
      this.ws.send(JSON.stringify({ id, method, params }))
    })
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    })
    return res?.result?.value
  }

  close() {
    this.ws.close()
  }
}

async function runVisualAudit() {
  console.log(
    '\x1b[36m%s\x1b[0m',
    `🧪 [Tầng 2 & 3] Scalably Headless Visual QA & Mobile Zero-Scroll Audit (${TARGET_FRAMES.join(', ')})...\n`
  )

  const browserBin = findBrowser()
  if (!browserBin) {
    console.error('\x1b[31m✖ Không tìm thấy Chrome/Edge để chạy headless audit.\x1b[0m')
    return { passed: false, issues: [{ severity: 'error', message: 'Browser binary not found' }] }
  }

  if (!fs.existsSync(SCREENSHOTS_DIR)) {
    fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true })
  }

  const port = 9340 + Math.floor(Math.random() * 20)
  const userDataDir = path.join(os.tmpdir(), `scalably-qa-${Date.now()}`)
  const proc = spawn(
    browserBin,
    [
      `--remote-debugging-port=${port}`,
      '--remote-allow-origins=*',
      '--headless=new',
      `--user-data-dir=${userDataDir}`,
      '--window-size=1440,960',
      '--disable-gpu',
      '--no-first-run',
      'about:blank'
    ],
    { stdio: 'ignore' }
  )

  const results = {
    timestamp: new Date().toISOString(),
    frames: TARGET_FRAMES,
    issues: [],
    passed: true
  }

  let client = null
  try {
    let version = null
    for (let i = 0; i < 40; i++) {
      await delay(250)
      try {
        version = await getJson(`http://127.0.0.1:${port}/json/version`)
        if (version?.webSocketDebuggerUrl) break
      } catch { }
    }
    if (!version) throw new Error('Timed out waiting for headless Chrome/Edge CDP')

    const targets = await getJson(`http://127.0.0.1:${port}/json/list`)
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0]
    if (!pageTarget?.webSocketDebuggerUrl) throw new Error('No page target found in headless browser')

    client = new CDPClient(pageTarget.webSocketDebuggerUrl)
    await client.connect()
    await client.send('Page.enable')
    await client.send('Runtime.enable')
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 960,
      deviceScaleFactor: 2,
      mobile: false
    })

    // Warm up Vite ESM bundle on localhost:5173 once and wait until initial mount settles
    await client.send('Page.navigate', { url: `http://localhost:5173/#lab/${TARGET_FRAMES[0]}` })
    for (let i = 0; i < 120; i++) {
      await delay(300)
      try {
        const ready = await client.eval(`Boolean(document.querySelector('.design-lab-root'))`)
        if (ready) break
      } catch { }
    }

    for (const frameId of TARGET_FRAMES) {
      for (const vp of VIEWPORTS) {
        console.log(`\x1b[34m▶ [${frameId}] Viewport: ${vp.name} (${vp.width}x${vp.height})\x1b[0m`)
        await client.eval(`(() => {
          localStorage.setItem('scalably-lab-view-mode', 'focus');
          localStorage.setItem('scalably-lab-zoom', '100');
          localStorage.setItem('scalably-lab-selected-preset', ${JSON.stringify(vp.presetId)});
          localStorage.setItem('scalably-lab-generating', JSON.stringify([{ id: 'qa-hold', title: 'QA', shortLabel: 'QA', intent: '', createdAt: new Date().toISOString(), progress: 100, phase: 'revealing' }]));
        })()`)
        await client.send('Page.navigate', { url: `http://localhost:5173/#lab/${frameId}` })
        await delay(500)
        await client.send('Page.reload')
        await delay(900)

        let mounted = false
        for (let i = 0; i < 80; i++) {
          await delay(300)
          try {
            mounted = Boolean(
              await client.eval(`Boolean(document.querySelector('.design-lab-root'))`)
            )
            if (mounted) break
          } catch { }
        }
        await delay(700)

        const layoutAudit = await client.eval(`((isMobile) => {
          const issues = [];
          const designRoot = document.querySelector('.design-lab-root');
          if (!(designRoot instanceof HTMLElement)) {
            return [{ type: 'MISSING_ARTBOARD', severity: 'error', message: 'Could not mount .design-lab-root' }];
          }

          const rootRect = designRoot.getBoundingClientRect();

          // 1. Artboard horizontal overflow
          if (designRoot.scrollWidth > designRoot.clientWidth + 4) {
            issues.push({
              type: 'ARTBOARD_OVERFLOW',
              severity: 'error',
              message: \`Artboard scrollWidth (\${designRoot.scrollWidth}px) > clientWidth (\${designRoot.clientWidth}px)\`
            });
          }

          // 2. Scan visible descendants inside .design-lab-root
          const children = designRoot.querySelectorAll('*');
          children.forEach((child) => {
            if (!(child instanceof HTMLElement)) return;
            if (child.closest('[data-inspect-ui]')) return;
            const rect = child.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return;

            const style = window.getComputedStyle(child);
            if (style.position === 'fixed') return;

            const isScrollableX = style.overflowX === 'auto' || style.overflowX === 'scroll';

            // Forbid horizontal scrollbars inside mobile UI
            if (isMobile && isScrollableX && child.scrollWidth > child.clientWidth + 4) {
              const snippet = (child.textContent || '').trim().slice(0, 25);
              issues.push({
                type: 'MOBILE_HORIZONTAL_SCROLL',
                severity: 'error',
                message: \`Horizontal scroll active on mobile (<\${child.tagName.toLowerCase()}> "\${snippet}"): scrollWidth \${child.scrollWidth}px > \${child.clientWidth}px\`
              });
            }

            // Content Outbox (spilling outside artboard bounds)
            if (!isScrollableX && rect.right > rootRect.right + 4) {
              const text = (child.textContent || '').trim().slice(0, 25);
              const cls = typeof child.className === 'string' ? child.className.split(' ').slice(0, 4).join('.') : '';
              issues.push({
                type: 'CONTENT_OUTBOX',
                severity: 'error',
                message: \`Element <\${child.tagName.toLowerCase()}\${cls ? '.' + cls : ''}> ("\${text}") spills outside artboard right edge by \${Math.round(rect.right - rootRect.right)}px\`
              });
            }

            // Clipped horizontal overflow on text/interactive nodes (hiding overflow instead of wrapping)
            const tag = child.tagName.toLowerCase();
            if (
              isMobile &&
              style.overflowX === 'hidden' &&
              style.textOverflow !== 'ellipsis' &&
              ['p', 'span', 'h1', 'h2', 'h3', 'h4', 'button', 'a', 'label', 'td', 'th'].includes(tag) &&
              child.scrollWidth > child.clientWidth + 4
            ) {
              const text = (child.textContent || '').trim().slice(0, 25);
              issues.push({
                type: 'CONTENT_CLIPPED_OUTBOX',
                severity: 'error',
                message: \`Clipped mobile element <\${tag}> ("\${text}") overflows width silently (\${child.scrollWidth}px > \${child.clientWidth}px)\`
              });
            }

            // Squished text layout
            if (['p', 'span', 'h1', 'h2', 'h3'].includes(tag)) {
              const text = (child.textContent || '').trim();
              if (text.length > 25 && rect.width < 45 && !child.closest('button')) {
                issues.push({
                  type: 'SQUISHED_LAYOUT',
                  severity: 'error',
                  message: \`Text <\${tag}> ("\${text.slice(0, 20)}...") squished to \${Math.round(rect.width)}px\`
                });
              }
            }
          });

          // 3. Mobile touch targets check
          if (isMobile) {
            const clickables = designRoot.querySelectorAll('button, a, input[type="checkbox"], input[type="radio"]');
            clickables.forEach((el) => {
              const rect = el.getBoundingClientRect();
              const style = window.getComputedStyle(el);
              if (style.opacity === '0' || style.clipPath !== 'none' || (rect.width <= 2 && rect.height <= 2)) return;
              if (rect.width > 0 && rect.height > 0 && (rect.width < 28 || rect.height < 28)) {
                issues.push({
                  type: 'TOUCH_TARGET_TOO_SMALL',
                  severity: 'warn',
                  message: \`Touch target <\${el.tagName.toLowerCase()}> "\${(el.textContent || '').trim().slice(0, 24)}" is small (\${Math.round(rect.width)}x\${Math.round(rect.height)}px)\`
                });
              }
            });
          }

          return issues;
        })(${JSON.stringify(vp.isMobile)})`)

        // Temporary screenshot capture & immediate cleanup (Rule 13)
        const shotPath = path.join(SCREENSHOTS_DIR, `qa_${frameId}_${vp.name.toLowerCase()}.png`)
        const shotRes = await client.send('Page.captureScreenshot', { format: 'png' })
        fs.writeFileSync(shotPath, Buffer.from(shotRes.data, 'base64'))

        if (Array.isArray(layoutAudit) && layoutAudit.length > 0) {
          layoutAudit.forEach((issue) => {
            results.issues.push({ frameId, viewport: vp.name, ...issue })
            const color = issue.severity === 'error' ? '\x1b[31m' : '\x1b[33m'
            console.log(`  ${color}[${issue.severity.toUpperCase()}]\x1b[0m ${issue.message}`)
            if (issue.severity === 'error') results.passed = false
          })
        } else {
          console.log(`  \x1b[32m✔ PASS (${vp.name}): 0 scroll ngang, 0 content outbox/clipped.\x1b[0m`)
        }

        if (fs.existsSync(shotPath)) {
          fs.unlinkSync(shotPath)
        }
      }
    }
  } catch (error) {
    console.error('\x1b[31m✖ Lỗi khi chạy Visual QA:\x1b[0m', error)
    results.passed = false
    results.error = error.message
  } finally {
    if (client) client.close()
    proc.kill()
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true })
    } catch { }
  }

  return results
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = await runVisualAudit()
  if (!result.passed) {
    console.log('\x1b[31m✖ Visual QA Thất bại: Có lỗi layout mobile/outbox!\x1b[0m')
    process.exit(1)
  } else {
    console.log('\x1b[32m🎉 Tất cả các màn hình đều ĐẠT CHUẨN Mobile Zero-Scroll & Zero-Outbox!\x1b[0m')
    process.exit(0)
  }
}
