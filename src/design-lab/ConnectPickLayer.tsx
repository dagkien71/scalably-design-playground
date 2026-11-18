import React, { useCallback, useEffect, useRef, useState } from 'react'
import { buildElementAnchor, type FlowElementAnchor } from './connectors'

interface Props {
  enabled: boolean
  frameId: string
  isSource: boolean
  children: React.ReactNode
  onPick: (anchor: FlowElementAnchor) => void
}

function pickTarget(start: EventTarget | null, root: HTMLElement): HTMLElement | null {
  let node: Element | null = start instanceof Element ? start : null
  while (node && node !== root) {
    if (node instanceof HTMLElement) {
      const tag = node.tagName
      if (
        tag === 'BUTTON' ||
        tag === 'A' ||
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        tag === 'LABEL' ||
        node.getAttribute('role') === 'button' ||
        node.getAttribute('role') === 'tab' ||
        node.getAttribute('role') === 'link' ||
        node.dataset.connectPick === '1'
      ) {
        return node
      }
    }
    node = node.parentElement
  }
  node = start instanceof Element ? start : null
  while (node && node !== root) {
    if (node instanceof HTMLElement) {
      const tag = node.tagName
      if (tag === 'SVG' || tag === 'PATH' || tag === 'IMG') return node
      if ((node.innerText || '').trim().length > 0 && node.childElementCount <= 4) return node
    }
    node = node.parentElement
  }
  return start instanceof HTMLElement && start !== root ? start : null
}

/** Hover + click to pick a UI element inside an artboard (Connect tool). */
export function ConnectPickLayer({ enabled, frameId, isSource, children, onPick }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<{
    top: number
    left: number
    width: number
    height: number
  } | null>(null)

  useEffect(() => {
    if (!enabled) setHover(null)
  }, [enabled])

  const getRoot = useCallback(() => {
    return (wrapRef.current?.closest('.design-lab-root') as HTMLElement | null) || wrapRef.current
  }, [])

  const syncHover = useCallback(
    (el: HTMLElement | null) => {
      const root = getRoot()
      if (!root || !el) {
        setHover(null)
        return
      }
      const rr = root.getBoundingClientRect()
      const r = el.getBoundingClientRect()
      setHover({
        top: r.top - rr.top + root.scrollTop,
        left: r.left - rr.left + root.scrollLeft,
        width: Math.max(r.width, 4),
        height: Math.max(r.height, 4)
      })
    },
    [getRoot]
  )

  if (!enabled) return <>{children}</>

  return (
    <div
      ref={wrapRef}
      className="relative min-h-full"
      onPointerMove={(e) => {
        const root = getRoot()
        if (!root) return
        syncHover(pickTarget(e.target, root))
      }}
      onPointerLeave={() => setHover(null)}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        const root = getRoot()
        if (!root) return
        e.preventDefault()
        e.stopPropagation()
        const el = pickTarget(e.target, root)
        if (!el) return
        onPick(buildElementAnchor(frameId, el, root))
      }}
    >
      {children}
      {hover ? (
        <div
          className="absolute pointer-events-none z-40 rounded-sm"
          style={{
            top: hover.top,
            left: hover.left,
            width: hover.width,
            height: hover.height,
            outline: `2px solid ${isSource ? '#8B5CF6' : 'var(--chrome-brand, #36499B)'}`,
            outlineOffset: 2,
            background: isSource ? 'rgba(139,92,246,0.12)' : 'rgba(54,73,155,0.10)'
          }}
        />
      ) : null}
    </div>
  )
}
