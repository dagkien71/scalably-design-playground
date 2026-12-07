import { Suspense, lazy, useState, useEffect, useLayoutEffect, useRef, useCallback, useTransition } from 'react'
import { createPortal } from 'react-dom'
import LiveOriginalHome from './components/LiveOriginalHome'

import CrowdfundingPage from './components/pages/CrowdfundingPage'
import ClonedHtmlView from './components/ClonedHtmlView'
import { WebUiSyncButton } from './components/WebUiSyncButton'
import { WebUiDiffStage, WebUiDiffToggleButton } from './components/WebUiDiffOverlay'
import { IframeViewportFrame } from './components/IframeViewportFrame'
import type { StudioMode } from './components/FastPageNavigator'
import DesignLab from './design-lab/DesignLab'
import { SyncNotificationBell } from './design-lab/SyncNotificationBell'
import { LabUserMenu } from './design-lab/LabUserMenu'
import { WorkspaceSwitcher } from './design-lab/WorkspaceSwitcher'
import { ScreenSearchPicker } from './design-lab/ScreenSearchPicker'
import { FigmaExportMenu } from './design-lab/FigmaExportMenu'
import {
  LAB_CHROME_THEME_EVENT,
  type LabHeaderActions,
  type LabHeaderSnapshot
} from './design-lab/labHeaderBridge'
import { ProfileSettings } from './design-lab/ProfileSettings'
import { loadProfile, saveProfile, type LabProfile } from './design-lab/profile'
import { loadLabTheme, saveLabTheme, type LabChromeTheme } from './design-lab/labTheme'
import { LabLocaleProvider, useLabLocale } from './design-lab/labLocale'
import { LabBridgeProvider } from './design-lab/LabBridgeContext'
import { createFork, getFork, updateForkPage } from './design-lab/forks'
import type { ForkToLabOptions } from './design-lab/LabBridgeContext'
import { prepareForkRedesignFromId } from './design-lab/prepareRedesignWithAi'
import { getAllLabFrames, isLabFrameId, LAB_FRAMES } from './design-lab/registry'
import type { LabFrameId } from './design-lab/types'
import {
  beginGeneratingRevealPack,
  clearGeneratingSessions,
  createGeneratingSessionsPack,
  fetchLabStatus,
  LAB_ARTBOARD_SWAP,
  loadGeneratingSessions,
  pruneStaleGeneratingSessions,
  removeGeneratingSessionsByIds,
  writeLabStatus
} from './design-lab/generating'
import {
  filterFramesByWorkspace,
  frameMatchesWorkspace,
  getWorkspace,
  loadActiveWorkspaceId,
  loadCustomWorkspaces,
  rememberCustomWorkspaceFrameIds,
  rememberDemoFrameIds,
  resolveWorkspaceForFrame,
  setActiveWorkspaceId
} from './design-lab/workspaces'
import { requestBoardPanToFrame } from './design-lab/boardPanIntent'
import {
  LAB_FRAMES_CHANGED,
  resolveViewportFromWidth,
  setFrameDimensions
} from './design-lab/frameMeta'
import {
  clearArtboardPin,
  layoutBoardArtboards,
  pinArtboardPosition,
  pinArtboardSwap
} from './design-lab/boardLayout'
import { consumeSlotRow, ensureSlotRow, getActiveTargetSlot, loadArtboardSlots } from './design-lab/slots'
import { detectBriefTarget } from './design-lab/briefTarget'
import {
  applyFlowConnectorsFromStatus,
  type StatusConnector
} from './design-lab/connectors'
import { loadBrief } from './brief/store'
import {
  fetchPromptHistory,
  fetchPromptJobs,
  fetchPromptLatest,
  patchPromptHistoryStatus,
  PROMPT_HISTORY_CHANGED
} from './brief/promptHistory'
import { BriefProvider, BriefTray, useBrief } from './brief'
import { PresenceProvider, usePresenceOptional } from './presence/PresenceContext'
import { PresenceBar, PresenceCursors } from './presence/PresenceUI'
import {
  Sparkles,
  Globe,
  Frame,
  Layers,
  Laptop,
  Tablet,
  Smartphone,
  GitFork,
  Database,
  LayoutGrid,
  Focus,
  Play,
  MessageSquare,
  X
} from 'lucide-react'
import { ScreenDataModeProvider } from './design-lab/ScreenDataModeContext'

/** Heavy @scalably/ui catalog — only load when Studio · UI is open */
const ScalablyUiKit = lazy(() => import('./ui-kit/ScalablyUiKit'))
const ApiSwaggerTab = lazy(() => import('./ui-kit/ApiSwaggerTab'))
import { PageId, PAGES_CATALOG } from './types/pages'
import { UserRole } from './types/roles'
import { showPlaygroundToast } from './utils/toast'

import {
  CLONED_PAGE_FILES,
  VIEWPORT_WIDTHS,
  type StudioViewport,
  getCachedClonedHtml,
  invalidateClonedHtmlCache,
  loadClonedPageHtml
} from './clonedPagesLoader'

/** Skeleton stays until the agent is actually done. Changing this rebinds the poll. */
const LAB_WATCHDOG_MS = 6 * 60 * 1000

/** Resolve cached clone HTML synchronously if already loaded. */
function resolvePageHtml(
  pageId: PageId,
  viewport: StudioViewport
): string | undefined {
  return getCachedClonedHtml(pageId, viewport)
}

/** Order of top tabs so panel transitions glide left/right naturally */
const STUDIO_TAB_ORDER: Record<StudioMode, number> = {
  reference: 0,
  lab: 1,
  ui: 2,
  api: 3
}

/** GPU-accelerated liquid water-droplet indicator ("bóng nước") for segmented switchers */
function useSlidingIndicator<T extends string>(activeKey: T, depsKey = '') {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const dropletRef = useRef<HTMLSpanElement | null>(null)
  const lastContainerRef = useRef<HTMLDivElement | null>(null)
  const lastXRef = useRef<number | null>(null)
  const itemRefs = useRef<Partial<Record<T, HTMLButtonElement | null>>>({})
  const [pill, setPill] = useState<{ x: number; w: number; ready: boolean; animate: boolean }>({
    x: 0,
    w: 0,
    ready: false,
    animate: false
  })

  const setItemRef = useCallback(
    (key: T) => (el: HTMLButtonElement | null) => {
      itemRefs.current[key] = el
    },
    []
  )

  const measure = useCallback(
    (fromLayout: boolean) => {
      const container = containerRef.current
      const el = itemRefs.current[activeKey]
      if (!container || !el) return
      const x = el.offsetLeft
      const w = el.offsetWidth
      if (!w) return
      const isSameContainer = lastContainerRef.current === container
      lastContainerRef.current = container
      const prevX = lastXRef.current
      lastXRef.current = x

      // Surface-tension liquid squash-and-stretch droplet wobble on switch
      if (
        isSameContainer &&
        fromLayout &&
        prevX !== null &&
        Math.abs(x - prevX) > 1 &&
        dropletRef.current &&
        typeof dropletRef.current.animate === 'function' &&
        !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ) {
        const dist = Math.abs(x - prevX)
        const stretch = Math.min(0.28, Math.max(0.11, dist / 240))
        const squash = stretch * 0.68
        dropletRef.current.getAnimations().forEach((a) => a.cancel())
        dropletRef.current.animate(
          [
            { transform: 'scale3d(1, 1, 1)' },
            { transform: `scale3d(${(1 + stretch).toFixed(3)}, ${(1 - squash).toFixed(3)}, 1)`, offset: 0.26 },
            { transform: `scale3d(${(1 - stretch * 0.42).toFixed(3)}, ${(1 + squash * 0.55).toFixed(3)}, 1)`, offset: 0.6 },
            { transform: `scale3d(${(1 + stretch * 0.16).toFixed(3)}, ${(1 - squash * 0.2).toFixed(3)}, 1)`, offset: 0.82 },
            { transform: 'scale3d(1, 1, 1)' }
          ],
          {
            duration: 420,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
          }
        )
      }

      setPill((prev) => {
        // Keep `animate` armed once the newly mounted container has painted its first frame
        const nextAnimate = !isSameContainer && fromLayout ? false : prev.animate
        if (prev.x === x && prev.w === w && prev.ready && prev.animate === nextAnimate) {
          return prev
        }
        return { x, w, ready: true, animate: nextAnimate }
      })
    },
    [activeKey]
  )

  useLayoutEffect(() => {
    measure(true)
  }, [measure, depsKey])

  // Arm CSS transitions on the frame after first paint so the next click slides from frame 0
  useEffect(() => {
    if (!pill.ready || pill.animate) return
    let raf2 = 0
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setPill((prev) => (prev.ready && !prev.animate ? { ...prev, animate: true } : prev))
      })
    })
    return () => {
      cancelAnimationFrame(raf1)
      if (raf2) cancelAnimationFrame(raf2)
    }
  }, [pill.ready, pill.animate])

  useEffect(() => {
    const container = containerRef.current
    if (!container || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => measure(false))
    ro.observe(container)
    Object.values(itemRefs.current).forEach((el) => {
      if (el instanceof Element) ro.observe(el)
    })
    return () => ro.disconnect()
  }, [measure, depsKey])

  const indicatorStyle: React.CSSProperties = {
    width: pill.w,
    transform: `translate3d(${pill.x}px, 0, 0)`,
    opacity: pill.ready ? 1 : 0,
    transition: pill.animate
      ? 'transform 340ms cubic-bezier(0.28, 1.14, 0.44, 1), width 280ms cubic-bezier(0.4, 0, 0.2, 1), opacity 150ms ease'
      : 'none',
    willChange: 'transform, width'
  }

  return { containerRef, dropletRef, setItemRef, indicatorStyle }
}

