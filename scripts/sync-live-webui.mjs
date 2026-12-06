#!/usr/bin/env node
/**
 * Cross-platform live crawler for https://test-membership.scalably.com
 * Syncs live DOM HTML, CSS bundle, and reference screenshots into Studio Web UI.
 *
 * Usage:
 *   node scripts/sync-live-webui.mjs --page=community-147 --viewport=desktop
 *   node scripts/sync-live-webui.mjs --page=auth-card-detail --viewport=both
 *   node scripts/sync-live-webui.mjs --url=/en/community/147/project/394 --slug=custom-proj
 *   node scripts/sync-live-webui.mjs --all --viewport=desktop
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

const BASE_URL = process.env.SCALABLY_WEB_URL || 'https://test-membership.scalably.com'
const EMAIL = process.env.SCALABLY_CRAWL_EMAIL || 'camtu187zz@gmail.com'
const PASSWORD = process.env.SCALABLY_CRAWL_PASSWORD || 'Scablyapp123@'

const ROOT = process.cwd()
const CLONED_DIR = path.join(ROOT, 'src', 'cloned-pages')
const BRIEF_DIR = path.join(ROOT, 'brief-active')
const IMAGES_DIR = path.join(BRIEF_DIR, 'images')
const COOKIES_FILE = path.join(BRIEF_DIR, '.webui-crawl-cookies.json')
const DEFAULT_STATUS_FILE = path.join(BRIEF_DIR, 'WEBUI_SYNC_STATUS.json')
const RESULT_FILE = path.join(BRIEF_DIR, 'WEBUI_SYNC_RESULT.json')
const SHOTS_FILE = path.join(BRIEF_DIR, 'WEBUI_SYNC_SHOTS.json')

function parseArgs(argv) {
  const args = {
    page: '',
    url: '',
    slug: '',
    viewport: 'desktop',
    all: false,
    statusFile: DEFAULT_STATUS_FILE,
    mode: 'crawl-only',
    jobId: ''
  }
  for (const raw of argv.slice(2)) {
    if (raw === '--all') args.all = true
    else if (raw.startsWith('--page=')) args.page = raw.slice('--page='.length)
    else if (raw.startsWith('--url=')) args.url = raw.slice('--url='.length)
    else if (raw.startsWith('--slug=')) args.slug = raw.slice('--slug='.length)
    else if (raw.startsWith('--viewport=')) args.viewport = raw.slice('--viewport='.length)
    else if (raw.startsWith('--status-file=')) args.statusFile = path.resolve(ROOT, raw.slice('--status-file='.length))
    else if (raw.startsWith('--mode=')) args.mode = raw.slice('--mode='.length)
    else if (raw.startsWith('--job-id=')) args.jobId = raw.slice('--job-id='.length)
  }
  return args
}

function findChromeExecutable() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH
  }
  const candidates =
    process.platform === 'darwin'
      ? [
          '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
          '/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary',
          '/Applications/Chromium.app/Contents/MacOS/Chromium',
          '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
        ]
      : process.platform === 'win32'
        ? [
            'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
            'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
            path.join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe'),
            'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
          ]
        : [
            '/usr/bin/google-chrome',
            '/usr/bin/google-chrome-stable',
            '/usr/bin/chromium',
            '/usr/bin/chromium-browser'
          ]
  return candidates.find((p) => p && fs.existsSync(p)) || undefined
}

function loadPuppeteer() {
  try {
    return require('puppeteer')
  } catch {
    try {
      return require('puppeteer-core')
    } catch {
      throw new Error(
        'Neither puppeteer nor puppeteer-core could be resolved. Install puppeteer or puppeteer-core.'
      )
    }
  }
}

function writeStatus(statusFile, patch) {
  try {
    fs.mkdirSync(path.dirname(statusFile), { recursive: true })
    let prev = {}
    if (fs.existsSync(statusFile)) {
      try {
        prev = JSON.parse(fs.readFileSync(statusFile, 'utf8')) || {}
      } catch {
        prev = {}
      }
    }
    const next = {
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString()
    }
    fs.writeFileSync(statusFile, JSON.stringify(next, null, 2), 'utf8')
  } catch {
    /* ignore */
  }
}

