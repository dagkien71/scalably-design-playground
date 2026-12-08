/**
 * Scalably Lab → Figma (Component / Screen)
 *
 * A) kind "scalably-lab-figma-screen"
 *    → Frame from SVG + Instances (auto-create missing Mains on THIS page)
 * B) syncMode "instance" → Instance of existing Main
 * C) else SVG → new Component
 */

/* global figma, __html__ */

figma.showUI(__html__, { width: 156, height: 32, themeColors: true })

const COMPONENT_KIND = 'scalably-lab-figma-component'
const SCREEN_KIND = 'scalably-lab-figma-screen'
const SETUP_LIBRARY_KIND = 'scalably-lab-figma-setup-library'

function isNodeMissingError(err) {
  const msg = err && err.message ? String(err.message) : String(err || '')
  return msg.indexOf('does not exist') >= 0 || msg.indexOf('removed') >= 0
}

function isNodeAlive(node) {
  if (!node) return false
  try {
    if (node.removed === true) return false
    return typeof node.id === 'string' && !node.removed
  } catch (e) {
    return false
  }
}

function safeNodeName(node, fallback) {
  if (!isNodeAlive(node)) return fallback || ''
  try {
    return node.name || fallback || ''
  } catch (e) {
    return fallback || ''
  }
}

function safeChildren(node) {
  if (!isNodeAlive(node)) return []
  try {
    return 'children' in node && Array.isArray(node.children) ? node.children : []
  } catch (e) {
    return []
  }
}

function safeFindOne(root, predicate) {
  if (!isNodeAlive(root) || typeof root.findOne !== 'function') return null
  try {
    return root.findOne(function (n) {
      if (!isNodeAlive(n)) return false
      try {
        return !!predicate(n)
      } catch (e) {
        return false
      }
    })
  } catch (e) {
    return null
  }
}

function safeFindAll(root, predicate) {
  if (!isNodeAlive(root) || typeof root.findAll !== 'function') return []
  try {
    return root.findAll(function (n) {
      if (!isNodeAlive(n)) return false
      try {
        return !!predicate(n)
      } catch (e) {
        return false
      }
    })
  } catch (e) {
    return []
  }
}

const LIBRARY_SPECS = [
  {
    name: 'Scalably / Button / Primary',
    preferId: '6:20',
    kind: 'btn-primary',
    w: 132,
    h: 36,
    label: 'Primary Action'
  },
  {
    name: 'Scalably / Button / Secondary',
    kind: 'btn-secondary',
    w: 124,
    h: 36,
    label: 'Secondary'
  },
  {
    name: 'Scalably / Input / Text',
    kind: 'input',
    w: 220,
    h: 36,
    label: 'Enter value...'
  },
  {
    name: 'Scalably / Search / Field',
    kind: 'search',
    w: 220,
    h: 36,
    label: 'Search items...'
  },
  {
    name: 'Scalably / Badge / Status',
    kind: 'badge',
    w: 84,
    h: 24,
    label: 'Verified'
  },
  {
    name: 'Scalably / Card / Item',
    kind: 'card',
    w: 220,
    h: 176,
    label: 'Scalably Item Card'
  }
]

async function loadUiFonts() {
  try {
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' })
  } catch (e) {
    /* ignore */
  }
  try {
    await figma.loadFontAsync({ family: 'Inter', style: 'Medium' })
  } catch (e) {
    /* ignore */
  }
}

function hexPaint(hex) {
  const h = String(hex).replace('#', '')
  const full =
    h.length === 3
      ? h
          .split('')
          .map(function (c) {
            return c + c
          })
          .join('')
      : h
  const n = parseInt(full, 16)
  return {
    type: 'SOLID',
    color: {
      r: ((n >> 16) & 255) / 255,
      g: ((n >> 8) & 255) / 255,
      b: (n & 255) / 255
    }
  }
}

function addCenteredText(frame, label, fillHex, size, weight) {
  const t = figma.createText()
  t.fontName = { family: 'Inter', style: weight || 'Medium' }
  t.characters = String(label || '')
  t.fontSize = size || 12
  t.fills = [hexPaint(fillHex)]
  frame.appendChild(t)
  t.x = Math.round((frame.width - t.width) / 2)
  t.y = Math.round((frame.height - t.height) / 2)
  return t
}

async function buildLibraryFrame(spec) {
  await loadUiFonts()
  const frame = figma.createFrame()
  frame.name = spec.name + ' · seed'
  frame.resize(spec.w, spec.h)
  frame.clipsContent = true

  if (spec.kind === 'btn-primary') {
    frame.layoutMode = 'HORIZONTAL'
    frame.primaryAxisSizingMode = 'AUTO'
    frame.counterAxisSizingMode = 'FIXED'
    frame.counterAxisAlignItems = 'CENTER'
    frame.primaryAxisAlignItems = 'CENTER'
    frame.paddingLeft = 14
    frame.paddingRight = 14
    frame.paddingTop = 8
    frame.paddingBottom = 8
    frame.itemSpacing = 6
    frame.fills = [hexPaint('#36499B')]
    frame.cornerRadius = 6

    const iconWrap = figma.createNodeFromSvg(
      '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7 2.5V11.5M2.5 7H11.5" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/></svg>'
    )
    iconWrap.name = 'Icon'
    iconWrap.resize(14, 14)
    frame.appendChild(iconWrap)

    const t = figma.createText()
    t.fontName = { family: 'Inter', style: 'Medium' }
    t.characters = String(spec.label || 'Primary Action')
    t.fontSize = 13
    t.fills = [hexPaint('#FFFFFF')]
    frame.appendChild(t)
  } else if (spec.kind === 'btn-secondary') {
    frame.layoutMode = 'HORIZONTAL'
    frame.primaryAxisSizingMode = 'AUTO'
    frame.counterAxisSizingMode = 'FIXED'
    frame.counterAxisAlignItems = 'CENTER'
    frame.primaryAxisAlignItems = 'CENTER'
    frame.paddingLeft = 12
    frame.paddingRight = 12
    frame.paddingTop = 8
    frame.paddingBottom = 8
    frame.itemSpacing = 6
    frame.fills = [hexPaint('#FFFFFF')]
    frame.strokes = [hexPaint('#E6E8EC')]
    frame.strokeWeight = 1
    frame.cornerRadius = 6

    const iconWrap = figma.createNodeFromSvg(
      '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7 2.5V11.5M2.5 7H11.5" stroke="#232323" stroke-width="1.5" stroke-linecap="round"/></svg>'
    )
    iconWrap.name = 'Icon'
    iconWrap.resize(14, 14)
    iconWrap.visible = false
    frame.appendChild(iconWrap)

    const t = figma.createText()
    t.fontName = { family: 'Inter', style: 'Medium' }
    t.characters = String(spec.label || 'Secondary')
    t.fontSize = 13
    t.fills = [hexPaint('#232323')]
    frame.appendChild(t)
  } else if (spec.kind === 'badge') {
    frame.layoutMode = 'HORIZONTAL'
    frame.primaryAxisSizingMode = 'AUTO'
    frame.counterAxisSizingMode = 'AUTO'
    frame.counterAxisAlignItems = 'CENTER'
    frame.paddingLeft = 8
    frame.paddingRight = 8
    frame.paddingTop = 4
    frame.paddingBottom = 4
    frame.itemSpacing = 6
    frame.fills = [hexPaint('#EEF4FF')]
    frame.cornerRadius = 4

    const dot = figma.createEllipse()
    dot.name = 'Dot'
    dot.resize(6, 6)
    dot.fills = [hexPaint('#2772F0')]
    frame.appendChild(dot)

    const t = figma.createText()
    t.fontName = { family: 'Inter', style: 'Medium' }
    t.characters = String(spec.label || 'Verified')
    t.fontSize = 11
    t.fills = [hexPaint('#2772F0')]
    frame.appendChild(t)
  } else if (spec.kind === 'input') {
    frame.layoutMode = 'HORIZONTAL'
    frame.primaryAxisSizingMode = 'FIXED'
    frame.counterAxisSizingMode = 'FIXED'
    frame.counterAxisAlignItems = 'CENTER'
    frame.paddingLeft = 12
    frame.paddingRight = 12
    frame.fills = [hexPaint('#FFFFFF')]
    frame.strokes = [hexPaint('#E6E8EC')]
    frame.strokeWeight = 1
    frame.cornerRadius = 6

    const ph = figma.createText()
    ph.name = 'Value'
    ph.fontName = { family: 'Inter', style: 'Regular' }
    ph.characters = String(spec.label || 'Enter value...')
    ph.fontSize = 12
    ph.fills = [hexPaint('#777E90')]
    ph.layoutGrow = 1
    frame.appendChild(ph)
  } else if (spec.kind === 'search') {
    frame.layoutMode = 'HORIZONTAL'
    frame.primaryAxisSizingMode = 'FIXED'
    frame.counterAxisSizingMode = 'FIXED'
    frame.counterAxisAlignItems = 'CENTER'
    frame.paddingLeft = 10
    frame.paddingRight = 10
    frame.itemSpacing = 8
    frame.fills = [hexPaint('#FFFFFF')]
    frame.strokes = [hexPaint('#E6E8EC')]
    frame.strokeWeight = 1
    frame.cornerRadius = 6

    const icon = figma.createNodeFromSvg(
      '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="6" cy="6" r="4.25" stroke="#777E90" stroke-width="1.3"/><path d="M9.2 9.2L12 12" stroke="#777E90" stroke-width="1.3" stroke-linecap="round"/></svg>'
    )
    icon.name = 'SearchIcon'
    icon.resize(14, 14)
    frame.appendChild(icon)

    const ph = figma.createText()
    ph.name = 'Query'
    ph.fontName = { family: 'Inter', style: 'Regular' }
    ph.characters = String(spec.label || 'Search items...')
    ph.fontSize = 12
    ph.fills = [hexPaint('#777E90')]
    ph.layoutGrow = 1
    frame.appendChild(ph)

    const kbd = figma.createFrame()
    kbd.name = 'Shortcut'
    kbd.layoutMode = 'HORIZONTAL'
    kbd.primaryAxisSizingMode = 'AUTO'
    kbd.counterAxisSizingMode = 'AUTO'
    kbd.paddingLeft = 5
    kbd.paddingRight = 5
    kbd.paddingTop = 2
    kbd.paddingBottom = 2
    kbd.fills = [hexPaint('#F8FAFF')]
    kbd.strokes = [hexPaint('#E6E8EC')]
    kbd.strokeWeight = 1
    kbd.cornerRadius = 4
    const kbdText = figma.createText()
    kbdText.fontName = { family: 'Inter', style: 'Medium' }
    kbdText.characters = '⌘K'
    kbdText.fontSize = 10
    kbdText.fills = [hexPaint('#777E90')]
    kbd.appendChild(kbdText)
    frame.appendChild(kbd)
  } else if (spec.kind === 'card') {
    frame.layoutMode = 'VERTICAL'
    frame.primaryAxisSizingMode = 'AUTO'
    frame.counterAxisSizingMode = 'FIXED'
    frame.fills = [hexPaint('#FFFFFF')]
    frame.strokes = [hexPaint('#E6E8EC')]
    frame.strokeWeight = 1
    frame.cornerRadius = 6

    const media = figma.createFrame()
    media.name = 'Media'
    media.layoutMode = 'HORIZONTAL'
    media.primaryAxisAlignItems = 'CENTER'
    media.counterAxisAlignItems = 'CENTER'
    media.resize(spec.w, 112)
    media.layoutAlign = 'STRETCH'
    media.layoutGrow = 1
    media.fills = [hexPaint('#F2F6FC')]
    const cam = figma.createNodeFromSvg(
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="4" width="18" height="16" rx="3" stroke="#36499B" stroke-width="1.5"/><circle cx="9" cy="10" r="1.5" fill="#36499B"/><path d="M5 17L10 12L14 15.5L16.5 13L19 16" stroke="#36499B" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    )
    cam.name = 'PlaceholderImage'
    media.appendChild(cam)
    frame.appendChild(media)

    const body = figma.createFrame()
    body.name = 'Body'
    body.layoutMode = 'VERTICAL'
    body.primaryAxisSizingMode = 'AUTO'
    body.counterAxisSizingMode = 'FIXED'
    body.layoutAlign = 'STRETCH'
    body.paddingLeft = 12
    body.paddingRight = 12
    body.paddingTop = 10
    body.paddingBottom = 10
    body.itemSpacing = 4
    body.fills = [hexPaint('#FFFFFF')]

    const title = figma.createText()
    title.name = 'Title'
    title.fontName = { family: 'Inter', style: 'Medium' }
    title.characters = String(spec.label || 'Scalably Item Card')
    title.fontSize = 13
    title.fills = [hexPaint('#232323')]
    body.appendChild(title)

    const price = figma.createText()
    price.name = 'Price'
    price.fontName = { family: 'Inter', style: 'Medium' }
    price.characters = '¥2,800 (Tax Inc.)'
    price.fontSize = 13
    price.fills = [hexPaint('#36499B')]
    body.appendChild(price)

    frame.appendChild(body)
  }

  return frame
}

