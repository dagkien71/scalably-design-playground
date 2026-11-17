import React, { createContext, useContext } from 'react'
import type { PageId } from '../types/pages'

export interface LabBridgeValue {
  isLoggedIn: boolean
  /** HTML snapshot for a Reference page if visited this session */
  getCachedHtml: (pageId: PageId) => string | undefined
  /** In-fork navigation: swap sandbox HTML, stay in Lab */
  navigateInFork: (forkId: string, pageId: PageId) => 'swapped' | 'missing'
  goBackInFork: (forkId: string) => void
  onLoginSuccess?: () => void
  onLogout?: () => void
}

const LabBridgeContext = createContext<LabBridgeValue | null>(null)

export function LabBridgeProvider({
  value,
  children
}: {
  value: LabBridgeValue
  children: React.ReactNode
}) {
  return <LabBridgeContext.Provider value={value}>{children}</LabBridgeContext.Provider>
}

export function useLabBridge(): LabBridgeValue | null {
  return useContext(LabBridgeContext)
}
