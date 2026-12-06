import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowLeftRight,
  Columns2,
  Eye,
  Layers,
  Monitor,
  RefreshCw,
  SlidersHorizontal,
  Smartphone,
  Tablet,
  Upload,
  X
} from 'lucide-react'
import { VIEWPORT_WIDTHS, type StudioViewport } from '../clonedPagesLoader'
import { useLabLocale } from '../design-lab/labLocale'
import type { PageId } from '../types/pages'

export type DiffMode = 'flip' | 'side-by-side' | 'split' | 'onion'

interface SyncResultEntry {
  id: string
  viewport: string
  screenshotPath: string
  finalUrl?: string
}

export function WebUiDiffToggleButton({
  active,
  onToggle,
  disabled = false,
  compact = false
}: {
  active: boolean
  onToggle: () => void
  disabled?: boolean
  compact?: boolean
}) {
  const { t } = useLabLocale()
  const label = disabled
    ? t({ en: 'Compare 1-1 (Web UI tab only)', ja: '1-1比較（Web UIのみ）', vi: 'So sánh 1-1 (chỉ dùng ở Web UI)' })
    : t({
        en: 'Compare 1-1 against live test-membership',
        ja: 'test-membership のライブ画面と 1-1 比較',
        vi: 'So sánh 1-1 với test-membership'
      })
  return (
    <div className="relative group shrink-0">
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && onToggle()}
        className={`flex items-center justify-center ${
          compact ? 'w-8 h-8' : 'gap-1.5 h-8 px-3 text-xs'
        } rounded-full font-medium border transition shrink-0 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${
          disabled
            ? 'opacity-35 cursor-not-allowed bg-[#F8FAFF] text-[#777E90] border-[#E2E8F0]'
            : active
              ? 'cursor-pointer bg-gradient-to-b from-[#4E66CC] via-[#36499B] to-[#273880] text-white border-[#36499B] shadow-[0_2px_6px_rgba(54,73,155,0.28)]'
              : 'cursor-pointer bg-white hover:bg-[#F8FAFF] text-[#232323] border-[#E2E8F0] hover:border-[#36499B]/40'
        }`}
        title={label}
        aria-label={t({ en: 'Compare 1-1', ja: '1-1比較', vi: 'So sánh 1-1' })}
      >
        <Columns2 className={`w-3.5 h-3.5 ${disabled ? 'text-[#777E90]' : active ? 'text-white' : 'text-[#36499B]'}`} strokeWidth={1.85} />
        {!compact && <span>{t({ en: 'Compare 1-1', ja: '1-1比較', vi: 'So sánh 1-1' })}</span>}
      </button>
      {compact && (
        <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 top-full mt-1.5 px-2 py-1 rounded-md bg-[#111625] text-white text-[10.5px] font-medium whitespace-nowrap shadow-lg z-[300]">
          {label}
        </span>
      )}
    </div>
  )
}

