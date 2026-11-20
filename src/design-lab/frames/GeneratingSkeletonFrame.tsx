import React, { useEffect, useState, useMemo } from 'react'
import {
  loadGeneratingSessions,
  setGeneratingProgress,
  removeGeneratingSession,
  clearGeneratingSessions,
  writeLabStatus,
  type GeneratingSession
} from '../generating'
import { getLabFrame } from '../registry'

/**
 * Realistic UI wireframe skeleton artboard with stepped progress milestones.
 * When ready, smoothly cross-fades into the real Lab frame at the exact same slot.
 */
export default function GeneratingSkeletonFrame({ sessionId }: { sessionId?: string }) {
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

  // Soft climb toward ~90% while waiting on the agent
  useEffect(() => {
    if (!session || session.phase === 'revealing') return
    const started = Date.now()
    const base = session.progress || 8
    const id = window.setInterval(() => {
      const elapsed = Date.now() - started
      // Ease toward 92% over ~35s
      const t = 1 - Math.exp(-elapsed / 18000)
      const next = base + (92 - base) * t
      setGeneratingProgress(next)
    }, 350)
    return () => window.clearInterval(id)
  }, [session?.id, session?.phase])

  const progress = Math.round(session?.progress ?? 8)
  const revealing = session?.phase === 'revealing'
  const Reveal =
    revealing && session?.revealFrameId
      ? getLabFrame(session.revealFrameId).Component
      : null

  // Live milestone status text
  const currentStage = useMemo(() => {
    if (revealing) return { step: 4, total: 4, text: '✨ Final Reveal · Assembling Screen' }
    if (progress < 25) return { step: 1, total: 4, text: '📐 Analyzing Design Brief & Requirements' }
    if (progress < 55) return { step: 2, total: 4, text: '🎨 Anchoring Scalably Design Tokens & Palette' }
    if (progress < 80) return { step: 3, total: 4, text: '🧩 Composing @scalably/ui Wireframe Structure' }
    return { step: 4, total: 4, text: '⚡ Wiring Interactive Controls & States' }
  }, [progress, revealing])

  return (
    <div className="gen-skel relative min-h-full w-full bg-[#F8FAFF] overflow-hidden select-none" style={{ minHeight: '100%' }}>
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

      {/* Progress Skeleton Screen */}
      <div
        className="gen-fade absolute inset-0 flex flex-col pointer-events-auto"
        style={{
          opacity: revealing ? 0 : 1,
          transform: revealing ? 'scale(0.99) translateY(-6px)' : 'none',
          pointerEvents: revealing ? 'none' : 'auto',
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
        <div className="absolute top-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5 px-4 py-2 rounded-full bg-slate-900/95 text-white backdrop-blur-md border border-white/15 shadow-xl font-sans">
          <div className="relative flex items-center justify-center">
            <span className="w-2.5 h-2.5 rounded-full bg-[#36499B] animate-ping opacity-75" />
            <span className="w-2 h-2 rounded-full bg-blue-400" />
          </div>
          <span className="text-xs font-medium text-white/90">
            {currentStage.text}
          </span>
          <span className="text-[11px] font-mono font-semibold text-blue-300 bg-white/10 px-2 py-0.5 rounded-full">
            {progress}%
          </span>
        </div>

        {/* Realistic Wireframe Skeleton Content */}
        <div className="w-full max-w-6xl mx-auto px-6 sm:px-10 py-16 flex flex-col gap-8 flex-1">
          {/* Skeleton Header */}
          <div className="flex items-center justify-between pb-6 border-b border-[#E6E8EC]/80">
            <div className="flex items-center gap-4">
              <div className="gen-shimmer w-8 h-8 rounded-lg" />
              <div className="gen-shimmer w-28 h-5 rounded-md" />
              <div className="hidden sm:flex items-center gap-3 ml-6">
                <div className="gen-shimmer w-16 h-3.5 rounded" />
                <div className="gen-shimmer w-20 h-3.5 rounded" />
                <div className="gen-shimmer w-16 h-3.5 rounded" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="gen-shimmer w-24 h-8 rounded-md" />
              <div className="gen-shimmer w-8 h-8 rounded-full" />
            </div>
          </div>

          {/* Skeleton Hero Section */}
          <div className="p-8 sm:p-12 rounded-2xl bg-white border border-[#E6E8EC] shadow-xs flex flex-col gap-5">
            <div className="gen-shimmer w-36 h-5 rounded-full" />
            <div className="space-y-2.5 max-w-2xl">
              <div className="gen-shimmer w-full h-8 sm:h-10 rounded-lg" />
              <div className="gen-shimmer w-3/4 h-8 sm:h-10 rounded-lg" />
            </div>
            <div className="space-y-2 max-w-xl pt-2">
              <div className="gen-shimmer w-full h-4 rounded" />
              <div className="gen-shimmer w-5/6 h-4 rounded" />
            </div>
            <div className="flex items-center gap-3 pt-4">
              <div className="gen-shimmer w-36 h-10 rounded-md" />
              <div className="gen-shimmer w-28 h-10 rounded-md" />
            </div>
          </div>

          {/* Skeleton 3-Column Content Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="p-5 rounded-xl bg-white border border-[#E6E8EC] shadow-xs flex flex-col gap-4"
              >
                <div className="gen-shimmer w-full h-40 rounded-lg" />
                <div className="gen-shimmer w-24 h-4 rounded-full" />
                <div className="gen-shimmer w-3/4 h-5 rounded-md" />
                <div className="space-y-1.5">
                  <div className="gen-shimmer w-full h-3 rounded" />
                  <div className="gen-shimmer w-4/5 h-3 rounded" />
                </div>
                <div className="pt-3 border-t border-[#E6E8EC] flex items-center justify-between">
                  <div className="gen-shimmer w-16 h-4 rounded" />
                  <div className="gen-shimmer w-20 h-6 rounded" />
                </div>
              </div>
            ))}
          </div>

          {/* Cancel / Dismiss Action Row */}
          {!revealing && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  if (session?.id) removeGeneratingSession(session.id)
                  else clearGeneratingSessions()
                  void writeLabStatus({ status: 'idle' })
                }}
                className="px-4 py-2 rounded-lg bg-white border border-[#E6E8EC] text-xs font-medium text-[#485066] hover:text-[#EA3540] hover:border-[#EA3540]/40 shadow-xs transition-colors cursor-pointer"
              >
                Cancel / Dismiss
              </button>
              <span className="text-[11px] text-[#777E90]">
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
          opacity: revealing ? 1 : 0,
          transform: revealing ? 'none' : 'scale(1.01) translateY(8px)',
          zIndex: revealing ? 3 : 1,
          pointerEvents: revealing ? 'auto' : 'none'
        }}
      >
        {Reveal ? <Reveal /> : <div className="min-h-[720px]" />}
      </div>
    </div>
  )
}