/** Find COMPONENT on the current page only (safe during import). */
async function findMainOnCurrentPage(name, preferId) {
  if (preferId) {
    try {
      const byId = await figma.getNodeByIdAsync(String(preferId))
      if (isNodeAlive(byId) && byId.type === 'COMPONENT') return byId
    } catch (e) {
      /* ignore */
    }
  }
  if (!name) return null
  return safeFindOne(figma.currentPage, function (n) {
    return n.type === 'COMPONENT' && safeNodeName(n, '') === name
  })
}

async function findMainPreferCurrentPage(data) {
  const nodeId = data.componentNodeId && String(data.componentNodeId).trim()
  const name = (data.componentName || data.name || '').trim()

  if (nodeId) {
    try {
      const byId = await figma.getNodeByIdAsync(nodeId)
      if (isNodeAlive(byId) && byId.type === 'COMPONENT') return byId
    } catch (e) {
      /* ignore */
    }
  }

  const local = await findMainOnCurrentPage(name, null)
  if (isNodeAlive(local)) return local

  // Search other pages using page.loadAsync() WITHOUT switching figma.currentPage
  // (switching currentPage in dynamic-page mode can unload nodes / invalidate parent frame!)
  const startPageId = isNodeAlive(figma.currentPage) ? figma.currentPage.id : null
  const pages = safeChildren(figma.root)
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i]
    if (!isNodeAlive(page) || page.type !== 'PAGE' || (startPageId && page.id === startPageId)) continue
    try {
      if (typeof page.loadAsync === 'function') {
        await page.loadAsync()
      }
      if (!isNodeAlive(page)) continue
      const found = safeFindOne(page, function (n) {
        return n.type === 'COMPONENT' && safeNodeName(n, '') === name
      })
      if (isNodeAlive(found)) return found
    } catch (e) {
      /* ignore unloaded/inaccessible page */
    }
  }
  return null
}

