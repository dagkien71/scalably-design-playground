import React, { useState } from 'react'
import {
  Alert,
  Button,
  CheckBox,
  CheckIcon,
  CopyIcon,
  DeleteIcon,
  DigitalCardIcon,
  EditIcon,
  EmptyState,
  LinkIcon,
  PlusIcon,
  StatusBadge
} from '@scalably/ui'
import {
  ScalablyProjectCard,
  ScalablyProjectSidebarShell
} from '../ScalablyProjectShell'
import { LabModal } from '../labPortal'
import { navigateLabFlow } from '../labFlowNav'
import { useLabLocale } from '../labLocale'
import { useArtboardDevice } from '../useArtboardDevice'
import {
  PASS_HUB_FRAME_IDS,
  PASS_HUB_NAV_SECTIONS,
  billingCycleLabel,
  computeAvailableInStore,
  formatJpy,
  getActiveGroup,
  getCommunityListForShell,
  getPassById,
  getProjectsForGroup,
  getVisiblePassesForGroup,
  handleHubShellNav,
  openPassInEditor,
  serverDeletePass,
  setSettingsSection,
  startNewPassDraft,
  switchHubGroup,
  togglePassListing,
  toggleStaleServerSimulation,
  updateActiveGroupSettings,
  useGroupPassHubStore,
  whoCanJoinLabel
} from '../groupPassHubStore'

