import React, { useState } from 'react'
import {
  Alert,
  ArrowRightIcon,
  Button,
  CopyIcon,
  DeleteIcon,
  EditIcon,
  LockIcon,
  Select,
  StatusBadge
} from '@scalably/ui'
import { ScalablyProjectCard, ScalablyProjectSidebarShell } from '../ScalablyProjectShell'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { LabModal } from '../labPortal'
import {
  billingCycleLabel,
  FEAT003_NAV_SECTIONS,
  Feat003PassCardFrame,
  Feat003ZebraTable,
  formatJpy,
  INITIAL_GROUP_PASSES,
  type PassStatus
} from './Feat003Shared'

export default function Feat003PassDetailFrame() {
  const { containerRef, isMobile } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'

  // Switch between Pass w/ Legacy Sale Quantity & Holders vs Fresh Unclaimed Pass (deletable)
  const [selectedPassId, setSelectedPassId] = useState<string>(INITIAL_GROUP_PASSES[1].id)
  const [statusMap, setStatusMap] = useState<Record<string, PassStatus>>({
    'pass-001': 'listed',
    'pass-002': 'listed',
    'pass-003': 'listed',
    'pass-004': 'draft',
    'pass-005': 'unlisted'
  })
  const [stripeConnected, setStripeConnected] = useState(true)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [stripeError, setStripeError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const currentPass =
    INITIAL_GROUP_PASSES.find((p) => p.id === selectedPassId) ?? INITIAL_GROUP_PASSES[1]
  const currentStatus = statusMap[currentPass.id] ?? currentPass.status
  const hasActivity = currentPass.holdersCount > 0 || currentPass.ordersCount > 0

  const inviteUrl = `https://membership.scalably.com/${locale}/community/147/pass/${currentPass.id}?project=${
    currentPass.projectId || 'proj-default'
  }`

  const showToast = (msg: string) => {
    setNotice(msg)
    window.setTimeout(() => setNotice(null), 2800)
  }

  const handleCopyInvite = () => {
    setCopied(true)
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(inviteUrl).catch(() => {})
    }
    showToast(isJa ? '招待リンクをコピーしました。' : 'Invite link copied to clipboard.')
    window.setTimeout(() => setCopied(false), 1800)
  }

  const handleToggleList = () => {
    setStripeError(null)
    if (currentStatus === 'unlisted' && currentPass.isPaid && !stripeConnected) {
      setStripeError(
        isJa
          ? 'Stripe が未連携のため有料パスを再掲載 (List) できません。Group Settings から決済設定を完了してください。'
          : 'Stripe payouts disconnected — connect Stripe in Group Settings before listing this Paid Pass.'
      )
      return
    }
    const next: PassStatus = currentStatus === 'listed' ? 'unlisted' : 'listed'
    setStatusMap((prev) => ({ ...prev, [currentPass.id]: next }))
    showToast(
      next === 'unlisted'
        ? isJa
          ? '非掲載 (Unlisted) にしました。既存保有者の利用は継続されます。'
          : 'Pass set to Unlisted. Existing holders retain their access.'
        : isJa
          ? '公開 (Listed) に切り替えました。'
          : 'Pass is now Listed.'
    )
  }

  const statusBadge =
    currentStatus === 'listed' ? (
      <StatusBadge status="success" variant="soft" size="sm">
        {isJa ? '公開中 (Listed)' : 'Listed'}
      </StatusBadge>
    ) : currentStatus === 'unlisted' ? (
      <StatusBadge status="warning" variant="soft" size="sm">
        {isJa ? '非掲載 (Unlisted)' : 'Unlisted'}
      </StatusBadge>
    ) : (
      <StatusBadge status="inactive" variant="soft" size="sm">
        {isJa ? '下書き (Draft)' : 'Draft'}
      </StatusBadge>
    )

  const availableInStore =
    currentPass.maxSupply !== null
      ? Math.max(0, currentPass.maxSupply - currentPass.holdersCount)
      : isJa
        ? '無制限 (No Limit)'
        : 'Unlimited'

  const listingRows = [
    {
      key: 'price',
      label: isJa ? '販売価格' : 'Price',
      value: currentPass.isPaid ? formatJpy(currentPass.priceJpy, isJa) : isJa ? '無料' : 'Free'
    },
    {
      key: 'cycle',
      label: isJa ? '請求サイクル' : 'Billing Cycle',
      value: billingCycleLabel(currentPass.billingCycle, isJa)
    },
    {
      key: 'project',
      label: isJa ? '所属プロジェクト' : 'Project',
      value: currentPass.projectName || (isJa ? 'Default Project（自動）' : 'Default Project (auto)')
    },
    {
      key: 'maxSupply',
      label: isJa ? '最大発行上限 (Max Supply)' : 'Max Supply',
      value:
        currentPass.maxSupply !== null
          ? currentPass.maxSupply.toLocaleString('en-US')
          : isJa
            ? '無制限 (No Limit)'
            : 'No Limit'
    },
    {
      key: 'available',
      label: isJa ? 'ストア残り発行可能数' : 'Available in Store',
      value:
        currentPass.privacy === 'private'
          ? isJa
            ? '非公開 (ストア非表示)'
            : 'Private (Not shown on Store)'
          : availableInStore
    },
    {
      key: 'issued',
      label: isJa ? '保有者 / 発行済み' : 'Issued / Holders',
      value: String(currentPass.holdersCount),
      action: (
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            showToast(
              isJa
                ? `保有者履歴 (${currentPass.holdersCount}名) を参照しました。`
                : `Opened Issuance History (${currentPass.holdersCount} holders).`
            )
          }
          className="!h-7 !text-[12px] !rounded-md"
        >
          {isJa ? '発行履歴' : 'Issuance History'}
        </Button>
      )
    },
    {
      key: 'orders',
      label: isJa ? '注文件数' : 'Orders',
      value: String(currentPass.ordersCount),
      action: (
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            showToast(
              isJa
                ? `注文履歴 (${currentPass.ordersCount}件) を参照しました。`
                : `Opened Order History (${currentPass.ordersCount} orders).`
            )
          }
          className="!h-7 !text-[12px] !rounded-md"
        >
          {isJa ? '注文履歴' : 'Order History'}
        </Button>
      )
    }
  ]

  const infoRows = [
    {
      key: 'tax',
      label: isJa ? '価格表示形式' : 'Displayed price type',
      value: currentPass.taxIncluded
        ? isJa
          ? '税込 (Tax Included)'
          : 'Tax Included'
        : isJa
          ? '税抜 (Tax Excluded)'
          : 'Tax Excluded'
    },
    {
      key: 'timezone',
      label: isJa ? 'タイムゾーン' : 'Timezone',
      value: '(UTC+09:00) Osaka, Sapporo, Tokyo'
    },
    {
      key: 'activation',
      label: isJa ? '有効開始日' : 'Activation',
      value: currentPass.activationDate
    },
    {
      key: 'expiration',
      label: isJa ? '有効期限' : 'Expiration',
      value:
        currentPass.expirationType === 'none'
          ? isJa
            ? '無期限'
            : 'No expiration'
          : currentPass.expirationValue
    },
    {
      key: 'privacy',
      label: isJa ? '公開範囲' : 'Who can join',
      value:
        currentPass.privacy === 'private'
          ? isJa
            ? 'Private (招待リンク限定)'
            : 'Private (Invite link only)'
          : isJa
            ? 'Public (ストア公開対象)'
            : 'Public (Store eligible)'
    }
  ]

  return (
    <div ref={containerRef} className="w-full min-w-0">
      <ScalablyProjectSidebarShell
        activeNavKey="passes"
        sections={FEAT003_NAV_SECTIONS}
        backLabel={isJa ? 'パス一覧' : 'Passes'}
        onBack={() => navigateLabFlow('feat003-passes-list')}
        title={
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="truncate">{currentPass.name}</span>
            {statusBadge}
            {currentPass.privacy === 'private' && (
              <StatusBadge status="inactive" variant="outline" size="sm" className="!rounded !text-[11px]">
                <span className="inline-flex items-center gap-1">
                  <LockIcon className="w-3 h-3" />
                  {isJa ? '非公開 (Private)' : 'Private'}
                </span>
              </StatusBadge>
            )}
          </div>
        }
        subtitle={
          isJa
            ? '管理用パス詳細画面 (Release 11/12) — 公開/非掲載切替、編集、リンク取得に対応（NFT/Gift UI非表示）'
            : 'Admin Pass Detail (Release 11/12) — Listing status, invite link copy, edit & safe deletion (Legacy NFT/Gift/Crowdfunding hidden).'
        }
        headerRight={
          <div className="flex flex-wrap items-center gap-2">
            {currentStatus !== 'draft' && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleToggleList}
                className="!rounded-md"
              >
                {currentStatus === 'listed'
                  ? isJa
                    ? '非掲載にする (Unlist)'
                    : 'Unlist'
                  : isJa
                    ? '掲載する (List)'
                    : 'List Pass'}
              </Button>
            )}
            <Button
              variant="default"
              size="sm"
              leftIcon={<EditIcon className="w-3.5 h-3.5 text-white" />}
              onClick={() => navigateLabFlow('feat003-pass-editor')}
              className="!bg-[#36499B] !text-white !rounded-md"
            >
              {isJa ? '編集' : 'Edit Pass'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={
                <DeleteIcon
                  className={`w-3.5 h-3.5 ${hasActivity ? 'text-[#777E90]' : 'text-[#EA3540]'}`}
                />
              }
              onClick={() => setDeleteOpen(true)}
              className="!rounded-md"
            >
              {isJa ? '削除' : 'Delete'}
            </Button>
          </div>
        }
      >
        {/* Switcher to inspect Legacy Sale Qty Pass vs Deletable Unclaimed Pass */}
        <ScalablyProjectCard contentClassName="!py-2.5">
          <div className={`grid gap-2.5 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
            <Select
              size="sm"
              label={isJa ? '表示パス切替' : 'Inspect Pass State'}
              value={selectedPassId}
              onChange={(v) => setSelectedPassId(String(v || INITIAL_GROUP_PASSES[1].id))}
              options={INITIAL_GROUP_PASSES.map((p) => ({
                value: p.id,
                label: `${p.name} (${p.holdersCount} holders)`
              }))}
            />
            <Select
              size="sm"
              label="Stripe"
              value={stripeConnected ? 'ready' : 'off'}
              onChange={(v) => {
                setStripeConnected(v === 'ready')
                if (v === 'ready') setStripeError(null)
              }}
              options={[
                { value: 'ready', label: isJa ? 'Stripe 連携済み' : 'Stripe Ready' },
                { value: 'off', label: isJa ? 'Stripe 切断状態 (List禁止テスト)' : 'Stripe Disconnected' }
              ]}
            />
          </div>
        </ScalablyProjectCard>

        {stripeError && (
          <Alert
            status="error"
            variant="soft"
            title={stripeError}
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateLabFlow('feat003-group-settings')}
              >
                {isJa ? 'Stripe 設定へ' : 'Configure Stripe'}
              </Button>
            }
          />
        )}

        {notice && <Alert status="info" variant="soft" title={notice} />}

        {/* Legacy sale quantity 1-line notice per FEAT-003-01 */}
        {currentPass.legacySaleQuantity !== null && (
          <Alert
            status="info"
            variant="soft"
            description={
              isJa
                ? `旧販売上限設定 (Legacy Sale Quantity: ${currentPass.legacySaleQuantity}) がこのパスに維持されています（Max Supply と自動統合されません）。`
                : `Legacy sale quantity limit (${currentPass.legacySaleQuantity}) is preserved on this Pass separately from Max Supply.`
            }
          />
        )}

        {/* UI Root 2-column Detail layout (`auth-community-project-pass-detail.png`) */}
        <div className={`flex gap-5 items-start min-w-0 ${isMobile ? 'flex-col' : 'flex-row'}`}>
          <div className="flex-1 min-w-0 w-full space-y-4">
            <div className="space-y-1.5 min-w-0">
              <div className="text-[13px] font-medium text-[#232323]">
                {isJa ? '出品詳細 (Listing Details)' : 'Listing Details'}
              </div>
              <Feat003ZebraTable rows={listingRows} />
            </div>

            <div className="space-y-1.5 min-w-0">
              <div className="text-[13px] font-medium text-[#232323]">
                {isJa ? 'パス設定情報 (Pass Information)' : 'Pass Information'}
              </div>
              <Feat003ZebraTable rows={infoRows} />
            </div>

            <ScalablyProjectCard
              title={isJa ? '説明文 (Description)' : 'Description'}
              contentClassName="!pt-1"
            >
              <p className="text-[13px] text-[#232323] leading-relaxed">
                {currentPass.description}
              </p>
            </ScalablyProjectCard>
          </div>

          {/* Right Column: Card Artwork & Invite Link Box */}
          <div className={isMobile ? 'w-full min-w-0 space-y-3' : 'w-[280px] shrink-0 space-y-3'}>
            <Feat003PassCardFrame
              name={currentPass.name}
              coverLabel={currentPass.coverLabel}
              cardColor={currentPass.cardColor}
              coverGradient={currentPass.coverGradient}
              isPaid={currentPass.isPaid}
              priceJpy={currentPass.priceJpy}
              billingCycle={currentPass.billingCycle}
              privacy={currentPass.privacy}
              isJa={isJa}
            />

            <ScalablyProjectCard contentClassName="!p-3.5 space-y-2.5">
              <div className="text-[12px] font-medium text-[#232323]">
                {isJa ? 'パス招待リンク (Pass Link)' : 'Pass Link'}
              </div>
              <div className="text-[12px] text-[#2772F0] flex items-center justify-between gap-2 bg-[#F8FAFF] border border-[#E6E8EC] rounded-md px-2.5 py-2">
                <span className="truncate">
                  {isJa ? '1件のリンクが有効です' : '1 out of 1 links are active'}
                </span>
                <ArrowRightIcon className="w-3.5 h-3.5 shrink-0" />
              </div>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<CopyIcon className="w-3.5 h-3.5 text-[#36499B]" />}
                onClick={handleCopyInvite}
                className="w-full !rounded-md"
              >
                {copied
                  ? isJa
                    ? 'コピーしました'
                    : 'Copied Link'
                  : isJa
                    ? '招待リンクをコピー'
                    : 'Copy Invite Link'}
              </Button>
              <div className="text-[11px] text-[#777E90] leading-relaxed">
                {isJa
                  ? '公開後は管理詳細を維持し、FEAT-004 の共有タブ・QR連携へ引き継ぎます。'
                  : 'Stays on Admin Detail post-Publish; default Tracking Link & Share tab integrate in FEAT-004.'}
              </div>
            </ScalablyProjectCard>
          </div>
        </div>

        {/* Delete check modal matching server-side policy */}
        {deleteOpen && (
          <LabModal
            isOpen={deleteOpen}
            onClose={() => setDeleteOpen(false)}
            placement="top"
            size="sm"
            title={
              hasActivity
                ? isJa
                  ? '削除はサーバーポリシーにより制限されています'
                  : 'Pass cannot be deleted'
                : isJa
                  ? 'このパスを削除しますか？'
                  : 'Delete Pass?'
            }
            footer={
              <div className="flex items-center justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setDeleteOpen(false)}>
                  {isJa ? '閉じる' : 'Cancel'}
                </Button>
                {hasActivity ? (
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => {
                      setDeleteOpen(false)
                      if (currentStatus === 'listed') handleToggleList()
                    }}
                    className="!bg-[#36499B] !text-white"
                  >
                    {isJa ? '非掲載にする' : 'Unlist Pass'}
                  </Button>
                ) : (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      setDeleteOpen(false)
                      navigateLabFlow('feat003-passes-list')
                    }}
                  >
                    {isJa ? '削除する' : 'Confirm Delete'}
                  </Button>
                )}
              </div>
            }
          >
            <p className="text-[13px] text-[#777E90] leading-relaxed">
              {hasActivity
                ? isJa
                  ? `保有者 (${currentPass.holdersCount}) または注文 (${currentPass.ordersCount}) が存在するため、履歴保護のため削除できません。ストアから非表示にするには「Unlist（非掲載）」をご利用ください。`
                  : `Pass has ${currentPass.holdersCount} holder(s) and ${currentPass.ordersCount} order(s). Deletion is blocked to protect issuance & billing history — use Unlist instead.`
                : isJa
                  ? `保有者・注文履歴がないため「${currentPass.name}」を削除できます。`
                  : `"${currentPass.name}" has zero holders and zero orders and can be safely deleted.`}
            </p>
          </LabModal>
        )}
      </ScalablyProjectSidebarShell>
    </div>
  )
}
