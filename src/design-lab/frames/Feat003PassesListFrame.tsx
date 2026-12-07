import React, { useMemo, useState } from 'react'
import {
  Alert,
  Button,
  DeleteIcon,
  EditIcon,
  EmptyState,
  EyeIcon,
  IconButton,
  LockIcon,
  PlusIcon,
  Select,
  Skeleton,
  SkeletonText,
  StatusBadge
} from '@scalably/ui'
import {
  ScalablyProjectCard,
  ScalablyProjectSearch,
  ScalablyProjectSidebarShell,
  ScalablyProjectTabs
} from '../ScalablyProjectShell'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { LabModal } from '../labPortal'
import {
  billingCycleLabel,
  FEAT003_NAV_SECTIONS,
  Feat003PassCardFrame,
  formatJpy,
  GROUP_PROJECTS_MULTI,
  GROUP_PROJECTS_SINGLE,
  INITIAL_GROUP_PASSES,
  type GroupPassItem,
  type PassStatus
} from './Feat003Shared'

type ViewStateMode = 'data' | 'loading' | 'empty' | 'error'

export default function Feat003PassesListFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'

  const [passes, setPasses] = useState<GroupPassItem[]>(INITIAL_GROUP_PASSES)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusTab, setStatusTab] = useState<'all' | PassStatus>('all')
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all')
  const [projectMode, setProjectMode] = useState<'multi' | 'single'>('multi')
  const [stripeConnected, setStripeConnected] = useState(false)
  const [viewMode, setViewMode] = useState<ViewStateMode>('data')

  const [deleteTarget, setDeleteTarget] = useState<GroupPassItem | null>(null)
  const [stripeGatePass, setStripeGatePass] = useState<GroupPassItem | null>(null)
  const [bannerNotice, setBannerNotice] = useState<string | null>(null)

  const projects = projectMode === 'multi' ? GROUP_PROJECTS_MULTI : GROUP_PROJECTS_SINGLE
  // FEAT-003-01: Show Project filter ONLY when Group has >= 2 Projects; hide for 0 or 1 Project
  const showProjectFilter = projects.length >= 2

  const showToast = (msg: string) => {
    setBannerNotice(msg)
    window.setTimeout(() => setBannerNotice(null), 3200)
  }

  const filteredPasses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return passes.filter((item) => {
      if (statusTab !== 'all' && item.status !== statusTab) return false
      if (showProjectFilter && selectedProjectId !== 'all') {
        if (selectedProjectId === 'unassigned') {
          if (item.projectId !== null) return false
        } else if (item.projectId !== selectedProjectId) {
          return false
        }
      }
      if (q) {
        const hit =
          item.name.toLowerCase().includes(q) ||
          (item.projectName || '').toLowerCase().includes(q) ||
          item.coverLabel.toLowerCase().includes(q)
        if (!hit) return false
      }
      return true
    })
  }, [passes, searchQuery, statusTab, showProjectFilter, selectedProjectId])

  const counts = useMemo(
    () => ({
      all: passes.length,
      listed: passes.filter((p) => p.status === 'listed').length,
      draft: passes.filter((p) => p.status === 'draft').length,
      unlisted: passes.filter((p) => p.status === 'unlisted').length
    }),
    [passes]
  )

  const handleToggleListing = (pass: GroupPassItem) => {
    if (pass.status === 'draft') {
      navigateLabFlow('feat003-pass-editor')
      return
    }
    if (pass.status === 'unlisted' && pass.isPaid && !stripeConnected) {
      // Paid Pass re-list blocked cleanly by Stripe check -> lead user to Stripe settings
      setStripeGatePass(pass)
      return
    }
    const nextStatus: PassStatus = pass.status === 'listed' ? 'unlisted' : 'listed'
    setPasses((prev) => prev.map((p) => (p.id === pass.id ? { ...p, status: nextStatus } : p)))
    showToast(
      nextStatus === 'listed'
        ? isJa
          ? `「${pass.name}」を公開 (Listed) にしました。`
          : `"${pass.name}" is now Listed.`
        : isJa
          ? `「${pass.name}」を非掲載 (Unlisted) にしました。`
          : `"${pass.name}" is now Unlisted. Existing holders retain access.`
    )
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return
    // Re-check server rule at confirmation time: cannot delete if holders or orders > 0
    if (deleteTarget.holdersCount > 0 || deleteTarget.ordersCount > 0) {
      showToast(
        isJa
          ? '保有者または注文が存在するため削除できません。非掲載(Unlist)をご利用ください。'
          : 'Deletion blocked: pass has existing holders or orders. Use Unlist instead.'
      )
      setDeleteTarget(null)
      return
    }
    setPasses((prev) => prev.filter((p) => p.id !== deleteTarget.id))
    showToast(
      isJa ? `「${deleteTarget.name}」を削除しました。` : `Deleted pass "${deleteTarget.name}".`
    )
    setDeleteTarget(null)
  }

  const handleSwitchGroupScenario = (nextMode: 'multi' | 'single') => {
    setProjectMode(nextMode)
    // Reset invalid project filter cleanly when switching groups
    setSelectedProjectId('all')
  }

  const statusBadgeNode = (status: PassStatus) => {
    if (status === 'listed') {
      return (
        <StatusBadge status="success" variant="soft" size="sm">
          {isJa ? '公開中 (Listed)' : 'Listed'}
        </StatusBadge>
      )
    }
    if (status === 'unlisted') {
      return (
        <StatusBadge status="warning" variant="soft" size="sm">
          {isJa ? '非掲載 (Unlisted)' : 'Unlisted'}
        </StatusBadge>
      )
    }
    return (
      <StatusBadge status="inactive" variant="soft" size="sm">
        {isJa ? '下書き (Draft)' : 'Draft'}
      </StatusBadge>
    )
  }

  const projectOptions = useMemo(
    () => [
      { value: 'all', label: isJa ? 'すべてのプロジェクト (Group全体)' : 'All Projects (Entire Group)' },
      { value: 'unassigned', label: isJa ? '未割り当て (Legacy)' : 'Unassigned (Legacy)' },
      ...projects.map((p) => ({ value: p.id, label: p.name }))
    ],
    [isJa, projects]
  )

  return (
    <div ref={containerRef} className="w-full min-w-0">
      <ScalablyProjectSidebarShell
        activeNavKey="passes"
        sections={FEAT003_NAV_SECTIONS}
        title={isJa ? 'グループパス管理' : 'Group Passes'}
        subtitle={
          isJa
            ? 'Group内のすべてのパス（下書き・公開・非掲載）を一元管理できます。'
            : 'Manage every Draft, Listed, Unlisted, and Private Pass across this Group in one flat list.'
        }
        headerRight={
          <div data-figma-component="Scalably / Button / Primary" className="inline-flex">
            <Button
              variant="default"
              size="sm"
              leftIcon={<PlusIcon className="w-4 h-4 text-white" />}
              onClick={() => navigateLabFlow('feat003-pass-editor')}
              className="!bg-[#36499B] !text-white !rounded-md"
            >
              {isJa ? 'パスを作成' : 'Create Pass'}
            </Button>
          </div>
        }
        topBanner={
          <div className="rounded-lg bg-[#0F172A] px-4 py-3.5 text-white flex flex-wrap items-center justify-between gap-3 min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-white text-[#36499B] font-semibold flex items-center justify-center shrink-0 text-[13px]">
                LM
              </div>
              <div className="min-w-0">
                <div className="text-[14px] font-medium truncate">Lumaris</div>
                <div className="text-[11px] text-white/75 truncate">
                  {isJa
                    ? 'Community Owner 管理ビュー · Default Project 自動適用'
                    : 'Community Owner Workspace · Default Project Auto-Managed'}
                </div>
              </div>
            </div>
            <StatusBadge
              status="info"
              variant="soft"
              size="sm"
              className="!bg-white/15 !text-white !border-0 !rounded"
            >
              {isJa ? `パス ${passes.length} 件` : `${passes.length} Passes`}
            </StatusBadge>
          </div>
        }
      >
        {bannerNotice && (
          <Alert status="info" variant="soft" title={bannerNotice} className="min-w-0" />
        )}

        {/* Interactive scenario verifier strip using canonical Select controls */}
        <ScalablyProjectCard className="min-w-0" contentClassName="!py-2.5">
          <div className={`grid gap-2.5 min-w-0 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
            <Select
              size="sm"
              label={isJa ? 'プロジェクト構成' : 'Group Projects'}
              value={projectMode}
              onChange={(v) => handleSwitchGroupScenario((v as 'multi' | 'single') || 'multi')}
              options={[
                { value: 'multi', label: isJa ? `複数 (${GROUP_PROJECTS_MULTI.length} Projects)` : `Multi (${GROUP_PROJECTS_MULTI.length} Projects)` },
                { value: 'single', label: isJa ? '1件のみ (Filter非表示)' : 'Single Project (Filter Hidden)' }
              ]}
            />
            <Select
              size="sm"
              label="Stripe"
              value={stripeConnected ? 'ready' : 'disconnected'}
              onChange={(v) => setStripeConnected(v === 'ready')}
              options={[
                { value: 'disconnected', label: isJa ? 'Stripe 未連携 (有料出品テスト)' : 'Stripe Disconnected' },
                { value: 'ready', label: isJa ? 'Stripe 連携済み' : 'Stripe Ready' }
              ]}
            />
            <Select
              size="sm"
              label={isJa ? '表示状態' : 'List State'}
              value={viewMode}
              onChange={(v) => setViewMode((v as ViewStateMode) || 'data')}
              options={[
                { value: 'data', label: isJa ? '通常表示 (Data)' : 'Loaded Data' },
                { value: 'loading', label: isJa ? '読み込み中 (Loading)' : 'Loading Skeleton' },
                { value: 'empty', label: isJa ? '空状態 (Empty)' : 'Empty State' },
                { value: 'error', label: isJa ? '取得エラー (Error)' : 'Error State' }
              ]}
            />
          </div>
        </ScalablyProjectCard>

        {/* Canonical Tabs + Search + Conditional Project Filter */}
        <div className="space-y-3 min-w-0">
          <ScalablyProjectTabs
            activeKey={statusTab}
            onChange={(key) => setStatusTab(key as 'all' | PassStatus)}
            tabs={[
              { key: 'all', label: isJa ? 'すべて' : 'All', badge: counts.all },
              { key: 'listed', label: isJa ? '公開中' : 'Listed', badge: counts.listed },
              { key: 'draft', label: isJa ? '下書き' : 'Draft', badge: counts.draft },
              { key: 'unlisted', label: isJa ? '非掲載' : 'Unlisted', badge: counts.unlisted }
            ]}
          />

          <div
            className={`flex gap-2.5 min-w-0 ${isMobile ? 'flex-col' : 'items-end justify-between'
              }`}
          >
            <div className="flex-1 min-w-0" data-figma-component="Scalably / Search / Field">
              <ScalablyProjectSearch
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder={
                  isJa ? 'パス名・ラベルで検索…' : 'Search passes by name or code…'
                }
              />
            </div>
            {showProjectFilter && (
              <div className={isMobile ? 'w-full' : 'w-[280px] shrink-0'}>
                <Select
                  size="sm"
                  searchable
                  value={selectedProjectId}
                  onChange={(v) => setSelectedProjectId(String(v || 'all'))}
                  options={projectOptions}
                />
              </div>
            )}
          </div>
        </div>

        {/* View States: Loading / Error / Empty / Flat List */}
        {viewMode === 'loading' ? (
          <div className="bg-white border border-[#E6E8EC] rounded-lg p-4 space-y-3">
            <Skeleton width="40%" height={18} />
            <SkeletonText lines={3} />
            <SkeletonText lines={3} />
          </div>
        ) : viewMode === 'error' ? (
          <Alert
            status="error"
            variant="soft"
            title={isJa ? 'パス一覧を取得できませんでした' : 'Failed to load Group Passes'}
            description={
              isJa
                ? '通信状況をご確認のうえ、再試行してください。'
                : 'Check network connection and retry loading passes.'
            }
            action={
              <Button variant="outline" size="sm" onClick={() => setViewMode('data')}>
                {isJa ? '再試行' : 'Retry'}
              </Button>
            }
          />
        ) : viewMode === 'empty' || filteredPasses.length === 0 ? (
          <div className="bg-white border border-[#E6E8EC] rounded-lg p-6">
            <EmptyState
              preset={searchQuery ? 'search' : 'empty'}
              title={
                searchQuery
                  ? isJa
                    ? '一致するパスが見つかりません'
                    : 'No matching passes'
                  : isJa
                    ? 'まだパスがありません'
                    : 'No passes yet'
              }
              description={
                searchQuery
                  ? isJa
                    ? '検索キーワードやプロジェクト絞り込みを変更してください。'
                    : 'Try clearing your search keyword or project filter.'
                  : isJa
                    ? 'Projectを作成せずに最初のメンバーシップパスをすぐ作成できます。'
                    : 'Create your first membership pass right away — Default Project is managed automatically.'
              }
              action={
                searchQuery ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchQuery('')
                      setSelectedProjectId('all')
                      setStatusTab('all')
                    }}
                  >
                    {isJa ? '絞り込みを解除' : 'Reset filters'}
                  </Button>
                ) : (
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => navigateLabFlow('feat003-pass-editor')}
                    className="!bg-[#36499B] !text-white"
                  >
                    {isJa ? 'パスを作成' : 'Create Pass'}
                  </Button>
                )
              }
            />
          </div>
        ) : (
          /* Single unified flat sheet on mobile (zero nested cards, 0 horizontal scroll); crisp grid on Desktop/Tablet */
          <div
            className={
              isMobile
                ? 'bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0'
                : `grid gap-3.5 min-w-0 ${isTablet ? 'grid-cols-2' : 'grid-cols-3'}`
            }
          >
            {filteredPasses.map((pass) => {
              const hasActivity = pass.holdersCount > 0 || pass.ordersCount > 0
              const projectTag =
                showProjectFilter && pass.projectName ? pass.projectName : null

              if (isMobile) {
                return (
                  <div key={pass.id} className="p-3 space-y-2.5 min-w-0">
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <div className="min-w-0 flex-1">
                        <div className="text-[14px] font-medium text-[#232323] truncate">
                          {pass.name}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          {statusBadgeNode(pass.status)}
                          <StatusBadge
                            status="inactive"
                            variant="outline"
                            size="sm"
                            className="!rounded !text-[10px]"
                          >
                            {pass.privacy === 'private'
                              ? isJa
                                ? '非公開 (Link限定)'
                                : 'Private'
                              : isJa
                                ? '公開'
                                : 'Public'}
                          </StatusBadge>
                          {projectTag && (
                            <StatusBadge
                              status="info"
                              variant="soft"
                              size="sm"
                              className="!rounded !text-[10px]"
                            >
                              {projectTag}
                            </StatusBadge>
                          )}
                        </div>
                      </div>
                      <span className="text-[13px] font-medium text-[#36499B] shrink-0">
                        {pass.isPaid ? formatJpy(pass.priceJpy, isJa) : isJa ? '無料' : 'FREE'}
                      </span>
                    </div>

                    <div className="text-[12px] text-[#777E90] flex flex-wrap gap-x-3 gap-y-1">
                      <span>{billingCycleLabel(pass.billingCycle, isJa)}</span>
                      <span>
                        {isJa ? `保有者 ${pass.holdersCount}` : `${pass.holdersCount} holders`}
                      </span>
                      <span>
                        {pass.maxSupply !== null
                          ? `${isJa ? '上限' : 'Max'} ${pass.maxSupply}`
                          : isJa
                            ? '発行無制限'
                            : 'Unlimited'}
                      </span>
                    </div>

                    {pass.legacySaleQuantity !== null && (
                      <div className="text-[11px] text-[#777E90] bg-[#F8FAFF] border border-[#E6E8EC] rounded px-2 py-1">
                        {isJa
                          ? `旧販売上限設定 (Legacy Sale Qty): ${pass.legacySaleQuantity} を維持`
                          : `Legacy sale quantity active: ${pass.legacySaleQuantity} limit preserved`}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigateLabFlow('feat003-pass-detail')}
                        className="flex-1 !rounded-md"
                      >
                        {isJa ? '詳細' : 'Detail'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigateLabFlow('feat003-pass-editor')}
                        className="flex-1 !rounded-md"
                      >
                        {isJa ? '編集' : 'Edit'}
                      </Button>
                      {pass.status !== 'draft' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleListing(pass)}
                          className="!rounded-md"
                        >
                          {pass.status === 'listed'
                            ? isJa
                              ? '非掲載'
                              : 'Unlist'
                            : isJa
                              ? '掲載'
                              : 'List'}
                        </Button>
                      )}
                      <IconButton
                        icon={<DeleteIcon className="w-4 h-4 text-[#EA3540]" />}
                        aria-label={isJa ? '削除' : 'Delete pass'}
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteTarget(pass)}
                      />
                    </div>
                  </div>
                )
              }

              return (
                <ScalablyProjectCard
                  key={pass.id}
                  contentClassName="!p-3 flex flex-col gap-2.5 h-full"
                  className="flex flex-col"
                >
                  <Feat003PassCardFrame
                    name={pass.name}
                    coverLabel={pass.coverLabel}
                    cardColor={pass.cardColor}
                    coverGradient={pass.coverGradient}
                    isPaid={pass.isPaid}
                    priceJpy={pass.priceJpy}
                    billingCycle={pass.billingCycle}
                    privacy={pass.privacy}
                    isJa={isJa}
                    compact
                  />

                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    {statusBadgeNode(pass.status)}
                    <StatusBadge
                      status="inactive"
                      variant="outline"
                      size="sm"
                      className="!rounded !text-[10px]"
                    >
                      {pass.privacy === 'private' ? (
                        <span className="inline-flex items-center gap-1">
                          <LockIcon className="w-2.5 h-2.5" />
                          {isJa ? '非公開' : 'Private'}
                        </span>
                      ) : isJa ? (
                        'ストア掲載対象'
                      ) : (
                        'Public'
                      )}
                    </StatusBadge>
                    {projectTag && (
                      <StatusBadge
                        status="info"
                        variant="soft"
                        size="sm"
                        className="!rounded !text-[10px] truncate max-w-[160px]"
                      >
                        {projectTag}
                      </StatusBadge>
                    )}
                  </div>

                  <div className="text-[12px] text-[#777E90] flex items-center justify-between gap-2">
                    <span>
                      {isJa
                        ? `保有 ${pass.holdersCount} / 注文 ${pass.ordersCount}`
                        : `${pass.holdersCount} holders · ${pass.ordersCount} orders`}
                    </span>
                    <span>
                      {pass.maxSupply !== null ? `Max ${pass.maxSupply}` : isJa ? '無制限' : 'No limit'}
                    </span>
                  </div>

                  {pass.legacySaleQuantity !== null && (
                    <div className="text-[11px] text-[#777E90] bg-[#F8FAFF] border border-[#E6E8EC] rounded px-2 py-1 truncate">
                      {isJa
                        ? `旧販売数上限: ${pass.legacySaleQuantity} 維持`
                        : `Legacy sale qty: ${pass.legacySaleQuantity} preserved`}
                    </div>
                  )}

                  <div className="mt-auto pt-2 border-t border-[#E6E8EC] flex items-center gap-1.5 min-w-0">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<EyeIcon className="w-3.5 h-3.5 text-[#232323]" />}
                      onClick={() => navigateLabFlow('feat003-pass-detail')}
                      className="flex-1 !rounded-md !text-[12px]"
                    >
                      {isJa ? '詳細' : 'Detail'}
                    </Button>
                    <IconButton
                      icon={<EditIcon className="w-3.5 h-3.5 text-[#232323]" />}
                      aria-label={isJa ? '編集' : 'Edit pass'}
                      variant="outline"
                      size="sm"
                      onClick={() => navigateLabFlow('feat003-pass-editor')}
                    />
                    {pass.status !== 'draft' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleListing(pass)}
                        className="!rounded-md !text-[12px]"
                      >
                        {pass.status === 'listed'
                          ? isJa
                            ? '非掲載'
                            : 'Unlist'
                          : isJa
                            ? '掲載'
                            : 'List'}
                      </Button>
                    )}
                    <IconButton
                      icon={
                        <DeleteIcon
                          className={`w-3.5 h-3.5 ${hasActivity ? 'text-[#777E90]' : 'text-[#EA3540]'
                            }`}
                        />
                      }
                      aria-label={isJa ? '削除' : 'Delete pass'}
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteTarget(pass)}
                    />
                  </div>
                </ScalablyProjectCard>
              )
            })}
          </div>
        )}

        {/* Delete confirmation / server block rule modal */}
        {deleteTarget && (
          <LabModal
            isOpen={Boolean(deleteTarget)}
            onClose={() => setDeleteTarget(null)}
            placement="top"
            size="sm"
            title={
              deleteTarget.holdersCount > 0 || deleteTarget.ordersCount > 0
                ? isJa
                  ? 'このパスは削除できません'
                  : 'Pass cannot be deleted'
                : isJa
                  ? 'パスを削除しますか？'
                  : 'Delete this Pass?'
            }
            footer={
              <div className="flex items-center justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setDeleteTarget(null)}>
                  {isJa ? '閉じる' : 'Cancel'}
                </Button>
                {deleteTarget.holdersCount > 0 || deleteTarget.ordersCount > 0 ? (
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => {
                      const target = deleteTarget
                      setDeleteTarget(null)
                      if (target.status === 'listed') {
                        handleToggleListing(target)
                      }
                    }}
                    className="!bg-[#36499B] !text-white"
                  >
                    {isJa ? '非掲載 (Unlist) にする' : 'Unlist Instead'}
                  </Button>
                ) : (
                  <Button variant="destructive" size="sm" onClick={handleConfirmDelete}>
                    {isJa ? '削除する' : 'Delete Pass'}
                  </Button>
                )}
              </div>
            }
          >
            <p className="text-[13px] text-[#777E90] leading-relaxed">
              {deleteTarget.holdersCount > 0 || deleteTarget.ordersCount > 0
                ? isJa
                  ? `「${deleteTarget.name}」には既に ${deleteTarget.holdersCount} 名の保有者または ${deleteTarget.ordersCount} 件の注文履歴があるため削除がブロックされました。ストアから隠すには「Unlist（非掲載）」をご利用ください。`
                  : `"${deleteTarget.name}" already has ${deleteTarget.holdersCount} holder(s) and ${deleteTarget.ordersCount} order(s). Server policy prevents deletion to preserve issuance records. Use Unlist instead.`
                : isJa
                  ? `「${deleteTarget.name}」を完全に削除します。この操作は取り消せません。`
                  : `Permanently delete "${deleteTarget.name}"? This action cannot be undone.`}
            </p>
          </LabModal>
        )}

        {/* Stripe check modal when attempting to List a Paid Pass without Stripe */}
        {stripeGatePass && (
          <LabModal
            isOpen={Boolean(stripeGatePass)}
            onClose={() => setStripeGatePass(null)}
            placement="top"
            size="sm"
            title={isJa ? 'Stripe の決済設定が必要です' : 'Stripe setup required to List Paid Pass'}
            footer={
              <div className="flex items-center justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setStripeGatePass(null)}>
                  {isJa ? '後で' : 'Cancel'}
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => {
                    setStripeGatePass(null)
                    navigateLabFlow('feat003-group-settings')
                  }}
                  className="!bg-[#36499B] !text-white"
                >
                  {isJa ? '決済設定へ移動' : 'Open Payment Settings'}
                </Button>
              </div>
            }
          >
            <p className="text-[13px] text-[#777E90] leading-relaxed">
              {isJa
                ? `有料パス「${stripeGatePass.name}」を再度公開 (List) するには、グループで有効な Stripe アカウントの連携が完了している必要があります。`
                : `Paid pass "${stripeGatePass.name}" cannot be listed while Stripe payouts are disconnected. Connect Stripe in Group Settings first.`}
            </p>
          </LabModal>
        )}
      </ScalablyProjectSidebarShell>
    </div>
  )
}
