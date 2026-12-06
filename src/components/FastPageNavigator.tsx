import { useCallback, useEffect, useRef, useState, type FC, type ReactNode } from 'react'
import { PageId, PageCategory, PAGES_CATALOG, CATEGORIES_CONFIG, getToolbarPages } from '../types/pages'
import '../styles/studio-toolbar.css'
import {
  Home,
  Newspaper,
  Info,
  Users,
  Wallet,
  Flame,
  ShoppingBag,
  Compass,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  LogIn,
  UserPlus,
  Sparkles,
  FileText,
  Shield,
  BarChart3,
  UserCheck,
  Ticket,
  User,
  Bell,
  CreditCard,
  CheckCircle,
  Star,
  HeartHandshake,
  FolderGit2,
  PlusCircle,
  Package,
  PackageCheck,
  PackagePlus,
  Share2,
  MessageSquare,
  Sliders,
  Gift,
  Receipt,
  Settings,
  Settings2,
  TrendingUp,
  ShoppingCart,
  Tag,
  Zap,
  Pencil,
  Archive,
  Laptop,
  Smartphone,
  GitFork,
  X
} from 'lucide-react'
import { useBrief } from '../brief'
import '../brief/brief.css'

export type StudioMode = 'reference' | 'lab' | 'ui' | 'api'

/** Horizontal chip strip — prev/next only when overflowing; flex-stretch = same height as chips. */
function StudioChipScroller({
  children,
  className = ''
}: {
  children: ReactNode
  className?: string
}) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(false)
  const [needsScroll, setNeedsScroll] = useState(false)

  const updateOverflow = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const overflow = max > 2
    setNeedsScroll(overflow)
    setCanLeft(overflow && el.scrollLeft > 2)
    setCanRight(overflow && el.scrollLeft < max - 2)
  }, [])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    updateOverflow()
    const onScroll = () => updateOverflow()
    el.addEventListener('scroll', onScroll, { passive: true })
    const ro = new ResizeObserver(() => updateOverflow())
    ro.observe(el)
    window.addEventListener('resize', updateOverflow)
    return () => {
      el.removeEventListener('scroll', onScroll)
      ro.disconnect()
      window.removeEventListener('resize', updateOverflow)
    }
  }, [updateOverflow, children])

  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      const mostlyVertical = Math.abs(e.deltaY) >= Math.abs(e.deltaX)
      if (!mostlyVertical) return
      if (el.scrollWidth <= el.clientWidth + 2) return
      e.preventDefault()
      el.scrollLeft += e.deltaY
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const nudge = (dir: -1 | 1) => {
    const el = scrollerRef.current
    if (!el) return
    el.scrollBy({ left: dir * Math.max(160, el.clientWidth * 0.55), behavior: 'smooth' })
  }

  return (
    <div
      className={`studio-chip-scroller${needsScroll ? ' has-scroll' : ''}${className ? ` ${className}` : ''}`}
    >
      {needsScroll ? (
        <button
          type="button"
          className="studio-scroll-btn"
          aria-label="Scroll left"
          disabled={!canLeft}
          onClick={() => nudge(-1)}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      ) : null}
      <div ref={scrollerRef} className="studio-chip-track no-scrollbar">
        {children}
      </div>
      {needsScroll ? (
        <button
          type="button"
          className="studio-scroll-btn"
          aria-label="Scroll right"
          disabled={!canRight}
          onClick={() => nudge(1)}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      ) : null}
    </div>
  )
}

interface Props {
  studioMode: StudioMode
  onStudioModeChange: (mode: StudioMode) => void
  activePage: PageId
  onSelectPage: (id: PageId) => void
  viewport: 'desktop' | 'tablet' | 'mobile'
  onViewportChange: (v: 'desktop' | 'tablet' | 'mobile') => void
  onClose: () => void
  /** Lab artboard chips (only used in Lab mode) */
  labFrameChips?: { id: string; shortLabel: string }[]
  activeLabFrameId?: string
  onSelectLabFrame?: (id: string) => void
  /** Snapshot current Reference page into Lab as editable sandbox */
  onForkToLab?: () => void
}

const ICON_MAP: Record<string, FC<{ className?: string }>> = {
  Home,
  Newspaper,
  Info,
  Users,
  Wallet,
  Flame,
  ShoppingBag,
  Compass,
  LogIn,
  UserPlus,
  Sparkles,
  FileText,
  Shield,
  BarChart3,
  UserCheck,
  Ticket,
  User,
  Bell,
  CreditCard,
  CheckCircle,
  Star,
  HeartHandshake,
  FolderGit2,
  PlusCircle,
  Package,
  PackageCheck,
  PackagePlus,
  Share2,
  MessageSquare,
  Sliders,
  Gift,
  Receipt,
  Settings,
  Settings2,
  TrendingUp,
  ShoppingCart,
  Tag,
  Zap,
  Layers,
  Pencil,
  Archive
}

