/**
 * Scalably Lab → Figma (Component / Screen)
 *
 * A) kind "scalably-lab-figma-screen"
 *    → Frame from SVG + Instances (auto-create missing Mains on THIS page)
 * B) syncMode "instance" → Instance of existing Main
 * C) else SVG → new Component
 */

/* global figma, __html__ */

figma.showUI(__html__, { width: 320, height: 360, themeColors: true })

const COMPONENT_KIND = 'scalably-lab-figma-component'
const SCREEN_KIND = 'scalably-lab-figma-screen'

const LIBRARY_SPECS = [
  {
    name: 'Scalably / Button / Primary',
    preferId: '6:20',
    kind: 'btn-primary',
    w: 96,
    h: 32,
    label: 'Button'
  },
  {
    name: 'Scalably / Button / Secondary',
    kind: 'btn-secondary',
    w: 96,
    h: 32,
    label: 'Button'
  },
  {
    name: 'Scalably / Input / Text',
    kind: 'input',
    w: 168,
    h: 36,
    label: 'Value'
  },
  {
    name: 'Scalably / Badge / Status',
    kind: 'badge',
    w: 64,
    h: 22,
    label: 'Status'
  },
  {
    name: 'Scalably / Search / Field',
    kind: 'search',
    w: 200,
    h: 36,
    label: 'Search...'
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
  frame.layoutMode = 'NONE'

  if (spec.kind === 'btn-primary') {
    frame.fills = [hexPaint('#36499B')]
    frame.cornerRadius = 6
    addCenteredText(frame, spec.label, '#FFFFFF', 12, 'Medium')
  } else if (spec.kind === 'btn-secondary') {
    frame.fills = [hexPaint('#FFFFFF')]
    frame.strokes = [hexPaint('#E6E8EC')]
    frame.strokeWeight = 1
    frame.cornerRadius = 6
    addCenteredText(frame, spec.label, '#232323', 12, 'Medium')
  } else if (spec.kind === 'badge') {
    frame.fills = [hexPaint('#EEF4FF')]
    frame.cornerRadius = 4
    const t = figma.createText()
    t.fontName = { family: 'Inter', style: 'Medium' }
    t.characters = String(spec.label || 'Status')
    t.fontSize = 11
    t.fills = [hexPaint('#2772F0')]
    frame.appendChild(t)
    const padX = 8
    const padY = 3
    frame.resize(Math.max(24, Math.ceil(t.width + padX * 2)), Math.max(16, Math.ceil(t.height + padY * 2)))
    t.x = padX
    t.y = padY
  } else {
    // input / search
    frame.fills = [hexPaint('#FFFFFF')]
    frame.strokes = [hexPaint('#E6E8EC')]
    frame.strokeWeight = 1
    frame.cornerRadius = 6
    const t = figma.createText()
    t.fontName = { family: 'Inter', style: 'Regular' }
    t.characters = String(spec.label || 'Value')
    t.fontSize = 12
    t.fills = [hexPaint('#777E90')]
    frame.appendChild(t)
    t.x = 12
    t.y = Math.round((frame.height - t.height) / 2)
  }

  return frame
}

/** Find COMPONENT on the current page only (safe during import). */
async function findMainOnCurrentPage(name, preferId) {
  if (preferId) {
    try {
      const byId = await figma.getNodeByIdAsync(String(preferId))
      if (byId && byId.type === 'COMPONENT') return byId
    } catch (e) {
      /* ignore */
    }
  }
  if (!name) return null
  return figma.currentPage.findOne(function (n) {
    return n.type === 'COMPONENT' && n.name === name
  })
}

async function findMainPreferCurrentPage(data) {
  const nodeId = data.componentNodeId && String(data.componentNodeId).trim()
  const name = (data.componentName || data.name || '').trim()

  if (nodeId) {
    try {
      const byId = await figma.getNodeByIdAsync(nodeId)
      if (byId && byId.type === 'COMPONENT') return byId
    } catch (e) {
      /* ignore */
    }
  }

  const local = await findMainOnCurrentPage(name, null)
  if (local) return local

  // Search other pages but ALWAYS restore the starting page
  const startPage = figma.currentPage
  try {
    for (let i = 0; i < figma.root.children.length; i++) {
      const page = figma.root.children[i]
      if (page.type !== 'PAGE' || page.id === startPage.id) continue
      await figma.setCurrentPageAsync(page)
      const found = page.findOne(function (n) {
        return n.type === 'COMPONENT' && n.name === name
      })
      if (found) {
        await figma.setCurrentPageAsync(startPage)
        return found
      }
    }
  } finally {
    if (figma.currentPage.id !== startPage.id) {
      await figma.setCurrentPageAsync(startPage)
    }
  }
  return null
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
  return component
}

const mainCache = Object.create(null)

async function resolveMainOrCreate(slot, createdMains) {
  const name = (slot.componentName || '').trim()
  if (name && mainCache[name]) return mainCache[name]

  let main = null
  try {
    main = await findMainPreferCurrentPage(slot)
  } catch (e) {
    main = null
  }

  if (main) {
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

  if (name) mainCache[name] = main
  if (createdMains && createdMains.indexOf(main.name) < 0) createdMains.push(main.name)
  return main
}

async function applyTextOverride(instance, label) {
  if (!label || typeof label !== 'string') return
  let texts = []
  try {
    texts = instance.findAll(function (n) {
      return n.type === 'TEXT'
    })
  } catch (e) {
    return
  }
  if (!texts.length) return
  const text = texts[0]
  try {
    if (text.fontName === figma.mixed) {
      await loadUiFonts()
    } else {
      await figma.loadFontAsync(text.fontName)
    }
    text.characters = label
  } catch (err) {
    /* ignore override failures */
  }
}

async function placeInstance(main, slot, parent) {
  const instance = main.createInstance()
  try {
    instance.name = String(slot.label || slot.componentName || main.name || 'Lab Instance').slice(0, 64)
  } catch (e) {
    /* ignore */
  }

  parent.appendChild(instance)

  const slotX = Number(slot.x) || 0
  const slotY = Number(slot.y) || 0
  const slotW = Math.max(1, Number(slot.width) || instance.width)
  const slotH = Math.max(1, Number(slot.height) || instance.height)

  try {
    const srcW = Math.max(1, instance.width)
    const srcH = Math.max(1, instance.height)
    const isCompact = srcW <= 280 && srcH <= 80
    const nextW = isCompact ? slotW : Math.max(1, Math.round(srcW * Math.min(1, slotH / srcH)))
    const nextH = isCompact ? slotH : Math.max(1, Math.round(srcH * Math.min(1, slotH / srcH)))
    instance.resize(nextW, nextH)
    instance.x = slotX + Math.max(0, (slotW - nextW) / 2)
    instance.y = slotY + Math.max(0, (slotH - nextH) / 2)
  } catch (err) {
    instance.x = slotX
    instance.y = slotY
  }

  await applyTextOverride(instance, slot.label)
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
  if (!data || (data.kind !== COMPONENT_KIND && data.kind !== SCREEN_KIND)) {
    throw new Error(
      'Payload kind must be "' + COMPONENT_KIND + '" or "' + SCREEN_KIND + '". Got: ' + (data && data.kind)
    )
  }
  if (data.kind === SCREEN_KIND && (!data.svg || typeof data.svg !== 'string')) {
    throw new Error('Screen payload missing svg string')
  }
  return data
}

async function createScreenFromPayload(data) {
  await loadUiFonts()
  for (const k in mainCache) {
    if (Object.prototype.hasOwnProperty.call(mainCache, k)) delete mainCache[k]
  }

  let frame
  try {
    frame = figma.createNodeFromSvg(data.svg)
  } catch (err) {
    throw new Error('SVG import failed: ' + (err && err.message ? err.message : String(err)))
  }
  frame.name = data.name || 'Lab Screen'
  figma.currentPage.appendChild(frame)

  const slots = Array.isArray(data.instances) ? data.instances : []
  const placed = []
  const missing = []
  const createdMains = []
  const errors = []

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i]
    try {
      const main = await resolveMainOrCreate(slot, createdMains)
      if (!main) {
        const key = slot.componentName || slot.componentNodeId || '(unknown)'
        if (missing.indexOf(key) < 0) missing.push(key)
        continue
      }
      const inst = await placeInstance(main, slot, frame)
      placed.push({
        id: inst.id,
        name: inst.name,
        mainId: main.id,
        mainName: main.name,
        label: slot.label || null
      })
    } catch (err) {
      const msg = err && err.message ? err.message : String(err)
      if (errors.indexOf(msg) < 0) errors.push(msg)
    }
  }

  try {
    figma.viewport.scrollAndZoomIntoView([frame])
    figma.currentPage.selection = [frame]
  } catch (e) {
    /* ignore */
  }

  return {
    mode: 'screen',
    name: frame.name,
    id: frame.id,
    width: Math.round(frame.width),
    height: Math.round(frame.height),
    instanceCount: placed.length,
    instances: placed,
    missing: missing,
    createdMains: createdMains,
    errors: errors
  }
}

