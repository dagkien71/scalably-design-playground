import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUp, MoreHorizontal, Trash2, X } from 'lucide-react'
import { Avatar, authorFromProfile, resolveAuthor } from './avatar'
import { elementSelector, type CommentAnchor, type CommentAuthor, type LabComment } from './comments'
import type { LabProfile } from './profile'

interface Draft {
  anchor: CommentAnchor
  text: string
}

function resolvePinPosition(
  root: HTMLElement,
  anchor: CommentAnchor
): { left: number; top: number; orphan?: boolean } {
  if (anchor.type === 'element') {
    try {
      const el = root.querySelector(anchor.selector) as HTMLElement | null
      if (el) {
        const rr = root.getBoundingClientRect()
        const er = el.getBoundingClientRect()
        const scaleX = rr.width / Math.max(root.offsetWidth, 1)
        const scaleY = rr.height / Math.max(root.offsetHeight, 1)
        return {
          left: (er.left - rr.left) / (scaleX || 1) + root.scrollLeft + er.width / (2 * (scaleX || 1)),
          top: (er.top - rr.top) / (scaleY || 1) + root.scrollTop + 4
        }
      }
    } catch {
      /* invalid selector */
    }
    return {
      left: (anchor.xPct / 100) * root.scrollWidth,
      top: (anchor.yPct / 100) * root.scrollHeight,
      orphan: true
    }
  }
  return {
    left: (anchor.xPct / 100) * root.scrollWidth,
    top: (anchor.yPct / 100) * root.scrollHeight
  }
}

/** Content coords (scroll-aware) → viewport fixed pixels. */
function contentToScreen(root: HTMLElement, left: number, top: number) {
  const rr = root.getBoundingClientRect()
  const scaleX = rr.width / Math.max(root.offsetWidth, 1)
  const scaleY = rr.height / Math.max(root.offsetHeight, 1)
  return {
    left: rr.left + (left - root.scrollLeft) * (scaleX || 1),
    top: rr.top + (top - root.scrollTop) * (scaleY || 1)
  }
}

function clampFixedPopover(left: number, top: number, width = 280, height = 120) {
  const maxL = Math.max(8, window.innerWidth - width - 8)
  const maxT = Math.max(8, window.innerHeight - height - 8)
  return {
    left: Math.max(8, Math.min(left, maxL)),
    top: Math.max(8, Math.min(top, maxT))
  }
}

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m}m`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h`
  return `${Math.floor(h / 24)}d`
}

function PinMarker({
  index,
  active,
  orphan,
  onClick
}: {
  index: number
  active?: boolean
  orphan?: boolean
  onClick: (e: React.MouseEvent) => void
}) {
  return (
    <button
      type="button"
      data-comment-ui="1"
      onClick={onClick}
      className="absolute z-[45] -translate-x-1/2 -translate-y-[85%] group"
      style={{
        filter: active
          ? 'drop-shadow(0 4px 10px rgba(124,58,237,0.45))'
          : 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))'
      }}
    >
      <span
        className={`relative flex items-center justify-center w-7 h-7 rounded-full text-[11px] font-bold text-white transition-transform ${
          active ? 'scale-110' : 'group-hover:scale-105'
        }`}
        style={{
          background: orphan ? '#9CA3AF' : active ? '#7C3AED' : '#8B5CF6'
        }}
      >
        {index}
        <span
          className="absolute left-1/2 -translate-x-1/2 -bottom-[5px] w-0 h-0"
          style={{
            borderLeft: '5px solid transparent',
            borderRight: '5px solid transparent',
            borderTop: `6px solid ${orphan ? '#9CA3AF' : active ? '#7C3AED' : '#8B5CF6'}`
          }}
        />
      </span>
    </button>
  )
}

/** Float above artboard overflow / board chrome — fixed screen coords via portal. */
function PopoverCard({
  screenLeft,
  screenTop,
  children,
  width = 280
}: {
  screenLeft: number
  screenTop: number
  children: React.ReactNode
  width?: number
}) {
  const pos = clampFixedPopover(screenLeft, screenTop, width)
  return createPortal(
    <div
      data-comment-ui="1"
      className="fixed z-[10050]"
      style={{ left: pos.left, top: pos.top, width }}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className="absolute -top-[6px] left-4 w-3 h-3 bg-white rotate-45"
        style={{ boxShadow: '-1px -1px 2px rgba(0,0,0,0.04)' }}
      />
      <div
        className="relative rounded-[10px] bg-white text-[#1E1E1E] overflow-hidden"
        style={{
          boxShadow:
            '0 0 0 1px rgba(0,0,0,0.06), 0 8px 24px rgba(0,0,0,0.14), 0 2px 6px rgba(0,0,0,0.06)'
        }}
      >
        {children}
      </div>
    </div>,
    document.body
  )
}