/**
 * Dynamically read pageId -> { route, title, desktopFile, mobileFile }
 * from src/types/pages.ts and src/clonedPagesLoader.ts so mappings never drift.
 */
function loadCatalogMapping() {
  const loaderPath = path.join(ROOT, 'src', 'clonedPagesLoader.ts')
  const pagesPath = path.join(ROOT, 'src', 'types', 'pages.ts')
  const loaderSrc = fs.readFileSync(loaderPath, 'utf8')
  const pagesSrc = fs.readFileSync(pagesPath, 'utf8')

  const pageFiles = {}
  for (const m of loaderSrc.matchAll(
    /['"]?([a-zA-Z0-9-]+)['"]?\s*:\s*\{\s*desktop:\s*['"]([^'"]+)['"](?:\s*,\s*mobile:\s*['"]([^'"]+)['"])?\s*\}/g
  )) {
    pageFiles[m[1]] = {
      desktop: m[2] || null,
      mobile: m[3] || null
    }
  }

  const catalog = {}
  for (const m of pagesSrc.matchAll(
    /\{\s*id:\s*['"]([^'"]+)['"]\s*,\s*title:\s*['"]([^'"]+)['"][^}]*?route:\s*['"]([^'"]+)['"][^}]*?\}/g
  )) {
    const [, id, title, route] = m
    const files = pageFiles[id] || {}
    catalog[id] = {
      id,
      title,
      route,
      desktopFile: files.desktop || null,
      mobileFile: files.mobile || null,
      inToolbar: !m[0].includes('inToolbar: false')
    }
  }
  return catalog
}

function sanitizeHtml(rawHtml) {
  let html = String(rawHtml || '')
  // Strip executable script tags and Next route announcer
  html = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
  html = html.replace(/<next-route-announcer\b[^<]*(?:(?!<\/next-route-announcer>)<[^<]*)*<\/next-route-announcer>/gi, '')

  // Decode Next.js image proxy URLs to clean target URLs when external, or prefix with BASE_URL
  html = html.replace(/(src|srcset)="([^"]*\/_next\/image\?url=[^"]*)"/gi, (full, attr, val) => {
    if (attr.toLowerCase() === 'srcset') {
      const fixed = val.replace(/\/_next\/image\?url=([^&\s]+)[^\s,]*/g, (m, enc) => {
        try {
          const decoded = decodeURIComponent(enc)
          return decoded.startsWith('http') ? decoded : `${BASE_URL}${decoded.startsWith('/') ? '' : '/'}${decoded}`
        } catch {
          return `${BASE_URL}${m}`
        }
      })
      return `srcset="${fixed}"`
    }
    const match = val.match(/\/_next\/image\?url=([^"&]+)/)
    if (match) {
      try {
        let decoded = decodeURIComponent(match[1])
        if (!decoded.startsWith('http')) {
          decoded = `${BASE_URL}${decoded.startsWith('/') ? '' : '/'}${decoded}`
        }
        return `src="${decoded}"`
      } catch {
        /* ignore */
      }
    }
    return full
  })

  // Prefix relative /_next/ and /assets/ paths with BASE_URL
  html = html.replace(/(["'\s,(\\])\/_next\//g, `$1${BASE_URL}/_next/`)
  html = html.replace(/src="\/assets\//g, `src="${BASE_URL}/assets/`)
  html = html.replace(/srcset="\/assets\//g, `srcset="${BASE_URL}/assets/`)
  html = html.replace(/src="\/images\//g, `src="${BASE_URL}/images/`)
  html = html.replace(/url\(\/_next\//g, `url(${BASE_URL}/_next/`)
  html = html.replace(/url\(\/assets\//g, `url(${BASE_URL}/assets/`)

  // Deduplicate accidental double prefixes
  html = html.replace(new RegExp(`${BASE_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}${BASE_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'g'), BASE_URL)
  html = html.replace(/https:\/\/test-membership\.scalably\.comhttps:\/\//g, 'https://')
  html = html.replace(/https:\/\/test-membership\.scalably\.comhttp:\/\//g, 'http://')

  return html
}

async function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function attachApiTracker(page) {
  const inflight = new Set()
  let lastActivityAt = Date.now()
  const isIgnoredTelemetry = (url) =>
    /google-analytics|googletagmanager|doubleclick|clarity\.ms|sentry\.io|hotjar|intercom/i.test(url)

  page.on('request', (req) => {
    const rt = req.resourceType()
    if (rt !== 'fetch' && rt !== 'xhr') return
    if (isIgnoredTelemetry(req.url())) return
    inflight.add(req)
    lastActivityAt = Date.now()
  })
  const finish = (req) => {
    if (inflight.delete(req)) {
      lastActivityAt = Date.now()
    }
  }
  page.on('requestfinished', finish)
  page.on('requestfailed', finish)

  const tracker = {
    reset() {
      inflight.clear()
      lastActivityAt = Date.now()
    },
    inflightCount() {
      return inflight.size
    },
    quietMs() {
      return Date.now() - lastActivityAt
    }
  }
  page._apiTracker = tracker
  return tracker
}

async function waitSettled(page, extraMs = 1500) {
  const tracker = page._apiTracker
  const startedAt = Date.now()
  const minHydrationMs = 2000
  const maxWaitMs = 15000

  // Allow Next.js client hydration to mount and dispatch initial API requests (can take ~1.8s)
  await delay(minHydrationMs)

  let lastSig = ''
  let stableStreak = 0

  while (Date.now() - startedAt < maxWaitMs) {
    const elapsed = Date.now() - startedAt
    const inflightCount = tracker ? tracker.inflightCount() : 0
    const quietMs = tracker ? tracker.quietMs() : 1000
    const networkQuiet = (inflightCount === 0 && quietMs >= 750) || elapsed >= 12000

    let domState = { skeletons: 0, pendingImgs: 0, textLen: 0, docH: 0 }
    try {
      domState = await page.evaluate(() => {
        const isVisible = (el) => {
          const cs = getComputedStyle(el)
          if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false
          const r = el.getBoundingClientRect()
          return r.width > 0 && r.height > 0
        }

        let skeletons = 0
        const seen = new Set()
        const rootArea = document.querySelector('#sidebar') || document.body
        for (const el of rootArea.querySelectorAll('*')) {
          if (!(el instanceof HTMLElement)) continue
          const tokens = (typeof el.className === 'string' ? el.className : '').split(/\s+/).filter(Boolean)
          const hasSkeletonToken = tokens.some(
            (t) =>
              !t.includes('[') &&
              (/^(animate-pulse|animate-spin|sui-animate-pulse|sui-animate-spin)$/.test(t) ||
                /^(skeleton|shimmer|.*-skeleton|skeleton-.*|.*-shimmer)$/i.test(t))
          )
          const isBusyAttr = el.getAttribute('aria-busy') === 'true' || el.getAttribute('role') === 'progressbar'
          const anim = getComputedStyle(el).animationName
          const isAnimatedLoader = Boolean(anim && /^(pulse|shimmer|spin|skeleton)$/i.test(anim))
          if ((hasSkeletonToken || isBusyAttr || isAnimatedLoader) && isVisible(el) && !seen.has(el)) {
            seen.add(el)
            skeletons++
          }
        }

        let pendingImgs = 0
        for (const img of document.querySelectorAll('img')) {
          if (isVisible(img) && !img.complete) pendingImgs++
        }

        const textLen = (rootArea.innerText || '').trim().length
        const docH = document.body.scrollHeight || 0
        return { skeletons, pendingImgs, textLen, docH }
      })
    } catch {
      /* continue */
    }

    const sig = `${domState.textLen}:${domState.docH}`
    const readyNow =
      networkQuiet &&
      domState.skeletons === 0 &&
      domState.pendingImgs === 0 &&
      (domState.textLen >= 20 || elapsed >= 5500)

    if (readyNow && sig === lastSig) {
      stableStreak++
      if (stableStreak >= 2) break
    } else {
      stableStreak = 0
      lastSig = sig
    }

    await delay(300)
  }

  // Force lazy-loaded images (<img loading="lazy">) below the fold to load by stepping down once, then return to top
  try {
    await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll('img[loading="lazy"], img'))
      const hasUnloaded = imgs.some((img) => !img.complete || img.naturalWidth === 0)
      if (!hasUnloaded) return
      const docH = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)
      const step = Math.max(400, Math.floor((window.innerHeight || 800) * 0.8))
      for (let y = step; y < docH; y += step) {
        window.scrollTo(0, y)
        await new Promise((r) => setTimeout(r, 140))
      }
      window.scrollTo(0, 0)
    })
    await page.waitForFunction(
      () => {
        for (const img of document.querySelectorAll('img')) {
          const cs = getComputedStyle(img)
          if (cs.display === 'none' || cs.visibility === 'hidden') continue
          const r = img.getBoundingClientRect()
          if (r.width > 0 && r.height > 0 && !img.complete) return false
        }
        return true
      },
      { timeout: 5000, polling: 200 }
    ).catch(() => {})
  } catch {
    /* ignore */
  }

  await delay(Math.min(extraMs, 600))
}

async function loadCookies(page) {
  try {
    if (!fs.existsSync(COOKIES_FILE)) return false
    const cookies = JSON.parse(fs.readFileSync(COOKIES_FILE, 'utf8'))
    if (Array.isArray(cookies) && cookies.length > 0) {
      await page.setCookie(...cookies)
      return true
    }
  } catch {
    /* ignore */
  }
  return false
}

async function saveCookies(page) {
  try {
    fs.mkdirSync(path.dirname(COOKIES_FILE), { recursive: true })
    const cookies = await page.cookies()
    fs.writeFileSync(COOKIES_FILE, JSON.stringify(cookies, null, 2), 'utf8')
  } catch {
    /* ignore */
  }
}

async function performLogin(page) {
  console.log(`[sync-live-webui] Logging into ${BASE_URL}/en/login...`)
  await page.goto(`${BASE_URL}/en/login`, { waitUntil: 'domcontentloaded', timeout: 45000 })
  await delay(1500)

  // Already logged in and redirected away from /login
  if (!/\/login/.test(page.url())) {
    await saveCookies(page)
    return true
  }

  const emailSel = 'input[name="email"], input[type="email"]'
  const passSel = 'input[name="password"], input[type="password"]'
  await page.waitForSelector(emailSel, { timeout: 15000 })
  await page.click(emailSel, { clickCount: 3 })
  await page.type(emailSel, EMAIL, { delay: 15 })
  await page.click(passSel, { clickCount: 3 })
  await page.type(passSel, PASSWORD, { delay: 15 })

  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 25000 }).catch(() => null),
    page.click('button[type="submit"]')
  ])
  await waitSettled(page, 2500)
  await saveCookies(page)
  console.log(`[sync-live-webui] Post-login URL: ${page.url()}`)
  return !/\/login/.test(page.url())
}

async function tryOpenModalIfNeeded(page, pageId) {
  if (!pageId || !pageId.startsWith('modal-')) return false
  if (pageId.includes('share')) {
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll('button,a')].find((el) =>
        /share/i.test(`${el.getAttribute('aria-label') || ''} ${el.getAttribute('title') || ''} ${el.textContent || ''}`)
      )
      if (btn) btn.click()
    })
  } else if (pageId.includes('gallery-all') || pageId.includes('fullscreen')) {
    await page.evaluate(() => {
      const btn = document.querySelector('.image-gallery-fullscreen-button, [aria-label*="Fullscreen" i]')
      if (btn) btn.click()
    })
  } else if (pageId.includes('shop-buy')) {
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll('button')].find((el) =>
        /buy|purchase|add to cart/i.test(el.textContent || '')
      )
      if (btn) btn.click()
    })
  } else if (pageId.includes('invite-create')) {
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll('button')].find((el) =>
        /create/i.test(el.textContent || '')
      )
      if (btn) btn.click()
    })
  } else if (pageId.includes('members-invite')) {
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll('button')].find((el) =>
        /invite/i.test(el.textContent || '')
      )
      if (btn) btn.click()
    })
  } else if (pageId.includes('project-pass-more')) {
    await page.evaluate(() => {
      const btn = document.querySelector('button[aria-haspopup="menu"], button[aria-label*="more" i]')
      if (btn) btn.click()
    })
  }
  await delay(1200)
  return true
}

