import React, { useEffect, useState } from 'react'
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
 * Generic loading artboard — progress % only (no page-specific layout).
 * On reveal: fade real Lab frame in at the same slot.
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
    const base = session.progress || 6
    const id = window.setInterval(() => {
      const elapsed = Date.now() - started
      // Ease toward 90 over ~75s, never finish until reveal
      const t = 1 - Math.exp(-elapsed / 28000)
      const next = base + (90 - base) * t
      setGeneratingProgress(next)
    }, 400)
    return () => window.clearInterval(id)
  }, [session?.id, session?.phase])

  const progress = session?.progress ?? 0
  const revealing = session?.phase === 'revealing'
  const Reveal =
    revealing && session?.revealFrameId
      ? getLabFrame(session.revealFrameId).Component
      : null

  return (
    <div className="gen-skel relative min-h-full overflow-hidden" style={{ minHeight: '100%' }}>
      <style>{`
        .gen-skel .gen-fade {
          transition: opacity 720ms cubic-bezier(0.22, 1, 0.36, 1),
            transform 720ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .gen-skel .gen-ring {
          background: conic-gradient(#36499B calc(var(--p) * 1%), #E5E9F2 0);
          mask: radial-gradient(farthest-side, transparent calc(100% - 8px), #000 calc(100% - 7px));
          -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 8px), #000 calc(100% - 7px));
        }
        .gen-skel .gen-shimmer {
          background: linear-gradient(90deg, #EEF1F8 0%, #F7F8FC 45%, #EEF1F8 100%);
          background-size: 200% 100%;
          animation: genShimmer 1.4s ease-in-out infinite;
        }
        @keyframes genShimmer {
          0% { background-position: 100% 0 }
          100% { background-position: -100% 0 }
        }
      `}</style>

      {/* Generic progress — no layout mock */}
      <div
        className="gen-fade absolute inset-0 flex flex-col items-center justify-center px-6"
        style={{
          opacity: revealing ? 0 : 1,
          transform: revealing ? 'scale(0.98) translateY(-6px)' : 'none',
          pointerEvents: revealing ? 'none' : 'auto',
          background:
            'radial-gradient(70% 50% at 50% 40%, rgba(54,73,155,0.08) 0%, transparent 60%), #F5F7FC',
          fontFamily: "Poppins, 'Noto Sans JP', system-ui, sans-serif",
          color: '#18181B',
          zIndex: 2
        }}
        aria-busy={!revealing}
        aria-live="polite"
      >
        <div
          className="gen-ring relative w-[120px] h-[120px] rounded-full mb-6"
          style={{ ['--p' as string]: Math.round(progress) }}
        >
          <div
            className="absolute inset-[10px] rounded-full flex items-center justify-center"
            style={{ background: '#F5F7FC' }}
          >
            <span className="text-[28px] font-semibold tabular-nums tracking-tight" style={{ color: '#36499B' }}>
              {Math.round(progress)}
              <span className="text-[14px] font-medium opacity-70">%</span>
            </span>
          </div>
        </div>

        <p className="text-[15px] font-semibold tracking-tight mb-1">
          {revealing ? 'Ready' : 'Generating UI'}
        </p>
        <p
          className="text-[12px] text-center max-w-[280px] leading-relaxed"
          style={{ color: 'rgba(24,24,27,0.5)' }}
        >
          {session?.intent || 'Design Lab is generating screen from Brief…'}
        </p>

        <div className="mt-8 w-full max-w-[220px] space-y-2.5 opacity-70">
          <div className="gen-shimmer h-2 rounded-full w-full" />
          <div className="gen-shimmer h-2 rounded-full w-[78%] mx-auto" />
          <div className="gen-shimmer h-2 rounded-full w-[56%] mx-auto" />
        </div>

        {!revealing && (
          <div className="flex flex-col items-center gap-2 mt-6">
            <button
              type="button"
              onClick={() => {
                if (session?.id) removeGeneratingSession(session.id)
                else clearGeneratingSessions()
                void writeLabStatus({ status: 'idle' })
              }}
              style={{
                backgroundColor: '#ffffff',
                color: '#485066',
                border: '1px solid #e6e8ec',
                borderRadius: 8,
                padding: '6px 12px',
                fontSize: 11,
                fontWeight: 500,
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(15,23,42,0.05)'
              }}
              className="hover:!text-[#EA3540] hover:!border-[#EA3540]/40 transition-colors"
            >
              Cancel / Dismiss
            </button>
            <p className="text-[10px] text-[#98A0B3]">
              Tip: Click to dismiss if AI takes longer than 45s.
            </p>
          </div>
        )}
      </div>

      {/* Real UI fades in at the same artboard position */}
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