export function CommentOverlay({
  frameId,
  enabled,
  profile,
  comments,
  activeId,
  onSelect,
  onAdd,
  onDelete,
  onFrameSelect,
  /** Board/Focus zoom % — popup + pins keep fixed screen size */
  boardZoom = 100,
  children
}: {
  frameId: string
  enabled: boolean
  profile: LabProfile
  comments: LabComment[]
  activeId: string | null
  onSelect: (id: string | null) => void
  onAdd: (text: string, anchor: CommentAnchor, author: CommentAuthor) => void
  onDelete: (id: string) => void
  onFrameSelect?: () => void
  boardZoom?: number
  children: React.ReactNode
}) {
  // Prefer CSS var set by Board/Focus applyCameraDom so pin inverse-scale
  // updates during zoom without React re-renders (fallback: boardZoom prop).
  const screenScaleCss = `calc(100 / var(--lab-board-zoom, ${Math.max(boardZoom, 5)}))`
  const me = authorFromProfile(profile)
  const rootRef = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [tick, setTick] = useState(0)

  // Leaving comment mode clears on-canvas UI
  useEffect(() => {
    if (!enabled) {
      setDraft(null)
      setMenuOpen(false)
    }
  }, [enabled])

  useEffect(() => {
    setDraft(null)
    setMenuOpen(false)
  }, [frameId])

  useLayoutEffect(() => {
    if (enabled) setTick((t) => t + 1)
  }, [frameId, comments.length, enabled, activeId])

  useEffect(() => {
    const root = rootRef.current
    if (!root || !enabled) return
    const bump = () => setTick((t) => t + 1)
    root.addEventListener('scroll', bump, { passive: true })
    window.addEventListener('resize', bump)
    return () => {
      root.removeEventListener('scroll', bump)
      window.removeEventListener('resize', bump)
    }
  }, [enabled])

  const placeFromEvent = (e: React.MouseEvent) => {
    const root = rootRef.current
    if (!root || !enabled) return
    const target = e.target as HTMLElement | null
    if (target?.closest?.('[data-comment-ui="1"]')) return

    e.preventDefault()
    e.stopPropagation()

    onFrameSelect?.()

    const raw = document.elementFromPoint(e.clientX, e.clientY)
    let hit: HTMLElement | null = null
    if (raw instanceof Element) {
      let n: Element | null = raw
      while (n && n !== root && !(n instanceof HTMLElement)) n = n.parentElement
      if (
        n instanceof HTMLElement &&
        root.contains(n) &&
        n !== root &&
        n.dataset.commentUi !== '1'
      ) {
        hit = n
      }
    }

    const rr = root.getBoundingClientRect()
    const scaleX = rr.width / Math.max(root.offsetWidth, 1)
    const scaleY = rr.height / Math.max(root.offsetHeight, 1)
    const x = (e.clientX - rr.left) / (scaleX || 1) + root.scrollLeft
    const y = (e.clientY - rr.top) / (scaleY || 1) + root.scrollTop
    const xPct = Math.min(100, Math.max(0, (x / Math.max(root.scrollWidth, 1)) * 100))
    const yPct = Math.min(100, Math.max(0, (y / Math.max(root.scrollHeight, 1)) * 100))

    const sel = hit ? elementSelector(hit) : null
    const anchor: CommentAnchor = sel
      ? { type: 'element', selector: sel, xPct, yPct }
      : { type: 'coords', xPct, yPct }

    onSelect(null)
    setMenuOpen(false)
    setDraft({ anchor, text: '' })
  }

  const commitDraft = () => {
    if (!draft || !draft.text.trim()) return
    onAdd(draft.text.trim(), draft.anchor, me)
    setDraft(null)
  }

  const rootEl = rootRef.current
  void tick

  // Only open (unresolved) pins on canvas — like Figma default
  const visibleComments = comments.filter((c) => !c.resolved)
  const pins = enabled
    ? visibleComments.map((c) => {
        const index = comments.findIndex((x) => x.id === c.id) + 1
        const pos = rootEl ? resolvePinPosition(rootEl, c.anchor) : { left: 0, top: 0 }
        return { c, index, pos }
      })
    : []

  const draftPos = enabled && draft && rootEl ? resolvePinPosition(rootEl, draft.anchor) : null
  const active =
    enabled && activeId ? comments.find((c) => c.id === activeId && !c.resolved) || null : null
  const activeIndex = active ? comments.findIndex((c) => c.id === active.id) : -1

  return (
    <div
      ref={rootRef}
      className={`comment-root relative min-h-full ${enabled ? 'cursor-crosshair' : ''}`}
      onClickCapture={enabled ? placeFromEvent : undefined}
    >
      {children}

      {enabled &&
        pins.map(({ c, index, pos }) => (
          <div
            key={c.id}
            className="absolute z-[45]"
            style={{
              left: pos.left,
              top: pos.top,
              transform: `scale(${screenScaleCss})`,
              transformOrigin: '50% 85%'
            }}
          >
            <PinMarker
              index={index}
              active={activeId === c.id}
              orphan={pos.orphan}
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onFrameSelect?.()
                setDraft(null)
                setMenuOpen(false)
                onSelect(activeId === c.id ? null : c.id)
              }}
            />
          </div>
        ))}

      {enabled && draft && draftPos && (
        <div
          className="absolute z-[46]"
          style={{
            left: draftPos.left,
            top: draftPos.top,
            transform: `scale(${screenScaleCss})`,
            transformOrigin: '50% 85%'
          }}
        >
          <PinMarker
            index={comments.length + 1}
            active
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {enabled && draft && draftPos && rootEl && (() => {
        const screen = contentToScreen(rootEl, draftPos.left - 16, draftPos.top + 12)
        return (
        <PopoverCard screenLeft={screen.left} screenTop={screen.top}>
          <div className="flex gap-2.5 p-3">
            <Avatar author={me} size={28} ring />
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold text-[#1E1E1E] mb-0.5">{me.name}</p>
              <textarea
                autoFocus
                rows={2}
                value={draft.text}
                onChange={(e) => setDraft({ ...draft, text: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    commitDraft()
                  }
                  if (e.key === 'Escape') setDraft(null)
                }}
                placeholder="Add a comment…"
                className="w-full resize-none border-0 outline-none bg-transparent text-[13px] leading-snug text-[#1E1E1E] placeholder:text-[#A0A0A0] min-h-[40px]"
              />
              <div className="flex items-center justify-between mt-1">
                <button
                  type="button"
                  className="text-[11px] text-[#8C8C8C] hover:text-[#444] px-1 py-0.5"
                  onClick={() => setDraft(null)}
                >
                  Esc
                </button>
                <button
                  type="button"
                  disabled={!draft.text.trim()}
                  onClick={commitDraft}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white disabled:opacity-35 transition"
                  style={{ background: draft.text.trim() ? `hsl(${me.hue} 62% 48%)` : '#D4D4D4' }}
                  title="Post (Enter)"
                >
                  <ArrowUp className="w-3.5 h-3.5" strokeWidth={2.5} />
                </button>
              </div>
            </div>
          </div>
        </PopoverCard>
        )
      })()}

      {enabled && active && rootEl && (() => {
        const pin = resolvePinPosition(rootEl, active.anchor)
        const screen = contentToScreen(rootEl, pin.left - 16, pin.top + 12)
        return (
        <PopoverCard screenLeft={screen.left} screenTop={screen.top}>
          <div className="flex items-start gap-2.5 p-3 pr-2">
            <Avatar author={resolveAuthor(active.author)} size={28} ring />
            <div className="flex-1 min-w-0 pt-0.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[12px] font-semibold text-[#1E1E1E] truncate">
                  {resolveAuthor(active.author).name}
                </span>
                <span className="text-[11px] text-[#9B9B9B] shrink-0">
                  {relativeTime(active.createdAt)}
                </span>
                <div className="ml-auto relative shrink-0">
                  <button
                    type="button"
                    className="w-6 h-6 rounded flex items-center justify-center text-[#8C8C8C] hover:bg-black/5"
                    onClick={() => setMenuOpen((v) => !v)}
                  >
                    <MoreHorizontal className="w-3.5 h-3.5" />
                  </button>
                  {menuOpen && (
                    <div
                      className="absolute right-0 top-7 z-10 min-w-[120px] rounded-lg bg-white py-1 overflow-hidden"
                      style={{
                        boxShadow:
                          '0 0 0 1px rgba(0,0,0,0.06), 0 8px 20px rgba(0,0,0,0.12)'
                      }}
                    >
                      <button
                        type="button"
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-[12px] text-[#C0392B] hover:bg-black/[0.04]"
                        onClick={() => {
                          onDelete(active.id)
                          setMenuOpen(false)
                        }}
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  className="w-6 h-6 rounded flex items-center justify-center text-[#8C8C8C] hover:bg-black/5 shrink-0"
                  onClick={() => {
                    onSelect(null)
                    setMenuOpen(false)
                  }}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[13px] text-[#2C2C2C] leading-snug mt-1 whitespace-pre-wrap">
                {active.text}
              </p>
              {active.anchor.type === 'element' && (
                <p
                  className="mt-2 text-[10px] font-mono text-[#A3A3A3] truncate"
                  title={active.anchor.selector}
                >
                  #{activeIndex + 1} · {active.anchor.selector}
                </p>
              )}
            </div>
          </div>
        </PopoverCard>
        )
      })()}
    </div>
  )
}
