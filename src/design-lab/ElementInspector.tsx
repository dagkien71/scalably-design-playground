import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Check, Loader2, Move, Trash2 } from 'lucide-react'
import { fetchLabStatus } from './generating'
import { fetchPromptLatest } from '../brief/promptHistory'
import { computeElementSpecs, type ElementComputedSpecs } from './elementSpecs'
import { primaryElement, type ElementSelectHandler } from './elementSelection'
import { designHistory } from './historyManager'
import {
  applyScreenOverrides,
  captureOverrideBase,
  detectViewportFromRoot,
  getDeterministicDomPath,
  resolveOverrideRoot,
  saveElementOverride
} from './elementOverrides'

export interface InspectedElement {
  tag: string
  id: string
  className: string
  text: string
  path: string
  rect: { top: number; left: number; width: number; height: number }
  /** Viewport bounding client rect (screen-space pixels) */
  clientRect?: { top: number; left: number; width: number; height: number; right: number; bottom: number }
  /** Direct DOM element reference for live viewport tracking */
  domNode?: HTMLElement
  /** Compact clipboard payload */
  copyText: string
  /** Selector only (no screen prefix) */
  selector: string
}

/** Identifies which Lab frame / screen the inspect ran on */
export interface InspectScreen {
  id: string
  label: string
}

interface OverlayProps {
  enabled: boolean
  mode?: 'inspect' | 'select'
  children: React.ReactNode
  /** Current artboard / page context — scoped into clipboard */
  screen?: InspectScreen
  /** Multi-select set (primary = last). Prefer this over selectedElement. */
  selectedElements?: ElementComputedSpecs[]
  /** @deprecated Prefer selectedElements — kept for single-select call sites */
  selectedElement?: ElementComputedSpecs | null
  onSelectElement?: ElementSelectHandler
}

