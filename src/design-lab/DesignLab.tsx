import React, { useEffect, useMemo, useState } from 'react'
import { Crosshair, Frame, Globe, LayoutGrid, MessageSquare, Moon, SlidersHorizontal, Square, Sun } from 'lucide-react'
import { BoardCanvas } from './BoardCanvas'
import { layoutBoardArtboards } from './boardLayout'
import { CommentOverlay } from './CommentLayer'
import { CommentsPanel } from './CommentsPanel'
import { InspectOverlay } from './ElementInspector'
import { InspectorSidebar } from './InspectorSidebar'
import { LabUserMenu } from './LabUserMenu'
import { loadFlowConnectors, LAB_CONNECTORS_CHANGED } from './connectors'
import { ProfileSettings } from './ProfileSettings'
import { getLabPreset, LAB_PRESETS, type LabPresetId } from './presets'
import { loadLabTheme, saveLabTheme, type LabChromeTheme } from './labTheme'
import { loadProfile, saveProfile, type LabProfile } from './profile'
import { useLabComments } from './useLabComments'
import { LabPortalProvider } from './labPortal'
import { useLabFrames } from './useLabFrames'
import { LAB_FRAMES } from './registry'
import { LabLocaleProvider, useLabLocale } from './labLocale'
import type { LabFrameId } from './types'
import './tokens.css'

type LabViewMode = 'board' | 'focus'

interface Props {
  frameId: LabFrameId
  onSelectFrame: (id: LabFrameId) => void
  viewport?: 'desktop' | 'mobile'
}

