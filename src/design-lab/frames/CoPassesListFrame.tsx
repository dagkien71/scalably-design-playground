import React, { useMemo, useState } from 'react'
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  DeleteIcon,
  DigitalCardIcon,
  Divider,
  EditIcon,
  EmptyState,
  EyeIcon,
  FilterIcon,
  IconButton,
  LockIcon,
  Pagination,
  PlusIcon,
  SearchInput,
  Select,
  Skeleton,
  StatusBadge,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tag,
  ViewToggle
} from '@scalably/ui'
import {
  ScalablyProjectCard,
  ScalablyProjectSidebarShell,
  ScalablyProjectTabs
} from '../ScalablyProjectShell'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { LabModal } from '../labPortal'
import { navigateLabFlow } from '../labFlowNav'
import {
  formatJpy,
  selectCoPassForDetail,
  selectCoPassForEdit,
  startNewCoPassDraft,
  updateCoPassesState,
  useCoPassesStore,
  type CoPassItem
} from '../coPassesStore'

type StatusFilter = 'all' | 'listed' | 'draft' | 'unlisted'
type AsyncPreviewMode = 'normal' | 'loading' | 'empty' | 'error'

const PAGE_SIZE = 4

export function CoPassesListFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const store = useCoPassesStore()
  const { group, passes } = store

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [projectFilter, setProjectFilter] = useState<string>('all')
  const [projectSearch, setProjectSearch] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [page, setPage] = useState(1)
  const [asyncMode, setAsyncMode] = useState<AsyncPreviewMode>('normal')
  const [configDrawerOpen, setConfigDrawerOpen] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<CoPassItem | null>(null)
  const [stripeGatePass, setStripeGatePass] = useState<CoPassItem | null>(null)
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null)

  const visibleProjects = group.multiProjectMode ? group.projects : group.projects.slice(0, 1)
  const showProjectFilter = visibleProjects.length >= 2

  const projectOptions = useMemo(() => {
    const q = projectSearch.trim().toLowerCase()
    const base = [
      { value: 'all', label: isJa ? 'すべてのプロジェクト' : 'All Projects' },
      { value: 'unassigned', label: isJa ? 'プロジェクト未設定' : 'No Project Assigned' },
      ...visibleProjects
        .filter((p) => !q || p.name.toLowerCase().includes(q))
        .map((p) => ({
          value: p.id,
          label: p.isDefault ? `${p.name} (${isJa ? 'デフォルト' : 'Default'})` : p.name
        }))
    ]
    return base
  }, [visibleProjects, projectSearch, isJa])

  const filteredPasses = useMemo(() => {
    if (asyncMode === 'empty') return []
    const q = query.trim().toLowerCase()
    return passes.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false
      if (showProjectFilter && projectFilter !== 'all') {
        if (projectFilter === 'unassigned') {
          if (item.projectId !== null) return false
        } else if (item.projectId !== projectFilter) {
          return false
        }
      }
      if (q && !item.name.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q)) {
        return false
      }
      return true
    })
  }, [passes, statusFilter, showProjectFilter, projectFilter, query, asyncMode])

  const totalPages = Math.max(1, Math.ceil(filteredPasses.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pagedPasses = filteredPasses.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const counts = useMemo(
    () => ({
      all: passes.length,
      listed: passes.filter((p) => p.status === 'listed').length,
      draft: passes.filter((p) => p.status === 'draft').length,
      unlisted: passes.filter((p) => p.status === 'unlisted').length
    }),
    [passes]
  )

  const getProjectName = (projectId: string | null) => {
    if (!projectId) return isJa ? '未設定 (Legacy)' : 'Unassigned'
    const found = visibleProjects.find((p) => p.id === projectId)
    return found?.name || (isJa ? 'デフォルト' : 'Default Project')
  }

  const handleToggleListing = (item: CoPassItem) => {
    if (item.status === 'draft') {
      selectCoPassForEdit(item.id)
      navigateLabFlow('co-pass-editor')
      return
    }
    if (item.status === 'unlisted') {
      if (item.priceType === 'paid' && !group.stripeReady) {
        setStripeGatePass(item)
        return
      }
      updateCoPassesState((prev) => ({
        ...prev,
        passes: prev.passes.map((p) => (p.id === item.id ? { ...p, status: 'listed' } : p))
      }))
      setFeedbackMsg(
        isJa
          ? `「${item.name}」を公開リストに戻しました。`
          : `"${item.name}" is now Listed.`
      )
      return
    }
    updateCoPassesState((prev) => ({
      ...prev,
      passes: prev.passes.map((p) => (p.id === item.id ? { ...p, status: 'unlisted' } : p))
    }))
    setFeedbackMsg(
      isJa ? `「${item.name}」を非公開 (Unlisted) にしました。` : `"${item.name}" has been Unlisted.`
    )
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return
    const locked = deleteTarget.status !== 'draft' && (deleteTarget.issuedCount > 0 || deleteTarget.ordersCount > 0)
    if (locked) {
      updateCoPassesState((prev) => ({
        ...prev,
        passes: prev.passes.map((p) => (p.id === deleteTarget.id ? { ...p, status: 'unlisted' } : p))
      }))
      setFeedbackMsg(
        isJa
          ? `発行済み・注文ありのため削除せず Unlist に切り替えました。`
          : `Pass has issued/order records; switched to Unlisted instead.`
      )
      setDeleteTarget(null)
      return
    }
    updateCoPassesState((prev) => ({
      ...prev,
      passes: prev.passes.filter((p) => p.id !== deleteTarget.id)
    }))
    setFeedbackMsg(
      isJa ? `「${deleteTarget.name}」を削除しました。` : `Deleted "${deleteTarget.name}".`
    )
    setDeleteTarget(null)
  }

  const renderStatusPill = (item: CoPassItem) => {
    if (item.status === 'draft') {
      return (
        <StatusBadge status="warning" size="sm">
          {isJa ? '下書き' : 'Draft'}
        </StatusBadge>
      )
    }
    if (item.status === 'unlisted') {
      return (
        <StatusBadge status="inactive" size="sm">
          {isJa ? '非公開' : 'Unlisted'}
        </StatusBadge>
      )
    }
    return (
      <StatusBadge status="success" size="sm">
        {isJa ? '公開中' : 'Listed'}
      </StatusBadge>
    )
  }

  const createButton = (
    <div data-figma-component="Scalably / Button / Primary" className="shrink-0">
      <Button
        variant="default"
        size="sm"
        className="!bg-[#36499B] !text-white !rounded-md whitespace-nowrap"
        onClick={() => {
          startNewCoPassDraft()
          navigateLabFlow('co-pass-editor')
        }}
      >
        <PlusIcon className="w-3.5 h-3.5 mr-1.5" />
        {isJa ? 'パスを作成' : 'Create Pass'}
      </Button>
    </div>
  )

  return (
    <div ref={containerRef} className="w-full min-h-screen bg-[#F8FAFF]">
      <ScalablyProjectSidebarShell
        activeNavKey="passes"
        onSelectNav={(nav) => {
          if (nav.key === 'settings') navigateLabFlow('co-group-settings')
          else if (nav.key === 'passes') navigateLabFlow('co-passes-list')
        }}
        title={isJa ? 'グループのパス一覧' : 'Group Passes'}
        subtitle={
          isJa
            ? `${group.name} 配下の全パス（下書き・公開・非公開）を一括管理`
            : `Flat management list for all Draft, Listed, and Unlisted passes in ${group.name}`
        }
        headerRight={
          <div className="flex items-center gap-2 flex-wrap">
            <IconButton
              icon={<FilterIcon className="w-4 h-4 text-[#36499B]" />}
              aria-label={isJa ? '表示設定' : 'Group Display Controls'}
              variant="outline"
              size="sm"
              className="!border-[#E6E8EC] !bg-white !rounded-md"
              onClick={() => setConfigDrawerOpen(true)}
            />
            {createButton}
          </div>
        }
      >
        <div className={isMobile ? 'space-y-2.5 min-w-0' : 'space-y-4 min-w-0'}>
          {!group.stripeReady && (
            <Alert status="warning" variant="soft">
              <AlertTitle>
                {isJa ? 'Stripe決済設定が未完了です' : 'Stripe payout setup required for Paid Passes'}
              </AlertTitle>
              <AlertDescription className="flex items-center justify-between gap-2 flex-wrap">
                <span>
                  {isJa
                    ? '無料パスはそのまま公開できますが、有料パスの公開・再掲載にはStripe設定が必要です。'
                    : 'Free passes can be published freely. Paid passes require Stripe setup before Publish or List.'}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  className="!rounded-md !bg-white shrink-0"
                  onClick={() => navigateLabFlow('co-group-settings')}
                >
                  {isJa ? '設定へ移動' : 'Open Payment Setup'}
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {feedbackMsg && (
            <Alert status="info" variant="soft">
              <AlertDescription className="flex items-center justify-between gap-2">
                <span className="min-w-0 break-words">{feedbackMsg}</span>
                <Button size="sm" variant="ghost" onClick={() => setFeedbackMsg(null)}>
                  {isJa ? '閉じる' : 'Dismiss'}
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {/* Filter & Tabs Header */}
          <div className="bg-white border border-[#E6E8EC] rounded-lg px-3 py-2.5 sm:px-4 space-y-2.5 min-w-0">
            {isMobile ? (
              <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                {(
                  [
                    { key: 'all', label: isJa ? 'すべて' : 'All', badge: counts.all },
                    { key: 'listed', label: isJa ? '公開中' : 'Listed', badge: counts.listed },
                    { key: 'draft', label: isJa ? '下書き' : 'Draft', badge: counts.draft },
                    { key: 'unlisted', label: isJa ? '非公開' : 'Unlisted', badge: counts.unlisted }
                  ] as const
                ).map((tab) => {
                  const active = statusFilter === tab.key
                  return (
                    <Button
                      key={tab.key}
                      size="sm"
                      variant={active ? 'secondary' : 'outline'}
                      className={`!h-7 !px-2.5 !rounded-md !text-[11.5px] ${
                        active ? '!bg-[#E1EAF8] !text-[#36499B] !border-[#36499B]/40' : '!bg-white'
                      }`}
                      onClick={() => {
                        setStatusFilter(tab.key)
                        setPage(1)
                      }}
                    >
                      {tab.label} ({tab.badge})
                    </Button>
                  )
                })}
              </div>
            ) : (
              <ScalablyProjectTabs
                activeKey={statusFilter}
                onChange={(key) => {
                  setStatusFilter(key as StatusFilter)
                  setPage(1)
                }}
                tabs={[
                  { key: 'all', label: isJa ? 'すべて' : 'All', badge: counts.all },
                  { key: 'listed', label: isJa ? '公開中' : 'Listed', badge: counts.listed },
                  { key: 'draft', label: isJa ? '下書き' : 'Draft', badge: counts.draft },
                  { key: 'unlisted', label: isJa ? '非公開' : 'Unlisted', badge: counts.unlisted }
                ]}
              />
            )}

            <div className={isMobile ? 'flex flex-col gap-2 min-w-0' : 'flex items-center justify-between gap-3 flex-wrap min-w-0'}>
              <div className={isMobile ? 'flex flex-col gap-2 min-w-0 w-full' : 'flex items-center gap-2 flex-1 min-w-0'}>
                <div
                  data-figma-component="Scalably / Search / Field"
                  className={isMobile ? 'w-full min-w-0' : 'w-full max-w-[280px] min-w-0'}
                >
                  <SearchInput
                    variant="full"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value)
                      setPage(1)
                    }}
                    placeholder={isJa ? 'パス名で検索…' : 'Search passes by name…'}
                    clearable
                    containerClassName="w-full"
                  />
                </div>

                {showProjectFilter && (
                  <div className={isMobile ? 'w-full min-w-0' : 'w-[220px] min-w-0'}>
                    <Select
                      size="sm"
                      value={projectFilter}
                      onChange={(val) => {
                        setProjectFilter(String(val || 'all'))
                        setPage(1)
                      }}
                      options={projectOptions}
                      placeholder={isJa ? 'Projectで絞り込み' : 'Filter by Project'}
                    />
                  </div>
                )}

                {showProjectFilter && isTablet && (
                  <span className="text-[11px] text-[#777E90] truncate">
                    {visibleProjects.length} {isJa ? 'Projects' : 'Projects'}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                {!showProjectFilter && (
                  <span className="text-[11px] text-[#777E90]">
                    {isJa ? '単一Projectのため絞り込み非表示' : 'Single Project · filter hidden'}
                  </span>
                )}
                {!isMobile && (
                  <ViewToggle
                    value={viewMode}
                    onChange={(m) => setViewMode(m as 'grid' | 'list')}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Async States */}
          {asyncMode === 'error' ? (
            <Alert status="error" variant="soft">
              <AlertTitle>{isJa ? 'パス一覧を読み込めませんでした' : 'Unable to load Group Passes'}</AlertTitle>
              <AlertDescription className="flex items-center justify-between gap-2 flex-wrap">
                <span>
                  {isJa
                    ? 'サーバーとの接続を確認して再試行してください。'
                    : 'Please verify network connectivity and retry.'}
                </span>
                <Button size="sm" variant="outline" onClick={() => setAsyncMode('normal')}>
                  {isJa ? '再試行' : 'Retry'}
                </Button>
              </AlertDescription>
            </Alert>
          ) : asyncMode === 'loading' ? (
            <div className={isMobile ? 'space-y-2.5' : 'grid grid-cols-2 gap-3'}>
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="bg-white border border-[#E6E8EC] rounded-lg p-3 space-y-2.5">
                  <Skeleton className="h-32 w-full rounded" />
                  <Skeleton className="h-4 w-2/3 rounded" />
                  <Skeleton className="h-3 w-1/2 rounded" />
                </div>
              ))}
            </div>
          ) : pagedPasses.length === 0 ? (
            <div className="bg-white border border-[#E6E8EC] rounded-lg p-6">
              <EmptyState
                title={isJa ? 'パスが見つかりません' : 'No passes found'}
                description={
                  isJa
                    ? '条件を変更するか、新しいパスを作成してください。Projectの作成は不要です。'
                    : 'Adjust your filters or create a new pass directly — no Project setup required.'
                }
                action={createButton}
              />
            </div>
          ) : viewMode === 'grid' || isMobile ? (
            isMobile ? (
              /* Mobile 390px Single Unified Sheet — zero nested card-in-card & zero horizontal scroll */
              <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
                {pagedPasses.map((item) => {
                  const isPrivate = item.whoCanJoin === 'private'
                  return (
                    <div key={item.id} className="px-3 py-3 space-y-2.5 min-w-0">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div
                          className="w-12 h-14 rounded shrink-0 flex items-center justify-center overflow-hidden border border-[#E6E8EC]"
                          style={{ backgroundColor: item.coverUrl ? '#F8FAFF' : item.cardColor }}
                        >
                          {item.coverUrl ? (
                            <img src={item.coverUrl} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <DigitalCardIcon className="w-5 h-5 text-white/85" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 min-w-0">
                            <p className="m-0 text-[13px] font-medium text-[#232323] truncate">
                              {item.name}
                            </p>
                            {renderStatusPill(item)}
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap mt-1">
                            <span className="text-[12px] font-medium text-[#36499B]">
                              {item.priceType === 'free'
                                ? isJa
                                  ? '無料'
                                  : 'FREE'
                                : `${formatJpy(item.priceJpy)}${item.billingCycle === 'monthly' ? '/mo' : item.billingCycle === 'yearly' ? '/yr' : ''}`}
                            </span>
                            {isPrivate && (
                              <Tag size="sm" variant="subtle">
                                <LockIcon className="w-3 h-3 mr-1" />
                                {isJa ? '限定リンク (ストア非表示)' : 'Private · Link Only'}
                              </Tag>
                            )}
                            {showProjectFilter && (
                              <Tag size="sm" variant="outline">
                                {getProjectName(item.projectId)}
                              </Tag>
                            )}
                          </div>
                          <p className="m-0 mt-1 text-[11px] text-[#777E90] truncate">
                            {isJa
                              ? `発行 ${item.issuedCount} · 注文 ${item.ordersCount}`
                              : `Issued ${item.issuedCount} · Orders ${item.ordersCount}`}
                            {item.legacySaleQty != null ? ` · Legacy cap ${item.legacySaleQty}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Button
                          size="sm"
                          variant="outline"
                          className="!rounded !text-[11px]"
                          onClick={() => {
                            selectCoPassForDetail(item.id)
                            navigateLabFlow('co-pass-detail')
                          }}
                        >
                          <EyeIcon className="w-3.5 h-3.5 mr-1" />
                          {isJa ? '詳細' : 'Detail'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="!rounded !text-[11px]"
                          onClick={() => {
                            selectCoPassForEdit(item.id)
                            navigateLabFlow('co-pass-editor')
                          }}
                        >
                          <EditIcon className="w-3.5 h-3.5 mr-1" />
                          {isJa ? '編集' : 'Edit'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="!rounded !text-[11px]"
                          onClick={() => handleToggleListing(item)}
                        >
                          {item.status === 'listed'
                            ? isJa
                              ? '非公開'
                              : 'Unlist'
                            : item.status === 'unlisted'
                              ? isJa
                                ? '再掲載'
                                : 'List'
                              : isJa
                                ? '公開へ'
                                : 'Publish'}
                        </Button>
                        <IconButton
                          icon={<DeleteIcon className="w-3.5 h-3.5 text-[#777E90]" />}
                          aria-label={isJa ? '削除' : 'Delete'}
                          variant="outline"
                          size="sm"
                          className="!rounded"
                          onClick={() => setDeleteTarget(item)}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              /* Desktop / Tablet Card Grid with Figma Component Binding */
              <div className={isTablet ? 'grid grid-cols-2 gap-3' : 'grid grid-cols-2 xl:grid-cols-4 gap-3.5'}>
                {pagedPasses.map((item) => {
                  const isPrivate = item.whoCanJoin === 'private'
                  return (
                    <div
                      key={item.id}
                      data-figma-component="Scalably / Card / Item"
                      className="min-w-0 flex"
                    >
                      <ScalablyProjectCard
                        className="w-full flex flex-col justify-between"
                        media={
                          <div
                            className="relative h-36 w-full overflow-hidden rounded-t-lg border-b border-[#E6E8EC] flex items-center justify-center"
                            style={{ backgroundColor: item.coverUrl ? '#111827' : item.cardColor }}
                          >
                            {item.coverUrl ? (
                              <img
                                src={item.coverUrl}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <DigitalCardIcon className="w-8 h-8 text-white/80" />
                            )}
                            <div className="absolute top-2 left-2 flex items-center gap-1 flex-wrap">
                              {renderStatusPill(item)}
                            </div>
                            {isPrivate && (
                              <div className="absolute top-2 right-2">
                                <Tag variant="subtle" size="sm">
                                  <LockIcon className="w-3 h-3 mr-1" />
                                  {isJa ? 'Private' : 'Private'}
                                </Tag>
                              </div>
                            )}
                          </div>
                        }
                        title={
                          <span className="block truncate" title={item.name}>
                            {item.name}
                          </span>
                        }
                        description={
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[12px] font-medium text-[#36499B]">
                                {item.priceType === 'free'
                                  ? isJa
                                    ? '無料'
                                    : 'FREE'
                                  : `${formatJpy(item.priceJpy)}${item.billingCycle === 'monthly' ? '/mo' : item.billingCycle === 'yearly' ? '/yr' : ''}`}
                              </span>
                              <span className="text-[11px] text-[#777E90]">
                                {item.noSupplyLimit
                                  ? isJa
                                    ? '無制限'
                                    : 'No Limit'
                                  : `${Math.max(0, item.maxSupply - item.issuedCount)}/${item.maxSupply}`}
                              </span>
                            </div>
                            {showProjectFilter && (
                              <Tag size="sm" variant="subtle">
                                {getProjectName(item.projectId)}
                              </Tag>
                            )}
                            {item.legacySaleQty != null && (
                              <p className="m-0 text-[10.5px] text-[#777E90] truncate">
                                {isJa
                                  ? `旧販売枠: ${item.legacySaleQty}`
                                  : `Legacy sale qty: ${item.legacySaleQty}`}
                              </p>
                            )}
                          </div>
                        }
                        footer={
                          <div className="flex items-center justify-between gap-1.5">
                            <div className="flex items-center gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                className="!rounded !h-7 !px-2 !text-[11px]"
                                onClick={() => {
                                  selectCoPassForDetail(item.id)
                                  navigateLabFlow('co-pass-detail')
                                }}
                              >
                                {isJa ? '詳細' : 'Detail'}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="!rounded !h-7 !px-2 !text-[11px]"
                                onClick={() => {
                                  selectCoPassForEdit(item.id)
                                  navigateLabFlow('co-pass-editor')
                                }}
                              >
                                {isJa ? '編集' : 'Edit'}
                              </Button>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                className="!rounded !h-7 !px-2 !text-[11px]"
                                onClick={() => handleToggleListing(item)}
                              >
                                {item.status === 'listed'
                                  ? isJa
                                    ? 'Unlist'
                                    : 'Unlist'
                                  : item.status === 'unlisted'
                                    ? isJa
                                      ? 'List'
                                      : 'List'
                                    : isJa
                                      ? 'Publish'
                                      : 'Publish'}
                              </Button>
                              <IconButton
                                icon={<DeleteIcon className="w-3.5 h-3.5 text-[#777E90]" />}
                                aria-label={isJa ? '削除' : 'Delete'}
                                variant="ghost"
                                size="sm"
                                className="!h-7 !w-7 !rounded"
                                onClick={() => setDeleteTarget(item)}
                              />
                            </div>
                          </div>
                        }
                      />
                    </div>
                  )
                })}
              </div>
            )
          ) : (
            /* Desktop Table View */
            <div className="bg-white border border-[#E6E8EC] rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isJa ? 'パス名' : 'Pass'}</TableHead>
                    <TableHead>{isJa ? 'ステータス' : 'Status'}</TableHead>
                    <TableHead>{isJa ? '価格' : 'Price (JPY)'}</TableHead>
                    {showProjectFilter && <TableHead>Project</TableHead>}
                    <TableHead>{isJa ? '発行 / 注文' : 'Issued / Orders'}</TableHead>
                    <TableHead align="right">{isJa ? '操作' : 'Actions'}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pagedPasses.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className="w-9 h-10 rounded border border-[#E6E8EC] shrink-0 overflow-hidden flex items-center justify-center"
                            style={{ backgroundColor: item.coverUrl ? '#F8FAFF' : item.cardColor }}
                          >
                            {item.coverUrl ? (
                              <img src={item.coverUrl} alt={item.name} className="w-full h-full object-cover" />
                            ) : (
                              <DigitalCardIcon className="w-4 h-4 text-white/80" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="m-0 text-[13px] font-medium text-[#232323] truncate">{item.name}</p>
                            {item.whoCanJoin === 'private' && (
                              <span className="text-[11px] text-[#777E90] inline-flex items-center gap-1">
                                <LockIcon className="w-3 h-3" />
                                {isJa ? 'Private (ストア非表示)' : 'Private · Hidden from Store'}
                              </span>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{renderStatusPill(item)}</TableCell>
                      <TableCell>
                        <span className="text-[13px] text-[#232323]">
                          {item.priceType === 'free' ? (isJa ? '無料' : 'FREE') : formatJpy(item.priceJpy)}
                        </span>
                      </TableCell>
                      {showProjectFilter && (
                        <TableCell>
                          <Tag size="sm" variant="subtle">
                            {getProjectName(item.projectId)}
                          </Tag>
                        </TableCell>
                      )}
                      <TableCell>
                        <span className="text-[12px] text-[#777E90]">
                          {item.issuedCount} / {item.ordersCount}
                        </span>
                      </TableCell>
                      <TableCell align="right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            className="!rounded !h-7"
                            onClick={() => {
                              selectCoPassForDetail(item.id)
                              navigateLabFlow('co-pass-detail')
                            }}
                          >
                            {isJa ? '詳細' : 'Detail'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="!rounded !h-7"
                            onClick={() => {
                              selectCoPassForEdit(item.id)
                              navigateLabFlow('co-pass-editor')
                            }}
                          >
                            {isJa ? '編集' : 'Edit'}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="!rounded !h-7"
                            onClick={() => handleToggleListing(item)}
                          >
                            {item.status === 'listed' ? 'Unlist' : item.status === 'unlisted' ? 'List' : 'Publish'}
                          </Button>
                          <IconButton
                            icon={<DeleteIcon className="w-3.5 h-3.5 text-[#777E90]" />}
                            aria-label="Delete"
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteTarget(item)}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {filteredPasses.length > PAGE_SIZE && asyncMode === 'normal' && (
            <div className="flex justify-center pt-1">
              <Pagination
                page={safePage}
                total={filteredPasses.length}
                pageSize={PAGE_SIZE}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>

        {/* Delete Policy Modal */}
        <LabModal
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title={
            deleteTarget &&
            deleteTarget.status !== 'draft' &&
            (deleteTarget.issuedCount > 0 || deleteTarget.ordersCount > 0)
              ? isJa
                ? '削除できません（Unlistのみ可能）'
                : 'Cannot Delete Published Pass'
              : isJa
                ? 'パスを削除しますか？'
                : 'Delete Pass?'
          }
          size="sm"
        >
          {deleteTarget && (
            <div className="space-y-3">
              {deleteTarget.status !== 'draft' &&
              (deleteTarget.issuedCount > 0 || deleteTarget.ordersCount > 0) ? (
                <Alert status="warning" variant="soft">
                  <AlertTitle>
                    {isJa ? 'サーバー検証により削除がブロックされました' : 'Blocked by Server Policy'}
                  </AlertTitle>
                  <AlertDescription>
                    {isJa
                      ? `保有者（${deleteTarget.issuedCount}件）または注文履歴（${deleteTarget.ordersCount}件）が存在するため削除できません。ストアから非表示にする場合は Unlist を選択してください。`
                      : `This pass has ${deleteTarget.issuedCount} holders and ${deleteTarget.ordersCount} orders. Past records must be preserved — you can Unlist it instead.`}
                  </AlertDescription>
                </Alert>
              ) : (
                <p className="m-0 text-[13px] text-[#777E90]">
                  {isJa
                    ? `「${deleteTarget.name}」を削除します。発行・注文履歴はありません。`
                    : `Remove "${deleteTarget.name}" permanently. No holders or order history exist.`}
                </p>
              )}
              <div className="flex items-center justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setDeleteTarget(null)}>
                  {isJa ? 'キャンセル' : 'Cancel'}
                </Button>
                <Button
                  variant={
                    deleteTarget.status !== 'draft' &&
                    (deleteTarget.issuedCount > 0 || deleteTarget.ordersCount > 0)
                      ? 'default'
                      : 'destructive'
                  }
                  size="sm"
                  onClick={handleConfirmDelete}
                >
                  {deleteTarget.status !== 'draft' &&
                  (deleteTarget.issuedCount > 0 || deleteTarget.ordersCount > 0)
                    ? isJa
                      ? 'Unlistに切り替える'
                      : 'Unlist Instead'
                    : isJa
                      ? '削除する'
                      : 'Confirm Delete'}
                </Button>
              </div>
            </div>
          )}
        </LabModal>

        {/* Stripe Readiness Modal for Re-List */}
        <LabModal
          isOpen={Boolean(stripeGatePass)}
          onClose={() => setStripeGatePass(null)}
          title={isJa ? 'Stripeアカウントの準備が必要です' : 'Stripe Readiness Check Failed'}
          size="sm"
        >
          <div className="space-y-3">
            <Alert status="error" variant="soft">
              <AlertTitle>
                {isJa ? '有料パスを掲載できません' : 'Cannot List Paid Pass'}
              </AlertTitle>
              <AlertDescription>
                {isJa
                  ? `「${stripeGatePass?.name}」は有料パスのため、Stripe決済が有効になるまで掲載できません。`
                  : `"${stripeGatePass?.name}" is a Paid Pass. Connect or verify Stripe payouts before listing.`}
              </AlertDescription>
            </Alert>
            <div className="flex items-center justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setStripeGatePass(null)}>
                {isJa ? '閉じる' : 'Close'}
              </Button>
              <Button
                variant="default"
                size="sm"
                className="!bg-[#36499B]"
                onClick={() => {
                  setStripeGatePass(null)
                  navigateLabFlow('co-group-settings')
                }}
              >
                {isJa ? '決済設定へ進む' : 'Go to Payment Settings'}
              </Button>
            </div>
          </div>
        </LabModal>

        {/* Group State & Async View Switcher Modal */}
        <LabModal
          isOpen={configDrawerOpen}
          onClose={() => setConfigDrawerOpen(false)}
          title={isJa ? 'グループ環境・表示状態' : 'Group Environment & List State'}
          size="sm"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="m-0 text-[13px] font-medium text-[#232323]">
                  {isJa ? '複数Project構成 (>=2)' : 'Multi-Project Mode (>=2)'}
                </p>
                <p className="m-0 text-[11.5px] text-[#777E90]">
                  {isJa ? '0〜1件のときはProjectフィルターを自動で隠します' : 'Hides Project filter & tags when 0 or 1 Project'}
                </p>
              </div>
              <Switch
                checked={group.multiProjectMode}
                onChange={(e) =>
                  updateCoPassesState((prev) => ({
                    ...prev,
                    group: { ...prev.group, multiProjectMode: e.target.checked }
                  }))
                }
              />
            </div>

            {showProjectFilter && (
              <div>
                <label className="block text-[12px] text-[#777E90] mb-1">
                  {isJa ? 'Project一覧を検索' : 'Search Project Picker'}
                </label>
                <SearchInput
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  placeholder="Filter projects..."
                  clearable
                  containerClassName="w-full"
                />
              </div>
            )}

            <Divider />

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="m-0 text-[13px] font-medium text-[#232323]">Stripe Ready</p>
                <p className="m-0 text-[11.5px] text-[#777E90]">
                  {isJa ? '有料パスのPublish/List可否を制御' : 'Controls Paid Pass Publish & Re-List gating'}
                </p>
              </div>
              <Switch
                checked={group.stripeReady}
                onChange={(e) =>
                  updateCoPassesState((prev) => ({
                    ...prev,
                    group: { ...prev.group, stripeReady: e.target.checked }
                  }))
                }
              />
            </div>

            <Divider />

            <div>
              <p className="m-0 mb-1.5 text-[12px] font-medium text-[#232323]">
                {isJa ? '一覧のAPI状態プレビュー' : 'List View State'}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {(['normal', 'loading', 'empty', 'error'] as AsyncPreviewMode[]).map((st) => (
                  <Button
                    key={st}
                    size="sm"
                    variant={asyncMode === st ? 'default' : 'outline'}
                    className={asyncMode === st ? '!bg-[#36499B]' : ''}
                    onClick={() => setAsyncMode(st)}
                  >
                    {st.toUpperCase()}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </LabModal>
      </ScalablyProjectSidebarShell>
    </div>
  )
}
export default CoPassesListFrame
