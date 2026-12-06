/**
 * Figma-inspired Layers / Structure panel for Design Lab.
 * Left sidebar: hierarchical DOM tree of the active artboard, select + hover → canvas.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Box,
  ChevronDown,
  ChevronRight,
  Component,
  FoldVertical,
  Frame,
  Image as ImageIcon,
  Layers,
  Link2,
  PanelLeftClose,
  Search,
  Square,
  Type,
  FormInput,
  MousePointerClick
} from 'lucide-react'
import { computeElementSpecs, type ElementComputedSpecs } from './elementSpecs'
import { primaryElement, type ElementSelectHandler } from './elementSelection'
import { findLabFrameRootElement } from './exportToFigma'
import { useLabLocale } from './labLocale'
import type { LabFrame } from './types'

export const LAYERS_HOVER_EVENT = 'scalably-layers-hover'
export const LAYERS_OPEN_KEY = 'scalably-lab-layers-open'

export type LayersHoverDetail = {
  domNode: HTMLElement | null
  frameId?: string
}

export function dispatchLayersHover(detail: LayersHoverDetail) {
  window.dispatchEvent(new CustomEvent(LAYERS_HOVER_EVENT, { detail }))
}

export interface DomLayerNode {
  id: string
  el: HTMLElement
  tag: string
  name: string
  kind: LayerKind
  depth: number
  children: DomLayerNode[]
}

type LayerKind =
  | 'frame'
  | 'group'
  | 'text'
  | 'button'
  | 'input'
  | 'link'
  | 'image'
  | 'component'
  | 'section'

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'LINK',
  'META',
  'NOSCRIPT',
  'BR',
  'WBR',
  'TEMPLATE',
  'PATH',
  'DEFS',
  'CLIPPATH',
  'MASK',
  'LINEARGRADIENT',
  'RADIALGRADIENT',
  'STOP',
  'USE',
  'G',
  'TITLE',
  'DESC'
])

const SEMANTIC_TAGS = new Set([
  'HEADER',
  'NAV',
  'MAIN',
  'SECTION',
  'ARTICLE',
  'ASIDE',
  'FOOTER',
  'FORM',
  'TABLE',
  'THEAD',
  'TBODY',
  'TR',
  'UL',
  'OL',
  'LI',
  'DIALOG',
  'FIGURE',
  'FIGCAPTION',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'P',
  'LABEL',
  'BUTTON',
  'A',
  'INPUT',
  'SELECT',
  'TEXTAREA',
  'IMG',
  'VIDEO',
  'PICTURE',
  'SVG',
  'CANVAS'
])

const INTERACTIVE_ROLES = new Set([
  'button',
  'link',
  'tab',
  'checkbox',
  'radio',
  'switch',
  'textbox',
  'combobox',
  'menuitem',
  'option',
  'dialog',
  'listbox',
  'slider',
  'searchbox'
])

function isChrome(el: HTMLElement): boolean {
  if (el.getAttribute('data-inspect-ui')) return true
  if (el.getAttribute('data-export-ignore') === '1') return true
  if (el.getAttribute('data-connect-overlay') === '1') return true
  const cls = typeof el.className === 'string' ? el.className : ''
  if (cls.includes('group/resizer') || cls.includes('group-hover/resizer')) return true
  if (cls.includes('comment-pin') || cls.includes('comment-popover')) return true
  // Transparent click-catchers / absolute chrome overlays inside artboard
  if (
    cls.includes('absolute') &&
    (cls.includes('inset-0') || cls.includes('-bottom-3') || cls.includes('-bottom-5')) &&
    (cls.includes('z-30') || cls.includes('z-[') || cls.includes('cursor-ns-resize') || cls.includes('cursor-pointer'))
  ) {
    return true
  }
  if (cls.includes('pointer-events-none') && cls.includes('absolute') && (cls.includes('border-emerald') || cls.includes('border-dashed'))) {
    return true
  }
  return false
}

function isNoise(el: HTMLElement): boolean {
  if (SKIP_TAGS.has(el.tagName)) return true
  if (isChrome(el)) return true
  if (el.getAttribute('aria-hidden') === 'true' && el.tagName !== 'SVG') return true
  return false
}

function ownText(el: HTMLElement): string {
  let out = ''
  for (const node of el.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      out += node.textContent || ''
    }
  }
  return out.replace(/\s+/g, ' ').trim()
}

function hasMeaningfulClass(el: HTMLElement): boolean {
  return [...el.classList].some(
    (c) =>
      c.startsWith('lab-') ||
      /^(btn|button|card|modal|header|nav|footer|input|badge|tab|toast|panel|sheet)/i.test(c)
  )
}

function isMeaningfulNode(el: HTMLElement): boolean {
  if (isNoise(el)) return false
  // Lab chrome wrappers are not product layers
  if (
    el.classList.contains('design-lab-root') ||
    el.classList.contains('inspect-root') ||
    el.classList.contains('comment-root')
  ) {
    return false
  }
  if (SEMANTIC_TAGS.has(el.tagName)) return true
  const role = (el.getAttribute('role') || '').toLowerCase()
  if (role && INTERACTIVE_ROLES.has(role)) return true
  if (el.id) return true
  if (el.getAttribute('data-name') || el.getAttribute('data-layer') || el.getAttribute('aria-label')) {
    return true
  }
  if (hasMeaningfulClass(el)) return true
  if (ownText(el).length > 0) return true
  // Surface-ish containers: bordered / shadowed panels
  const style = el.getAttribute('class') || ''
  if (
    /\bborder\b/.test(style) &&
    (/\brounded/.test(style) || /\bshadow/.test(style) || /\bbg-white\b/.test(style) || /\bbg-\[#/.test(style))
  ) {
    return true
  }
  // Keep branching structure: containers with several element children
  const kids = [...el.children].filter((c) => c instanceof HTMLElement && !isNoise(c))
  if (kids.length >= 2) return true
  return false
}

/** Drill past Lab chrome wrappers into the real frame component root. */
function findContentRoot(frameRoot: HTMLElement): HTMLElement {
  const inspect =
    (frameRoot.querySelector('.inspect-root') as HTMLElement | null) ||
    (frameRoot.classList.contains('inspect-root') ? frameRoot : null)
  const comment =
    ((inspect || frameRoot).querySelector('.comment-root') as HTMLElement | null) ||
    ((inspect || frameRoot).classList.contains('comment-root') ? inspect || frameRoot : null)

  let host = comment || inspect || frameRoot

  for (let i = 0; i < 8; i++) {
    const kids = [...host.children].filter(
      (c): c is HTMLElement => c instanceof HTMLElement && !isNoise(c)
    )
    if (kids.length !== 1) break
    const only = kids[0]
    if (
      only.classList.contains('inspect-root') ||
      only.classList.contains('comment-root') ||
      only.getAttribute('data-lab-portal') != null ||
      (!isMeaningfulNode(only) && only.children.length > 0)
    ) {
      host = only
      continue
    }
    host = only
    break
  }

  const contentKids = [...host.children].filter(
    (c): c is HTMLElement => c instanceof HTMLElement && !isNoise(c)
  )
  if (
    (host.classList.contains('inspect-root') ||
      host.classList.contains('comment-root') ||
      host.classList.contains('design-lab-root')) &&
    contentKids.length === 1
  ) {
    return contentKids[0]
  }
  return host
}