function DesignLabInner({
  frameId,
  onSelectFrame,
  viewport = 'desktop'
}: Props) {
  const { locale, setLocale } = useLabLocale()
  const { frames: labFrames, frame } = useLabFrames(frameId)
  const FrameComponent = frame.Component
  const [focusPortalEl, setFocusPortalEl] = useState<HTMLElement | null>(null)

  const [viewMode, setViewMode] = useState<LabViewMode>('board')
  const [presetId, setPresetId] = useState<LabPresetId>(() =>
    viewport === 'mobile' ? 'mobile-390' : 'desktop-1280'
  )
  const [customWidth, setCustomWidth] = useState<string>('')
  const [zoom, setZoom] = useState(50)

  // Forks stay on Board; bump preset to desktop width so full-page clones fit
  useEffect(() => {
    if (!String(frameId).startsWith('fork-')) return
    setPresetId((p) => (p === 'fluid' || String(p).startsWith('mobile') ? 'desktop-1280' : p))
  }, [frameId])

  // Only redirect when the current frame is truly gone (hidden/deleted).
  // Skip while the list is empty (HMR / brief reload) so we don't yank to frame[0].
  useEffect(() => {
    if (!labFrames.length || !frameId) return
    if (labFrames.some((f) => f.id === frameId)) return
    if (LAB_FRAMES.some((f) => f.id === frameId)) return
    const timer = setTimeout(() => {
      if (!labFrames.some((f) => f.id === frameId) && !LAB_FRAMES.some((f) => f.id === frameId)) {
        onSelectFrame(labFrames[0].id)
      }
    }, 450)
    return () => clearTimeout(timer)
  }, [labFrames, frameId, onSelectFrame])
  const [inspectMode, setInspectMode] = useState(false)
  const [commentMode, setCommentMode] = useState(false)
  const [commentsPanelOpen, setCommentsPanelOpen] = useState(false)
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem('scalably-lab-inspector-open') !== '0'
    } catch {
      return true
    }
  })
  const [connectors, setConnectors] = useState(() => loadFlowConnectors())

  useEffect(() => {
    const sync = () => setConnectors(loadFlowConnectors())
    window.addEventListener(LAB_CONNECTORS_CHANGED, sync)
    return () => window.removeEventListener(LAB_CONNECTORS_CHANGED, sync)
  }, [])

  const toggleInspector = () => {
    setInspectorOpen((cur) => {
      const next = !cur
      try {
        localStorage.setItem('scalably-lab-inspector-open', next ? '1' : '0')
      } catch {
        /* ignore */
      }
      return next
    })
  }

  const handleSelectFrame = (id: LabFrameId) => {
    onSelectFrame(id)
    if (!inspectorOpen) {
      setInspectorOpen(true)
      try {
        localStorage.setItem('scalably-lab-inspector-open', '1')
      } catch {
        /* ignore */
      }
    }
  }

  const [copiedHint, setCopiedHint] = useState<string | null>(null)
  const [profile, setProfile] = useState<LabProfile>(() => loadProfile())
  const [profileOpen, setProfileOpen] = useState(false)
  const [chromeTheme, setChromeTheme] = useState<LabChromeTheme>(() => loadLabTheme())

  const {
    comments,
    activeId,
    setActiveId,
    addComment,
    removeComment,
    resolveComment,
    clearSelection
  } = useLabComments(frame.id)

  const preset = getLabPreset(presetId)
  const parsedCustom = Number.parseInt(customWidth, 10)
  const useCustom = Number.isFinite(parsedCustom) && parsedCustom >= 280 && parsedCustom <= 1920

  const artboard = useMemo(() => {
    const width = useCustom ? parsedCustom : preset.width
    return {
      width,
      minHeight: preset.minHeight,
      maxHeight: preset.device ? preset.minHeight + 40 : preset.maxHeight,
      radius: useCustom ? (parsedCustom <= 500 ? 24 : 12) : preset.radius,
      label: useCustom ? `Custom ${parsedCustom}` : preset.label
    }
  }, [preset, useCustom, parsedCustom])

  const isForkFrame = String(frame.id).startsWith('fork-')

  const boardStyle: React.CSSProperties = {
    width: artboard.width == null ? '100%' : artboard.width,
    maxWidth: artboard.width == null ? 1440 : artboard.width,
    minHeight: isForkFrame ? Math.max(artboard.minHeight, 900) : artboard.minHeight,
    // Full-page forks must scroll inside artboard, not get clipped by maxHeight
    maxHeight: isForkFrame ? undefined : artboard.maxHeight,
    borderRadius: artboard.radius,
    transform: zoom === 100 ? undefined : `scale(${zoom / 100})`,
    transformOrigin: 'top center'
  }

  const openCount = comments.filter((c) => !c.resolved).length

  const setCommentModeOn = (on: boolean) => {
    setCommentMode(on)
    if (!on) {
      clearSelection()
      setCommentsPanelOpen(false)
    } else {
      setInspectMode(false)
      setCommentsPanelOpen(true)
    }
  }

  const focusWidth =
    artboard.width == null ? '100%' : Math.min(artboard.width, 1440)

  const toggleChromeTheme = () => {
    const next: LabChromeTheme = chromeTheme === 'light' ? 'dark' : 'light'
    setChromeTheme(next)
    saveLabTheme(next)
  }

  // Lock browser window scrolling while in Lab (only canvas pans/zooms)
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow
    const prevHtmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    window.scrollTo(0, 0)
    return () => {
      document.body.style.overflow = prevBodyOverflow
      document.documentElement.style.overflow = prevHtmlOverflow
    }
  }, [])

  const selectedBoardLayout = useMemo(() => {
    const all = layoutBoardArtboards(
      labFrames,
      artboard.width ?? 1280,
      artboard.maxHeight ?? 820
    )
    return all.find((l) => l.id === frame.id)
  }, [labFrames, frame.id, artboard.width, artboard.maxHeight])

  return (
    <div
      className="design-lab-shell h-screen max-h-screen overflow-hidden flex flex-col"
      data-theme={chromeTheme}
      data-lang={locale}
    >
      <header className="lab-chrome-header relative z-40 shrink-0 flex flex-col gap-2 px-4 py-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="lab-chrome-brand flex items-center gap-1.5 shrink-0">
            <Frame className="w-3.5 h-3.5" />
            <span className="text-[11px] font-semibold tracking-wide uppercase">Lab</span>
          </div>
          <span className="lab-chrome-divider text-xs">|</span>

          <div
            className="lab-chrome-seg shrink-0 flex p-0.5 rounded-lg"
            role="tablist"
            aria-label="Lab view mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'board'}
              onClick={() => {
                setViewMode('board')
                setZoom((z) => (z > 75 ? 50 : z))
              }}
              className={`lab-chrome-seg-btn flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-semibold transition ${
                viewMode === 'board' ? 'is-active' : ''
              }`}
              title="All frames on one canvas"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Board
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'focus'}
              onClick={() => {
                setViewMode('focus')
                setZoom((z) => (z < 75 ? 100 : z))
              }}
              className={`lab-chrome-seg-btn flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-semibold transition ${
                viewMode === 'focus' ? 'is-active' : ''
              }`}
              title="Single frame"
            >
              <Square className="w-3.5 h-3.5" />
              Focus
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0 flex-1">
            {labFrames.map((f) => {
              const active = f.id === frame.id
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onSelectFrame(f.id)}
                  className={`lab-chrome-chip shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
                    active ? 'is-active' : ''
                  }`}
                  title={f.title}
                >
                  {f.shortLabel}
                  {f.version ? <span className="ml-1 opacity-50">{f.version}</span> : null}
                </button>
              )
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              setInspectMode((v) => !v)
              setCommentModeOn(false)
            }}
            className={`lab-chrome-tool shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] transition cursor-pointer select-none ${
              inspectMode ? 'is-active-inspect' : ''
            }`}
            title="Inspect element to prompt AI or inspect properties"
          >
            <Crosshair className={`w-3.5 h-3.5 shrink-0 ${inspectMode ? 'text-[#22bc4d] dark:text-[#4ade80]' : ''}`} />
            <span>Inspect</span>
            {inspectMode && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#22bc4d] dark:bg-[#4ade80] animate-pulse shrink-0" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setCommentModeOn(!commentMode)
              if (!commentMode) setInspectMode(false)
            }}
            className={`lab-chrome-tool shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] transition cursor-pointer select-none ${
              commentMode ? 'is-active-comment' : ''
            }`}
            title="Comment mode"
          >
            <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${commentMode ? 'text-[#8b5cf6] dark:text-[#a78bfa]' : ''}`} />
            <span>Comment</span>
            {commentMode && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#8b5cf6] dark:bg-[#a78bfa] animate-pulse shrink-0" />
            )}
            {openCount > 0 && (
              <span
                className={`min-w-[16px] h-4 px-1 rounded-full text-[10px] font-semibold flex items-center justify-center ${
                  commentMode ? 'bg-[#7C3AED] text-white' : 'lab-chrome-chip is-active'
                }`}
              >
                {openCount}
              </span>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2 min-w-0">
          <span className="lab-chrome-label text-[10px] uppercase tracking-wider shrink-0">Size</span>
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar min-w-0 flex-1">
            {LAB_PRESETS.map((p) => {
              const active = !useCustom && presetId === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPresetId(p.id)
                    setCustomWidth('')
                  }}
                  className={`lab-chrome-chip shrink-0 px-2 py-0.5 rounded-md text-[11px] font-medium border transition ${
                    active ? 'is-active border-[color:var(--chrome-border)]' : 'border-transparent'
                  }`}
                  title={p.label}
                >
                  {p.shortLabel}
                </button>
              )
            })}
          </div>
          <label className="lab-chrome-field shrink-0 flex items-center gap-1.5 text-[11px]">
            W
            <input
              type="number"
              min={280}
              max={1920}
              placeholder="px"
              value={customWidth}
              onChange={(e) => setCustomWidth(e.target.value)}
              className="lab-chrome-input w-16 h-7 rounded-md px-1.5 text-[11px] outline-none"
            />
          </label>
          <label className="lab-chrome-field shrink-0 flex items-center gap-1.5 text-[11px]">
            Zoom
            <select
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="lab-chrome-input h-7 rounded-md px-1.5 text-[11px] outline-none"
            >
              {[5, 10, 15, 25, 50, 75, 90, 100, 125, 150, 200].map((z) => (
                <option key={z} value={z}>
                  {z}%
                </option>
              ))}
              {![5, 10, 15, 25, 50, 75, 90, 100, 125, 150, 200].includes(zoom) ? (
                <option value={zoom}>{zoom}%</option>
              ) : null}
            </select>
          </label>

          <div className="flex items-center gap-2 shrink-0 ml-auto">
            <button
              type="button"
              onClick={toggleInspector}
              className={`lab-chrome-btn flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-semibold transition cursor-pointer border ${
                inspectorOpen
                  ? 'border-[#8B5CF6]/50 bg-[#8B5CF6]/15 text-[#8B5CF6]'
                  : 'border-transparent text-[var(--chrome-text-2)] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
              title="Toggle Figma Inspector sidebar"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Inspector</span>
            </button>

            {/* Global Lab Multilingual Switcher (JA & EN), Theme & User Profile */}
            <LabUserMenu
              profile={profile}
              locale={locale}
              setLocale={setLocale}
              chromeTheme={chromeTheme}
              toggleChromeTheme={toggleChromeTheme}
              onOpenProfile={() => setProfileOpen(true)}
            />
          </div>
        </div>
      </header>

      <div className="flex-1 min-h-0 min-w-0 flex overflow-hidden">
        <div className="flex-1 min-w-0 min-h-0 relative">
          {viewMode === 'board' ? (
            <BoardCanvas
              selectedFrameId={frame.id}
              onSelectFrame={handleSelectFrame}
              artboard={{
                width: artboard.width ?? 1280,
                minHeight: artboard.minHeight,
                maxHeight: artboard.maxHeight,
                radius: artboard.radius,
                label: artboard.label
              }}
              zoom={zoom}
              onZoomChange={setZoom}
              inspectMode={inspectMode}
              commentMode={commentMode}
              profile={profile}
              comments={comments}
              activeId={activeId}
              onSelectComment={setActiveId}
              onAddComment={addComment}
              onDeleteComment={removeComment}
              onCopied={(payload) => {
                setCopiedHint(payload)
                window.setTimeout(() => setCopiedHint(null), 1600)
              }}
            />
          ) : (
            <div className="h-full overflow-auto">
              <div className="lab-chrome-canvas lab-canvas min-h-full p-6 flex justify-center">
                <section className="flex flex-col items-center gap-2 min-w-0">
                  <div
                    className="flex items-center justify-between px-1"
                    style={{
                      width: focusWidth,
                      maxWidth: '100%'
                    }}
                  >
                    <p className="lab-chrome-label text-[11px] truncate" style={{ color: 'var(--chrome-text-2)' }}>
                      {frame.title}
                      {frame.notes ? ` · ${frame.notes}` : ''}
                    </p>
                    <span className="lab-chrome-label text-[10px] uppercase tracking-wider shrink-0 ml-2">
                      {artboard.label}
                      {artboard.width ? ` · ${artboard.width}px` : ''}
                    </span>
                  </div>
                  <div
                    ref={setFocusPortalEl}
                    className="design-lab-root overflow-auto shadow-2xl border border-white/10 bg-[var(--lab-bg-page)]"
                    style={boardStyle}
                  >
                    <LabPortalProvider container={focusPortalEl}>
                      <InspectOverlay
                        enabled={inspectMode}
                        screen={{
                          id: frame.id,
                          label: `${frame.shortLabel}${frame.version ? ` ${frame.version}` : ''}`
                        }}
                        onCopied={(payload) => {
                          setCopiedHint(payload)
                          window.setTimeout(() => setCopiedHint(null), 1600)
                        }}
                      >
                        <CommentOverlay
                          frameId={frame.id}
                          enabled={commentMode}
                          profile={profile}
                          comments={comments}
                          activeId={activeId}
                          onSelect={setActiveId}
                          onAdd={addComment}
                          onDelete={removeComment}
                          boardZoom={zoom}
                        >
                          <FrameComponent />
                        </CommentOverlay>
                      </InspectOverlay>
                    </LabPortalProvider>
                  </div>
                </section>
              </div>
            </div>
          )}

          {copiedHint && (
            <div className="pointer-events-none fixed bottom-24 left-1/2 -translate-x-1/2 z-[10001] px-3 py-1.5 rounded-full bg-emerald-500 text-black text-[12px] font-medium shadow-lg max-w-[90vw] truncate">
              Copied {copiedHint}
            </div>
          )}
        </div>

        {inspectorOpen && (
          <InspectorSidebar
            frame={frame}
            layout={selectedBoardLayout}
            connectors={connectors}
            onClose={() => {
              setInspectorOpen(false)
              try {
                localStorage.setItem('scalably-lab-inspector-open', '0')
              } catch {
                /* ignore */
              }
            }}
            onFocusMode={() => setViewMode(viewMode === 'board' ? 'focus' : 'board')}
          />
        )}

        {commentMode && commentsPanelOpen ? (
          <CommentsPanel
            comments={comments}
            activeId={activeId}
            onSelect={setActiveId}
            onDelete={removeComment}
            onResolve={resolveComment}
            onClose={() => setCommentsPanelOpen(false)}
          />
        ) : null}

        {commentMode && !commentsPanelOpen ? (
          <button
            type="button"
            className="lab-chrome-panel shrink-0 w-10 flex flex-col items-center justify-center gap-1.5 self-stretch text-[10px] font-semibold hover:opacity-90"
            style={{ color: 'var(--chrome-text)', borderLeft: '1px solid var(--chrome-border-soft)' }}
            title="Open Comments sidebar"
            onClick={() => setCommentsPanelOpen(true)}
          >
            <MessageSquare className="w-3.5 h-3.5" style={{ color: '#8B5CF6' }} />
            <span
              className="writing-mode-vertical"
              style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
            >
              Comments
            </span>
            {openCount > 0 ? (
              <span
                className="min-w-[16px] h-4 px-1 rounded-full text-[10px] font-semibold flex items-center justify-center text-white"
                style={{ background: '#8B5CF6' }}
              >
                {openCount}
              </span>
            ) : null}
          </button>
        ) : null}
      </div>

      <ProfileSettings
        open={profileOpen}
        profile={profile}
        onClose={() => setProfileOpen(false)}
        onSave={(next) => {
          saveProfile(next)
          setProfile(next)
        }}
      />
    </div>
  )
}

export default function DesignLab(props: Props) {
  return (
    <LabLocaleProvider>
      <DesignLabInner {...props} />
    </LabLocaleProvider>
  )
}
