import React, { useEffect, useState, useMemo } from 'react'
import {
  loadGeneratingSessions,
  setGeneratingProgress,
  removeGeneratingSession,
  clearGeneratingSessions,
  writeLabStatus,
  type GeneratingSession
} from '../generating'
import { getLabFrame, LAB_FRAMES } from '../registry'
import { useArtboardDevice } from '../useArtboardDevice'

/**
 * Realistic UI wireframe skeleton artboard with stepped progress milestones.
 * When ready, smoothly cross-fades into the real Lab frame at the exact same slot.
 */
export default function GeneratingSkeletonFrame({ sessionId }: { sessionId?: string }) {
  const { containerRef, isMobile, isTablet, isDesktop } = useArtboardDevice()
  const [session, setSession] = useState<GeneratingSession | null>(() => {
    const all = loadGeneratingSessions()
    return (sessionId ? all.find((s) => s.id === sessionId) : all[0]) || null
  })

  useEffect(() => {
    const sync = () => {
      const all = loadGeneratingSessions()
      setSession((sessionId ? all.find((s) => s.id === sessionId) : all[0]) || null)
    }
    window.addEventListener('scalably-lab-generating-changed', sync)
    return () => window.removeEventListener('scalably-lab-generating-changed', sync)
  }, [sessionId])

  // Soft climb toward ~95% while waiting on the agent (smooth curve up to 3 minutes)
  useEffect(() => {
    if (!session || session.phase === 'revealing') return
    const started = Date.now()
    const base = session.progress || 8
    const id = window.setInterval(() => {
      const elapsed = Date.now() - started
      // Ease toward 95% over ~90s so progress never stalls abruptly
      const t = 1 - Math.exp(-elapsed / 45000)
      const next = base + (95 - base) * t
      setGeneratingProgress(next)
    }, 400)
    return () => window.clearInterval(id)
  }, [session?.id, session?.phase])

  const progress = Math.round(session?.progress ?? 8)
  const revealing = session?.phase === 'revealing'
  // Don't crossfade until the ready frame is actually registered (HMR lag = blank flash)
  const revealId = session?.revealFrameId
  const revealTargetFrame = useMemo(() => {
    if (!revealId || revealId === session?.id) return null
    const staticHit = LAB_FRAMES.find((f) => f.id === revealId)
    if (staticHit) return staticHit
    const resolved = getLabFrame(revealId)
    if (resolved && resolved.id === revealId && resolved.version !== 'live') {
      return resolved
    }
    return null
  }, [revealId, session?.id])
  const canReveal = Boolean(revealing && revealTargetFrame)
  const Reveal = canReveal && revealTargetFrame ? revealTargetFrame.Component : null

  // Live milestone status text (with concise mobile variants)
  const currentStage = useMemo(() => {
    if (revealing) {
      return {
        step: 5,
        total: 5,
        text: '✨ Final Reveal · Assembling Screen',
        shortText: '✨ Assembling Screen'
      }
    }
    if (progress < 25) {
      return {
        step: 1,
        total: 5,
        text: '📐 Analyzing Design Brief & Requirements',
        shortText: '📐 Analyzing Brief'
      }
    }
    if (progress < 50) {
      return {
        step: 2,
        total: 5,
        text: '🎨 Anchoring Scalably Design Tokens & Palette',
        shortText: '🎨 Anchoring Tokens'
      }
    }
    if (progress < 75) {
      return {
        step: 3,
        total: 5,
        text: '🧩 Composing @scalably/ui Wireframe Structure',
        shortText: '🧩 Composing Wireframe'
      }
    }
    if (progress < 90) {
      return {
        step: 4,
        total: 5,
        text: '⚡ Wiring Interactive Controls & States',
        shortText: '⚡ Wiring Controls'
      }
    }
    return {
      step: 5,
      total: 5,
      text: '🧪 Verifying Layout & Visual QA Checklist',
      shortText: '🧪 Verifying Layout'
    }
  }, [progress, revealing])

  return (
    <div
      ref={containerRef}
      className="gen-skel relative min-h-full w-full bg-[#F8FAFF] overflow-hidden select-none"
      style={{ minHeight: '100%' }}
    >
      <style>{`
        .gen-skel .gen-fade {
          transition: opacity 650ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 650ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .gen-skel .gen-shimmer {
          background: linear-gradient(90deg, #EDF1F8 0%, #F8FAFD 45%, #EDF1F8 100%);
          background-size: 200% 100%;
          animation: genShimmer 1.5s ease-in-out infinite;
        }
        @keyframes genShimmer {
          0% { background-position: 150% 0 }
          100% { background-position: -50% 0 }
        }
      `}</style>

      {/* Progress Skeleton Screen — stay opaque until ready frame is registered */}
      <div
        className="gen-fade absolute inset-0 flex flex-col pointer-events-auto"
        style={{
          opacity: canReveal ? 0 : 1,
          transform: canReveal ? 'scale(0.99) translateY(-6px)' : 'none',
          pointerEvents: canReveal ? 'none' : 'auto',
          zIndex: 2
        }}
      >
        {/* Top Slim Animated Progress Bar */}
        <div className="w-full h-1 bg-[#E6E8EC] overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#36499B] via-[#2772F0] to-[#22BC4D] transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Floating Modern Status Pill */}
        <div
          data-demo="ai-working"
          className={`absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center justify-between gap-2 rounded-full bg-slate-900/95 text-white backdrop-blur-md border border-white/15 shadow-xl font-sans ${
            isMobile ? 'max-w-[calc(100%-24px)] px-3 py-1.5' : 'px-4 py-2'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="relative flex items-center justify-center shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#36499B] animate-ping opacity-75" />
              <span className="w-2 h-2 rounded-full bg-blue-400" />
            </div>
            <span data-demo="ai-working-text" className="text-xs font-medium text-white/90 whitespace-nowrap truncate">
              {isMobile ? currentStage.shortText : currentStage.text}
            </span>
          </div>
          <span className="text-[11px] font-mono font-semibold text-blue-300 bg-white/10 px-2 py-0.5 rounded-full shrink-0">
            {progress}%
          </span>
        </div>

        {/* Realistic Wireframe Skeleton Content */}
        <div
          className={`w-full max-w-6xl mx-auto flex flex-col flex-1 ${
            isMobile
              ? 'px-4 py-14 gap-4'
              : isTablet
              ? 'px-6 py-16 gap-6'
              : 'px-10 py-16 gap-8'
          }`}
        >
          {/* Skeleton Header */}
          <div className="flex items-center justify-between pb-4 sm:pb-6 border-b border-[#E6E8EC]/80">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <div className="gen-shimmer w-7 h-7 sm:w-8 sm:h-8 rounded-lg shrink-0" />
              <div className="gen-shimmer w-24 sm:w-28 h-4 sm:h-5 rounded-md shrink-0" />
              {isDesktop && (
                <div className="flex items-center gap-3 ml-4">
                  <div className="gen-shimmer w-16 h-3.5 rounded" />
                  <div className="gen-shimmer w-20 h-3.5 rounded" />
                  <div className="gen-shimmer w-16 h-3.5 rounded" />
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {!isMobile && (
                <div className="gen-shimmer w-20 sm:w-24 h-7 sm:h-8 rounded-md" />
              )}
              <div className="gen-shimmer w-7 h-7 sm:w-8 sm:h-8 rounded-full shrink-0" />
            </div>
          </div>

          {/* Skeleton Hero Section */}
          <div
            className={`rounded-2xl bg-white border border-[#E6E8EC] shadow-xs flex flex-col ${
              isMobile ? 'p-4 gap-3.5' : 'p-8 sm:p-12 gap-5'
            }`}
          >
            <div className="gen-shimmer w-28 sm:w-36 h-4 sm:h-5 rounded-full" />
            <div className="space-y-2 max-w-2xl">
              <div className="gen-shimmer w-full h-7 sm:h-10 rounded-lg" />
              <div className="gen-shimmer w-3/4 h-7 sm:h-10 rounded-lg" />
            </div>
            <div className="space-y-1.5 max-w-xl pt-1">
              <div className="gen-shimmer w-full h-3 sm:h-4 rounded" />
              <div className="gen-shimmer w-4/5 h-3 sm:h-4 rounded" />
            </div>
            <div className="flex items-center gap-2.5 pt-2 sm:pt-4">
              <div className="gen-shimmer w-28 sm:w-36 h-8 sm:h-10 rounded-md" />
              <div className="gen-shimmer w-24 sm:w-28 h-8 sm:h-10 rounded-md" />
            </div>
          </div>

          {/* Skeleton Content Cards */}
          <div
            className={`grid gap-4 sm:gap-6 ${
              isMobile
                ? 'grid-cols-1'
                : isTablet
                ? 'grid-cols-2'
                : 'grid-cols-3'
            }`}
          >
            {(isMobile ? [1, 2] : [1, 2, 3]).map((i) => (
              <div
                key={i}
                className={`rounded-xl bg-white border border-[#E6E8EC] shadow-xs flex flex-col ${
                  isMobile ? 'p-3.5 gap-3' : 'p-5 gap-4'
                }`}
              >
                <div
                  className={`gen-shimmer w-full rounded-lg ${
                    isMobile ? 'h-28' : 'h-40'
                  }`}
                />
                <div className="gen-shimmer w-20 sm:w-24 h-3.5 sm:h-4 rounded-full" />
                <div className="gen-shimmer w-3/4 h-4 sm:h-5 rounded-md" />
                <div className="space-y-1.5">
                  <div className="gen-shimmer w-full h-3 rounded" />
                  <div className="gen-shimmer w-4/5 h-3 rounded" />
                </div>
                <div className="pt-2 sm:pt-3 border-t border-[#E6E8EC] flex items-center justify-between">
                  <div className="gen-shimmer w-14 sm:w-16 h-3.5 sm:h-4 rounded" />
                  <div className="gen-shimmer w-16 sm:w-20 h-5 sm:h-6 rounded" />
                </div>
              </div>
            ))}
          </div>

          {/* Cancel / Dismiss Action Row */}
          {!revealing && (
            <div className={`flex items-center justify-center pt-2 sm:pt-4 ${isMobile ? 'flex-col gap-2' : 'gap-3'}`}>
              <button
                type="button"
                onClick={() => {
                  if (session?.id) removeGeneratingSession(session.id)
                  else clearGeneratingSessions()
                  void writeLabStatus({ status: 'idle' })
                }}
                className="px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-white border border-[#E6E8EC] text-xs font-medium text-[#485066] hover:text-[#EA3540] hover:border-[#EA3540]/40 shadow-xs transition-colors cursor-pointer"
              >
                Cancel / Dismiss
              </button>
              <span className="text-[11px] text-[#777E90] max-w-[280px] truncate text-center">
                Design prompt: {session?.intent?.slice(0, 50) || 'Brief work'}…
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Real UI fades in smoothly at the exact same artboard slot */}
      <div
        className="gen-fade relative min-h-full"
        style={{
          opacity: canReveal ? 1 : 0,
          transform: canReveal ? 'none' : 'scale(1.01) translateY(8px)',
          zIndex: canReveal ? 3 : 1,
          pointerEvents: canReveal ? 'auto' : 'none'
        }}
      >
        {Reveal ? <Reveal /> : <div className="min-h-[720px] bg-[#F8FAFF]" />}
      </div>
    </div>
  )
}
