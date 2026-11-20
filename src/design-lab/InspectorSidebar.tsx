import React, { useEffect, useState } from 'react'
import {
  PanelRightClose,
  SlidersHorizontal,
  RotateCcw,
  Maximize2,
  Copy,
  Layers,
  ArrowRight,
  Sparkles,
  Smartphone,
  Monitor,
  Tablet
} from 'lucide-react'
import type { LabFrame, LabFrameId } from './types'
import type { BoardArtboardLayout } from './boardLayout'
import type { FlowConnector } from './connectors'
import { clearFlowConnectorsForFrame, clearAllFlowConnectors } from './connectors'
import {
  getFrameDimensions,
  setFrameDimensions,
  resetFrameDimensions,
  renameLabFrame
} from './frameMeta'
import { useLabLocale } from './labLocale'

interface Props {
  frame: LabFrame
  layout?: BoardArtboardLayout
  connectors?: FlowConnector[]
  onClose: () => void
  onDuplicate?: (id: string) => void
  onFocusMode?: () => void
}

const PRESET_HEIGHTS = [
  { label: 'Compact', h: 740, desc: '390×740' },
  { label: 'Standard', h: 844, desc: '390×844' },
  { label: 'Long', h: 960, desc: '390×960' },
  { label: 'Extended', h: 1100, desc: '390×1100' }
]

const PRESET_VIEWPORTS = [
  { label: 'Mobile', w: 390, icon: Smartphone },
  { label: 'Tablet', w: 768, icon: Tablet },
  { label: 'Desktop', w: 1280, icon: Monitor }
]

