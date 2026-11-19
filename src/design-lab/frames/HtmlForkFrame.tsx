import React, { useMemo, useState } from 'react'
import ClonedHtmlView from '../../components/ClonedHtmlView'
import type { PageId } from '../../types/pages'
import { useLabBridge } from '../LabBridgeContext'
import { getFork } from '../forks'

/**
 * Sandbox artboard: Reference HTML via ClonedHtmlView (same nav/CSS as live clones).
 * Never writes back to cloned-pages/.
 */
export default function HtmlForkFrame({ forkId }: { forkId: string }) {
  const bridge = useLabBridge()
  const [rev, setRev] = useState(0)
  const fork = useMemo(() => getFork(forkId), [forkId, rev])

  if (!fork) {
    return (
      <div className="p-8 text-sm" style={{ color: 'var(--lab-text-muted)' }}>
        Fork not found — it may have been deleted from this browser.
      </div>
    )
  }

  const pageId = fork.sourcePageId as PageId

  return (
    <div className="lab-fork-frame min-h-full flex flex-col bg-white text-[#232323]">
      <div className="lab-fork-html flex-1 min-h-[720px] relative bg-white">
        <ClonedHtmlView
          key={`${fork.id}-${fork.sourcePageId}-${rev}`}
          html={fork.html || bridge?.getCachedHtml(pageId) || ''}
          title={fork.title}
          pageId={pageId}
          isLoggedIn={bridge?.isLoggedIn ?? true}
          onNavigate={(dest) => {
            if (!bridge) return
            const result = bridge.navigateInFork(fork.id, dest)
            if (result === 'swapped') setRev((n) => n + 1)
            // 'missing' → stay on current fork page (toast from App)
          }}
          onGoBack={() => {
            bridge?.goBackInFork(fork.id)
            setRev((n) => n + 1)
          }}
          onLoginSuccess={bridge?.onLoginSuccess}
          onLogout={bridge?.onLogout}
        />
      </div>
    </div>
  )
}
