import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ElementAiChatPopover } from './ElementAiChatPopover'

export interface InspectedElement {
  tag: string
  id: string
  className: string
  text: string
  path: string
  rect: { top: number; left: number; width: number; height: number }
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
  children: React.ReactNode
  /** Current artboard / page context — scoped into clipboard */
  screen?: InspectScreen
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
export function buildScopedCopyText(selector: string, screen?: InspectScreen): string {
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
    selector,
    copyText: buildScopedCopyText(selector, screen)
  }
}

/** Crosshair overlay — click opens in-context AI Chat Popover & copies selector. */
export function InspectOverlay({ enabled, children, screen, onCopied }: OverlayProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<InspectedElement | null>(null)
  const [flash, setFlash] = useState<InspectedElement | null>(null)
  const [chatTarget, setChatTarget] = useState<InspectedElement | null>(null)

  useEffect(() => {
    if (!enabled) {
      setHover(null)
      setFlash(null)
      setChatTarget(null)
    }
  }, [enabled])

  const pickTarget = useCallback(
    (e: React.MouseEvent) => {
      const root = rootRef.current
      if (!root || !enabled) return null
      const raw = document.elementFromPoint(e.clientX, e.clientY)
      if (!raw) return null
      let el: Element | null = raw
      while (el && el !== root && !(el instanceof HTMLElement)) el = el.parentElement
      if (!el || el === root || !root.contains(el) || !(el instanceof HTMLElement)) return null
      if (el.dataset.inspectUi === '1' || el.closest?.('[data-inspect-ui="1"]')) return null
      return describe(el, root, screen)
    },
    [enabled, screen]
  )

  const activeBox = chatTarget || flash || hover

  return (
    <div
      ref={rootRef}
      className={`inspect-root relative min-h-full ${enabled ? 'cursor-crosshair' : ''}`}
      onMouseMove={(e) => {
        if (!enabled || chatTarget) return
        setHover(pickTarget(e))
      }}
      onMouseLeave={() => {
        if (!chatTarget) setHover(null)
      }}
      onClickCapture={(e) => {
        if (!enabled) return
        const targetEl = e.target as HTMLElement | null
        if (targetEl?.dataset.inspectUi === '1' || targetEl?.closest?.('[data-inspect-ui="1"]')) {
          return
        }

        e.preventDefault()
        e.stopPropagation()
        const d = pickTarget(e)
        if (!d) return
        setFlash(d)
        setChatTarget(d)
        void navigator.clipboard.writeText(d.copyText).then(() => {
          onCopied?.(d.copyText)
        })
        window.setTimeout(() => setFlash(null), 900)
      }}
    >
      {children}

      {/* Element Highlight Box */}
      {enabled && activeBox && (
        <div
          data-inspect-ui="1"
          className={`pointer-events-none absolute z-[40] border-2 transition-colors ${
            chatTarget
              ? 'border-[#36499B] bg-[#36499B]/15 ring-2 ring-[#36499B]/30'
              : flash
                ? 'border-emerald-300 bg-emerald-400/20'
                : 'border-emerald-400 bg-emerald-400/10'
          }`}
          style={{
            top: activeBox.rect.top,
            left: activeBox.rect.left,
            width: Math.max(activeBox.rect.width, 2),
            height: Math.max(activeBox.rect.height, 2)
          }}
        >
          <span
            data-inspect-ui="1"
            className={`absolute -top-5 left-0 text-[10px] font-medium px-1.5 py-0.5 rounded whitespace-nowrap max-w-[min(420px,70vw)] truncate shadow-xs ${
              chatTarget
                ? 'bg-[#36499B] text-white'
                : 'bg-emerald-500 text-black'
            }`}
            title={activeBox.copyText}
          >
            {chatTarget
              ? `Prompting: ${activeBox.selector}`
              : flash
                ? `Copied ${activeBox.copyText}`
                : activeBox.copyText}
          </span>
        </div>
      )}

      {/* Floating In-Context AI Chat Popover right next to element */}
      {enabled && chatTarget && (
        <ElementAiChatPopover
          target={chatTarget}
          screen={screen}
          onClose={() => setChatTarget(null)}
          onPromptSent={(fullPrompt) => {
            onCopied?.(`AI Prompt Dispatched: ${activeBox?.selector}`)
          }}
        />
      )}
    </div>
  )
}