function stripPropIdSuffix(key) {
  return String(key || '').replace(/#[^#]+$/, '').trim()
}

function attachLibraryComponentProperties(component, spec) {
  if (!isNodeAlive(component) || typeof component.addComponentProperty !== 'function') return
  const kind = spec && spec.kind ? spec.kind : ''
  try {
    if (kind === 'btn-primary' || kind === 'btn-secondary') {
      const iconChild = safeFindOne(component, function (n) {
        return safeNodeName(n, '') === 'Icon'
      })
      if (isNodeAlive(iconChild)) {
        const showIconKey = component.addComponentProperty('Show Icon', 'BOOLEAN', kind === 'btn-primary')
        iconChild.componentPropertyReferences = Object.assign({}, iconChild.componentPropertyReferences || {}, {
          visible: showIconKey
        })
      }
      const textChild = safeFindOne(component, function (n) {
        return n.type === 'TEXT'
      })
      if (isNodeAlive(textChild)) {
        const labelKey = component.addComponentProperty('Label', 'TEXT', String(spec.label || textChild.characters || 'Button'))
        textChild.componentPropertyReferences = Object.assign({}, textChild.componentPropertyReferences || {}, {
          characters: labelKey
        })
      }
    } else if (kind === 'badge') {
      const dotChild = safeFindOne(component, function (n) {
        return safeNodeName(n, '') === 'Dot'
      })
      if (isNodeAlive(dotChild)) {
        const showDotKey = component.addComponentProperty('Show Dot', 'BOOLEAN', true)
        dotChild.componentPropertyReferences = Object.assign({}, dotChild.componentPropertyReferences || {}, {
          visible: showDotKey
        })
      }
      const textChild = safeFindOne(component, function (n) {
        return n.type === 'TEXT'
      })
      if (isNodeAlive(textChild)) {
        const labelKey = component.addComponentProperty('Label', 'TEXT', String(spec.label || textChild.characters || 'Status'))
        textChild.componentPropertyReferences = Object.assign({}, textChild.componentPropertyReferences || {}, {
          characters: labelKey
        })
      }
    } else if (kind === 'search') {
      const iconChild = safeFindOne(component, function (n) {
        return safeNodeName(n, '') === 'SearchIcon'
      })
      if (isNodeAlive(iconChild)) {
        const showIconKey = component.addComponentProperty('Show Icon', 'BOOLEAN', true)
        iconChild.componentPropertyReferences = Object.assign({}, iconChild.componentPropertyReferences || {}, {
          visible: showIconKey
        })
      }
      const kbdChild = safeFindOne(component, function (n) {
        return safeNodeName(n, '') === 'Shortcut'
      })
      if (isNodeAlive(kbdChild)) {
        const showKbdKey = component.addComponentProperty('Show Shortcut', 'BOOLEAN', true)
        kbdChild.componentPropertyReferences = Object.assign({}, kbdChild.componentPropertyReferences || {}, {
          visible: showKbdKey
        })
      }
      const queryChild = safeFindOne(component, function (n) {
        return n.type === 'TEXT' && safeNodeName(n, '') === 'Query'
      })
      if (isNodeAlive(queryChild)) {
        const phKey = component.addComponentProperty('Placeholder', 'TEXT', String(spec.label || queryChild.characters || 'Search...'))
        queryChild.componentPropertyReferences = Object.assign({}, queryChild.componentPropertyReferences || {}, {
          characters: phKey
        })
      }
    } else if (kind === 'input') {
      const valChild = safeFindOne(component, function (n) {
        return n.type === 'TEXT'
      })
      if (isNodeAlive(valChild)) {
        const phKey = component.addComponentProperty('Placeholder', 'TEXT', String(spec.label || valChild.characters || 'Enter value...'))
        valChild.componentPropertyReferences = Object.assign({}, valChild.componentPropertyReferences || {}, {
          characters: phKey
        })
      }
    } else if (kind === 'card') {
      const titleChild = safeFindOne(component, function (n) {
        return n.type === 'TEXT' && safeNodeName(n, '') === 'Title'
      })
      if (isNodeAlive(titleChild)) {
        const titleKey = component.addComponentProperty('Title', 'TEXT', String(spec.label || titleChild.characters || 'Item'))
        titleChild.componentPropertyReferences = Object.assign({}, titleChild.componentPropertyReferences || {}, {
          characters: titleKey
        })
      }
      const priceChild = safeFindOne(component, function (n) {
        return n.type === 'TEXT' && safeNodeName(n, '') === 'Price'
      })
      if (isNodeAlive(priceChild)) {
        const priceKey = component.addComponentProperty('Price', 'TEXT', String(priceChild.characters || '¥2,800'))
        priceChild.componentPropertyReferences = Object.assign({}, priceChild.componentPropertyReferences || {}, {
          characters: priceKey
        })
      }
    }
  } catch (e) {
    /* ignore property attach failures */
  }
}

async function createMainFromLibrarySpec(spec) {
  await loadUiFonts()
  const seed = await buildLibraryFrame(spec)
  figma.currentPage.appendChild(seed)
  seed.x = 40
  seed.y = -Math.round(120 + Math.random() * 40)
  const component = figma.createComponentFromNode(seed)
  component.name = spec.name
  try {
    component.description = 'Lab sync Main'
  } catch (e) {
    /* ignore */
  }
  attachLibraryComponentProperties(component, spec)
  return component
}

const mainCache = Object.create(null)

async function resolveMainOrCreate(slot, createdMains) {
  const name = (slot.componentName || '').trim()
  if (name && mainCache[name]) {
    if (isNodeAlive(mainCache[name])) return mainCache[name]
    delete mainCache[name]
  }

  let main = null
  try {
    main = await findMainPreferCurrentPage(slot)
  } catch (e) {
    main = null
  }

  if (isNodeAlive(main)) {
    if (name) mainCache[name] = main
    return main
  }

  const spec =
    LIBRARY_SPECS.filter(function (s) {
      return s.name === name
    })[0] ||
    (name
      ? {
          name: name,
          kind: 'btn-secondary',
          w: 96,
          h: 32,
          label: String(slot.label || 'Item').slice(0, 16)
        }
      : null)

  if (!spec) return null

  try {
    main = await createMainFromLibrarySpec(spec)
  } catch (err) {
    throw new Error(
      'Failed creating Main “' + spec.name + '”: ' + (err && err.message ? err.message : String(err))
    )
  }

  if (name && isNodeAlive(main)) mainCache[name] = main
  const mainLabel = safeNodeName(main, spec.name)
  if (createdMains && mainLabel && createdMains.indexOf(mainLabel) < 0) createdMains.push(mainLabel)
  return main
}

async function applyTextOverride(instance, label) {
  if (!label || typeof label !== 'string' || !isNodeAlive(instance)) return
  const texts = safeFindAll(instance, function (n) {
    return n.type === 'TEXT'
  })
  if (!texts.length) return
  const text = texts[0]
  if (!isNodeAlive(text)) return
  try {
    if (text.fontName === figma.mixed) {
      await loadUiFonts()
    } else {
      await figma.loadFontAsync(text.fontName)
    }
    if (isNodeAlive(text)) {
      text.characters = label
    }
  } catch (err) {
    /* ignore override failures */
  }
}

async function placeInstance(main, slot, parent) {
  if (!isNodeAlive(main) || !isNodeAlive(parent)) {
    throw new Error('Main or parent node no longer exists')
  }
  const mainName = safeNodeName(main, 'Lab Instance')
  const instance = main.createInstance()
  try {
    instance.name = String(slot.label || slot.componentName || mainName).slice(0, 64)
  } catch (e) {
    /* ignore */
  }

  parent.appendChild(instance)

  const slotX = Number(slot.x) || 0
  const slotY = Number(slot.y) || 0
  const slotW = Math.max(1, Number(slot.width) || instance.width)
  const slotH = Math.max(1, Number(slot.height) || instance.height)

  const compName = String(slot.componentName || mainName || '').toLowerCase()
  const isBadge = compName.indexOf('badge') >= 0
  const isButton = compName.indexOf('button') >= 0

function applyInstanceComponentProperties(instance, slot) {
  const result = { appliedIconProp: false, appliedLabelProp: false, appliedDotProp: false }
  if (!isNodeAlive(instance) || typeof instance.setProperties !== 'function') return result
  let curProps = null
  try {
    curProps = instance.componentProperties
  } catch (e) {
    return result
  }
  if (!curProps || typeof curProps !== 'object') return result

  const keys = Object.keys(curProps)
  if (!keys.length) return result

  const patch = {}
  const explicit = slot && slot.properties && typeof slot.properties === 'object' ? slot.properties : null

  if (explicit) {
    const expKeys = Object.keys(explicit)
    for (let i = 0; i < expKeys.length; i++) {
      const ek = expKeys[i]
      const rawVal = explicit[ek]
      if (rawVal === undefined || rawVal === null) continue
      const ekNorm = stripPropIdSuffix(ek).toLowerCase()
      for (let j = 0; j < keys.length; j++) {
        const figKey = keys[j]
        const def = curProps[figKey]
        if (!def) continue
        if (figKey === ek || stripPropIdSuffix(figKey).toLowerCase() === ekNorm) {
          if (def.type === 'BOOLEAN') {
            patch[figKey] = typeof rawVal === 'boolean' ? rawVal : String(rawVal).toLowerCase() === 'true'
            if (/icon|leading|prefix/i.test(ekNorm)) result.appliedIconProp = true
            if (/dot|indicator/i.test(ekNorm)) result.appliedDotProp = true
          } else if (def.type === 'TEXT' || def.type === 'VARIANT') {
            patch[figKey] = String(rawVal)
            if (def.type === 'TEXT' && /label|text|title|placeholder/i.test(ekNorm)) result.appliedLabelProp = true
          }
          break
        }
      }
    }
  }

  for (let j = 0; j < keys.length; j++) {
    const figKey = keys[j]
    if (patch[figKey] !== undefined) continue
    const def = curProps[figKey]
    if (!def) continue
    const base = stripPropIdSuffix(figKey).toLowerCase()

    if (def.type === 'BOOLEAN') {
      if (typeof slot.hasIcon === 'boolean' && /icon|leading|left.?icon|prefix/.test(base) && !/right|trailing/.test(base)) {
        patch[figKey] = slot.hasIcon
        result.appliedIconProp = true
      } else if (typeof slot.showDot === 'boolean' && /dot|indicator/.test(base)) {
        patch[figKey] = slot.showDot
        result.appliedDotProp = true
      } else if (typeof slot.showShortcut === 'boolean' && /shortcut|kbd/.test(base)) {
        patch[figKey] = slot.showShortcut
      } else if (typeof slot.disabled === 'boolean' && /disabled/.test(base)) {
        patch[figKey] = slot.disabled
      }
    } else if (def.type === 'TEXT') {
      if (slot.label && typeof slot.label === 'string' && /label|text|title|placeholder/.test(base) && !result.appliedLabelProp) {
        patch[figKey] = slot.label
        result.appliedLabelProp = true
      }
    }
  }

  if (Object.keys(patch).length > 0) {
    try {
      instance.setProperties(patch)
    } catch (e) {
      /* ignore individual property mismatches */
      result.appliedIconProp = false
      result.appliedLabelProp = false
      result.appliedDotProp = false
    }
  }
  return result
}

  const propRes = applyInstanceComponentProperties(instance, slot)

  if (isButton && !propRes.appliedIconProp && slot.hasIcon === false) {
    const iconChild = safeFindOne(instance, function (n) {
      return safeNodeName(n, '') === 'Icon'
    })
    if (isNodeAlive(iconChild)) {
      try {
        iconChild.visible = false
      } catch (e) {
        /* ignore */
      }
    }
  }

  // Override text BEFORE resizing so Auto Layout hug-contents doesn't shrink fixed/full-width slots
  if (!propRes.appliedLabelProp) {
    await applyTextOverride(instance, slot.label)
  }
  if (!isNodeAlive(instance)) {
    throw new Error('Instance removed during placement')
  }

  if ((isBadge || isButton) && (slot.bgColor || slot.textColor)) {
    try {
      if (slot.bgColor && /^#[0-9a-fA-F]{3,6}$/.test(String(slot.bgColor))) {
        instance.fills = [hexPaint(slot.bgColor)]
      }
      if (slot.textColor && /^#[0-9a-fA-F]{3,6}$/.test(String(slot.textColor))) {
        const textPaint = [hexPaint(slot.textColor)]
        const textNodes = safeFindAll(instance, function (n) {
          return n.type === 'TEXT'
        })
        for (let ti = 0; ti < textNodes.length; ti++) {
          if (isNodeAlive(textNodes[ti])) textNodes[ti].fills = textPaint
        }
        const dotNode = safeFindOne(instance, function (n) {
          return safeNodeName(n, '') === 'Dot'
        })
        if (isNodeAlive(dotNode) && 'fills' in dotNode) {
          dotNode.fills = textPaint
        }
      }
    } catch (e) {
      /* ignore color override failures */
    }
  }

  try {
    if (isBadge) {
      // Tighten padding/spacing so badge fits closer to web width
      try {
        instance.paddingLeft = 6
        instance.paddingRight = 6
        instance.itemSpacing = 4
      } catch (e) {
        /* ignore */
      }
      // If still wider than web slot, hide leading dot so it never collides with adjacent buttons
      if (instance.width > slotW + 2) {
        try {
          const dotChild = safeFindOne(instance, function (n) {
            return safeNodeName(n, '') === 'Dot'
          })
          if (isNodeAlive(dotChild)) dotChild.visible = false
        } catch (e) {
          /* ignore */
        }
      }
      const extraW = Math.max(0, Math.ceil(instance.width) - slotW)
      instance.x = slotX > 160 ? Math.max(0, slotX - extraW) : slotX
      instance.y = slotY + Math.max(0, Math.round((slotH - instance.height) / 2))
    } else if (isButton) {
      // For compact buttons without icon, tighten horizontal padding so button stays within slotW (no overlap with Badge!)
      if (instance.width > slotW) {
        try {
          instance.paddingLeft = 8
          instance.paddingRight = 8
        } catch (e) {
          /* ignore */
        }
      }
      const finalW = Math.max(slotW, Math.ceil(instance.width))
      instance.resize(finalW, slotH)
      const extraBtnW = Math.max(0, finalW - slotW)
      instance.x = slotX > 200 ? Math.max(0, slotX - extraBtnW) : slotX
      instance.y = slotY
    } else {
      instance.resize(slotW, slotH)
      instance.x = slotX
      instance.y = slotY
    }
  } catch (err) {
    instance.x = slotX
    instance.y = slotY
  }

  return instance
}

function parsePayload(raw) {
  if (!raw || typeof raw !== 'string') throw new Error('Empty clipboard / paste')
  const text = raw.trim()
  if (text.indexOf('<svg') === 0 || text.indexOf('<?xml') === 0) {
    return {
      v: 1,
      kind: COMPONENT_KIND,
      name: 'Lab SVG',
      asComponent: true,
      syncMode: 'create',
      svg: text
    }
  }
  let data
  try {
    data = JSON.parse(text)
  } catch (e) {
    throw new Error('Not valid JSON or SVG. Copy again from Lab.')
  }
  if (!data || (data.kind !== COMPONENT_KIND && data.kind !== SCREEN_KIND && data.kind !== SETUP_LIBRARY_KIND)) {
    throw new Error(
      'Payload kind must be "' + COMPONENT_KIND + '", "' + SCREEN_KIND + '" or "' + SETUP_LIBRARY_KIND + '". Got: ' + (data && data.kind)
    )
  }
  if (data.kind === SCREEN_KIND && (!data.svg || typeof data.svg !== 'string')) {
    throw new Error('Screen payload missing svg string')
  }
  return data
}

/** Place a newly imported Screen/Component cleanly without overlapping any existing node on currentPage. */
function placeWithoutOverlap(node, preferY) {
  if (!isNodeAlive(node)) return
  const gap = 80
  const siblings = safeChildren(figma.currentPage).filter(function (c) {
    return isNodeAlive(c) && c.id !== node.id && 'x' in c && 'y' in c && 'width' in c && 'height' in c
  })
  if (!siblings.length) {
    node.x = 80
    node.y = typeof preferY === 'number' ? preferY : 120
    return
  }

  // Separate top library row (y < 280 and height < 240) from screen frames
  const screens = siblings.filter(function (c) {
    return c.height >= 240 || c.y >= 280
  })

  if (screens.length > 0) {
    // Lay out screens in clean 4-column rows so 15-screen flows form a tidy grid
    const colsPerRow = 4
    const rowGap = 120
    // Group existing screens into rows by Y proximity (within 200px)
    const rows = []
    for (let i = 0; i < screens.length; i++) {
      const s = screens[i]
      let targetRow = null
      for (let r = 0; r < rows.length; r++) {
        if (Math.abs(rows[r].y - s.y) < 200) {
          targetRow = rows[r]
          break
        }
      }
      if (!targetRow) {
        targetRow = { y: s.y, count: 0, maxRight: -Infinity, maxBottom: -Infinity }
        rows.push(targetRow)
      }
      targetRow.count += 1
      targetRow.maxRight = Math.max(targetRow.maxRight, s.x + s.width)
      targetRow.maxBottom = Math.max(targetRow.maxBottom, s.y + s.height)
    }
    rows.sort(function (a, b) {
      return a.y - b.y
    })
    const lastRow = rows[rows.length - 1]
    if (lastRow.count < colsPerRow) {
      node.x = Math.round(lastRow.maxRight + gap)
      node.y = Math.round(lastRow.y)
    } else {
      node.x = 80
      node.y = Math.round(lastRow.maxBottom + rowGap)
    }
  } else {
    let maxBottom = 120
    for (let i = 0; i < siblings.length; i++) {
      const b = siblings[i].y + siblings[i].height
      if (b > maxBottom) maxBottom = b
    }
    node.x = 80
    node.y = Math.round(maxBottom + gap)
  }
}

async function createScreenFromPayload(data) {
  await loadUiFonts()
  for (const k in mainCache) {
    if (Object.prototype.hasOwnProperty.call(mainCache, k)) delete mainCache[k]
  }

  const frameName = data.name || 'Lab Screen'
  const existingScreen = safeChildren(figma.currentPage).find(function (c) {
    return isNodeAlive(c) && safeNodeName(c, '') === frameName && (c.type === 'FRAME' || c.type === 'COMPONENT')
  })

  let frame
  try {
    frame = figma.createNodeFromSvg(data.svg)
  } catch (err) {
    throw new Error('SVG import failed: ' + (err && err.message ? err.message : String(err)))
  }
  frame.name = frameName
  if (frame.parent !== figma.currentPage) {
    figma.currentPage.appendChild(frame)
  }
  if (isNodeAlive(existingScreen) && existingScreen.id !== frame.id) {
    frame.x = existingScreen.x
    frame.y = existingScreen.y
    try {
      existingScreen.remove()
    } catch (e) {
      /* ignore */
    }
  } else {
    placeWithoutOverlap(frame, 320)
  }

  const slots = Array.isArray(data.instances) ? data.instances : []
  const placed = []
  const missing = []
  const createdMains = []
  const errors = []

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i]
    try {
      const main = await resolveMainOrCreate(slot, createdMains)
      if (!isNodeAlive(main)) {
        const key = slot.componentName || slot.componentNodeId || '(unknown)'
        if (missing.indexOf(key) < 0) missing.push(key)
        continue
      }
      const inst = await placeInstance(main, slot, frame)
      if (!isNodeAlive(inst)) continue
      placed.push({
        id: inst.id,
        name: safeNodeName(inst, 'Lab Instance'),
        mainId: isNodeAlive(main) ? main.id : null,
        mainName: safeNodeName(main, slot.componentName || 'Lab Component'),
        label: slot.label || null
      })
    } catch (err) {
      const msg = err && err.message ? err.message : String(err)
      if (errors.indexOf(msg) < 0) errors.push(msg)
    }
  }

  try {
    if (isNodeAlive(frame)) {
      figma.viewport.scrollAndZoomIntoView([frame])
      figma.currentPage.selection = [frame]
    }
  } catch (e) {
    /* ignore */
  }

  return {
    mode: 'screen',
    name: safeNodeName(frame, frameName),
    id: isNodeAlive(frame) ? frame.id : null,
    width: isNodeAlive(frame) ? Math.round(frame.width) : 0,
    height: isNodeAlive(frame) ? Math.round(frame.height) : 0,
    instanceCount: placed.length,
    instances: placed,
    missing: missing,
    createdMains: createdMains,
    errors: errors
  }
}