async function extractLiveStyles(page) {
  const { hrefs, inlineCss } = await page.evaluate(() => {
    const links = [...document.querySelectorAll('link[rel="stylesheet"]')]
      .map((l) => l.getAttribute('href'))
      .filter(Boolean)
    const styles = [...document.querySelectorAll('style')].map((s) => s.textContent || '')
    return { hrefs: links, inlineCss: styles }
  })

  const chunks = []
  for (const href of hrefs) {
    const abs = href.startsWith('http') ? href : `${BASE_URL}${href.startsWith('/') ? '' : '/'}${href}`
    try {
      const resp = await fetch(abs)
      if (resp.ok) {
        let css = await resp.text()
        css = css.replace(/body\s*\{\s*display\s*:\s*none\s*\}/g, '/* anti-fouc removed */')
        chunks.push(`/* Source: ${abs} */\n${css}`)
      }
    } catch {
      /* ignore individual CSS fetch failure */
    }
  }
  if (inlineCss.length) {
    chunks.push(`/* Inline styles */\n${inlineCss.join('\n')}`)
  }
  return chunks.join('\n\n')
}

async function crawlSingleTarget(page, target, viewportMode, opts) {
  const isMobile = viewportMode === 'mobile'
  const isTablet = viewportMode === 'tablet'
  if (isMobile) {
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true })
    await page.setUserAgent(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
    )
  } else if (isTablet) {
    await page.setViewport({ width: 768, height: 1024, isMobile: true, hasTouch: true })
    await page.setUserAgent(
      'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
    )
  } else {
    await page.setViewport({ width: 1440, height: 900, isMobile: false, hasTouch: false })
    await page.setUserAgent(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
    )
  }

  const cleanRoute = String(target.route || '/en').split('#')[0]
  const targetUrl = cleanRoute.startsWith('http')
    ? cleanRoute
    : `${BASE_URL}${cleanRoute.startsWith('/') ? '' : '/'}${cleanRoute}`

  const expectsPublic =
    cleanRoute === '/en' ||
    /\/(login|register|pricing|terms-services|privacy-policy|invites\/)/.test(cleanRoute)

  console.log(`[sync-live-webui] Navigating (${viewportMode}) -> ${targetUrl}`)
  page._apiTracker?.reset()
  await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 45000 })
  await waitSettled(page, 2200)

  // If redirected to /login on an authenticated route, re-auth and retry once
  if (!expectsPublic && /\/login/.test(page.url())) {
    const loggedIn = await performLogin(page)
    if (loggedIn) {
      page._apiTracker?.reset()
      await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 45000 })
      await waitSettled(page, 2400)
    }
  }

  // Trigger modal if this is a modal_* target
  const isModal = await tryOpenModalIfNeeded(page, target.id)

  const rawHtml = await page.evaluate((extractModal) => {
    if (extractModal) {
      const modal = document.querySelector('.app-modal, [role="dialog"]')
      if (modal) return modal.outerHTML
    }
    return document.body.innerHTML
  }, isModal)

  const sanitizedHtml = sanitizeHtml(rawHtml)

  // Determine output HTML path
  fs.mkdirSync(CLONED_DIR, { recursive: true })
  fs.mkdirSync(IMAGES_DIR, { recursive: true })

  let htmlOutPath = ''
  let htmlRelPath = ''
  const withSuffix = (fname, suffix) =>
    fname.endsWith('.html') ? `${fname.slice(0, -5)}-${suffix}.html` : `${fname}-${suffix}.html`

  if (target.id === 'home' || target.id === 'crowdfunding-page') {
    const safeSlug = String(target.id || 'custom-page').replace(/[^a-zA-Z0-9_-]+/g, '-')
    htmlOutPath = path.join(BRIEF_DIR, `webui-sync-${safeSlug}-${viewportMode}.html`)
    htmlRelPath = `brief-active/webui-sync-${safeSlug}-${viewportMode}.html`
  } else if (isMobile) {
    const fname =
      target.mobileFile ||
      (target.desktopFile ? withSuffix(target.desktopFile, 'mobile') : `${String(target.id).replace(/[^a-zA-Z0-9_-]+/g, '-')}-mobile.html`)
    htmlOutPath = path.join(CLONED_DIR, fname)
    htmlRelPath = `src/cloned-pages/${fname}`
  } else if (isTablet) {
    const fname =
      target.tabletFile ||
      (target.desktopFile ? withSuffix(target.desktopFile, 'tablet') : `${String(target.id).replace(/[^a-zA-Z0-9_-]+/g, '-')}-tablet.html`)
    htmlOutPath = path.join(CLONED_DIR, fname)
    htmlRelPath = `src/cloned-pages/${fname}`
  } else if (target.desktopFile) {
    htmlOutPath = path.join(CLONED_DIR, target.desktopFile)
    htmlRelPath = `src/cloned-pages/${target.desktopFile}`
  } else {
    const safeSlug = String(target.id || 'custom-page').replace(/[^a-zA-Z0-9_-]+/g, '-')
    const fname = `${safeSlug}.html`
    htmlOutPath = path.join(CLONED_DIR, fname)
    htmlRelPath = `src/cloned-pages/${fname}`
  }

  fs.writeFileSync(htmlOutPath, sanitizedHtml, 'utf8')

  let cssRelPath = ''
  if (opts.extractCss) {
    const cssText = await extractLiveStyles(page)
    if (cssText) {
      const cssAbs = path.join(BRIEF_DIR, 'webui-sync-latest.css')
      fs.writeFileSync(cssAbs, cssText, 'utf8')
      cssRelPath = 'brief-active/webui-sync-latest.css'
    }
  }

  // Prevent bottom-anchored `position: fixed` bars (CTA docks, mobile bottom nav, FABs)
  // from getting stamped mid-page at y = innerHeight, without bloating the bottom with empty whitespace.
  await page.evaluate(() => {
    window.scrollTo(0, 0)
    const vh = window.innerHeight || 844
    const visibleBottomBars = []
    const offscreenFixed = []

    for (const el of document.querySelectorAll('*')) {
      if (!(el instanceof HTMLElement)) continue
      const cs = getComputedStyle(el)
      if (cs.position !== 'fixed') continue
      if (cs.display === 'none' || cs.visibility === 'hidden') continue
      const rect = el.getBoundingClientRect()
      // Ignore full-height sidebars / full-screen backdrops (>= 70% vh) or top headers
      if (rect.height >= vh * 0.7) continue
      if (rect.top >= vh) {
        // Off-screen closed drawers / sheets sitting below viewport bottom
        offscreenFixed.push(el)
        continue
      }
      if (rect.width <= 0 || rect.height <= 0) continue
      if (rect.top >= vh * 0.45 && rect.bottom <= vh + 2) {
        visibleBottomBars.push({ el, rect })
      }
    }

    for (const el of offscreenFixed) {
      el.style.setProperty('display', 'none', 'important')
    }

    if (visibleBottomBars.length > 0) {
      // Find lowest visible non-fixed content edge so bars sit cleanly right below content
      let contentBottom = 0
      const barSet = new Set(visibleBottomBars.map((b) => b.el))
      const isInsideBar = (node) => {
        let cur = node
        while (cur) {
          if (barSet.has(cur)) return true
          cur = cur.parentElement
        }
        return false
      }
      for (const el of document.querySelectorAll('*')) {
        if (!(el instanceof HTMLElement)) continue
        if (isInsideBar(el)) continue
        const cs = getComputedStyle(el)
        if (cs.position === 'fixed' || cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue
        const hasLeafContent =
          el.tagName === 'IMG' ||
          el.tagName === 'SVG' ||
          el.tagName === 'BUTTON' ||
          el.tagName === 'INPUT' ||
          Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent || '').trim().length > 0)
        if (!hasLeafContent) continue
        const r = el.getBoundingClientRect()
        if (r.width > 0 && r.height > 0 && r.bottom > contentBottom) {
          contentBottom = Math.ceil(r.bottom)
        }
      }

      const maxBarSpan = Math.max(...visibleBottomBars.map((b) => Math.max(0, vh - b.rect.top)))
      if (getComputedStyle(document.body).position === 'static') {
        document.body.style.position = 'relative'
      }
      const targetDocBottom = Math.max(vh, contentBottom + maxBarSpan + 16)
      const anchorBottom = targetDocBottom

      for (const { el, rect } of visibleBottomBars) {
        const offsetFromBottom = Math.max(0, vh - rect.top)
        const targetTop = Math.max(contentBottom + 12, anchorBottom - offsetFromBottom)
        el.style.setProperty('position', 'absolute', 'important')
        el.style.setProperty('top', `${targetTop}px`, 'important')
        el.style.setProperty('bottom', 'auto', 'important')
        el.style.setProperty('left', `${rect.left}px`, 'important')
        el.style.setProperty('width', `${rect.width}px`, 'important')
      }

      document.documentElement.style.setProperty('height', `${anchorBottom}px`, 'important')
      document.documentElement.style.setProperty('min-height', `${anchorBottom}px`, 'important')
      document.documentElement.style.setProperty('overflow', 'hidden', 'important')
      document.body.style.setProperty('height', `${anchorBottom}px`, 'important')
      document.body.style.setProperty('min-height', `${anchorBottom}px`, 'important')
      document.body.style.setProperty('overflow', 'hidden', 'important')
    }
  })

  // Force Blink/Chromium to flush layout + rasterize the latest painted frame before screenshot
  await page.evaluate(async () => {
    try {
      if (document.fonts && document.fonts.ready) {
        await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1000))])
      }
    } catch {
      /* ignore */
    }
    void document.body.offsetHeight
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 180)))
    )
  })

  const slug = String(target.id || 'page').replace(/[^a-zA-Z0-9_-]+/g, '-')
  const shotName = `webui-sync-${slug}-${viewportMode}-${Date.now()}.png`
  const shotAbs = path.join(IMAGES_DIR, shotName)
  const shotRel = `brief-active/images/${shotName}`
  // Warm-up viewport capture forces headless Chromium to flush Skia compositor textures before fullPage capture
  await page.screenshot({ fullPage: false }).catch(() => {})
  await page.screenshot({ path: shotAbs, fullPage: true, captureBeyondViewport: false }).catch(() =>
    page.screenshot({ path: shotAbs, fullPage: false }).catch(() => {})
  )

  const kb = Math.round(sanitizedHtml.length / 1024)
  console.log(`  ✓ ${target.id} (${viewportMode}) -> ${htmlRelPath} (${kb} KB)`)

  return {
    id: target.id,
    title: target.title,
    route: cleanRoute,
    finalUrl: page.url(),
    viewport: viewportMode,
    htmlPath: htmlRelPath,
    screenshotPath: shotRel,
    cssPath: cssRelPath || undefined,
    sizeKb: kb,
    isLoginRedirect: !expectsPublic && /\/login/.test(page.url())
  }
}

