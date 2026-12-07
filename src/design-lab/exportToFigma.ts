/**
 * High-fidelity DOM -> Figma-compatible SVG exporter.
 *
 * Unlike `<foreignObject>` wrappers (which Figma ignores), this walks the live
 * rendered DOM and emits pure SVG primitives (`<rect>`, `<path>`, `<line>`,
 * `<text>`/`<tspan>`, `<image>` data URIs, nested vector `<svg>`,
 * `<linearGradient>`, `<radialGradient>`, `<clipPath>`, `<feDropShadow>`)
 * normalized against canvas zoom/pan transforms.
 */

export interface FigmaExportOptions {
  /** Friendly artboard/frame name used for root Figma frame id & filename */
  name: string
  /** Capture entire scrollable height instead of just visible artboard height (default: true) */
  fullHeight?: boolean
  /** Optional explicit background fallback if root is transparent */
  fallbackBackground?: string
}

export interface FigmaExportResult {
  svg: string
  width: number
  height: number
  filename: string
  stats: {
    layers: number
    texts: number
    images: number
    vectors: number
  }
}

interface ParsedColor {
  hex: string
  alpha: number
  visible: boolean
}

interface Radii {
  tl: number
  tr: number
  br: number
  bl: number
}

interface BoxRect {
  x: number
  y: number
  w: number
  h: number
}

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'TEMPLATE',
  'LINK',
  'META',
  'TITLE',
  'HEAD'
])

const SVG_NS = 'http://www.w3.org/2000/svg'

/* -------------------------------------------------------------------------- */
/*  Formatting & Escaping Helpers                                             */
/* -------------------------------------------------------------------------- */

function num(v: number): string {
  if (!Number.isFinite(v)) return '0'
  const rounded = Math.round(v * 100) / 100
  return Object.is(rounded, -0) ? '0' : String(rounded)
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function sanitizeFilename(name: string): string {
  return (
    name
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]+/g, '-')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'scalably-ui'
  )
}

function sanitizeLayerId(raw: string, usedIds: Set<string>): string {
  let base = raw
    .trim()
    .replace(/[^a-zA-Z0-9_\-\u3000-\u9FFF\u00C0-\u024F\u1E00-\u1EFF ]+/g, ' ')
    .replace(/\s+/g, '-')
    .slice(0, 36)
    .replace(/^-|-$/g, '')
  if (!base) base = 'Layer'
  if (/^[0-9-]/.test(base)) base = `L-${base}`
  let candidate = base
  let i = 2
  while (usedIds.has(candidate)) {
    candidate = `${base}-${i++}`
  }
  usedIds.add(candidate)
  return candidate
}

function inferLayerName(el: HTMLElement): string {
  const testId = el.getAttribute('data-testid')
  if (testId) return testId
  const aria = el.getAttribute('aria-label')
  if (aria) return aria
  if (el.id && !el.id.startsWith(':')) return el.id

  const tag = el.tagName.toLowerCase()
  const role = el.getAttribute('role')

  if (tag === 'button' || role === 'button') {
    const label = (el.textContent || '').trim().slice(0, 24)
    return label ? `Button-${label}` : 'Button'
  }
  if (tag === 'a') {
    const label = (el.textContent || '').trim().slice(0, 24)
    return label ? `Link-${label}` : 'Link'
  }
  if (tag === 'input' || tag === 'textarea' || tag === 'select') {
    const ph = el.getAttribute('placeholder') || el.getAttribute('name') || tag
    return `Input-${ph.slice(0, 20)}`
  }
  if (tag === 'img') {
    const alt = el.getAttribute('alt')
    return alt ? `Image-${alt.slice(0, 20)}` : 'Image'
  }
  if (['header', 'nav', 'main', 'aside', 'footer', 'section', 'article', 'form', 'table'].includes(tag)) {
    return tag.charAt(0).toUpperCase() + tag.slice(1)
  }
  if (/^h[1-6]$/.test(tag)) {
    const label = (el.textContent || '').trim().slice(0, 24)
    return label ? `Heading-${label}` : tag.toUpperCase()
  }
  return 'Frame'
}

/* -------------------------------------------------------------------------- */
/*  Color Parsing (supports rgb, rgba, modern space-syntax, oklch, lab, etc.) */
/* -------------------------------------------------------------------------- */

let colorCanvasCtx: CanvasRenderingContext2D | null = null
const colorCache = new Map<string, ParsedColor>()

function toHex2(n: number): string {
  return Math.max(0, Math.min(255, Math.round(n)))
    .toString(16)
    .padStart(2, '0')
    .toUpperCase()
}

function parseColor(cssColor: string | null | undefined): ParsedColor {
  if (!cssColor) return { hex: '#000000', alpha: 0, visible: false }
  const key = cssColor.trim()
  if (!key || key === 'none' || key === 'transparent') {
    return { hex: '#000000', alpha: 0, visible: false }
  }
  const cached = colorCache.get(key)
  if (cached) return cached

  let result: ParsedColor | null = null

  // Fast path: rgb(r, g, b) / rgba(r, g, b, a) / rgb(r g b / a)
  const rgbMatch = key.match(
    /^rgba?\(\s*([\d.]+%?)\s*[,\s]\s*([\d.]+%?)\s*[,\s]\s*([\d.]+%?)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i
  )
  if (rgbMatch) {
    const parseCh = (s: string) =>
      s.endsWith('%') ? (parseFloat(s) / 100) * 255 : parseFloat(s)
    const r = parseCh(rgbMatch[1])
    const g = parseCh(rgbMatch[2])
    const b = parseCh(rgbMatch[3])
    let a = 1
    if (rgbMatch[4] !== undefined) {
      a = rgbMatch[4].endsWith('%') ? parseFloat(rgbMatch[4]) / 100 : parseFloat(rgbMatch[4])
    }
    const clampedA = Math.max(0, Math.min(1, Number.isFinite(a) ? a : 1))
    result = {
      hex: `#${toHex2(r)}${toHex2(g)}${toHex2(b)}`,
      alpha: Math.round(clampedA * 1000) / 1000,
      visible: clampedA > 0.001
    }
  }

  // Fallback via 1x1 canvas for oklch(), lab(), color(srgb ...), named colors, hex
  if (!result) {
    try {
      if (!colorCanvasCtx) {
        const c = document.createElement('canvas')
        c.width = 1
        c.height = 1
        colorCanvasCtx = c.getContext('2d', { willReadFrequently: true })
      }
      if (colorCanvasCtx) {
        colorCanvasCtx.clearRect(0, 0, 1, 1)
        colorCanvasCtx.fillStyle = '#000000'
        colorCanvasCtx.fillStyle = key
        colorCanvasCtx.fillRect(0, 0, 1, 1)
        const d = colorCanvasCtx.getImageData(0, 0, 1, 1).data
        const a = Math.round((d[3] / 255) * 1000) / 1000
        result = {
          hex: `#${toHex2(d[0])}${toHex2(d[1])}${toHex2(d[2])}`,
          alpha: a,
          visible: a > 0.001
        }
      }
    } catch {
      /* ignore */
    }
  }

  const finalRes = result || { hex: '#000000', alpha: 0, visible: false }
  if (colorCache.size < 2000) colorCache.set(key, finalRes)
  return finalRes
}

/* -------------------------------------------------------------------------- */
/*  Top-level CSS Function/List Splitting                                     */
/* -------------------------------------------------------------------------- */

function splitTopLevel(input: string, delimiter = ','): string[] {
  const parts: string[] = []
  let depth = 0
  let quote: string | null = null
  let start = 0
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]
    if (quote) {
      if (ch === quote && input[i - 1] !== '\\') quote = null
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
    } else if (ch === '(') {
      depth++
    } else if (ch === ')') {
      depth = Math.max(0, depth - 1)
    } else if (ch === delimiter && depth === 0) {
      parts.push(input.slice(start, i).trim())
      start = i + 1
    }
  }
  const tail = input.slice(start).trim()
  if (tail) parts.push(tail)
  return parts
}

/* -------------------------------------------------------------------------- */
/*  Border Radius & Rounded Rect Geometry                                     */
/* -------------------------------------------------------------------------- */

function parseRadiusValue(raw: string, refSize: number): number {
  const first = raw.trim().split(/\s+/)[0] || '0'
  if (first.endsWith('%')) {
    return (parseFloat(first) / 100) * refSize
  }
  const val = parseFloat(first)
  return Number.isFinite(val) ? Math.max(0, val) : 0
}

function getNormalizedRadii(style: CSSStyleDeclaration, w: number, h: number): Radii {
  const ref = Math.min(w, h)
  let tl = parseRadiusValue(style.borderTopLeftRadius, ref)
  let tr = parseRadiusValue(style.borderTopRightRadius, ref)
  let br = parseRadiusValue(style.borderBottomRightRadius, ref)
  let bl = parseRadiusValue(style.borderBottomLeftRadius, ref)

  // CSS Backgrounds & Borders Level 3 proportional scaling
  const f = Math.min(
    1,
    tl + tr > 0 ? w / (tl + tr) : 1,
    tr + br > 0 ? h / (tr + br) : 1,
    br + bl > 0 ? w / (br + bl) : 1,
    bl + tl > 0 ? h / (bl + tl) : 1
  )
  if (f < 1) {
    tl *= f
    tr *= f
    br *= f
    bl *= f
  }
  return { tl, tr, br, bl }
}

function isUniformRadii(r: Radii): boolean {
  return (
    Math.abs(r.tl - r.tr) < 0.05 &&
    Math.abs(r.tr - r.br) < 0.05 &&
    Math.abs(r.br - r.bl) < 0.05
  )
}

function roundedRectPath(x: number, y: number, w: number, h: number, r: Radii): string {
  const x2 = x + w
  const y2 = y + h
  const { tl, tr, br, bl } = r
  return [
    `M${num(x + tl)} ${num(y)}`,
    `H${num(x2 - tr)}`,
    tr > 0 ? `A${num(tr)} ${num(tr)} 0 0 1 ${num(x2)} ${num(y + tr)}` : '',
    `V${num(y2 - br)}`,
    br > 0 ? `A${num(br)} ${num(br)} 0 0 1 ${num(x2 - br)} ${num(y2)}` : '',
    `H${num(x + bl)}`,
    bl > 0 ? `A${num(bl)} ${num(bl)} 0 0 1 ${num(x)} ${num(y2 - bl)}` : '',
    `V${num(y + tl)}`,
    tl > 0 ? `A${num(tl)} ${num(tl)} 0 0 1 ${num(x + tl)} ${num(y)}` : '',
    'Z'
  ]
    .filter(Boolean)
    .join(' ')
}