export default function GroupPassHubDetailFrame() {
  const state = useGroupPassHubStore()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { containerRef, isMobile } = useArtboardDevice()

  const activeGroup = getActiveGroup()
  const visiblePasses = getVisiblePassesForGroup(activeGroup.id)
  const pass =
    getPassById(state.selectedPassId) ??
    visiblePasses[0] ??
    state.passes[0]

  const groupProjects = getProjectsForGroup(activeGroup.id)
  const assignedProject = pass?.projectId
    ? groupProjects.find((p) => p.id === pass.projectId)
    : undefined

  const [copiedLink, setCopiedLink] = useState(false)
  const [banner, setBanner] = useState<{
    tone: 'success' | 'warning' | 'error' | 'info'
    title: string
    needsStripe?: boolean
  } | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const handleCopyInvite = () => {
    if (!pass) return
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(pass.inviteUrl).catch(() => {})
    }
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 1800)
  }

  const handleListToggle = () => {
    if (!pass) return
    const res = togglePassListing(pass.id, isJa)
    if (!res.ok) {
      setBanner({
        tone: 'error',
        title: res.reason ?? (isJa ? 'ステータスを更新できませんでした。' : 'Unable to update listing status.'),
        needsStripe: res.needsStripe
      })
      return
    }
    setBanner({
      tone: 'success',
      title:
        pass.status === 'listed'
          ? isJa ? 'パスを非公開 (Unlisted) に変更しました。' : 'Pass moved to Unlisted.'
          : isJa ? 'パスをストアに再公開 (Listed) しました。' : 'Pass Listed on Store.'
    })
  }

  const handleDeleteConfirm = () => {
    if (!pass) return
    const res = serverDeletePass(pass.id, isJa)
    if (!res.ok) {
      setDeleteError(res.reason ?? (isJa ? '削除がブロックされました。' : 'Blocked by server policy.'))
      return
    }
    setDeleteOpen(false)
    setDeleteError(null)
    navigateLabFlow(PASS_HUB_FRAME_IDS.list)
  }

  if (!pass) {
    return (
      <div ref={containerRef} className="w-full min-h-screen bg-[#F8FAFF] text-[#232323]">
        <ScalablyProjectSidebarShell
          activeNavKey="passes"
          sections={PASS_HUB_NAV_SECTIONS}
          onSelectNav={(item) => handleHubShellNav(item, (id) => navigateLabFlow(id))}
          communities={getCommunityListForShell()}
          activeCommunityId={activeGroup.id}
          onSelectCommunity={(c) => switchHubGroup(c.id)}
          title={isJa ? 'パス詳細 (Admin)' : 'Pass Detail'}
        >
          <ScalablyProjectCard>
            <EmptyState
              preset="empty"
              title={isJa ? '選択中のパスがありません' : 'No Pass Selected'}
              description={isJa ? 'パス一覧から選択するか、新規作成してください。' : 'Select a Pass from the list or create a new one.'}
              action={
                <Button
                  variant="default"
                  leftIcon={<PlusIcon className="w-4 h-4" />}
                  onClick={() => {
                    startNewPassDraft()
                    navigateLabFlow(PASS_HUB_FRAME_IDS.editor)
                  }}
                >
                  {isJa ? '新規パス作成' : 'Create Pass'}
                </Button>
              }
            />
          </ScalablyProjectCard>
        </ScalablyProjectSidebarShell>
      </div>
    )
  }

  const availability = computeAvailableInStore(pass)
  const thumbs = pass.coverImage ? [pass.coverImage, ...pass.otherImages] : [...pass.otherImages]

  const renderCardAndInviteColumn = () => (
    <div className="space-y-3 min-w-0">
      <div data-figma-component="Scalably / Card / Item">
        <ScalablyProjectCard contentClassName={isMobile ? '!px-2.5 !py-2.5 space-y-2.5' : '!p-3.5 space-y-3'}>
          <div className="h-1.5 -mx-3.5 -mt-3.5 mb-2" style={{ backgroundColor: pass.cardAccentColor || '#36499B' }} />
          <div className="aspect-[4/4.2] rounded-md border border-[#E6E8EC] bg-[#F8FAFF] overflow-hidden flex items-center justify-center">
            {pass.coverImage ? (
              <img src={pass.coverImage} alt={pass.name} className="w-full h-full object-cover" />
            ) : (
              <DigitalCardIcon className="w-8 h-8 text-[#777E90]" />
            )}
          </div>
          <div className="space-y-1 min-w-0">
            <div className="text-[14px] font-medium text-[#232323] truncate">{pass.name}</div>
            <div className="text-[12px] text-[#777E90] flex items-center justify-between gap-2">
              <span className="font-medium text-[#36499B]">{formatJpy(pass.priceJpy, isJa)}</span>
              <span>{pass.pricingMode === 'paid' ? billingCycleLabel(pass.billingCycle, isJa) : whoCanJoinLabel(pass.whoCanJoin, isJa)}</span>
            </div>
          </div>
        </ScalablyProjectCard>
      </div>

      {/* Invite / Pass Link Box (Release 11/12 requirement) */}
      <ScalablyProjectCard
        title={isJa ? 'パス招待リンク (Pass Link)' : 'Pass Invite Link'}
        contentClassName={isMobile ? '!px-2.5 !py-2.5 space-y-2' : '!px-4 !py-3 space-y-2'}
      >
        <div className="rounded-md border border-[#E6E8EC] bg-[#F8FAFF] px-2.5 py-2 text-[12px] text-[#232323] break-all">
          {pass.inviteUrl}
        </div>
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          leftIcon={copiedLink ? <CheckIcon className="w-3.5 h-3.5 text-[#067647]" /> : <CopyIcon className="w-3.5 h-3.5" />}
          onClick={handleCopyInvite}
        >
          {copiedLink
            ? isJa ? 'リンクをコピーしました' : 'Invite Link Copied'
            : isJa ? '招待リンクをコピー' : 'Copy Invite Link'}
        </Button>
        {pass.whoCanJoin === 'private' && (
          <div className="flex items-start gap-1.5 text-[11px] text-[#777E90] pt-0.5">
            <LinkIcon className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>
              {isJa
                ? 'Privateパスのためストアに公開されず、このリンク経由でのみ参加できます。'
                : 'Private Pass is excluded from Store — members can only obtain it via this invite link.'}
            </span>
          </div>
        )}
      </ScalablyProjectCard>
    </div>
  )

  return (
    <div ref={containerRef} className="w-full min-h-screen bg-[#F8FAFF] text-[#232323]">
      <ScalablyProjectSidebarShell
        activeNavKey="passes"
        sections={PASS_HUB_NAV_SECTIONS}
        onSelectNav={(item) => handleHubShellNav(item, (id) => navigateLabFlow(id))}
        communities={getCommunityListForShell()}
        activeCommunityId={activeGroup.id}
        onSelectCommunity={(c) => switchHubGroup(c.id)}
        backLabel={isJa ? 'パス一覧へ戻る' : 'Back to Passes'}
        onBack={() => navigateLabFlow(PASS_HUB_FRAME_IDS.list)}
        title={pass.name}
        subtitle={
          <span className="inline-flex flex-wrap items-center gap-2">
            <StatusBadge
              status={
                pass.status === 'draft'
                  ? 'info'
                  : pass.status === 'unlisted'
                    ? 'inactive'
                    : pass.whoCanJoin === 'private'
                      ? 'warning'
                      : 'success'
              }
              variant="soft"
              size="sm"
            >
              {pass.status === 'draft'
                ? 'Draft'
                : pass.status === 'unlisted'
                  ? 'Unlisted'
                  : pass.whoCanJoin === 'private'
                    ? isJa ? '公開中 (Private)' : 'Listed · Private'
                    : 'Listed'}
            </StatusBadge>
            {groupProjects.length >= 2 && (
              <StatusBadge status="inactive" variant="outline" size="sm">
                {assignedProject
                  ? assignedProject.name
                  : isJa ? 'Project未紐付 (旧データ)' : 'Unlinked Legacy'}
              </StatusBadge>
            )}
          </span>
        }
        headerRight={
          <div className="flex flex-wrap items-center gap-2">
            {pass.pricingMode === 'paid' && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => updateActiveGroupSettings({ stripeReady: !activeGroup.stripeReady })}
              >
                {activeGroup.stripeReady
                  ? isJa ? 'Stripe切断を検証' : 'Simulate Stripe Disconnect'
                  : isJa ? 'Stripe再接続' : 'Reconnect Stripe'}
              </Button>
            )}
            <Button
              size="md"
              variant="outline"
              leftIcon={<EditIcon className="w-3.5 h-3.5" />}
              onClick={() => {
                openPassInEditor(pass.id)
                navigateLabFlow(PASS_HUB_FRAME_IDS.editor)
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
                  {pass.status === 'listed'
                    ? isJa ? '非公開にする (Unlist)' : 'Unlist'
                    : isJa ? '再公開する (List)' : 'List Pass'}
                </Button>
              </div>
            )}
            <Button
              size="md"
              variant="outline"
              leftIcon={<DeleteIcon className="w-3.5 h-3.5 text-[#B42318]" />}
              onClick={() => {
                setDeleteError(null)
                setDeleteOpen(true)
              }}
            >
              {isJa ? '削除' : 'Delete'}
            </Button>
          </div>
        }
      >
        {banner && (
          <Alert
            status={banner.tone}
            variant="soft"
            title={banner.title}
            action={
              banner.needsStripe ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSettingsSection('payment')
                    navigateLabFlow(PASS_HUB_FRAME_IDS.settings)
                  }}
                >
                  {isJa ? '支払い設定へ' : 'Payment Settings'}
                </Button>
              ) : undefined
            }
          />
        )}

        <div
          className={
            isMobile
              ? 'flex flex-col gap-3 min-w-0'
              : 'grid grid-cols-[minmax(0,1fr)_280px] gap-5 items-start min-w-0'
          }
        >
          {isMobile && renderCardAndInviteColumn()}

          <div className="space-y-3 min-w-0">
            {/* Other Pass Images */}
            {thumbs.length > 0 && (
              <ScalablyProjectCard
                title={isJa ? `パス画像 (${thumbs.length})` : `Pass Images (${thumbs.length})`}
                contentClassName={isMobile ? '!px-2.5 !py-2.5' : '!px-4 !py-3'}
              >
                <div className="flex flex-wrap gap-2.5">
                  {thumbs.map((url, idx) => (
                    <div
                      key={`${idx}-${url.slice(0, 12)}`}
                      className={`relative w-20 h-20 rounded-md overflow-hidden border ${idx === 0 && pass.coverImage ? 'border-[#36499B]' : 'border-[#E6E8EC]'}`}
                    >
                      <img src={url} alt={`Pass media ${idx + 1}`} className="w-full h-full object-cover" />
                      {idx === 0 && pass.coverImage && (
                        <span className="absolute bottom-1 right-1 bg-[#232323]/80 text-white text-[10px] px-1.5 py-0.5 rounded">
                          Cover
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </ScalablyProjectCard>
            )}

            {/* Legacy Sale Quantity Note (ONLY shown for historical passes) */}
            {pass.legacySaleQuantity !== null && (
              <Alert
                status="info"
                variant="soft"
                title={
                  isJa
                    ? `旧販売上限数 (Legacy Sale Quantity): ${pass.legacySaleQuantity}件`
                    : `Legacy Sale Quantity active: ${pass.legacySaleQuantity}`
                }
                description={
                  isJa
                    ? '旧パスは従来の販売上限値と在庫計算を引き継ぎます（Max Supplyへ自動変換されません）。'
                    : 'Historical sale quantity remains independent from Max Supply and continues governing Store availability.'
                }
              />
            )}

            {/* Single Unified Sheet for Listing Details + Pass Information */}
            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
              <div className={isMobile ? 'px-2.5 py-2.5' : 'px-4 py-3'}>
                <h2 className="text-[14px] font-medium text-[#232323]">
                  {isJa ? '掲載・在庫サマリー (Listing Details)' : 'Listing Details'}
                </h2>
              </div>

              {[
                {
                  label: isJa ? '価格' : 'Price',
                  value: `${formatJpy(pass.priceJpy, isJa)}${pass.pricingMode === 'paid' ? ` · ${billingCycleLabel(pass.billingCycle, isJa)}` : ''}`
                },
                {
                  label: isJa ? '税率' : 'Tax Rate',
                  value: pass.pricingMode === 'paid' ? `${pass.taxRatePercent}%` : '—'
                },
                {
                  label: isJa ? '最大発行数 (Max Supply)' : 'Max Supply',
                  value:
                    pass.legacySaleQuantity !== null
                      ? isJa
                        ? `未設定（旧販売上限 ${pass.legacySaleQuantity} を継続使用）`
                        : `Not set (uses Legacy Sale Qty ${pass.legacySaleQuantity})`
                      : pass.maxSupply === null
                        ? isJa ? '上限なし (No Limit)' : 'No Limit'
                        : String(pass.maxSupply)
                },
                {
                  label: isJa ? 'ストア残数 (Available)' : 'Available in Store',
                  value:
                    availability.mode === 'unlimited'
                      ? isJa ? '上限なし (No Limit)' : 'No Limit'
                      : String(availability.remaining)
                },
                {
                  label: isJa ? '発行済み数 (Issued)' : 'Issued',
                  value: `${pass.issuedCount} (${isJa ? `注文 ${pass.orderCount}` : `Orders ${pass.orderCount}`})`
                }
              ].map((row) => (
                <div
                  key={row.label}
                  className={
                    isMobile
                      ? 'px-2.5 py-2 flex items-center justify-between gap-2 text-[12px] min-w-0'
                      : 'px-4 py-2.5 grid grid-cols-[200px_minmax(0,1fr)] gap-3 text-[13px] min-w-0'
                  }
                >
                  <span className="text-[#777E90] shrink-0">{row.label}</span>
                  <span className="text-[#232323] font-medium text-right sm:text-left truncate">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
              <div className={isMobile ? 'px-2.5 py-2.5' : 'px-4 py-3'}>
                <h2 className="text-[14px] font-medium text-[#232323]">
                  {isJa ? 'パス基本情報 (Pass Information)' : 'Pass Information'}
                </h2>
              </div>

              {[
                {
                  label: isJa ? '価格表示タイプ' : 'Displayed price type',
                  value: pass.taxMode === 'included' ? (isJa ? '税込' : 'Tax Included') : (isJa ? '税別' : 'Tax Excluded')
                },
                {
                  label: isJa ? '参加範囲' : 'Who can join',
                  value: whoCanJoinLabel(pass.whoCanJoin, isJa)
                },
                {
                  label: isJa ? 'タイムゾーン' : 'Timezone',
                  value: pass.timezone
                },
                {
                  label: isJa ? '利用開始日 (Activation)' : 'Activation',
                  value: pass.activationDate
                },
                {
                  label: isJa ? '有効期限 (Expiration)' : 'Expiration',
                  value: pass.expirationDate ?? (isJa ? '無期限 (No expiration)' : 'No expiration')
                }
              ].map((row) => (
                <div
                  key={row.label}
                  className={
                    isMobile
                      ? 'px-2.5 py-2 flex items-center justify-between gap-2 text-[12px] min-w-0'
                      : 'px-4 py-2.5 grid grid-cols-[200px_minmax(0,1fr)] gap-3 text-[13px] min-w-0'
                  }
                >
                  <span className="text-[#777E90] shrink-0">{row.label}</span>
                  <span className="text-[#232323] text-right sm:text-left truncate">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Description */}
            <ScalablyProjectCard
              title={isJa ? '説明文 (Description)' : 'Description'}
              contentClassName={isMobile ? '!px-2.5 !py-2.5' : '!px-4 !py-3'}
            >
              <p className="text-[13px] text-[#232323] leading-relaxed whitespace-pre-wrap">
                {pass.description || (isJa ? '説明はまだ入力されていません。' : 'No description provided yet.')}
              </p>
            </ScalablyProjectCard>
          </div>

          {!isMobile && renderCardAndInviteColumn()}
        </div>

        {/* Delete Verification Modal */}
        <LabModal
          isOpen={deleteOpen}
          onClose={() => {
            setDeleteOpen(false)
            setDeleteError(null)
          }}
          title={isJa ? 'パスの削除確認' : 'Delete Pass'}
          size="sm"
        >
          <div className="space-y-3">
            <p className="text-[13px] text-[#232323]">
              {isJa
                ? `「${pass.name}」の削除を実行しますか？`
                : `Verify whether “${pass.name}” can be deleted:`}
            </p>
            {deleteError && <Alert status="error" variant="soft" title={deleteError} />}
            <div className="rounded-md border border-[#E6E8EC] bg-[#F8FAFF] px-3 py-2">
              <CheckBox
                checked={state.staleLockSimulation}
                onChange={(e) => toggleStaleServerSimulation(e.target.checked)}
                label={
                  isJa
                    ? '削除直前の新規注文・取得をシミュレート'
                    : 'Simulate concurrent holder/order caught on server'
                }
              />
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#E6E8EC]">
              <Button variant="outline" size="sm" onClick={() => setDeleteOpen(false)}>
                {isJa ? '閉じる' : 'Cancel'}
              </Button>
              {pass.status === 'listed' && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    handleListToggle()
                    setDeleteOpen(false)
                  }}
                >
                  {isJa ? '非公開にする (Unlist)' : 'Unlist Instead'}
                </Button>
              )}
              <Button variant="destructive" size="sm" onClick={handleDeleteConfirm}>
                {isJa ? '削除を実行' : 'Verify & Delete'}
              </Button>
            </div>
          </div>
        </LabModal>
      </ScalablyProjectSidebarShell>
    </div>
  )
}