function layerKind(el: HTMLElement): LayerKind {
  const tag = el.tagName
  if (tag === 'BUTTON' || el.getAttribute('role') === 'button') return 'button'
  if (tag === 'A' || el.getAttribute('role') === 'link') return 'link'
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return 'input'
  if (tag === 'IMG' || tag === 'PICTURE' || tag === 'VIDEO' || tag === 'SVG' || tag === 'CANVAS') {
    return 'image'
  }
  if (/^H[1-6]$/.test(tag) || tag === 'P' || tag === 'SPAN' || tag === 'LABEL') {
    if (ownText(el) || (el.innerText || '').trim()) return 'text'
  }
  if (tag === 'SECTION' || tag === 'HEADER' || tag === 'NAV' || tag === 'FOOTER' || tag === 'MAIN') {
    return 'section'
  }
  if (hasMeaningfulClass(el) || el.getAttribute('data-component')) return 'component'
  if ([...el.children].length > 0) return 'group'
  return 'group'
}

function classShorthand(el: HTMLElement): string {
  const classes = [...el.classList].filter(Boolean)
  const lab = classes.filter((c) => c.startsWith('lab-'))
  const noise =
    /^(flex|grid|w-|h-|p-|m-|gap-|text-|font-|leading-|tracking-|overflow|relative|absolute|sticky|fixed|inset|min-|max-|items-|justify-|self-|col-|row-|space-|rounded-|border|shadow|bg-|dark:|sm:|md:|lg:|xl:|hover:|focus:|active:|transition|cursor-|pointer-|select-|z-|opacity-|whitespace-|truncate|line-clamp|top-|left-|right-|bottom-|-top|-left|-right|-bottom|antialiased|group|group-hover|no-scrollbar)/
  const pick = (lab.length ? lab : classes).filter((c) => !noise.test(c)).slice(0, 2)
  if (pick.length) return `.${pick.join('.')}`
  const util = classes.filter((c) => /^(rounded-|border-|shadow-|bg-)/.test(c)).slice(0, 1)
  return util.length ? `.${util[0]}` : ''
}