function buildShapeElement(
  box: BoxRect,
  radii: Radii,
  attrs: Record<string, string | undefined>
): string {
  const attrStr = Object.entries(attrs)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}="${escapeXml(v!)}"`)
    .join(' ')

  if (isUniformRadii(radii)) {
    const rx = radii.tl > 0.05 ? ` rx="${num(radii.tl)}"` : ''
    return `<rect x="${num(box.x)}" y="${num(box.y)}" width="${num(box.w)}" height="${num(box.h)}"${rx} ${attrStr}/>`
  }
  const d = roundedRectPath(box.x, box.y, box.w, box.h, radii)
  return `<path d="${d}" ${attrStr}/>`
}

/* -------------------------------------------------------------------------- */
/*  CSS Gradient Parser (linear-gradient & radial-gradient -> SVG defs)       */
/* -------------------------------------------------------------------------- */

function parseDirectionAngle(token: string): number | null {
  const t = token
    .trim()
    .toLowerCase()
    .replace(
      /\s+in\s+(?:oklab|oklch|srgb|srgb-linear|lab|lch|hsl|hwb)(?:\s+(?:shorter|longer|increasing|decreasing)\s+hue)?/i,
      ''
    )
    .trim()
  const degMatch = t.match(/^(-?[\d.]+)deg$/)
  if (degMatch) return parseFloat(degMatch[1])
  const turnMatch = t.match(/^(-?[\d.]+)turn$/)
  if (turnMatch) return parseFloat(turnMatch[1]) * 360
  const radMatch = t.match(/^(-?[\d.]+)rad$/)
  if (radMatch) return (parseFloat(radMatch[1]) * 180) / Math.PI

  if (t.startsWith('to ')) {
    const dirs = t.slice(3).trim().split(/\s+/)
    const hasTop = dirs.includes('top')
    const hasBottom = dirs.includes('bottom')
    const hasLeft = dirs.includes('left')
    const hasRight = dirs.includes('right')
    if (hasTop && hasRight) return 45
    if (hasBottom && hasRight) return 135
    if (hasBottom && hasLeft) return 225
    if (hasTop && hasLeft) return 315
    if (hasTop) return 0
    if (hasRight) return 90
    if (hasBottom) return 180
    if (hasLeft) return 270
  }
  return null
}

function parseColorStop(token: string): { color: ParsedColor; offset: number | null } | null {
  // Split token into color part and optional position (e.g. "rgba(0, 0, 0, 0.5) 40%")
  let depth = 0
  let lastSpaceOutside = -1
  for (let i = 0; i < token.length; i++) {
    const ch = token[i]
    if (ch === '(') depth++
    else if (ch === ')') depth = Math.max(0, depth - 1)
    else if (ch === ' ' && depth === 0) lastSpaceOutside = i
  }

  let colorStr = token.trim()
  let offset: number | null = null

  if (lastSpaceOutside > 0) {
    const tail = token.slice(lastSpaceOutside + 1).trim()
    if (/^-?[\d.]+%$/.test(tail)) {
      offset = Math.max(0, Math.min(100, parseFloat(tail)))
      colorStr = token.slice(0, lastSpaceOutside).trim()
    } else if (/^-?[\d.]+px$/.test(tail)) {
      colorStr = token.slice(0, lastSpaceOutside).trim()
    }
  }

  const parsed = parseColor(colorStr)
  return { color: parsed, offset }
}

function buildLinearGradientDef(
  id: string,
  innerArgs: string
): string | null {
  const parts = splitTopLevel(innerArgs, ',')
  if (parts.length < 2) return null

  let angleDeg = 180 // CSS default: to bottom
  let stopStartIdx = 0
  const maybeAngle = parseDirectionAngle(parts[0])
  if (maybeAngle !== null) {
    angleDeg = maybeAngle
    stopStartIdx = 1
  }

  const stopTokens = parts.slice(stopStartIdx)
  if (stopTokens.length < 2) return null

  const rawStops = stopTokens.map(parseColorStop).filter(Boolean) as Array<{
    color: ParsedColor
    offset: number | null
  }>
  if (rawStops.length < 2) return null

  // Fill missing offsets linearly
  if (rawStops[0].offset === null) rawStops[0].offset = 0
  if (rawStops[rawStops.length - 1].offset === null) rawStops[rawStops.length - 1].offset = 100
  for (let i = 1; i < rawStops.length - 1; i++) {
    if (rawStops[i].offset === null) {
      let nextIdx = i + 1
      while (nextIdx < rawStops.length && rawStops[nextIdx].offset === null) nextIdx++
      const prevOff = rawStops[i - 1].offset!
      const nextOff = rawStops[nextIdx].offset!
      rawStops[i].offset = prevOff + ((nextOff - prevOff) * 1) / (nextIdx - (i - 1))
    }
  }

  // Convert CSS angle (0deg = up, 90deg = right, 180deg = down) to SVG x1,y1 -> x2,y2
  const rad = ((angleDeg - 90) * Math.PI) / 180
  const dx = Math.cos(rad)
  const dy = Math.sin(rad)
  const x1 = 50 - dx * 50
  const y1 = 50 - dy * 50
  const x2 = 50 + dx * 50
  const y2 = 50 + dy * 50

  const stopsXml = rawStops
    .map((s) => {
      const opAttr = s.color.alpha < 1 ? ` stop-opacity="${num(s.color.alpha)}"` : ''
      return `<stop offset="${num(s.offset!)}%" stop-color="${s.color.hex}"${opAttr}/>`
    })
    .join('')

  return `<linearGradient id="${id}" x1="${num(x1)}%" y1="${num(y1)}%" x2="${num(x2)}%" y2="${num(y2)}%">${stopsXml}</linearGradient>`
}

function buildRadialGradientDef(id: string, innerArgs: string): string | null {
  const parts = splitTopLevel(innerArgs, ',')
  if (parts.length < 2) return null

  let stopStartIdx = 0
  if (/circle|ellipse|closest|farthest|at\s/i.test(parts[0])) {
    stopStartIdx = 1
  }
  const stopTokens = parts.slice(stopStartIdx)
  if (stopTokens.length < 2) return null

  const rawStops = stopTokens.map(parseColorStop).filter(Boolean) as Array<{
    color: ParsedColor
    offset: number | null
  }>
  if (rawStops.length < 2) return null

  if (rawStops[0].offset === null) rawStops[0].offset = 0
  if (rawStops[rawStops.length - 1].offset === null) rawStops[rawStops.length - 1].offset = 100
  for (let i = 1; i < rawStops.length - 1; i++) {
    if (rawStops[i].offset === null) {
      rawStops[i].offset = (i / (rawStops.length - 1)) * 100
    }
  }

  const stopsXml = rawStops
    .map((s) => {
      const opAttr = s.color.alpha < 1 ? ` stop-opacity="${num(s.color.alpha)}"` : ''
      return `<stop offset="${num(s.offset!)}%" stop-color="${s.color.hex}"${opAttr}/>`
    })
    .join('')

  return `<radialGradient id="${id}" cx="50%" cy="50%" r="50%">${stopsXml}</radialGradient>`
}

/* -------------------------------------------------------------------------- */
/*  CSS Box-Shadow Parser -> SVG <feDropShadow> & Ring Strokes                */
/* -------------------------------------------------------------------------- */

interface ParsedShadow {
  inset: boolean
  dx: number
  dy: number
  blur: number
  spread: number
  color: ParsedColor
}

function parseBoxShadows(raw: string): ParsedShadow[] {
  if (!raw || raw === 'none') return []
  const entries = splitTopLevel(raw, ',')
  const out: ParsedShadow[] = []

  for (const entry of entries) {
    if (!entry) continue
    // Extract color (either rgb/rgba/color(...) function or hex/named token)
    let colorStr = ''
    let rest = entry

    const fnColorMatch = rest.match(/(rgba?|hsla?|oklch|oklab|lab|lch|color)\([^)]*\)/i)
    if (fnColorMatch) {
      colorStr = fnColorMatch[0]
      rest = rest.replace(fnColorMatch[0], ' ').trim()
    }

    const tokens = rest.split(/\s+/).filter(Boolean)
    let inset = false
    const lengths: number[] = []

    for (const tok of tokens) {
      if (tok.toLowerCase() === 'inset') {
        inset = true
      } else if (/^-?[\d.]+(px|rem|em)?$/i.test(tok)) {
        lengths.push(parseFloat(tok))
      } else if (!colorStr) {
        colorStr = tok
      }
    }

    if (lengths.length < 2) continue
    const color = parseColor(colorStr || 'rgba(0,0,0,0.2)')
    if (!color.visible) continue

    out.push({
      inset,
      dx: lengths[0] || 0,
      dy: lengths[1] || 0,
      blur: Math.max(0, lengths[2] || 0),
      spread: lengths[3] || 0,
      color
    })
  }
  return out
}

/* -------------------------------------------------------------------------- */
/*  Image -> Base64 Data URI Resolver (PNG/JPEG for 100% Figma support)       */
/* -------------------------------------------------------------------------- */

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Failed to read blob'))
    reader.readAsDataURL(blob)
  })
}

function rasterizeImageElement(img: HTMLImageElement, maxDim = 2048): string | null {
  try {
    const nw = img.naturalWidth
    const nh = img.naturalHeight
    if (!nw || !nh) return null
    const scale = Math.min(1, maxDim / Math.max(nw, nh))
    const cw = Math.max(1, Math.round(nw * scale))
    const ch = Math.max(1, Math.round(nh * scale))
    const canvas = document.createElement('canvas')
    canvas.width = cw
    canvas.height = ch
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(img, 0, 0, cw, ch)
    return canvas.toDataURL('image/png')
  } catch {
    return null
  }
}

async function resolveImageUrlToDataUri(
  url: string,
  cache: Map<string, string>,
  liveImg?: HTMLImageElement
): Promise<string | null> {
  if (!url) return null
  if (url.startsWith('data:image/png') || url.startsWith('data:image/jpeg') || url.startsWith('data:image/svg+xml')) {
    return url
  }
  // Convert webp data URLs to PNG so Figma always decodes them cleanly
  const cached = cache.get(url)
  if (cached) return cached

  if (liveImg && liveImg.complete && liveImg.naturalWidth > 0) {
    const dataUrl = rasterizeImageElement(liveImg)
    if (dataUrl) {
      cache.set(url, dataUrl)
      return dataUrl
    }
  }

  const tryFetchBlob = async (): Promise<Blob | null> => {
    try {
      const resp = await fetch(url, { mode: 'cors' })
      if (resp.ok) return await resp.blob()
    } catch {
      /* direct CORS fetch failed — fall back to local Vite proxy for external URLs */
    }
    if (/^https?:\/\//i.test(url)) {
      try {
        const proxied = await fetch(`/__asset-proxy?url=${encodeURIComponent(url)}`)
        if (proxied.ok) return await proxied.blob()
      } catch {
        /* ignore proxy failure */
      }
    }
    return null
  }

  try {
    const blob = await tryFetchBlob()
    if (blob) {
      if (blob.type === 'image/png' || blob.type === 'image/jpeg' || blob.type === 'image/svg+xml') {
        const dataUrl = await blobToDataUrl(blob)
        cache.set(url, dataUrl)
        return dataUrl
      }
      // Convert WebP / AVIF / GIF to PNG via Image + canvas for Figma compatibility
      const objUrl = URL.createObjectURL(blob)
      try {
        const tmpImg = await new Promise<HTMLImageElement>((resolve, reject) => {
          const im = new Image()
          im.onload = () => resolve(im)
          im.onerror = reject
          im.src = objUrl
        })
        const pngUrl = rasterizeImageElement(tmpImg)
        if (pngUrl) {
          cache.set(url, pngUrl)
          return pngUrl
        }
      } finally {
        URL.revokeObjectURL(objUrl)
      }
      const rawUrl = await blobToDataUrl(blob)
      cache.set(url, rawUrl)
      return rawUrl
    }
  } catch {
    /* ignore CORS/network failures */
  }
  return null
}

function extractCssUrls(bgImage: string): string[] {
  if (!bgImage || bgImage === 'none') return []
  const urls: string[] = []
  const re = /url\(\s*(?:"([^"]+)"|'([^']+)'|([^)"']+))\s*\)/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(bgImage)) !== null) {
    const u = (m[1] || m[2] || m[3] || '').trim()
    if (u) urls.push(u)
  }
  return urls
}

function computeObjectFitRect(
  box: BoxRect,
  natW: number,
  natH: number,
  objectFit: string,
  objectPos: string
): BoxRect {
  if (!natW || !natH || objectFit === 'fill') return box

  const boxRatio = box.w / Math.max(box.h, 0.001)
  const imgRatio = natW / Math.max(natH, 0.001)

  let drawW = box.w
  let drawH = box.h

  if (objectFit === 'contain' || (objectFit === 'scale-down' && (natW > box.w || natH > box.h))) {
    if (imgRatio > boxRatio) {
      drawW = box.w
      drawH = box.w / imgRatio
    } else {
      drawH = box.h
      drawW = box.h * imgRatio
    }
  } else if (objectFit === 'none' || objectFit === 'scale-down') {
    drawW = natW
    drawH = natH
  } else {
    // 'cover' (or default)
    if (imgRatio > boxRatio) {
      drawH = box.h
      drawW = box.h * imgRatio
    } else {
      drawW = box.w
      drawH = box.w / imgRatio
    }
  }

  // Parse object-position (default 50% 50%)
  const posTokens = (objectPos || '50% 50%').trim().split(/\s+/)
  const parseAlign = (tok: string | undefined, avail: number): number => {
    if (!tok || tok === 'center') return avail * 0.5
    if (tok === 'left' || tok === 'top') return 0
    if (tok === 'right' || tok === 'bottom') return avail
    if (tok.endsWith('%')) return (parseFloat(tok) / 100) * avail
    if (tok.endsWith('px')) return parseFloat(tok)
    return avail * 0.5
  }

  const ox = parseAlign(posTokens[0], box.w - drawW)
  const oy = parseAlign(posTokens[1] ?? posTokens[0], box.h - drawH)

  return {
    x: box.x + ox,
    y: box.y + oy,
    w: drawW,
    h: drawH
  }
}

/* -------------------------------------------------------------------------- */
/*  Font Metrics & Accurate Alphabetic Baseline Measurement                   */
/* -------------------------------------------------------------------------- */

let metricCtx: CanvasRenderingContext2D | null = null
const ascentRatioCache = new Map<string, number>()

function getFontAscentRatio(fontFamily: string, fontSize: number, fontWeight: string): number {
  const key = `${fontWeight}|${Math.round(fontSize)}|${fontFamily}`
  const cached = ascentRatioCache.get(key)
  if (cached !== undefined) return cached

  let ratio = 0.78
  try {
    if (!metricCtx) {
      const c = document.createElement('canvas')
      c.width = 4
      c.height = 4
      metricCtx = c.getContext('2d')
    }
    if (metricCtx) {
      metricCtx.font = `${fontWeight} ${fontSize}px ${fontFamily}`
      const m = metricCtx.measureText('ÁHgjpq日本語')
      if (
        typeof m.fontBoundingBoxAscent === 'number' &&
        typeof m.fontBoundingBoxDescent === 'number' &&
        m.fontBoundingBoxAscent + m.fontBoundingBoxDescent > 0
      ) {
        ratio = m.fontBoundingBoxAscent / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)
      }
    }
  } catch {
    /* ignore */
  }
  ratio = Math.max(0.68, Math.min(0.88, ratio))
  ascentRatioCache.set(key, ratio)
  return ratio
}

function cleanFontFamily(raw: string): string {
  // Keep primary families recognizable by Figma (strip system-ui / quotes noise cleanly)
  const families = raw
    .split(',')
    .map((f) => f.trim().replace(/^["']|["']$/g, ''))
    .filter((f) => f && f !== '-apple-system' && f !== 'BlinkMacSystemFont' && f !== 'system-ui')
  if (families.length === 0) return 'Poppins, Noto Sans JP, sans-serif'
  return families
    .slice(0, 3)
    .map((f) => (/\s/.test(f) ? `'${f}'` : f))
    .join(', ')
}

function applyTextTransform(str: string, transform: string): string {
  switch (transform) {
    case 'uppercase':
      return str.toUpperCase()
    case 'lowercase':
      return str.toLowerCase()
    case 'capitalize':
      return str.replace(/\b\p{L}/gu, (c) => c.toUpperCase())
    default:
      return str
  }
}

function collapseWhitespace(str: string, whiteSpace: string): string {
  if (whiteSpace === 'pre' || whiteSpace === 'pre-wrap' || whiteSpace === 'break-spaces') {
    return str
  }
  if (whiteSpace === 'pre-line') {
    return str.replace(/[^\S\n]+/g, ' ')
  }
  return str.replace(/\s+/g, ' ')
}

interface TextVisualLine {
  text: string
  rect: BoxRect
}

/**
 * Splits a live DOM Text node into exact visual lines as rendered by the browser,
 * using Range.getClientRects() + binary search on character offsets.
 */
function extractVisualTextLines(
  textNode: Text,
  style: CSSStyleDeclaration,
  toArtboardBox: (r: DOMRect) => BoxRect
): TextVisualLine[] {
  const raw = textNode.nodeValue || ''
  if (!raw || !raw.trim()) return []

  const fullRange = document.createRange()
  fullRange.selectNodeContents(textNode)
  const rawRects = Array.from(fullRange.getClientRects()).filter(
    (r) => r.width > 0.2 && r.height > 0.2
  )
  if (rawRects.length === 0) return []

  const fontSize = parseFloat(style.fontSize) || 14
  const whiteSpace = style.whiteSpace || 'normal'
  const textTransform = style.textTransform || 'none'

  // Merge adjacent clientRects that sit on the same visual line
  const mergedLines: DOMRect[] = []
  for (const r of rawRects) {
    const prev = mergedLines[mergedLines.length - 1]
    if (prev && Math.abs(r.top - prev.top) < fontSize * 0.45) {
      const left = Math.min(prev.left, r.left)
      const top = Math.min(prev.top, r.top)
      const right = Math.max(prev.right, r.right)
      const bottom = Math.max(prev.bottom, r.bottom)
      mergedLines[mergedLines.length - 1] = new DOMRect(left, top, right - left, bottom - top)
    } else {
      mergedLines.push(r)
    }
  }

  // Fast path: single visual line (most labels, buttons, headings, table cells)
  if (mergedLines.length === 1) {
    const cleaned = applyTextTransform(collapseWhitespace(raw, whiteSpace).trim(), textTransform)
    if (!cleaned) return []
    return [{ text: cleaned, rect: toArtboardBox(mergedLines[0]) }]
  }

  // Multi-line text node: find exact character break positions via binary search
  const len = raw.length
  const lines: TextVisualLine[] = []
  let start = 0

  // Skip leading collapsible whitespace
  if (whiteSpace !== 'pre' && whiteSpace !== 'pre-wrap' && whiteSpace !== 'break-spaces') {
    while (start < len && /\s/.test(raw[start])) start++
  }

  const probe = document.createRange()

  const getCharLineTop = (idx: number): number | null => {
    if (idx < 0 || idx >= len) return null
    probe.setStart(textNode, idx)
    probe.setEnd(textNode, idx + 1)
    const rs = probe.getClientRects()
    for (let i = 0; i < rs.length; i++) {
      if (rs[i].width > 0.1 && rs[i].height > 0.1) return rs[i].top
    }
    return null
  }

  let safety = 0
  while (start < len && safety++ < 200) {
    // Advance past any zero-width/collapsed whitespace at line start
    let firstTop = getCharLineTop(start)
    while (firstTop === null && start < len) {
      start++
      firstTop = getCharLineTop(start)
    }
    if (firstTop === null || start >= len) break

    // Binary search for the furthest index on the same line
    let lo = start
    let hi = len - 1
    let lineEnd = start

    // Check if the entire remaining substring stays on this single line
    probe.setStart(textNode, start)
    probe.setEnd(textNode, len)
    const remRects = Array.from(probe.getClientRects()).filter(
      (r) => r.width > 0.2 && r.height > 0.2
    )
    const allSameLine = remRects.every((r) => Math.abs(r.top - firstTop!) < fontSize * 0.45)

    if (allSameLine) {
      lineEnd = len
    } else {
      while (lo <= hi) {
        const mid = (lo + hi) >> 1
        probe.setStart(textNode, start)
        probe.setEnd(textNode, mid + 1)
        const rects = Array.from(probe.getClientRects()).filter(
          (r) => r.width > 0.2 && r.height > 0.2
        )
        const wraps = rects.some((r) => Math.abs(r.top - firstTop!) >= fontSize * 0.45)
        if (!wraps) {
          lineEnd = mid + 1
          lo = mid + 1
        } else {
          hi = mid - 1
        }
      }
      if (lineEnd <= start) lineEnd = start + 1
    }

    probe.setStart(textNode, start)
    probe.setEnd(textNode, lineEnd)
    const lineRects = Array.from(probe.getClientRects()).filter(
      (r) => r.width > 0.2 && r.height > 0.2
    )

    if (lineRects.length > 0) {
      const left = Math.min(...lineRects.map((r) => r.left))
      const top = Math.min(...lineRects.map((r) => r.top))
      const right = Math.max(...lineRects.map((r) => r.right))
      const bottom = Math.max(...lineRects.map((r) => r.bottom))
      const seg = applyTextTransform(
        collapseWhitespace(raw.slice(start, lineEnd), whiteSpace).trim(),
        textTransform
      )
      if (seg) {
        lines.push({
          text: seg,
          rect: toArtboardBox(new DOMRect(left, top, right - left, bottom - top))
        })
      }
    }

    start = lineEnd
    if (whiteSpace !== 'pre' && whiteSpace !== 'pre-wrap' && whiteSpace !== 'break-spaces') {
      while (start < len && /\s/.test(raw[start])) start++
    }
  }

  return lines
}

/* -------------------------------------------------------------------------- */
/*  Inline <svg> Cloning & Style Resolution (Icons, Logos, Vector Graphics)   */
/* -------------------------------------------------------------------------- */

function extractRotationDegrees(transform: string): number {
  if (!transform || transform === 'none') return 0
  const m = transform.match(/^matrix\(\s*([^,]+),\s*([^,]+),\s*([^,]+),\s*([^,]+),/)
  if (!m) return 0
  const a = parseFloat(m[1])
  const b = parseFloat(m[2])
  if (Math.abs(b) < 0.001 && a > 0) return 0
  return (Math.atan2(b, a) * 180) / Math.PI
}

function serializeInlineSvg(
  origSvg: SVGSVGElement,
  box: BoxRect,
  svgPrefix: string,
  scaleX: number,
  scaleY: number
): string {
  const clone = origSvg.cloneNode(true) as SVGSVGElement
  const origStyle = getComputedStyle(origSvg)

  // Remap all internal ids so duplicate icons never collide in Figma
  const idMap = new Map<string, string>()
  clone.querySelectorAll('[id]').forEach((el) => {
    const oldId = el.getAttribute('id')
    if (oldId) {
      const nextId = `${svgPrefix}-${oldId}`
      idMap.set(oldId, nextId)
      el.setAttribute('id', nextId)
    }
  })

  const remapUrlRefs = (val: string): string => {
    if (!val || idMap.size === 0) return val
    return val.replace(/url\(#([^)]+)\)/g, (_m, ref) => {
      const mapped = idMap.get(ref)
      return mapped ? `url(#${mapped})` : `url(#${ref})`
    })
  }

  // Walk original & clone in parallel to bake computed fill/stroke/opacity
  const origAll: Element[] = [origSvg, ...Array.from(origSvg.querySelectorAll('*'))]
  const cloneAll: Element[] = [clone, ...Array.from(clone.querySelectorAll('*'))]
  const GEOM_TAGS = new Set([
    'path',
    'circle',
    'rect',
    'ellipse',
    'line',
    'polyline',
    'polygon',
    'text',
    'tspan',
    'use'
  ])

  for (let i = 0; i < origAll.length && i < cloneAll.length; i++) {
    const o = origAll[i]
    const c = cloneAll[i]
    const tag = c.tagName.toLowerCase()

    // Remove noisy attributes
    c.removeAttribute('class')
    c.removeAttribute('style')
    for (const attr of Array.from(c.attributes)) {
      if (attr.name.startsWith('data-') || attr.name.startsWith('aria-')) {
        c.removeAttribute(attr.name)
      }
    }

    // Remap href / xlink:href / clip-path / mask / filter / fill / stroke references
    for (const refAttr of ['clip-path', 'mask', 'filter', 'fill', 'stroke']) {
      const v = c.getAttribute(refAttr)
      if (v && v.includes('url(#')) {
        c.setAttribute(refAttr, remapUrlRefs(v))
      }
    }
    for (const hrefAttr of ['href', 'xlink:href']) {
      const v = c.getAttribute(hrefAttr)
      if (v && v.startsWith('#')) {
        const mapped = idMap.get(v.slice(1))
        if (mapped) c.setAttribute(hrefAttr, `#${mapped}`)
      }
    }

    if (GEOM_TAGS.has(tag)) {
      const cs = getComputedStyle(o)
      if (cs.display === 'none' || cs.visibility === 'hidden') {
        c.setAttribute('display', 'none')
        continue
      }

      const rawFillAttr = o.getAttribute('fill')
      if (cs.fill && cs.fill.startsWith('url(')) {
        c.setAttribute('fill', remapUrlRefs(cs.fill))
      } else if (cs.fill === 'none' || rawFillAttr === 'none') {
        c.setAttribute('fill', 'none')
      } else {
        const parsedFill = parseColor(cs.fill)
        if (parsedFill.visible) {
          c.setAttribute('fill', parsedFill.hex)
          const fo = parseFloat(cs.fillOpacity || '1') * parsedFill.alpha
          if (fo < 0.999) c.setAttribute('fill-opacity', num(fo))
        } else {
          c.setAttribute('fill', 'none')
        }
      }

      const rawStrokeAttr = o.getAttribute('stroke')
      if (cs.stroke && cs.stroke.startsWith('url(')) {
        c.setAttribute('stroke', remapUrlRefs(cs.stroke))
      } else if (cs.stroke && cs.stroke !== 'none' && rawStrokeAttr !== 'none') {
        const parsedStroke = parseColor(cs.stroke)
        if (parsedStroke.visible) {
          c.setAttribute('stroke', parsedStroke.hex)
          const so = parseFloat(cs.strokeOpacity || '1') * parsedStroke.alpha
          if (so < 0.999) c.setAttribute('stroke-opacity', num(so))
          const sw = parseFloat(cs.strokeWidth)
          if (Number.isFinite(sw) && sw > 0) c.setAttribute('stroke-width', num(sw))
          if (cs.strokeLinecap && cs.strokeLinecap !== 'butt') {
            c.setAttribute('stroke-linecap', cs.strokeLinecap)
          }
          if (cs.strokeLinejoin && cs.strokeLinejoin !== 'miter') {
            c.setAttribute('stroke-linejoin', cs.strokeLinejoin)
          }
          if (cs.strokeDasharray && cs.strokeDasharray !== 'none') {
            c.setAttribute('stroke-dasharray', cs.strokeDasharray)
          }
        }
      }

      const op = parseFloat(cs.opacity)
      if (Number.isFinite(op) && op < 0.999) {
        c.setAttribute('opacity', num(op))
      }
    }
  }

  // Ensure viewBox is present so nested <svg> scales faithfully
  if (!clone.getAttribute('viewBox')) {
    const attrW = parseFloat(origSvg.getAttribute('width') || '') || box.w
    const attrH = parseFloat(origSvg.getAttribute('height') || '') || box.h
    if (attrW > 0 && attrH > 0) {
      clone.setAttribute('viewBox', `0 0 ${num(attrW)} ${num(attrH)}`)
    }
  }

  // Handle simple rotation transforms on icons (e.g. Tailwind rotate-180 chevron)
  const rotDeg = extractRotationDegrees(origStyle.transform)
  let drawBox = box
  let wrapperOpen = ''
  let wrapperClose = ''

  if (Math.abs(rotDeg) > 0.5) {
    // Recover unrotated CSS dimensions
    const cssW = parseFloat(origStyle.width) || box.w
    const cssH = parseFloat(origStyle.height) || box.h
    const cx = box.x + box.w / 2
    const cy = box.y + box.h / 2
    // Adjust in case CSS dimensions were unaffected by ancestor scale
    const realW = cssW > 0 ? cssW : box.w
    const realH = cssH > 0 ? cssH : box.h
    void scaleX
    void scaleY
    drawBox = {
      x: cx - realW / 2,
      y: cy - realH / 2,
      w: realW,
      h: realH
    }
    wrapperOpen = `<g transform="rotate(${num(rotDeg)} ${num(cx)} ${num(cy)})">`
    wrapperClose = '</g>'
  }

  clone.setAttribute('xmlns', SVG_NS)
  clone.setAttribute('x', num(drawBox.x))
  clone.setAttribute('y', num(drawBox.y))
  clone.setAttribute('width', num(drawBox.w))
  clone.setAttribute('height', num(drawBox.h))
  clone.removeAttribute('id')

  const svgOp = parseFloat(origStyle.opacity)
  if (Number.isFinite(svgOp) && svgOp < 0.999) {
    clone.setAttribute('opacity', num(svgOp))
  }

  const serializer = new XMLSerializer()
  let serialized = serializer.serializeToString(clone)
  // Strip redundant nested xmlns declarations XMLSerializer sometimes adds
  serialized = serialized.replace(/\s+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, '')
  return `${wrapperOpen}${serialized}${wrapperClose}`
}