export function InspectorSidebar({
  frame,
  layout,
  connectors = [],
  onClose,
  onDuplicate,
  onFocusMode
}: Props) {
  const { locale, setLocale } = useLabLocale()

  const currentDims = getFrameDimensions(frame.id)
  const isMobile = frame.group === 'flow:register'
  const isComponent = frame.group === 'components' || frame.group?.startsWith('component:')
  const defaultFallbackW = isMobile ? 390 : isComponent ? 520 : 1280
  const defaultFallbackH = isMobile ? 844 : 820

  const currentW = currentDims?.width ?? layout?.width ?? defaultFallbackW
  const currentH = currentDims?.height ?? layout?.height ?? defaultFallbackH
  const currentR = currentDims?.radius ?? (currentW <= 500 ? 24 : 12)

  const [widthInput, setWidthInput] = useState<string>(String(currentW))
  const [heightInput, setHeightInput] = useState<string>(String(currentH))
  const [radiusInput, setRadiusInput] = useState<string>(String(currentR))
  const [titleDraft, setTitleDraft] = useState<string>(frame.shortLabel)

  // Keep inputs synced when frame or dimensions change
  useEffect(() => {
    setWidthInput(String(currentW))
    setHeightInput(String(currentH))
    setRadiusInput(String(currentR))
    setTitleDraft(frame.shortLabel)
  }, [frame.id, currentW, currentH, currentR, frame.shortLabel])

  const commitWidth = (val: string) => {
    const num = parseInt(val, 10)
    if (!isNaN(num) && num >= 280 && num <= 2560) {
      setFrameDimensions(frame.id, { width: num })
      setWidthInput(String(num))
    } else {
      setWidthInput(String(currentW))
    }
  }

  const commitHeight = (val: string) => {
    const num = parseInt(val, 10)
    if (!isNaN(num) && num >= 320 && num <= 3600) {
      setFrameDimensions(frame.id, { height: num })
      setHeightInput(String(num))
    } else {
      setHeightInput(String(currentH))
    }
  }

  const commitRadius = (val: string) => {
    const num = parseInt(val, 10)
    if (!isNaN(num) && num >= 0 && num <= 64) {
      setFrameDimensions(frame.id, { radius: num })
      setRadiusInput(String(num))
    } else {
      setRadiusInput(String(currentR))
    }
  }

  const handleTitleCommit = () => {
    const trimmed = titleDraft.trim()
    if (trimmed && trimmed !== frame.shortLabel) {
      renameLabFrame(frame.id, trimmed)
    } else {
      setTitleDraft(frame.shortLabel)
    }
  }

  // Count incoming & outgoing connectors for this frame
  const outgoing = connectors.filter((c) => c.from.frameId === frame.id)
  const incoming = connectors.filter((c) => c.to.frameId === frame.id)

  return (
    <aside
      className="w-[280px] sm:w-[300px] h-full border-l flex flex-col shrink-0 select-none overflow-y-auto text-xs"
      style={{
        borderColor: 'var(--chrome-border)',
        backgroundColor: 'var(--chrome-panel, #ffffff)',
        color: 'var(--chrome-text)'
      }}
    >
      {/* Top Header */}
      <div
        className="h-10 px-3.5 border-b flex items-center justify-between shrink-0 font-medium"
        style={{ borderColor: 'var(--chrome-border)' }}
      >
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#8B5CF6]" />
          <span className="font-semibold text-[12px] tracking-tight">Inspector</span>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded-sm font-mono border"
            style={{
              backgroundColor: 'var(--chrome-bg)',
              borderColor: 'var(--chrome-border)',
              color: 'var(--chrome-text-2)'
            }}
          >
            Figma Props
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          style={{ color: 'var(--chrome-text-2)' }}
          title="Close sidebar"
        >
          <PanelRightClose className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 p-3.5 space-y-5 overflow-y-auto">
        {/* Frame Identity & Name */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--chrome-text-3)' }}
            >
              Screen Title
            </span>
            <span
              className="text-[10px] font-mono px-1.5 py-0.2 rounded-xs"
              style={{
                backgroundColor: 'var(--chrome-bg)',
                color: 'var(--chrome-text-2)'
              }}
            >
              ID: {frame.id}
            </span>
          </div>

          <input
            type="text"
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={handleTitleCommit}
            onKeyDown={(e) => e.key === 'Enter' && handleTitleCommit()}
            className="w-full h-8 px-2.5 rounded-md text-xs font-medium outline-none border transition-colors"
            style={{
              backgroundColor: 'var(--chrome-bg)',
              borderColor: 'var(--chrome-border)',
              color: 'var(--chrome-text)'
            }}
            placeholder="Screen title..."
          />

          {frame.group && (
            <div className="flex items-center gap-1.5 pt-0.5">
              <Layers className="w-3 h-3 text-[#36499B]" />
              <span
                className="text-[10px] font-medium"
                style={{ color: 'var(--chrome-text-2)' }}
              >
                Lane: <strong className="font-semibold text-[#36499B]">{frame.group}</strong>
              </span>
            </div>
          )}
        </div>

        <div className="border-t" style={{ borderColor: 'var(--chrome-border)' }} />

        {/* Dimensions & Transform (Width, Height, Radius) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--chrome-text-3)' }}
            >
              Dimensions
            </span>
            {currentDims && (
              <button
                type="button"
                onClick={() => resetFrameDimensions(frame.id)}
                className="text-[10px] text-[#8B5CF6] hover:underline flex items-center gap-1 cursor-pointer"
                title="Reset to default dimensions"
              >
                <RotateCcw className="w-2.5 h-2.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Width & Height Number Inputs */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label
                className="block text-[10px] font-semibold mb-1"
                style={{ color: 'var(--chrome-text-2)' }}
              >
                Width (W)
              </label>
              <div className="relative flex items-center">
                <input
                  type="number"
                  value={widthInput}
                  onChange={(e) => setWidthInput(e.target.value)}
                  onBlur={(e) => commitWidth(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && commitWidth(widthInput)}
                  className="w-full h-8 pl-2.5 pr-6 rounded-md text-xs font-mono font-medium outline-none border"
                  style={{
                    backgroundColor: 'var(--chrome-bg)',
                    borderColor: 'var(--chrome-border)',
                    color: 'var(--chrome-text)'
                  }}
                />
                <span className="absolute right-2 text-[10px] text-gray-400 font-mono">px</span>
              </div>
            </div>

            <div>
              <label
                className="block text-[10px] font-semibold mb-1"
                style={{ color: 'var(--chrome-text-2)' }}
              >
                Height (H)
              </label>
              <div className="relative flex items-center">
                <input
                  type="number"
                  value={heightInput}
                  onChange={(e) => setHeightInput(e.target.value)}
                  onBlur={(e) => commitHeight(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && commitHeight(heightInput)}
                  className="w-full h-8 pl-2.5 pr-6 rounded-md text-xs font-mono font-medium outline-none border focus:border-[#8B5CF6]"
                  style={{
                    backgroundColor: 'var(--chrome-bg)',
                    borderColor: 'var(--chrome-border)',
                    color: 'var(--chrome-text)'
                  }}
                />
                <span className="absolute right-2 text-[10px] text-gray-400 font-mono">px</span>
              </div>
            </div>
          </div>

          {/* Quick Height Preset Buttons */}
          <div>
            <span
              className="block text-[10px] font-medium mb-1.5"
              style={{ color: 'var(--chrome-text-3)' }}
            >
              Height Presets:
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {PRESET_HEIGHTS.map((p) => {
                const isActive = currentH === p.h
                return (
                  <button
                    key={p.h}
                    type="button"
                    onClick={() => {
                      setFrameDimensions(frame.id, { height: p.h })
                      setHeightInput(String(p.h))
                    }}
                    className={`h-7 px-2 rounded-md text-[11px] font-medium border flex items-center justify-between transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#8B5CF6] bg-[#8B5CF6]/10 text-[#8B5CF6] font-semibold'
                        : 'border-[var(--chrome-border)] hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <span>{p.label}</span>
                    <span className="text-[10px] font-mono opacity-60">{p.h}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Quick Viewport Width Presets */}
          <div>
            <span
              className="block text-[10px] font-medium mb-1.5"
              style={{ color: 'var(--chrome-text-3)' }}
            >
              Viewport Width:
            </span>
            <div className="grid grid-cols-3 gap-1">
              {PRESET_VIEWPORTS.map((v) => {
                const Icon = v.icon
                const isActive =
                  v.w === 390
                    ? currentW <= 520
                    : v.w === 768
                      ? currentW > 520 && currentW < 1024
                      : currentW >= 1024
                return (
                  <button
                    key={v.w}
                    type="button"
                    onClick={() => {
                      setFrameDimensions(frame.id, { width: v.w })
                      setWidthInput(String(v.w))
                    }}
                    className={`h-7 px-1.5 rounded-md text-[10px] font-medium border flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#8B5CF6] bg-[#8B5CF6]/10 text-[#8B5CF6] font-semibold'
                        : 'border-[var(--chrome-border)] hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{v.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Corner Radius & Canvas Coordinates */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <label
                className="block text-[10px] font-semibold mb-1"
                style={{ color: 'var(--chrome-text-2)' }}
              >
                Corner Radius
              </label>
              <div className="relative flex items-center">
                <input
                  type="number"
                  value={radiusInput}
                  onChange={(e) => setRadiusInput(e.target.value)}
                  onBlur={(e) => commitRadius(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && commitRadius(radiusInput)}
                  className="w-full h-8 pl-2.5 pr-6 rounded-md text-xs font-mono font-medium outline-none border"
                  style={{
                    backgroundColor: 'var(--chrome-bg)',
                    borderColor: 'var(--chrome-border)',
                    color: 'var(--chrome-text)'
                  }}
                />
                <span className="absolute right-2 text-[10px] text-gray-400 font-mono">px</span>
              </div>
            </div>

            <div>
              <label
                className="block text-[10px] font-semibold mb-1"
                style={{ color: 'var(--chrome-text-2)' }}
              >
                Canvas Position
              </label>
              <div
                className="w-full h-8 px-2 rounded-md text-[11px] font-mono flex items-center border"
                style={{
                  backgroundColor: 'var(--chrome-bg)',
                  borderColor: 'var(--chrome-border)',
                  color: 'var(--chrome-text-2)'
                }}
              >
                X:{Math.round(layout?.x ?? 0)} Y:{Math.round(layout?.y ?? 0)}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t" style={{ borderColor: 'var(--chrome-border)' }} />

        {/* Flow Connectors Information */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--chrome-text-3)' }}
            >
              Flow Connectors ({outgoing.length + incoming.length})
            </span>
            {(outgoing.length > 0 || incoming.length > 0) && (
              <button
                type="button"
                onClick={() => clearFlowConnectorsForFrame(frame.id)}
                className="text-[10px] text-red-500 hover:underline cursor-pointer"
                title="Remove arrows connected to this screen"
              >
                Clear Arrows
              </button>
            )}
          </div>

          {outgoing.length === 0 && incoming.length === 0 ? (
            <p className="text-[11px]" style={{ color: 'var(--chrome-text-3)' }}>
              No flow arrows connected to this screen. Use the <strong>Connect</strong> tool in the bottom toolbar to link screens.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {outgoing.map((c) => (
                <div
                  key={c.id}
                  className="p-1.5 rounded-md border text-[11px] flex items-center justify-between"
                  style={{
                    backgroundColor: 'var(--chrome-bg)',
                    borderColor: 'var(--chrome-border)'
                  }}
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <ArrowRight className="w-3 h-3 text-[#36499B] shrink-0" />
                    <span className="truncate">{c.label || 'Next Step'}</span>
                  </div>
                  <span className="text-[9px] font-mono text-gray-400 shrink-0">
                    → {c.to.frameId}
                  </span>
                </div>
              ))}
              {incoming.map((c) => (
                <div
                  key={c.id}
                  className="p-1.5 rounded-md border text-[11px] flex items-center justify-between opacity-80"
                  style={{
                    backgroundColor: 'var(--chrome-bg)',
                    borderColor: 'var(--chrome-border)'
                  }}
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="text-[9px] font-mono text-gray-400 shrink-0">
                      from {c.from.frameId}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#36499B] font-medium truncate">
                    {c.label || 'Link'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t" style={{ borderColor: 'var(--chrome-border)' }} />

        {/* Language & Actions */}
        <div className="space-y-2.5">
          <span
            className="text-[11px] font-semibold uppercase tracking-wider block"
            style={{ color: 'var(--chrome-text-3)' }}
          >
            Language & Actions
          </span>

          {/* Bilingual Quick Toggle */}
          <div className="flex items-center justify-between">
            <span style={{ color: 'var(--chrome-text-2)' }}>Preview Language:</span>
            <div className="flex rounded-md border overflow-hidden p-0.5" style={{ borderColor: 'var(--chrome-border)' }}>
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`px-2 py-0.5 rounded-xs text-[10px] font-medium cursor-pointer ${
                  locale === 'en' ? 'bg-[#36499B] text-white' : 'text-gray-500'
                }`}
              >
                ENG
              </button>
              <button
                type="button"
                onClick={() => setLocale('ja')}
                className={`px-2 py-0.5 rounded-xs text-[10px] font-medium cursor-pointer ${
                  locale === 'ja' ? 'bg-[#36499B] text-white' : 'text-gray-500'
                }`}
              >
                日本語
              </button>
            </div>
          </div>

          {/* Quick Buttons: Focus Mode, Duplicate */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            {onFocusMode && (
              <button
                type="button"
                onClick={onFocusMode}
                className="h-8 px-2 rounded-md border text-[11px] font-medium flex items-center justify-center gap-1.5 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                style={{ borderColor: 'var(--chrome-border)', color: 'var(--chrome-text)' }}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Focus Screen</span>
              </button>
            )}

            {onDuplicate && (
              <button
                type="button"
                onClick={() => onDuplicate(frame.id)}
                className="h-8 px-2 rounded-md border text-[11px] font-medium flex items-center justify-center gap-1.5 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                style={{ borderColor: 'var(--chrome-border)', color: 'var(--chrome-text)' }}
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Duplicate</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  )
}
