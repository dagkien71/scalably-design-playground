import { useCallback, useEffect, useRef, useState } from 'react'
import {
  loadComments,
  saveComments,
  uid,
  type CommentAnchor,
  type CommentAuthor,
  type LabComment
} from './comments'
import { LAB_COMMENTS_CHANGED_EVENT } from './sharedLabState'

export function useLabComments(frameId: string) {
  const [comments, setComments] = useState<LabComment[]>(() => loadComments(frameId))
  const [activeId, setActiveId] = useState<string | null>(null)
  const skipSaveRef = useRef(true)

  useEffect(() => {
    skipSaveRef.current = true
    setComments(loadComments(frameId))
    setActiveId(null)
  }, [frameId])

  useEffect(() => {
    const onRemote = () => {
      skipSaveRef.current = true
      setComments(loadComments(frameId))
    }
    window.addEventListener(LAB_COMMENTS_CHANGED_EVENT, onRemote)
    return () => window.removeEventListener(LAB_COMMENTS_CHANGED_EVENT, onRemote)
  }, [frameId])

  useEffect(() => {
    if (skipSaveRef.current) {
      skipSaveRef.current = false
      return
    }
    saveComments(frameId, comments)
  }, [frameId, comments])

  const addComment = useCallback(
    (text: string, anchor: CommentAnchor, author: CommentAuthor) => {
      const next: LabComment = {
        id: uid(),
        frameId,
        text: text.trim(),
        anchor,
        createdAt: new Date().toISOString(),
        author
      }
      setComments((prev) => [...prev, next])
      setActiveId(next.id)
      return next
    },
    [frameId]
  )

  const removeComment = useCallback((id: string) => {
    setComments((prev) => prev.filter((c) => c.id !== id))
    setActiveId((cur) => (cur === id ? null : cur))
  }, [])

  const resolveComment = useCallback((id: string, resolved = true) => {
    setComments((prev) => prev.map((c) => (c.id === id ? { ...c, resolved } : c)))
  }, [])

  const clearSelection = useCallback(() => setActiveId(null), [])

  return {
    comments,
    activeId,
    setActiveId,
    addComment,
    removeComment,
    resolveComment,
    clearSelection
  }
}