/* -------------------------------------------------------------------------- */
/*  Main DOM -> Figma SVG Exporter                                            */
/* -------------------------------------------------------------------------- */

function shouldIgnoreElement(el: Element): boolean {
  if (SKIP_TAGS.has(el.tagName)) return true
  if (
    el.hasAttribute('data-inspect-ui') ||
    el.hasAttribute('data-comment-ui') ||
    el.hasAttribute('data-export-ignore') ||
    el.hasAttribute('data-board-ui') ||
    el.hasAttribute('data-artboard-drag')
  ) {
    return true
  }
  return false
}

export async function exportElementToFigmaSvg(
  root: HTMLElement,
  options: FigmaExportOptions
): Promise<FigmaExportResult> {
  const fullHeight = options.fullHeight !== false
  const frameName = options.name || 'Scalably Screen'

  // Ensure ancestor BoardArtboard isn't skipped by CSS `content-visibility: auto`
  const artboardOuter = root.closest('[data-board-artboard="1"]') as HTMLElement | null
  const prevContentVisibility = artboardOuter ? artboardOuter.style.contentVisibility : ''
  if (artboardOuter && artboardOuter.style.contentVisibility === 'auto') {
    artboardOuter.style.contentVisibility = 'visible'
  }

  // Reset scrollTop/scrollLeft temporarily when capturing full height so sticky headers stay at top
  const prevScrollTop = root.scrollTop
  const prevScrollLeft = root.scrollLeft
  if (fullHeight && (prevScrollTop !== 0 || prevScrollLeft !== 0)) {
    root.scrollTop = 0
    root.scrollLeft = 0
  }

  // Force layout sync
  void root.offsetHeight

  try {
    // 1. Pre-resolve all images & CSS background-image URLs in parallel
    const imageCache = new Map<string, string>()
    const bgNaturalSizeCache = new Map<string, { w: number; h: number }>()
    const imageTasks: Array<Promise<void>> = []

    const allElements = [root, ...Array.from(root.querySelectorAll('*'))]
    const seenBgUrls = new Set<string>()

    for (const node of allElements) {
      if (shouldIgnoreElement(node)) continue
      if (node instanceof HTMLImageElement) {
        const src = node.currentSrc || node.src
        if (src && !imageCache.has(src)) {
          imageTasks.push(
            resolveImageUrlToDataUri(src, imageCache, node).then(() => {})
          )
        }
      } else if (node instanceof HTMLElement) {
        const bgImg = getComputedStyle(node).backgroundImage
        if (bgImg && bgImg !== 'none' && bgImg.includes('url(')) {
          for (const url of extractCssUrls(bgImg)) {
            if (!seenBgUrls.has(url)) {
              seenBgUrls.add(url)
              imageTasks.push(
                resolveImageUrlToDataUri(url, imageCache).then(async (dataUri) => {
                  if (!dataUri) return
                  try {
                    const im = await new Promise<HTMLImageElement>((resolve, reject) => {
                      const img = new Image()
                      img.onload = () => resolve(img)
                      img.onerror = reject
                      img.src = dataUri
                    })
                    bgNaturalSizeCache.set(url, { w: im.naturalWidth, h: im.naturalHeight })
                  } catch {
                    /* ignore */
                  }
                })
              )
            }
          }
        }
      }
    }

    await Promise.all(imageTasks)

    // 2. Measure root dimensions & normalize ancestor zoom transform
    const rootRect = root.getBoundingClientRect()
    const baseW = root.offsetWidth || root.clientWidth || Math.round(rootRect.width) || 1280
    const baseH = root.offsetHeight || root.clientHeight || Math.round(rootRect.height) || 820
    const scaleX = baseW > 0 && rootRect.width > 0 ? rootRect.width / baseW : 1
    const scaleY = baseH > 0 && rootRect.height > 0 ? rootRect.height / baseH : 1

    const exportWidth = Math.max(1, Math.round(baseW))
    const exportHeight = Math.max(
      1,
      Math.round(fullHeight ? Math.max(baseH, root.scrollHeight) : baseH)
    )

    const toArtboardBox = (r: DOMRect): BoxRect => ({
      x: (r.left - rootRect.left) / scaleX + root.scrollLeft,
      y: (r.top - rootRect.top) / scaleY + root.scrollTop,
      w: r.width / scaleX,
      h: r.height / scaleY
    })

    // 3. Shared SVG <defs> & counters
    const defs: string[] = []
    const usedIds = new Set<string>()
    let defSeq = 1
    const nextDefId = (prefix: string) => `${prefix}-${defSeq++}`

    const stats = {
      layers: 0,
      texts: 0,
      images: 0,
      vectors: 0
    }

    // Helper to trim single-line truncated text cleanly with "…" when CSS `text-overflow: ellipsis` is active
    const truncateWithEllipsis = (
      text: string,
      maxWidth: number,
      style: CSSStyleDeclaration
    ): string => {
      try {
        if (!metricCtx) {
          const c = document.createElement('canvas')
          c.width = 4
          c.height = 4
          metricCtx = c.getContext('2d')
        }
        if (!metricCtx) return text
        const fontSize = parseFloat(style.fontSize) || 14
        const fontWeight = style.fontWeight || '400'
        const fontFamily = cleanFontFamily(style.fontFamily || 'Poppins, Noto Sans JP, sans-serif')
        metricCtx.font = `${fontWeight} ${fontSize}px ${fontFamily}`
        if (metricCtx.measureText(text).width <= maxWidth + 1) return text
        const ellipsis = '…'
        let lo = 0
        let hi = text.length
        let best = ellipsis
        while (lo <= hi) {
          const mid = (lo + hi) >> 1
          const cand = text.slice(0, mid).trimEnd() + ellipsis
          if (metricCtx.measureText(cand).width <= maxWidth) {
            best = cand
            lo = mid + 1
          } else {
            hi = mid - 1
          }
        }
        return best
      } catch {
        return text
      }
    }

    // 4. Emit a styled text block
    const emitTextXml = (
      lines: TextVisualLine[],
      style: CSSStyleDeclaration,
      colorOverride?: ParsedColor,
      fillPaintOverride?: string
    ): string => {
      if (lines.length === 0) return ''
      const color = colorOverride || parseColor(style.color)
      if (!fillPaintOverride && !color.visible) return ''

      const fontSize = parseFloat(style.fontSize) || 14
      const fontWeight = style.fontWeight || '400'
      const fontFamily = cleanFontFamily(style.fontFamily || 'Poppins, Noto Sans JP, sans-serif')
      const fontStyle = style.fontStyle === 'italic' ? ' font-style="italic"' : ''
      const letterSpacingPx =
        style.letterSpacing && style.letterSpacing !== 'normal'
          ? parseFloat(style.letterSpacing)
          : 0
      const letterSpacingAttr =
        Number.isFinite(letterSpacingPx) && Math.abs(letterSpacingPx) > 0.05
          ? ` letter-spacing="${num(letterSpacingPx)}"`
          : ''

      const decoLine = style.textDecorationLine || style.textDecoration || ''
      let decoAttr = ''
      if (decoLine.includes('underline')) decoAttr = ' text-decoration="underline"'
      else if (decoLine.includes('line-through')) decoAttr = ' text-decoration="line-through"'

      const fillVal = fillPaintOverride || color.hex
      const opacityAttr =
        !fillPaintOverride && color.alpha < 0.999 ? ` fill-opacity="${num(color.alpha)}"` : ''
      const ascentRatio = getFontAscentRatio(fontFamily, fontSize, fontWeight)

      stats.texts += 1

      if (lines.length === 1) {
        const ln = lines[0]
        const baselineY = ln.rect.y + ln.rect.h * ascentRatio
        return `<text x="${num(ln.rect.x)}" y="${num(baselineY)}" fill="${fillVal}"${opacityAttr} font-family="${escapeXml(fontFamily)}" font-size="${num(fontSize)}" font-weight="${escapeXml(fontWeight)}"${fontStyle}${letterSpacingAttr}${decoAttr} xml:space="preserve">${escapeXml(ln.text)}</text>`
      }

      const first = lines[0]
      const firstY = first.rect.y + first.rect.h * ascentRatio
      const tspans = lines
        .map((ln) => {
          const ly = ln.rect.y + ln.rect.h * ascentRatio
          return `<tspan x="${num(ln.rect.x)}" y="${num(ly)}">${escapeXml(ln.text)}</tspan>`
        })
        .join('')

      return `<text x="${num(first.rect.x)}" y="${num(firstY)}" fill="${fillVal}"${opacityAttr} font-family="${escapeXml(fontFamily)}" font-size="${num(fontSize)}" font-weight="${escapeXml(fontWeight)}"${fontStyle}${letterSpacingAttr}${decoAttr} xml:space="preserve">${tspans}</text>`
    }

    // 5. Render box background, gradients, background-images, shadows & borders
    const renderElementBox = (
      el: HTMLElement,
      style: CSSStyleDeclaration,
      box: BoxRect,
      isRoot: boolean
    ): { bgParts: string[]; borderParts: string[]; radii: Radii; textFillPaint?: string } => {
      const bgParts: string[] = []
      const borderParts: string[] = []
      let textFillPaint: string | undefined
      const radii = isRoot
        ? { tl: 0, tr: 0, br: 0, bl: 0 }
        : getNormalizedRadii(style, box.w, box.h)

      const bgColor = parseColor(style.backgroundColor)
      const bgImage = style.backgroundImage || 'none'
      const isBgClipText =
        style.backgroundClip === 'text' ||
        (style as unknown as { webkitBackgroundClip?: string }).webkitBackgroundClip === 'text'
      const shadows = isRoot ? [] : parseBoxShadows(style.boxShadow || 'none')

      // Separate drop shadows vs 0-blur ring shadows
      const dropShadows = shadows.filter((s) => !s.inset && (s.blur > 0 || s.dx !== 0 || s.dy !== 0))
      const ringShadows = shadows.filter(
        (s) => !s.inset && s.blur === 0 && s.dx === 0 && s.dy === 0 && s.spread > 0
      )

      let filterAttr = ''
      if (!isBgClipText && dropShadows.length > 0 && (bgColor.visible || bgImage !== 'none')) {
        // Pick the primary (most prominent) drop shadow so Figma imports a clean editable Drop Shadow
        const primaryShadow = [...dropShadows].sort(
          (a, b) => b.blur + Math.abs(b.dy) - (a.blur + Math.abs(a.dy))
        )[0]
        const fid = nextDefId('shadow')
        const shadowPrim = `<feDropShadow dx="${num(primaryShadow.dx)}" dy="${num(primaryShadow.dy)}" stdDeviation="${num(primaryShadow.blur / 2)}" flood-color="${primaryShadow.color.hex}" flood-opacity="${num(primaryShadow.color.alpha)}"/>`
        defs.push(
          `<filter id="${fid}" x="-40%" y="-40%" width="180%" height="180%" color-interpolation-filters="sRGB">${shadowPrim}</filter>`
        )
        filterAttr = `url(#${fid})`
      }

      // Solid background fill
      if (!isBgClipText && bgColor.visible) {
        bgParts.push(
          buildShapeElement(box, radii, {
            fill: bgColor.hex,
            'fill-opacity': bgColor.alpha < 0.999 ? num(bgColor.alpha) : undefined,
            filter: filterAttr || undefined
          })
        )
        filterAttr = '' // Only apply drop shadow once
      }

      // CSS background-image layers (painted back-to-front in CSS)
      if (bgImage && bgImage !== 'none') {
        const layers = splitTopLevel(bgImage, ',').reverse()
        for (const layer of layers) {
          const linMatch = layer.match(/^linear-gradient\(([\s\S]+)\)$/i)
          if (linMatch) {
            const gid = nextDefId('grad')
            const defXml = buildLinearGradientDef(gid, linMatch[1])
            if (defXml) {
              defs.push(defXml)
              if (isBgClipText) {
                textFillPaint = `url(#${gid})`
              } else {
                bgParts.push(
                  buildShapeElement(box, radii, {
                    fill: `url(#${gid})`,
                    filter: filterAttr || undefined
                  })
                )
                filterAttr = ''
              }
            }
            continue
          }

          const radMatch = layer.match(/^radial-gradient\(([\s\S]+)\)$/i)
          if (radMatch) {
            const gid = nextDefId('rgrad')
            const defXml = buildRadialGradientDef(gid, radMatch[1])
            if (defXml) {
              defs.push(defXml)
              if (isBgClipText) {
                textFillPaint = `url(#${gid})`
              } else {
                bgParts.push(
                  buildShapeElement(box, radii, {
                    fill: `url(#${gid})`,
                    filter: filterAttr || undefined
                  })
                )
                filterAttr = ''
              }
            }
            continue
          }

          const urls = extractCssUrls(layer)
          if (urls.length > 0) {
            const url = urls[0]
            const dataUri = imageCache.get(url)
            if (dataUri) {
              const nat = bgNaturalSizeCache.get(url)
              const bgSize = style.backgroundSize || 'cover'
              const fitMode =
                bgSize.includes('contain')
                  ? 'contain'
                  : bgSize.includes('cover')
                    ? 'cover'
                    : 'fill'
              const drawRect = nat
                ? computeObjectFitRect(box, nat.w, nat.h, fitMode, style.backgroundPosition || '50% 50%')
                : box
              const cid = nextDefId('bgclip')
              defs.push(`<clipPath id="${cid}">${buildShapeElement(box, radii, {})}</clipPath>`)
              bgParts.push(
                `<g clip-path="url(#${cid})"><image href="${dataUri}" x="${num(drawRect.x)}" y="${num(drawRect.y)}" width="${num(drawRect.w)}" height="${num(drawRect.h)}" preserveAspectRatio="none"/></g>`
              )
              stats.images += 1
            }
          }
        }
      }

      // Ring shadows (0-blur outer rings like Tailwind `ring-1`)
      for (const ring of ringShadows) {
        const sw = ring.spread
        const ringBox: BoxRect = {
          x: box.x - sw / 2,
          y: box.y - sw / 2,
          w: box.w + sw,
          h: box.h + sw
        }
        const ringRadii: Radii = {
          tl: radii.tl > 0 ? radii.tl + sw / 2 : 0,
          tr: radii.tr > 0 ? radii.tr + sw / 2 : 0,
          br: radii.br > 0 ? radii.br + sw / 2 : 0,
          bl: radii.bl > 0 ? radii.bl + sw / 2 : 0
        }
        borderParts.push(
          buildShapeElement(ringBox, ringRadii, {
            fill: 'none',
            stroke: ring.color.hex,
            'stroke-opacity': ring.color.alpha < 0.999 ? num(ring.color.alpha) : undefined,
            'stroke-width': num(sw)
          })
        )
      }

      // Borders (skip root artboard studio frame outline)
      if (!isRoot) {
        const sides = [
          {
            key: 'top',
            w: parseFloat(style.borderTopWidth) || 0,
            s: style.borderTopStyle,
            c: parseColor(style.borderTopColor)
          },
          {
            key: 'right',
            w: parseFloat(style.borderRightWidth) || 0,
            s: style.borderRightStyle,
            c: parseColor(style.borderRightColor)
          },
          {
            key: 'bottom',
            w: parseFloat(style.borderBottomWidth) || 0,
            s: style.borderBottomStyle,
            c: parseColor(style.borderBottomColor)
          },
          {
            key: 'left',
            w: parseFloat(style.borderLeftWidth) || 0,
            s: style.borderLeftStyle,
            c: parseColor(style.borderLeftColor)
          }
        ]

        const visibleSides = sides.filter((sd) => sd.w > 0 && sd.s !== 'none' && sd.s !== 'hidden' && sd.c.visible)

        if (visibleSides.length > 0) {
          const first = visibleSides[0]
          const allFourUniform =
            visibleSides.length === 4 &&
            visibleSides.every(
              (sd) =>
                Math.abs(sd.w - first.w) < 0.05 &&
                sd.s === first.s &&
                sd.c.hex === first.c.hex &&
                Math.abs(sd.c.alpha - first.c.alpha) < 0.01
            )

          const dashArray = (st: string, sw: number): string | undefined => {
            if (st === 'dashed') return `${num(Math.max(4, sw * 3))} ${num(Math.max(3, sw * 2))}`
            if (st === 'dotted') return `${num(sw)} ${num(Math.max(2, sw * 1.5))}`
            return undefined
          }

          if (allFourUniform) {
            const bw = first.w
            const insetBox: BoxRect = {
              x: box.x + bw / 2,
              y: box.y + bw / 2,
              w: Math.max(0.5, box.w - bw),
              h: Math.max(0.5, box.h - bw)
            }
            const insetRadii: Radii = {
              tl: Math.max(0, radii.tl - bw / 2),
              tr: Math.max(0, radii.tr - bw / 2),
              br: Math.max(0, radii.br - bw / 2),
              bl: Math.max(0, radii.bl - bw / 2)
            }
            borderParts.push(
              buildShapeElement(insetBox, insetRadii, {
                fill: 'none',
                stroke: first.c.hex,
                'stroke-opacity': first.c.alpha < 0.999 ? num(first.c.alpha) : undefined,
                'stroke-width': num(bw),
                'stroke-dasharray': dashArray(first.s, bw)
              })
            )
          } else {
            for (const sd of visibleSides) {
              const opAttr = sd.c.alpha < 0.999 ? ` stroke-opacity="${num(sd.c.alpha)}"` : ''
              const dash = dashArray(sd.s, sd.w)
              const dashAttr = dash ? ` stroke-dasharray="${dash}"` : ''
              if (sd.key === 'top') {
                const y = box.y + sd.w / 2
                borderParts.push(
                  `<line x1="${num(box.x)}" y1="${num(y)}" x2="${num(box.x + box.w)}" y2="${num(y)}" stroke="${sd.c.hex}"${opAttr} stroke-width="${num(sd.w)}"${dashAttr}/>`
                )
              } else if (sd.key === 'bottom') {
                const y = box.y + box.h - sd.w / 2
                borderParts.push(
                  `<line x1="${num(box.x)}" y1="${num(y)}" x2="${num(box.x + box.w)}" y2="${num(y)}" stroke="${sd.c.hex}"${opAttr} stroke-width="${num(sd.w)}"${dashAttr}/>`
                )
              } else if (sd.key === 'left') {
                const x = box.x + sd.w / 2
                borderParts.push(
                  `<line x1="${num(x)}" y1="${num(box.y)}" x2="${num(x)}" y2="${num(box.y + box.h)}" stroke="${sd.c.hex}"${opAttr} stroke-width="${num(sd.w)}"${dashAttr}/>`
                )
              } else if (sd.key === 'right') {
                const x = box.x + box.w - sd.w / 2
                borderParts.push(
                  `<line x1="${num(x)}" y1="${num(box.y)}" x2="${num(x)}" y2="${num(box.y + box.h)}" stroke="${sd.c.hex}"${opAttr} stroke-width="${num(sd.w)}"${dashAttr}/>`
                )
              }
            }
          }
        }
      }

      // Render <hr> as a crisp line if no border/bg captured
      if (el.tagName === 'HR' && bgParts.length === 0 && borderParts.length === 0) {
        const hrColor = parseColor(style.borderTopColor || style.color || '#E6E8EC')
        if (hrColor.visible) {
          const y = box.y + box.h / 2
          borderParts.push(
            `<line x1="${num(box.x)}" y1="${num(y)}" x2="${num(box.x + box.w)}" y2="${num(y)}" stroke="${hrColor.hex}" stroke-width="1"/>`
          )
        }
      }

      return { bgParts, borderParts, radii, textFillPaint }
    }

    // 6. Render Form Controls (<input>, <textarea>, <select>) value & placeholder text
    const renderFormControlContent = (
      el: HTMLElement,
      style: CSSStyleDeclaration,
      box: BoxRect
    ): string => {
      const padL = parseFloat(style.paddingLeft) || 0
      const padR = parseFloat(style.paddingRight) || 0
      const padT = parseFloat(style.paddingTop) || 0
      const padB = parseFloat(style.paddingBottom) || 0
      const bL = parseFloat(style.borderLeftWidth) || 0
      const bR = parseFloat(style.borderRightWidth) || 0
      const bT = parseFloat(style.borderTopWidth) || 0
      const bB = parseFloat(style.borderBottomWidth) || 0

      const innerX = box.x + bL + padL
      const innerY = box.y + bT + padT
      const innerW = Math.max(1, box.w - bL - bR - padL - padR)
      const innerH = Math.max(1, box.h - bT - bB - padT - padB)
      const fontSize = parseFloat(style.fontSize) || 14

      if (el instanceof HTMLInputElement) {
        const type = (el.type || 'text').toLowerCase()
        if (type === 'hidden') return ''

        if (type === 'checkbox') {
          if (!el.checked) return ''
          const cx = box.x + box.w / 2
          const cy = box.y + box.h / 2
          const s = Math.min(box.w, box.h) * 0.28
          return `<path d="M${num(cx - s)} ${num(cy)} L${num(cx - s * 0.25)} ${num(cy + s * 0.8)} L${num(cx + s * 1.1)} ${num(cy - s * 0.75)}" fill="none" stroke="#FFFFFF" stroke-width="${num(Math.max(1.5, box.w * 0.12))}" stroke-linecap="round" stroke-linejoin="round"/>`
        }
        if (type === 'radio') {
          if (!el.checked) return ''
          const cx = box.x + box.w / 2
          const cy = box.y + box.h / 2
          return `<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(Math.min(box.w, box.h) * 0.24)}" fill="#FFFFFF"/>`
        }

        const hasVal = el.value.length > 0
        const displayStr = hasVal
          ? type === 'password'
            ? '•'.repeat(el.value.length)
            : el.value
          : el.placeholder || ''

        if (!displayStr) return ''

        let textColor = parseColor(style.color)
        if (!hasVal) {
          const phStyle = getComputedStyle(el, '::placeholder')
          const phColor = parseColor(phStyle.color)
          textColor = phColor.visible ? phColor : { hex: '#94A3B8', alpha: 1, visible: true }
        }

        const lineH = fontSize * 1.25
        const lineY = innerY + Math.max(0, (innerH - lineH) / 2)
        return emitTextXml(
          [{ text: displayStr, rect: { x: innerX, y: lineY, w: innerW, h: lineH } }],
          style,
          textColor
        )
      }

      if (el instanceof HTMLTextAreaElement) {
        const hasVal = el.value.length > 0
        const rawStr = hasVal ? el.value : el.placeholder || ''
        if (!rawStr) return ''
        let textColor = parseColor(style.color)
        if (!hasVal) {
          const phColor = parseColor(getComputedStyle(el, '::placeholder').color)
          textColor = phColor.visible ? phColor : { hex: '#94A3B8', alpha: 1, visible: true }
        }
        const lh = parseFloat(style.lineHeight) || fontSize * 1.45
        const rawLines = rawStr.split('\n')
        const visualLines: TextVisualLine[] = rawLines.map((ln, idx) => ({
          text: ln,
          rect: { x: innerX, y: innerY + idx * lh, w: innerW, h: fontSize * 1.25 }
        }))
        return emitTextXml(visualLines, style, textColor)
      }

      if (el instanceof HTMLSelectElement) {
        const selOpt = el.options[el.selectedIndex]
        const text = (selOpt?.text || '').trim()
        if (!text) return ''
        const lineH = fontSize * 1.25
        const lineY = innerY + Math.max(0, (innerH - lineH) / 2)
        return emitTextXml(
          [{ text, rect: { x: innerX, y: lineY, w: innerW, h: lineH } }],
          style
        )
      }

      return ''
    }

    // 7. Recursive DOM Walker
    const walkElement = (el: Element, isRoot: boolean): string => {
      if (!isRoot && shouldIgnoreElement(el)) return ''

      // Inline <svg> icons & vector illustrations
      if (el instanceof SVGSVGElement) {
        const style = getComputedStyle(el)
        if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) {
          return ''
        }
        const rect = el.getBoundingClientRect()
        const box = toArtboardBox(rect)
        if (box.w < 0.5 || box.h < 0.5) return ''
        stats.vectors += 1
        return serializeInlineSvg(el, box, nextDefId('ico'), scaleX, scaleY)
      }

      if (!(el instanceof HTMLElement)) return ''

      const style = getComputedStyle(el)
      if (style.display === 'none') return ''

      const elOpacity = parseFloat(style.opacity)
      if (Number.isFinite(elOpacity) && elOpacity <= 0.001) return ''

      const rect = el.getBoundingClientRect()
      const box: BoxRect = isRoot
        ? { x: 0, y: 0, w: exportWidth, h: exportHeight }
        : toArtboardBox(rect)

      // Skip zero-sized leaf elements unless they have overflow-visible children
      if (!isRoot && box.w < 0.2 && box.h < 0.2 && style.overflow !== 'visible') {
        return ''
      }

      const isSelfVisible = style.visibility !== 'hidden'

      // Background, gradients, shadows, borders
      const { bgParts, borderParts, radii, textFillPaint } = isSelfVisible
        ? renderElementBox(el, style, box, isRoot)
        : { bgParts: [], borderParts: [], radii: { tl: 0, tr: 0, br: 0, bl: 0 }, textFillPaint: undefined }

      // Replaceable media elements: <img> & <canvas>
      const mediaParts: string[] = []
      if (isSelfVisible && el instanceof HTMLImageElement) {
        const src = el.currentSrc || el.src
        const dataUri = src ? imageCache.get(src) : null
        if (dataUri && box.w > 0.5 && box.h > 0.5) {
          const drawRect = computeObjectFitRect(
            box,
            el.naturalWidth || box.w,
            el.naturalHeight || box.h,
            style.objectFit || 'fill',
            style.objectPosition || '50% 50%'
          )
          const needsClip =
            radii.tl > 0.5 ||
            radii.tr > 0.5 ||
            radii.br > 0.5 ||
            radii.bl > 0.5 ||
            drawRect.w > box.w + 0.5 ||
            drawRect.h > box.h + 0.5

          if (needsClip) {
            const cid = nextDefId('imgclip')
            defs.push(`<clipPath id="${cid}">${buildShapeElement(box, radii, {})}</clipPath>`)
            mediaParts.push(
              `<g clip-path="url(#${cid})"><image href="${dataUri}" x="${num(drawRect.x)}" y="${num(drawRect.y)}" width="${num(drawRect.w)}" height="${num(drawRect.h)}" preserveAspectRatio="none"/></g>`
            )
          } else {
            mediaParts.push(
              `<image href="${dataUri}" x="${num(drawRect.x)}" y="${num(drawRect.y)}" width="${num(drawRect.w)}" height="${num(drawRect.h)}" preserveAspectRatio="none"/>`
            )
          }
          stats.images += 1
        }
      } else if (isSelfVisible && el instanceof HTMLCanvasElement) {
        try {
          if (box.w > 0.5 && box.h > 0.5 && el.width > 0 && el.height > 0) {
            const dataUri = el.toDataURL('image/png')
            mediaParts.push(
              `<image href="${dataUri}" x="${num(box.x)}" y="${num(box.y)}" width="${num(box.w)}" height="${num(box.h)}" preserveAspectRatio="none"/>`
            )
            stats.images += 1
          }
        } catch {
          /* ignore tainted canvas */
        }
      }

      // Form controls (<input>, <textarea>, <select>)
      const formXml = isSelfVisible ? renderFormControlContent(el, style, box) : ''

      // Children (both Element children and direct Text nodes in DOM order)
      const childParts: string[] = []
      const isEllipsisTruncated =
        style.textOverflow === 'ellipsis' &&
        style.whiteSpace === 'nowrap' &&
        el.scrollWidth > el.clientWidth + 1
      const padL = parseFloat(style.paddingLeft) || 0
      const padR = parseFloat(style.paddingRight) || 0
      const maxTextWidth = Math.max(10, box.w - padL - padR)

      if (
        !(el instanceof HTMLInputElement) &&
        !(el instanceof HTMLTextAreaElement) &&
        !(el instanceof HTMLSelectElement) &&
        !(el instanceof HTMLCanvasElement)
      ) {
        for (const child of Array.from(el.childNodes)) {
          if (child.nodeType === Node.TEXT_NODE) {
            if (!isSelfVisible) continue
            const lines = extractVisualTextLines(child as Text, style, toArtboardBox)
            if (isEllipsisTruncated && lines.length === 1 && lines[0].rect.w > maxTextWidth + 1) {
              lines[0] = {
                ...lines[0],
                text: truncateWithEllipsis(lines[0].text, maxTextWidth, style)
              }
            }
            const txtXml = emitTextXml(lines, style, undefined, textFillPaint)
            if (txtXml) childParts.push(txtXml)
          } else if (child.nodeType === Node.ELEMENT_NODE) {
            const childXml = walkElement(child as Element, false)
            if (childXml) childParts.push(childXml)
          }
        }
      }

      // Apply clipping for elements with overflow: hidden/clip/auto/scroll (skip root in fullHeight mode)
      let childrenCombined = [...mediaParts, formXml, ...childParts].filter(Boolean).join('')
      const clipsContent =
        !isRoot &&
        childrenCombined.length > 0 &&
        box.w > 0.5 &&
        box.h > 0.5 &&
        (style.overflow === 'hidden' ||
          style.overflow === 'clip' ||
          style.overflow === 'auto' ||
          style.overflow === 'scroll' ||
          style.overflowX === 'hidden' ||
          style.overflowX === 'clip' ||
          style.overflowY === 'hidden' ||
          style.overflowY === 'clip')

      if (clipsContent) {
        const cid = nextDefId('clip')
        defs.push(`<clipPath id="${cid}">${buildShapeElement(box, radii, {})}</clipPath>`)
        childrenCombined = `<g clip-path="url(#${cid})">${childrenCombined}</g>`
      }

      const allInner = [...bgParts, childrenCombined, ...borderParts].filter(Boolean)
      if (allInner.length === 0) return ''

      const hasOpacity = Number.isFinite(elOpacity) && elOpacity < 0.999

      // Flatten transparent single-child wrapper divs to keep Figma layer tree clean
      if (!isRoot && bgParts.length === 0 && borderParts.length === 0 && !clipsContent && !hasOpacity && allInner.length === 1) {
        const tag = el.tagName.toLowerCase()
        const isSemantic = ['header', 'nav', 'main', 'aside', 'footer', 'section', 'form', 'button'].includes(tag)
        if (!isSemantic) {
          return allInner[0]
        }
      }

      stats.layers += 1
      const layerId = sanitizeLayerId(isRoot ? frameName : inferLayerName(el), usedIds)
      const opAttr = hasOpacity ? ` opacity="${num(elOpacity)}"` : ''
      return `<g id="${escapeXml(layerId)}"${opAttr}>${allInner.join('')}</g>`
    }

    // Root fallback background if root element itself is transparent
    const rootStyle = getComputedStyle(root)
    const rootBg = parseColor(rootStyle.backgroundColor)
    let fallbackBgXml = ''
    if (!rootBg.visible) {
      const fb = parseColor(options.fallbackBackground || '#FFFFFF')
      if (fb.visible) {
        fallbackBgXml = `<rect x="0" y="0" width="${exportWidth}" height="${exportHeight}" fill="${fb.hex}"/>`
      }
    }

    const bodyXml = walkElement(root, true)
    const rootClipId = nextDefId('artboard-clip')
    defs.unshift(
      `<clipPath id="${rootClipId}"><rect x="0" y="0" width="${exportWidth}" height="${exportHeight}"/></clipPath>`
    )

    const defsBlock = defs.length > 0 ? `<defs>${defs.join('')}</defs>` : ''
    const svg = [
      `<?xml version="1.0" encoding="UTF-8"?>`,
      `<svg xmlns="${SVG_NS}" width="${exportWidth}" height="${exportHeight}" viewBox="0 0 ${exportWidth} ${exportHeight}" fill="none">`,
      defsBlock,
      `<g clip-path="url(#${rootClipId})">`,
      fallbackBgXml,
      bodyXml,
      `</g>`,
      `</svg>`
    ].join('')

    return {
      svg,
      width: exportWidth,
      height: exportHeight,
      filename: `${sanitizeFilename(frameName)}-${exportWidth}x${exportHeight}.svg`,
      stats
    }
  } finally {
    if (fullHeight && (prevScrollTop !== 0 || prevScrollLeft !== 0)) {
      root.scrollTop = prevScrollTop
      root.scrollLeft = prevScrollLeft
    }
    if (artboardOuter) {
      artboardOuter.style.contentVisibility = prevContentVisibility
    }
  }
}

