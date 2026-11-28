import { useEffect, useState } from 'react'

export interface CommunityExplorerState {
  selectedCommunityId: number
  selectedCommunityName: string
  selectedCommunityAlias: string
  selectedOfferId: number
  selectedOfferTitle: string
  quantity: number
  communitySearch: string
  offerSearch: string
  communityType: 'All' | 'public' | 'private'
  offerType: 'All' | 'public' | 'membersOnly' | 'memberCardHolder'
  offerPage: number
}

const STORAGE_KEY = 'scalably-community-explorer-v1'
const SYNC_EVENT = 'scalably-community-explorer-sync'

const DEFAULT_STATE: CommunityExplorerState = {
  selectedCommunityId: 147,
  selectedCommunityName: 'Lumaris',
  selectedCommunityAlias: 'lumaris-hub12',
  selectedOfferId: 642,
  selectedOfferTitle: 'Lumaris Heavyweight Tech Hoodie',
  quantity: 1,
  communitySearch: '',
  offerSearch: '',
  communityType: 'All',
  offerType: 'All',
  offerPage: 1
}

function readState(): CommunityExplorerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      return { ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<CommunityExplorerState>) }
    }
  } catch {
    /* ignore */
  }
  return DEFAULT_STATE
}

function writeState(next: CommunityExplorerState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(SYNC_EVENT))
}

/** Shared cross-screen state for the 3-step Community Explorer flow. */
export function useCommunityExplorerState() {
  const [state, setState] = useState<CommunityExplorerState>(() => readState())

  useEffect(() => {
    const sync = () => setState(readState())
    window.addEventListener(SYNC_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(SYNC_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const update = (updater: (prev: CommunityExplorerState) => CommunityExplorerState) => {
    const next = updater(readState())
    writeState(next)
    setState(next)
  }

  return { state, update }
}
