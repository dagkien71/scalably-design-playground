import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Loader2 } from 'lucide-react'
import { fetchLabStatus } from './generating'
import { fetchPromptLatest } from '../brief/promptHistory'
import { computeElementSpecs, type ElementComputedSpecs } from './elementSpecs'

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
  selectedElement?: ElementComputedSpecs | null
  onSelectElement?: (specs: ElementComputedSpecs | null) => void
  /** Fires after a successful click-copy */
  onCopied?: (payload: string) => void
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

/** Crosshair overlay — click copies screen-scoped selector. */
export function InspectOverlay({
  enabled,
  mode = 'inspect',
  children,
  screen,
  selectedElement,
  onSelectElement,
  onCopied
}: OverlayProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<InspectedElement | null>(null)
  const [flash, setFlash] = useState<InspectedElement | null>(null)
  const [activeElement, setActiveElement] = useState<InspectedElement | null>(null)
  const [loadingTarget, setLoadingTarget] = useState<LoadingElement | null>(null)
  const [boxModelHover, setBoxModelHover] = useState<'margin' | 'border' | 'padding' | 'content' | 'all' | null>(null)

  useEffect(() => {
    const handleBoxModelHover = (e: Event) => {
      const custom = e as CustomEvent<{ layer?: 'margin' | 'border' | 'padding' | 'content' | 'all' | null }>
      setBoxModelHover(custom.detail?.layer ?? null)
    }
    window.addEventListener('scalably-box-model-hover', handleBoxModelHover)
    return () => window.removeEventListener('scalably-box-model-hover', handleBoxModelHover)
  }, [])

  useEffect(() => {
    if (!enabled) {
      setHover(null)
      setFlash(null)
      setActiveElement(null)
    }
  }, [enabled])

  useEffect(() => {
    if (selectedElement === null) {
      setActiveElement(null)
    } else if (selectedElement && activeElement) {
      setActiveElement((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          rect: {
            top: selectedElement.rect.top,
            left: selectedElement.rect.left,
            width: selectedElement.rect.width,
            height: selectedElement.rect.height
          }
        }
      })
    }
  }, [selectedElement])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveElement(null)
        onSelectElement?.(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onSelectElement])

  // Listen strictly for Agent completion (PROMPT_LATEST status=done or LAB_STATUS status=ready)
  useEffect(() => {
    if (!loadingTarget) return

    let cancelled = false

    const checkFinished = async () => {
      if (cancelled) return
      try {
        const [latest, status] = await Promise.all([
          fetchPromptLatest(),
          fetchLabStatus()
        ])
        if (cancelled) return

        // 1. Check if current prompt task was marked done by agent
        const isPromptDone =
          latest &&
          (latest.id === loadingTarget.promptId || !loadingTarget.promptId) &&
          latest.status === 'done'

        // 2. Check if LAB_STATUS was published as ready after this prompt started
        const isStatusReady =
          status &&
          status.status === 'ready' &&
          status.updatedAt &&
          new Date(status.updatedAt).getTime() >= loadingTarget.startedAt - 2000

        if (isPromptDone || isStatusReady) {
          // Agent explicitly confirmed DONE / READY!
          setLoadingTarget((prev) => (prev ? { ...prev, successRevealing: true } : null))
          window.setTimeout(() => {
            if (!cancelled) setLoadingTarget(null)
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
      if (!cancelled) setLoadingTarget(null)
    }, 300000)

    return () => {
      cancelled = true
      window.clearInterval(pollInterval)
      window.clearTimeout(timeout)
      window.removeEventListener('scalably-lab-status-changed', handleStatusEvent)
      window.removeEventListener('scalably-lab-frames-changed', handleStatusEvent)
    }
  }, [loadingTarget])

  // Listen for AI runs initiated from the Inspector sidebar to trigger the in-place shimmer
  useEffect(() => {
    const handleRunAi = (e: Event) => {
      const custom = e as CustomEvent<{ id?: string; selector?: string }>
      if (activeElement && (!custom.detail?.selector || custom.detail.selector === activeElement.selector)) {
        setLoadingTarget({
          selector: activeElement.selector,
          rect: activeElement.rect,
          tag: activeElement.tag,
          startedAt: Date.now(),
          promptId: custom.detail?.id
        })
      }
    }
    window.addEventListener('scalably-element-run-ai', handleRunAi)
    return () => window.removeEventListener('scalably-element-run-ai', handleRunAi)
  }, [activeElement])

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

  return (
    <div
      ref={rootRef}
      className={`inspect-root relative min-h-full ${enabled && mode === 'inspect' ? 'cursor-crosshair' : ''}`}
      onMouseMove={(e) => {
        if (!enabled) return
        if ((e.target as HTMLElement)?.closest('[data-inspect-ui]')) return
        setHover(pickTarget(e))
      }}
      onMouseLeave={() => setHover(null)}
      onClickCapture={(e) => {
        if (!enabled) return
        const targetEl = e.target as HTMLElement | null
        if (targetEl?.closest('[data-inspect-ui]')) {
          // NEVER intercept clicks originating inside inspect UI components (popover, buttons, textarea, chips)
          return
        }
        e.preventDefault()
        e.stopPropagation()
        const root = rootRef.current
        if (!root) return

        let el: Element | null = e.target as Element | null
        while (el && el !== root && !(el instanceof HTMLElement)) el = el.parentElement
        if (!el || el === root || !root.contains(el) || !(el instanceof HTMLElement)) return

        const d = describe(el, root, screen)
        const specs = computeElementSpecs(el, root, screen)
        setActiveElement(d)
        setFlash(d)
        onSelectElement?.(specs)
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(d.copyText).catch(() => null)
        }
        onCopied?.(d.copyText)
        window.setTimeout(() => setFlash(null), 900)
      }}
    >
      {children}

      {/* 1. Persistent Selected Element Highlight (Active while popover is open) */}
      {enabled && activeElement && (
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

          {/* Corner anchor handles (Figma Dev Mode style) */}
          <span className="absolute -top-1 -left-1 w-2 h-2 rounded-xs bg-white border border-emerald-500" />
          <span className="absolute -top-1 -right-1 w-2 h-2 rounded-xs bg-white border border-emerald-500" />
          <span className="absolute -bottom-1 -left-1 w-2 h-2 rounded-xs bg-white border border-emerald-500" />
          <span className="absolute -bottom-1 -right-1 w-2 h-2 rounded-xs bg-white border border-emerald-500" />

          {/* Selected Tag Badge */}
          <span
            data-inspect-ui="1"
            className="absolute -top-5.5 left-0 text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-emerald-600 text-white shadow-sm whitespace-nowrap max-w-[min(420px,70vw)] truncate flex items-center gap-1"
            title={activeElement.copyText}
          >
            <span>&lt;{activeElement.tag}&gt;</span>
            <span className="opacity-60">·</span>
            <span className="tabular-nums opacity-90">{Math.round(activeElement.rect.width)}×{Math.round(activeElement.rect.height)}px</span>
          </span>
        </div>
      )}

      {/* 2. Hover Outline (Pre-selection preview) */}
      {enabled && hover && (!activeElement || hover.selector !== activeElement.selector) && (
        <div
          data-inspect-ui="1"
          className="pointer-events-none absolute z-[40] border border-dashed border-emerald-400 bg-emerald-400/5 transition-all duration-75"
          style={{
            top: hover.rect.top,
            left: hover.rect.left,
            width: Math.max(hover.rect.width, 2),
            height: Math.max(hover.rect.height, 2)
          }}
        >
          <span
            data-inspect-ui="1"
            className="absolute -top-5 left-0 text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/90 text-white whitespace-nowrap max-w-[min(360px,60vw)] truncate"
          >
            &lt;{hover.tag}&gt; {Math.round(hover.rect.width)}×{Math.round(hover.rect.height)}
          </span>
        </div>
      )}

      {/* 3. In-place Item Loading State (AI is updating this selected element) */}
      {loadingTarget && (
        <div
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
                <span>AI updating &lt;{loadingTarget.tag}&gt;…</span>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