async function createInstanceFromMain(main, data) {
  if (!isNodeAlive(main)) throw new Error('Main component no longer exists')
  const mainName = safeNodeName(main, 'Lab Instance')
  const instance = main.createInstance()
  instance.name = data.name || mainName || 'Lab Instance'
  figma.currentPage.appendChild(instance)
  figma.viewport.scrollAndZoomIntoView([instance])
  figma.currentPage.selection = [instance]
  return {
    mode: 'instance',
    name: safeNodeName(instance, mainName),
    id: instance.id,
    mainId: main.id,
    mainName: mainName,
    componentKey: main.key || data.componentKey || null
  }
}

async function createComponentFromPayload(data) {
  await loadUiFonts()

  if (data.kind === SETUP_LIBRARY_KIND) {
    const lib = await ensureLibraryMains()
    return {
      mode: 'setup-library',
      name: 'LAB SYNC LIBRARY · 6 MAINS',
      instanceCount: (lib.all || []).length,
      createdMains: lib.created || [],
      reused: lib.reused || [],
      all: lib.all || []
    }
  }

  if (data.kind === SCREEN_KIND) {
    return createScreenFromPayload(data)
  }

  const wantsInstance =
    data.syncMode === 'instance' ||
    !!(data.componentKey || data.componentNodeId || data.componentName)

  if (wantsInstance) {
    if (data.componentKey && String(data.componentKey).trim()) {
      try {
        const master = await figma.importComponentByKeyAsync(String(data.componentKey).trim())
        return await createInstanceFromMain(master, data)
      } catch (err) {
        /* fall through */
      }
    }

    const localMain = await findMainPreferCurrentPage(data)
    if (localMain) {
      return await createInstanceFromMain(localMain, data)
    }

    // Auto-create Main then Instance
    const name = (data.componentName || data.name || '').trim()
    const spec =
      LIBRARY_SPECS.filter(function (s) {
        return s.name === name
      })[0] || null
    if (spec) {
      const created = await createMainFromLibrarySpec(spec)
      return await createInstanceFromMain(created, data)
    }

    throw new Error('Could not find Main: ' + (name || '(unknown)'))
  }

  if (!data.svg) throw new Error('Payload missing svg string')
  const frame = figma.createNodeFromSvg(data.svg)
  frame.name = data.name || 'Lab Export'
  figma.currentPage.appendChild(frame)

  let resultNode = frame
  let mode = 'frame'

  if (data.asComponent !== false) {
    const component = figma.createComponentFromNode(frame)
    component.name = data.name || 'Lab Component'
    resultNode = component
    mode = 'component'
  }

  let placedZone = null
  if (!data.noZone) {
    const targetZoneName =
      (data.zoneName && String(data.zoneName).trim()) ||
      (data.asComponent !== false ? '@scalably/ui' : 'Lab Screens')
    placedZone = await ensurePushZoneOnPage(targetZoneName)
    placeInsideZone(placedZone, resultNode)
  } else {
    placeWithoutOverlap(resultNode, 320)
  }

  figma.viewport.scrollAndZoomIntoView([resultNode])
  figma.currentPage.selection = [resultNode]

  return {
    mode: mode,
    name: safeNodeName(resultNode, data.name || 'Lab Component'),
    id: isNodeAlive(resultNode) ? resultNode.id : null,
    key: isNodeAlive(resultNode) && resultNode.type === 'COMPONENT' ? resultNode.key : null,
    zoneName: isNodeAlive(placedZone) ? safeNodeName(placedZone, null) : null,
    zoneId: isNodeAlive(placedZone) ? placedZone.id : null,
    width: isNodeAlive(resultNode) ? Math.round(resultNode.width) : 0,
    height: isNodeAlive(resultNode) ? Math.round(resultNode.height) : 0
  }
}

async function ensureLibraryMains() {
  await loadUiFonts()

  let startX = 80
  let startY = 120
  try {
    const primary = await figma.getNodeByIdAsync('6:20')
    if (isNodeAlive(primary) && 'x' in primary) {
      startX = Math.round(primary.x)
      startY = Math.round(primary.y + primary.height + 72)
    }
  } catch (e) {
    /* ignore */
  }

  let title = safeFindOne(figma.currentPage, function (n) {
    return n.type === 'TEXT' && String(n.characters || '').indexOf('LAB SYNC LIBRARY') === 0
  })
  if (!title) {
    title = figma.createText()
    title.fontName = { family: 'Inter', style: 'Medium' }
    title.characters = 'LAB SYNC LIBRARY · 6 MAINS'
    title.fontSize = 14
    title.fills = [hexPaint('#777E90')]
    figma.currentPage.appendChild(title)
  } else {
    try {
      if (title.fontName !== figma.mixed) await figma.loadFontAsync(title.fontName)
      else await loadUiFonts()
      title.characters = 'LAB SYNC LIBRARY · 6 MAINS'
    } catch (e) {
      /* ignore */
    }
  }
  title.x = startX
  title.y = startY

  let cursorX = startX
  const rowY = startY + 40
  const created = []
  const reused = []
  const all = []

  for (let i = 0; i < LIBRARY_SPECS.length; i++) {
    const spec = LIBRARY_SPECS[i]
    let main = await findMainOnCurrentPage(spec.name, spec.preferId || null)
    if (!main) {
      try {
        main = await findMainPreferCurrentPage({
          componentName: spec.name,
          componentNodeId: spec.preferId || null
        })
      } catch (e) {
        main = null
      }
    }

    if (isNodeAlive(main) && main.parent === figma.currentPage && main.description === 'Lab sync Main') {
      try {
        main.remove()
        main = null
      } catch (e) {
        /* ignore */
      }
    }

    if (!isNodeAlive(main)) {
      main = await createMainFromLibrarySpec(spec)
      main.x = cursorX
      main.y = rowY
      created.push({ id: main.id, name: safeNodeName(main, spec.name) })
    } else {
      const mName = safeNodeName(main, spec.name)
      reused.push({ id: main.id, name: mName })
      // Only move if already a page-level child (never yank out of a set)
      if (main.parent === figma.currentPage) {
        const huge = main.width > 280 || main.height > 80
        if (!huge) {
          main.x = cursorX
          main.y = rowY
        } else {
          try {
            const inst = main.createInstance()
            figma.currentPage.appendChild(inst)
            inst.resize(96, 32)
            inst.x = cursorX
            inst.y = rowY
            cursorX += Math.round(inst.width) + 32
            all.push({ id: main.id, name: mName })
            continue
          } catch (e) {
            /* ignore */
          }
        }
      }
    }

    if (isNodeAlive(main)) {
      all.push({ id: main.id, name: safeNodeName(main, spec.name) })
      cursorX += Math.round(main.width) + 32
    }
  }

  try {
    if (isNodeAlive(title)) figma.viewport.scrollAndZoomIntoView([title])
  } catch (e) {
    /* ignore */
  }

  return {
    created: created,
    reused: reused,
    all: all,
    pageName: safeNodeName(figma.currentPage, 'Current Page'),
    titleId: isNodeAlive(title) ? title.id : null
  }
}

async function listLocalComponents() {
  const pageNodes = safeFindAll(figma.currentPage, function (n) {
    return n.type === 'COMPONENT'
  })
  const rows = []
  for (let i = 0; i < Math.min(pageNodes.length, 80); i++) {
    const node = pageNodes[i]
    if (!isNodeAlive(node)) continue
    rows.push({
      id: node.id,
      name: safeNodeName(node, 'Component'),
      key: node.key,
      remote: !!node.remote,
      width: Math.round(node.width),
      height: Math.round(node.height)
    })
  }
  return rows
}

function rgbToHex(c) {
  if (!c || typeof c.r !== 'number') return null
  const r = Math.max(0, Math.min(255, Math.round(c.r * 255)))
  const g = Math.max(0, Math.min(255, Math.round(c.g * 255)))
  const b = Math.max(0, Math.min(255, Math.round(c.b * 255)))
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()
}

function paintToHex(paints) {
  if (!Array.isArray(paints)) return null
  for (let i = 0; i < paints.length; i++) {
    const p = paints[i]
    if (p && p.visible !== false && p.type === 'SOLID' && p.color) {
      return rgbToHex(p.color)
    }
  }
  return null
}

async function resolveVariableValue(variable, depth) {
  if (!variable || (depth || 0) > 4) return null
  try {
    const col = await figma.variables.getVariableCollectionByIdAsync(variable.variableCollectionId)
    const modeId = col && col.defaultModeId ? col.defaultModeId : Object.keys(variable.valuesByMode || {})[0]
    if (!modeId) return null
    const val = variable.valuesByMode ? variable.valuesByMode[modeId] : null
    if (!val) return null
    if (typeof val === 'object' && val.type === 'VARIABLE_ALIAS' && val.id) {
      const target = await figma.variables.getVariableByIdAsync(val.id)
      return await resolveVariableValue(target, (depth || 0) + 1)
    }
    return val
  } catch (e) {
    return null
  }
}

function assignSemanticColor(out, rawName, hex) {
  if (!hex) return
  const nm = String(rawName || '').toLowerCase().replace(/[\s_./]+/g, '-')
  if (!out.primaryText && (nm.includes('on-primary') || nm.includes('primary-text') || nm.includes('primary-fg') || nm.includes('primary-foreground'))) {
    out.primaryText = hex
  } else if (
    !out.primaryBg &&
    (nm === 'primary' || nm.includes('color-primary') || nm.includes('brand-primary') || nm.endsWith('-primary') || nm === 'brand' || nm === 'accent') &&
    !nm.includes('soft') && !nm.includes('light') && !nm.includes('hover') && !nm.includes('border') && !nm.includes('text')
  ) {
    out.primaryBg = hex
  } else if (!out.inputBorder && (nm.includes('input-border') || nm.includes('border-input') || nm === 'border' || nm === 'border-default')) {
    out.inputBorder = hex
  } else if (!out.inputBg && (nm.includes('input-bg') || nm.includes('field-bg'))) {
    out.inputBg = hex
  } else if (!out.badgeText && (nm.includes('badge-text') || nm.includes('tag-text'))) {
    out.badgeText = hex
  } else if (!out.badgeBg && (nm.includes('badge-bg') || nm.includes('tag-bg'))) {
    out.badgeBg = hex
  } else if (!out.cardBorder && nm.includes('card-border')) {
    out.cardBorder = hex
  } else if (!out.cardBg && (nm.includes('card-bg') || nm.includes('surface-card'))) {
    out.cardBg = hex
  }
}

async function extractTokensFromVariablesAndStyles(out) {
  try {
    if (figma.variables && typeof figma.variables.getLocalVariablesAsync === 'function') {
      const colorVars = await figma.variables.getLocalVariablesAsync('COLOR')
      for (let i = 0; i < colorVars.length; i++) {
        const v = colorVars[i]
        const resolved = await resolveVariableValue(v, 0)
        const hex = rgbToHex(resolved)
        if (hex) assignSemanticColor(out, v.name, hex)
      }
      const floatVars = await figma.variables.getLocalVariablesAsync('FLOAT')
      for (let i = 0; i < floatVars.length; i++) {
        const v = floatVars[i]
        const resolved = await resolveVariableValue(v, 0)
        if (typeof resolved !== 'number') continue
        const r = Math.round(resolved)
        const nm = String(v.name || '').toLowerCase().replace(/[\s_./]+/g, '-')
        if (out.btnRadius === undefined && (nm.includes('btn-radius') || nm.includes('button-radius') || nm === 'radius-md')) out.btnRadius = r
        else if (out.inputRadius === undefined && nm.includes('input-radius')) out.inputRadius = r
        else if (out.badgeRadius === undefined && nm.includes('badge-radius')) out.badgeRadius = r
        else if (out.cardRadius === undefined && (nm.includes('card-radius') || nm === 'radius-lg')) out.cardRadius = r
      }
    }
  } catch (e) {
    /* ignore */
  }
  try {
    if (typeof figma.getLocalPaintStylesAsync === 'function') {
      const styles = await figma.getLocalPaintStylesAsync()
      for (let i = 0; i < styles.length; i++) {
        const st = styles[i]
        const hex = paintToHex(st.paints)
        if (hex) assignSemanticColor(out, st.name, hex)
      }
    }
  } catch (e) {
    /* ignore */
  }
}

