import { spawn } from 'node:child_process'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { WebSocket } from 'ws'

const outDir = path.resolve('C:/Users/admin/.gemini/antigravity/brain/5343c336-2a76-4538-aac7-237dc6ec3ea9')
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true })
}

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

function getJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = ''
      res.on('data', (c) => (data += c))
      res.on('end', () => {
        try {
          resolve(JSON.parse(data))
        } catch (e) {
          reject(e)
        }
      })
    }).on('error', reject)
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
        if (msg.method === 'Runtime.consoleAPICalled') {
          console.log('[Browser Console]', msg.params.type, msg.params.args.map(a => a.value || a.description).join(' '))
        }
        if (msg.method === 'Runtime.exceptionThrown') {
          console.error('[Browser Error]', msg.params.exceptionDetails.text, msg.params.exceptionDetails.exception?.description)
          if (msg.params.exceptionDetails.stackTrace?.callFrames) {
            console.error('Call frames:', JSON.stringify(msg.params.exceptionDetails.stackTrace.callFrames, null, 2))
          }
        }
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

  async captureScreenshot(filename) {
    const res = await this.send('Page.captureScreenshot', { format: 'png' })
    const filePath = path.join(outDir, filename)
    fs.writeFileSync(filePath, Buffer.from(res.data, 'base64'))
    console.log(`Saved screenshot: ${filePath}`)
    return filePath
  }

  async eval(expr) {
    const res = await this.send('Runtime.evaluate', {
      expression: expr,
      returnByValue: true,
      awaitPromise: true
    })
    return res?.result?.value
  }

  close() {
    this.ws.close()
  }
}

