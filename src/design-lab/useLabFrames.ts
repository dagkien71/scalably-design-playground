import { useEffect, useMemo, useState } from 'react'
import { LAB_FRAMES_CHANGED } from './frameMeta'
import { getAllLabFrames, getLabFrame } from './registry'
import type { LabFrame, LabFrameId } from './types'

/** Re-read Lab frames when forks / renames / duplicates change. */
export function useLabFrames(selectedId?: LabFrameId) {
  const [rev, setRev] = useState(0)

  useEffect(() => {
    const bump = () => setRev((n) => n + 1)
    window.addEventListener(LAB_FRAMES_CHANGED, bump)
    window.addEventListener('storage', bump)
    return () => {
      window.removeEventListener(LAB_FRAMES_CHANGED, bump)
      window.removeEventListener('storage', bump)
    }
  }, [])

  const frames = useMemo(() => getAllLabFrames(), [rev])
  const frame = useMemo(
    () => getLabFrame(selectedId),
    [selectedId, rev, frames]
  )

  return { frames, frame, rev }
}