export const FastPageNavigator: FC<Props> = ({
  studioMode,
  onStudioModeChange,
  activePage,
  onSelectPage,
  viewport,
  onViewportChange,
  onClose,
  labFrameChips = [],
  activeLabFrameId,
  onSelectLabFrame,
  onForkToLab
}) => {
  const [isMinimized, setIsMinimized] = useState(false)
  const activeItem = PAGES_CATALOG.find((p) => p.id === activePage)
  const [selectedCategory, setSelectedCategory] = useState<PageCategory>(
    activeItem?.category || 'community'
  )

  useEffect(() => {
    if (activeItem?.category) setSelectedCategory(activeItem.category)
  }, [activePage, activeItem?.category])

  const filteredPages = getToolbarPages(selectedCategory)
  const { open: briefOpen, setOpen: setBriefOpen, itemCount } = useBrief()
  const currentTitle =
    studioMode === 'lab'
      ? labFrameChips.find((f) => f.id === activeLabFrameId)?.shortLabel || 'Design'
      : studioMode === 'ui'
        ? 'Component'
        : activeItem?.shortLabel || activePage

  if (isMinimized) {
    return (
      <div
        className={`fixed z-[10000] pointer-events-auto flex items-center gap-2 ${
          studioMode === 'lab' ? 'bottom-3 left-3' : 'bottom-4 left-1/2 -translate-x-1/2'
        }`}
      >
        <button
          onClick={() => setIsMinimized(false)}
          className="scalably-studio-pill flex items-center gap-2 px-3.5 py-2 rounded-full transition text-xs"
          title="Open Studio toolbar"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-medium max-w-[140px] truncate">{currentTitle}</span>
          <ChevronUp className="w-3.5 h-3.5 opacity-60" />
        </button>
        <button
          onClick={onClose}
          className="scalably-studio-pill p-2 rounded-full opacity-80 hover:opacity-100"
          title="Close Studio"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    )
  }

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-[10000] w-[min(860px,96vw)] pointer-events-auto">
      <div className="scalably-studio-toolbar rounded-2xl overflow-hidden">
        {/* Row 1: Studio controls */}
        <div className="flex items-center gap-2 px-3 py-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div className="studio-brand flex items-center gap-1.5 shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="text-[11px] font-semibold tracking-wide uppercase">Studio</span>
          </div>

          <div className="studio-viewport shrink-0 flex items-center p-0.5 rounded-lg">
            <button
              type="button"
              onClick={() => onStudioModeChange('reference')}
              className={`studio-viewport-btn px-2 py-1 rounded-md transition text-[11px] ${
                studioMode === 'reference' ? 'is-active' : ''
              }`}
              title="Web UI · frozen live clones"
            >
              Web UI
            </button>
            <button
              type="button"
              onClick={() => onStudioModeChange('lab')}
              className={`studio-viewport-btn px-2 py-1 rounded-md transition text-[11px] ${
                studioMode === 'lab' ? 'is-active' : ''
              }`}
              title="Design Lab · artboards & redesign"
            >
              Design
            </button>
            <button
              type="button"
              onClick={() => onStudioModeChange('ui')}
              className={`studio-viewport-btn px-2 py-1 rounded-md transition text-[11px] ${
                studioMode === 'ui' ? 'is-active' : ''
              }`}
              title="Component catalog · @scalably/ui"
            >
              Component
            </button>
          </div>

          <span className="studio-divider text-xs">|</span>
          <span
            className="studio-title text-[11px] truncate min-w-0 flex-1"
            title={
              studioMode === 'lab'
                ? labFrameChips.find((f) => f.id === activeLabFrameId)?.shortLabel
                : studioMode === 'ui'
                  ? 'Component catalog'
                  : activeItem?.title || activePage
            }
          >
            {studioMode === 'lab'
              ? `Design · ${labFrameChips.find((f) => f.id === activeLabFrameId)?.shortLabel || '…'}`
              : studioMode === 'ui'
                ? 'Component · @scalably/ui'
                : activeItem?.title || activePage}
          </span>

          <div className="studio-viewport shrink-0 flex items-center p-0.5 rounded-lg">
            <button
              onClick={() => onViewportChange('desktop')}
              className={`studio-viewport-btn p-1.5 rounded-md transition ${viewport === 'desktop' ? 'is-active' : ''}`}
              title="Desktop"
            >
              <Laptop className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onViewportChange('mobile')}
              className={`studio-viewport-btn p-1.5 rounded-md transition ${viewport === 'mobile' ? 'is-active' : ''}`}
              title="Mobile"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>

          {studioMode === 'reference' && onForkToLab && (
            <button
              type="button"
              onClick={onForkToLab}
              className="studio-role shrink-0 flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px]"
              title="Clone this Reference page to Lab to redesign (leaves cloned-pages untouched)"
            >
              <GitFork className="w-3.5 h-3.5 text-violet-300" />
              Fork to Lab
            </button>
          )}

          <button
            type="button"
            onClick={() => setBriefOpen(!briefOpen)}
            className="studio-role shrink-0 flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px]"
            title="Design Brief — intent pack for AI"
          >
            <Package className="w-3.5 h-3.5 text-sky-300" />
            Brief
            {itemCount > 0 ? (
              <span className="tabular-nums text-[10px] opacity-80">{itemCount}</span>
            ) : null}
          </button>

          <button
            onClick={() => setIsMinimized(true)}
            className="studio-icon-btn p-1.5 rounded-lg"
            title="Minimize"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
          <button onClick={onClose} className="studio-icon-btn p-1.5 rounded-lg" title="Close Studio">
            <X className="w-4 h-4" />
          </button>
        </div>

        {studioMode === 'reference' ? (
          <>
            {/* Row 2: Domains */}
            <StudioChipScroller>
              {CATEGORIES_CONFIG.map((cat) => {
                const active = selectedCategory === cat.id
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`studio-cat text-[11px] font-medium shrink-0 transition ${active ? 'is-active' : ''}`}
                  >
                    {cat.label}
                  </button>
                )
              })}
            </StudioChipScroller>

            {/* Row 3: Pages */}
            <StudioChipScroller>
              {filteredPages.map((page) => {
                const isActive = activePage === page.id
                const IconComp = ICON_MAP[page.iconName] || Compass
                return (
                  <button
                    key={page.id}
                    onClick={() => onSelectPage(page.id)}
                    className={`studio-page text-[11px] font-medium shrink-0 transition ${isActive ? 'is-active' : ''}`}
                    title={`${page.title}\n${page.route}`}
                  >
                    <IconComp className="w-3.5 h-3.5" />
                    <span>{page.shortLabel}</span>
                  </button>
                )
              })}
              {filteredPages.length === 0 && (
                <span className="studio-empty text-[11px] px-2 py-1">No pages in this category</span>
              )}
            </StudioChipScroller>
          </>
        ) : studioMode === 'ui' ? (
          <>
            <div className="px-2.5 pt-2">
              <p className="studio-empty text-[10px] px-1">
                Full @scalably/ui catalog · Theme · Inputs · Overlay · Editors…
              </p>
            </div>
            <StudioChipScroller>
              {(
                [
                  ['theme', 'Theme'],
                  ['buttons', 'Buttons'],
                  ['inputs', 'Inputs'],
                  ['pickers', 'Pickers'],
                  ['feedback', 'Feedback'],
                  ['data', 'Data'],
                  ['layout', 'Layout'],
                  ['nav', 'Nav'],
                  ['overlay', 'Overlay'],
                  ['media', 'Media'],
                  ['editors', 'Editors'],
                  ['brand', 'Brand'],
                  ['icons', 'Icons']
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }}
                  className="studio-page text-[11px] font-medium shrink-0 transition"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </StudioChipScroller>
          </>
        ) : (
          <>
            <div className="px-2.5 pt-2">
              <p className="studio-empty text-[10px] px-1">
                New UI only · AI writes to design-lab/frames · clones stay frozen
              </p>
            </div>
            <StudioChipScroller>
              {labFrameChips.map((frame) => {
                const isActive = activeLabFrameId === frame.id
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => onSelectLabFrame?.(frame.id)}
                    className={`studio-page text-[11px] font-medium shrink-0 transition ${isActive ? 'is-active' : ''}`}
                    title={frame.id}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>{frame.shortLabel}</span>
                  </button>
                )
              })}
              {labFrameChips.length === 0 && (
                <span className="studio-empty text-[11px] px-2 py-1">No frames yet — prompt AI to create one</span>
              )}
            </StudioChipScroller>
          </>
        )}
      </div>
    </div>
  )
}

export default FastPageNavigator