/* -------------------------------------------------------------------------- */
/*  Download / Clipboard / PNG @2x Utilities                                  */
/* -------------------------------------------------------------------------- */

export function triggerFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export async function downloadFigmaSvg(
  root: HTMLElement,
  options: FigmaExportOptions
): Promise<FigmaExportResult> {
  const res = await exportElementToFigmaSvg(root, options)
  const blob = new Blob([res.svg], { type: 'image/svg+xml;charset=utf-8' })
  triggerFileDownload(blob, res.filename)
  return res
}

export async function copyFigmaSvgToClipboard(
  root: HTMLElement,
  options: FigmaExportOptions
): Promise<FigmaExportResult> {
  const res = await exportElementToFigmaSvg(root, options)
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(res.svg)
  } else {
    const ta = document.createElement('textarea')
    ta.value = res.svg
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
  }
  return res
}

/** Marker consumed by `figma-plugin/scalably-lab-component` */
export const FIGMA_COMPONENT_PAYLOAD_KIND = 'scalably-lab-figma-component'
/** Full screen + nested Instances of existing Figma Mains */
export const FIGMA_SCREEN_PAYLOAD_KIND = 'scalably-lab-figma-screen'

export type FigmaComponentPayload = {
  v: 1
  kind: typeof FIGMA_COMPONENT_PAYLOAD_KIND
  name: string
  frameId?: string
  width: number
  height: number
  asComponent: true
  /** Prefer Instance of existing Main (sync) over SVG→new Component */
  syncMode?: 'instance' | 'create'
  /** Published library key — importComponentByKeyAsync */
  componentKey?: string | null
  /** Local Main Component node id in the same Figma file (e.g. "6:20") */
  componentNodeId?: string | null
  /** Exact Main Component name for fallback find */
  componentName?: string | null
  figmaFileKey?: string | null
  /** Target Figma Section/Frame Zone name on current page (e.g. '@scalably/ui') */
  zoneName?: string | null
  svg: string
  exportedAt: string
}

