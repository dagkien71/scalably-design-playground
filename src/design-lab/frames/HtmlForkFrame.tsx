import React, { useMemo, useState } from 'react'
import { Sparkles } from 'lucide-react'
import ClonedHtmlView from '../../components/ClonedHtmlView'
import type { PageId } from '../../types/pages'
import { useLabBridge } from '../LabBridgeContext'
import { getFork } from '../forks'
import { prepareForkRedesignFromId } from '../prepareRedesignWithAi'
import { useLabLocale } from '../labLocale'
import { showPlaygroundToast } from '../../utils/toast'

/**
 * Sandbox artboard: Reference HTML via ClonedHtmlView (same nav/CSS as live clones).
 * Never writes back to cloned-pages/.
 */
export default function HtmlForkFrame({ forkId }: { forkId: string }) {
  const bridge = useLabBridge()
  const { t } = useLabLocale()
  const [rev, setRev] = useState(0)
  const [bannerDismissed, setBannerDismissed] = useState(false)
  const fork = useMemo(() => getFork(forkId), [forkId, rev])

  if (!fork) {
    return (
      <div className="p-8 text-sm" style={{ color: 'var(--lab-text-muted)' }}>
        Fork not found — it may have been deleted from this browser.
      </div>
    )
  }

  const pageId = fork.sourcePageId as PageId
  const redesignLabel = t({ en: 'Redesign with AI', ja: 'AIで再デザイン' })
  const bannerBody = t({
    en: 'HTML fork · Inspector for color tweaks · full React Lab redesign via Brief',
    ja: 'HTMLフォーク · Inspectorは微調整用 · 本格的な再デザインはBriefから'
  })

  return (
    <div className="lab-fork-frame min-h-full flex flex-col bg-white text-[#232323]">
      {!bannerDismissed && (
        <div
          data-demo="fork-redesign-banner"
          data-export-ignore="1"
          className="shrink-0 flex items-center gap-2 px-2.5 py-2 border-b border-[#E6E8EC] bg-[#F8FAFF]"
        >
          <p className="flex-1 min-w-0 text-[11px] text-[#777E90] truncate">{bannerBody}</p>
          <button
            type="button"
            data-demo="fork-redesign-ai"
            className="h-7 px-2.5 rounded-md text-[11px] font-medium inline-flex items-center gap-1.5 shrink-0 bg-[#36499B] hover:bg-[#2E3E84] text-white border border-[#36499B] cursor-pointer active:scale-[0.98] transition"
            onClick={() => {
              if (!prepareForkRedesignFromId(fork.id)) {
                showPlaygroundToast(
                  t({
                    en: 'Fork not found in this browser',
                    ja: 'このブラウザにフォークが見つかりません'
                  }),
                  'warning'
                )
              }
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{redesignLabel}</span>
          </button>
          <button
            type="button"
            className="h-7 w-7 rounded-md text-[12px] text-[#777E90] hover:bg-[#E1EAF8] hover:text-[#36499B] shrink-0 cursor-pointer"
            title={t({ en: 'Dismiss', ja: '閉じる' })}
            onClick={() => setBannerDismissed(true)}
          >
            ×
          </button>
        </div>
      )}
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
