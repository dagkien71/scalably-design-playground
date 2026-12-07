import React, { useState } from 'react'
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  CheckIcon,
  CopyIcon,
  DeleteIcon,
  DigitalCardIcon,
  EditIcon,
  LinkIcon,
  LockIcon,
  StatusBadge,
  Tag
} from '@scalably/ui'
import { ScalablyProjectSidebarShell } from '../ScalablyProjectShell'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { LabModal } from '../labPortal'
import { navigateLabFlow } from '../labFlowNav'
import {
  formatJpy,
  selectCoPassForEdit,
  updateCoPassesState,
  useCoPassesStore
} from '../coPassesStore'

export function CoPassDetailFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const store = useCoPassesStore()
  const { group, passes, selectedPassId } = store
  const pass = passes.find((p) => p.id === selectedPassId) || passes[0]

  const [copiedLink, setCopiedLink] = useState(false)
  const [stripeAlertOpen, setStripeAlertOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)

  const resolvedProject =
    group.projects.find((p) => p.id === pass.projectId) ||
    group.projects.find((p) => p.isDefault) ||
    group.projects[0]

  const inviteUrl = `https://app.scalably.com/groups/${group.alias}/passes/${pass.id}`
  const adminRouteHint = `/admin/groups/${group.id}/projects/${resolvedProject?.id || 'default'}/passes/${pass.id}`
  const isDeleteBlocked = pass.status !== 'draft' && (pass.issuedCount > 0 || pass.ordersCount > 0)

  const handleCopyInvite = () => {
    try {
      void navigator.clipboard?.writeText(inviteUrl)
    } catch {
      /* ignore */
    }
    setCopiedLink(true)
    window.setTimeout(() => setCopiedLink(false), 1800)
  }

  const handleToggleList = () => {
    if (pass.status === 'listed') {
      updateCoPassesState((prev) => ({
        ...prev,
        passes: prev.passes.map((p) => (p.id === pass.id ? { ...p, status: 'unlisted' } : p))
      }))
      return
    }
    if (pass.priceType === 'paid' && !group.stripeReady) {
      setStripeAlertOpen(true)
      return
    }
    updateCoPassesState((prev) => ({
      ...prev,
      passes: prev.passes.map((p) => (p.id === pass.id ? { ...p, status: 'listed' } : p))
    }))
  }

  const handleConfirmDelete = () => {
    if (isDeleteBlocked) {
      updateCoPassesState((prev) => ({
        ...prev,
        passes: prev.passes.map((p) => (p.id === pass.id ? { ...p, status: 'unlisted' } : p))
      }))
      setDeleteModalOpen(false)
      return
    }
    updateCoPassesState((prev) => ({
      ...prev,
      passes: prev.passes.filter((p) => p.id !== pass.id),
      selectedPassId: prev.passes.find((p) => p.id !== pass.id)?.id || ''
    }))
    setDeleteModalOpen(false)
    navigateLabFlow('co-passes-list')
  }

  const remainingStore = pass.noSupplyLimit
    ? isJa
      ? '無制限'
      : 'No Limit'
    : `${Math.max(0, pass.maxSupply - pass.issuedCount)} / ${pass.maxSupply}`

  const listingRows: Array<{ label: string; value: React.ReactNode }> = [
    {
      label: isJa ? '価格 (Price)' : 'Price',
      value:
        pass.priceType === 'free'
          ? isJa
            ? '無料 (Free)'
            : 'Free'
          : `${formatJpy(pass.priceJpy)}${pass.billingCycle === 'monthly' ? ' / Month' : pass.billingCycle === 'yearly' ? ' / Year' : ' (One-time)'}`
    },
    {
      label: isJa ? '税表示 (Tax Rate)' : 'Tax Rate',
      value: pass.taxMode === 'included' ? '10% (Tax Included)' : '10% (Tax Excluded)'
    },
    {
      label: 'Max Supply',
      value: pass.noSupplyLimit ? (isJa ? '無制限' : 'No Limit') : String(pass.maxSupply)
    },
    {
      label: isJa ? 'ストア残数' : 'Available in Store',
      value: pass.whoCanJoin === 'private' ? (isJa ? 'ストア非表示 (Private)' : 'Hidden on Store (Private)') : remainingStore
    },
    {
      label: isJa ? '発行済み数 (Issued)' : 'Issued',
      value: String(pass.issuedCount)
    },
    {
      label: isJa ? '注文数 (Orders)' : 'Orders',
      value: String(pass.ordersCount)
    }
  ]

  if (pass.legacySaleQty != null) {
    listingRows.push({
      label: isJa ? '旧販売数量制限 (Legacy)' : 'Legacy Sale Quantity',
      value: isJa
        ? `${pass.legacySaleQty} 枠（旧データの履歴制限を維持）`
        : `${pass.legacySaleQty} slots (historical limit preserved)`
    })
  }

  const infoRows: Array<{ label: string; value: React.ReactNode }> = [
    {
      label: isJa ? '公開範囲' : 'Who can join',
      value:
        pass.whoCanJoin === 'private'
          ? isJa
            ? 'Private (リンク限定)'
            : 'Private (Link only)'
          : pass.whoCanJoin === 'members'
            ? isJa
              ? 'グループメンバー限定'
              : 'Group Members Only'
            : pass.whoCanJoin === 'pass_holder'
              ? isJa
                ? '特定パス保有者'
                : 'Digital Pass Holder'
              : isJa
                ? '公開 (Public)'
                : 'Public'
    },
    {
      label: 'Project',
      value: resolvedProject ? resolvedProject.name : 'Default Project'
    },
    {
      label: isJa ? 'タイムゾーン' : 'Timezone',
      value: pass.timezone
    },
    {
      label: isJa ? '開始日 (Activation)' : 'Activation',
      value: pass.activationDate || '-'
    },
    {
      label: isJa ? '有効期限 (Expiration)' : 'Expiration',
      value: pass.noExpiration ? (isJa ? '無期限' : 'No expiration') : pass.expirationDate || '-'
    }
  ]

  const rightSummaryCard = (
    <div className="bg-white border border-[#E6E8EC] rounded-lg p-3.5 space-y-3 min-w-0">
      <div
        className="rounded-lg overflow-hidden border border-[#E6E8EC] text-white"
        style={{ backgroundColor: pass.cardColor }}
      >
        <div className="aspect-[4/3] w-full bg-black/20 flex items-center justify-center overflow-hidden">
          {pass.coverUrl ? (
            <img src={pass.coverUrl} alt={pass.name} className="w-full h-full object-cover" />
          ) : (
            <DigitalCardIcon className="w-8 h-8 text-white/80" />
          )}
        </div>
        <div className="px-3.5 py-2.5">
          <p className="m-0 text-[13px] font-medium truncate">{pass.name}</p>
          <p className="m-0 text-[11.5px] text-white/85 mt-0.5">
            {pass.priceType === 'free' ? 'FREE' : formatJpy(pass.priceJpy)}
          </p>
        </div>
      </div>

      {/* Invite / Share Link Card (Release 11/12 Admin Detail parity) */}
      <div className="rounded-lg border border-[#E6E8EC] bg-[#F8FAFF] p-3 space-y-2 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-[#232323] inline-flex items-center gap-1.5">
            <LinkIcon className="w-3.5 h-3.5 text-[#36499B]" />
            {isJa ? '招待 / 配布リンク' : 'Pass Invite Link'}
          </span>
          {pass.whoCanJoin === 'private' && (
            <Tag size="sm" variant="subtle">
              <LockIcon className="w-3 h-3 mr-1" />
              Private
            </Tag>
          )}
        </div>
        <p className="m-0 text-[11px] text-[#777E90] break-all font-mono">{inviteUrl}</p>
        <div data-figma-component="Scalably / Button / Primary" className="w-full">
          <Button
            size="sm"
            variant="default"
            className="w-full !bg-[#36499B] !text-white !rounded-md"
            onClick={handleCopyInvite}
          >
            {copiedLink ? (
              <>
                <CheckIcon className="w-3.5 h-3.5 mr-1.5" />
                {isJa ? 'リンクをコピーしました' : 'Copied Invite Link'}
              </>
            ) : (
              <>
                <CopyIcon className="w-3.5 h-3.5 mr-1.5" />
                {isJa ? '招待リンクをコピー' : 'Copy Invite Link'}
              </>
            )}
          </Button>
        </div>
      </div>

      {!group.lineConnected && (
        <div className="rounded-lg border border-[#E6E8EC] bg-white p-3 space-y-2 min-w-0">
          <p className="m-0 text-[12px] font-medium text-[#232323]">
            {isJa ? 'LINEチャネル未連携' : 'LINE Not Connected'}
          </p>
          <p className="m-0 text-[11px] text-[#777E90]">
            {isJa
              ? 'Connected channels からLINE公式アカウントを接続すると通知配信が有効になります。'
              : 'Connect LINE via Connected channels to unlock direct member distribution.'}
          </p>
          <Button
            size="sm"
            variant="outline"
            className="w-full !rounded-md"
            onClick={() => navigateLabFlow('co-group-settings')}
          >
            {isJa ? 'Connected channels を開く' : 'Open Connected channels'}
          </Button>
        </div>
      )}
    </div>
  )

  return (
    <div ref={containerRef} className="w-full min-h-screen bg-[#F8FAFF]">
      <ScalablyProjectSidebarShell
        activeNavKey="passes"
        onSelectNav={(nav) => {
          if (nav.key === 'passes') navigateLabFlow('co-passes-list')
          else if (nav.key === 'settings') navigateLabFlow('co-group-settings')
        }}
        backLabel={isJa ? 'パス一覧に戻る' : 'Back to Passes'}
        onBack={() => navigateLabFlow('co-passes-list')}
        title={
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="truncate">{pass.name}</span>
            <StatusBadge
              size="sm"
              status={
                pass.status === 'listed'
                  ? 'success'
                  : pass.status === 'draft'
                    ? 'warning'
                    : 'inactive'
              }
            >
              {pass.status === 'listed'
                ? isJa
                  ? '公開中'
                  : 'Listed'
                : pass.status === 'draft'
                  ? isJa
                    ? '下書き'
                    : 'Draft'
                  : isJa
                    ? '非公開'
                    : 'Unlisted'}
            </StatusBadge>
          </div>
        }
        subtitle={<span className="font-mono text-[11px] break-all">{adminRouteHint}</span>}
        headerRight={
          <div className="flex items-center gap-1.5 flex-wrap">
            <Button
              size="sm"
              variant="outline"
              className="!rounded-md !bg-white"
              onClick={() => {
                selectCoPassForEdit(pass.id)
                navigateLabFlow('co-pass-editor')
              }}
            >
              <EditIcon className="w-3.5 h-3.5 mr-1" />
              {isJa ? '編集' : 'Edit Pass'}
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="!rounded-md !bg-white"
              onClick={handleToggleList}
            >
              {pass.status === 'listed'
                ? isJa
                  ? '非公開にする (Unlist)'
                  : 'Unlist'
                : isJa
                  ? 'ストアに再掲載 (List)'
                  : 'List on Store'}
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="!rounded-md !bg-white text-red-600 border-red-200"
              onClick={() => setDeleteModalOpen(true)}
            >
              <DeleteIcon className="w-3.5 h-3.5 mr-1" />
              {isJa ? '削除' : 'Delete'}
            </Button>
          </div>
        }
      >
        <div className={isMobile ? 'space-y-2.5 min-w-0' : 'space-y-4 min-w-0'}>
          {stripeAlertOpen && (
            <Alert status="error" variant="soft">
              <AlertTitle>{isJa ? 'Stripe決済が未設定です' : 'Stripe Readiness Required'}</AlertTitle>
              <AlertDescription className="flex items-center justify-between gap-2 flex-wrap">
                <span>
                  {isJa
                    ? '有料パスをストアに掲載するにはStripe接続を完了してください。'
                    : 'Stripe payouts were disconnected or incomplete. Complete setup before listing a Paid Pass.'}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  className="!bg-white !rounded-md"
                  onClick={() => navigateLabFlow('co-group-settings')}
                >
                  {isJa ? '決済設定を開く' : 'Payment Settings'}
                </Button>
              </AlertDescription>
            </Alert>
          )}

          <div
            className={
              isMobile
                ? 'flex flex-col gap-2.5 min-w-0'
                : isTablet
                  ? 'grid grid-cols-[1fr_250px] gap-4 items-start min-w-0'
                  : 'grid grid-cols-[1fr_300px] gap-5 items-start min-w-0'
            }
          >
            {isMobile && rightSummaryCard}

            {/* Unified Detail Sheet (Listing Details + Pass Info + Description) */}
            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
              <div className={isMobile ? 'px-3 py-3 space-y-2 min-w-0' : 'p-4 space-y-2.5 min-w-0'}>
                <p className="m-0 text-[12px] font-medium text-[#232323]">
                  {isJa
                    ? `パス画像 (${1 + pass.extraImages.length})`
                    : `Other Pass Images (${1 + pass.extraImages.length})`}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="relative w-20 h-20 rounded border border-[#36499B] overflow-hidden bg-[#F8FAFF]">
                    {pass.coverUrl ? (
                      <img src={pass.coverUrl} alt="Cover" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#777E90] text-[10px]">
                        Cover
                      </div>
                    )}
                    <Tag
                      size="sm"
                      variant="subtle"
                      className="absolute bottom-1 right-1 !bg-[#22BC4D] !text-white !text-[9px]"
                    >
                      Cover
                    </Tag>
                  </div>
                  {pass.extraImages.map((img, i) => (
                    <img
                      key={`${img}-${i}`}
                      src={img}
                      alt={`Extra ${i + 1}`}
                      className="w-20 h-20 rounded border border-[#E6E8EC] object-cover"
                    />
                  ))}
                </div>
              </div>

              <div className={isMobile ? 'px-3 py-3 space-y-2 min-w-0' : 'p-4 space-y-2.5 min-w-0'}>
                <p className="m-0 text-[13px] font-medium text-[#232323]">
                  {isJa ? '販売・発行詳細 (Listing Details)' : 'Listing Details'}
                </p>
                <div className="rounded-md border border-[#E6E8EC] divide-y divide-[#E6E8EC] overflow-hidden">
                  {listingRows.map((row) => (
                    <div
                      key={row.label}
                      className={
                        isMobile
                          ? 'px-2.5 py-2 flex flex-col gap-0.5 bg-white min-w-0'
                          : 'px-3 py-2 grid grid-cols-[180px_1fr] gap-3 items-center odd:bg-[#F8FAFF]/60 min-w-0'
                      }
                    >
                      <span className="text-[12px] text-[#777E90]">{row.label}</span>
                      <span className="text-[12.5px] font-medium text-[#232323] break-words">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={isMobile ? 'px-3 py-3 space-y-2 min-w-0' : 'p-4 space-y-2.5 min-w-0'}>
                <p className="m-0 text-[13px] font-medium text-[#232323]">
                  {isJa ? 'パス基本情報 (Pass Information)' : 'Pass Information'}
                </p>
                <div className="rounded-md border border-[#E6E8EC] divide-y divide-[#E6E8EC] overflow-hidden">
                  {infoRows.map((row) => (
                    <div
                      key={row.label}
                      className={
                        isMobile
                          ? 'px-2.5 py-2 flex flex-col gap-0.5 bg-white min-w-0'
                          : 'px-3 py-2 grid grid-cols-[180px_1fr] gap-3 items-center odd:bg-[#F8FAFF]/60 min-w-0'
                      }
                    >
                      <span className="text-[12px] text-[#777E90]">{row.label}</span>
                      <span className="text-[12.5px] font-medium text-[#232323] break-words">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={isMobile ? 'px-3 py-3 space-y-1.5 min-w-0' : 'p-4 space-y-2 min-w-0'}>
                <p className="m-0 text-[13px] font-medium text-[#232323]">
                  {isJa ? '詳細説明 (Description)' : 'Description'}
                </p>
                <p className="m-0 text-[13px] text-[#4B5563] leading-relaxed break-words">
                  {pass.description ||
                    (isJa ? '説明文は設定されていません。' : 'No description provided.')}
                </p>
              </div>
            </div>

            {!isMobile && rightSummaryCard}
          </div>
        </div>

        {/* Server Delete Confirmation / Blocked Modal */}
        <LabModal
          isOpen={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          title={
            isDeleteBlocked
              ? isJa
                ? '削除不可 — Unlistのみ可能です'
                : 'Delete Blocked by Server Policy'
              : isJa
                ? 'パスを削除しますか？'
                : 'Confirm Pass Deletion'
          }
          size="sm"
        >
          <div className="space-y-3">
            {isDeleteBlocked ? (
              <Alert status="warning" variant="soft">
                <AlertTitle>{isJa ? '保有者または注文が存在します' : 'Holders or Orders Exist'}</AlertTitle>
                <AlertDescription>
                  {isJa
                    ? `発行数: ${pass.issuedCount} / 注文数: ${pass.ordersCount}。履歴保護のため削除は不可です。非公開 (Unlist) にしてください。`
                    : `Issued: ${pass.issuedCount}, Orders: ${pass.ordersCount}. Records must stay intact — switch status to Unlisted instead.`}
                </AlertDescription>
              </Alert>
            ) : (
              <p className="m-0 text-[13px] text-[#777E90]">
                {isJa
                  ? `「${pass.name}」を完全に削除します。`
                  : `Permanently delete "${pass.name}"?`}
              </p>
            )}
            <div className="flex items-center justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => setDeleteModalOpen(false)}>
                {isJa ? 'キャンセル' : 'Cancel'}
              </Button>
              <Button
                size="sm"
                variant={isDeleteBlocked ? 'default' : 'destructive'}
                onClick={handleConfirmDelete}
              >
                {isDeleteBlocked
                  ? isJa
                    ? 'Unlist に切り替える'
                    : 'Unlist Pass'
                  : isJa
                    ? '削除を確定'
                    : 'Delete'}
              </Button>
            </div>
          </div>
        </LabModal>
      </ScalablyProjectSidebarShell>
    </div>
  )
}
export default CoPassDetailFrame