function layerName(el: HTMLElement, kind: LayerKind): string {
  const dataName = el.getAttribute('data-name') || el.getAttribute('data-layer')
  if (dataName) return dataName.trim()

  const aria = el.getAttribute('aria-label')
  if (aria) return aria.trim().slice(0, 48)

  if (el.id && !el.id.startsWith(':')) return `#${el.id}`

  const text = ownText(el) || (el.innerText || '').replace(/\s+/g, ' ').trim()
  const snippet = text.slice(0, 36)
  const tag = el.tagName.toLowerCase()
  const cls = classShorthand(el)

  if (kind === 'button' || kind === 'link') {
    return snippet ? `${tag === 'a' ? 'Link' : 'Button'} “${snippet}${text.length > 36 ? '…' : ''}”` : `Button${cls}`
  }
  if (kind === 'input') {
    const ph = el.getAttribute('placeholder') || el.getAttribute('name') || ''
    return ph ? `Input “${ph.slice(0, 32)}”` : `Input${cls}`
  }
  if (kind === 'image') {
    const alt = el.getAttribute('alt') || ''
    return alt ? `Image “${alt.slice(0, 32)}”` : `Image${cls}`
  }
  if (kind === 'text' && snippet) {
    return `“${snippet}${text.length > 36 ? '…' : ''}”`
  }
  if (kind === 'frame') return 'Frame'
  if (/^h[1-6]$/.test(tag) && snippet) {
    return `${tag.toUpperCase()} “${snippet}${text.length > 36 ? '…' : ''}”`
  }

  const role = el.getAttribute('role')
  if (role) return `${role}${cls ? ` ${cls}` : ''}${snippet ? ` “${snippet}”` : ''}`

  return `${tag}${cls}${snippet && kind !== 'group' ? ` “${snippet}”` : ''}`
}

function buildLayerTree(
  root: HTMLElement,
  frameLabel: string,
  maxNodes = 500
): DomLayerNode {
  let counter = 0
  const walk = (el: HTMLElement, depth: number): DomLayerNode | null => {
    if (counter >= maxNodes) return null
    if (isNoise(el)) return null
    // Never list Lab chrome wrappers as nodes
    if (
      depth > 0 &&
      (el.classList.contains('inspect-root') ||
        el.classList.contains('comment-root') ||
        el.classList.contains('design-lab-root'))
    ) {
      const kids = [...el.children].filter((c): c is HTMLElement => c instanceof HTMLElement)
      const collected: DomLayerNode[] = []
      for (const child of kids) {
        const n = walk(child, depth)
        if (n) collected.push(n)
      }
      if (collected.length === 1) return collected[0]
      if (collected.length === 0) return null
      return {
        id: `layer-${++counter}`,
        el,
        tag: 'frame',
        name: frameLabel,
        kind: 'frame',
        depth,
        children: collected
      }
    }

    const childElements = [...el.children].filter((c): c is HTMLElement => c instanceof HTMLElement)

    // Flatten pure pass-through wrappers (single child, no semantics)
    if (depth > 0 && !isMeaningfulNode(el) && childElements.length === 1) {
      return walk(childElements[0], depth)
    }

    // Skip non-meaningful leaves
    if (depth > 0 && !isMeaningfulNode(el) && childElements.length === 0) {
      return null
    }

    const includeSelf = depth === 0 || isMeaningfulNode(el)
    const kind = depth === 0 ? 'frame' : layerKind(el)
    const id = `layer-${++counter}`
    const children: DomLayerNode[] = []

    for (const child of childElements) {
      if (counter >= maxNodes) break
      const node = walk(child, depth + 1)
      if (node) children.push(node)
    }

    if (!includeSelf) {
      if (children.length === 1) return children[0]
      if (children.length === 0) return null
      return {
        id,
        el,
        tag: el.tagName.toLowerCase(),
        name: layerName(el, 'group'),
        kind: 'group',
        depth,
        children
      }
    }

    return {
      id,
      el,
      tag: el.tagName.toLowerCase(),
      name: depth === 0 ? frameLabel : layerName(el, kind),
      kind,
      depth,
      children
    }
  }

  const body = walk(root, 0)
  if (body) {
    // Ensure top node is labeled as the artboard frame
    if (body.depth === 0) {
      return { ...body, name: frameLabel, kind: 'frame' }
    }
    return {
      id: `layer-${++counter}`,
      el: root,
      tag: 'frame',
      name: frameLabel,
      kind: 'frame',
      depth: 0,
      children: [body]
    }
  }
  return {
    id: 'layer-root',
    el: root,
    tag: 'div',
    name: frameLabel,
    kind: 'frame',
    depth: 0,
    children: []
  }
}