export type FigmaScreenInstanceSlot = {
  componentName: string
  componentNodeId?: string | null
  componentKey?: string | null
  x: number
  y: number
  width: number
  height: number
  /** Optional text override for the Instance’s first TEXT node */
  label?: string | null
  /** Whether the DOM host renders a visible leading/trailing SVG icon */
  hasIcon?: boolean
  /** Optional badge dot visibility */
  showDot?: boolean
  /** Optional search shortcut visibility */
  showShortcut?: boolean
  /** Whether the control is disabled */
  disabled?: boolean
  /** Explicit Figma component property overrides (from data-figma-props / data-figma-prop-*) */
  properties?: Record<string, string | boolean>
  /** Computed background hex for instance fill override (e.g. success/warning/info badges) */
  bgColor?: string | null
  /** Computed text hex for instance text fill override */
  textColor?: string | null
}

export type FigmaScreenPayload = {
  v: 1
  kind: typeof FIGMA_SCREEN_PAYLOAD_KIND
  name: string
  frameId?: string
  width: number
  height: number
  /** Screen chrome as SVG (mapped components hidden so Instances aren’t duplicated) */
  svg: string
  instances: FigmaScreenInstanceSlot[]
  figmaFileKey?: string | null
  zoneName?: string | null
  exportedAt: string
}