export function WebUiDiffStage({
  activePage,
  activePageTitle,
  activePageRoute,
  viewport,
  onViewportChange,
  onClose,
  children
}: {
  activePage: PageId
  activePageTitle: string
  activePageRoute: string
  viewport: StudioViewport
  onViewportChange?: (v: StudioViewport) => void
  onClose: () => void
  children: React.ReactNode
}) {
  const { t } = useLabLocale()
  // Default to Flip A/B: zero layout distortion, full 100% scale, Spacebar toggles Studio <-> Live
  const [diffMode, setDiffMode] = useState<DiffMode>('flip')
  const [flipTarget, setFlipTarget] = useState<'studio' | 'live'>('studio')
  const [splitPct, setSplitPct] = useState(50)
  const [opacityPct, setOpacityPct] = useState(45)
  const [blendDiff, setBlendDiff] = useState(false)
  const [liveShotUrl, setLiveShotUrl] = useState<string | null>(null)
  const [naturalWidth, setNaturalWidth] = useState<number>(VIEWPORT_WIDTHS[viewport])
  const [crawling, setCrawling] = useState(false)
  const shotsCacheRef = useRef<Record<string, string>>({})

  // Side-by-side scale & synchronized scroll
  const leftPaneRef = useRef<HTMLDivElement>(null)
  const rightPaneRef = useRef<HTMLDivElement>(null)
  const leftInnerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const [paneWidth, setPaneWidth] = useState(640)
  const [innerHeight, setInnerHeight] = useState(1200)
  const scrollLockRef = useRef<'left' | 'right' | null>(null)
  const draggingSplitRef = useRef(false)
  const [draggingSplit, setDraggingSplit] = useState(false)

  const canonicalW =
    viewport === 'desktop' ? naturalWidth || VIEWPORT_WIDTHS.desktop : VIEWPORT_WIDTHS[viewport]

  const loadSyncedScreenshot = useCallback(async (forceBust = false) => {
    const cacheKey = `${activePage}:${viewport}`
    if (!forceBust && shotsCacheRef.current[cacheKey]) {
      setLiveShotUrl(shotsCacheRef.current[cacheKey])
    }
    try {
      const res = await fetch('/__sync-webui', { cache: 'no-store' })
      if (!res.ok) return
      const data = (await res.json()) as {
        status?: { results?: SyncResultEntry[] }
        result?: { results?: SyncResultEntry[] }
        shots?: Record<string, SyncResultEntry>
      }
      if (data.shots) {
        for (const [k, entry] of Object.entries(data.shots)) {
          if (entry?.screenshotPath) {
            const clean = entry.screenshotPath.replace(/^\/+/, '')
            const nextUrl = forceBust && k === cacheKey ? `/${clean}?t=${Date.now()}` : `/${clean}`
            shotsCacheRef.current[k] = nextUrl
          }
        }
      }
      const indexed = data.shots?.[cacheKey]
      const list = data.status?.results || data.result?.results || []
      const match =
        indexed || list.find((r) => r.id === activePage && r.viewport === viewport)
      if (match?.screenshotPath) {
        const clean = match.screenshotPath.replace(/^\/+/, '')
        const url = shotsCacheRef.current[cacheKey] || (forceBust ? `/${clean}?t=${Date.now()}` : `/${clean}`)
        shotsCacheRef.current[cacheKey] = url
        setLiveShotUrl(url)
      } else {
        setLiveShotUrl(null)
      }
    } catch {
      /* ignore */
    }
  }, [activePage, viewport])

  useEffect(() => {
    setNaturalWidth(VIEWPORT_WIDTHS[viewport])
    const cached = shotsCacheRef.current[`${activePage}:${viewport}`]
    if (cached) {
      setLiveShotUrl(cached)
    }
    void loadSyncedScreenshot()
  }, [activePage, viewport, loadSyncedScreenshot])

  // Spacebar flips Studio <-> Live in Flip mode (when not typing in inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (diffMode !== 'flip' || !liveShotUrl) return
      if (e.code === 'Space') {
        const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase()
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return
        e.preventDefault()
        setFlipTarget((cur) => (cur === 'studio' ? 'live' : 'studio'))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [diffMode, liveShotUrl, onClose])

  // Measure side-by-side pane width & inner 1440px content height
  useEffect(() => {
    if (diffMode !== 'side-by-side') return
    const update = () => {
      if (leftPaneRef.current) setPaneWidth(leftPaneRef.current.clientWidth)
      if (leftInnerRef.current) setInnerHeight(leftInnerRef.current.scrollHeight || 1200)
    }
    update()
    const ro = new ResizeObserver(update)
    if (leftPaneRef.current) ro.observe(leftPaneRef.current)
    if (leftInnerRef.current) ro.observe(leftInnerRef.current)
    window.addEventListener('resize', update)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [diffMode, activePage, viewport])

  // Lock text selection & cursor across the page while dragging the Split curtain
  useEffect(() => {
    if (!draggingSplit) return
    const prevUserSelect = document.body.style.userSelect
    const prevWebkitUserSelect = document.body.style.webkitUserSelect
    const prevCursor = document.body.style.cursor
    document.body.style.userSelect = 'none'
    document.body.style.webkitUserSelect = 'none'
    document.body.style.cursor = 'ew-resize'
    const preventSelect = (ev: Event) => ev.preventDefault()
    document.addEventListener('selectstart', preventSelect)
    return () => {
      document.body.style.userSelect = prevUserSelect
      document.body.style.webkitUserSelect = prevWebkitUserSelect
      document.body.style.cursor = prevCursor
      document.removeEventListener('selectstart', preventSelect)
    }
  }, [draggingSplit])

  // Draggable Split handle
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!draggingSplitRef.current || !stageRef.current) return
      e.preventDefault()
      const rect = stageRef.current.getBoundingClientRect()
      if (rect.width <= 0) return
      const pct = Math.round(Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100)))
      setSplitPct(pct)
    }
    const stopDrag = () => {
      if (!draggingSplitRef.current) return
      draggingSplitRef.current = false
      setDraggingSplit(false)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', stopDrag)
    window.addEventListener('pointercancel', stopDrag)
    window.addEventListener('blur', stopDrag)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', stopDrag)
      window.removeEventListener('pointercancel', stopDrag)
      window.removeEventListener('blur', stopDrag)
    }
  }, [])

  const syncScroll = (source: 'left' | 'right') => {
    if (scrollLockRef.current && scrollLockRef.current !== source) return
    const from = source === 'left' ? leftPaneRef.current : rightPaneRef.current
    const to = source === 'left' ? rightPaneRef.current : leftPaneRef.current
    if (!from || !to) return
    scrollLockRef.current = source
    to.scrollTop = from.scrollTop
    window.requestAnimationFrame(() => {
      if (scrollLockRef.current === source) scrollLockRef.current = null
    })
  }

  const triggerLiveShot = async () => {
    setCrawling(true)
    try {
      await fetch('/__sync-webui', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sync',
          mode: 'crawl-only',
          scope: 'current',
          pageId: activePage,
          pageTitle: activePageTitle,
          route: activePageRoute,
          viewport
        })
      })
      for (let i = 0; i < 40; i++) {
        await new Promise((r) => setTimeout(r, 1000))
        const stRes = await fetch('/__sync-webui', { cache: 'no-store' })
        if (!stRes.ok) continue
        const stData = (await stRes.json()) as {
          status?: { status?: string }
        }
        if (stData.status?.status === 'done' || stData.status?.status === 'error') {
          await loadSyncedScreenshot(true)
          break
        }
      }
    } finally {
      setCrawling(false)
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setLiveShotUrl(url)
  }

  const handleLiveImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const nw = e.currentTarget.naturalWidth
    if (viewport === 'desktop' && nw > 300) setNaturalWidth(nw)
  }

  const sideScale = Math.min(1, Math.max(0.25, (paneWidth - 16) / canonicalW))
  const isDeviceShell = viewport === 'mobile' || viewport === 'tablet'
  const isolatedChildClass = isDeviceShell
    ? 'relative z-0 [isolation:isolate] bg-white overflow-x-hidden min-h-full'
    : 'relative z-0 [isolation:isolate]'

  return (
    <div className="relative w-full min-h-full bg-[#EEF2F9]">
      {/* Hidden preloader to read exact naturalWidth of synced PNG */}
      {liveShotUrl ? (
        <img src={liveShotUrl} alt="" onLoad={handleLiveImageLoad} className="hidden" />
      ) : null}

      {/* MODE 1: A / B Flip (Default — 100% scale, zero layout distortion) */}
      {diffMode === 'flip' && (
        <div
          key="mode-flip"
          className={`relative mx-auto bg-white min-h-full [transform:translateZ(0)] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] studio-compare-fade ${
            isDeviceShell ? 'shadow-2xl border-x border-[#E6E8EC] my-2 rounded-lg overflow-hidden' : 'shadow-sm'
          }`}
          style={{ width: canonicalW, maxWidth: '100%' }}
        >
          <div className={flipTarget === 'live' && liveShotUrl ? 'hidden' : isolatedChildClass}>
            {children}
          </div>
          {flipTarget === 'live' && liveShotUrl && (
            <div className="relative z-[100]">
              <div className="sticky top-2 z-[110] ml-auto mr-3 w-fit px-2.5 py-1 rounded-md bg-[#22BC4D] text-white text-[11px] font-medium shadow">
                Live · test-membership.scalably.com ({canonicalW}px)
              </div>
              <img
                src={liveShotUrl}
                alt="Live test-membership"
                style={{ width: canonicalW, maxWidth: 'none' }}
                className="block h-auto"
              />
            </div>
          )}
        </div>
      )}

      {/* MODE 2: Scaled Side-by-Side (preserves exact 1440px / 390px layout + synced scroll) */}
      {diffMode === 'side-by-side' && (
        <div
          key="mode-side"
          className="grid grid-cols-2 gap-3 p-3 min-h-[calc(100vh-56px)] items-start studio-compare-fade"
        >
          <div className="rounded-lg border border-[#E6E8EC] bg-white overflow-hidden shadow-sm">
            <div className="px-3 py-1.5 bg-[#F8FAFF] border-b border-[#E6E8EC] text-[11px] font-medium text-[#36499B] flex items-center justify-between">
              <span>Studio Web UI ({activePage})</span>
              <span className="text-[10px] text-[#777E90]">
                {canonicalW}px @ {Math.round(sideScale * 100)}%
              </span>
            </div>
            <div
              ref={leftPaneRef}
              onScroll={() => syncScroll('left')}
              className="overflow-y-auto overflow-x-hidden h-[calc(100vh-116px)] bg-[#F8FAFF]"
            >
              <div
                className={isDeviceShell ? 'mx-auto my-2 shadow-md border border-[#E6E8EC] bg-white' : ''}
                style={{
                  width: Math.round(canonicalW * sideScale),
                  height: Math.round(innerHeight * sideScale),
                  overflow: 'hidden',
                  position: 'relative'
                }}
              >
                <div
                  ref={leftInnerRef}
                  style={{
                    width: canonicalW,
                    transform: `scale(${sideScale})`,
                    transformOrigin: 'top left'
                  }}
                  className={`${isolatedChildClass} [transform-style:flat]`}
                >
                  {children}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-[#E6E8EC] bg-white overflow-hidden shadow-sm">
            <div className="px-3 py-1.5 bg-[#F8FAFF] border-b border-[#E6E8EC] text-[11px] font-medium text-[#22BC4D] flex items-center justify-between">
              <span>Live test-membership.scalably.com</span>
              <span className="text-[10px] text-[#777E90]">
                {liveShotUrl ? `${canonicalW}px @ ${Math.round(sideScale * 100)}%` : 'No capture yet'}
              </span>
            </div>
            <div
              ref={rightPaneRef}
              onScroll={() => syncScroll('right')}
              className="overflow-y-auto overflow-x-hidden h-[calc(100vh-116px)] bg-[#F8FAFF]"
            >
              {liveShotUrl ? (
                <div className={isDeviceShell ? 'mx-auto my-2 shadow-md border border-[#E6E8EC] bg-white w-fit' : ''}>
                  <img
                    src={liveShotUrl}
                    alt="Live reference"
                    style={{ width: Math.round(canonicalW * sideScale), maxWidth: 'none' }}
                    className="h-auto block"
                  />
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-6 text-center text-xs text-[#777E90] gap-2">
                  <span>
                    {t({
                      en: 'No live screenshot captured for this viewport yet.',
                      ja: 'このビューポートのライブスクショがまだありません。',
                      vi: 'Chưa có ảnh chụp live cho kích thước này.'
                    })}
                  </span>
                  <button
                    type="button"
                    onClick={() => void triggerLiveShot()}
                    disabled={crawling}
                    className="h-7 px-3 rounded-md bg-[#36499B] text-white text-xs font-medium cursor-pointer"
                  >
                    {t({ en: 'Capture Live Shot', ja: 'ライブ取得', vi: 'Lấy ảnh Live' })}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODE 3 & 4: Exact-Width Split Curtain & Onion-Skin Overlay (fixed to canonicalW) */}
      {(diffMode === 'split' || diffMode === 'onion') && (
        <div
          key={`mode-${diffMode}`}
          ref={stageRef}
          className={`relative mx-auto bg-white min-h-full [transform:translateZ(0)] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] studio-compare-fade ${
            diffMode === 'split' ? 'select-none' : ''
          } ${draggingSplit ? 'cursor-ew-resize' : ''} ${
            isDeviceShell ? 'shadow-2xl border-x border-[#E6E8EC] my-2' : 'shadow-sm'
          }`}
          style={{ width: canonicalW, maxWidth: 'none' }}
        >
          <div className={`${isolatedChildClass} ${draggingSplit ? 'pointer-events-none select-none' : ''}`}>
            {children}
          </div>

          {diffMode === 'split' && liveShotUrl && (
            <>
              <div
                className="pointer-events-none select-none absolute top-0 left-0 z-[100] overflow-hidden"
                style={{ width: canonicalW, clipPath: `inset(0 0 0 ${splitPct}%)` }}
              >
                <img
                  src={liveShotUrl}
                  alt="Live test-membership overlay"
                  draggable={false}
                  style={{ width: canonicalW, maxWidth: 'none' }}
                  className="h-auto block select-none"
                />
              </div>
              <div
                role="slider"
                aria-label="Split comparison divider"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={splitPct}
                onPointerDown={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  try {
                    window.getSelection()?.removeAllRanges()
                    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
                  } catch {
                    /* ignore */
                  }
                  draggingSplitRef.current = true
                  setDraggingSplit(true)
                }}
                onDragStart={(e) => e.preventDefault()}
                className="group/split absolute top-0 bottom-0 z-[110] w-6 -ml-3 flex justify-center cursor-ew-resize select-none touch-none"
                style={{ left: `${splitPct}%` }}
                title="Drag to compare"
              >
                <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px] bg-[#2772F0] shadow-[0_0_0_1px_rgba(255,255,255,0.92)] pointer-events-none" />
                <div className="sticky top-20 z-10 h-fit px-2.5 py-1 rounded-full bg-[#2772F0] text-white text-[10px] font-medium whitespace-nowrap shadow-md border border-white/25 pointer-events-none flex items-center gap-1 select-none">
                  <span>Studio {splitPct}%</span>
                  <span className="opacity-60">|</span>
                  <span>Live {100 - splitPct}%</span>
                </div>
              </div>
            </>
          )}

          {diffMode === 'onion' && liveShotUrl && (
            <div
              className="pointer-events-none absolute top-0 left-0 z-[100] overflow-hidden"
              style={{
                width: canonicalW,
                opacity: opacityPct / 100,
                mixBlendMode: blendDiff ? 'difference' : 'normal'
              }}
            >
              <img
                src={liveShotUrl}
                alt="Live onion-skin overlay"
                style={{ width: canonicalW, maxWidth: 'none' }}
                className="h-auto block"
              />
            </div>
          )}
        </div>
      )}

      {/* Floating Compare Control Bar — Fixed width + locked left/right slots prevent any horizontal jitter */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[200] w-[1120px] max-w-[calc(100vw-24px)] flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-[#111625]/95 text-white border border-white/15 shadow-2xl backdrop-blur-md text-xs overflow-x-auto no-scrollbar">
        {/* Locked Left Zone */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-semibold text-sky-300 flex items-center gap-1.5 pr-0.5 shrink-0 whitespace-nowrap">
            <Columns2 className="w-3.5 h-3.5" />
            <span>{t({ en: '1-1 Compare', ja: '1-1比較', vi: 'So sánh 1-1' })}</span>
          </span>

          {onViewportChange && (
            <div className="flex items-center p-0.5 rounded-lg bg-white/10 shrink-0" title="Switch Desktop / Tablet / Mobile Compare">
              <button
                type="button"
                onClick={() => onViewportChange('desktop')}
                className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                  viewport === 'desktop' ? 'bg-white text-[#232323]' : 'text-white/75 hover:text-white'
                }`}
              >
                <Monitor className="w-3 h-3" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => onViewportChange('tablet')}
                className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                  viewport === 'tablet' ? 'bg-white text-[#232323]' : 'text-white/75 hover:text-white'
                }`}
              >
                <Tablet className="w-3 h-3" />
                <span>Tablet</span>
              </button>
              <button
                type="button"
                onClick={() => onViewportChange('mobile')}
                className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                  viewport === 'mobile' ? 'bg-white text-[#232323]' : 'text-white/75 hover:text-white'
                }`}
              >
                <Smartphone className="w-3 h-3" />
                <span>Mobile</span>
              </button>
            </div>
          )}

          <div className="flex items-center p-0.5 rounded-lg bg-white/10 shrink-0">
            {(
              [
                ['flip', ArrowLeftRight, t({ en: 'Flip A/B', ja: 'A/B切替', vi: 'Lật A/B' })],
                ['side-by-side', Columns2, t({ en: 'Side', ja: '並列', vi: 'Song song' })],
                ['split', SlidersHorizontal, t({ en: 'Split', ja: '分割', vi: 'Chia đôi' })],
                ['onion', Layers, t({ en: 'Overlay', ja: '透過', vi: 'Chồng mờ' })]
              ] as const
            ).map(([id, Icon, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setDiffMode(id)}
                className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  diffMode === id ? 'bg-[#36499B] text-white' : 'text-white/75 hover:text-white'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Fixed-Space Center Sub-Controls (prevents Left/Right from shifting across modes) */}
        <div className="flex-1 min-w-[180px] h-7 flex items-center justify-center overflow-hidden">
          {diffMode === 'flip' && (
            <div key="sub-flip" className="flex items-center gap-1.5 studio-compare-fade">
              {liveShotUrl ? (
                <>
                  <div className="flex items-center p-0.5 rounded-lg bg-white/10">
                    <button
                      type="button"
                      onClick={() => setFlipTarget('studio')}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                        flipTarget === 'studio' ? 'bg-white text-[#232323]' : 'text-white/75 hover:text-white'
                      }`}
                    >
                      Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => setFlipTarget('live')}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                        flipTarget === 'live' ? 'bg-[#22BC4D] text-white' : 'text-white/75 hover:text-white'
                      }`}
                    >
                      Live
                    </button>
                  </div>
                  <span className="hidden sm:inline text-[10.5px] text-white/55">(Space)</span>
                </>
              ) : (
                <span className="text-[11px] text-white/50 whitespace-nowrap">
                  {t({ en: 'No live capture yet', ja: 'ライブ未取得', vi: 'Chưa có ảnh Live' })}
                </span>
              )}
            </div>
          )}

          {diffMode === 'side-by-side' && (
            <span key="sub-side" className="text-[11px] text-white/60 whitespace-nowrap studio-compare-fade">
              Sync Scroll · {canonicalW}px @ {Math.round(sideScale * 100)}%
            </span>
          )}

          {diffMode === 'split' && (
            <div key="sub-split" className="flex items-center gap-1.5 studio-compare-fade">
              {liveShotUrl ? (
                <label className="flex items-center gap-1.5 text-[11px] text-white/85 whitespace-nowrap">
                  <span className="w-7 text-right tabular-nums">{splitPct}%</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={splitPct}
                    onChange={(e) => setSplitPct(Number(e.target.value))}
                    className="w-28 accent-[#2772F0] cursor-pointer"
                  />
                </label>
              ) : (
                <span className="text-[11px] text-white/50 whitespace-nowrap">
                  {t({ en: 'Capture Live to split', ja: 'Live取得で分割可能', vi: 'Chụp Live để chia đôi' })}
                </span>
              )}
            </div>
          )}

          {diffMode === 'onion' && (
            <div key="sub-onion" className="flex items-center gap-1.5 studio-compare-fade">
              {liveShotUrl ? (
                <>
                  <label className="flex items-center gap-1.5 text-[11px] text-white/85 whitespace-nowrap">
                    <Eye className="w-3 h-3 shrink-0" />
                    <input
                      type="range"
                      min={5}
                      max={100}
                      value={opacityPct}
                      onChange={(e) => setOpacityPct(Number(e.target.value))}
                      className="w-20 accent-[#2772F0] cursor-pointer"
                    />
                    <span className="w-7 tabular-nums">{opacityPct}%</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setBlendDiff((v) => !v)}
                    className={`px-2 py-1 rounded text-[10.5px] font-medium border cursor-pointer transition-colors whitespace-nowrap ${
                      blendDiff
                        ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                        : 'bg-white/5 border-white/15 text-white/75'
                    }`}
                  >
                    Diff Blend
                  </button>
                </>
              ) : (
                <span className="text-[11px] text-white/50 whitespace-nowrap">
                  {t({ en: 'Capture Live to overlay', ja: 'Live取得で透過表示', vi: 'Chụp Live để chồng mờ' })}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Locked Right Zone */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => void triggerLiveShot()}
            disabled={crawling}
            className="flex items-center justify-center gap-1 h-7 w-[118px] px-2 rounded-md bg-[#2772F0] hover:bg-[#1e62d8] disabled:opacity-60 text-white text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap"
          >
            <RefreshCw className={`w-3 h-3 shrink-0 ${crawling ? 'animate-spin' : ''}`} />
            <span className="truncate">
              {crawling
                ? t({ en: 'Capturing…', ja: '取得中…', vi: 'Đang chụp…' })
                : liveShotUrl
                  ? t({ en: 'Refresh Live', ja: '再取得', vi: 'Chụp lại Live' })
                  : t({ en: 'Capture Live', ja: 'ライブ取得', vi: 'Lấy ảnh Live' })}
            </span>
          </button>

          <label className="flex items-center justify-center gap-1 h-7 px-2.5 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-medium cursor-pointer transition-colors whitespace-nowrap">
            <Upload className="w-3 h-3 shrink-0" />
            <span>{t({ en: 'Upload', ja: '画像', vi: 'Tải ảnh' })}</span>
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-white/15 text-white/70 hover:text-white cursor-pointer transition-colors shrink-0"
            aria-label="Close Compare"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