async function createInstanceFromMain(main, data) {
  const instance = main.createInstance()
  instance.name = data.name || main.name || 'Lab Instance'
  figma.currentPage.appendChild(instance)
  figma.viewport.scrollAndZoomIntoView([instance])
  figma.currentPage.selection = [instance]
  return {
    mode: 'instance',
    name: instance.name,
    id: instance.id,
    mainId: main.id,
    mainName: main.name,
    componentKey: main.key || data.componentKey || null
  }
}

async function createComponentFromPayload(data) {
  await loadUiFonts()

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

  figma.viewport.scrollAndZoomIntoView([resultNode])
  figma.currentPage.selection = [resultNode]

  return {
    mode: mode,
    name: resultNode.name,
    id: resultNode.id,
    key: resultNode.type === 'COMPONENT' ? resultNode.key : null,
    width: Math.round(resultNode.width),
    height: Math.round(resultNode.height)
  }
}

async function ensureLibraryMains() {
  await loadUiFonts()

  let startX = 80
  let startY = 120
  try {
    const primary = await figma.getNodeByIdAsync('6:20')
    if (primary && 'x' in primary) {
      startX = Math.round(primary.x)
      startY = Math.round(primary.y + primary.height + 72)
    }
  } catch (e) {
    /* ignore */
  }

  let title = figma.currentPage.findOne(function (n) {
    return n.type === 'TEXT' && String(n.characters || '').indexOf('LAB SYNC LIBRARY') === 0
  })
  if (!title) {
    title = figma.createText()
    title.fontName = { family: 'Inter', style: 'Medium' }
    title.characters = 'LAB SYNC LIBRARY · 5 MAINS'
    title.fontSize = 14
    title.fills = [hexPaint('#777E90')]
    figma.currentPage.appendChild(title)
  } else {
    try {
      if (title.fontName !== figma.mixed) await figma.loadFontAsync(title.fontName)
      else await loadUiFonts()
      title.characters = 'LAB SYNC LIBRARY · 5 MAINS'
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

    if (!main) {
      main = await createMainFromLibrarySpec(spec)
      main.x = cursorX
      main.y = rowY
      created.push({ id: main.id, name: main.name })
    } else {
      reused.push({ id: main.id, name: main.name })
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
            all.push({ id: main.id, name: main.name })
            continue
          } catch (e) {
            /* ignore */
          }
        }
      }
    }

    all.push({ id: main.id, name: main.name })
    cursorX += Math.round(main.width) + 32
  }

  try {
    figma.viewport.scrollAndZoomIntoView([title])
  } catch (e) {
    /* ignore */
  }

  return {
    created: created,
    reused: reused,
    all: all,
    pageName: figma.currentPage.name,
    titleId: title.id
  }
}

async function listLocalComponents() {
  const pageNodes = figma.currentPage.findAll(function (n) {
    return n.type === 'COMPONENT'
  })
  const rows = []
  for (let i = 0; i < Math.min(pageNodes.length, 80); i++) {
    const node = pageNodes[i]
    rows.push({
      id: node.id,
      name: node.name,
      key: node.key,
      remote: !!node.remote,
      width: Math.round(node.width),
      height: Math.round(node.height)
    })
  }
  return rows
}

figma.ui.onmessage = async function (msg) {
  try {
    if (msg.type === 'import-payload') {
      const data = parsePayload(msg.payload)
      const result = await createComponentFromPayload(data)
      figma.ui.postMessage({ type: 'import-ok', result: result })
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

    if (msg.type === 'close') {
      figma.closePlugin()
    }
  } catch (err) {
    const message = err && err.message ? err.message : String(err)
    figma.ui.postMessage({ type: 'error', message: message })
  }
}