/** Smooth directional cross-transition between Web UI pages (zero loading-flash, scroll-preserved exit) */
function PageCrossfadeStage({
  pageKey,
  isReady,
  direction,
  scrollContainerRef,
  children
}: {
  pageKey: string
  isReady: boolean
  direction: 'forward' | 'back'
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>
  children: React.ReactNode
}) {
  const committedRef = useRef<{ key: string; node: React.ReactNode; dir: 'forward' | 'back'; seq: number }>({
    key: pageKey,
    node: children,
    dir: direction,
    seq: 0
  })
  const [exiting, setExiting] = useState<{
    key: string
    node: React.ReactNode
    dir: 'forward' | 'back'
    scrollTop: number
    seq: number
  } | null>(null)
  const clearTimerRef = useRef<number | null>(null)

  if (committedRef.current.key === pageKey && isReady) {
    committedRef.current.node = children
  }

  useLayoutEffect(() => {
    if (!isReady || committedRef.current.key === pageKey) return
    const prevScrollTop = scrollContainerRef?.current?.scrollTop || 0
    if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollTop = 0
    }
    const nextSeq = committedRef.current.seq + 1
    const snapshot = {
      key: committedRef.current.key,
      node: committedRef.current.node,
      dir: direction,
      scrollTop: prevScrollTop,
      seq: nextSeq
    }
    committedRef.current = { key: pageKey, node: children, dir: direction, seq: nextSeq }
    setExiting(snapshot)
    if (clearTimerRef.current != null) window.clearTimeout(clearTimerRef.current)
    clearTimerRef.current = window.setTimeout(() => {
      setExiting((curr) => (curr?.seq === nextSeq ? null : curr))
    }, 350)
  }, [pageKey, isReady, direction, children, scrollContainerRef])

  useEffect(() => {
    return () => {
      if (clearTimerRef.current != null) window.clearTimeout(clearTimerRef.current)
    }
  }, [])

  const active =
    committedRef.current.key === pageKey
      ? { key: pageKey, node: isReady ? children : committedRef.current.node, dir: committedRef.current.dir, seq: committedRef.current.seq }
      : isReady
        ? { key: pageKey, node: children, dir: direction, seq: committedRef.current.seq + 1 }
        : committedRef.current

  const enterClass =
    active.dir === 'back' ? 'studio-page-enter-back' : 'studio-page-enter-forward'
  const exitClass =
    exiting?.dir === 'back' ? 'studio-page-exit-back' : 'studio-page-exit-forward'
  // On Forward (Push), incoming card slides OVER receding outgoing card; on Back (Pop), top outgoing card peels off
  const exitZ = exiting?.dir === 'back' ? 'z-20' : 'z-10'
  const enterZ = exiting?.dir === 'back' ? 'z-10' : 'z-20'

  return (
    <div className="relative min-h-full overflow-x-clip">
      {!isReady && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] z-30 overflow-hidden bg-[#36499B]/10"
        >
          <div className="h-full w-2/5 bg-gradient-to-r from-transparent via-[#36499B] to-transparent studio-progress-sweep" />
        </div>
      )}
      {exiting && (
        <div
          key={`exit-${exiting.key}-${exiting.seq}`}
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-x-0 bg-white ${exitZ} ${exitClass}`}
          style={{ top: -exiting.scrollTop }}
        >
          {exiting.node}
        </div>
      )}
      <div
        key={`enter-${active.key}-${active.seq}`}
        className={`relative min-h-full bg-white ${enterZ} ${active.seq > 0 ? enterClass : ''}`}
      >
        {active.node}
      </div>
    </div>
  )
}

/** Styled Scalably modal replacing native window.prompt for Fork to Lab */
function ForkToLabModal({
  target,
  onCancel,
  onConfirm
}: {
  target: { title: string; shortLabel: string; initialIntent: string } | null
  onCancel: () => void
  onConfirm: (intent: string) => void
}) {
  const { t } = useLabLocale()
  const [intent, setIntent] = useState('')

  useEffect(() => {
    if (target) setIntent(target.initialIntent || '')
  }, [target])

  useEffect(() => {
    if (!target) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [target, onCancel])

  if (!target || typeof document === 'undefined') return null

  const quickChips = [
    'Restyle with Scalably tokens · full parity',
    'Mobile-first 390px responsive cleanup',
    'Compact card hierarchy & clearer CTA'
  ]

  return createPortal(
    <div className="fixed inset-0 z-[11000] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-[2px] cursor-default"
        aria-label="Close"
        onClick={onCancel}
      />
      <div
        className="relative w-full max-w-[440px] rounded-xl bg-white border border-[#E6E8EC] text-[#232323] shadow-[0_24px_48px_-12px_rgba(15,23,42,0.22)] overflow-hidden studio-screen-enter"
        role="dialog"
        aria-modal="true"
        aria-labelledby="fork-to-lab-title"
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[#EEF1F5] bg-[#F8FAFF]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-6 h-6 rounded-md bg-[#E1EAF8] text-[#36499B] flex items-center justify-center shrink-0">
              <GitFork className="w-3.5 h-3.5" strokeWidth={1.85} />
            </span>
            <h2 id="fork-to-lab-title" className="text-[13px] font-semibold text-[#232323] truncate">
              {t({ en: 'Fork to Design Lab', ja: 'Design Labへ複製', vi: 'Nhân bản vào Design Lab' })}
            </h2>
            <span className="px-1.5 py-0.5 rounded bg-white border border-[#E6E8EC] text-[10.5px] font-medium text-[#646D82] truncate max-w-[140px]">
              {target.shortLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="w-7 h-7 rounded-md flex items-center justify-center text-[#646D82] hover:bg-white hover:text-[#232323] border border-transparent hover:border-[#E6E8EC] transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.85} />
          </button>
        </div>

        <div className="p-4 flex flex-col gap-3">
          <p className="text-[11.5px] text-[#646D82] leading-relaxed">
            {t({
              en: `Creates an editable copy of "${target.title}" in Design Lab. Add optional AI redesign notes below:`,
              ja: `「${target.title}」の編集用コピーをDesign Labに作成します。AIリデザイン用のメモを任意で入力してください：`,
              vi: `Tạo bản sao chỉnh sửa của "${target.title}" trong Design Lab. Thêm ghi chú thiết kế lại (không bắt buộc):`
            })}
          </p>

          <label className="block">
            <span className="block text-[11px] font-medium text-[#646D82] mb-1.5">
              {t({
                en: 'Redesign notes (optional)',
                ja: 'リデザインメモ（任意）',
                vi: 'Ghi chú redesign (tuỳ chọn)'
              })}
            </span>
            <input
              autoFocus
              value={intent}
              onChange={(e) => setIntent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onConfirm(intent.trim())
                if (e.key === 'Escape') onCancel()
              }}
              placeholder="e.g. restyle with Scalably tokens · full parity"
              className="w-full h-9 rounded-lg px-3 text-[12.5px] bg-white border border-[#D7DCE5] text-[#232323] placeholder:text-[#9CA3AF] outline-none focus:border-[#36499B] focus:ring-2 focus:ring-[#36499B]/15 transition"
            />
          </label>

          <div className="flex flex-wrap gap-1.5">
            {quickChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setIntent(chip)}
                className="px-2 py-1 rounded-md text-[10.5px] font-medium bg-[#F8FAFF] hover:bg-[#E1EAF8]/60 text-[#36499B] border border-[#E6E8EC] hover:border-[#36499B]/35 transition-colors cursor-pointer"
              >
                + {chip}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 px-4 py-3 border-t border-[#EEF1F5] bg-[#F8FAFF]">
          <button
            type="button"
            onClick={onCancel}
            className="h-8 px-3 rounded-lg text-[12px] font-medium text-[#646D82] hover:text-[#232323] hover:bg-white border border-transparent hover:border-[#E6E8EC] transition-colors cursor-pointer"
          >
            {t({ en: 'Cancel', ja: 'キャンセル', vi: 'Huỷ' })}
          </button>
          <button
            type="button"
            onClick={() => onConfirm(intent.trim())}
            className="h-8 px-4 rounded-lg text-[12px] font-medium bg-[#36499B] text-white hover:bg-[#2E3E84] shadow-xs transition-colors cursor-pointer inline-flex items-center gap-1.5"
          >
            <GitFork className="w-3.5 h-3.5" strokeWidth={1.85} />
            <span>{t({ en: 'Fork to Lab', ja: 'Labへ複製', vi: 'Nhân bản vào Lab' })}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

/** Push Studio location into presence so peers see where you are. */
function PresenceViewSync({
  studioMode,
  activePage,
  labFrameId
}: {
  studioMode: StudioMode
  activePage: PageId
  labFrameId: string
}) {
  const presence = usePresenceOptional()
  useEffect(() => {
    presence?.setViewMeta({
      mode: studioMode,
      page: activePage,
      frameId: studioMode === 'lab' ? labFrameId : undefined
    })
  }, [presence, studioMode, activePage, labFrameId])
  return null
}

function StudioTopNav({
  studioMode,
  onStudioModeChange,
  activePage,
  onSelectPage,
  viewport,
  onViewportChange,
  onForkToLab,
  onSelectLabFrame,
  labFrameId,
  compareOpen,
  onToggleCompare,
  labSnapshot,
  labActionsRef
}: {
  studioMode: StudioMode
  onStudioModeChange: (m: StudioMode) => void
  activePage: PageId
  onSelectPage: (p: PageId) => void
  viewport: StudioViewport
  onViewportChange: (v: StudioViewport) => void
  onForkToLab?: (pageId: PageId) => void
  onSelectLabFrame?: (id: string) => void
  labFrameId: string
  compareOpen?: boolean
  onToggleCompare?: () => void
  labSnapshot: LabHeaderSnapshot | null
  labActionsRef: React.MutableRefObject<LabHeaderActions | null>
}) {
  const { brief, open: isBriefOpen, toggleOpen: toggleBriefOpen } = useBrief()
  const { locale, setLocale, t } = useLabLocale()
  const [profile, setProfile] = useState<LabProfile>(() => loadProfile())
  const [chromeTheme, setChromeTheme] = useState<LabChromeTheme>(() => loadLabTheme())
  const [profileOpen, setProfileOpen] = useState(false)

  const toggleChromeTheme = () => {
    setChromeTheme((prev) => {
      const next: LabChromeTheme = prev === 'dark' ? 'light' : 'dark'
      saveLabTheme(next)
      window.dispatchEvent(new CustomEvent(LAB_CHROME_THEME_EVENT, { detail: next }))
      return next
    })
  }

  const isWebUi = studioMode === 'reference'
  const isDesign = studioMode === 'lab'
  const activeMeta = PAGES_CATALOG.find((p) => p.id === activePage)
  const labFrames = labSnapshot?.frames || LAB_FRAMES
  const activeLabFrame =
    labSnapshot?.activeFrame || labFrames.find((f) => f.id === labFrameId) || labFrames[0] || null
  const viewMode = labSnapshot?.viewMode || 'board'
  const commentMode = Boolean(labSnapshot?.commentMode)
  const openCommentCount = labSnapshot?.openCommentCount || 0
  const connectorCount = labSnapshot?.connectorCount || 0

  const modeTabs = useSlidingIndicator<StudioMode>(studioMode, locale)
  const boardFocusTabs = useSlidingIndicator<'board' | 'focus'>(
    viewMode,
    `${isDesign ? '1' : '0'}-${locale}`
  )
  const viewportTabs = useSlidingIndicator<StudioViewport>(viewport, studioMode)

  return (
    <header className="relative z-40 h-12 px-3 flex items-center justify-between gap-2 bg-white/95 backdrop-blur-md border-b border-[#E6E8EC] text-[#232323] select-none shrink-0 shadow-[0_1px_0_rgba(3,7,18,0.04)]">
      {/* ZONE 1 (LEFT): Brand · Primary Tabs · Location Context (Workspace / Page / Screen) */}
      <div className="flex items-center gap-1.5 min-w-0 shrink-0">
        <div className="flex items-center gap-1.5 font-semibold text-xs uppercase tracking-wider text-[#36499B] shrink-0">
          <Sparkles className="w-4 h-4" strokeWidth={1.85} />
          <span>Studio</span>
        </div>

        <span className="w-px h-4 bg-[#E6E8EC] shrink-0" />

        {/* 4 Main Mode Tabs with liquid water-droplet indicator ("bóng nước") */}
        <div
          ref={modeTabs.containerRef}
          role="tablist"
          aria-label="Studio mode"
          className="relative flex items-center p-[3px] rounded-full bg-[#F1F5FB] border border-[#E2E8F0] shadow-[inset_0_1px_2px_rgba(15,23,42,0.06)] text-xs shrink-0"
        >
          <span
            aria-hidden="true"
            style={modeTabs.indicatorStyle}
            className="pointer-events-none absolute left-0 top-[3px] bottom-[3px] z-0"
          >
            <span
              ref={modeTabs.dropletRef}
              className="relative block w-full h-full rounded-full bg-gradient-to-b from-[#4E66CC] via-[#36499B] to-[#273880] shadow-[0_2px_8px_rgba(54,73,155,0.34),inset_0_1px_1.5px_rgba(255,255,255,0.45),inset_0_-1.5px_2px_rgba(9,15,42,0.35)]"
            >
              <span className="pointer-events-none absolute inset-x-1.5 top-[2px] h-[44%] rounded-full bg-gradient-to-b from-white/35 to-transparent" />
            </span>
          </span>
          <button
            ref={modeTabs.setItemRef('reference')}
            type="button"
            role="tab"
            aria-selected={studioMode === 'reference'}
            onClick={() => onStudioModeChange('reference')}
            className={`relative z-10 flex items-center gap-1 h-[26px] px-2 rounded-full text-[11px] font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap ${studioMode === 'reference'
              ? 'text-white'
              : 'text-[#646D82] hover:text-[#232323]'
              }`}
          >
            <Globe className="w-3.5 h-3.5" strokeWidth={1.85} />
            <span>{t({ en: 'Web UI', ja: 'Web UI', vi: 'Web UI' })}</span>
          </button>
          <button
            ref={modeTabs.setItemRef('lab')}
            type="button"
            role="tab"
            aria-selected={studioMode === 'lab'}
            onClick={() => onStudioModeChange('lab')}
            className={`relative z-10 flex items-center gap-1 h-[26px] px-2 rounded-full text-[11px] font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap ${studioMode === 'lab'
              ? 'text-white'
              : 'text-[#646D82] hover:text-[#232323]'
              }`}
          >
            <Frame
              className={`w-3.5 h-3.5 transition-colors duration-200 ${studioMode === 'lab' ? 'text-white' : 'text-[#36499B]'
                }`}
              strokeWidth={1.85}
            />
            <span>{t({ en: 'Design', ja: 'デザイン', vi: 'Design' })}</span>
          </button>
          <button
            ref={modeTabs.setItemRef('ui')}
            type="button"
            role="tab"
            aria-selected={studioMode === 'ui'}
            onMouseEnter={() => {
              void import('./ui-kit/ScalablyUiKit')
            }}
            onClick={() => onStudioModeChange('ui')}
            className={`relative z-10 flex items-center gap-1 h-[26px] px-2 rounded-full text-[11px] font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap ${studioMode === 'ui'
              ? 'text-white'
              : 'text-[#646D82] hover:text-[#232323]'
              }`}
          >
            <Layers className="w-3.5 h-3.5" strokeWidth={1.85} />
            <span>{t({ en: 'Component', ja: 'コンポーネント', vi: 'Component' })}</span>
          </button>
          <button
            ref={modeTabs.setItemRef('api')}
            type="button"
            role="tab"
            aria-selected={studioMode === 'api'}
            onMouseEnter={() => {
              void import('./ui-kit/ApiSwaggerTab')
            }}
            onClick={() => onStudioModeChange('api')}
            className={`relative z-10 flex items-center gap-1 h-[26px] px-2 rounded-full text-[11px] font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap ${studioMode === 'api'
              ? 'text-white'
              : 'text-[#646D82] hover:text-[#232323]'
              }`}
          >
            <Database className="w-3.5 h-3.5" strokeWidth={1.85} />
            <span>API</span>
          </button>
        </div>

        {/* Location Breadcrumb (Page in Web UI · Workspace / Screen in Design) */}
        {isWebUi && (
          <div key="loc-webui" className="studio-header-enter flex items-center gap-2 shrink-0">
            <span className="w-px h-4 bg-[#E6E8EC] shrink-0" />
            <select
              value={activePage}
              onChange={(e) => onSelectPage(e.target.value as PageId)}
              className="h-8 rounded-full px-3.5 text-[11.5px] font-medium bg-white border border-[#E2E8F0] text-[#232323] shadow-[0_1px_2px_rgba(15,23,42,0.04)] outline-none cursor-pointer w-[225px] xl:w-[285px] shrink-0 truncate hover:border-[#36499B]/40 focus:border-[#36499B] focus:ring-2 focus:ring-[#36499B]/15 transition"
            >
              {PAGES_CATALOG.map((p) => (
                <option key={p.id} value={p.id} className="bg-white text-[#232323]">
                  {p.title} ({p.shortLabel})
                </option>
              ))}
            </select>
          </div>
        )}

        {isDesign && (
          <div key="loc-design" className="studio-header-enter flex items-center gap-2 shrink-0">
            <span className="w-px h-4 bg-[#E6E8EC] shrink-0" />
            <div className="flex items-center gap-1.5 shrink-0">
              <WorkspaceSwitcher
                size="md"
                onChange={(wsId) => labActionsRef.current?.selectWorkspace(wsId)}
              />
              <ScreenSearchPicker
                frames={labFrames}
                currentFrameId={labFrameId as LabFrameId}
                onSelectFrame={(id) => onSelectLabFrame?.(id)}
              />
            </div>
          </div>
        )}
      </div>

      {/* ZONE 2 (CENTER): View Controls + Workspace Actions (balanced middle group) */}
      <div className="flex items-center justify-center gap-2 min-w-0 flex-1">
        {isWebUi && (
          <div key="z2-webui" className="studio-header-enter flex items-center gap-2 shrink-0">
            <div
              ref={viewportTabs.containerRef}
              className="relative flex p-[3px] rounded-full bg-[#F1F5FB] border border-[#E2E8F0] shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)] text-xs shrink-0"
            >
              <span
                aria-hidden="true"
                style={viewportTabs.indicatorStyle}
                className="pointer-events-none absolute left-0 top-[3px] bottom-[3px] z-0"
              >
                <span
                  ref={viewportTabs.dropletRef}
                  className="block w-full h-full rounded-full bg-gradient-to-b from-white to-[#F7F9FF] ring-1 ring-[#36499B]/14 shadow-[0_1px_5px_rgba(15,23,42,0.12),inset_0_1px_1px_rgba(255,255,255,1)]"
                />
              </span>
              <button
                ref={viewportTabs.setItemRef('desktop')}
                type="button"
                onClick={() => onViewportChange('desktop')}
                className={`relative z-10 flex items-center justify-center w-[26px] h-[26px] rounded-full transition-colors duration-200 cursor-pointer ${viewport === 'desktop' ? 'text-[#36499B]' : 'text-[#646D82] hover:text-[#232323]'}`}
                title="Desktop viewport (1440px)"
              >
                <Laptop className="w-3.5 h-3.5" strokeWidth={1.85} />
              </button>
              <button
                ref={viewportTabs.setItemRef('tablet')}
                type="button"
                onClick={() => onViewportChange('tablet')}
                className={`relative z-10 flex items-center justify-center w-[26px] h-[26px] rounded-full transition-colors duration-200 cursor-pointer ${viewport === 'tablet' ? 'text-[#36499B]' : 'text-[#646D82] hover:text-[#232323]'}`}
                title="Tablet viewport (768px)"
              >
                <Tablet className="w-3.5 h-3.5" strokeWidth={1.85} />
              </button>
              <button
                ref={viewportTabs.setItemRef('mobile')}
                type="button"
                onClick={() => onViewportChange('mobile')}
                className={`relative z-10 flex items-center justify-center w-[26px] h-[26px] rounded-full transition-colors duration-200 cursor-pointer ${viewport === 'mobile' ? 'text-[#36499B]' : 'text-[#646D82] hover:text-[#232323]'}`}
                title="Mobile viewport (390px)"
              >
                <Smartphone className="w-3.5 h-3.5" strokeWidth={1.85} />
              </button>
            </div>

            <span className="w-px h-4 bg-[#E6E8EC] shrink-0" />

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="relative group shrink-0">
                <button
                  type="button"
                  onClick={() => onForkToLab?.(activePage)}
                  className="flex items-center justify-center w-8 h-8 rounded-full border transition cursor-pointer bg-[#EEF2FA] hover:bg-[#E1EAF8] text-[#36499B] border-[#36499B]/20 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                  title={t({ en: 'Fork to Lab', ja: 'Labへ複製', vi: 'Nhân bản vào Lab' })}
                  aria-label="Fork to Lab"
                >
                  <GitFork className="w-3.5 h-3.5" strokeWidth={1.85} />
                </button>
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 top-full mt-1.5 px-2 py-1 rounded-md bg-[#111625] text-white text-[10.5px] font-medium whitespace-nowrap shadow-lg z-[300]">
                  {t({ en: 'Fork to Lab', ja: 'Labへ複製', vi: 'Nhân bản vào Lab' })}
                </span>
              </div>

              <WebUiSyncButton
                activePage={activePage}
                activePageTitle={activeMeta?.title || activePage}
                activePageRoute={activeMeta?.route || '/en'}
                viewport={viewport}
              />

              <WebUiDiffToggleButton
                compact
                active={Boolean(compareOpen)}
                onToggle={() => onToggleCompare?.()}
              />
            </div>
          </div>
        )}

        {isDesign && (
          <div key="z2-design" className="studio-header-enter flex items-center gap-2 shrink-0">
            {/* View Mode FIRST (Board | Focus), then Device (Desktop | Tablet | Mobile) */}
            <div
              ref={boardFocusTabs.containerRef}
              className="relative shrink-0 flex items-center p-[3px] rounded-full bg-[#F1F5FB] border border-[#E2E8F0] shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)] text-xs"
              role="tablist"
              aria-label="Lab view mode"
            >
              <span
                aria-hidden="true"
                style={boardFocusTabs.indicatorStyle}
                className="pointer-events-none absolute left-0 top-[3px] bottom-[3px] z-0"
              >
                <span
                  ref={boardFocusTabs.dropletRef}
                  className="block w-full h-full rounded-full bg-gradient-to-b from-white to-[#F7F9FF] ring-1 ring-[#36499B]/14 shadow-[0_1px_5px_rgba(15,23,42,0.12),inset_0_1px_1px_rgba(255,255,255,1)]"
                />
              </span>
              <button
                ref={boardFocusTabs.setItemRef('board')}
                type="button"
                role="tab"
                data-demo="view-board"
                aria-selected={viewMode === 'board'}
                onClick={() => labActionsRef.current?.setViewMode('board')}
                className={`relative z-10 flex items-center gap-1 h-[26px] px-2 rounded-full text-[11px] font-medium transition-colors duration-200 cursor-pointer ${viewMode === 'board'
                  ? 'text-[#36499B]'
                  : 'text-[#646D82] hover:text-[#232323]'
                  }`}
                title={t({ en: 'Board View (All screens)', ja: 'ボード表示', vi: 'Chế độ Bảng (Tất cả)' })}
              >
                <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.85} />
                <span>{t({ en: 'Board', ja: 'ボード', vi: 'Bảng' })}</span>
              </button>
              <button
                ref={boardFocusTabs.setItemRef('focus')}
                type="button"
                role="tab"
                data-demo="view-focus"
                aria-selected={viewMode === 'focus'}
                onClick={() => labActionsRef.current?.setViewMode('focus')}
                className={`relative z-10 flex items-center gap-1 h-[26px] px-2 rounded-full text-[11px] font-medium transition-colors duration-200 cursor-pointer ${viewMode === 'focus'
                  ? 'text-[#36499B]'
                  : 'text-[#646D82] hover:text-[#232323]'
                  }`}
                title={t({ en: 'Focus View (Single screen)', ja: 'フォーカス表示', vi: 'Tập trung 1 màn hình' })}
              >
                <Focus className="w-3.5 h-3.5" strokeWidth={1.85} />
                <span>{t({ en: 'Focus', ja: 'フォーカス', vi: 'Tập trung' })}</span>
              </button>
            </div>

            <div
              ref={viewportTabs.containerRef}
              className="relative flex p-[3px] rounded-full bg-[#F1F5FB] border border-[#E2E8F0] shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)] text-xs shrink-0"
            >
              <span
                aria-hidden="true"
                style={viewportTabs.indicatorStyle}
                className="pointer-events-none absolute left-0 top-[3px] bottom-[3px] z-0"
              >
                <span
                  ref={viewportTabs.dropletRef}
                  className="block w-full h-full rounded-full bg-gradient-to-b from-white to-[#F7F9FF] ring-1 ring-[#36499B]/14 shadow-[0_1px_5px_rgba(15,23,42,0.12),inset_0_1px_1px_rgba(255,255,255,1)]"
                />
              </span>
              <button
                ref={viewportTabs.setItemRef('desktop')}
                type="button"
                onClick={() => {
                  onViewportChange('desktop')
                  labActionsRef.current?.applyViewportPreset('desktop')
                }}
                className={`relative z-10 flex items-center justify-center w-[26px] h-[26px] rounded-full transition-colors duration-200 cursor-pointer ${viewport === 'desktop' ? 'text-[#36499B]' : 'text-[#646D82] hover:text-[#232323]'}`}
                title="Desktop viewport (1440px)"
              >
                <Laptop className="w-3.5 h-3.5" strokeWidth={1.85} />
              </button>
              <button
                ref={viewportTabs.setItemRef('tablet')}
                type="button"
                onClick={() => {
                  onViewportChange('tablet')
                  labActionsRef.current?.applyViewportPreset('tablet')
                }}
                className={`relative z-10 flex items-center justify-center w-[26px] h-[26px] rounded-full transition-colors duration-200 cursor-pointer ${viewport === 'tablet' ? 'text-[#36499B]' : 'text-[#646D82] hover:text-[#232323]'}`}
                title="Tablet viewport (768px)"
              >
                <Tablet className="w-3.5 h-3.5" strokeWidth={1.85} />
              </button>
              <button
                ref={viewportTabs.setItemRef('mobile')}
                type="button"
                onClick={() => {
                  onViewportChange('mobile')
                  labActionsRef.current?.applyViewportPreset('mobile')
                }}
                className={`relative z-10 flex items-center justify-center w-[26px] h-[26px] rounded-full transition-colors duration-200 cursor-pointer ${viewport === 'mobile' ? 'text-[#36499B]' : 'text-[#646D82] hover:text-[#232323]'}`}
                title="Mobile viewport (390px)"
              >
                <Smartphone className="w-3.5 h-3.5" strokeWidth={1.85} />
              </button>
            </div>

            <span className="w-px h-4 bg-[#E6E8EC] shrink-0" />

            {/* Design Action Tools grouped cleanly together: Prototype · Export · Comments */}
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="relative group shrink-0">
                <button
                  type="button"
                  onClick={() => labActionsRef.current?.openPrototype()}
                  className="relative flex items-center justify-center w-8 h-8 rounded-full border transition cursor-pointer bg-white border-[#E2E8F0] text-[#36499B] hover:border-[#36499B]/45 hover:bg-[#F8FAFF] shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                  title={t({ en: 'Prototype', ja: 'プロトタイプ', vi: 'Chạy Prototype' })}
                  aria-label="Prototype"
                >
                  <Play className="w-3.5 h-3.5 fill-current" strokeWidth={1.85} />
                  {connectorCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-1 rounded-full text-[9px] leading-none font-bold flex items-center justify-center bg-[#36499B] text-white ring-[1.5px] ring-white shadow-xs tabular-nums">
                      {connectorCount > 99 ? '99+' : connectorCount}
                    </span>
                  )}
                </button>
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 top-full mt-1.5 px-2 py-1 rounded-md bg-[#111625] text-white text-[10.5px] font-medium whitespace-nowrap shadow-lg z-[300]">
                  {t({ en: 'Prototype', ja: 'プロトタイプ', vi: 'Prototype' })}
                  {connectorCount > 0 ? ` (${connectorCount})` : ''}
                </span>
              </div>

              <div data-demo="export" className="inline-flex items-center">
                <FigmaExportMenu
                  compact
                  buttonSize="md"
                  targetName={
                    activeLabFrame
                      ? `${activeLabFrame.shortLabel}${activeLabFrame.version ? ` ${activeLabFrame.version}` : ''}`
                      : labFrameId
                  }
                  frameId={labFrameId}
                  getTargetElement={() => labActionsRef.current?.getExportTargetElement() ?? null}
                  workspaceFrames={labFrames
                    .filter((f) => f.group !== 'generating' && !String(f.id).startsWith('gen-'))
                    .map((f) => ({
                      id: f.id,
                      name: `${f.shortLabel}${f.version ? ` ${f.version}` : ''}`
                    }))}
                  onEnsureBoardMode={() => labActionsRef.current?.ensureBoardMode()}
                />
              </div>

              <div className="relative group shrink-0">
                <button
                  type="button"
                  onClick={() => labActionsRef.current?.toggleCommentMode()}
                  className={`relative flex items-center justify-center w-8 h-8 rounded-full border transition cursor-pointer shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${commentMode
                    ? 'bg-[#7C3AED]/12 border-[#7C3AED]/45 text-[#7C3AED]'
                    : 'bg-white border-[#E2E8F0] text-[#5E6577] hover:border-[#7C3AED]/40 hover:text-[#7C3AED]'
                    }`}
                  title={t({ en: 'Comments', ja: 'コメント', vi: 'Bình luận' })}
                  aria-label="Comments"
                >
                  <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.85} />
                  {openCommentCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full text-[9.5px] leading-none font-bold bg-[#7C3AED] text-white flex items-center justify-center ring-[1.5px] ring-white shadow-xs tabular-nums">
                      {openCommentCount > 99 ? '99+' : openCommentCount}
                    </span>
                  )}
                </button>
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 top-full mt-1.5 px-2 py-1 rounded-md bg-[#111625] text-white text-[10.5px] font-medium whitespace-nowrap shadow-lg z-[300]">
                  {t({ en: 'Comments', ja: 'コメント', vi: 'Bình luận' })}
                  {openCommentCount > 0 ? ` (${openCommentCount})` : ''}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ZONE 3 (RIGHT): Brief · Live Presence · Notifications · Account */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="relative group shrink-0">
          <button
            type="button"
            data-demo="brief"
            onClick={toggleBriefOpen}
            className={`relative flex items-center justify-center w-8 h-8 rounded-full border transition cursor-pointer shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${isBriefOpen
              ? 'bg-gradient-to-b from-[#4E66CC] via-[#36499B] to-[#273880] border-[#36499B] text-white shadow-[0_2px_6px_rgba(54,73,155,0.28)]'
              : 'bg-white hover:bg-[#F8FAFF] border-[#E2E8F0] hover:border-[#36499B]/40 text-[#36499B]'
              }`}
            title={t({ en: 'Design Brief', ja: 'デザインブリーフ', vi: 'Design Brief' })}
            aria-label="Brief"
          >
            <Sparkles className="w-3.5 h-3.5" strokeWidth={1.85} />
            {brief.items.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full text-[9.5px] leading-none font-bold flex items-center justify-center bg-[#36499B] text-white ring-[1.5px] ring-white shadow-xs tabular-nums">
                {brief.items.length > 99 ? '99+' : brief.items.length}
              </span>
            )}
          </button>
          <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-1/2 -translate-x-1/2 top-full mt-1.5 px-2 py-1 rounded-md bg-[#111625] text-white text-[10.5px] font-medium whitespace-nowrap shadow-lg z-[300]">
            {t({ en: 'Design Brief', ja: 'デザインブリーフ', vi: 'Design Brief' })}
            {brief.items.length > 0 ? ` (${brief.items.length})` : ''}
          </span>
        </div>

        <span className="w-px h-4 bg-[#E6E8EC] shrink-0" />

        <PresenceBar />

        <SyncNotificationBell
          size="md"
          onSelectFrame={(id) => onSelectLabFrame?.(id)}
          onSelectPage={onSelectPage}
          onStudioModeChange={onStudioModeChange}
        />

        <LabUserMenu
          profile={profile}
          locale={locale}
          setLocale={setLocale}
          chromeTheme={chromeTheme}
          toggleChromeTheme={toggleChromeTheme}
          onOpenProfile={() => setProfileOpen(true)}
        />
      </div>

      <ProfileSettings
        open={profileOpen}
        profile={profile}
        onSave={(next) => {
          setProfile(next)
          saveProfile(next)
        }}
        onClose={() => setProfileOpen(false)}
      />
    </header>
  )
}

export function App() {
  // Default to Logged In (Admin / TADA) so all features and pages are immediately accessible
  const [role, setRole] = useState<UserRole>('admin')
  const [studioMode, setStudioMode] = useState<StudioMode>(() => {
    try {
      const h = window.location.hash
      if (h.startsWith('#lab')) return 'lab'
      if (h === '#ui' || h.startsWith('#ui/')) return 'ui'
      if (h === '#api' || h.startsWith('#api/')) return 'api'
      return 'reference'
    } catch {
      return 'reference'
    }
  })
  const [renderedMode, setRenderedMode] = useState<StudioMode>(studioMode)
  const [visitedModes, setVisitedModes] = useState<Set<StudioMode>>(() => new Set([studioMode]))
  const visitedModesRef = useRef<Set<StudioMode>>(visitedModes)
  visitedModesRef.current = visitedModes
  const pendingTabRafRef = useRef<number>(0)
  const [, startTabTransition] = useTransition()
  const tabDirectionRef = useRef<'forward' | 'back'>('forward')

  const switchStudioMode = useCallback((next: StudioMode) => {
    setStudioMode((prev) => {
      if (next === prev) return prev
      tabDirectionRef.current =
        STUDIO_TAB_ORDER[next] >= STUDIO_TAB_ORDER[prev] ? 'forward' : 'back'
      return next
    })
    if (pendingTabRafRef.current) {
      cancelAnimationFrame(pendingTabRafRef.current)
      pendingTabRafRef.current = 0
    }
    const commitView = () => {
      startTabTransition(() => {
        setVisitedModes((prev) => {
          if (prev.has(next)) return prev
          const copy = new Set(prev)
          copy.add(next)
          return copy
        })
        setRenderedMode((prev) => (prev === next ? prev : next))
      })
    }
    // On first visit to an unmounted heavy tab, yield 2 animation frames so the header pill glides at 60fps immediately
    if (!visitedModesRef.current.has(next)) {
      pendingTabRafRef.current = requestAnimationFrame(() => {
        pendingTabRafRef.current = requestAnimationFrame(() => {
          pendingTabRafRef.current = 0
          commitView()
        })
      })
    } else {
      commitView()
    }
  }, [])
  const [labFrameId, setLabFrameId] = useState(() => {
    try {
      const h = window.location.hash.replace(/^#lab\/?/, '')
      if (h && isLabFrameId(h)) return h
    } catch {
      /* ignore */
    }
    return LAB_FRAMES[0]?.id || 'welcome'
  })

  // Ensure initial #lab/<frameId> deep links align active workspace on mount so the frame actually renders
  useEffect(() => {
    if (studioMode !== 'lab' || !labFrameId || labFrameId.startsWith('gen-') || labFrameId === 'welcome') {
      return
    }
    const allKnown = getAllLabFrames({ includeRevealTargets: true })
    const activeWs = getWorkspace(loadActiveWorkspaceId())
    const targetMeta = allKnown.find((f) => f.id === labFrameId)
    if (targetMeta && !frameMatchesWorkspace(targetMeta, activeWs)) {
      const ownerWs = resolveWorkspaceForFrame(targetMeta, allKnown)
      if (ownerWs && ownerWs.id !== activeWs.id) {
        setActiveWorkspaceId(ownerWs.id)
      }
    }
    requestBoardPanToFrame(labFrameId)
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('scalably-lab-pan-to-frame', { detail: { frameId: labFrameId } }))
    }, 120)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [activePage, setActivePage] = useState<PageId>('community-147')
  const [lastReferencePage, setLastReferencePage] = useState<PageId>('community-147')
  const [historyStack, setHistoryStack] = useState<PageId[]>(['community-147'])
  const [viewport, setViewport] = useState<StudioViewport>(() => {
    try {
      const vp = new URLSearchParams(window.location.search).get('viewport')
      if (vp === 'mobile' || vp === 'tablet') return vp
      return 'desktop'
    } catch {
      return 'desktop'
    }
  })
  const [compareOpen, setCompareOpen] = useState(false)
  const [forkModal, setForkModal] = useState<{
    pageId: PageId
    html: string
    title: string
    shortLabel: string
    initialIntent: string
    opts?: ForkToLabOptions
  } | null>(null)
  const [htmlReloadTick, setHtmlReloadTick] = useState(0)
  const [labSnapshot, setLabSnapshot] = useState<LabHeaderSnapshot | null>(null)
  const labActionsRef = useRef<LabHeaderActions | null>(null)
  const refScrollContainerRef = useRef<HTMLDivElement | null>(null)
  /** Cache HTML of visited Reference pages so Fork can snapshot without a full map */
  const htmlCacheRef = useRef<Partial<Record<PageId, string>>>({})
  /** Per-fork navigation stack (page ids) for back inside sandbox */
  const forkHistoryRef = useRef<Record<string, PageId[]>>({})
  const navDirectionRef = useRef<'forward' | 'back'>('forward')
  const [, bumpForks] = useState(0)

  // Keep Studio Lab chips in sync when board rename / hide / duplicate / fork changes.
  // Do NOT listen to LAB_GENERATING_CHANGED — progress ticks must not remount App/Lab.
  useEffect(() => {
    const bump = () => bumpForks((n) => n + 1)
    window.addEventListener(LAB_FRAMES_CHANGED, bump)
    return () => {
      window.removeEventListener(LAB_FRAMES_CHANGED, bump)
    }
  }, [])

  const isLoggedIn = role !== 'guest'

  const goLabFrame = (id: string, opts?: { preferId?: boolean }) => {
    // Prefer the requested id. Only fall back to board[0] for truly unknown ids.
    // Falling back during AI ready (frame mid-HMR / mid-reveal) was yanking the
    // canvas to the first artboard instead of the loading slot.
    const allKnown = getAllLabFrames({ includeRevealTargets: true })
    const known =
      allKnown.some((f) => f.id === id) ||
      isLabFrameId(id) ||
      id.startsWith('gen-') ||
      LAB_FRAMES.some((f) => f.id === id)
    const nextId =
      known || opts?.preferId
        ? id
        : allKnown[0]?.id || LAB_FRAMES[0]?.id || 'welcome'

    // Keep workspace aligned with the target frame so BoardCanvas actually renders & pans to it
    if (nextId && !nextId.startsWith('gen-') && nextId !== 'welcome') {
      const ownerWs = resolveWorkspaceForFrame(nextId, allKnown)
      if (ownerWs && ownerWs.id !== loadActiveWorkspaceId()) {
        setActiveWorkspaceId(ownerWs.id)
      }
    }

    setLabFrameId(nextId)
    switchStudioMode('lab')
    const next = `#lab/${nextId}`
    if (window.location.hash !== next) {
      window.history.pushState({ studioMode: 'lab', labFrameId: nextId }, '', next)
    }
    requestBoardPanToFrame(nextId)
  }

  const prepareLabForBrief = (frameId: string) => {
    const activeSlot = getActiveTargetSlot()
    if (activeSlot) {
      pinArtboardPosition(frameId, activeSlot.x, activeSlot.y)
      if (activeSlot.width && activeSlot.height) {
        setFrameDimensions(
          frameId,
          { width: activeSlot.width, height: activeSlot.height },
          resolveViewportFromWidth(activeSlot.width)
        )
      }
    }
    bumpForks((n) => n + 1)
    goLabFrame(frameId)
  }

  const revealInFlightUntilRef = useRef(0)

  // Skeleton only when LAB_STATUS=generating (AI started). Copy alone stays queued — no skeleton.
  // Ready → fade in-place then swap artboard (keep screen pos).
  useEffect(() => {
    let cancelled = false
    let lastReadyAt = ''
    let lastGeneratingAt = ''
    let revealTimer: number | null = null

    const finalizeReveal = (
      readyFrameId: string,
      readyFrameIds?: string[],
      connectors?: StatusConnector[],
      opts?: { promptId?: string; jobFrameIds?: string[]; briefWorkspaceId?: string }
    ) => {
      const width = 1280
      const height = 900
      const gens = loadGeneratingSessions()
      const toIds =
        readyFrameIds && readyFrameIds.length
          ? readyFrameIds
          : [readyFrameId]
      // Parallel-safe: only swap/clear the skeleton pack for this job
      const packGens = (() => {
        if (opts?.promptId) {
          const byPrompt = gens.filter((g) => g.promptId === opts.promptId)
          if (byPrompt.length) return byPrompt
        }
        if (opts?.jobFrameIds?.length) {
          const set = new Set(opts.jobFrameIds)
          const byJob = gens.filter((g) => set.has(g.id))
          if (byJob.length) return byJob
        }
        if (gens.length <= toIds.length) return gens
        // Fallback: match by count from the end (newest parallel pack)
        return gens.slice(-toIds.length)
      })()
      const genIds = packGens.map((g) => g.id)
      const startWorkspace =
        opts?.briefWorkspaceId ||
        packGens.find((g) => g.workspaceId)?.workspaceId ||
        gens.find((g) => g.workspaceId)?.workspaceId ||
        loadActiveWorkspaceId()
      const allReadyFrames = getAllLabFrames({ includeRevealTargets: true })
      const before = layoutBoardArtboards(
        filterFramesByWorkspace(allReadyFrames, startWorkspace),
        width,
        height
      )
      const isRedesignTargetElsewhere = Boolean(
        packGens[0]?.targetFrameId &&
          !frameMatchesWorkspace(
            allReadyFrames.find((f) => f.id === packGens[0]?.targetFrameId) || {
              id: packGens[0]!.targetFrameId!,
              title: packGens[0]!.targetFrameId!,
              shortLabel: packGens[0]!.targetFrameId!
            },
            getWorkspace(startWorkspace)
          )
      )

      // Keep newly created flow/screens right inside the active workspace where user ran AI
      if (startWorkspace === 'ws-demo') {
        rememberDemoFrameIds(toIds)
      } else if (startWorkspace !== 'ws-scalably' && !isRedesignTargetElsewhere) {
        rememberCustomWorkspaceFrameIds(startWorkspace, toIds)
      }
      const resolvedWs =
        startWorkspace !== 'ws-scalably' && !isRedesignTargetElsewhere
          ? getWorkspace(startWorkspace)
          : resolveWorkspaceForFrame(readyFrameId, allReadyFrames, startWorkspace)

      const sameCountAndWs = genIds.length === toIds.length && startWorkspace === resolvedWs.id
      if (sameCountAndWs) {
        // Keep 1:1 slot coordinates on the same workspace
        pinArtboardSwap(
          genIds,
          toIds,
          before,
          packGens.map((g) => g.targetFrameId)
        )
      } else {
        // Multi-screen expansion (1 skeleton -> N flow screens) or cross-workspace: avoid pinning 1 frame away from its lane siblings
        for (const tid of toIds) clearArtboardPin(tid)
      }

      const fromLayout = before.find((l) => l.id === genIds[0])
      const fromX = fromLayout?.x ?? 80
      const fromY = fromLayout?.y ?? 80
      setActiveWorkspaceId(resolvedWs.id)
      applyFlowConnectorsFromStatus(connectors, toIds)

      // Navigate to ready frame FIRST — clearing gen-* before this left Focus/Board
      // on a deleted skeleton id for 1 paint → white/blank until reload.
      goLabFrame(readyFrameId, { preferId: true })

      const after = layoutBoardArtboards(
        filterFramesByWorkspace(allReadyFrames, resolvedWs.id),
        width,
        height
      )
      const toLayout = after.find((l) => l.id === readyFrameId)
      const toX = toLayout?.x ?? fromX
      const toY = toLayout?.y ?? fromY
      window.dispatchEvent(
        new CustomEvent(LAB_ARTBOARD_SWAP, {
          detail: {
            fromId: genIds[0],
            toId: readyFrameId,
            fromX,
            fromY,
            toX,
            toY,
            forcePan: !sameCountAndWs || Math.abs(fromY - toY) > 40
          }
        })
      )
      window.setTimeout(() => {
        window.dispatchEvent(
          new CustomEvent('scalably-lab-pan-to-frame', { detail: { frameId: readyFrameId } })
        )
      }, 220)

      revealInFlightUntilRef.current = Date.now() + 2500
      const remaining = gens.filter((g) => !genIds.includes(g.id))
      const tearDown = () => {
        revealInFlightUntilRef.current = 0
        if (remaining.length) removeGeneratingSessionsByIds(genIds)
        else clearGeneratingSessions()
        bumpForks((n) => n + 1)
        void writeLabStatus(
          remaining.length
            ? {
              status: 'generating',
              frameId: remaining[0].id,
              frameIds: remaining.map((s) => s.id),
              promptId: remaining[0].promptId,
              message: 'Other parallel AI jobs still running…'
            }
            : {
              status: 'idle',
              frameId: readyFrameId,
              frameIds: toIds,
              activeWorkspaceId: resolvedWs.id,
              promptId: opts?.promptId
            }
        )
      }
      // Give React + Vite HMR one frame to mount the ready component before gen teardown
      window.setTimeout(tearDown, 120)
    }

    // Adaptive poll: snappy while AI is active, quiet when idle (less fetch + less main-thread work).
    let pollMs = 1200
    let intervalId = 0
    const schedulePoll = (ms: number) => {
      pollMs = ms
      if (intervalId) window.clearInterval(intervalId)
      intervalId = window.setInterval(() => {
        void tick()
      }, pollMs)
    }

    const tick = async () => {
      const latest = await fetchPromptLatest()
      const status = await fetchLabStatus()
      if (cancelled || !status) return

      const nextPoll =
        status.status === 'generating' || status.status === 'ready' ? 800 : 2500
      if (nextPoll !== pollMs) schedulePoll(nextPoll)

      // Check if this action is an element-level edit or Web UI 1-1 sync (must not spawn Lab skeletons)
      const isElementScope =
        status.scope === 'element' ||
        status.scope === 'webui-sync' ||
        (latest as any)?.source === 'inspect-element' ||
        (latest as any)?.source === 'webui-sync' ||
        (latest as any)?.scope === 'element' ||
        (latest as any)?.scope === 'webui-sync'

      // AI started → show skeleton(s) (not on Copy / queued)
      // IMPORTANT: If editing an element, do NOT navigate away or spawn full-screen skeletons!
      if (status.status === 'generating') {
        if (isElementScope) {
          // Keep designer directly on their active screen — in-place element overlay handles feedback!
          return
        }
        // Watchdog: chỉ gỡ skeleton nếu Agent im > 6 phút (flow AI thật lâu hơn 45s)
        const genStartedAt = status.updatedAt ? new Date(status.updatedAt).getTime() : 0
        const now = Date.now()
        if (genStartedAt > 0 && now - genStartedAt > LAB_WATCHDOG_MS) {
          console.warn('[Studio Watchdog] Generation timed out after 6m. Clearing stuck skeleton.')
          clearGeneratingSessions()
          bumpForks((n) => n + 1)
          void writeLabStatus({
            status: 'idle',
            message: 'Timeout: AI Agent did not respond after 6m. Please click Run AI again.'
          })
          if (latest?.id && latest.status === 'active') {
            void patchPromptHistoryStatus(latest.id, 'queued', {
              message: 'Timeout: AI Agent did not respond in 6m.'
            })
          }
          return
        }

        // Parallel-safe: ONLY spawn skeletons for jobs in PROMPT_JOBS (active).
        // Do NOT scan all PROMPT_HISTORY active rows — stale burst/smoke tests flooded the board.
        const hist = await fetchPromptHistory()
        const jobsFile = await fetchPromptJobs()
        const liveJobIds = new Set(
          (jobsFile?.jobs || [])
            .filter((j) => j && j.status === 'active' && j.scope !== 'element' && (j.scope as string) !== 'webui-sync')
            .map((j) => j.id)
        )
        const fromJobs = (hist?.entries || []).filter(
          (e) =>
            e &&
            liveJobIds.has(e.id) &&
            e.status === 'active' &&
            e.generatingFrameId &&
            (e as { scope?: string }).scope !== 'element' &&
            (e as { scope?: string }).scope !== 'webui-sync' &&
            (e as { source?: string }).source !== 'inspect-element' &&
            (e as { source?: string }).source !== 'webui-sync'
        )
        // Fallback: jobs ledger has gens but history row missing
        const ledgerOnly = (jobsFile?.jobs || [])
          .filter(
            (j) =>
              j.status === 'active' &&
              j.scope !== 'element' &&
              (j.scope as string) !== 'webui-sync' &&
              j.generatingFrameId &&
              !fromJobs.some((e) => e.id === j.id)
          )
          .map((j) => ({
            id: j.id,
            generatingFrameId: j.generatingFrameId!,
            intent: j.intent || '',
            status: 'active' as const,
            at: ''
          }))
        const activeJobs = [...fromJobs, ...ledgerOnly]
        const jobList =
          activeJobs.length > 0
            ? [...activeJobs].sort((a, b) => String(a.at || '').localeCompare(String(b.at || '')))
            : latest?.status === 'active' &&
              latest.generatingFrameId &&
              liveJobIds.has(latest.id)
              ? [latest]
              : status.status === 'generating' &&
                status.promptId &&
                status.frameId &&
                liveJobIds.has(status.promptId)
                ? [
                  {
                    id: status.promptId,
                    generatingFrameId:
                      (Array.isArray(status.jobFrameIds) && status.jobFrameIds[0]) ||
                      status.frameId,
                    intent: status.message || '',
                    status: 'active' as const
                  }
                ]
                : []

        const brief = loadBrief()
        let spawnedAny = false
        let focusId: string | null = null
        let spawnedWorkspaceId: string | undefined
        for (const job of jobList) {
          const jobBaseId = job.generatingFrameId
          if (!jobBaseId) continue
          const already = loadGeneratingSessions()
          const alreadyHasJob = already.some(
            (s) =>
              s.id === jobBaseId ||
              s.id.startsWith(`${jobBaseId}-`) ||
              (job.id && s.promptId === job.id)
          )
          if (alreadyHasJob) continue

          const jobWs =
            (job as { activeWorkspaceId?: string }).activeWorkspaceId ||
            (job.id && latest?.id === job.id ? latest.activeWorkspaceId : undefined) ||
            status.activeWorkspaceId ||
            loadActiveWorkspaceId()
          if (!spawnedWorkspaceId) spawnedWorkspaceId = jobWs

          const target = detectBriefTarget(brief, job as never)
          const titles =
            brief.flow === 'new-screen' && (brief.screens?.length || 0) > 0
              ? [...brief.screens!]
              : [job.intent || brief.intent || status.message || 'Brief design']
          const pack = createGeneratingSessionsPack({
            baseId: jobBaseId,
            intent: job.intent || brief.intent || status.message || 'Brief design',
            titles,
            targetFrameId: target.targetFrameId,
            group: target.group,
            isNewGroup: target.isNewGroup,
            append: loadGeneratingSessions().length > 0,
            promptId: job.id,
            workspaceId: jobWs
          })
          const anchor = getActiveTargetSlot()
          if (anchor && pack.length) {
            const row = ensureSlotRow(
              pack.length,
              pack.map((s) => s.title)
            )
            pack.forEach((session, i) => {
              const slot = row[i] || {
                x: anchor.x + i * (anchor.width + 80),
                y: anchor.y,
                width: anchor.width,
                height: anchor.height
              }
              pinArtboardPosition(session.id, slot.x, slot.y)
              if (slot.width && slot.height) {
                setFrameDimensions(
                  session.id,
                  { width: slot.width, height: slot.height },
                  resolveViewportFromWidth(slot.width)
                )
              }
            })
            consumeSlotRow(row.length ? row : [anchor])
          }
          spawnedAny = true
          focusId = pack[0]?.id || focusId
          if (job.id && (job.status === 'queued' || job.status === 'pending')) {
            void patchPromptHistoryStatus(job.id, 'active')
          }
        }

        const key =
          jobList.map((j) => j.id || j.generatingFrameId).join('|') ||
          latest?.id ||
          status.promptId ||
          status.frameId ||
          'generating'
        if (spawnedAny) {
          lastGeneratingAt = key
          if (spawnedWorkspaceId && spawnedWorkspaceId !== loadActiveWorkspaceId()) {
            setActiveWorkspaceId(spawnedWorkspaceId)
          }
          bumpForks((n) => n + 1)
          if (focusId) goLabFrame(focusId)
        } else if (loadGeneratingSessions().some((s) => s.phase === 'generating')) {
          lastGeneratingAt = key
        }
      }

      const readyFrameId =
        status.frameId ||
        (Array.isArray(status.frameIds) ? status.frameIds.find(Boolean) : undefined)
      if (status.status === 'ready' && readyFrameId) {
        if (isElementScope) {
          // Element edit finished — do NOT clear or swap screen sessions
          const stamp = status.updatedAt || readyFrameId
          if (stamp !== lastReadyAt) {
            lastReadyAt = stamp
            if (latest?.id && latest.status === 'active') {
              void patchPromptHistoryStatus(latest.id, 'done', {
                labFrameId: readyFrameId,
                message: status.message
              })
            }
            void writeLabStatus({
              status: 'idle',
              frameId: readyFrameId,
              message: status.message
            })
          }
          return
        }

        const stamp = `${status.promptId || ''}::${status.updatedAt || readyFrameId}`
        if (stamp === lastReadyAt) return
        lastReadyAt = stamp
        const donePromptId = status.promptId || latest?.id

        // Prefer real ready frame ids from status; jobFrameIds are skeleton ids
        const revealToIds =
          Array.isArray(status.frameIds) &&
            status.frameIds.length &&
            !status.frameIds.every((id: string) => String(id).startsWith('gen-'))
            ? status.frameIds
            : [readyFrameId]

        if (
          donePromptId &&
          (latest?.status === 'queued' ||
            latest?.status === 'pending' ||
            latest?.status === 'active' ||
            status.promptId)
        ) {
          void patchPromptHistoryStatus(donePromptId, 'done', {
            labFrameId: readyFrameId,
            labFrameIds: revealToIds,
            message: status.message
          })
        }

        const gens = loadGeneratingSessions()
        let briefWsFromRun =
          status.activeWorkspaceId ||
          (status.promptId && latest?.id === status.promptId ? latest?.activeWorkspaceId : undefined) ||
          gens.find((g) => (status.promptId ? g.promptId === status.promptId : true))?.workspaceId
        if (!briefWsFromRun && donePromptId) {
          const hist = await fetchPromptHistory().catch(() => null)
          briefWsFromRun = hist?.entries?.find((e) => e.id === donePromptId)?.activeWorkspaceId
        }
        const jobSkeletonIds =
          Array.isArray(status.jobFrameIds) && status.jobFrameIds.length
            ? status.jobFrameIds
            : gens
              .filter((g) => (status.promptId ? g.promptId === status.promptId : true))
              .map((g) => g.id)
              .slice(0, revealToIds.length)
        const matchedSkeletons = gens.filter((g) =>
          jobSkeletonIds.length ? jobSkeletonIds.includes(g.id) : false
        )
        const genId =
          matchedSkeletons[0]?.id || (!status.jobFrameIds?.length ? gens[0]?.id : undefined)
        if (!genId) {
          // Agent skipped skeleton or watchdog cleared it — keep inside Brief's originating workspace & pan directly onto ready frame
          const startWorkspace = briefWsFromRun || loadActiveWorkspaceId()
          if (startWorkspace === 'ws-demo') {
            rememberDemoFrameIds(revealToIds)
          } else if (startWorkspace !== 'ws-scalably') {
            rememberCustomWorkspaceFrameIds(startWorkspace, revealToIds)
          }
          const resolvedWs =
            startWorkspace !== 'ws-scalably'
              ? getWorkspace(startWorkspace)
              : resolveWorkspaceForFrame(
                  readyFrameId,
                  getAllLabFrames({ includeRevealTargets: true }),
                  startWorkspace
                )
          setActiveWorkspaceId(resolvedWs.id)
          bumpForks((n) => n + 1)
          applyFlowConnectorsFromStatus(status.connectors, revealToIds)
          goLabFrame(readyFrameId, { preferId: true })
          requestBoardPanToFrame(readyFrameId)
          window.setTimeout(() => {
            window.dispatchEvent(
              new CustomEvent('scalably-lab-pan-to-frame', { detail: { frameId: readyFrameId } })
            )
          }, 220)
          void writeLabStatus({
            status: loadGeneratingSessions().length ? 'generating' : 'idle',
            frameId: readyFrameId,
            frameIds: revealToIds,
            activeWorkspaceId: resolvedWs.id,
            promptId: status.promptId,
            message: status.message
          })
          return
        }

        const startWsEarly =
          briefWsFromRun ||
          gens.find((g) => (status.promptId ? g.promptId === status.promptId : true))?.workspaceId ||
          loadActiveWorkspaceId()
        const earlyAll = getAllLabFrames({ includeRevealTargets: true })
        const earlyGenTarget = gens.find((g) =>
          status.promptId ? g.promptId === status.promptId : true
        )?.targetFrameId
        const isEarlyRedesignElsewhere = Boolean(
          earlyGenTarget &&
            !frameMatchesWorkspace(
              earlyAll.find((f) => f.id === earlyGenTarget) || {
                id: earlyGenTarget,
                title: earlyGenTarget,
                shortLabel: earlyGenTarget
              },
              getWorkspace(startWsEarly)
            )
        )
        if (startWsEarly === 'ws-demo') {
          rememberDemoFrameIds(revealToIds)
        } else if (startWsEarly !== 'ws-scalably' && !isEarlyRedesignElsewhere) {
          rememberCustomWorkspaceFrameIds(startWsEarly, revealToIds)
        }

        const revealed = beginGeneratingRevealPack(revealToIds, {
          sessionIds: jobSkeletonIds,
          promptId: status.promptId
        })
        bumpForks((n) => n + 1)
        if (revealed[0]?.id) goLabFrame(revealed[0].id, { preferId: true })
        const readyConnectors = status.connectors

        if (revealTimer != null) window.clearTimeout(revealTimer)
        revealTimer = window.setTimeout(() => {
          if (cancelled) return
          // Wait for Vite HMR to register the ready frame — swapping too early = blank screen
          const tryFinalize = (attempt = 0) => {
            if (cancelled) return
            const registered =
              LAB_FRAMES.some((f) => f.id === readyFrameId) ||
              (getAllLabFrames({ includeRevealTargets: true }).some(
                (f) => f.id === readyFrameId && !String(readyFrameId).startsWith('gen-')
              ) &&
                !String(readyFrameId).startsWith('gen-'))
            if (registered || attempt >= 40) {
              finalizeReveal(readyFrameId, revealToIds, readyConnectors, {
                promptId: status.promptId,
                jobFrameIds: jobSkeletonIds,
                briefWorkspaceId: briefWsFromRun
              })
              return
            }
            window.setTimeout(() => tryFinalize(attempt + 1), 100)
          }
          tryFinalize()
        }, 500)
      }

      if (status.status === 'idle') {
        if (
          status.activeWorkspaceId &&
          Array.isArray(status.frameIds) &&
          status.frameIds.length &&
          !status.frameIds.every((id: string) => String(id).startsWith('gen-'))
        ) {
          if (status.activeWorkspaceId === 'ws-demo') {
            rememberDemoFrameIds(status.frameIds)
          } else if (status.activeWorkspaceId !== 'ws-scalably') {
            rememberCustomWorkspaceFrameIds(status.activeWorkspaceId, status.frameIds)
          }
        }
        const gens = loadGeneratingSessions()
        const activeReveal = Date.now() < revealInFlightUntilRef.current
        if (gens.length > 0 && !activeReveal) {
          clearGeneratingSessions()
          bumpForks((n) => n + 1)
        } else {
          pruneStaleGeneratingSessions()
        }
      }
    }
    const onPrompt = () => {
      schedulePoll(800)
      void tick()
    }
    schedulePoll(1200)
    window.addEventListener(PROMPT_HISTORY_CHANGED, onPrompt)
    void tick()
    return () => {
      cancelled = true
      window.clearInterval(intervalId)
      if (revealTimer != null) window.clearTimeout(revealTimer)
      window.removeEventListener(PROMPT_HISTORY_CHANGED, onPrompt)
    }
  }, [LAB_WATCHDOG_MS])

  const commitForkToLab = (
    target: PageId,
    html: string,
    intent: string,
    opts?: ForkToLabOptions
  ): string => {
    const meta = PAGES_CATALOG.find((p) => p.id === target)
    const fork = createFork({
      sourcePageId: target,
      title: meta?.title || target,
      html,
      intent
    })
    forkHistoryRef.current[fork.id] = [target]
    bumpForks((n) => n + 1)
    goLabFrame(fork.id)
    if (opts?.showToast !== false) {
      showPlaygroundToast(
        `Forked · ${meta?.shortLabel || target} — Inspector for tweaks, or full AI redesign`,
        'info',
        {
          actionLabel: 'Redesign with AI',
          durationMs: 10000,
          onAction: () => {
            prepareForkRedesignFromId(fork.id, {
              replace: true,
              intent: intent || undefined
            })
          }
        }
      )
    }
    return fork.id
  }

  const handleForkToLab = (pageId?: PageId, opts?: ForkToLabOptions): string | null => {
    const target = pageId || activePage
    const html =
      htmlCacheRef.current[target] || resolvePageHtml(target, viewport)
    if (!html) {
      showPlaygroundToast(
        'Open the Reference page first to let it render, then click Fork.',
        'warning'
      )
      return null
    }
    htmlCacheRef.current[target] = html
    const meta = PAGES_CATALOG.find((p) => p.id === target)
    if (opts?.skipPrompt) {
      return commitForkToLab(target, html, (opts.intent || '').trim(), opts)
    }
    setForkModal({
      pageId: target,
      html,
      title: meta?.title || target,
      shortLabel: meta?.shortLabel || target,
      initialIntent: opts?.intent || '',
      opts
    })
    return null
  }

  const openReferencePage = (pageId: PageId) => {
    navDirectionRef.current = 'forward'
    switchStudioMode('reference')
    setActivePage(pageId)
    setLastReferencePage(pageId)
    window.history.pushState(
      { pageId, studioMode: 'reference' },
      '',
      `#${pageId}`
    )
  }

  const navigateInFork = (forkId: string, pageId: PageId): 'swapped' | 'missing' => {
    const meta = PAGES_CATALOG.find((p) => p.id === pageId)
    const applyHtml = (html: string) => {
      htmlCacheRef.current[pageId] = html
      updateForkPage(forkId, {
        sourcePageId: pageId,
        title: meta?.title || pageId,
        html
      })
      const stack = forkHistoryRef.current[forkId] || []
      if (stack[stack.length - 1] !== pageId) {
        forkHistoryRef.current[forkId] = [...stack, pageId]
      }
      bumpForks((n) => n + 1)
    }

    const html = htmlCacheRef.current[pageId] || resolvePageHtml(pageId, viewport)
    if (html) {
      applyHtml(html)
      return 'swapped'
    }
    if (CLONED_PAGE_FILES[pageId]) {
      void loadClonedPageHtml(pageId, viewport).then((loaded) => {
        if (loaded) applyHtml(loaded)
      })
      return 'swapped'
    }
    showPlaygroundToast(
      `Lab fork: no cloned HTML available for ${meta?.shortLabel || pageId}`,
      'info'
    )
    return 'missing'
  }

  const goBackInFork = (forkId: string) => {
    const stack = forkHistoryRef.current[forkId] || []
    if (stack.length < 2) return
    const nextStack = stack.slice(0, -1)
    const prev = nextStack[nextStack.length - 1]
    const meta = PAGES_CATALOG.find((p) => p.id === prev)
    const applyBack = (html: string) => {
      htmlCacheRef.current[prev] = html
      updateForkPage(forkId, {
        sourcePageId: prev,
        title: meta?.title || prev,
        html
      })
      forkHistoryRef.current[forkId] = nextStack
      bumpForks((n) => n + 1)
    }
    const html = htmlCacheRef.current[prev] || resolvePageHtml(prev, viewport)
    if (html) {
      applyBack(html)
      return
    }
    if (CLONED_PAGE_FILES[prev]) {
      void loadClonedPageHtml(prev, viewport).then((loaded) => {
        if (loaded) applyBack(loaded)
      })
      return
    }
    showPlaygroundToast(`Lab fork: cannot navigate back · ${prev}`, 'info')
  }

  const handleStudioModeChange = (mode: StudioMode) => {
    switchStudioMode(mode)
    if (mode === 'lab') {
      goLabFrame(labFrameId)
    } else if (mode === 'ui') {
      window.history.pushState({ studioMode: 'ui' }, '', '#ui')
    } else if (mode === 'api') {
      window.history.pushState({ studioMode: 'api' }, '', '#api')
    } else {
      const page = lastReferencePage || activePage || 'community-147'
      setActivePage(page)
      window.history.pushState({ pageId: page, studioMode: 'reference' }, '', `#${page}`)
    }
  }

  const handleViewportChange = (next: StudioViewport) => {
    setViewport(next)
    const url = new URL(window.location.href)
    if (next === 'mobile' || next === 'tablet') url.searchParams.set('viewport', next)
    else url.searchParams.delete('viewport')
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
  }

  // Native In-UI Navigation Handler with History Tracking
  const handleNavigate = (
    pageId: PageId,
    opts?: { direction?: 'forward' | 'back' | 'auto' }
  ) => {
    if (opts?.direction === 'back') {
      navDirectionRef.current = 'back'
    } else if (opts?.direction === 'auto') {
      const curIdx = PAGES_CATALOG.findIndex((p) => p.id === activePage)
      const nextIdx = PAGES_CATALOG.findIndex((p) => p.id === pageId)
      navDirectionRef.current =
        curIdx >= 0 && nextIdx >= 0 && nextIdx < curIdx ? 'back' : 'forward'
    } else {
      navDirectionRef.current = 'forward'
    }
    switchStudioMode('reference')
    setLastReferencePage(pageId)
    setHistoryStack((prev) => [...prev, pageId])
    setActivePage(pageId)
    if (window.location.hash !== `#${pageId}`) {
      window.history.pushState({ pageId, studioMode: 'reference' }, '', `#${pageId}`)
    }
  }

  // Smart Go Back Handler
  const handleGoBack = () => {
    navDirectionRef.current = 'back'
    if (historyStack.length > 1) {
      const newStack = [...historyStack]
      newStack.pop() // remove current
      const prev = newStack[newStack.length - 1]
      setHistoryStack(newStack)
      setActivePage(prev)
      window.history.pushState({ pageId: prev }, '', `#${prev}`)
    } else {
      setActivePage('community-147')
      window.history.pushState({ pageId: 'community-147' }, '', '#community-147')
    }
  }

  // Reset scroll on viewport switch (page crossfade handles its own scroll snapshot + reset)
  useEffect(() => {
    refScrollContainerRef.current?.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, [viewport])

  // Sync with browser Back/Forward buttons via HTML5 History
  useEffect(() => {
    const applyHash = () => {
      const raw = window.location.hash.replace('#', '')
      if (raw.startsWith('lab/') || raw === 'lab') {
        const id = raw === 'lab' ? LAB_FRAMES[0]?.id : raw.slice(4)
        switchStudioMode('lab')
        if (id && isLabFrameId(id)) {
          if (!id.startsWith('gen-') && id !== 'welcome') {
            const allKnown = getAllLabFrames({ includeRevealTargets: true })
            const ownerWs = resolveWorkspaceForFrame(id, allKnown)
            if (ownerWs && ownerWs.id !== loadActiveWorkspaceId()) {
              setActiveWorkspaceId(ownerWs.id)
            }
          }
          setLabFrameId(id)
          requestBoardPanToFrame(id)
          window.setTimeout(() => {
            window.dispatchEvent(new CustomEvent('scalably-lab-pan-to-frame', { detail: { frameId: id } }))
          }, 120)
        }
        return
      }
      if (raw === 'ui' || raw.startsWith('ui/')) {
        switchStudioMode('ui')
        return
      }
      if (raw === 'api' || raw.startsWith('api/')) {
        switchStudioMode('api')
        return
      }
      if (raw && PAGES_CATALOG.some((p) => p.id === raw)) {
        switchStudioMode('reference')
        setActivePage(raw as PageId)
        setLastReferencePage(raw as PageId)
        setHistoryStack([raw as PageId])
      }
    }
    applyHash()

    const handlePopState = () => applyHash()
    window.addEventListener('popstate', handlePopState)
    window.addEventListener('hashchange', handlePopState)
    return () => {
      window.removeEventListener('popstate', handlePopState)
      window.removeEventListener('hashchange', handlePopState)
    }
  }, [])

  const [activeClonedHtml, setActiveClonedHtml] = useState<{
    key: string
    html: string
  } | null>(null)

  useEffect(() => {
    const onRefresh = () => {
      invalidateClonedHtmlCache()
      setHtmlReloadTick((n) => n + 1)
    }
    window.addEventListener('scalably-sync-activity-refresh', onRefresh)
    return () => window.removeEventListener('scalably-sync-activity-refresh', onRefresh)
  }, [])

  useEffect(() => {
    if (studioMode !== 'reference') return
    if (activePage === 'home' || activePage === 'crowdfunding-page') return
    if (!CLONED_PAGE_FILES[activePage]) return
    const key = `${activePage}:${viewport}:${htmlReloadTick}`
    const cached = getCachedClonedHtml(activePage, viewport)
    if (cached !== undefined) {
      htmlCacheRef.current[activePage] = cached
      setActiveClonedHtml({ key, html: cached })
      return
    }
    let cancelled = false
    void loadClonedPageHtml(activePage, viewport).then((html) => {
      if (cancelled || html === undefined) return
      htmlCacheRef.current[activePage] = html
      setActiveClonedHtml({ key, html })
    })
    return () => {
      cancelled = true
    }
  }, [studioMode, activePage, viewport, htmlReloadTick])

  // Helper for rendering cloned HTML views with uniform auth & action delegation
  const renderClonedPage = (html: string, title: string, pageId: PageId) => {
    htmlCacheRef.current[pageId] = html
    const view = (
      <ClonedHtmlView
        key={`${pageId}-${viewport}-${htmlReloadTick}`}
        html={html}
        title={title}
        pageId={pageId}
        isLoggedIn={isLoggedIn}
        onNavigate={handleNavigate}
        onGoBack={handleGoBack}
        onLoginSuccess={() => setRole('admin')}
        onLogout={() => setRole('guest')}
      />
    )
    if (viewport === 'mobile' || viewport === 'tablet') {
      return (
        <IframeViewportFrame
          key={`iframe-${pageId}-${viewport}-${htmlReloadTick}`}
          width={VIEWPORT_WIDTHS[viewport]}
          minHeight={viewport === 'mobile' ? 844 : 1024}
          title={`${title} (${viewport})`}
        >
          {view}
        </IframeViewportFrame>
      )
    }
    return view
  }

  const renderActivePageContent = () => {
    let inner: React.ReactNode
    let isReady = true
    // 1. Auth & Public
    // Home = live landing (/en), not the old fake Admin/Member playground shells
    if (activePage === 'home') {
      inner = <LiveOriginalHome onNavigate={handleNavigate} />
    } else if (activePage === 'crowdfunding-page') {
      inner = <CrowdfundingPage />
    } else if (CLONED_PAGE_FILES[activePage]) {
      const key = `${activePage}:${viewport}:${htmlReloadTick}`
      const meta = PAGES_CATALOG.find((p) => p.id === activePage)
      const html =
        activeClonedHtml?.key === key
          ? activeClonedHtml.html
          : getCachedClonedHtml(activePage, viewport) ?? htmlCacheRef.current[activePage]
      if (html !== undefined) {
        inner = renderClonedPage(html, meta?.title || activePage, activePage)
      } else {
        isReady = false
        inner = (
          <div className="min-h-[420px] flex items-center justify-center bg-[#F8FAFF] text-[#777E90] text-sm">
            Loading {meta?.shortLabel || activePage}…
          </div>
        )
      }
    } else {
      inner = <LiveOriginalHome onNavigate={handleNavigate} />
    }

    return (
      <PageCrossfadeStage
        pageKey={`${activePage}:${htmlReloadTick}`}
        isReady={isReady}
        direction={navDirectionRef.current}
        scrollContainerRef={refScrollContainerRef}
      >
        {inner}
      </PageCrossfadeStage>
    )
  }

  const cycleRole = () => {
    const nextRole: UserRole = role === 'admin' ? 'member' : role === 'member' ? 'guest' : 'admin'
    setRole(nextRole)
    showPlaygroundToast(`Role: ${nextRole.toUpperCase()} (${nextRole === 'guest' ? 'Logged out' : 'Logged in'})`, 'info')
  }

  return (
    <BriefProvider>
      <LabLocaleProvider>
        <ScreenDataModeProvider>
          <PresenceProvider>
            <LabBridgeProvider
              value={{
                isLoggedIn,
                getCachedHtml: (id) => htmlCacheRef.current[id],
                navigateInFork,
                goBackInFork,
                openReferencePage,
                forkPageToLab: (pageId, opts) => handleForkToLab(pageId, opts),
                onLoginSuccess: () => setRole('admin'),
                onLogout: () => setRole('guest')
              }}
            >
              <PresenceViewSync
                studioMode={studioMode}
                activePage={activePage}
                labFrameId={labFrameId}
              />
              <PresenceCursors />
              <div
                className="relative h-screen max-h-screen overflow-hidden flex flex-col bg-[#F8FAFF] text-[#232323]"
              >
                <main
                  className="flex-1 min-h-0 overflow-hidden text-[#232323] flex flex-col"
                >
                  <StudioTopNav
                    studioMode={studioMode}
                    onStudioModeChange={handleStudioModeChange}
                    activePage={activePage}
                    onSelectPage={(id) => handleNavigate(id, { direction: 'auto' })}
                    viewport={viewport}
                    onViewportChange={handleViewportChange}
                    onForkToLab={handleForkToLab}
                    onSelectLabFrame={goLabFrame}
                    labFrameId={labFrameId}
                    compareOpen={compareOpen}
                    onToggleCompare={() => setCompareOpen((v) => !v)}
                    labSnapshot={labSnapshot}
                    labActionsRef={labActionsRef}
                  />

                  <div className="relative flex-1 min-h-0 overflow-hidden bg-[#F8FAFF]">
                    {visitedModes.has('lab') && (
                      <div
                        key="tab-lab"
                        aria-hidden={renderedMode !== 'lab'}
                        className={`absolute inset-0 flex flex-col min-h-0 transition-[opacity,transform] duration-[240ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${renderedMode === 'lab'
                          ? 'opacity-100 translate-y-0 pointer-events-auto z-10 visible'
                          : 'opacity-0 translate-y-1 pointer-events-none z-0 invisible'
                          }`}
                      >
                        <DesignLab
                          frameId={labFrameId}
                          onSelectFrame={goLabFrame}
                          viewport={viewport}
                          onHeaderSnapshot={setLabSnapshot}
                          headerActionsRef={labActionsRef}
                          isActive={renderedMode === 'lab'}
                        />
                      </div>
                    )}

                    {visitedModes.has('ui') && (
                      <div
                        key="tab-ui"
                        aria-hidden={renderedMode !== 'ui'}
                        className={`absolute inset-0 flex flex-col min-h-0 transition-[opacity,transform] duration-[240ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${renderedMode === 'ui'
                          ? 'opacity-100 translate-y-0 pointer-events-auto z-10 visible'
                          : 'opacity-0 translate-y-1 pointer-events-none z-0 invisible'
                          }`}
                      >
                        <div className="studio-content-stage">
                          <div ref={refScrollContainerRef} className="studio-content-scroll">
                            <Suspense
                              fallback={
                                <div className="h-full min-h-full flex items-center justify-center bg-[#F8FAFF] text-[#777E90] text-sm">
                                  Loading @scalably/ui catalog…
                                </div>
                              }
                            >
                              <ScalablyUiKit />
                            </Suspense>
                          </div>
                        </div>
                      </div>
                    )}

                    {visitedModes.has('api') && (
                      <div
                        key="tab-api"
                        aria-hidden={renderedMode !== 'api'}
                        className={`absolute inset-0 flex flex-col min-h-0 transition-[opacity,transform] duration-[240ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${renderedMode === 'api'
                          ? 'opacity-100 translate-y-0 pointer-events-auto z-10 visible'
                          : 'opacity-0 translate-y-1 pointer-events-none z-0 invisible'
                          }`}
                      >
                        <div className="studio-content-stage">
                          <div ref={refScrollContainerRef} className="studio-content-scroll">
                            <Suspense
                              fallback={
                                <div className="h-full min-h-full flex items-center justify-center bg-[#F8FAFF] text-[#777E90] text-sm">
                                  Loading Swagger / OpenAPI Explorer…
                                </div>
                              }
                            >
                              <ApiSwaggerTab />
                            </Suspense>
                          </div>
                        </div>
                      </div>
                    )}

                    {visitedModes.has('reference') && (
                      <div
                        key="tab-ref"
                        aria-hidden={renderedMode !== 'reference'}
                        className={`absolute inset-0 flex flex-col min-h-0 transition-[opacity,transform] duration-[240ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${renderedMode === 'reference'
                          ? 'opacity-100 translate-y-0 pointer-events-auto z-10 visible'
                          : 'opacity-0 translate-y-1 pointer-events-none z-0 invisible'
                          }`}
                      >
                        <div className="studio-content-stage">
                          <div ref={refScrollContainerRef} className="studio-content-scroll">
                            <div
                              className={
                                compareOpen
                                  ? 'w-full min-h-full text-[#232323]'
                                  : viewport === 'mobile'
                                    ? 'mobile-device-frame w-[390px] mx-auto min-h-full shadow-2xl border-x border-[#E6E8EC] bg-white overflow-x-hidden text-[#232323] transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]'
                                    : viewport === 'tablet'
                                      ? 'tablet-device-frame w-[768px] mx-auto min-h-full shadow-2xl border-x border-[#E6E8EC] bg-white overflow-x-hidden text-[#232323] transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]'
                                      : 'desktop-layout-sim w-full min-h-full min-w-[1280px] text-[#232323] transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]'
                              }
                            >
                              {compareOpen ? (
                                <WebUiDiffStage
                                  activePage={activePage}
                                  activePageTitle={PAGES_CATALOG.find((p) => p.id === activePage)?.title || activePage}
                                  activePageRoute={PAGES_CATALOG.find((p) => p.id === activePage)?.route || '/en'}
                                  viewport={viewport}
                                  onViewportChange={handleViewportChange}
                                  onClose={() => setCompareOpen(false)}
                                >
                                  {renderActivePageContent()}
                                </WebUiDiffStage>
                              ) : (
                                renderActivePageContent()
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </main>

                <BriefTray
                  studioMode={studioMode}
                  activePageId={activePage}
                  activePageTitle={PAGES_CATALOG.find((p) => p.id === activePage)?.title || activePage}
                  activePageRoute={PAGES_CATALOG.find((p) => p.id === activePage)?.route}
                  activeLabFrameId={labFrameId}
                  activeLabFrameLabel={
                    getAllLabFrames().find((f) => f.id === labFrameId)?.shortLabel || labFrameId
                  }
                  onPrepareLab={prepareLabForBrief}
                  onSelectLabFrame={goLabFrame}
                />

                <ForkToLabModal
                  target={forkModal}
                  onCancel={() => setForkModal(null)}
                  onConfirm={(intent) => {
                    if (!forkModal) return
                    const current = forkModal
                    setForkModal(null)
                    commitForkToLab(current.pageId, current.html, intent, current.opts)
                  }}
                />
              </div>
            </LabBridgeProvider>
          </PresenceProvider>
        </ScreenDataModeProvider>
      </LabLocaleProvider>
    </BriefProvider>
  )
}

export default App