export type FigmaPluginPayload = FigmaComponentPayload | FigmaScreenPayload

/**
 * Prefer the intrinsic component shell when present (ui-component stage),
 * so Figma Component is the widget — not the full Desktop artboard chrome.
 */
export function resolveFigmaExportTarget(root: HTMLElement): HTMLElement {
  const shell = root.querySelector('[data-lab-component-shell]') as HTMLElement | null
  return shell || root
}

const FIGMA_SLOT_SELECTOR = '[data-figma-component], [data-figma-sync-target]'

function readFigmaSlotName(el: Element): string {
  return (
    el.getAttribute('data-figma-component') ||
    el.getAttribute('data-figma-sync-target') ||
    ''
  ).trim()
}

function readFigmaSlotLabel(el: Element): string | null {
  const explicit = el.getAttribute('data-figma-label')
  if (explicit && explicit.trim()) return explicit.trim()
  const text = (el.textContent || '').replace(/\s+/g, ' ').trim()
  return text ? text.slice(0, 48) : null
}

/**
 * Map a DOMRect into the same artboard space as `exportElementToFigmaSvg`
 * (undo Board zoom via scaleX/scaleY + scroll). Wrong math = floating Instances.
 */
function toExportArtboardBox(root: HTMLElement, r: DOMRect): {
  x: number
  y: number
  w: number
  h: number
} {
  const rootRect = root.getBoundingClientRect()
  const baseW = root.offsetWidth || root.clientWidth || Math.round(rootRect.width) || 1
  const baseH = root.offsetHeight || root.clientHeight || Math.round(rootRect.height) || 1
  const scaleX = baseW > 0 && rootRect.width > 0 ? rootRect.width / baseW : 1
  const scaleY = baseH > 0 && rootRect.height > 0 ? rootRect.height / baseH : 1
  return {
    x: (r.left - rootRect.left) / scaleX + root.scrollLeft,
    y: (r.top - rootRect.top) / scaleY + root.scrollTop,
    w: r.width / scaleX,
    h: r.height / scaleY
  }
}

