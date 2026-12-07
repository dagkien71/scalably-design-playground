import { useCallback, useState } from 'react'
import { useScreenDataMode } from '../ScreenDataModeContext'
import { callTypedApi } from '../api/generated'
import { extractErrorMessage, recordApiTrace } from './useE2eFlowApi'

export interface UseGroupPassHubDataResult {
  isRealData: boolean
  likedMap: Record<number, boolean>
  likingUserId: number | null
  likeError: string | null
  toggleLikeUser: (likedUserId: number) => Promise<boolean>
  clearLikeError: () => void
}

/**
 * Data hook for GroupPassHubListFrame.
 * Keeps Mock as default on Board and calls `POST /users/like` via Swagger SDK
 * only when `useScreenDataMode(frameId).isRealData === true`.
 */
export function useGroupPassHubData(
  frameId = 'group-pass-hub-list'
): UseGroupPassHubDataResult {
  const { isRealData } = useScreenDataMode(frameId)
  const [likedMap, setLikedMap] = useState<Record<number, boolean>>({})
  const [likingUserId, setLikingUserId] = useState<number | null>(null)
  const [likeError, setLikeError] = useState<string | null>(null)

  const clearLikeError = useCallback(() => setLikeError(null), [])

  const toggleLikeUser = useCallback(
    async (likedUserId: number): Promise<boolean> => {
      const prevLiked = Boolean(likedMap[likedUserId])
      setLikeError(null)
      setLikedMap((prev) => ({ ...prev, [likedUserId]: !prevLiked }))

      if (!isRealData) {
        recordApiTrace('POST /users/like', true, 200, 12, 'mock', `likedUserId=${likedUserId}`)
        return true
      }

      setLikingUserId(likedUserId)
      try {
        const res = await callTypedApi('POST /users/like', {
          body: { likedUserId }
        })
        recordApiTrace('POST /users/like', res.ok, res.status, res.elapsedMs, 'live', `likedUserId=${likedUserId}`)
        if (!res.ok) {
          setLikedMap((prev) => ({ ...prev, [likedUserId]: prevLiked }))
          setLikeError(`POST /users/like (${res.status || 0}): ${extractErrorMessage(res)}`)
          return false
        }
        return true
      } catch (err) {
        setLikedMap((prev) => ({ ...prev, [likedUserId]: prevLiked }))
        setLikeError(err instanceof Error ? err.message : 'POST /users/like failed')
        return false
      } finally {
        setLikingUserId(null)
      }
    },
    [isRealData, likedMap]
  )

  return {
    isRealData,
    likedMap,
    likingUserId,
    likeError,
    toggleLikeUser,
    clearLikeError
  }
}
