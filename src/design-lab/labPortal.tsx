import React, { createContext, useContext } from 'react'
import { Modal } from '@scalably/ui'

const LabPortalContext = createContext<HTMLElement | null>(null)

/** Artboard DOM node — Modals/Drawers should portal here, not document.body. */
export function LabPortalProvider({
  container,
  children
}: {
  container: HTMLElement | null
  children: React.ReactNode
}) {
  return <LabPortalContext.Provider value={container}>{children}</LabPortalContext.Provider>
}

export function useLabPortalContainer(): HTMLElement | null {
  return useContext(LabPortalContext)
}

type LabModalProps = React.ComponentProps<typeof Modal>

/**
 * Modal scoped to the current Lab artboard (stays inside the designed screen).
 * Use this in Lab frames instead of bare `@scalably/ui` Modal.
 */
export function LabModal(props: LabModalProps) {
  const container = useLabPortalContainer()
  return (
    <Modal
      {...props}
      portal
      portalContainer={container ?? undefined}
      lockScroll={false}
    />
  )
}
