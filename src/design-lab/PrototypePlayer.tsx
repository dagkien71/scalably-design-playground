import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Crosshair,
  Laptop,
  Play,
  RotateCcw,
  Smartphone,
  Tablet,
  X
} from 'lucide-react'
import { loadFlowConnectors, LAB_CONNECTORS_CHANGED, type FlowConnector } from './connectors'
import { LAB_FLOW_NAV, type LabFlowNavDetail } from './labFlowNav'
import { LabPortalProvider } from './labPortal'
import { useLabLocale } from './labLocale'
import type { LabFrame } from './types'

type ProtoDevice = 'desktop' | 'tablet' | 'mobile'

const DEVICE_WIDTH: Record<ProtoDevice, number> = {
  desktop: 1280,
  tablet: 768,
  mobile: 390
}

export interface PrototypePlayerProps {
  open: boolean
  initialFrameId: string
  frames: LabFrame[]
  onClose: () => void
}

export function PrototypePlayer({
  open,
  initialFrameId,
  frames,
  onClose
}: PrototypePlayerProps) {
  const { t } = useLabLocale()
  const [history, setHistory] = useState<string[]>([initialFrameId])
  const [histIdx, setHistIdx] = useState(0)
  const [device, setDevice] = useState<ProtoDevice>('desktop')
  const [showHotspots, setShowHotspots] = useState(true)
  const [connectors, setConnectors] = useState<FlowConnector[]>(() => loadFlowConnectors())
  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null)
  const navDirRef = useRef<'forward' | 'back'>('forward')
  const lastFrameRef = useRef<{ id: string; Component: React.ComponentType | null; seq: number }>({
    id: '',
    Component: null,
    seq: 0
  })
  const [enterState, setEnterState] = useState<{ seq: number; dir: 'forward' | 'back' }>({
    seq: 0,
    dir: 'forward'
  })
  const [exitingFrame, setExitingFrame] = useState<{
    id: string
    Component: React.ComponentType
    dir: 'forward' | 'back'
    seq: number
  } | null>(null)
  const exitTimerRef = useRef<number | null>(null)
  const [hotspotRects, setHotspotRects] = useState<
    Array<{ id: string; top: number; left: number; width: number; height: number; toFrameId: string; label?: string }>
  >([])
  const frameRootRef = useRef<HTMLDivElement>(null)

  const currentFrameId = history[histIdx] || initialFrameId
  const currentFrame = useMemo(
    () => frames.find((f) => f.id === currentFrameId) || frames[0],
    [frames, currentFrameId]
  )

  useLayoutEffect(() => {
    if (!open || !currentFrame) {
      lastFrameRef.current = { id: '', Component: null, seq: 0 }
      setExitingFrame(null)
      setEnterState({ seq: 0, dir: 'forward' })
      return
    }
    const prev = lastFrameRef.current
    if (!prev.Component) {
      lastFrameRef.current = { id: currentFrame.id, Component: currentFrame.Component, seq: 0 }
      return
    }
    if (prev.id === currentFrame.id) {
      lastFrameRef.current.Component = currentFrame.Component
      return
    }
    const seq = prev.seq + 1
    const dir = navDirRef.current
    setExitingFrame({
      id: prev.id,
      Component: prev.Component,
      dir,
      seq
    })
    setEnterState({ seq, dir })
    if (exitTimerRef.current != null) window.clearTimeout(exitTimerRef.current)
    exitTimerRef.current = window.setTimeout(() => {
      setExitingFrame((curr) => (curr?.seq === seq ? null : curr))
    }, 350)
    lastFrameRef.current = { id: currentFrame.id, Component: currentFrame.Component, seq }
  }, [open, currentFrame])

  useEffect(() => {
    return () => {
      if (exitTimerRef.current != null) window.clearTimeout(exitTimerRef.current)
    }
  }, [])

  // Reset history when opened
  useEffect(() => {
    if (!open) return
    setHistory([initialFrameId])
    setHistIdx(0)
    setConnectors(loadFlowConnectors())
  }, [open, initialFrameId])

  useEffect(() => {
    const sync = () => setConnectors(loadFlowConnectors())
    window.addEventListener(LAB_CONNECTORS_CHANGED, sync)
    return () => window.removeEventListener(LAB_CONNECTORS_CHANGED, sync)
  }, [])

  // Keyboard Escape & Back/Forward
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const navigateTo = useCallback(
    (targetId: string) => {
      if (!targetId || targetId === currentFrameId) return
      if (!frames.some((f) => f.id === targetId)) return
      navDirRef.current = 'forward'
      setHistory((prev) => [...prev.slice(0, histIdx + 1), targetId])
      setHistIdx((i) => i + 1)
    },
    [currentFrameId, frames, histIdx]
  )

  // Intercept in-frame LAB_FLOW_NAV events inside Prototype Player
  useEffect(() => {
    if (!open) return
    const onFlowNav = (ev: Event) => {
      const detail = (ev as CustomEvent<LabFlowNavDetail>).detail
      if (detail?.frameId) {
        ev.stopPropagation()
        navigateTo(detail.frameId)
      }
    }
    window.addEventListener(LAB_FLOW_NAV, onFlowNav, true)
    return () => window.removeEventListener(LAB_FLOW_NAV, onFlowNav, true)
  }, [open, navigateTo])

  const outgoing = useMemo(
    () => connectors.filter((c) => c.from.frameId === currentFrameId),
    [connectors, currentFrameId]
  )

  // Compute hotspot overlay positions for outgoing connectors
  useEffect(() => {
    if (!open || !showHotspots) {
      setHotspotRects([])
      return
    }
    const compute = () => {
      const root = frameRootRef.current
      if (!root) return
      const rootRect = root.getBoundingClientRect()
      const next: typeof hotspotRects = []
      for (const conn of outgoing) {
        let el: HTMLElement | null = null
        if (conn.from.selector && conn.from.selector !== ':scope') {
          try {
            el = root.querySelector<HTMLElement>(conn.from.selector)
          } catch {
            el = null
          }
        }
        if (el) {
          const r = el.getBoundingClientRect()
          if (r.width > 0 && r.height > 0) {
            next.push({
              id: conn.id,
              top: r.top - rootRect.top,
              left: r.left - rootRect.left,
              width: r.width,
              height: r.height,
              toFrameId: conn.to.frameId,
              label: conn.label || conn.from.hint
            })
            continue
          }
        }
        // Fallback percentage hotspot
        next.push({
          id: conn.id,
          top: (conn.from.yPct / 100) * Math.max(rootRect.height, 400) - 18,
          left: (conn.from.xPct / 100) * Math.max(rootRect.width, 320) - 56,
          width: 112,
          height: 36,
          toFrameId: conn.to.frameId,
          label: conn.label || conn.from.hint
        })
      }
      setHotspotRects(next)
    }
    const t1 = window.setTimeout(compute, 120)
    const t2 = window.setTimeout(compute, 450)
    window.addEventListener('resize', compute)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.removeEventListener('resize', compute)
    }
  }, [open, showHotspots, outgoing, currentFrameId, device])

  const handleStageClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    const root = frameRootRef.current
    if (!root || !outgoing.length) return
    const target = e.target as HTMLElement | null
    if (!target) return
    for (const conn of outgoing) {
      if (!conn.from.selector || conn.from.selector === ':scope') continue
      try {
        const matched = root.querySelector<HTMLElement>(conn.from.selector)
        if (matched && (matched === target || matched.contains(target))) {
          e.preventDefault()
          e.stopPropagation()
          navigateTo(conn.to.frameId)
          return
        }
      } catch {
        /* ignore invalid selector */
      }
    }
  }

  if (!open || !currentFrame) return null

  const ActiveComponent = currentFrame.Component
  const canBack = histIdx > 0
  const canForward = histIdx < history.length - 1
  const targetWidth = DEVICE_WIDTH[device]

  return (
    <div
      className="fixed inset-0 z-[90] flex flex-col bg-[#0B0E17]/95 backdrop-blur-md text-white select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Prototype Player"
    >
      {/* Top Bar */}
      <header className="h-12 px-4 border-b border-white/10 bg-[#111625] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#36499B] text-white text-[10.5px] font-semibold uppercase tracking-wider shrink-0">
            <Play className="w-3 h-3 fill-current" />
            {t({ en: 'Prototype', ja: 'プロトタイプ', vi: 'Prototype' })}
          </span>

          <div className="flex items-center gap-1 ml-1">
            <button
              type="button"
              disabled={!canBack}
              onClick={() => {
                if (!canBack) return
                navDirRef.current = 'back'
                setHistIdx((i) => i - 1)
              }}
              className="p-1.5 rounded-md hover:bg-white/10 disabled:opacity-30 transition cursor-pointer"
              title={t({ en: 'Back', ja: '戻る', vi: 'Quay lại' })}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={!canForward}
              onClick={() => {
                if (!canForward) return
                navDirRef.current = 'forward'
                setHistIdx((i) => i + 1)
              }}
              className="p-1.5 rounded-md hover:bg-white/10 disabled:opacity-30 transition cursor-pointer"
              title={t({ en: 'Forward', ja: '進む', vi: 'Tiến tới' })}
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                navDirRef.current = 'back'
                setHistory([initialFrameId])
                setHistIdx(0)
              }}
              className="p-1.5 rounded-md hover:bg-white/10 transition cursor-pointer"
              title={t({ en: 'Restart flow', ja: '最初から', vi: 'Chạy lại từ đầu' })}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="text-white/20">|</span>

          <select
            value={currentFrame.id}
            onChange={(e) => navigateTo(e.target.value)}
            className="h-7 px-2 rounded-md bg-white/10 border border-white/15 text-xs font-medium text-white outline-none max-w-[240px] cursor-pointer"
          >
            {frames
              .filter((f) => f.group !== 'generating' && !String(f.id).startsWith('gen-'))
              .map((f) => (
                <option key={f.id} value={f.id} className="bg-[#111625] text-white">
                  {f.shortLabel}
                  {f.version ? ` (${f.version})` : ''}
                </option>
              ))}
          </select>
        </div>

        {/* Device & Hotspots */}
        <div className="flex items-center gap-2">
          <div className="flex items-center p-0.5 rounded-lg bg-white/10 border border-white/10">
            {(
              [
                ['desktop', Laptop, '1280px'],
                ['tablet', Tablet, '768px'],
                ['mobile', Smartphone, '390px']
              ] as const
            ).map(([id, Icon, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setDevice(id)}
                className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
                  device === id ? 'bg-[#36499B] text-white' : 'text-white/70 hover:text-white'
                }`}
                title={label}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowHotspots((v) => !v)}
            className={`flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-medium border transition cursor-pointer ${
              showHotspots
                ? 'bg-[#2772F0]/25 border-[#2772F0] text-sky-200'
                : 'bg-white/5 border-white/15 text-white/70 hover:text-white'
            }`}
            title={t({
              en: 'Highlight connected clickable areas',
              ja: '接続されたクリック領域を表示',
              vi: 'Hiện vùng bấm đã nối dây'
            })}
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>
              {t({ en: 'Hotspots', ja: 'ホットスポット', vi: 'Điểm bấm' })} ({outgoing.length})
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1 h-7 px-2.5 rounded-md bg-white/10 hover:bg-white/20 text-xs font-medium transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>{t({ en: 'Close', ja: '閉じる', vi: 'Đóng' })}</span>
          </button>
        </div>
      </header>

      {/* Main Preview Stage */}
      <div className="flex-1 min-h-0 overflow-auto p-6 flex justify-center items-start">
        <div
          className="relative bg-white text-[#232323] rounded-xl shadow-2xl overflow-hidden border border-white/15 shrink-0 transition-all duration-200"
          style={{ width: targetWidth, maxWidth: '100%', minHeight: device === 'mobile' ? 760 : 680 }}
        >
          <LabPortalProvider container={portalEl}>
            <div className="relative w-full min-h-full overflow-x-clip">
              {exitingFrame && (
                <div
                  key={`proto-exit-${exitingFrame.id}-${exitingFrame.seq}`}
                  aria-hidden="true"
                  className={`design-lab-root pointer-events-none select-none absolute inset-x-0 top-0 bg-white ${
                    exitingFrame.dir === 'back'
                      ? 'z-20 studio-page-exit-back'
                      : 'z-10 studio-page-exit-forward'
                  }`}
                >
                  <exitingFrame.Component />
                </div>
              )}
              <div
                key={`proto-enter-${currentFrame.id}-${enterState.seq}`}
                ref={frameRootRef}
                onClickCapture={handleStageClickCapture}
                className={`design-lab-root relative w-full min-h-full select-text bg-white ${
                  exitingFrame?.dir === 'back' ? 'z-10' : 'z-20'
                } ${
                  enterState.seq > 0
                    ? enterState.dir === 'back'
                      ? 'studio-page-enter-back'
                      : 'studio-page-enter-forward'
                    : ''
                }`}
                data-export-frame-id={currentFrame.id}
              >
                <ActiveComponent />
              </div>
            </div>

            {/* Hotspot overlays for connected flow nodes */}
            {showHotspots &&
              hotspotRects.map((hr) => {
                const targetMeta = frames.find((f) => f.id === hr.toFrameId)
                return (
                  <button
                    key={hr.id}
                    type="button"
                    onClick={() => navigateTo(hr.toFrameId)}
                    style={{
                      top: hr.top,
                      left: hr.left,
                      width: Math.max(hr.width, 28),
                      height: Math.max(hr.height, 24)
                    }}
                    className="absolute z-30 rounded-md border-2 border-[#2772F0] bg-[#2772F0]/12 hover:bg-[#2772F0]/25 transition cursor-pointer group"
                    title={`→ ${targetMeta?.shortLabel || hr.toFrameId}${hr.label ? ` (${hr.label})` : ''}`}
                  >
                    <span className="pointer-events-none opacity-0 group-hover:opacity-100 absolute -top-6 left-0 px-1.5 py-0.5 rounded bg-[#2772F0] text-white text-[10px] font-medium whitespace-nowrap shadow">
                      → {targetMeta?.shortLabel || hr.toFrameId}
                    </span>
                  </button>
                )
              })}
          </LabPortalProvider>
          <div ref={setPortalEl} className="lab-portal-host" />
        </div>
      </div>

      {/* Bottom Connected Flow Bar */}
      <footer className="h-11 px-4 border-t border-white/10 bg-[#111625] flex items-center justify-between gap-3 text-xs shrink-0 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2 text-white/60 shrink-0">
          <span>
            {t({
              en: 'Flow Step',
              ja: 'フローステップ',
              vi: 'Bước luồng'
            })}{' '}
            {histIdx + 1}/{history.length}:
          </span>
          <span className="text-white font-medium">{currentFrame.shortLabel}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {outgoing.length === 0 ? (
            <span className="text-[11px] text-white/45">
              {t({
                en: 'No outgoing connectors on this frame — use Connect tool on Board or pick a screen above.',
                ja: 'この画面に接続がありません。ボードの Connect ツールで接続するか上の画面切替をご利用ください。',
                vi: 'Màn này chưa nối dây Connect — chọn màn khác ở trên hoặc nối dây trên Board.'
              })}
            </span>
          ) : (
            outgoing.map((c) => {
              const dest = frames.find((f) => f.id === c.to.frameId)
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => navigateTo(c.to.frameId)}
                  className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md bg-[#2772F0]/20 hover:bg-[#2772F0]/35 border border-[#2772F0]/50 text-sky-200 text-[11px] font-medium transition cursor-pointer shrink-0"
                >
                  <span>{c.label || c.from.hint || 'Action'}</span>
                  <span>→</span>
                  <span className="text-white">{dest?.shortLabel || c.to.frameId}</span>
                </button>
              )
            })
          )}
        </div>
      </footer>
    </div>
  )
}