async function findMainAcrossPages(name, preferId) {
  const local = await findMainOnCurrentPage(name, preferId)
  if (isNodeAlive(local)) return local
  const pages = safeChildren(figma.root)
  const curId = isNodeAlive(figma.currentPage) ? figma.currentPage.id : null
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i]
    if (!isNodeAlive(page) || page.type !== 'PAGE' || (curId && page.id === curId)) continue
    try {
      if (typeof page.loadAsync === 'function') await page.loadAsync()
      if (!isNodeAlive(page)) continue
      const found = safeFindOne(page, function (n) {
        return n.type === 'COMPONENT' && safeNodeName(n, '') === name
      })
      if (isNodeAlive(found)) return found
    } catch (e) {
      /* ignore */
    }
  }
  return null
}

function matchesFuzzyRole(nodeName, role) {
  const nm = String(nodeName || '').toLowerCase()
  if (role === 'btn-primary') {
    return (nm.includes('button') || nm.includes('btn')) && (nm.includes('primary') || nm.includes('cta')) && !nm.includes('ghost') && !nm.includes('outline')
  }
  if (role === 'input') {
    return nm.includes('input') || nm.includes('textfield') || nm.includes('search') || nm.includes('field')
  }
  if (role === 'badge') {
    return nm.includes('badge') || nm.includes('tag') || nm.includes('chip') || nm.includes('pill')
  }
  if (role === 'card') {
    return nm.includes('card')
  }
  return false
}

async function findFuzzyComponentAcrossPages(role) {
  const pages = safeChildren(figma.root)
  const curPage = isNodeAlive(figma.currentPage) ? figma.currentPage : null
  const ordered = (curPage ? [curPage] : []).concat(
    pages.filter(function (p) {
      return isNodeAlive(p) && p.type === 'PAGE' && (!curPage || p.id !== curPage.id)
    })
  )
  for (let i = 0; i < ordered.length; i++) {
    const page = ordered[i]
    if (!isNodeAlive(page)) continue
    try {
      if (curPage && page.id !== curPage.id && typeof page.loadAsync === 'function') await page.loadAsync()
      if (!isNodeAlive(page)) continue
      const found = safeFindOne(page, function (n) {
        return (n.type === 'COMPONENT' || n.type === 'COMPONENT_SET') && matchesFuzzyRole(safeNodeName(n, ''), role)
      })
      if (isNodeAlive(found)) {
        if (found.type === 'COMPONENT_SET') {
          const dv = found.defaultVariant
          if (isNodeAlive(dv)) return dv
          const kids = safeChildren(found)
          return isNodeAlive(kids[0]) ? kids[0] : null
        }
        return found
      }
    } catch (e) {
      /* ignore */
    }
  }
  return null
}

function fontStyleToWeight(style) {
  const s = String(style || '').toLowerCase()
  if (s.indexOf('thin') >= 0 || s.indexOf('hairline') >= 0) return 100
  if (s.indexOf('extralight') >= 0 || s.indexOf('ultra light') >= 0) return 200
  if (s.indexOf('light') >= 0) return 300
  if (s.indexOf('semibold') >= 0 || s.indexOf('semi bold') >= 0 || s.indexOf('demibold') >= 0) return 600
  if (s.indexOf('extrabold') >= 0 || s.indexOf('ultra bold') >= 0) return 800
  if (s.indexOf('bold') >= 0) return 700
  if (s.indexOf('medium') >= 0) return 500
  if (s.indexOf('black') >= 0 || s.indexOf('heavy') >= 0) return 900
  return 400
}

function effectToCssShadow(effects) {
  if (!Array.isArray(effects) || !effects.length) return null
  const parts = []
  for (let i = 0; i < effects.length; i++) {
    const ef = effects[i]
    if (!ef || ef.visible === false) continue
    if (ef.type !== 'DROP_SHADOW' && ef.type !== 'INNER_SHADOW') continue
    const x = Math.round((ef.offset && ef.offset.x) || 0)
    const y = Math.round((ef.offset && ef.offset.y) || 0)
    const blur = Math.round(ef.radius || 0)
    const spread = Math.round(ef.spread || 0)
    const c = ef.color || { r: 0, g: 0, b: 0, a: 0.1 }
    const r = Math.round((c.r || 0) * 255)
    const g = Math.round((c.g || 0) * 255)
    const b = Math.round((c.b || 0) * 255)
    const a = Math.round((typeof c.a === 'number' ? c.a : 1) * 100) / 100
    parts.push((ef.type === 'INNER_SHADOW' ? 'inset ' : '') + x + 'px ' + y + 'px ' + blur + 'px ' + spread + 'px rgba(' + r + ',' + g + ',' + b + ',' + a + ')')
  }
  return parts.length ? parts.join(', ') : null
}

function extractNodeStyleProps(main) {
  if (!isNodeAlive(main)) return {}
  try {
    const props = {}
    const bg = 'fills' in main ? paintToHex(main.fills) : null
    if (bg) props.bg = bg
    else if ('fills' in main && Array.isArray(main.fills) && main.fills.length === 0) props.bg = 'transparent'

    const border = 'strokes' in main ? paintToHex(main.strokes) : null
    if (border) {
      props.border = border
      if (typeof main.strokeWeight === 'number') {
        props.borderWidth = Math.round(main.strokeWeight * 10) / 10
      } else if ('strokeTopWeight' in main && typeof main.strokeTopWeight === 'number') {
        props.borderWidth = Math.round(main.strokeTopWeight * 10) / 10
      }
      if (Array.isArray(main.dashPattern) && main.dashPattern.length > 0) {
        props.borderStyle = 'dashed'
      } else {
        props.borderStyle = 'solid'
      }
    } else if ('strokes' in main && Array.isArray(main.strokes) && main.strokes.length === 0) {
      props.borderWidth = 0
    }

    if (typeof main.cornerRadius === 'number') {
      props.radius = Math.round(main.cornerRadius)
    } else if ('topLeftRadius' in main && typeof main.topLeftRadius === 'number') {
      props.radiusCss =
        Math.round(main.topLeftRadius || 0) + 'px ' +
        Math.round(main.topRightRadius || 0) + 'px ' +
        Math.round(main.bottomRightRadius || 0) + 'px ' +
        Math.round(main.bottomLeftRadius || 0) + 'px'
    }

    if (typeof main.height === 'number' && main.height > 0) props.height = Math.round(main.height)
    if (typeof main.width === 'number' && main.width > 0) props.width = Math.round(main.width)

    if ('layoutMode' in main && main.layoutMode && main.layoutMode !== 'NONE') {
      const pt = Math.round(main.paddingTop || 0)
      const pr = Math.round(main.paddingRight || 0)
      const pb = Math.round(main.paddingBottom || 0)
      const pl = Math.round(main.paddingLeft || 0)
      props.padding = pt + 'px ' + pr + 'px ' + pb + 'px ' + pl + 'px'
      if (typeof main.itemSpacing === 'number') {
        props.gap = Math.round(main.itemSpacing)
      }
    }

    if (typeof main.opacity === 'number' && main.opacity < 0.995) {
      props.opacity = Math.round(main.opacity * 100) / 100
    }

    if ('effects' in main) {
      const shadow = effectToCssShadow(main.effects)
      if (shadow) props.shadow = shadow
    }

    const txtNode = safeFindOne(main, function (n) { return n.type === 'TEXT' })
    if (isNodeAlive(txtNode)) {
      const fg = paintToHex(txtNode.fills)
      if (fg) props.textColor = fg
      if (typeof txtNode.fontSize === 'number') props.fontSize = Math.round(txtNode.fontSize)
      if (txtNode.fontName && txtNode.fontName !== figma.mixed && txtNode.fontName.style) {
        props.fontWeight = fontStyleToWeight(txtNode.fontName.style)
      }
      if (txtNode.letterSpacing && txtNode.letterSpacing !== figma.mixed && typeof txtNode.letterSpacing.value === 'number') {
        if (txtNode.letterSpacing.unit === 'PIXELS' && txtNode.letterSpacing.value !== 0) {
          props.letterSpacing = Math.round(txtNode.letterSpacing.value * 10) / 10 + 'px'
        } else if (txtNode.letterSpacing.unit === 'PERCENT' && txtNode.letterSpacing.value !== 0) {
          props.letterSpacing = Math.round((txtNode.letterSpacing.value / 100) * 1000) / 1000 + 'em'
        }
      }
    }

    // Extract Figma Component Properties (Boolean / Text / Variant) & icon/dot visibility
    try {
      const compPropsOut = {}
      let defs = null
      if (main.type === 'COMPONENT_SET' && main.componentPropertyDefinitions) {
        defs = main.componentPropertyDefinitions
      } else if (main.type === 'COMPONENT') {
        if (main.parent && main.parent.type === 'COMPONENT_SET' && main.parent.componentPropertyDefinitions) {
          defs = main.parent.componentPropertyDefinitions
        } else if (main.componentPropertyDefinitions) {
          defs = main.componentPropertyDefinitions
        }
      } else if (main.type === 'INSTANCE' && main.componentProperties) {
        defs = main.componentProperties
      }

      if (defs && typeof defs === 'object') {
        const dKeys = Object.keys(defs)
        for (let di = 0; di < dKeys.length; di++) {
          const dk = dKeys[di]
          const d = defs[dk]
          if (!d) continue
          const cleanName = stripPropIdSuffix(dk)
          const val = d.value !== undefined ? d.value : d.defaultValue
          if (d.type === 'BOOLEAN' || d.type === 'TEXT' || d.type === 'VARIANT') {
            compPropsOut[cleanName] = { type: d.type, value: val }
            const low = cleanName.toLowerCase()
            if (d.type === 'BOOLEAN' && typeof val === 'boolean') {
              if (/icon|leading|left.?icon|prefix/.test(low) && !/right|trailing/.test(low)) {
                props.showIcon = val
              } else if (/dot|indicator/.test(low)) {
                props.showDot = val
              } else if (/shortcut|kbd/.test(low)) {
                props.showShortcut = val
              } else if (/disabled/.test(low)) {
                props.disabled = val
              }
            }
          }
        }
      }

      if (Object.keys(compPropsOut).length > 0) {
        props.componentProperties = compPropsOut
      }

      // Fallback to direct Icon / Dot / Shortcut layer visibility when no explicit boolean prop exists
      if (props.showIcon === undefined) {
        const iconNode = safeFindOne(main, function (n) {
          const nm = safeNodeName(n, '').toLowerCase()
          return nm === 'icon' || nm === 'searchicon' || nm === 'left icon' || nm === 'leading icon'
        })
        if (isNodeAlive(iconNode)) {
          props.showIcon = iconNode.visible !== false
        }
      }
      if (props.showDot === undefined) {
        const dotNode = safeFindOne(main, function (n) {
          return safeNodeName(n, '').toLowerCase() === 'dot'
        })
        if (isNodeAlive(dotNode)) {
          props.showDot = dotNode.visible !== false
        }
      }
      if (props.showShortcut === undefined) {
        const kbdNode = safeFindOne(main, function (n) {
          return safeNodeName(n, '').toLowerCase() === 'shortcut'
        })
        if (isNodeAlive(kbdNode)) {
          props.showShortcut = kbdNode.visible !== false
        }
      }
    } catch (e) {
      /* ignore property extraction errors */
    }
    return props
  } catch (e) {
    return {}
  }
}

