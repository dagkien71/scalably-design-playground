import React, { useState } from 'react'
import {
  Alert,
  Button,
  CheckIcon,
  CopyIcon,
  DeleteIcon,
  DigitalCardIcon,
  EditIcon,
  EmptyState,
  PlusIcon,
  StatusBadge
} from '@scalably/ui'
import {
  ScalablyProjectCard,
  ScalablyProjectSidebarShell,
  ScalablyProjectTabs
} from '../ScalablyProjectShell'
import { LabModal } from '../labPortal'
import { navigateLabFlow } from '../labFlowNav'
import { useLabLocale } from '../labLocale'
import { useArtboardDevice } from '../useArtboardDevice'
import {
  V11_FRAME_IDS,
  V11_NAV_SECTIONS,
  deleteV11Pass,
  formatJpyInteger,
  getV11ActiveGroup,
  getV11Communities,
  getV11Pass,
  getV11Passes,
  getV11Projects,
  handleV11SidebarNav,
  openV11EditPass,
  patchV11Group,
  setV11DetailTab,
  setV11SettingsKey,
  startV11NewPass,
  switchV11Group,
  toggleV11Listing,
  usePassV11Store
} from '../passV11Store'

export default function PassV11DetailFrame() {
  const state = usePassV11Store()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { containerRef, isMobile } = useArtboardDevice()

  const group = getV11ActiveGroup()
  const groupPasses = getV11Passes(group.id)
  const projects = getV11Projects(group.id)
  const pass = getV11Pass(state.selectedPassId) ?? groupPasses[0] ?? state.passes[0]

  const [copied, setCopied] = useState(false)
  const [feedback, setFeedback] = useState<{
    tone: 'error' | 'success' | 'info'
    text: string
    stripeCta?: boolean
  } | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteErr, setDeleteErr] = useState<string | null>(null)

  const handleCopy = () => {
    if (!pass) return
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(pass.shareUrl).catch(() => {})
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  const handleListToggle = () => {
    if (!pass) return
    const res = toggleV11Listing(pass.id, isJa)
    if (!res.ok) {
      setFeedback({
        tone: 'error',
        text: res.reason ?? 'Unable to update status',
        stripeCta: res.needsStripe
      })
      return
    }
    setFeedback({
      tone: 'success',
      text: pass.status === 'listed' ? 'Moved to Unlisted.' : 'Listed on Store.'
    })
  }

  const handleConfirmDelete = () => {
    if (!pass) return
    const res = deleteV11Pass(pass.id, isJa)
    if (!res.ok) {
      setDeleteErr(res.reason ?? 'Delete blocked by server.')
      return
    }
    setDeleteOpen(false)
    navigateLabFlow(V11_FRAME_IDS.list)
  }

  if (!pass) {
    return (
      <div ref={containerRef} className="w-full min-h-screen bg-[#F8FAFF] text-[#232323]">
        <ScalablyProjectSidebarShell
          activeNavKey="passes"
          sections={V11_NAV_SECTIONS}
          onSelectNav={(nav) => handleV11SidebarNav(nav, (id) => navigateLabFlow(id))}
          communities={getV11Communities()}
          activeCommunityId={group.id}
          onSelectCommunity={(c) => switchV11Group(c.id)}
          title="Pass Page"
        >
          <ScalablyProjectCard>
            <EmptyState
              preset="empty"
              title="No Pass selected"
              action={
                <Button
                  variant="default"
                  leftIcon={<PlusIcon className="w-4 h-4" />}
                  onClick={() => {
                    startV11NewPass()
                    navigateLabFlow(V11_FRAME_IDS.editor)
                  }}
                >
                  Create Pass
                </Button>
              }
            />
          </ScalablyProjectCard>
        </ScalablyProjectSidebarShell>
      </div>
    )
  }

  const storeAvailable =
    pass.legacyListingQuantity !== null
      ? Math.max(0, pass.legacyListingQuantity - pass.issuedCount)
      : pass.maxSupply !== null
        ? Math.max(0, pass.maxSupply - pass.issuedCount)
        : null

  const proj = projects.length >= 2 && pass.projectId ? projects.find((p) => p.id === pass.projectId) : null

  return (
    <div ref={containerRef} className="w-full min-h-screen bg-[#F8FAFF] text-[#232323]">
      <ScalablyProjectSidebarShell
        activeNavKey="passes"
        sections={V11_NAV_SECTIONS}
        onSelectNav={(nav) => handleV11SidebarNav(nav, (id) => navigateLabFlow(id))}
        communities={getV11Communities()}
        activeCommunityId={group.id}
        onSelectCommunity={(c) => switchV11Group(c.id)}
        backLabel={isJa ? 'Passes一覧へ' : 'Back to Passes'}
        onBack={() => navigateLabFlow(V11_FRAME_IDS.list)}
        title={pass.name}
        subtitle={
          <span className="inline-flex flex-wrap items-center gap-2 text-[12px]">
            <StatusBadge
              status={pass.status === 'listed' ? 'success' : pass.status === 'draft' ? 'info' : 'inactive'}
              variant="soft"
              size="sm"
            >
              {pass.status === 'listed' ? 'Listed' : pass.status === 'draft' ? 'Draft' : 'Unlisted'}
            </StatusBadge>
            {proj && <span className="text-[#777E90]">{proj.name}</span>}
          </span>
        }
        headerRight={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="md"
              variant="outline"
              leftIcon={<EditIcon className="w-3.5 h-3.5" />}
              onClick={() => {
                openV11EditPass(pass.id)
                navigateLabFlow(V11_FRAME_IDS.editor)
              }}
            >
              {isJa ? '編集' : 'Edit Pass'}
            </Button>
            {pass.status !== 'draft' && (
              <div data-figma-component="Scalably / Button / Primary">
                <Button
                  size="md"
                  variant={pass.status === 'listed' ? 'secondary' : 'default'}
                  onClick={handleListToggle}
                >
                  {pass.status === 'listed' ? 'Unlist' : 'List on Store'}
                </Button>
              </div>
            )}
          </div>
        }
      >
        {feedback && (
          <Alert
            status={feedback.tone}
            variant="soft"
            title={feedback.text}
            action={
              feedback.stripeCta ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setV11SettingsKey('channels')
                    navigateLabFlow(V11_FRAME_IDS.settings)
                  }}
                >
                  Stripe Setup
                </Button>
              ) : undefined
            }
          />
        )}

        {/* Pass Page Tabs: Overview | Share (Default on Publish per DEC-02) | Settings */}
        <ScalablyProjectCard contentClassName={isMobile ? '!px-2.5 !py-2' : '!px-4 !py-2.5'}>
          {isMobile ? (
            <div className="flex flex-wrap gap-1.5">
              {([
                { key: 'overview', label: 'Overview' },
                { key: 'share', label: 'Share' },
                { key: 'settings', label: 'Settings' }
              ] as const).map((t) => (
                <Button
                  key={t.key}
                  size="sm"
                  variant={state.detailActiveTab === t.key ? 'default' : 'outline'}
                  onClick={() => setV11DetailTab(t.key)}
                >
                  {t.label}
                </Button>
              ))}
            </div>
          ) : (
            <ScalablyProjectTabs
              activeKey={state.detailActiveTab}
              onChange={(k) => setV11DetailTab(k as typeof state.detailActiveTab)}
              tabs={[
                { key: 'overview', label: 'Overview' },
                { key: 'share', label: 'Share' },
                { key: 'settings', label: 'Settings' }
              ]}
            />
          )}
        </ScalablyProjectCard>

        {state.detailActiveTab === 'share' && (
          <div className={isMobile ? 'space-y-3' : 'grid grid-cols-[minmax(0,1fr)_280px] gap-4 items-start'}>
            <ScalablyProjectCard
              title={isJa ? '共有リンク (Share Pass)' : 'Share Pass Link'}
              contentClassName={isMobile ? '!px-2.5 !py-2.5 space-y-3' : '!p-4 space-y-3'}
            >
              <p className="text-[12px] text-[#777E90] leading-relaxed">
                {pass.whoCanJoin === 'private'
                  ? isJa
                    ? 'Privateパスのためストア一覧には表示されません。下のリンクから参加可能です。'
                    : 'This is a Private Pass — excluded from public Store and accessible strictly via Share link.'
                  : isJa
                    ? '公開済みパスは自動的に Store に Listed されています。メンバーへ下のリンクを共有してください。'
                    : 'Published Pass is automatically Listed on Store. Share this link directly with members.'}
              </p>
              <div className="rounded-md border border-[#E6E8EC] bg-[#F8FAFF] px-3 py-2 text-[12px] text-[#232323] break-all">
                {pass.shareUrl}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="default"
                  size="sm"
                  leftIcon={copied ? <CheckIcon className="w-3.5 h-3.5" /> : <CopyIcon className="w-3.5 h-3.5" />}
                  onClick={handleCopy}
                >
                  {copied ? 'Copied Link' : 'Copy Share Link'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigateLabFlow(V11_FRAME_IDS.store)}
                >
                  View Store &gt; Listed Passes
                </Button>
              </div>
            </ScalablyProjectCard>

            <div data-figma-component="Scalably / Card / Item">
              <div
                className="rounded-lg border border-[#E6E8EC] overflow-hidden p-3 space-y-2"
                style={{ backgroundColor: pass.cardBgColor, color: pass.cardTextColor }}
              >
                <div className="aspect-[4/4.2] rounded-md overflow-hidden bg-black/10 flex items-center justify-center">
                  {pass.coverImage ? (
                    <img src={pass.coverImage} alt={pass.name} className="w-full h-full object-cover" />
                  ) : (
                    <DigitalCardIcon className="w-8 h-8" />
                  )}
                </div>
                <div className="text-[13px] font-medium truncate">{pass.name}</div>
                <div className="text-[12px] opacity-90">{formatJpyInteger(pass.priceJpy, isJa)}</div>
              </div>
            </div>
          </div>
        )}

        {state.detailActiveTab === 'overview' && (
          <div className="space-y-3 min-w-0">
            {pass.legacyListingQuantity !== null && (
              <Alert
                status="info"
                variant="soft"
                title={
                  isJa
                    ? `旧販売数設定 (Listing Quantity): ${pass.legacyListingQuantity}（変更なし・継続適用中）`
                    : `Legacy Listing Quantity = ${pass.legacyListingQuantity} (retained independently from Max Supply = ${pass.maxSupply ?? 'No limit'})`
                }
              />
            )}

            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC]">
              {[
                { label: 'Price (JPY)', value: formatJpyInteger(pass.priceJpy, isJa) },
                { label: 'Who can join', value: pass.whoCanJoin },
                { label: 'Max Supply', value: pass.maxSupply === null ? 'No limit' : String(pass.maxSupply) },
                ...(pass.legacyListingQuantity !== null
                  ? [{ label: 'Legacy Listing Quantity', value: String(pass.legacyListingQuantity) }]
                  : []),
                {
                  label: 'Available in Store',
                  value: storeAvailable === null ? 'No limit' : String(storeAvailable)
                },
                { label: 'Issued / Orders', value: `${pass.issuedCount} / ${pass.orderCount}` },
                { label: 'Activation Date', value: pass.activationDate },
                { label: 'Expiration Date', value: pass.expirationDate ?? 'No expiration date' },
                { label: 'Timezone', value: pass.timezone }
              ].map((r) => (
                <div
                  key={r.label}
                  className={
                    isMobile
                      ? 'px-2.5 py-2 flex items-center justify-between gap-2 text-[12px]'
                      : 'px-4 py-2.5 grid grid-cols-[210px_minmax(0,1fr)] gap-3 text-[13px]'
                  }
                >
                  <span className="text-[#777E90]">{r.label}</span>
                  <span className="font-medium text-[#232323] truncate">{r.value}</span>
                </div>
              ))}
            </div>

            <ScalablyProjectCard title="Description" contentClassName={isMobile ? '!px-2.5 !py-2.5' : '!p-4'}>
              <p className="text-[13px] text-[#232323] leading-relaxed">
                {pass.description || 'No description.'}
              </p>
            </ScalablyProjectCard>
          </div>
        )}

        {state.detailActiveTab === 'settings' && (
          <ScalablyProjectCard title="Pass Settings & Safety Controls" contentClassName={isMobile ? '!px-2.5 !py-3 space-y-3' : '!p-4 space-y-3'}>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<EditIcon className="w-3.5 h-3.5" />}
                onClick={() => {
                  openV11EditPass(pass.id)
                  navigateLabFlow(V11_FRAME_IDS.editor)
                }}
              >
                Open Shared Edit Form
              </Button>
              {pass.pricingMode === 'paid' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => patchV11Group({ stripeConnected: !group.stripeConnected })}
                >
                  {group.stripeConnected ? 'Simulate Stripe Disconnected' : 'Reconnect Stripe'}
                </Button>
              )}
              {pass.status !== 'draft' && (
                <Button variant="secondary" size="sm" onClick={handleListToggle}>
                  {pass.status === 'listed' ? 'Unlist Pass' : 'List Pass'}
                </Button>
              )}
              <Button
                variant="destructive"
                size="sm"
                leftIcon={<DeleteIcon className="w-3.5 h-3.5" />}
                onClick={() => {
                  setDeleteErr(null)
                  setDeleteOpen(true)
                }}
              >
                Delete Pass
              </Button>
            </div>
            <p className="text-[12px] text-[#777E90]">
              {isJa
                ? '※ 受取済みユーザーまたは注文履歴があるPassは削除できず、Unlistのみ可能です。'
                : 'Published Passes with holders or orders cannot be deleted; only Unlist is permitted.'}
            </p>
          </ScalablyProjectCard>
        )}

        <LabModal
          isOpen={deleteOpen}
          onClose={() => setDeleteOpen(false)}
          title="Delete Pass"
          size="sm"
        >
          <div className="space-y-3">
            <p className="text-[13px] text-[#232323]">Confirm deleting “{pass.name}”?</p>
            {deleteErr && <Alert status="error" variant="soft" title={deleteErr} />}
            <div className="flex justify-end gap-2 pt-2 border-t border-[#E6E8EC]">
              <Button size="sm" variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
              {pass.status === 'listed' && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    handleListToggle()
                    setDeleteOpen(false)
                  }}
                >
                  Unlist Instead
                </Button>
              )}
              <Button size="sm" variant="destructive" onClick={handleConfirmDelete}>Delete</Button>
            </div>
          </div>
        </LabModal>
      </ScalablyProjectSidebarShell>
    </div>
  )
}