function cssPath(el: Element): string {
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

/** Prefer #id, else meaningful classes, else short path. */
function buildSelector(el: HTMLElement, path: string): string {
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

/** Scope selector to Lab screen so utility classes don't collide across frames. */
function buildScopedCopyText(selector: string, screen?: InspectScreen): string {
  if (!screen?.id) return selector
  return `screen:${screen.id} (${screen.label}) › ${selector}`
}

function describe(el: HTMLElement, root: HTMLElement, screen?: InspectScreen): InspectedElement {
  const rootRect = root.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  const text = (el.innerText || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 120)
  const className = [...el.classList].join(' ')
  const path = cssPath(el)
  const scaleX = rootRect.width / Math.max(root.offsetWidth, 1)
  const scaleY = rootRect.height / Math.max(root.offsetHeight, 1)
  const selector = buildSelector(el, path)
  return {
    tag: el.tagName.toLowerCase(),
    id: el.id || '',
    className,
    text,
    path,
    rect: {
      top: (r.top - rootRect.top) / (scaleY || 1) + root.scrollTop,
      left: (r.left - rootRect.left) / (scaleX || 1) + root.scrollLeft,
      width: r.width / (scaleX || 1),
      height: r.height / (scaleY || 1)
    },
    clientRect: {
      top: r.top,
      left: r.left,
      width: r.width,
      height: r.height,
      right: r.right,
      bottom: r.bottom
    },
    domNode: el,
    selector,
    copyText: buildScopedCopyText(selector, screen)
  }
}

interface LoadingElement {
  selector: string
  rect: { top: number; left: number; width: number; height: number }
  tag: string
  startedAt: number
  promptId?: string
  successRevealing?: boolean
}

type ElementRunAiDetail = {
  id?: string
  selector?: string
  /** When present, shimmer highlights every matching selected target. */
  selectors?: string[]
}

/** Crosshair overlay — click selects the target element for Inspector. */
export function InspectOverlay({
  enabled,
  mode = 'inspect',
  children,
  screen,
  selectedElements: selectedElementsProp,
  selectedElement: selectedElementProp,
  onSelectElement
}: OverlayProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<InspectedElement | null>(null)
  const [flash, setFlash] = useState<InspectedElement | null>(null)
  const [activeElement, setActiveElement] = useState<InspectedElement | null>(null)
  const [secondaryHighlights, setSecondaryHighlights] = useState<InspectedElement[]>([])
  const [loadingTargets, setLoadingTargets] = useState<LoadingElement[]>([])
  const [boxModelHover, setBoxModelHover] = useState<'margin' | 'border' | 'padding' | 'content' | 'all' | null>(null)

  const selectedElements = useMemo(() => {
    if (selectedElementsProp && selectedElementsProp.length > 0) return selectedElementsProp
    if (selectedElementProp) return [selectedElementProp]
    return [] as ElementComputedSpecs[]
  }, [selectedElementsProp, selectedElementProp])
  const selectedElement = primaryElement(selectedElements)

  useEffect(() => {
    const handleBoxModelHover = (e: Event) => {
      const custom = e as CustomEvent<{ layer?: 'margin' | 'border' | 'padding' | 'content' | 'all' | null }>
      setBoxModelHover(custom.detail?.layer ?? null)
    }
    window.addEventListener('scalably-box-model-hover', handleBoxModelHover)
    return () => window.removeEventListener('scalably-box-model-hover', handleBoxModelHover)
  }, [])

  // Block native browser text selection while inspect/select is active
  // (Shift+click multi-select otherwise paints a blue highlight over the artboard).
  useEffect(() => {
    if (!enabled) return
    const root = rootRef.current
    if (!root) return

    const clearNativeSelection = () => {
      try {
        window.getSelection()?.removeAllRanges()
      } catch {
        /* ignore */
      }
    }

    const onSelectStart = (e: Event) => {
      const t = e.target as HTMLElement | null
      if (t?.closest('[data-inspect-ui]')) return
      e.preventDefault()
      clearNativeSelection()
    }

    const onMouseDown = (e: MouseEvent) => {
      if (e.altKey) return
      const t = e.target as HTMLElement | null
      if (t?.closest('[data-inspect-ui]')) return
      // Shift / meta multi-select: kill selection gesture at mousedown
      if (e.shiftKey || e.metaKey || e.ctrlKey) {
        e.preventDefault()
        clearNativeSelection()
      }
    }

    root.addEventListener('selectstart', onSelectStart)
    root.addEventListener('mousedown', onMouseDown, true)
    return () => {
      root.removeEventListener('selectstart', onSelectStart)
      root.removeEventListener('mousedown', onMouseDown, true)
    }
  }, [enabled])

  // Auto-restore viewport-specific overrides on mount / frame change / artboard resize /
  // HtmlForkFrame remount (ClonedHtmlView reinjects DOM after navigate or Board tool swap).
  useEffect(() => {
    const root = rootRef.current
    if (!root || !screen?.id) return

    let raf = 0
    let timer = 0
    const apply = () => {
      if (rootRef.current && screen?.id) {
        applyScreenOverrides(rootRef.current, screen.id)
      }
    }
    const schedule = () => {
      window.clearTimeout(timer)
      cancelAnimationFrame(raf)
      // Debounce DOM churn from HtmlForkFrame / ClonedHtmlView inject
      timer = window.setTimeout(() => {
        raf = requestAnimationFrame(apply)
      }, 48)
    }

    apply()
    schedule()
    const ro = new ResizeObserver(schedule)
    ro.observe(root)
    // childList only — style/attr writes from apply must not re-trigger
    const mo = new MutationObserver(schedule)
    mo.observe(root, { childList: true, subtree: true })
    window.addEventListener('scalably-overrides-changed', schedule)
    return () => {
      window.clearTimeout(timer)
      cancelAnimationFrame(raf)
      ro.disconnect()
      mo.disconnect()
      window.removeEventListener('scalably-overrides-changed', schedule)
    }
  }, [screen?.id])

  useEffect(() => {
    if (!enabled) {
      // Keep selection highlight if Layers/Inspector still hold a selection;
      // only clear ephemeral canvas hover / flash chrome.
      setHover(null)
      setFlash(null)
      if (selectedElements.length === 0) {
        setActiveElement(null)
        setSecondaryHighlights([])
      }
    }
  }, [enabled, selectedElements.length])

  // Sync canvas highlights from external selection (Layers panel / Inspector edits)
  useEffect(() => {
    const root = rootRef.current
    if (selectedElements.length === 0) {
      setActiveElement(null)
      setSecondaryHighlights([])
      return
    }
    if (!root) return

    const inRoot = selectedElements.filter(
      (s) => s.domNode && root.contains(s.domNode) && document.contains(s.domNode)
    )
    if (inRoot.length === 0) {
      // Selection belongs to another artboard — clear local chrome only
      setActiveElement(null)
      setSecondaryHighlights([])
      return
    }

    const primary = inRoot[inRoot.length - 1]!
    const primaryNode = primary.domNode!
    setActiveElement(describe(primaryNode, root, screen))

    const secondaries: InspectedElement[] = []
    for (const s of inRoot.slice(0, -1)) {
      if (s.domNode) secondaries.push(describe(s.domNode, root, screen))
    }
    setSecondaryHighlights(secondaries)
  }, [selectedElements, screen])

  // Hover highlight driven by Layers sidebar (Figma-like highlight on hover)
  useEffect(() => {
    const handleLayersHover = (e: Event) => {
      const detail = (e as CustomEvent<{ domNode?: HTMLElement | null; frameId?: string }>).detail
      const root = rootRef.current
      const node = detail?.domNode ?? null
      if (!root || !node || !document.contains(node) || !root.contains(node)) {
        setHover(null)
        return
      }
      if (screen?.id && detail?.frameId && detail.frameId !== screen.id) {
        setHover(null)
        return
      }
      setHover(describe(node, root, screen))
    }
    window.addEventListener('scalably-layers-hover', handleLayersHover)
    return () => window.removeEventListener('scalably-layers-hover', handleLayersHover)
  }, [screen])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName || '').toUpperCase()
      const isInput =
        activeTag === 'INPUT' ||
        activeTag === 'TEXTAREA' ||
        activeTag === 'SELECT' ||
        (document.activeElement as HTMLElement)?.isContentEditable

      if (e.key === 'Escape') {
        setActiveElement(null)
        setSecondaryHighlights([])
        onSelectElement?.(null)
      } else if (
        (e.key === 'Delete' || e.key === 'Backspace') &&
        !isInput &&
        selectedElements.length > 0
      ) {
        e.preventDefault()
        e.stopPropagation()
        const root = rootRef.current
        const targets = selectedElements
          .map((s) => s.domNode)
          .filter((n): n is HTMLElement => !!n && document.contains(n))
        for (const node of targets) {
          const prev = node.style.cssText
          node.style.setProperty('display', 'none', 'important')
          designHistory.record(node, prev, node.style.cssText, `Delete <${node.tagName.toLowerCase()}>`)
          if (screen?.id && root) {
            const overrideRoot = resolveOverrideRoot(node, screen.id) || root
            const key = getDeterministicDomPath(node, overrideRoot)
            const vpRoot =
              (node.closest('.design-lab-root') as HTMLElement | null) || overrideRoot
            const vp = detectViewportFromRoot(vpRoot)
            saveElementOverride(screen.id, key, node.style.cssText, vp, node)
          }
        }
        setActiveElement(null)
        setSecondaryHighlights([])
        onSelectElement?.(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeElement, selectedElements, screen?.id, onSelectElement])

  // Sync selection specs when Undo / Redo runs
  useEffect(() => {
    const handleHistorySync = (e: Event) => {
      const detail = (e as CustomEvent).detail
      const root = rootRef.current
      if (!root) return

      if (screen?.id && detail?.node && root) {
        const key = getDeterministicDomPath(detail.node, root)
        const vp = detectViewportFromRoot(root)
        saveElementOverride(
          screen.id,
          key,
          detail.node.style.cssText,
          vp,
          detail.node,
          detail.textContent !== undefined ? { textContent: detail.textContent } : undefined
        )
      }

      if (activeElement?.domNode && (activeElement.domNode === detail.node || !document.contains(activeElement.domNode))) {
        if (!document.contains(activeElement.domNode) || detail.node.style.display === 'none') {
          setActiveElement(null)
          onSelectElement?.(null)
        } else {
          const updatedSpecs = computeElementSpecs(activeElement.domNode, root, screen)
          const updatedDesc = describe(activeElement.domNode, root, screen)
          setActiveElement(updatedDesc)
          onSelectElement?.(updatedSpecs, { update: true })
        }
      } else if (detail.node && document.contains(detail.node) && detail.node.style.display !== 'none') {
        // If an element was restored by Undo, re-select it so designer immediately sees it!
        const updatedSpecs = computeElementSpecs(detail.node, root, screen)
        const updatedDesc = describe(detail.node, root, screen)
        setActiveElement(updatedDesc)
        onSelectElement?.(updatedSpecs, { update: true })
      }
    }
    window.addEventListener('scalably-history-undo', handleHistorySync)
    window.addEventListener('scalably-history-redo', handleHistorySync)
    return () => {
      window.removeEventListener('scalably-history-undo', handleHistorySync)
      window.removeEventListener('scalably-history-redo', handleHistorySync)
    }
  }, [activeElement, screen, onSelectElement])

  // Listen strictly for Agent completion (PROMPT_LATEST status=done or LAB_STATUS status=ready)
  useEffect(() => {
    if (loadingTargets.length === 0) return

    const primaryLoading = loadingTargets[0]
    let cancelled = false

    const checkFinished = async () => {
      if (cancelled || !primaryLoading) return
      try {
        const [latest, status] = await Promise.all([
          fetchPromptLatest(),
          fetchLabStatus()
        ])
        if (cancelled) return

        // 1. Check if current prompt task was marked done by agent
        const isPromptDone =
          latest &&
          (latest.id === primaryLoading.promptId || !primaryLoading.promptId) &&
          latest.status === 'done'

        // 2. Check if LAB_STATUS was published as ready after this prompt started
        const isStatusReady =
          status &&
          status.status === 'ready' &&
          status.updatedAt &&
          new Date(status.updatedAt).getTime() >= primaryLoading.startedAt - 2000

        if (isPromptDone || isStatusReady) {
          // Agent explicitly confirmed DONE / READY!
          setLoadingTargets((prev) => prev.map((t) => ({ ...t, successRevealing: true })))
          window.setTimeout(() => {
            if (!cancelled) setLoadingTargets([])
          }, 900)
        }
      } catch (err) {
        /* ignore polling errors */
      }
    }

    // Active polling: check status every 1.2s while agent is working
    const pollInterval = window.setInterval(checkFinished, 1200)

    // Also trigger check whenever custom status events fire
    const handleStatusEvent = () => {
      void checkFinished()
    }
    window.addEventListener('scalably-lab-status-changed', handleStatusEvent)
    window.addEventListener('scalably-lab-frames-changed', handleStatusEvent)

    // Safety fallback: 5 minutes timeout
    const timeout = window.setTimeout(() => {
      if (!cancelled) setLoadingTargets([])
    }, 300000)

    return () => {
      cancelled = true
      window.clearInterval(pollInterval)
      window.clearTimeout(timeout)
      window.removeEventListener('scalably-lab-status-changed', handleStatusEvent)
      window.removeEventListener('scalably-lab-frames-changed', handleStatusEvent)
    }
  }, [loadingTargets])

  // Listen for AI runs initiated from the Inspector sidebar to trigger the in-place shimmer
  useEffect(() => {
    const handleRunAi = (e: Event) => {
      const custom = e as CustomEvent<ElementRunAiDetail>
      const detail = custom.detail || {}
      const startedAt = Date.now()
      const promptId = detail.id

      const wanted =
        detail.selectors && detail.selectors.length > 0
          ? detail.selectors
          : detail.selector
            ? [detail.selector]
            : []

      // Prefer matching against the current multi-selection set
      const pool: Array<{
        selector: string
        rect: { top: number; left: number; width: number; height: number }
        tag: string
      }> = []

      if (selectedElements.length > 0) {
        for (const el of selectedElements) {
          pool.push({
            selector: el.selector,
            rect: {
              top: el.rect.top,
              left: el.rect.left,
              width: el.rect.width,
              height: el.rect.height
            },
            tag: el.tag
          })
        }
      } else if (activeElement) {
        pool.push({
          selector: activeElement.selector,
          rect: activeElement.rect,
          tag: activeElement.tag
        })
      }

      if (pool.length === 0) return

      let matched =
        wanted.length === 0
          ? pool
          : pool.filter((p) => wanted.includes(p.selector))

      // Fallback: if selector list didn't match (stale), highlight primary / all selected
      if (matched.length === 0) {
        matched = pool
      }

      setLoadingTargets(
        matched.map((m) => ({
          selector: m.selector,
          rect: m.rect,
          tag: m.tag,
          startedAt,
          promptId
        }))
      )
    }
    window.addEventListener('scalably-element-run-ai', handleRunAi)
    return () => window.removeEventListener('scalably-element-run-ai', handleRunAi)
  }, [activeElement, selectedElements])

  const pickTarget = useCallback(
    (e: React.MouseEvent) => {
      const root = rootRef.current
      if (!root || !enabled) return null
      const raw = document.elementFromPoint(e.clientX, e.clientY)
      if (!raw) return null
      let el: Element | null = raw
      while (el && el !== root && !(el instanceof HTMLElement)) el = el.parentElement
      if (!el || el === root || !root.contains(el) || !(el instanceof HTMLElement)) return null
      if (el.dataset.inspectUi === '1') return null
      return describe(el, root, screen)
    },
    [enabled, screen]
  )

  const handleResizeStart = (
    e: React.PointerEvent,
    direction: 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'
  ) => {
    e.stopPropagation()
    e.preventDefault()
    const root = rootRef.current
    const domNode = activeElement?.domNode
    if (!root || !domNode || !activeElement) return

    captureOverrideBase(domNode)

    const rootRect = root.getBoundingClientRect()
    const scaleX = (rootRect.width / Math.max(root.offsetWidth, 1)) || 1
    const scaleY = (rootRect.height / Math.max(root.offsetHeight, 1)) || 1
    const startX = e.clientX
    const startY = e.clientY
    const startW = activeElement.rect.width
    const startH = activeElement.rect.height
    const startCss = domNode.style.cssText

    const onPointerMove = (moveEv: PointerEvent) => {
      const dx = (moveEv.clientX - startX) / scaleX
      const dy = (moveEv.clientY - startY) / scaleY

      let newW = startW
      let newH = startH

      if (direction.includes('e')) {
        newW = Math.max(16, Math.round(startW + dx))
      } else if (direction.includes('w')) {
        newW = Math.max(16, Math.round(startW - dx))
      }

      if (direction.includes('s')) {
        newH = Math.max(16, Math.round(startH + dy))
      } else if (direction.includes('n')) {
        newH = Math.max(16, Math.round(startH - dy))
      }

      if (direction.includes('e') || direction.includes('w')) {
        domNode.style.setProperty('width', `${newW}px`, 'important')
      }
      if (direction.includes('s') || direction.includes('n')) {
        domNode.style.setProperty('height', `${newH}px`, 'important')
      }

      const updatedSpecs = computeElementSpecs(domNode, root, screen)
      const updatedDesc = describe(domNode, root, screen)
      setActiveElement(updatedDesc)
      onSelectElement?.(updatedSpecs, { update: true })
    }

    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      if (domNode.style.cssText !== startCss) {
        designHistory.record(domNode, startCss, domNode.style.cssText, 'Resize element')
        if (screen?.id && root) {
          const key = getDeterministicDomPath(domNode, root)
          const vp = detectViewportFromRoot(root)
          saveElementOverride(screen.id, key, domNode.style.cssText, vp, domNode)
        }
      }
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
  }

  const handleMoveStart = (e: React.PointerEvent) => {
    e.stopPropagation()
    e.preventDefault()
    const root = rootRef.current
    const domNode = activeElement?.domNode
    if (!root || !domNode || !activeElement) return

    // Snapshot pristine style BEFORE position:relative / left / top mutations
    captureOverrideBase(domNode)

    const rootRect = root.getBoundingClientRect()
    const scaleX = (rootRect.width / Math.max(root.offsetWidth, 1)) || 1
    const scaleY = (rootRect.height / Math.max(root.offsetHeight, 1)) || 1
    const startX = e.clientX
    const startY = e.clientY

    const computedPos = window.getComputedStyle(domNode).position
    if (computedPos === 'static') {
      domNode.style.setProperty('position', 'relative', 'important')
    }

    const startLeft = parseFloat(domNode.style.left) || 0
    const startTop = parseFloat(domNode.style.top) || 0
    const startCss = domNode.style.cssText

    const onPointerMove = (moveEv: PointerEvent) => {
      const dx = (moveEv.clientX - startX) / scaleX
      const dy = (moveEv.clientY - startY) / scaleY

      const nextLeft = Math.round(startLeft + dx)
      const nextTop = Math.round(startTop + dy)

      domNode.style.setProperty('left', `${nextLeft}px`, 'important')
      domNode.style.setProperty('top', `${nextTop}px`, 'important')

      const updatedSpecs = computeElementSpecs(domNode, root, screen)
      const updatedDesc = describe(domNode, root, screen)
      setActiveElement(updatedDesc)
      onSelectElement?.(updatedSpecs, { update: true })
    }

    const onPointerUp = () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      if (domNode.style.cssText !== startCss) {
        designHistory.record(domNode, startCss, domNode.style.cssText, 'Move element position')
        if (screen?.id && root) {
          const key = getDeterministicDomPath(domNode, root)
          const vp = detectViewportFromRoot(root)
          saveElementOverride(screen.id, key, domNode.style.cssText, vp, domNode)
        }
      }
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
  }

  return (
    <div
      ref={rootRef}
      className={`inspect-root relative min-h-full ${enabled ? 'select-none' : ''} ${enabled && mode === 'inspect' ? 'cursor-crosshair' : ''}`}
      style={
        enabled
          ? ({
              userSelect: 'none',
              WebkitUserSelect: 'none'
            } as React.CSSProperties)
          : undefined
      }
      onMouseMove={(e) => {
        if (!enabled || e.altKey) {
          if (hover) setHover(null)
          return
        }
        if ((e.target as HTMLElement)?.closest('[data-inspect-ui]')) return
        setHover(pickTarget(e))
      }}
      onMouseLeave={() => setHover(null)}
      onMouseDownCapture={(e) => {
        if (!enabled || e.altKey) return
        const targetEl = e.target as HTMLElement | null
        if (targetEl?.closest('[data-inspect-ui]')) return
        // Kill browser text-selection gesture (esp. Shift+click extend) before it starts
        if (e.shiftKey || e.metaKey || e.ctrlKey) {
          e.preventDefault()
          window.getSelection()?.removeAllRanges()
        }
      }}
      onClickCapture={(e) => {
        if (!enabled || e.altKey) return
        const targetEl = e.target as HTMLElement | null
        if (targetEl?.closest('[data-inspect-ui]')) {
          // NEVER intercept clicks originating inside inspect UI components (popover, buttons, textarea, chips)
          return
        }
        e.preventDefault()
        e.stopPropagation()
        window.getSelection()?.removeAllRanges()
        const root = rootRef.current
        if (!root) return

        const toggle = e.metaKey || e.ctrlKey
        const add = e.shiftKey && !toggle

        let el: Element | null = e.target as Element | null
        while (el && el !== root && !(el instanceof HTMLElement)) el = el.parentElement
        // Empty click on artboard root → clear (unless modifier keep)
        if (!el || el === root || !root.contains(el) || !(el instanceof HTMLElement)) {
          if (!toggle && !add) onSelectElement?.(null)
          return
        }

        const d = describe(el, root, screen)
        const specs = computeElementSpecs(el, root, screen)
        setFlash(d)
        onSelectElement?.(specs, toggle ? { toggle: true } : add ? { add: true } : undefined)
        window.setTimeout(() => setFlash(null), 900)
      }}
    >
      {children}

      {/* Secondary selection outlines (multi-select) */}
      {secondaryHighlights.map((h, i) => (
        <div
          key={`sel-sec-${i}-${h.path}`}
          data-inspect-ui="1"
          className="pointer-events-none absolute z-[44] border-2 border-emerald-500/70 bg-emerald-500/5 shadow-[0_0_0_1px_rgba(255,255,255,0.6)]"
          style={{
            top: h.rect.top,
            left: h.rect.left,
            width: Math.max(h.rect.width, 2),
            height: Math.max(h.rect.height, 2)
          }}
        />
      ))}

      {/* 1. Persistent Selected Element Highlight (also when selected via Layers panel) */}
      {activeElement && (enabled || selectedElements.length > 0) && (
        <div
          data-inspect-ui="1"
          className={`pointer-events-none absolute z-[45] border-2 border-emerald-500 shadow-[0_0_0_1px_rgba(255,255,255,0.8),0_0_14px_rgba(34,188,77,0.35)] transition-all duration-75 ${
            boxModelHover ? 'bg-transparent' : 'bg-emerald-500/10 dark:bg-emerald-500/15'
          }`}
          style={{
            top: activeElement.rect.top,
            left: activeElement.rect.left,
            width: Math.max(activeElement.rect.width, 2),
            height: Math.max(activeElement.rect.height, 2)
          }}
        >
          {/* Figma Dev Mode / Chrome DevTools Box Model Colored Overlays */}
          {boxModelHover && selectedElement && (
            <>
              {/* MARGIN LAYER OVERLAY (Orange / Amber) */}
              {(boxModelHover === 'margin' || boxModelHover === 'all') && (
                <div
                  className="pointer-events-none absolute"
                  style={{
                    top: -selectedElement.margin.top,
                    left: -selectedElement.margin.left,
                    width: activeElement.rect.width + selectedElement.margin.left + selectedElement.margin.right,
                    height: activeElement.rect.height + selectedElement.margin.top + selectedElement.margin.bottom
                  }}
                >
                  {/* Top Margin Strip */}
                  {selectedElement.margin.top > 0 && (
                    <div
                      className="absolute top-0 left-0 right-0 bg-amber-500/35 border-b border-dashed border-amber-600/70"
                      style={{ height: selectedElement.margin.top }}
                    />
                  )}
                  {/* Bottom Margin Strip */}
                  {selectedElement.margin.bottom > 0 && (
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-amber-500/35 border-t border-dashed border-amber-600/70"
                      style={{ height: selectedElement.margin.bottom }}
                    />
                  )}
                  {/* Left Margin Strip */}
                  {selectedElement.margin.left > 0 && (
                    <div
                      className="absolute left-0 bg-amber-500/35 border-r border-dashed border-amber-600/70"
                      style={{
                        top: selectedElement.margin.top,
                        bottom: selectedElement.margin.bottom,
                        width: selectedElement.margin.left
                      }}
                    />
                  )}
                  {/* Right Margin Strip */}
                  {selectedElement.margin.right > 0 && (
                    <div
                      className="absolute right-0 bg-amber-500/35 border-l border-dashed border-amber-600/70"
                      style={{
                        top: selectedElement.margin.top,
                        bottom: selectedElement.margin.bottom,
                        width: selectedElement.margin.right
                      }}
                    />
                  )}
                  {boxModelHover === 'margin' && (
                    <span className="absolute -top-4.5 left-0 text-[8px] font-mono font-semibold px-1 py-0.2 rounded bg-amber-600 text-white shadow-xs">
                      margin: {selectedElement.margin.top}px {selectedElement.margin.right}px {selectedElement.margin.bottom}px {selectedElement.margin.left}px
                    </span>
                  )}
                </div>
              )}

              {/* BORDER LAYER OVERLAY (Yellow / Golden) */}
              {(boxModelHover === 'border' || boxModelHover === 'all') && (
                <div className="pointer-events-none absolute inset-0">
                  {selectedElement.borderWidth.top > 0 && (
                    <div className="absolute top-0 left-0 right-0 bg-yellow-400/40" style={{ height: selectedElement.borderWidth.top }} />
                  )}
                  {selectedElement.borderWidth.bottom > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 bg-yellow-400/40" style={{ height: selectedElement.borderWidth.bottom }} />
                  )}
                  {selectedElement.borderWidth.left > 0 && (
                    <div
                      className="absolute left-0 bg-yellow-400/40"
                      style={{
                        top: selectedElement.borderWidth.top,
                        bottom: selectedElement.borderWidth.bottom,
                        width: selectedElement.borderWidth.left
                      }}
                    />
                  )}
                  {selectedElement.borderWidth.right > 0 && (
                    <div
                      className="absolute right-0 bg-yellow-400/40"
                      style={{
                        top: selectedElement.borderWidth.top,
                        bottom: selectedElement.borderWidth.bottom,
                        width: selectedElement.borderWidth.right
                      }}
                    />
                  )}
                </div>
              )}

              {/* PADDING LAYER OVERLAY (Emerald Green) */}
              {(boxModelHover === 'padding' || boxModelHover === 'all') && (
                <div
                  className="pointer-events-none absolute"
                  style={{
                    top: selectedElement.borderWidth.top,
                    left: selectedElement.borderWidth.left,
                    right: selectedElement.borderWidth.right,
                    bottom: selectedElement.borderWidth.bottom
                  }}
                >
                  {/* Top Padding Strip */}
                  {selectedElement.padding.top > 0 && (
                    <div
                      className="absolute top-0 left-0 right-0 bg-emerald-500/35 border-b border-emerald-600/50"
                      style={{ height: selectedElement.padding.top }}
                    />
                  )}
                  {/* Bottom Padding Strip */}
                  {selectedElement.padding.bottom > 0 && (
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-emerald-500/35 border-t border-emerald-600/50"
                      style={{ height: selectedElement.padding.bottom }}
                    />
                  )}
                  {/* Left Padding Strip */}
                  {selectedElement.padding.left > 0 && (
                    <div
                      className="absolute left-0 bg-emerald-500/35 border-r border-emerald-600/50"
                      style={{
                        top: selectedElement.padding.top,
                        bottom: selectedElement.padding.bottom,
                        width: selectedElement.padding.left
                      }}
                    />
                  )}
                  {/* Right Padding Strip */}
                  {selectedElement.padding.right > 0 && (
                    <div
                      className="absolute right-0 bg-emerald-500/35 border-l border-emerald-600/50"
                      style={{
                        top: selectedElement.padding.top,
                        bottom: selectedElement.padding.bottom,
                        width: selectedElement.padding.right
                      }}
                    />
                  )}
                  {boxModelHover === 'padding' && (
                    <span className="absolute top-1 left-1 text-[8px] font-mono font-semibold px-1 py-0.2 rounded bg-emerald-600 text-white shadow-xs">
                      padding: {selectedElement.padding.top}px {selectedElement.padding.right}px {selectedElement.padding.bottom}px {selectedElement.padding.left}px
                    </span>
                  )}
                </div>
              )}

              {/* CONTENT LAYER OVERLAY (Sky Blue) */}
              {(boxModelHover === 'content' || boxModelHover === 'all') && (
                <div
                  className="pointer-events-none absolute bg-blue-500/30 border border-blue-500/60"
                  style={{
                    top: selectedElement.borderWidth.top + selectedElement.padding.top,
                    left: selectedElement.borderWidth.left + selectedElement.padding.left,
                    width: Math.max(
                      0,
                      activeElement.rect.width -
                        selectedElement.borderWidth.left -
                        selectedElement.borderWidth.right -
                        selectedElement.padding.left -
                        selectedElement.padding.right
                    ),
                    height: Math.max(
                      0,
                      activeElement.rect.height -
                        selectedElement.borderWidth.top -
                        selectedElement.borderWidth.bottom -
                        selectedElement.padding.top -
                        selectedElement.padding.bottom
                    )
                  }}
                >
                  {boxModelHover === 'content' && (
                    <span className="absolute top-1 left-1 text-[8px] font-mono font-semibold px-1 py-0.2 rounded bg-blue-600 text-white shadow-xs">
                      content: {Math.round(selectedElement.contentWidth)}×{Math.round(selectedElement.contentHeight)}
                    </span>
                  )}
                </div>
              )}
            </>
          )}

          {/* Subtle draggable border edge strips (no intrusive UI badges) */}
          <div
            onPointerDown={handleMoveStart}
            className="pointer-events-auto absolute -top-1 inset-x-2 h-2 cursor-move"
            title="Drag border to move element (X / Y)"
          />
          <div
            onPointerDown={handleMoveStart}
            className="pointer-events-auto absolute -bottom-1 inset-x-2 h-2 cursor-move"
            title="Drag border to move element (X / Y)"
          />
          <div
            onPointerDown={handleMoveStart}
            className="pointer-events-auto absolute inset-y-2 -left-1 w-2 cursor-move"
            title="Drag border to move element (X / Y)"
          />
          <div
            onPointerDown={handleMoveStart}
            className="pointer-events-auto absolute inset-y-2 -right-1 w-2 cursor-move"
            title="Drag border to move element (X / Y)"
          />

          {/* 8 Interactive Resize Handles (Figma style) */}
          {/* 4 Corner Handles */}
          <div
            onPointerDown={(e) => handleResizeStart(e, 'nw')}
            className="pointer-events-auto absolute -top-1.5 -left-1.5 w-3 h-3 rounded-xs bg-white border-2 border-emerald-600 shadow-xs cursor-nwse-resize hover:scale-125 transition-transform z-30"
            title="Drag to resize (Top-Left)"
          />
          <div
            onPointerDown={(e) => handleResizeStart(e, 'ne')}
            className="pointer-events-auto absolute -top-1.5 -right-1.5 w-3 h-3 rounded-xs bg-white border-2 border-emerald-600 shadow-xs cursor-nesw-resize hover:scale-125 transition-transform z-30"
            title="Drag to resize (Top-Right)"
          />
          <div
            onPointerDown={(e) => handleResizeStart(e, 'sw')}
            className="pointer-events-auto absolute -bottom-1.5 -left-1.5 w-3 h-3 rounded-xs bg-white border-2 border-emerald-600 shadow-xs cursor-nesw-resize hover:scale-125 transition-transform z-30"
            title="Drag to resize (Bottom-Left)"
          />
          <div
            onPointerDown={(e) => handleResizeStart(e, 'se')}
            className="pointer-events-auto absolute -bottom-1.5 -right-1.5 w-3 h-3 rounded-xs bg-white border-2 border-emerald-600 shadow-xs cursor-nwse-resize hover:scale-125 transition-transform z-30"
            title="Drag to resize (Bottom-Right)"
          />

          {/* 4 Edge Handles */}
          <div
            onPointerDown={(e) => handleResizeStart(e, 'n')}
            className="pointer-events-auto absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-2 rounded-xs bg-white border border-emerald-600 shadow-xs cursor-ns-resize hover:scale-110 transition-transform z-30"
            title="Drag to resize Height (Top)"
          />
          <div
            onPointerDown={(e) => handleResizeStart(e, 's')}
            className="pointer-events-auto absolute -bottom-1 left-1/2 -translate-x-1/2 w-4 h-2 rounded-xs bg-white border border-emerald-600 shadow-xs cursor-ns-resize hover:scale-110 transition-transform z-30"
            title="Drag to resize Height (Bottom)"
          />
          <div
            onPointerDown={(e) => handleResizeStart(e, 'w')}
            className="pointer-events-auto absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-4 rounded-xs bg-white border border-emerald-600 shadow-xs cursor-ew-resize hover:scale-110 transition-transform z-30"
            title="Drag to resize Width (Left)"
          />
          <div
            onPointerDown={(e) => handleResizeStart(e, 'e')}
            className="pointer-events-auto absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-4 rounded-xs bg-white border border-emerald-600 shadow-xs cursor-ew-resize hover:scale-110 transition-transform z-30"
            title="Drag to resize Width (Right)"
          />
        </div>
      )}

      {/* 2. Hover Outline (canvas hover or Layers panel hover) */}
      {(enabled || hover) && hover && (!activeElement || hover.selector !== activeElement.selector) && (
        <div
          data-inspect-ui="1"
          className="pointer-events-none absolute z-[40] border border-dashed border-emerald-400 bg-emerald-400/5 transition-all duration-75"
          style={{
            top: hover.rect.top,
            left: hover.rect.left,
            width: Math.max(hover.rect.width, 2),
            height: Math.max(hover.rect.height, 2)
          }}
        />
      )}

      {/* 3. In-place Item Loading State (AI is updating selected element(s)) */}
      {loadingTargets.map((loadingTarget, idx) => {
        const showBadge = idx === loadingTargets.length - 1 || loadingTargets.length === 1
        return (
          <div
            key={`ai-load-${loadingTarget.selector}-${idx}`}
            data-inspect-ui="1"
            className={`pointer-events-none absolute z-[48] rounded-xl border-2 overflow-hidden backdrop-blur-xs flex items-center justify-center transition-all duration-300 ${
              loadingTarget.successRevealing
                ? 'border-emerald-500 bg-emerald-500/15 opacity-0 scale-102'
                : 'border-[#36499B] bg-white/75 dark:bg-slate-950/75 shadow-lg'
            }`}
            style={{
              top: loadingTarget.rect.top,
              left: loadingTarget.rect.left,
              width: Math.max(loadingTarget.rect.width, 48),
              height: Math.max(loadingTarget.rect.height, 36)
            }}
          >
            {/* Skeleton Shimmer Sweep */}
            {!loadingTarget.successRevealing && (
              <div
                className="absolute inset-0 pointer-events-none opacity-40 animate-pulse"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(54, 73, 155, 0.1) 0%, rgba(39, 114, 240, 0.25) 50%, rgba(54, 73, 155, 0.1) 100%)'
                }}
              />
            )}

            {showBadge ? (
              <div
                className={`relative z-10 flex items-center gap-2 px-3 py-1.5 rounded-full shadow-sm border text-[11px] font-medium whitespace-nowrap transition-transform duration-200 ${
                  loadingTarget.successRevealing
                    ? 'bg-emerald-600 text-white border-emerald-400 scale-105'
                    : 'bg-white dark:bg-slate-800 text-[#36499B] dark:text-blue-300 border-[#36499B]/30'
                }`}
              >
                {loadingTarget.successRevealing ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Updated!</span>
                  </>
                ) : (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#36499B] dark:text-blue-400 shrink-0" />
                    <span>
                      {loadingTargets.length > 1
                        ? `AI updating ${loadingTargets.length}…`
                        : `AI updating <${loadingTarget.tag}>…`}
                    </span>
                  </>
                )}
              </div>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