function applyNodeTokensForKind(kind, main, out) {
  if (!main) return
  const props = extractNodeStyleProps(main)
  if (!out.styles) out.styles = {}
  if (!out.styles[kind]) out.styles[kind] = props

  if (kind === 'btn-primary') {
    if (!out.primaryBg && props.bg && props.bg !== 'transparent') out.primaryBg = props.bg
    if (!out.primaryText && props.textColor) out.primaryText = props.textColor
    if (out.btnRadius === undefined && typeof props.radius === 'number') out.btnRadius = props.radius
  } else if (kind === 'input' || kind === 'search') {
    if (kind === 'input') {
      if (!out.inputBg && props.bg && props.bg !== 'transparent') out.inputBg = props.bg
      if (!out.inputBorder && props.border) out.inputBorder = props.border
      if (out.inputRadius === undefined && typeof props.radius === 'number') out.inputRadius = props.radius
    }
  } else if (kind === 'badge') {
    if (!out.badgeBg && props.bg && props.bg !== 'transparent') out.badgeBg = props.bg
    if (!out.badgeText && props.textColor) out.badgeText = props.textColor
    if (out.badgeRadius === undefined && typeof props.radius === 'number') out.badgeRadius = props.radius
  } else if (kind === 'card') {
    if (!out.cardBg && props.bg && props.bg !== 'transparent') out.cardBg = props.bg
    if (!out.cardBorder && props.border) out.cardBorder = props.border
    if (out.cardRadius === undefined && typeof props.radius === 'number') out.cardRadius = props.radius
  }
}

async function extractLibraryTokens() {
  const out = {}
  // Tier 1: Figma Local Variables & Paint Styles (real Figma files)
  await extractTokensFromVariablesAndStyles(out)

  // Tier 2: Exact library component specs across all pages (test & structured files)
  for (let i = 0; i < LIBRARY_SPECS.length; i++) {
    const spec = LIBRARY_SPECS[i]
    const byName = safeFindOne(figma.currentPage, function (n) {
      return (n.type === 'COMPONENT' || n.type === 'COMPONENT_SET' || n.type === 'FRAME') && safeNodeName(n, '') === spec.name
    })
    const main = byName || (await findMainAcrossPages(spec.name, spec.preferId || null))
    if (isNodeAlive(main)) applyNodeTokensForKind(spec.kind, main, out)
  }

  // Tier 3: Fuzzy component name fallback across all pages for any remaining token roles
  const roles = ['btn-primary', 'btn-secondary', 'input', 'search', 'badge', 'card']
  for (let i = 0; i < roles.length; i++) {
    const role = roles[i]
    if (out.styles && out.styles[role]) continue
    const fuzzy = await findFuzzyComponentAcrossPages(role)
    if (isNodeAlive(fuzzy)) applyNodeTokensForKind(role, fuzzy, out)
  }
  return out
}

function postContext() {
  figma.ui.postMessage({
    type: 'context',
    fileName: safeNodeName(figma.root, 'Figma File'),
    pageName: safeNodeName(figma.currentPage, 'Current Page')
  })
}

postContext()
figma.on('currentpagechange', function () {
  lastWorkspaceSig = ''
  postContext()
})

let lastTokensJson = ''
let lastWorkspaceSig = ''

