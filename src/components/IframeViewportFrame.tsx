import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/**
 * Renders cloned Web UI HTML inside an isolated same-origin iframe locked to exact device width
 * (390px Mobile / 768px Tablet) so CSS @media queries (sm:/md:/lg:/xl:) and fixed layout rules
 * evaluate against the true target viewport rather than the host browser's desktop width.
 */
export function IframeViewportFrame({
  width,
  minHeight = 844,
  title = 'Viewport Preview',
  children
}: {
  width: number
  minHeight?: number
  title?: string
  children: React.ReactNode
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [mountNode, setMountNode] = useState<HTMLElement | null>(null)
  const [frameHeight, setFrameHeight] = useState<number>(minHeight)

  useEffect(() => {
    setFrameHeight(minHeight)
  }, [width, minHeight])

  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe) return
    const doc = iframe.contentDocument
    if (!doc) return

    doc.documentElement.className = document.documentElement.className
    doc.documentElement.style.margin = '0'
    doc.body.className = document.body.className
    doc.body.style.margin = '0'
    doc.body.style.background = '#ffffff'
    doc.body.style.overflowX = 'hidden'

    const syncHeadStyles = () => {
      const parentNodes = Array.from(
        document.head.querySelectorAll('link[rel="stylesheet"], style')
      )
      // Remove previously synced head nodes before re-applying so HMR edits reflect cleanly
      doc.head.querySelectorAll('[data-iframe-head-sync="1"]').forEach((n) => n.remove())
      for (const node of parentNodes) {
        if (node.tagName === 'LINK') {
          const orig = node as HTMLLinkElement
          if (!orig.href) continue
          const clone = doc.createElement('link')
          clone.rel = 'stylesheet'
          clone.href = orig.href
          clone.setAttribute('data-iframe-head-sync', '1')
          doc.head.appendChild(clone)
        } else if (node.tagName === 'STYLE') {
          const clone = doc.createElement('style')
          clone.textContent = node.textContent || ''
          clone.setAttribute('data-iframe-head-sync', '1')
          doc.head.appendChild(clone)
        }
      }
    }

    syncHeadStyles()

    const headObserver = new MutationObserver(() => {
      syncHeadStyles()
    })
    headObserver.observe(document.head, {
      childList: true,
      characterData: true,
      subtree: true
    })

    let rootEl = doc.getElementById('iframe-portal-root')
    if (!rootEl) {
      rootEl = doc.createElement('div')
      rootEl.id = 'iframe-portal-root'
      doc.body.appendChild(rootEl)
    }
    setMountNode(rootEl)

    const measure = () => {
      const h = Math.max(
        minHeight,
        rootEl?.scrollHeight || 0,
        doc.body.scrollHeight || 0
      )
      setFrameHeight(h)
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(rootEl)
    ro.observe(doc.body)
    doc.addEventListener('load', measure, true)
    const t1 = window.setTimeout(measure, 150)
    const t2 = window.setTimeout(measure, 600)

    return () => {
      headObserver.disconnect()
      ro.disconnect()
      doc.removeEventListener('load', measure, true)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [minHeight])

  return (
    <>
      <iframe
        ref={iframeRef}
        title={title}
        scrolling="no"
        style={{
          width,
          height: frameHeight,
          border: 0,
          display: 'block',
          backgroundColor: '#ffffff'
        }}
      />
      {mountNode ? createPortal(children, mountNode) : null}
    </>
  )
}
