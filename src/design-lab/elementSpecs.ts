/**
 * Element Computed Specs Extractor for Figma Dev Mode Inspector
 */

export interface ElementBoxModel {
  top: number
  right: number
  bottom: number
  left: number
}

export interface ElementComputedSpecs {
  domNode?: HTMLElement
  rootNode?: HTMLElement
  tag: string
  id: string
  className: string
  selector: string
  path: string
  text: string
  copyText: string
  screen?: { id: string; label: string }

  // Geometry
  rect: {
    width: number
    height: number
    top: number
    left: number
    x: number
    y: number
  }

  // Box Model
  margin: ElementBoxModel
  borderWidth: ElementBoxModel
  padding: ElementBoxModel
  contentWidth: number
  contentHeight: number

  // Typography
  hasText: boolean
  fontFamily: string
  fontSize: string
  fontWeight: string
  fontWeightLabel: string
  lineHeight: string
  letterSpacing: string
  textAlign: string
  color: string
  colorHex: string

  // Layout & Alignment
  display: string
  flexDirection: string
  justifyContent: string
  alignItems: string
  gap: string
  flexWrap: string

  // Appearance & Effects
  backgroundColor: string
  backgroundColorHex: string
  border: string
  borderColor: string
  borderColorHex: string
  borderStyle: string
  borderRadius: string
  boxShadow: string
  opacity: string
  overflow: string
  zIndex: string

  // Code Snippets
  tailwindClasses: string[]
  cssSnippet: string
}

export function rgbToHex(rgbStr: string): string {
  if (!rgbStr || rgbStr === 'transparent' || rgbStr === 'rgba(0, 0, 0, 0)') return 'transparent'
  const match = rgbStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/)
  if (!match) return rgbStr
  const r = parseInt(match[1], 10).toString(16).padStart(2, '0')
  const g = parseInt(match[2], 10).toString(16).padStart(2, '0')
  const b = parseInt(match[3], 10).toString(16).padStart(2, '0')
  const hex = `#${r}${g}${b}`.toUpperCase()
  if (match[4] && parseFloat(match[4]) < 1) {
    const a = Math.round(parseFloat(match[4]) * 255).toString(16).padStart(2, '0')
    return `${hex}${a}`.toUpperCase()
  }
  return hex
}

function parsePx(val: string): number {
  if (!val) return 0
  const n = parseFloat(val)
  return isNaN(n) ? 0 : Math.round(n)
}

function getFontWeightLabel(weight: string): string {
  const w = parseInt(weight, 10)
  if (w <= 300) return 'Light'
  if (w === 400) return 'Regular'
  if (w === 500) return 'Medium'
  if (w === 600) return 'SemiBold'
  if (w >= 700) return 'Bold'
  return weight
}

export function cssPath(el: Element): string {
  const parts: string[] = []
  let node: Element | null = el
  while (node && parts.length < 6) {
    let part = node.tagName.toLowerCase()
    if (node.id) {
      part += `#${node.id}`
      parts.unshift(part)
      break
    }
    const cls = [...node.classList].slice(0, 2)
    if (cls.length) part += '.' + cls.join('.')
    const parent = node.parentElement
    if (parent) {
      const siblings = [...parent.children].filter((c) => c.tagName === node!.tagName)
      if (siblings.length > 1) part += `:nth-of-type(${siblings.indexOf(node) + 1})`
    }
    parts.unshift(part)
    if (node.classList.contains('design-lab-root') || node.classList.contains('inspect-root')) break
    node = node.parentElement
  }
  return parts.join(' > ')
}

export function buildSelector(el: HTMLElement, path: string): string {
  if (el.id) return `#${el.id}`
  const classes = [...el.classList].filter(Boolean)
  if (classes.length) {
    const lab = classes.filter((c) => c.startsWith('lab-'))
    const pick = (lab.length ? lab : classes).slice(0, 4)
    return `.${pick.join('.')}`
  }
  const text = (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40)
  if (text) return `<${el.tagName.toLowerCase()}> “${text}”`
  return path
}