function isComponentZoneName(rawName) {
  const nm = String(rawName || '').trim().toLowerCase()
  if (!nm) return false
  if (/^(lab|figma)\s+components($|[\s·/:\-_#(\[])/.test(nm)) return true
  if (nm.indexOf('[lab-components]') >= 0 || nm.indexOf('[sync]') >= 0) return true
  return false
}

function collectComponentZonesInContainer(container, outZones) {
  const kids = safeChildren(container)
  for (let i = 0; i < kids.length; i++) {
    const n = kids[i]
    if (!isNodeAlive(n)) continue
    const isContainer = n.type === 'SECTION' || n.type === 'FRAME'
    if (!isContainer) continue
    if (isComponentZoneName(safeNodeName(n, ''))) {
      outZones.push(n)
      // Do not descend into an already-matched component zone
      continue
    }
    // Allow component zones nested inside a grouping Section
    if (n.type === 'SECTION') {
      collectComponentZonesInContainer(n, outZones)
    }
  }
}

async function collectWatchWorkspaceNodes() {
  const pages = safeChildren(figma.root)
  const curPage = isNodeAlive(figma.currentPage) ? figma.currentPage : null
  const ordered = (curPage ? [curPage] : []).concat(
    pages.filter(function (p) {
      return isNodeAlive(p) && p.type === 'PAGE' && (!curPage || p.id !== curPage.id)
    })
  )

  const collected = []
  const seenIds = {}
  const metaById = {}
  const matchedPageNames = []
  let zoneCount = 0

  const addNode = function (n, pageTitle, zoneTitle) {
    if (!isNodeAlive(n) || seenIds[n.id]) return
    seenIds[n.id] = true
    collected.push(n)
    metaById[n.id] = {
      pageName: pageTitle || 'Current Page',
      zoneName: zoneTitle || 'Lab Components'
    }
  }

  for (let i = 0; i < ordered.length; i++) {
    const page = ordered[i]
    if (!isNodeAlive(page)) continue
    try {
      if (curPage && page.id !== curPage.id && typeof page.loadAsync === 'function') {
        await page.loadAsync()
      }
      if (!isNodeAlive(page)) continue
      const pageTitle = safeNodeName(page, '') || 'Current Page'
      const pageKids = safeChildren(page)
      let pageMatched = false

      if (isComponentZoneName(pageTitle)) {
        zoneCount++
        pageMatched = true
        for (let j = 0; j < pageKids.length; j++) {
          const kid = pageKids[j]
          if (isNodeAlive(kid) && (kid.type === 'COMPONENT' || kid.type === 'COMPONENT_SET')) {
            addNode(kid, pageTitle, pageTitle)
          }
        }
      }

      const zones = []
      collectComponentZonesInContainer(page, zones)
      for (let z = 0; z < zones.length; z++) {
        const zone = zones[z]
        if (!isNodeAlive(zone) || !('children' in zone)) continue
        zoneCount++
        pageMatched = true
        const zName = safeNodeName(zone, 'Lab Components')
        const zKids = safeChildren(zone)
        for (let k = 0; k < zKids.length; k++) {
          const item = zKids[k]
          if (
            isNodeAlive(item) &&
            item.visible !== false &&
            'exportAsync' in item &&
            item.type !== 'SLICE' &&
            item.type !== 'CONNECTOR' &&
            item.type !== 'STICKY'
          ) {
            addNode(item, pageTitle, zName)
          }
        }
      }

      if (pageMatched && matchedPageNames.indexOf(pageTitle) < 0) {
        matchedPageNames.push(pageTitle)
      }
    } catch (e) {
      /* ignore */
    }
  }

  const summaryPageName =
    matchedPageNames.length === 1
      ? matchedPageNames[0]
      : matchedPageNames.length > 1
        ? matchedPageNames[0] + ' (+' + (matchedPageNames.length - 1) + ' pages)'
        : safeNodeName(figma.currentPage, 'Current Page')

  return {
    nodes: collected,
    metaById: metaById,
    zoneCount: zoneCount,
    pageNames: matchedPageNames,
    pageName: summaryPageName
  }
}

function buildNodeSignature(n) {
  if (!isNodeAlive(n)) return ''
  try {
    const fills = 'fills' in n ? paintToHex(n.fills) || '' : ''
    const strokes = 'strokes' in n ? paintToHex(n.strokes) || '' : ''
    const strokeW = 'strokeWeight' in n && typeof n.strokeWeight === 'number' ? Math.round(n.strokeWeight * 10) : ''
    const childCount = safeChildren(n).length
    const radius = 'cornerRadius' in n && typeof n.cornerRadius === 'number' ? Math.round(n.cornerRadius) : ''
    const pad = 'paddingTop' in n ? [n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft].map(function (v) { return Math.round(v || 0) }).join(',') : ''
    const gap = 'itemSpacing' in n && typeof n.itemSpacing === 'number' ? Math.round(n.itemSpacing) : ''
    const op = 'opacity' in n && typeof n.opacity === 'number' ? Math.round(n.opacity * 100) : ''
    const eff = 'effects' in n && Array.isArray(n.effects) ? n.effects.length : 0
    return [n.id, safeNodeName(n, ''), Math.round(n.width || 0), Math.round(n.height || 0), childCount, fills, strokes, strokeW, radius, pad, gap, op, eff].join(':')
  } catch (e) {
    return ''
  }
}

function buildStructuralSignature(n, depth, budget) {
  if (!isNodeAlive(n) || depth > 3 || budget.count >= 40) return ''
  budget.count += 1
  try {
    const kids = safeChildren(n)
    const parts = [
      n.type,
      safeNodeName(n, ''),
      Math.round(n.width || 0),
      Math.round(n.height || 0),
      'layoutMode' in n ? n.layoutMode || '' : '',
      kids.length
    ]
    if (n.type === 'TEXT' && typeof n.characters === 'string') {
      parts.push(n.characters.slice(0, 30))
    }
    for (let i = 0; i < kids.length && budget.count < 40; i++) {
      parts.push(buildStructuralSignature(kids[i], depth + 1, budget))
    }
    return parts.join('|')
  } catch (e) {
    return ''
  }
}

function buildWorkspaceSignature(nodes) {
  return (nodes || [])
    .slice(0, 200)
    .filter(isNodeAlive)
    .map(buildNodeSignature)
    .filter(Boolean)
    .join('|')
}

const workspaceItemCache = {}

async function collectWatchScreensNodes() {
  const pages = safeChildren(figma.root)
  const curPage = isNodeAlive(figma.currentPage) ? figma.currentPage : null
  const ordered = (curPage ? [curPage] : []).concat(
    pages.filter(function (p) {
      return isNodeAlive(p) && p.type === 'PAGE' && (!curPage || p.id !== curPage.id)
    })
  )

  for (let i = 0; i < ordered.length; i++) {
    const page = ordered[i]
    if (!isNodeAlive(page)) continue
    try {
      if (curPage && page.id !== curPage.id && typeof page.loadAsync === 'function') {
        await page.loadAsync()
      }
      if (!isNodeAlive(page)) continue
      const pageTitle = safeNodeName(page, '')
      const pName = String(pageTitle).trim().toLowerCase()
      const pageKids = safeChildren(page)
      if (pName === 'lab screens' || pName === 'figma screens') {
        const list = pageKids.filter(function (n) {
          return isNodeAlive(n) && (n.type === 'FRAME' || n.type === 'COMPONENT') && (n.width || 0) >= 320 && (n.height || 0) >= 400
        })
        if (list.length > 0) return { nodes: list, pageName: pageTitle || 'Lab Screens' }
      }
      const zone = pageKids.find(function (n) {
        if (!isNodeAlive(n)) return false
        const nm = String(safeNodeName(n, '')).trim().toLowerCase()
        return (n.type === 'SECTION' || n.type === 'FRAME') && (nm === 'lab screens' || nm === 'figma screens')
      })
      if (isNodeAlive(zone) && 'children' in zone) {
        const list = safeChildren(zone).filter(function (n) {
          return isNodeAlive(n) && (n.type === 'FRAME' || n.type === 'COMPONENT') && (n.width || 0) >= 320 && (n.height || 0) >= 400
        })
        return { nodes: list, pageName: pageTitle || 'Current Page' }
      }
    } catch (e) {
      /* ignore */
    }
  }
  return { nodes: [], pageName: safeNodeName(figma.currentPage, 'Current Page') }
}

function extractScreenTreeSummary(node, depth, budget) {
  if (!isNodeAlive(node) || depth > 5 || budget.count >= 120) return null
  budget.count += 1
  try {
    const nodeType = node.type
    const out = {
      name: safeNodeName(node, nodeType),
      type: nodeType,
      w: Math.round(node.width || 0),
      h: Math.round(node.height || 0)
    }
    if (nodeType === 'TEXT' && typeof node.characters === 'string') {
      out.text = node.characters.slice(0, 140)
    }
    const bg = 'fills' in node ? paintToHex(node.fills) : null
    if (bg) out.bg = bg
    const border = 'strokes' in node ? paintToHex(node.strokes) : null
    if (border) out.border = border
    if ('cornerRadius' in node && typeof node.cornerRadius === 'number' && node.cornerRadius > 0) {
      out.radius = Math.round(node.cornerRadius)
    }
    const nodeKids = safeChildren(node)
    if (nodeKids.length > 0 && depth < 5) {
      const kids = []
      for (let i = 0; i < nodeKids.length && budget.count < 120; i++) {
        const childSummary = extractScreenTreeSummary(nodeKids[i], depth + 1, budget)
        if (childSummary) kids.push(childSummary)
      }
      if (kids.length) out.children = kids
    }
    return out
  } catch (e) {
    return null
  }
}

function buildDeepTextHash(node, budget) {
  if (!isNodeAlive(node) || budget.count >= 80) return ''
  budget.count += 1
  try {
    let acc = ''
    if (node.type === 'TEXT' && typeof node.characters === 'string') {
      acc += node.characters.slice(0, 40) + ';'
    }
    const nodeKids = safeChildren(node)
    for (let i = 0; i < nodeKids.length && budget.count < 80; i++) {
      acc += buildDeepTextHash(nodeKids[i], budget)
    }
    return acc
  } catch (e) {
    return ''
  }
}

const SCREEN_DROP_STORAGE_KEY = 'scalably_screen_drop_sigs_v1'
const screenDropState = {
  loaded: false,
  lastSigById: {},
  lastChangeAtById: {},
  exportedSigById: {}
}

async function ensureScreenDropStateLoaded() {
  if (screenDropState.loaded) return
  screenDropState.loaded = true
  try {
    const saved = await figma.clientStorage.getAsync(SCREEN_DROP_STORAGE_KEY)
    if (saved && typeof saved === 'object') {
      screenDropState.exportedSigById = saved
      screenDropState.lastSigById = Object.assign({}, saved)
    }
  } catch (e) {
    /* ignore */
  }
}

async function saveScreenDropSig(nodeId, sig) {
  screenDropState.exportedSigById[nodeId] = sig
  try {
    await figma.clientStorage.setAsync(SCREEN_DROP_STORAGE_KEY, screenDropState.exportedSigById)
  } catch (e) {
    /* ignore */
  }
}

const componentDropState = {
  baselined: false,
  lastSigById: {},
  lastChangeAtById: {},
  exportedSigById: {}
}

async function ensurePushZoneOnPage(rawZoneName) {
  await loadUiFonts()
  const displayName = String(rawZoneName || '@scalably/ui').trim() || '@scalably/ui'
  const norm = displayName.toLowerCase()
  const aliases =
    norm === '@scalably/ui' || norm === 'scalably/ui' || norm === 'scalably ui'
      ? ['@scalably/ui', 'scalably/ui', 'scalably ui', '@scalably/ui zone']
      : [norm]

  const existing = safeChildren(figma.currentPage).find(function (n) {
    if (!isNodeAlive(n)) return false
    const nm = String(safeNodeName(n, '')).trim().toLowerCase()
    return (n.type === 'SECTION' || n.type === 'FRAME') && aliases.indexOf(nm) !== -1
  })
  if (isNodeAlive(existing)) return existing

  let zone
  const zoneW = 1280
  const zoneH = 560
  if (typeof figma.createSection === 'function') {
    zone = figma.createSection()
    zone.name = displayName
    zone.resizeWithoutConstraints(zoneW, zoneH)
    zone.fills = [hexPaint('#F4F7FC')]
  } else {
    zone = figma.createFrame()
    zone.name = displayName
    zone.resize(zoneW, zoneH)
    zone.fills = [hexPaint('#F4F7FC')]
    zone.strokes = [hexPaint('#36499B')]
    zone.strokeWeight = 1.5
    zone.dashPattern = [6, 4]
    zone.cornerRadius = 12
  }
  figma.currentPage.appendChild(zone)
  placeWithoutOverlap(zone, 120)
  return zone
}

function placeInsideZone(zone, node) {
  if (!isNodeAlive(zone) || !isNodeAlive(node)) return
  const pad = 48
  const gap = 32
  const maxRowRight = Math.max(1480, Math.round(zone.width || 1280) - pad)
  const siblings = safeChildren(zone).filter(
    function (c) {
      return isNodeAlive(c) && c.id !== node.id && 'x' in c && 'y' in c && 'width' in c && 'height' in c
    }
  )

  let nextX = pad
  let nextY = pad
  if (siblings.length > 0) {
    let maxRowY = pad
    let lastRowBottom = pad
    for (let i = 0; i < siblings.length; i++) {
      const s = siblings[i]
      if (s.y > maxRowY) maxRowY = s.y
      if (s.y + s.height > lastRowBottom) lastRowBottom = s.y + s.height
    }
    let rowRight = pad
    for (let i = 0; i < siblings.length; i++) {
      const s = siblings[i]
      if (Math.abs(s.y - maxRowY) <= 48) {
        rowRight = Math.max(rowRight, s.x + s.width)
      }
    }
    if (rowRight === pad) {
      nextX = pad
      nextY = maxRowY
    } else if (rowRight + gap + node.width <= maxRowRight) {
      nextX = Math.round(rowRight + gap)
      nextY = Math.round(maxRowY)
    } else {
      nextX = pad
      nextY = Math.round(lastRowBottom + gap)
    }
  }

  zone.appendChild(node)
  node.x = nextX
  node.y = nextY

  // Auto-grow zone bounds neatly around all components inside
  const needW = Math.max(Math.round(zone.width || 1280), Math.round(nextX + node.width + pad))
  const needH = Math.max(Math.round(zone.height || 560), Math.round(nextY + node.height + pad))
  if (zone.type === 'SECTION' && typeof zone.resizeWithoutConstraints === 'function') {
    zone.resizeWithoutConstraints(needW, needH)
  } else if (typeof zone.resize === 'function') {
    zone.resize(needW, needH)
  }
}

async function createWatchZoneOnPage(zoneType) {
  await loadUiFonts()
  if (zoneType === 'ui') {
    const zone = await ensurePushZoneOnPage('@scalably/ui')
    figma.viewport.scrollAndZoomIntoView([zone])
    figma.currentPage.selection = [zone]
    return zone
  }
  const isScreens = zoneType === 'screens'
  const targetNames = isScreens
    ? ['lab screens', 'figma screens']
    : ['lab components', 'figma components']
  let displayName = isScreens ? 'Lab Screens' : 'Lab Components'
  const zoneW = isScreens ? 1440 : 960
  const zoneH = isScreens ? 960 : 420
  const fillHex = isScreens ? '#F4F6FB' : '#F8FAFF'

  if (isScreens) {
    const existing = safeChildren(figma.currentPage).find(function (n) {
      if (!isNodeAlive(n)) return false
      const nm = String(safeNodeName(n, '')).trim().toLowerCase()
      return (n.type === 'SECTION' || n.type === 'FRAME') && targetNames.indexOf(nm) !== -1
    })
    if (isNodeAlive(existing)) {
      figma.viewport.scrollAndZoomIntoView([existing])
      figma.currentPage.selection = [existing]
      return existing
    }
  } else {
    // Allow multiple component zones on the same page (Lab Components, Lab Components · 2, ...)
    const existingZones = []
    collectComponentZonesInContainer(figma.currentPage, existingZones)
    if (existingZones.length > 0) {
      const taken = {}
      for (let i = 0; i < existingZones.length; i++) {
        taken[String(safeNodeName(existingZones[i], '')).trim().toLowerCase()] = true
      }
      let idx = existingZones.length + 1
      let candidate = 'Lab Components · ' + idx
      while (taken[candidate.toLowerCase()]) {
        idx++
        candidate = 'Lab Components · ' + idx
      }
      displayName = candidate
    }
  }
  let zone
  if (typeof figma.createSection === 'function') {
    zone = figma.createSection()
    zone.name = displayName
    zone.resizeWithoutConstraints(zoneW, zoneH)
    zone.fills = [hexPaint(fillHex)]
  } else {
    zone = figma.createFrame()
    zone.name = displayName
    zone.resize(zoneW, zoneH)
    zone.fills = [hexPaint(fillHex)]
    zone.strokes = [hexPaint('#36499B')]
    zone.strokeWeight = 1.5
    zone.dashPattern = [6, 4]
    zone.cornerRadius = 10
  }
  figma.currentPage.appendChild(zone)
  placeWithoutOverlap(zone, 320)
  figma.viewport.scrollAndZoomIntoView([zone])
  figma.currentPage.selection = [zone]
  return zone
}

figma.ui.onmessage = async function (msg) {
  try {
    if (msg.type === 'get-context') {
      postContext()
      return
    }

    if (msg.type === 'import-payload') {
      const data = parsePayload(msg.payload)
      const result = await createComponentFromPayload(data)
      figma.ui.postMessage({
        type: 'import-ok',
        jobId: msg.jobId || null,
        fileName: safeNodeName(figma.root, 'Figma File'),
        pageName: safeNodeName(figma.currentPage, 'Current Page'),
        result: result
      })
      return
    }

    if (msg.type === 'list-components') {
      const components = await listLocalComponents()
      figma.ui.postMessage({ type: 'components', components: components })
      return
    }

    if (msg.type === 'setup-library') {
      const result = await ensureLibraryMains()
      figma.ui.postMessage({ type: 'setup-ok', result: result })
      return
    }

    if (msg.type === 'sync-tokens-to-lab' || msg.type === 'check-tokens') {
      const tokens = await extractLibraryTokens()
      const serialized = JSON.stringify(tokens)
      if (msg.type === 'check-tokens') {
        if (!lastTokensJson) {
          lastTokensJson = serialized
          return
        }
        if (serialized === lastTokensJson) return
      }
      lastTokensJson = serialized
      figma.ui.postMessage({
        type: 'tokens-extracted',
        auto: msg.type === 'check-tokens',
        fileName: safeNodeName(figma.root, 'Figma File'),
        pageName: safeNodeName(figma.currentPage, 'Current Page'),
        tokens: tokens
      })
      return
    }

    if (msg.type === 'create-watch-zone') {
      const zone = await createWatchZoneOnPage('components')
      lastWorkspaceSig = ''
      figma.ui.postMessage({
        type: 'watch-zone-ready',
        zoneType: 'components',
        name: safeNodeName(zone, 'Lab Components'),
        id: isNodeAlive(zone) ? zone.id : null
      })
      return
    }

    if (msg.type === 'create-ui-zone') {
      const zone = await createWatchZoneOnPage('ui')
      figma.ui.postMessage({
        type: 'watch-zone-ready',
        zoneType: 'ui',
        name: safeNodeName(zone, '@scalably/ui'),
        id: isNodeAlive(zone) ? zone.id : null
      })
      return
    }

    if (msg.type === 'create-screens-zone') {
      const zone = await createWatchZoneOnPage('screens')
      figma.ui.postMessage({
        type: 'watch-zone-ready',
        zoneType: 'screens',
        name: safeNodeName(zone, 'Lab Screens'),
        id: isNodeAlive(zone) ? zone.id : null
      })
      return
    }

    if (msg.type === 'check-workspace') {
      const found = await collectWatchWorkspaceNodes()
      const nodes = (found.nodes || []).filter(isNodeAlive)
      const sig = buildWorkspaceSignature(nodes)
      if (!nodes.length && !lastWorkspaceSig) return
      if (sig === lastWorkspaceSig) return
      const activeIds = {}
      for (let k = 0; k < nodes.length; k++) {
        activeIds[nodes[k].id] = true
      }
      for (const cachedId in workspaceItemCache) {
        if (Object.prototype.hasOwnProperty.call(workspaceItemCache, cachedId) && !activeIds[cachedId]) {
          delete workspaceItemCache[cachedId]
        }
      }
      const fileName = safeNodeName(figma.root, 'Figma File')
      const summaryPageName = found.pageName || safeNodeName(figma.currentPage, 'Current Page')
      const metaById = found.metaById || {}
      const items = []
      const limit = Math.min(nodes.length, 200)
      for (let i = 0; i < limit; i++) {
        const node = nodes[i]
        if (!isNodeAlive(node) || !('exportAsync' in node)) continue
        const nodeId = node.id
        const nodeMeta = metaById[nodeId] || null
        const itemPageName = (nodeMeta && nodeMeta.pageName) || summaryPageName
        const itemZoneName = (nodeMeta && nodeMeta.zoneName) || 'Lab Components'
        try {
          const nsig = buildNodeSignature(node)
          if (!nsig) continue
          const cached = workspaceItemCache[nodeId]
          if (
            cached &&
            cached.sig === nsig &&
            cached.fileName === fileName &&
            cached.pageName === itemPageName &&
            cached.zoneName === itemZoneName
          ) {
            items.push(cached.item)
            continue
          }
          const nodeNameBefore = safeNodeName(node, 'Figma Component')
          const nodeTypeBefore = node.type
          const nodeKeyBefore = nodeTypeBefore === 'COMPONENT' ? node.key : null
          const nodeWBefore = Math.round(node.width || 0)
          const nodeHBefore = Math.round(node.height || 0)
          const svg = await node.exportAsync({ format: 'SVG_STRING' })
          if (!isNodeAlive(node)) {
            delete workspaceItemCache[nodeId]
            continue
          }
          const item = {
            id: fileName + ':ws:' + nodeId,
            figmaNodeId: nodeId,
            name: safeNodeName(node, nodeNameBefore),
            nodeType: nodeTypeBefore,
            key: nodeKeyBefore,
            width: Math.round(node.width || nodeWBefore),
            height: Math.round(node.height || nodeHBefore),
            fileName: fileName,
            pageName: itemPageName,
            zoneName: itemZoneName,
            source: 'workspace',
            svg: svg,
            updatedAt: new Date().toISOString()
          }
          workspaceItemCache[nodeId] = {
            sig: nsig,
            fileName: fileName,
            pageName: itemPageName,
            zoneName: itemZoneName,
            item: item
          }
          items.push(item)
        } catch (nodeErr) {
          if (isNodeMissingError(nodeErr)) {
            delete workspaceItemCache[nodeId]
          } else if (workspaceItemCache[nodeId] && workspaceItemCache[nodeId].item) {
            items.push(workspaceItemCache[nodeId].item)
          }
          continue
        }
      }
      lastWorkspaceSig = buildWorkspaceSignature(nodes.filter(isNodeAlive))
      figma.ui.postMessage({
        type: 'workspace-synced',
        fileName: fileName,
        pageName: summaryPageName,
        zoneCount: found.zoneCount || 0,
        items: items
      })
      return
    }

    if (msg.type === 'check-screen-drops') {
      await ensureScreenDropStateLoaded()
      const found = await collectWatchScreensNodes()
      const nodes = (found.nodes || []).filter(isNodeAlive)
      const now = Date.now()
      const fileName = safeNodeName(figma.root, 'Figma File')
      const pageName = found.pageName || safeNodeName(figma.currentPage, 'Current Page')
      const limit = Math.min(nodes.length, 10)
      for (let i = 0; i < limit; i++) {
        const node = nodes[i]
        if (!isNodeAlive(node) || !('exportAsync' in node)) continue
        const nodeId = node.id
        try {
          const nsig = buildNodeSignature(node) + '|' + buildDeepTextHash(node, { count: 0 })
          if (!nsig || nsig === '|') continue
          if (screenDropState.lastSigById[nodeId] !== nsig) {
            screenDropState.lastSigById[nodeId] = nsig
            screenDropState.lastChangeAtById[nodeId] = now
            continue
          }
          if (
            screenDropState.exportedSigById[nodeId] !== nsig &&
            now - (screenDropState.lastChangeAtById[nodeId] || now) >= 4000
          ) {
            await saveScreenDropSig(nodeId, nsig)
            if (!isNodeAlive(node)) continue
            const screenNameBefore = safeNodeName(node, 'Figma Screen')
            const screenWBefore = Math.round(node.width || 0)
            const screenHBefore = Math.round(node.height || 0)
            const pngBytes = await node.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 1 } })
            if (!isNodeAlive(node)) continue
            const pngBase64 = figma.base64Encode(pngBytes)
            const tree = extractScreenTreeSummary(node, 0, { count: 0 })
            if (!isNodeAlive(node)) continue
            figma.ui.postMessage({
              type: 'screen-drop-ready',
              screen: {
                id: nodeId,
                name: safeNodeName(node, screenNameBefore),
                width: Math.round(node.width || screenWBefore),
                height: Math.round(node.height || screenHBefore),
                fileName: fileName,
                pageName: pageName,
                sig: nsig,
                pngBase64: pngBase64,
                tree: tree
              }
            })
            break
          }
        } catch (nodeErr) {
          if (isNodeMissingError(nodeErr)) {
            delete screenDropState.lastSigById[nodeId]
            delete screenDropState.lastChangeAtById[nodeId]
            continue
          }
          throw nodeErr
        }
      }
      return
    }

    if (msg.type === 'check-component-drops') {
      const found = await collectWatchWorkspaceNodes()
      const nodes = (found.nodes || []).filter(isNodeAlive)
      const now = Date.now()
      const fileName = safeNodeName(figma.root, 'Figma File')
      const summaryPageName = found.pageName || safeNodeName(figma.currentPage, 'Lab Components')
      const metaById = found.metaById || {}
      const limit = Math.min(nodes.length, 60)

      if (!componentDropState.baselined) {
        componentDropState.baselined = true
        for (let i = 0; i < limit; i++) {
          const node = nodes[i]
          if (!isNodeAlive(node)) continue
          const ssig = buildStructuralSignature(node, 0, { count: 0 })
          componentDropState.lastSigById[node.id] = ssig
          componentDropState.exportedSigById[node.id] = ssig
        }
        return
      }

      for (let i = 0; i < limit; i++) {
        const node = nodes[i]
        if (!isNodeAlive(node) || !('exportAsync' in node)) continue
        const nodeId = node.id
        const nodeMeta = metaById[nodeId] || null
        const pageName = (nodeMeta && nodeMeta.pageName) || summaryPageName
        try {
          const ssig = buildStructuralSignature(node, 0, { count: 0 })
          if (!ssig) continue
          if (componentDropState.lastSigById[nodeId] !== ssig) {
            componentDropState.lastSigById[nodeId] = ssig
            componentDropState.lastChangeAtById[nodeId] = now
            continue
          }
          if (
            componentDropState.exportedSigById[nodeId] !== ssig &&
            now - (componentDropState.lastChangeAtById[nodeId] || now) >= 4000
          ) {
            componentDropState.exportedSigById[nodeId] = ssig
            const compNameBefore = safeNodeName(node, 'Figma Component')
            const compTypeBefore = node.type
            const compWBefore = Math.round(node.width || 0)
            const compHBefore = Math.round(node.height || 0)
            const pngBytes = await node.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 2 } })
            if (!isNodeAlive(node)) continue
            const pngBase64 = figma.base64Encode(pngBytes)
            const svg = await node.exportAsync({ format: 'SVG_STRING' })
            if (!isNodeAlive(node)) continue
            const tree = extractScreenTreeSummary(node, 0, { count: 0 })
            const styles = extractNodeStyleProps(node)
            if (!isNodeAlive(node)) continue
            figma.ui.postMessage({
              type: 'component-drop-ready',
              component: {
                id: nodeId,
                name: safeNodeName(node, compNameBefore),
                nodeType: compTypeBefore,
                width: Math.round(node.width || compWBefore),
                height: Math.round(node.height || compHBefore),
                fileName: fileName,
                pageName: pageName,
                sig: ssig,
                pngBase64: pngBase64,
                svg: svg,
                styles: styles,
                tree: tree
              }
            })
            break
          }
        } catch (nodeErr) {
          if (isNodeMissingError(nodeErr)) {
            delete componentDropState.lastSigById[nodeId]
            delete componentDropState.lastChangeAtById[nodeId]
            delete componentDropState.exportedSigById[nodeId]
            continue
          }
          throw nodeErr
        }
      }
      return
    }

    if (msg.type === 'push-selection-to-lab') {
      const sel = (isNodeAlive(figma.currentPage) && Array.isArray(figma.currentPage.selection) ? figma.currentPage.selection : []).filter(isNodeAlive)
      if (!sel.length) {
        figma.ui.postMessage({
          type: 'error',
          message: 'Chọn ít nhất 1 Component hoặc Frame trên Figma trước khi Push.'
        })
        return
      }
      const fileName = safeNodeName(figma.root, 'Figma File')
      const pageName = safeNodeName(figma.currentPage, 'Current Page')
      const items = []
      const limit = Math.min(sel.length, 20)
      for (let i = 0; i < limit; i++) {
        const node = sel[i]
        if (!isNodeAlive(node) || !('exportAsync' in node)) continue
        const nodeId = node.id
        try {
          const nodeNameBefore = safeNodeName(node, 'Figma Component')
          const nodeTypeBefore = node.type
          const nodeKeyBefore = nodeTypeBefore === 'COMPONENT' ? node.key : null
          const nodeWBefore = Math.round(node.width || 0)
          const nodeHBefore = Math.round(node.height || 0)
          const svg = await node.exportAsync({ format: 'SVG_STRING' })
          if (!isNodeAlive(node)) continue
          items.push({
            id: fileName + ':' + nodeId,
            figmaNodeId: nodeId,
            name: safeNodeName(node, nodeNameBefore),
            nodeType: nodeTypeBefore,
            key: nodeKeyBefore,
            width: Math.round(node.width || nodeWBefore),
            height: Math.round(node.height || nodeHBefore),
            fileName: fileName,
            pageName: pageName,
            svg: svg,
            updatedAt: new Date().toISOString()
          })
        } catch (nodeErr) {
          if (isNodeMissingError(nodeErr)) continue
          throw nodeErr
        }
      }
      if (!items.length) {
        figma.ui.postMessage({
          type: 'error',
          message: 'Node đã chọn không hỗ trợ export SVG.'
        })
        return
      }
      figma.ui.postMessage({ type: 'selection-exported', items: items })
      return
    }

    if (msg.type === 'resize-ui') {
      const w = Math.max(120, Math.min(480, Number(msg.width) || 156))
      const h = Math.max(28, Math.min(600, Number(msg.height) || 32))
      figma.ui.resize(w, h)
      return
    }

    if (msg.type === 'close') {
      figma.closePlugin()
    }
  } catch (err) {
    const isBgPoll =
      msg &&
      (msg.type === 'check-workspace' ||
        msg.type === 'check-screen-drops' ||
        msg.type === 'check-component-drops' ||
        msg.type === 'check-tokens')
    if (isBgPoll && isNodeMissingError(err)) {
      return
    }
    const message = err && err.message ? err.message : String(err)
    figma.ui.postMessage({
      type: 'error',
      jobId: msg && msg.jobId ? msg.jobId : null,
      fileName: safeNodeName(figma.root, 'Figma File'),
      pageName: safeNodeName(figma.currentPage, 'Current Page'),
      message: message
    })
  }
}
