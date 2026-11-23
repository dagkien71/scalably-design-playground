import { useEffect, useMemo, useState } from 'react'
import { LAB_FRAMES_CHANGED } from './frameMeta'
import { getAllLabFrames, getLabFrame } from './registry'
import type { LabFrame, LabFrameId } from './types'
import {
  LAB_WORKSPACE_CHANGED,
  filterFramesByWorkspace,
  loadActiveWorkspaceId
} from './workspaces'

/** Re-read Lab frames when forks / renames / duplicates / workspace change. */
export function useLabFrames(selectedId?: LabFrameId) {
  const [rev, setRev] = useState(0)
  const [workspaceId, setWorkspaceId] = useState(() => loadActiveWorkspaceId())

  useEffect(() => {
    const bump = () => setRev((n) => n + 1)
    const onWs = () => {
      setWorkspaceId(loadActiveWorkspaceId())
      bump()
    }
    window.addEventListener(LAB_FRAMES_CHANGED, bump)
    window.addEventListener(LAB_WORKSPACE_CHANGED, onWs)
    window.addEventListener('storage', bump)
    return () => {
      window.removeEventListener(LAB_FRAMES_CHANGED, bump)
      window.removeEventListener(LAB_WORKSPACE_CHANGED, onWs)
      window.removeEventListener('storage', bump)
    }
  }, [])

  const frames = useMemo(() => {
    const all = getAllLabFrames()
    return filterFramesByWorkspace(all, workspaceId)
  }, [rev, workspaceId])

  const frame = useMemo(() => {
    const hit = frames.find((f) => f.id === selectedId)
    if (hit) return hit
    // Selected id may live outside current workspace — still resolve for Focus chrome
    return getLabFrame(selectedId) || frames[0]
  }, [selectedId, rev, frames]) as LabFrame

  return { frames, frame, rev, workspaceId }
}