function collectIds(node: DomLayerNode, out: string[] = []): string[] {
  out.push(node.id)
  for (const c of node.children) collectIds(c, out)
  return out
}

/** Depth-first flat list for Shift+click range select (Figma-like). */
function flattenLayers(node: DomLayerNode, out: DomLayerNode[] = []): DomLayerNode[] {
  out.push(node)
  for (const c of node.children) flattenLayers(c, out)
  return out
}

/**
 * Deepest tree path whose node.el is `target` or contains it.
 * Handles flattened wrappers: canvas may select a DOM node that is not
 * listed as its own layer — we highlight the nearest listed ancestor.
 */
function findDeepestPathToEl(
  node: DomLayerNode,
  target: HTMLElement,
  path: string[] = []
): string[] | null {
  if (node.el !== target && !node.el.contains(target)) return null
  const next = [...path, node.id]
  if (node.el === target) return next
  for (const c of node.children) {
    const found = findDeepestPathToEl(c, target, next)
    if (found) return found
  }
  // Target lives under this listed node (via flattened / skipped DOM)
  return next
}

function filterTree(node: DomLayerNode, q: string): DomLayerNode | null {
  const needle = q.trim().toLowerCase()
  if (!needle) return node
  const selfMatch =
    node.name.toLowerCase().includes(needle) ||
    node.tag.toLowerCase().includes(needle) ||
    (node.el.id || '').toLowerCase().includes(needle)
  const kids = node.children
    .map((c) => filterTree(c, needle))
    .filter((c): c is DomLayerNode => !!c)
  if (selfMatch || kids.length) {
    return { ...node, children: selfMatch && !kids.length ? node.children : kids }
  }
  return null
}

function LayerIcon({ kind }: { kind: LayerKind }) {
  const cls = 'w-3.5 h-3.5 shrink-0'
  switch (kind) {
    case 'frame':
      return <Frame className={`${cls} text-[#36499B]`} />
    case 'text':
      return <Type className={`${cls} text-[#777E90]`} />
    case 'button':
      return <MousePointerClick className={`${cls} text-[#36499B]`} />
    case 'input':
      return <FormInput className={`${cls} text-[#2772F0]`} />
    case 'link':
      return <Link2 className={`${cls} text-[#2772F0]`} />
    case 'image':
      return <ImageIcon className={`${cls} text-[#777E90]`} />
    case 'component':
      return <Component className={`${cls} text-[#36499B]`} />
    case 'section':
      return <Box className={`${cls} text-[#777E90]`} />
    default:
      return <Square className={`${cls} text-[#777E90]`} />
  }
}