/** Collect artboard-space slots for every marked Figma component host. */
export function collectFigmaInstanceSlots(root: HTMLElement): FigmaScreenInstanceSlot[] {
  const nodes = Array.from(root.querySelectorAll(FIGMA_SLOT_SELECTOR))
  const slots: FigmaScreenInstanceSlot[] = []

  for (const node of nodes) {
    if (!(node instanceof HTMLElement)) continue
    // Skip nested markers (parent already owns the Instance)
    if (node.parentElement?.closest(FIGMA_SLOT_SELECTOR)) continue
    const componentName = readFigmaSlotName(node)
    if (!componentName) continue
    const box = toExportArtboardBox(root, node.getBoundingClientRect())
    let bgColor: string | null = null
    let textColor: string | null = null
    try {
      const candidates = [
        node.querySelector('button'),
        node.querySelector('[role="status"]'),
        ...Array.from(node.querySelectorAll('span, div'))
      ].filter((el): el is HTMLElement => el instanceof HTMLElement && el.getBoundingClientRect().width > 14)
      const visualTarget = candidates[0] || node
      const visualStyle = getComputedStyle(visualTarget)
      const blendOnWhite = (hex: string, alpha: number): string => {
        if (alpha >= 0.99) return hex
        const clean = hex.replace('#', '')
        const r = parseInt(clean.slice(0, 2), 16)
        const g = parseInt(clean.slice(2, 4), 16)
        const b = parseInt(clean.slice(4, 6), 16)
        const mr = Math.round(r * alpha + 255 * (1 - alpha))
        const mg = Math.round(g * alpha + 255 * (1 - alpha))
        const mb = Math.round(b * alpha + 255 * (1 - alpha))
        return `#${toHex2(mr)}${toHex2(mg)}${toHex2(mb)}`
      }
      const parsedBg = parseColor(visualStyle.backgroundColor)
      if (parsedBg.visible && parsedBg.alpha > 0.02) {
        bgColor = blendOnWhite(parsedBg.hex, parsedBg.alpha)
      } else {
        const hostBg = parseColor(getComputedStyle(node).backgroundColor)
        if (hostBg.visible && hostBg.alpha > 0.02) {
          bgColor = blendOnWhite(hostBg.hex, hostBg.alpha)
        }
      }
      const parsedText = parseColor(visualStyle.color)
      if (parsedText.visible) textColor = parsedText.hex
    } catch {
      /* ignore */
    }
function hasVisibleSvg(el: HTMLElement): boolean {
  const svgs = Array.from(el.querySelectorAll('svg'))
  for (const svg of svgs) {
    try {
      const cs = getComputedStyle(svg)
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity || '1') <= 0.01) {
        continue
      }
      const r = svg.getBoundingClientRect()
      if (r.width > 0.5 && r.height > 0.5) return true
    } catch {
      return true
    }
  }
  return false
}

function readFigmaSlotProperties(el: HTMLElement): Record<string, string | boolean> | undefined {
  const out: Record<string, string | boolean> = {}
  const rawJson = el.getAttribute('data-figma-props')
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        for (const [k, v] of Object.entries(parsed)) {
          if (typeof v === 'boolean' || typeof v === 'string') out[k] = v
        }
      }
    } catch {
      /* ignore invalid JSON */
    }
  }
  for (const attr of Array.from(el.attributes)) {
    if (!attr.name.startsWith('data-figma-prop-')) continue
    const propName = attr.name
      .slice('data-figma-prop-'.length)
      .split('-')
      .map((p) => (p ? p[0].toUpperCase() + p.slice(1) : ''))
      .join(' ')
      .trim()
    if (!propName) continue
    const v = attr.value.trim()
    if (v === 'true') out[propName] = true
    else if (v === 'false') out[propName] = false
    else out[propName] = v
  }
  return Object.keys(out).length > 0 ? out : undefined
}

    const btnEl = node.querySelector('button')
    const isDisabled = Boolean(
      btnEl?.disabled ||
        btnEl?.getAttribute('aria-disabled') === 'true' ||
        node.getAttribute('aria-disabled') === 'true'
    )
    const explicitProps = readFigmaSlotProperties(node)

    slots.push({
      componentName,
      x: Math.round(box.x),
      y: Math.round(box.y),
      width: Math.max(1, Math.round(box.w)),
      height: Math.max(1, Math.round(box.h)),
      label: readFigmaSlotLabel(node),
      hasIcon: hasVisibleSvg(node),
      ...(isDisabled ? { disabled: true } : {}),
      ...(explicitProps ? { properties: explicitProps } : {}),
      bgColor,
      textColor
    })
  }
  return slots
}

async function writeClipboardText(text: string): Promise<void> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return
    }
  } catch {
    /* fallback below — clipboard may reject when Figma Desktop takes focus */
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
  } catch {
    /* ignore in background batch pushes */
  }
}

/**
 * Temporarily force `content-visibility: visible` on any off-screen Board artboard
 * ancestor so Chromium computes real layout rects & paints children during export.
 */
function withVisibleArtboard<T>(root: HTMLElement, fn: () => Promise<T>): Promise<T> {
  const artboard = root.closest('[data-board-artboard="1"]') as HTMLElement | null
  const prevVis = artboard ? artboard.style.contentVisibility : ''
  if (artboard) {
    artboard.style.contentVisibility = 'visible'
    // Force synchronous layout flush so getBoundingClientRect() returns real boxes
    void artboard.offsetHeight
    void root.offsetHeight
  }
  return fn().finally(() => {
    if (artboard) {
      artboard.style.contentVisibility = prevVis
    }
  })
}