export function generateCssSnippet(specs: Partial<ElementComputedSpecs>): string {
  const lines: string[] = []
  if (specs.rect) {
    lines.push(`width: ${Math.round(specs.rect.width)}px;`)
    lines.push(`height: ${Math.round(specs.rect.height)}px;`)
  }
  if (specs.padding) {
    const { top, right, bottom, left } = specs.padding
    if (top || right || bottom || left) {
      if (top === bottom && right === left) {
        lines.push(top === right ? `padding: ${top}px;` : `padding: ${top}px ${right}px;`)
      } else {
        lines.push(`padding: ${top}px ${right}px ${bottom}px ${left}px;`)
      }
    }
  }
  if (specs.margin) {
    const { top, right, bottom, left } = specs.margin
    if (top || right || bottom || left) {
      if (top === bottom && right === left) {
        lines.push(top === right ? `margin: ${top}px;` : `margin: ${top}px ${right}px;`)
      } else {
        lines.push(`margin: ${top}px ${right}px ${bottom}px ${left}px;`)
      }
    }
  }
  if (specs.display && specs.display !== 'inline') {
    lines.push(`display: ${specs.display};`)
  }
  if (specs.display?.includes('flex')) {
    if (specs.flexDirection && specs.flexDirection !== 'row') {
      lines.push(`flex-direction: ${specs.flexDirection};`)
    }
    if (specs.alignItems && specs.alignItems !== 'normal') {
      lines.push(`align-items: ${specs.alignItems};`)
    }
    if (specs.justifyContent && specs.justifyContent !== 'normal') {
      lines.push(`justify-content: ${specs.justifyContent};`)
    }
    if (specs.gap && specs.gap !== 'normal' && specs.gap !== '0px') {
      lines.push(`gap: ${specs.gap};`)
    }
  }
  if (specs.backgroundColorHex && specs.backgroundColorHex !== 'transparent') {
    lines.push(`background-color: ${specs.backgroundColorHex};`)
  }
  if (specs.borderColorHex && specs.borderColorHex !== 'transparent' && specs.borderWidth) {
    const bw = specs.borderWidth.top
    if (bw > 0) lines.push(`border: ${bw}px ${specs.borderStyle || 'solid'} ${specs.borderColorHex};`)
  }
  if (specs.borderRadius && specs.borderRadius !== '0px') {
    lines.push(`border-radius: ${specs.borderRadius};`)
  }
  if (specs.hasText) {
    if (specs.fontFamily) lines.push(`font-family: ${specs.fontFamily};`)
    if (specs.fontSize) lines.push(`font-size: ${specs.fontSize};`)
    if (specs.fontWeight) lines.push(`font-weight: ${specs.fontWeight};`)
    if (specs.lineHeight && specs.lineHeight !== 'normal') {
      lines.push(`line-height: ${specs.lineHeight};`)
    }
    if (specs.colorHex && specs.colorHex !== 'transparent') {
      lines.push(`color: ${specs.colorHex};`)
    }
  }
  if (specs.boxShadow && specs.boxShadow !== 'none') {
    lines.push(`box-shadow: ${specs.boxShadow};`)
  }
  if (specs.opacity && specs.opacity !== '1') {
    lines.push(`opacity: ${specs.opacity};`)
  }
  return lines.join('\n')
}