function LayerRow({
  node,
  depth,
  expanded,
  selectedIds,
  selectedEls,
  primaryId,
  onToggle,
  onSelect,
  onHover
}: {
  node: DomLayerNode
  depth: number
  expanded: Set<string>
  selectedIds: Set<string>
  selectedEls: Set<HTMLElement>
  primaryId: string | null
  onToggle: (id: string) => void
  onSelect: (node: DomLayerNode, e: React.MouseEvent) => void
  onHover: (node: DomLayerNode | null) => void
}) {
  const hasKids = node.children.length > 0
  const isOpen = expanded.has(node.id)
  const isSelected = selectedIds.has(node.id) || selectedEls.has(node.el)
  const isPrimary = isSelected && primaryId === node.id
  const pad = 8 + depth * 12

  return (
    <>
      <div
        role="treeitem"
        data-layer-id={node.id}
        aria-expanded={hasKids ? isOpen : undefined}
        aria-selected={isSelected}
        tabIndex={-1}
        className={`group flex items-center gap-1 h-7 pr-2 rounded-md cursor-pointer select-none transition-colors ${
          isSelected
            ? isPrimary
              ? 'bg-[#36499B]/18 text-[#232323] dark:text-white ring-1 ring-inset ring-[#36499B]/35'
              : 'bg-[#36499B]/10 text-[#232323] dark:text-white'
            : 'hover:bg-[var(--chrome-hover)] text-[var(--chrome-text)]'
        }`}
        style={{ paddingLeft: pad }}
        onMouseDown={(e) => {
          // Shift/Cmd multi-select: block native text highlight on the row
          if (e.shiftKey || e.metaKey || e.ctrlKey) {
            e.preventDefault()
            window.getSelection()?.removeAllRanges()
          }
        }}
        onClick={(e) => {
          e.stopPropagation()
          if (e.shiftKey || e.metaKey || e.ctrlKey) {
            e.preventDefault()
            window.getSelection()?.removeAllRanges()
          }
          onSelect(node, e)
        }}
        onDoubleClick={(e) => {
          e.stopPropagation()
          if (hasKids) onToggle(node.id)
        }}
        onMouseEnter={() => onHover(node)}
        onMouseLeave={() => onHover(null)}
        title={node.name}
      >
        <button
          type="button"
          tabIndex={-1}
          className={`w-4 h-4 flex items-center justify-center rounded-sm shrink-0 ${
            hasKids ? 'hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer' : 'opacity-0 pointer-events-none'
          }`}
          onClick={(e) => {
            e.stopPropagation()
            if (hasKids) onToggle(node.id)
          }}
          aria-label={isOpen ? 'Collapse' : 'Expand'}
        >
          {hasKids ? (
            isOpen ? (
              <ChevronDown className="w-3 h-3 text-[#777E90]" />
            ) : (
              <ChevronRight className="w-3 h-3 text-[#777E90]" />
            )
          ) : (
            <span className="w-3 h-3" />
          )}
        </button>
        <LayerIcon kind={node.kind} />
        <span className="min-w-0 flex-1 truncate text-[12px] font-medium leading-none tracking-tight">
          {node.name}
        </span>
        <span className="shrink-0 text-[10px] font-mono text-[#777E90] opacity-0 group-hover:opacity-100 transition-opacity">
          {node.tag}
        </span>
      </div>
      {hasKids && isOpen
        ? node.children.map((child) => (
            <LayerRow
              key={child.id}
              node={child}
              depth={depth + 1}
              expanded={expanded}
              selectedIds={selectedIds}
              selectedEls={selectedEls}
              primaryId={primaryId}
              onToggle={onToggle}
              onSelect={onSelect}
              onHover={onHover}
            />
          ))
        : null}
    </>
  )
}

interface Props {
  frame: LabFrame
  selectedElements?: ElementComputedSpecs[]
  /** @deprecated Prefer selectedElements */
  selectedElement?: ElementComputedSpecs | null
  onSelectElement: ElementSelectHandler
  onClose: () => void
  /** Bump when canvas may have remounted (view mode / frame change). */
  refreshKey?: string | number
}