/**
 * Export a full Lab screen: SVG chrome + Instance slots for every
 * `[data-figma-component]` / `[data-figma-sync-target]`.
 * Plugin pastes → Frame + createInstance(Main) at each slot (synced).
 */
export async function copyFigmaScreenWithInstancesPayload(
  root: HTMLElement,
  options: FigmaExportOptions & { frameId?: string; zoneName?: string | null; skipClipboard?: boolean }
): Promise<{ payload: FigmaScreenPayload; result: FigmaExportResult }> {
  return withVisibleArtboard(root, async () => {
  const { getFigmaComponentByName } = await import('./figmaComponentMap')
  const target = resolveFigmaExportTarget(root)

  const rawSlots = collectFigmaInstanceSlots(target)
  const instances: FigmaScreenInstanceSlot[] = rawSlots.map((slot) => {
    const binding = getFigmaComponentByName(slot.componentName)
    const nodeId = (binding?.componentNodeId || '').trim() || null
    return {
      ...slot,
      componentNodeId: nodeId,
      componentKey: binding?.componentKey ?? null,
      componentName: binding?.componentName || slot.componentName
    }
  })

  // Hide mapped hosts so SVG doesn’t flatten them (Instances replace them in Figma)
  const hidden: Array<{ el: HTMLElement; prev: string }> = []
  for (const node of Array.from(target.querySelectorAll(FIGMA_SLOT_SELECTOR))) {
    if (!(node instanceof HTMLElement)) continue
    if (node.parentElement?.closest(FIGMA_SLOT_SELECTOR)) continue
    hidden.push({ el: node, prev: node.getAttribute('data-export-ignore') || '' })
    node.setAttribute('data-export-ignore', '1')
  }

  let res: FigmaExportResult
  try {
    res = await exportElementToFigmaSvg(target, options)
  } finally {
    for (const { el, prev } of hidden) {
      if (prev) el.setAttribute('data-export-ignore', prev)
      else el.removeAttribute('data-export-ignore')
    }
  }

  const payload: FigmaScreenPayload = {
    v: 1,
    kind: FIGMA_SCREEN_PAYLOAD_KIND,
    name: options.name || 'Lab Screen',
    frameId: options.frameId,
    width: res.width,
    height: res.height,
    svg: res.svg,
    instances,
    figmaFileKey: instances[0]
      ? getFigmaComponentByName(instances[0].componentName)?.figmaFileKey ?? null
      : null,
    zoneName: options.zoneName ?? null,
    exportedAt: new Date().toISOString()
  }

  if (!options.skipClipboard) {
    await writeClipboardText(JSON.stringify(payload))
  }
  return { payload, result: res }
  })
}

export async function clearFigmaSyncQueue(): Promise<void> {
  try {
    await fetch('/__figma-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'clear-queue' })
    })
  } catch {
    /* ignore */
  }
}

export interface FigmaSyncStatus {
  pluginOnline: boolean
  pluginTarget: { fileName: string; pageName: string } | null
  pendingCount?: number
  lastResult?: {
    jobId: string
    ok: boolean
    mode?: string
    name?: string
    instanceCount?: number
    createdMainsCount?: number
    fileName?: string
    pageName?: string
    zoneName?: string
    error?: string
    at: number
  } | null
}

export async function getFigmaSyncStatus(): Promise<FigmaSyncStatus> {
  try {
    const res = await fetch('/__figma-sync?role=studio', { cache: 'no-store' })
    if (!res.ok) return { pluginOnline: false, pluginTarget: null }
    return (await res.json()) as FigmaSyncStatus
  } catch {
    return { pluginOnline: false, pluginTarget: null }
  }
}

/** 1-Click Auto-Sync: push Screen + Instances straight to the connected Figma plugin */
export async function pushFigmaScreenToPlugin(
  root: HTMLElement,
  options: FigmaExportOptions & {
    frameId?: string
    componentKey?: string | null
    componentNodeId?: string | null
    componentName?: string | null
    figmaFileKey?: string | null
    syncMode?: 'instance' | 'create'
    zoneName?: string | null
    skipClipboard?: boolean
    waitForAckMs?: number
  }
): Promise<{
  payload: FigmaPluginPayload
  jobId: string
  pluginOnline: boolean
  autoLaunched?: boolean
  needsAccessibility?: boolean
  launchError?: string
  pluginTarget: { fileName: string; pageName: string } | null
  ack?: FigmaSyncStatus['lastResult'] | null
}> {
  const { payload } = await copyFigmaComponentPayload(root, options)
  const pushRes = await fetch('/__figma-sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'push',
      targetName: options.name || 'Lab Screen',
      payload
    })
  })
  if (!pushRes.ok) {
    throw new Error(`Sync bridge HTTP ${pushRes.status}`)
  }
  const pushed = (await pushRes.json()) as {
    ok: boolean
    jobId: string
    pluginOnline: boolean
    autoLaunched?: boolean
    needsAccessibility?: boolean
    launchError?: string
    pluginTarget: { fileName: string; pageName: string } | null
  }

  let ack: FigmaSyncStatus['lastResult'] | null = null
  const waitMs = options.waitForAckMs ?? (pushed.autoLaunched ? 6500 : 4500)
  if ((pushed.pluginOnline || pushed.autoLaunched) && waitMs > 0) {
    const deadline = Date.now() + waitMs
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 350))
      const st = await getFigmaSyncStatus()
      if (st.lastResult && st.lastResult.jobId === pushed.jobId) {
        ack = st.lastResult
        break
      }
    }
  }

  return {
    payload,
    jobId: pushed.jobId,
    pluginOnline: pushed.pluginOnline,
    autoLaunched: pushed.autoLaunched,
    needsAccessibility: pushed.needsAccessibility,
    launchError: pushed.launchError,
    pluginTarget: pushed.pluginTarget,
    ack
  }
}

/** 1-Click Auto-Sync: create the 6 Scalably Main Components directly on the open Figma page */
export async function pushFigmaLibrarySetupToPlugin(): Promise<{
  jobId: string
  pluginOnline: boolean
  autoLaunched?: boolean
  needsAccessibility?: boolean
  pluginTarget: { fileName: string; pageName: string } | null
  ack?: FigmaSyncStatus['lastResult'] | null
}> {
  const pushRes = await fetch('/__figma-sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'push',
      targetName: '6 Scalably Main Components',
      payload: {
        v: 1,
        kind: 'scalably-lab-figma-setup-library'
      }
    })
  })
  if (!pushRes.ok) {
    throw new Error(`Sync bridge HTTP ${pushRes.status}`)
  }
  const pushed = (await pushRes.json()) as {
    ok: boolean
    jobId: string
    pluginOnline: boolean
    autoLaunched?: boolean
    needsAccessibility?: boolean
    pluginTarget: { fileName: string; pageName: string } | null
  }

  let ack: FigmaSyncStatus['lastResult'] | null = null
  if (pushed.pluginOnline || pushed.autoLaunched) {
    const deadline = Date.now() + (pushed.autoLaunched ? 6500 : 4500)
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 350))
      const st = await getFigmaSyncStatus()
      if (st.lastResult && st.lastResult.jobId === pushed.jobId) {
        ack = st.lastResult
        break
      }
    }
  }

  return {
    jobId: pushed.jobId,
    pluginOnline: pushed.pluginOnline,
    autoLaunched: pushed.autoLaunched,
    needsAccessibility: pushed.needsAccessibility,
    pluginTarget: pushed.pluginTarget,
    ack
  }
}

/** Build + copy Lab → Figma Component demo payload (JSON with embedded SVG). */
export async function copyFigmaComponentPayload(
  root: HTMLElement,
  options: FigmaExportOptions & {
    frameId?: string
    componentKey?: string | null
    componentNodeId?: string | null
    componentName?: string | null
    figmaFileKey?: string | null
    syncMode?: 'instance' | 'create'
    zoneName?: string | null
    skipClipboard?: boolean
  }
): Promise<{ payload: FigmaPluginPayload; result: FigmaExportResult }> {
  // Lazy import avoids circular deps with frames/registry
  const { getFigmaComponentBinding } = await import('./figmaComponentMap')
  const target = resolveFigmaExportTarget(root)

  // Prefer Screen + nested Instances when the DOM marks component hosts
  const slotCount = collectFigmaInstanceSlots(target).length
  if (slotCount > 0) {
    return copyFigmaScreenWithInstancesPayload(root, options)
  }

  const binding = getFigmaComponentBinding(options.frameId)
  const syncMode = options.syncMode ?? binding?.syncMode ?? 'create'

  // Instance sync only needs nodeId/name — skip heavy SVG so clipboard paste into the plugin works.
  // (Figma canvas Ctrl+V still cannot accept JSON; use the plugin UI.)
  let width = Math.round(target.getBoundingClientRect().width) || 0
  let height = Math.round(target.getBoundingClientRect().height) || 0
  let svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'

  let res: FigmaExportResult | null = null
  if (syncMode !== 'instance') {
    res = await exportElementToFigmaSvg(target, options)
    width = res.width
    height = res.height
    svg = res.svg
  }

  const payload: FigmaComponentPayload = {
    v: 1,
    kind: FIGMA_COMPONENT_PAYLOAD_KIND,
    name: binding?.componentName || options.name || 'Lab Component',
    frameId: options.frameId,
    width,
    height,
    asComponent: true,
    syncMode,
    componentKey: options.componentKey ?? binding?.componentKey ?? null,
    componentNodeId: options.componentNodeId ?? binding?.componentNodeId ?? null,
    componentName: options.componentName ?? binding?.componentName ?? null,
    figmaFileKey: options.figmaFileKey ?? binding?.figmaFileKey ?? null,
    zoneName: options.zoneName ?? null,
    svg,
    exportedAt: new Date().toISOString()
  }
  if (!options.skipClipboard) {
    await writeClipboardText(JSON.stringify(payload))
  }
  const result: FigmaExportResult =
    res ??
    ({
      svg,
      width,
      height,
      filename: `${(options.name || 'lab-component').replace(/\s+/g, '-')}.svg`,
      stats: { layers: 0, texts: 0, images: 0, vectors: 0 }
    } satisfies FigmaExportResult)

  return { payload, result }
}

export async function downloadPngFromSvg(
  root: HTMLElement,
  options: FigmaExportOptions,
  pixelRatio = 2
): Promise<FigmaExportResult> {
  const res = await exportElementToFigmaSvg(root, options)
  const svgBlob = new Blob([res.svg], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(svgBlob)

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const im = new Image()
      im.onload = () => resolve(im)
      im.onerror = () => reject(new Error('Failed to render SVG to PNG'))
      im.src = url
    })

    const canvas = document.createElement('canvas')
    canvas.width = Math.round(res.width * pixelRatio)
    canvas.height = Math.round(res.height * pixelRatio)
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D context unavailable')
    ctx.scale(pixelRatio, pixelRatio)
    ctx.drawImage(img, 0, 0, res.width, res.height)

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png')
    )
    if (!pngBlob) throw new Error('Failed to encode PNG')

    const pngName = res.filename.replace(/\.svg$/i, `@${pixelRatio}x.png`)
    triggerFileDownload(pngBlob, pngName)
    return { ...res, filename: pngName }
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Locate the active Lab artboard DOM element for a given frameId */
export function findLabFrameRootElement(frameId: string): HTMLElement | null {
  const escaped =
    typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
      ? CSS.escape(frameId)
      : frameId.replace(/"/g, '\\"')

  const direct = document.querySelector(
    `[data-export-frame-id="${escaped}"]`
  ) as HTMLElement | null
  if (direct) return direct

  const boardWrap = document.querySelector(
    `[data-board-artboard="1"][data-frame-id="${escaped}"] .design-lab-root`
  ) as HTMLElement | null
  if (boardWrap) return boardWrap

  return document.querySelector('.design-lab-root') as HTMLElement | null
}