async function main() {
  const args = parseArgs(process.argv)
  const catalog = loadCatalogMapping()
  const targets = []

  if (args.all) {
    for (const item of Object.values(catalog)) {
      if (item.inToolbar && item.desktopFile) targets.push(item)
    }
  } else if (args.url) {
    const rawUrl = args.url.trim()
    let route = rawUrl
    if (rawUrl.startsWith('http')) {
      const u = new URL(rawUrl)
      route = `${u.pathname}${u.search}${u.hash}`
    } else if (!route.startsWith('/')) {
      route = `/${route}`
    }
    const matched = Object.values(catalog).find((c) => c.route === route)
    if (matched) {
      targets.push(matched)
    } else {
      const slug =
        args.slug ||
        route
          .replace(/^\/en\/?/, '')
          .replace(/[^a-zA-Z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 48) ||
        'custom-page'
      targets.push({
        id: slug,
        title: slug,
        route,
        desktopFile: null,
        mobileFile: null,
        isCustom: true
      })
    }
  } else if (args.page) {
    const item = catalog[args.page]
    if (!item) {
      throw new Error(`Unknown pageId "${args.page}" in src/types/pages.ts`)
    }
    targets.push(item)
  } else {
    throw new Error('Specify --page=<pageId>, --url=<route>, or --all')
  }

  writeStatus(args.statusFile, {
    status: 'crawling',
    jobId: args.jobId || undefined,
    mode: args.mode,
    totalTargets: targets.length,
    completedTargets: 0,
    currentPageId: targets[0]?.id,
    currentRoute: targets[0]?.route,
    message: `Launching headless Chrome to crawl ${targets.length} page(s) from test-membership...`
  })

  const puppeteer = loadPuppeteer()
  const executablePath = findChromeExecutable()
  const browser = await puppeteer.launch({
    ...(executablePath ? { executablePath } : {}),
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  })

  const results = []
  try {
    const page = await browser.newPage()
    page.setDefaultNavigationTimeout(45000)
    attachApiTracker(page)

    const hadCookies = await loadCookies(page)
    if (!hadCookies) {
      await performLogin(page)
    }

    for (let i = 0; i < targets.length; i++) {
      const t = targets[i]
      const viewports =
        args.viewport === 'all'
          ? ['desktop', 'tablet', 'mobile']
          : args.viewport === 'both'
            ? ['desktop', 'mobile']
            : args.viewport === 'tablet'
              ? ['tablet']
              : args.viewport === 'mobile'
                ? ['mobile']
                : ['desktop']

      for (const vp of viewports) {
        writeStatus(args.statusFile, {
          status: 'crawling',
          currentPageId: t.id,
          currentRoute: t.route,
          viewport: vp,
          completedTargets: i,
          totalTargets: targets.length,
          message: `Crawling ${t.title || t.id} (${vp}) from test-membership.scalably.com...`
        })
        const r = await crawlSingleTarget(page, t, vp, {
          extractCss: i === 0 && vp === viewports[0]
        })
        results.push(r)
      }
    }

    await saveCookies(page)
  } finally {
    await browser.close().catch(() => {})
  }

  const summary = {
    ok: true,
    at: new Date().toISOString(),
    baseUrl: BASE_URL,
    count: results.length,
    results
  }
  fs.mkdirSync(BRIEF_DIR, { recursive: true })
  fs.writeFileSync(RESULT_FILE, JSON.stringify(summary, null, 2), 'utf8')

  let shotsIndex = {}
  try {
    if (fs.existsSync(SHOTS_FILE)) {
      shotsIndex = JSON.parse(fs.readFileSync(SHOTS_FILE, 'utf8')) || {}
    }
  } catch {
    shotsIndex = {}
  }
  for (const r of results) {
    if (r && r.id && r.viewport && r.screenshotPath) {
      shotsIndex[`${r.id}:${r.viewport}`] = {
        id: r.id,
        viewport: r.viewport,
        screenshotPath: r.screenshotPath,
        finalUrl: r.finalUrl,
        sizeKb: r.sizeKb,
        at: summary.at
      }
    }
  }
  fs.writeFileSync(SHOTS_FILE, JSON.stringify(shotsIndex, null, 2), 'utf8')

  if (args.mode === 'crawl-only') {
    writeStatus(args.statusFile, {
      status: 'done',
      completedTargets: targets.length,
      totalTargets: targets.length,
      results,
      message: `Synced ${results.length} snapshot(s) 1-1 from test-membership.scalably.com`
    })
  } else {
    writeStatus(args.statusFile, {
      status: 'crawled',
      completedTargets: targets.length,
      totalTargets: targets.length,
      results,
      message: `Crawled ${results.length} snapshot(s). Waking AI for 1-1 UI/CSS verification...`
    })
  }

  console.log(JSON.stringify(summary, null, 2))
  process.exit(0)
}

main().catch((err) => {
  console.error('[sync-live-webui] Fatal error:', err)
  const args = parseArgs(process.argv)
  writeStatus(args.statusFile, {
    status: 'error',
    error: err?.message || String(err),
    message: `Crawl failed: ${err?.message || String(err)}`
  })
  process.exit(1)
})