export const LayersSidebar = React.memo(function LayersSidebar({
  frame,
  selectedElements: selectedElementsProp,
  selectedElement: selectedElementProp,
  onSelectElement,
  onClose,
  refreshKey
}: Props) {
  const { t } = useLabLocale()
  const selectedElements = useMemo(() => {
    if (selectedElementsProp && selectedElementsProp.length > 0) return selectedElementsProp
    if (selectedElementProp) return [selectedElementProp]
    return [] as ElementComputedSpecs[]
  }, [selectedElementsProp, selectedElementProp])
  const selectedElement = primaryElement(selectedElements)

  const [query, setQuery] = useState('')
  const [tree, setTree] = useState<DomLayerNode | null>(null)
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())
  const listRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const lastScrolledIdRef = useRef<string | null>(null)
  /** Anchor layer id for Shift+click range (last non-shift selection). */
  const rangeAnchorIdRef = useRef<string | null>(null)

  const rebuild = useCallback(() => {
    const root = findLabFrameRootElement(frame.id)
    if (!root) {
      setTree(null)
      return
    }
    const contentRoot = findContentRoot(root)
    const label = `${frame.shortLabel}${frame.version ? ` ${frame.version}` : ''}`
    const next = buildLayerTree(contentRoot, label)
    setTree(next)

    // Default: expand top 2 levels
    const open = new Set<string>()
    const expandDepth = (n: DomLayerNode, d: number) => {
      if (d <= 1) open.add(n.id)
      if (d < 2) n.children.forEach((c) => expandDepth(c, d + 1))
    }
    expandDepth(next, 0)
    setExpanded((prev) => {
      // Keep previously expanded that still exist
      const ids = new Set(collectIds(next))
      const merged = new Set<string>()
      open.forEach((id) => merged.add(id))
      prev.forEach((id) => {
        if (ids.has(id)) merged.add(id)
      })
      return merged
    })
  }, [frame.id, frame.shortLabel, frame.version])

  useEffect(() => {
    rebuild()
    const t1 = window.setTimeout(rebuild, 120)
    const t2 = window.setTimeout(rebuild, 480)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [rebuild, refreshKey, frame.id])

  // Rebuild when DOM mutates inside the frame (HMR / AI updates).
  // Ignore inspect/comment chrome so canvas selection highlight does not flicker the tree.
  useEffect(() => {
    const root = findLabFrameRootElement(frame.id)
    if (!root) return
    let timer: ReturnType<typeof setTimeout> | null = null

    const isIgnorableNode = (n: Node): boolean => {
      if (!(n instanceof HTMLElement)) return n.nodeType !== Node.ELEMENT_NODE
      if (n.getAttribute('data-inspect-ui') || n.closest('[data-inspect-ui]')) return true
      if (n.getAttribute('data-export-ignore') === '1') return true
      if (n.getAttribute('data-connect-overlay') === '1') return true
      return isChrome(n)
    }

    const mo = new MutationObserver((mutations) => {
      const meaningful = mutations.some((m) => {
        if (m.type === 'attributes') {
          const t = m.target
          return t instanceof HTMLElement && !isIgnorableNode(t)
        }
        for (const n of m.addedNodes) {
          if (!isIgnorableNode(n)) return true
        }
        for (const n of m.removedNodes) {
          if (!isIgnorableNode(n)) return true
        }
        return false
      })
      if (!meaningful) return
      if (timer) clearTimeout(timer)
      timer = setTimeout(rebuild, 200)
    })
    mo.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'id', 'aria-label', 'data-name', 'data-layer']
    })
    return () => {
      mo.disconnect()
      if (timer) clearTimeout(timer)
    }
  }, [frame.id, rebuild])

  // Derive selected layer row ids from canvas/Inspector selection (DOM match → deepest listed node)
  const { selectedIds, selectedEls, primaryRowId, selectionPaths } = useMemo(() => {
    const ids = new Set<string>()
    const els = new Set<HTMLElement>()
    const paths: string[][] = []
    if (!tree) return { selectedIds: ids, selectedEls: els, primaryRowId: null as string | null, selectionPaths: paths }

    for (const s of selectedElements) {
      const target = s.domNode
      if (!target || !document.contains(target)) continue
      els.add(target)
      const path = findDeepestPathToEl(tree, target)
      if (path) {
        paths.push(path)
        ids.add(path[path.length - 1]!)
      }
    }

    let primaryRowId: string | null = null
    const primary = selectedElement?.domNode
    if (primary && document.contains(primary)) {
      const path = findDeepestPathToEl(tree, primary)
      primaryRowId = path?.[path.length - 1] ?? null
    }

    return { selectedIds: ids, selectedEls: els, primaryRowId, selectionPaths: paths }
  }, [tree, selectedElements, selectedElement])

  // Expand ancestors so all selected layers are visible in the tree
  useEffect(() => {
    if (selectionPaths.length === 0) return
    setExpanded((prev) => {
      let changed = false
      const next = new Set(prev)
      for (const path of selectionPaths) {
        for (const id of path.slice(0, -1)) {
          if (!next.has(id)) {
            next.add(id)
            changed = true
          }
        }
      }
      return changed ? next : prev
    })
  }, [selectionPaths])

  // Scroll primary layer row into view after expand paints (skip repeat for same id)
  useEffect(() => {
    if (!primaryRowId || !listRef.current) {
      if (!primaryRowId) lastScrolledIdRef.current = null
      return
    }
    if (lastScrolledIdRef.current === primaryRowId) return
    const id = primaryRowId
    const scroll = () => {
      const row = listRef.current?.querySelector(`[data-layer-id="${CSS.escape(id)}"]`)
      if (row instanceof HTMLElement) {
        row.scrollIntoView({ block: 'nearest', inline: 'nearest' })
        lastScrolledIdRef.current = id
      }
    }
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(scroll)
    })
    return () => cancelAnimationFrame(raf)
  }, [primaryRowId, expanded])

  const filtered = useMemo(() => {
    if (!tree) return null
    return filterTree(tree, query)
  }, [tree, query])

  const toggle = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const collapseAll = useCallback(() => {
    if (!tree) return
    setExpanded(new Set([tree.id]))
  }, [tree])

  const resolveRoot = useCallback((el: HTMLElement): HTMLElement => {
    return (
      (el.closest('.inspect-root') as HTMLElement | null) ||
      (el.closest('.design-lab-root') as HTMLElement | null) ||
      el
    )
  }, [])

  const nodeToSpecs = useCallback(
    (node: DomLayerNode): ElementComputedSpecs | null => {
      if (!document.contains(node.el)) return null
      const root = resolveRoot(node.el)
      const screen = {
        id: frame.id,
        label: `${frame.shortLabel}${frame.version ? ` ${frame.version}` : ''}`
      }
      return computeElementSpecs(node.el, root, screen)
    },
    [frame.id, frame.shortLabel, frame.version, resolveRoot]
  )

  const handleSelect = useCallback(
    (node: DomLayerNode, e: React.MouseEvent) => {
      if (!document.contains(node.el)) {
        rebuild()
        return
      }

      const toggle = e.metaKey || e.ctrlKey
      const range = e.shiftKey && !toggle

      if (toggle || range) {
        e.preventDefault()
        window.getSelection()?.removeAllRanges()
      }

      // Shift+click range between anchor and clicked row (tree DFS order)
      if (range && tree && rangeAnchorIdRef.current) {
        const flat = flattenLayers(tree)
        const a = flat.findIndex((n) => n.id === rangeAnchorIdRef.current)
        const b = flat.findIndex((n) => n.id === node.id)
        if (a >= 0 && b >= 0) {
          const [lo, hi] = a < b ? [a, b] : [b, a]
          const slice = flat.slice(lo, hi + 1)
          const specsList: ElementComputedSpecs[] = []
          for (const n of slice) {
            const s = nodeToSpecs(n)
            if (s) specsList.push(s)
          }
          if (specsList.length) {
            onSelectElement(specsList)
            try {
              node.el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
            } catch {
              /* ignore */
            }
            return
          }
        }
      }

      const specs = nodeToSpecs(node)
      if (!specs) {
        rebuild()
        return
      }

      if (toggle) {
        onSelectElement(specs, { toggle: true })
        // Keep range anchor on toggle (Figma-like)
        if (!rangeAnchorIdRef.current) rangeAnchorIdRef.current = node.id
      } else {
        onSelectElement(specs)
        rangeAnchorIdRef.current = node.id
      }

      try {
        node.el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
      } catch {
        /* ignore */
      }
    },
    [nodeToSpecs, onSelectElement, rebuild, tree]
  )

  // Keep range anchor in sync when selection comes from canvas
  useEffect(() => {
    if (primaryRowId) {
      // Only set if we don't already have an anchor, or single-select replace
      if (selectedElements.length <= 1) {
        rangeAnchorIdRef.current = primaryRowId
      }
    } else if (selectedElements.length === 0) {
      rangeAnchorIdRef.current = null
    }
  }, [primaryRowId, selectedElements.length])

  const handleHover = useCallback(
    (node: DomLayerNode | null) => {
      dispatchLayersHover({
        domNode: node && document.contains(node.el) ? node.el : null,
        frameId: frame.id
      })
    },
    [frame.id]
  )

  useEffect(() => {
    return () => dispatchLayersHover({ domNode: null })
  }, [])

  // Keyboard: / focuses search; Escape clears hover
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && !e.metaKey && !e.ctrlKey) {
        const tag = (document.activeElement?.tagName || '').toLowerCase()
        if (tag === 'input' || tag === 'textarea') return
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const title = t({ en: 'Layers', ja: 'レイヤー', vi: 'Layers' })
  const emptyLabel = t({
    en: 'No frame content yet. Select an artboard on the canvas.',
    ja: 'フレームの内容がありません。キャンバスでアートボードを選択してください。',
    vi: 'Chưa có nội dung khung. Hãy chọn một màn hình trên canvas.'
  })
  const searchPlaceholder = t({ en: 'Search layers', ja: 'レイヤーを検索', vi: 'Tìm layer...' })
  const collapseLabel = t({ en: 'Collapse layers', ja: 'すべて折りたたむ', vi: 'Thu gọn tất cả' })

  return (
    <aside
      className="w-[240px] sm:w-[260px] h-full border-r flex flex-col shrink-0 select-none overflow-hidden text-xs"
      style={{
        borderColor: 'var(--chrome-border)',
        backgroundColor: 'var(--chrome-panel, #ffffff)',
        color: 'var(--chrome-text)'
      }}
      data-demo="layers-sidebar"
      onMouseLeave={() => dispatchLayersHover({ domNode: null })}
    >
      {/* Header */}
      <div
        className="h-10 px-3 border-b flex items-center justify-between shrink-0"
        style={{ borderColor: 'var(--chrome-border)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Layers className="w-3.5 h-3.5 text-[#36499B] shrink-0" />
          <span className="font-semibold text-[12px] tracking-tight truncate">{title}</span>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded-sm font-mono border shrink-0"
            style={{
              backgroundColor: 'var(--chrome-bg)',
              borderColor: 'var(--chrome-border)',
              color: 'var(--chrome-text-2)'
            }}
          >
            {frame.shortLabel}
          </span>
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={collapseAll}
            className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            style={{ color: 'var(--chrome-text-2)' }}
            title={collapseLabel}
          >
            <FoldVertical className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            style={{ color: 'var(--chrome-text-2)' }}
            title={t({ en: 'Close Layers', ja: 'レイヤーを閉じる', vi: 'Đóng Layers' })}
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="px-2.5 py-2 border-b shrink-0" style={{ borderColor: 'var(--chrome-border-soft)' }}>
        <label className="flex items-center gap-1.5 h-7 px-2 rounded-md border bg-[var(--chrome-input-bg,#fff)]"
          style={{ borderColor: 'var(--chrome-input-border, #E6E8EC)' }}
        >
          <Search className="w-3.5 h-3.5 text-[#777E90] shrink-0" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="flex-1 min-w-0 bg-transparent outline-none text-[12px] text-[var(--chrome-input-text,#232323)] placeholder:text-[#777E90]"
          />
        </label>
      </div>

      {/* Tree */}
      <div
        ref={listRef}
        role="tree"
        aria-label={title}
        className="flex-1 overflow-y-auto overflow-x-auto py-1.5 px-1"
      >
        {!filtered ? (
          <div className="px-3 py-8 text-center text-[12px] leading-relaxed text-[#777E90]">
            {emptyLabel}
          </div>
        ) : (
          <LayerRow
            node={filtered}
            depth={0}
            expanded={expanded}
            selectedIds={selectedIds}
            selectedEls={selectedEls}
            primaryId={primaryRowId}
            onToggle={toggle}
            onSelect={handleSelect}
            onHover={handleHover}
          />
        )}
      </div>
    </aside>
  )
})

/** Thin Figma-style rail when Layers panel is collapsed */
export function LayersRail({ onOpen, label }: { onOpen: () => void; label: string }) {
  return (
    <button
      type="button"
      className="lab-chrome-panel shrink-0 w-10 flex flex-col items-center justify-center gap-1.5 self-stretch text-[10px] font-semibold hover:opacity-90 cursor-pointer"
      style={{ color: 'var(--chrome-text)', borderRight: '1px solid var(--chrome-border-soft)' }}
      title={label}
      onClick={onOpen}
      data-demo="layers-rail"
    >
      <Layers className="w-3.5 h-3.5 text-[#36499B]" />
      <span
        className="writing-mode-vertical"
        style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
      >
        {label}
      </span>
    </button>
  )
}
