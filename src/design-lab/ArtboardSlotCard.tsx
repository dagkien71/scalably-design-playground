import { memo, type PointerEvent as ReactPointerEvent } from 'react'
import {
  GripHorizontal,
  Monitor,
  Smartphone,
  Box,
  Trash2,
  Sparkles,
  Check
} from 'lucide-react'
import {
  PRESET_DIMENSIONS,
  setActiveTargetSlotId,
  updateArtboardSlot,
  type ArtboardSlot,
  type SlotPreset
} from './slots'

interface Props {
  slot: ArtboardSlot
  isActiveTarget: boolean
  onDelete: (id: string) => void
  onMovePointerDown: (e: ReactPointerEvent, slotId: string) => void
  onOpenBrief: (slot: ArtboardSlot) => void
}

export const ArtboardSlotCard = memo(function ArtboardSlotCard({
  slot,
  isActiveTarget,
  onDelete,
  onMovePointerDown,
  onOpenBrief
}: Props) {
  const handlePresetSelect = (preset: SlotPreset) => {
    const dim = PRESET_DIMENSIONS[preset]
    updateArtboardSlot(slot.id, {
      preset,
      width: dim.width,
      height: dim.height
    })
  }

  return (
    <div
      data-artboard-slot="1"
      data-slot-id={slot.id}
      className="absolute flex flex-col select-none"
      style={{
        left: slot.x,
        top: slot.y,
        width: slot.width,
        height: slot.height,
        zIndex: isActiveTarget ? 15 : 10
      }}
    >
      {/* Top Label & Drag Bar (Figma-style Frame Header) */}
      <div
        className="flex items-center justify-between px-3 py-1.5 mb-2 rounded-lg backdrop-blur-md transition-colors"
        style={{
          background: isActiveTarget ? 'rgba(54, 73, 155, 0.12)' : 'rgba(15, 23, 42, 0.05)',
          border: isActiveTarget ? '1px solid rgba(54, 73, 155, 0.35)' : '1px solid rgba(0, 0, 0, 0.08)'
        }}
      >
        <div
          className="flex items-center gap-2 cursor-grab active:cursor-grabbing flex-1"
          onPointerDown={(e) => onMovePointerDown(e, slot.id)}
          title="Drag to reposition slot on canvas"
        >
          <GripHorizontal className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
          <span className="text-[12px] font-semibold text-[#36499B] dark:text-indigo-400 flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-[#36499B]" />
            {slot.title}
          </span>
          <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 text-slate-600 dark:text-slate-300">
            {slot.width} × {slot.height}
          </span>
          {isActiveTarget && (
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#36499B] text-white">
              Target Slot
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onDelete(slot.id)}
          className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition"
          title="Delete this slot"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Frame Canvas Box */}
      <div
        className={`flex-1 flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed transition-all ${
          isActiveTarget
            ? 'border-[#36499B] bg-gradient-to-b from-[#36499B]/10 via-white/85 to-[#36499B]/15 dark:from-[#36499B]/20 dark:via-slate-900/80 dark:to-[#36499B]/25 shadow-xl ring-4 ring-[#36499B]/15'
            : 'border-[#36499B]/40 hover:border-[#36499B]/70 bg-white/70 dark:bg-slate-900/60 backdrop-blur-sm shadow-md'
        }`}
        style={{
          borderRadius: 16
        }}
      >
        <div className="max-w-[420px] w-full bg-white dark:bg-slate-800/95 rounded-2xl p-6 shadow-xl border border-slate-200/80 dark:border-slate-700/80 flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#E1EAF8] dark:bg-[#36499B]/30 flex items-center justify-center text-[#36499B] dark:text-indigo-400 shadow-inner">
            <Sparkles className="w-6 h-6" />
          </div>

          <div>
            <h3 className="text-[15px] font-semibold text-[#232323] dark:text-white">
              AI Artboard Slot
            </h3>
            <p className="text-[12px] text-[#777E90] mt-1">
              Select viewport size, then open Brief to generate UI right into this canvas container.
            </p>
          </div>

          {/* Size Preset Selector */}
          <div className="w-full grid grid-cols-3 gap-2 bg-slate-100 dark:bg-slate-900/80 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => handlePresetSelect('desktop')}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg text-[11px] font-medium transition ${
                slot.preset === 'desktop'
                  ? 'bg-white dark:bg-slate-800 text-[#36499B] dark:text-indigo-400 shadow-sm font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Monitor className="w-4 h-4 mb-1" />
              <span>Desktop</span>
              <span className="text-[9px] opacity-70">1280px</span>
            </button>

            <button
              type="button"
              onClick={() => handlePresetSelect('mobile')}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg text-[11px] font-medium transition ${
                slot.preset === 'mobile'
                  ? 'bg-white dark:bg-slate-800 text-[#36499B] dark:text-indigo-400 shadow-sm font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-4 h-4 mb-1" />
              <span>Mobile</span>
              <span className="text-[9px] opacity-70">390px</span>
            </button>

            <button
              type="button"
              onClick={() => handlePresetSelect('component')}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg text-[11px] font-medium transition ${
                slot.preset === 'component'
                  ? 'bg-white dark:bg-slate-800 text-[#36499B] dark:text-indigo-400 shadow-sm font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Box className="w-4 h-4 mb-1" />
              <span>Component</span>
              <span className="text-[9px] opacity-70">500px</span>
            </button>
          </div>

          {/* Primary Action Button */}
          <button
            type="button"
            onClick={() => {
              setActiveTargetSlotId(slot.id)
              onOpenBrief(slot)
            }}
            className="w-full h-10 px-4 rounded-xl bg-[#36499B] hover:bg-[#2E3E84] text-white font-medium text-[13px] inline-flex items-center justify-center gap-2 shadow-lg shadow-[#36499B]/25 transition hover:scale-[1.01] active:scale-[0.99]"
          >
            <Sparkles className="w-4 h-4 text-white" />
            <span>Open Brief & Design with AI</span>
          </button>
        </div>
      </div>
    </div>
  )
})
