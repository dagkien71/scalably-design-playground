import React, { useMemo, useState } from 'react'
import {
  Alert,
  Button,
  DigitalCardIcon,
  EmptyState,
  StatusBadge
} from '@scalably/ui'
import {
  ScalablyProjectCard,
  ScalablyProjectSearch,
  ScalablyProjectSidebarShell
} from '../ScalablyProjectShell'
import { navigateLabFlow } from '../labFlowNav'
import { useLabLocale } from '../labLocale'
import { useArtboardDevice } from '../useArtboardDevice'
import {
  V11_FRAME_IDS,
  V11_NAV_SECTIONS,
  formatJpyInteger,
  getV11ActiveGroup,
  getV11Communities,
  handleV11SidebarNav,
  selectV11Pass,
  switchV11Group,
  usePassV11Store
} from '../passV11Store'

export default function PassV11StoreFrame() {
  const state = usePassV11Store()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { containerRef, isMobile, isTablet } = useArtboardDevice()

  const group = getV11ActiveGroup()
  const [search, setSearch] = useState('')
  const [viewerScope, setViewerScope] = useState<'all_visible' | 'guest'>('all_visible')

  // DEC-02 & AC-01: Store > Listed Passes shows ONLY Listed & non-Private passes, NO Create button!
  const storePasses = useMemo(() => {
    const q = search.trim().toLowerCase()
    return state.passes.filter((p) => {
      if (p.groupId !== group.id) return false
      if (p.status !== 'listed') return false
      if (p.whoCanJoin === 'private') return false
      if (viewerScope === 'guest' && p.whoCanJoin !== 'public') return false
      if (q && !p.name.toLowerCase().includes(q)) return false
      return true
    })
  }, [state.passes, group.id, viewerScope, search])

  return (
    <div ref={containerRef} className="w-full min-h-screen bg-[#F8FAFF] text-[#232323]">
      <ScalablyProjectSidebarShell
        activeNavKey="store"
        sections={V11_NAV_SECTIONS}
        onSelectNav={(nav) => handleV11SidebarNav(nav, (id) => navigateLabFlow(id))}
        communities={getV11Communities()}
        activeCommunityId={group.id}
        onSelectCommunity={(c) => switchV11Group(c.id)}
        title={isJa ? 'Store > 掲載中パス (Listed Passes)' : 'Store · Listed Passes'}
        subtitle={
          isJa
            ? '公開済みかつPrivate以外のパスのみ表示されます（作成はPasses画面で行います）'
            : 'Read-only view of Listed non-Private Passes (Pass creation happens strictly under Passes)'
        }
        headerRight={
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant={viewerScope === 'all_visible' ? 'default' : 'outline'}
              onClick={() => setViewerScope('all_visible')}
            >
              {isJa ? '会員表示' : 'Member View'}
            </Button>
            <Button
              size="sm"
              variant={viewerScope === 'guest' ? 'default' : 'outline'}
              onClick={() => setViewerScope('guest')}
            >
              {isJa ? 'ゲスト表示 (Public)' : 'Guest (Public Only)'}
            </Button>
          </div>
        }
      >
        <Alert
          status="info"
          variant="soft"
          title={
            isJa
              ? 'Draft・Unlisted・Private パスは Store > Listed Passes には一切表示されません。'
              : 'Draft, Unlisted, and Private Passes are strictly excluded from Store > Listed Passes.'
          }
          action={
            <Button size="sm" variant="outline" onClick={() => navigateLabFlow(V11_FRAME_IDS.list)}>
              {isJa ? 'Passes管理へ' : 'Go to Passes'}
            </Button>
          }
        />

        <div data-figma-component="Scalably / Search / Field" className="w-full min-w-0">
          <ScalablyProjectSearch
            value={search}
            onChange={setSearch}
            placeholder={isJa ? 'ストア掲載パスを検索...' : 'Search Listed Passes...'}
          />
        </div>

        {storePasses.length === 0 ? (
          <ScalablyProjectCard contentClassName={isMobile ? '!px-2.5 !py-6' : '!p-8'}>
            <EmptyState
              preset="empty"
              title={isJa ? '掲載中のパスがありません' : 'No Listed Passes on Store'}
              description={
                isJa
                  ? 'Passes一覧からパスを公開 (Publish / List) するとここに表示されます。'
                  : 'Publish or List a non-Private Pass from Passes to make it available here.'
              }
            />
          </ScalablyProjectCard>
        ) : (
          <div
            className={
              isMobile
                ? 'grid grid-cols-1 gap-3 min-w-0'
                : isTablet
                  ? 'grid grid-cols-2 gap-4 min-w-0'
                  : 'grid grid-cols-3 gap-4 min-w-0'
            }
          >
            {storePasses.map((p) => {
              const remaining =
                p.legacyListingQuantity !== null
                  ? Math.max(0, p.legacyListingQuantity - p.issuedCount)
                  : p.maxSupply !== null
                    ? Math.max(0, p.maxSupply - p.issuedCount)
                    : null
              return (
                <div key={p.id} data-figma-component="Scalably / Card / Item" className="min-w-0">
                  <div
                    className="rounded-lg border border-[#E6E8EC] overflow-hidden h-full flex flex-col justify-between shadow-xs"
                    style={{ backgroundColor: p.cardBgColor, color: p.cardTextColor }}
                  >
                    <div className="p-3 space-y-2.5">
                      <div className="aspect-[4/4.2] rounded-md overflow-hidden bg-black/10 flex items-center justify-center">
                        {p.coverImage ? (
                          <img src={p.coverImage} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <DigitalCardIcon className="w-8 h-8" />
                        )}
                      </div>
                      <div className="space-y-1 min-w-0">
                        <div className="text-[14px] font-medium truncate">{p.name}</div>
                        <div className="flex items-center justify-between text-[12px] opacity-90">
                          <span className="font-medium">{formatJpyInteger(p.priceJpy, isJa)}</span>
                          <span>
                            {remaining === null ? 'Unlimited' : `${remaining} left`}
                          </span>
                        </div>
                        <div className="pt-0.5">
                          <StatusBadge status="info" variant="soft" size="sm">
                            {p.whoCanJoin}
                          </StatusBadge>
                        </div>
                      </div>
                    </div>

                    <div className="px-3 pb-3">
                      <div data-figma-component="Scalably / Button / Primary">
                        <Button
                          variant="default"
                          size="sm"
                          className="w-full"
                          onClick={() => {
                            selectV11Pass(p.id, 'overview')
                            navigateLabFlow(V11_FRAME_IDS.detail)
                          }}
                        >
                          {p.pricingMode === 'free' ? 'Get Now (Free)' : 'Get Now'}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </ScalablyProjectSidebarShell>
    </div>
  )
}