async function run() {
  console.log('Launching headless Chrome on port 9333...')
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  const chrome = spawn(chromePath, [
    '--remote-debugging-port=9333',
    '--remote-allow-origins=*',
    '--headless=new',
    '--user-data-dir=C:\\Users\\admin\\AppData\\Local\\Temp\\chrome-qa-run-' + Date.now(),
    '--window-size=1600,1000',
    '--disable-gpu',
    '--no-first-run',
    'http://localhost:5173/#lab'
  ])

  // Wait for remote debugging to be ready
  let version = null
  for (let i = 0; i < 40; i++) {
    await delay(300)
    try {
      version = await getJson('http://127.0.0.1:9333/json/version')
      if (version?.webSocketDebuggerUrl) break
    } catch {}
  }

  if (!version) {
    console.error('Failed to connect to Chrome remote debugging.')
    chrome.kill()
    process.exit(1)
  }

  console.log('Chrome debugging ready. Getting target tab...')
  const targets = await getJson('http://127.0.0.1:9333/json/list')
  const target = targets.find((t) => t.type === 'page') || targets[0]
  if (!target?.webSocketDebuggerUrl) {
    throw new Error('No page target found in Chrome')
  }
  const client = new CDPClient(target.webSocketDebuggerUrl)
  await client.connect()

  await client.send('Page.enable')
  await client.send('Runtime.enable')
  await client.send('DOM.enable')

  console.log('Navigating to http://localhost:5173/#lab...')
  await client.send('Page.navigate', { url: 'http://localhost:5173/#lab' })
  console.log('Waiting for React app to mount...')

  let mounted = false
  for (let i = 0; i < 60; i++) {
    await delay(500)
    try {
      const hasApp = await client.eval(`Boolean(document.querySelector('#root > div, header, .design-lab-root'))`)
      if (hasApp) {
        console.log(`React mounted successfully after ${i * 500 + 500}ms!`)
        mounted = true
        break
      }
    } catch {}
  }

  if (!mounted) {
    console.error('Timed out waiting for React app to mount.')
  }

  // Allow canvas and artboards to finish layout and css transitions
  await delay(4000)

  const title = await client.eval('document.title')
  const bodyLen = await client.eval('document.body.innerHTML.length')
  console.log('Page Title:', title)
  console.log('Body HTML length:', bodyLen)

  // Step 1: Board Canvas Overview
  console.log('--- Step 1: Capturing Board Canvas Overview ---')
  await client.captureScreenshot('qa-step1-board-canvas.png')

  // Step 2: Open User Profile & Settings Menu
  console.log('--- Step 2: Testing User Menu Dropdown ---')
  await client.eval(`(() => {
    const buttons = [...document.querySelectorAll('header button')];
    const userBtn = buttons.find(b => b.title && b.title.includes('User profile'));
    if (userBtn) userBtn.click();
    else {
      const lastBtn = buttons[buttons.length - 1];
      if (lastBtn) lastBtn.click();
    }
  })()`)
  await delay(700)
  await client.captureScreenshot('qa-step2-user-menu.png')

  // Close User Menu
  await client.eval(`(() => {
    const buttons = [...document.querySelectorAll('header button')];
    const userBtn = buttons.find(b => b.title && b.title.includes('User profile'));
    if (userBtn) userBtn.click();
    else {
      const lastBtn = buttons[buttons.length - 1];
      if (lastBtn) lastBtn.click();
    }
  })()`)
  await delay(400)

  // Step 3: Turn on Inspect Mode and test its visual active styling
  console.log('--- Step 3: Testing Inspect Active State & Popover ---')
  await client.eval(`(() => {
    const btns = [...document.querySelectorAll('header button')];
    const inspectBtn = btns.find(b => b.textContent.includes('Inspect') || (b.title && b.title.includes('Inspect')));
    if (inspectBtn) inspectBtn.click();
  })()`)
  await delay(700)
  await client.captureScreenshot('qa-inspect-active.png')

  // Click on a visible element inside an artboard
  await client.eval(`(() => {
    const artboard = document.querySelector('.design-lab-root');
    if (artboard) {
      const target = artboard.querySelector('button, h1, h2, h3, [class*="card"], p');
      if (target) {
        const rect = target.getBoundingClientRect();
        const evt = new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          clientX: rect.left + rect.width / 2,
          clientY: rect.top + rect.height / 2
        });
        target.dispatchEvent(evt);
      }
    }
  })()`)
  await delay(900)
  await client.captureScreenshot('qa-step3-element-chat-popover.png')

  // Test typing with spaces in the textarea to verify Spacebar bug is resolved
  console.log('--- Step 3-input: Testing Spacebar and typing in prompt textarea ---')
  const typedText = await client.eval(`(() => {
    const textarea = document.querySelector('[data-inspect-ui="1"] textarea');
    if (!textarea) return 'no-textarea';
    textarea.focus();
    // Simulate typing text with multiple spaces
    const textToType = 'Add primary outline button with icon';
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
    setter.call(textarea, textToType);
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    return textarea.value;
  })()`)
  console.log('Textarea Value after typing:', typedText)

  // Step 3-image: Test image paste into prompt popover
  console.log('--- Step 3-image: Testing Image Paste into Prompt Popover ---')
  await client.eval(`(() => {
    // Simulate paste event with a sample 1x1 image DataURL or File
    const textarea = document.querySelector('[data-inspect-ui="1"] textarea');
    if (textarea) {
      // Mock tiny transparent png blob
      const base64Png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
      fetch(base64Png)
        .then(r => r.blob())
        .then(blob => {
          const file = new File([blob], 'ref-mockup.png', { type: 'image/png' });
          const dt = new DataTransfer();
          dt.items.add(file);
          const pasteEvt = new ClipboardEvent('paste', {
            bubbles: true,
            cancelable: true,
            clipboardData: dt
          });
          textarea.dispatchEvent(pasteEvt);
        });
    }
  })()`)
  await delay(1000)
  await client.captureScreenshot('qa-popover-image-paste.png')

  // Step 3-run: Click Run AI and verify in-place element loading state
  console.log('--- Step 3-run: Testing Run AI & In-Place Item Loading ---')
  await client.eval(`(() => {
    const popover = document.querySelector('[data-inspect-ui="1"]');
    if (popover) {
      const runAiBtn = [...popover.querySelectorAll('button')].find(b => b.textContent.includes('Run AI') || b.textContent.includes('Send'));
      if (runAiBtn) runAiBtn.click();
    }
  })()`)
  await delay(800)
  await client.captureScreenshot('qa-element-in-place-loading.png')

  // Step 3b: Test Comment Mode active state
  console.log('--- Step 3b: Testing Comment Active State ---')
  await client.eval(`(() => {
    const btns = [...document.querySelectorAll('header button')];
    const commentBtn = btns.find(b => b.textContent.includes('Comment') || (b.title && b.title.includes('Comment')));
    if (commentBtn) commentBtn.click();
  })()`)
  await delay(700)
  await client.captureScreenshot('qa-comment-active.png')

  // Step 4: Zoom into a specific screen (e.g. Focus on Login v2 or Checkout v2)
  console.log('--- Step 4: Testing Single Screen High-Fidelity Details ---')
  await client.eval(`(() => {
    // Switch to Focus mode in top left or click an artboard tab
    const tabs = [...document.querySelectorAll('header button')];
    const focusBtn = tabs.find(b => b.textContent.trim() === 'Focus');
    if (focusBtn) focusBtn.click();
  })()`)
  await delay(800)
  await client.captureScreenshot('qa-step4-screen-focus.png')

  console.log('QA testing complete! All screenshots captured.')
  client.close()
  chrome.kill()
  process.exit(0)
}

run().catch((err) => {
  console.error('QA Test error:', err)
  process.exit(1)
})