export function computeElementSpecs(
  el: HTMLElement,
  root: HTMLElement,
  screen?: { id: string; label: string }
): ElementComputedSpecs {
  const win = el.ownerDocument.defaultView || window
  const style = win.getComputedStyle(el)
  const rootRect = root.getBoundingClientRect()
  const r = el.getBoundingClientRect()

  const text = (el.innerText || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 120)
  const className = [...el.classList].join(' ')
  const path = cssPath(el)
  const selector = buildSelector(el, path)

  const scaleX = rootRect.width / Math.max(root.offsetWidth, 1) || 1
  const scaleY = rootRect.height / Math.max(root.offsetHeight, 1) || 1

  const top = (r.top - rootRect.top) / scaleY + root.scrollTop
  const left = (r.left - rootRect.left) / scaleX + root.scrollLeft
  const width = r.width / scaleX
  const height = r.height / scaleY

  const margin: ElementBoxModel = {
    top: parsePx(style.marginTop),
    right: parsePx(style.marginRight),
    bottom: parsePx(style.marginBottom),
    left: parsePx(style.marginLeft)
  }

  const borderWidth: ElementBoxModel = {
    top: parsePx(style.borderTopWidth),
    right: parsePx(style.borderRightWidth),
    bottom: parsePx(style.borderBottomWidth),
    left: parsePx(style.borderLeftWidth)
  }

  const padding: ElementBoxModel = {
    top: parsePx(style.paddingTop),
    right: parsePx(style.paddingRight),
    bottom: parsePx(style.paddingBottom),
    left: parsePx(style.paddingLeft)
  }

  const contentWidth = Math.max(0, Math.round(width - padding.left - padding.right - borderWidth.left - borderWidth.right))
  const contentHeight = Math.max(0, Math.round(height - padding.top - padding.bottom - borderWidth.top - borderWidth.bottom))

  const hasText = Boolean(
    text.length > 0 &&
      Array.from(el.childNodes).some(
        (n) => n.nodeType === Node.TEXT_NODE && (n.textContent || '').trim().length > 0
      )
  )

  const fontFamily = (style.fontFamily || '').replace(/["']/g, '').split(',')[0].trim() || 'Poppins'
  const fontSize = style.fontSize || '14px'
  const fontWeight = style.fontWeight || '400'
  const fontWeightLabel = getFontWeightLabel(fontWeight)
  const lineHeight = style.lineHeight || 'normal'
  const letterSpacing = style.letterSpacing || 'normal'
  const textAlign = style.textAlign || 'left'
  const color = style.color || '#232323'
  const colorHex = rgbToHex(color)

  const display = style.display || 'block'
  const flexDirection = style.flexDirection || 'row'
  const justifyContent = style.justifyContent || 'flex-start'
  const alignItems = style.alignItems || 'stretch'
  const gap = style.gap && style.gap !== 'normal' ? style.gap : '0px'
  const flexWrap = style.flexWrap || 'nowrap'

  const backgroundColor = style.backgroundColor || 'transparent'
  const backgroundColorHex = rgbToHex(backgroundColor)
  const borderColor = style.borderColor || 'transparent'
  const borderColorHex = rgbToHex(borderColor)
  const borderStyle = style.borderStyle || 'none'
  const borderRadius = style.borderRadius || '0px'
  const boxShadow = style.boxShadow || 'none'
  const opacity = style.opacity || '1'
  const overflow = style.overflow || 'visible'
  const zIndex = style.zIndex || 'auto'

  const tailwindClasses = className.split(/\s+/).filter(Boolean)

  const copyText = screen?.id ? `screen:${screen.id} (${screen.label}) › ${selector}` : selector

  const partialSpecs = {
    rect: { width, height, top, left, x: Math.round(left), y: Math.round(top) },
    padding,
    margin,
    borderWidth,
    display,
    flexDirection,
    alignItems,
    justifyContent,
    gap,
    backgroundColorHex,
    borderColorHex,
    borderStyle,
    borderRadius,
    hasText,
    fontFamily,
    fontSize,
    fontWeight,
    lineHeight,
    colorHex,
    boxShadow,
    opacity
  }

  const cssSnippet = generateCssSnippet(partialSpecs)

  return {
    domNode: el,
    rootNode: root,
    tag: el.tagName.toLowerCase(),
    id: el.id || '',
    className,
    selector,
    path,
    text,
    copyText,
    screen,
    rect: {
      width,
      height,
      top,
      left,
      x: Math.round(left),
      y: Math.round(top)
    },
    margin,
    borderWidth,
    padding,
    contentWidth,
    contentHeight,
    hasText,
    fontFamily,
    fontSize,
    fontWeight,
    fontWeightLabel,
    lineHeight,
    letterSpacing,
    textAlign,
    color,
    colorHex,
    display,
    flexDirection,
    justifyContent,
    alignItems,
    gap,
    flexWrap,
    backgroundColor,
    backgroundColorHex,
    border: borderWidth.top > 0 ? `${borderWidth.top}px ${borderStyle} ${borderColorHex}` : 'none',
    borderColor,
    borderColorHex,
    borderStyle,
    borderRadius,
    boxShadow,
    opacity,
    overflow,
    zIndex,
    tailwindClasses,
    cssSnippet
  }
}
