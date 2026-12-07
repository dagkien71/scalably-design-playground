import React, { useMemo, useState } from 'react'
import {
  Alert,
  Button,
  CheckBox,
  DeleteIcon,
  DigitalCardIcon,
  EditIcon,
  EmptyState,
  ExternalLinkIcon,
  IconButton,
  LikeFilledIcon,
  LikeIcon,
  LinkIcon,
  LoadingSpinner,
  OpenInNewIcon,
  Pagination,
  PlusIcon,
  Select,
  Skeleton,
  StatusBadge,
  Switch,
  UsersIcon
} from '@scalably/ui'
import {
  ScalablyProjectCard,
  ScalablyProjectSearch,
  ScalablyProjectSidebarShell,
  ScalablyProjectTabs
} from '../ScalablyProjectShell'
import { LabModal } from '../labPortal'
import { navigateLabFlow } from '../labFlowNav'
import { useLabLocale } from '../labLocale'
import { useArtboardDevice } from '../useArtboardDevice'
import { useGroupPassHubData } from '../data/useGroupPassHubData'
import {
  PASS_HUB_FRAME_IDS,
  PASS_HUB_NAV_SECTIONS,
  billingCycleLabel,
  computeAvailableInStore,
  formatJpy,
  getActiveGroup,
  getCommunityListForShell,
  getProjectsForGroup,
  getVisiblePassesForGroup,
  handleHubShellNav,
  openPassInEditor,
  serverDeletePass,
  setHubRoleMode,
  setSelectedPass,
  setSettingsSection,
  startNewPassDraft,
  switchHubGroup,
  togglePassListing,
  toggleStaleServerSimulation,
  useGroupPassHubStore,
  whoCanJoinLabel,
  type HubPassRecord,
  type PassLifecycleStatus
} from '../groupPassHubStore'

type ListViewState = 'ready' | 'loading' | 'empty' | 'error'
type StatusFilter = 'all' | PassLifecycleStatus

const PAGE_SIZE = 6

export default function GroupPassHubListFrame() {
  const state = useGroupPassHubStore()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { likedMap, likingUserId, likeError, toggleLikeUser, clearLikeError } =
    useGroupPassHubData('group-pass-hub-list')

  const activeGroup = getActiveGroup()
  const groupProjects = getProjectsForGroup(activeGroup.id)
  const visiblePasses = getVisiblePassesForGroup(activeGroup.id)
  const showProjectFilter = groupProjects.length >= 2 && state.roleMode === 'CO'

  const [statusTab, setStatusTab] = useState<StatusFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all')
  const [viewState, setViewState] = useState<ListViewState>('ready')
  const [page, setPage] = useState(1)
  const [feedbackBanner, setFeedbackBanner] = useState<{
    tone: 'info' | 'warning' | 'error' | 'success'
    title: string
    needsStripe?: boolean
  } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<HubPassRecord | null>(null)
  const [deleteBlockedReason, setDeleteBlockedReason] = useState<string | null>(null)

  const projectNameMap = useMemo(() => {
    const map = new Map<string, string>()
    for (const proj of groupProjects) {
      map.set(proj.id, proj.isDefault ? (isJa ? '標準プロジェクト' : 'Default') : proj.name)
    }
    return map
  }, [groupProjects, isJa])

  const projectFilterOptions = useMemo(() => {
    const opts = [
      {
        value: 'all',
        label: isJa
          ? `すべて (${groupProjects.length}件 + 未紐付)`
          : `All Projects (${groupProjects.length} + Unlinked)`
      }
    ]
    for (const p of groupProjects) {
      opts.push({
        value: p.id,
        label: p.isDefault ? (isJa ? `${p.name} (既定)` : `${p.name} (Default)`) : p.name
      })
    }
    return opts
  }, [groupProjects, isJa])

  const filteredPasses = useMemo(() => {
    if (viewState !== 'ready') return []
    const q = searchQuery.trim().toLowerCase()
    return visiblePasses.filter((pass) => {
      if (statusTab !== 'all' && pass.status !== statusTab) return false
      if (showProjectFilter && selectedProjectId !== 'all' && pass.projectId !== selectedProjectId) {
        return false
      }
      if (q) {
        const projLabel = pass.projectId ? (projectNameMap.get(pass.projectId) ?? '') : ''
        const hit =
          pass.name.toLowerCase().includes(q) ||
          projLabel.toLowerCase().includes(q) ||
          pass.id.toLowerCase().includes(q)
        if (!hit) return false
      }
      return true
    })
  }, [visiblePasses, statusTab, showProjectFilter, selectedProjectId, searchQuery, projectNameMap, viewState])

  const totalPages = Math.max(1, Math.ceil(filteredPasses.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pagedPasses = filteredPasses.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const counts = useMemo(() => {
    return {
      all: visiblePasses.length,
      listed: visiblePasses.filter((p) => p.status === 'listed').length,
      unlisted: visiblePasses.filter((p) => p.status === 'unlisted').length,
      draft: visiblePasses.filter((p) => p.status === 'draft').length
    }
  }, [visiblePasses])

  const handleGroupSwitch = (nextGroupId: string) => {
    switchHubGroup(nextGroupId)
    setSelectedProjectId('all')
    setStatusTab('all')
    setPage(1)
    setFeedbackBanner(null)
  }

  const handleCreatePass = () => {
    startNewPassDraft()
    navigateLabFlow(PASS_HUB_FRAME_IDS.editor)
  }

  const handleOpenDetail = (pass: HubPassRecord) => {
    setSelectedPass(pass.id)
    navigateLabFlow(PASS_HUB_FRAME_IDS.detail)
  }

  const handleOpenEdit = (pass: HubPassRecord) => {
    openPassInEditor(pass.id)
    navigateLabFlow(PASS_HUB_FRAME_IDS.editor)
  }

  const handleToggleList = (pass: HubPassRecord) => {
    const res = togglePassListing(pass.id, isJa)
    if (!res.ok) {
      setFeedbackBanner({
        tone: 'error',
        title: res.reason ?? (isJa ? '更新に失敗しました。' : 'Unable to update Pass status.'),
        needsStripe: res.needsStripe
      })
      return
    }
    setFeedbackBanner({
      tone: 'success',
      title:
        pass.status === 'listed'
          ? isJa
            ? `「${pass.name}」を非公開 (Unlisted) に変更しました。`
            : `“${pass.name}” moved to Unlisted.`
          : isJa
            ? `「${pass.name}」をストア掲載 (Listed) にしました。`
            : `“${pass.name}” is now Listed.`
    })
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return
    const res = serverDeletePass(deleteTarget.id, isJa)
    if (!res.ok) {
      setDeleteBlockedReason(res.reason ?? (isJa ? '削除できません。' : 'Delete blocked by server.'))
      return
    }
    const deletedName = deleteTarget.name
    setDeleteTarget(null)
    setDeleteBlockedReason(null)
    setFeedbackBanner({
      tone: 'success',
      title: isJa ? `「${deletedName}」を削除しました。` : `Deleted “${deletedName}”.`
    })
  }

  const renderStatusBadge = (pass: HubPassRecord) => {
    if (pass.status === 'draft') {
      return (
        <StatusBadge status="info" variant="soft" size="sm">
          {isJa ? '下書き (Draft)' : 'Draft'}
        </StatusBadge>
      )
    }
    if (pass.status === 'unlisted') {
      return (
        <StatusBadge status="inactive" variant="soft" size="sm">
          {isJa ? '非公開 (Unlisted)' : 'Unlisted'}
        </StatusBadge>
      )
    }
    if (pass.whoCanJoin === 'private') {
      return (
        <StatusBadge status="warning" variant="soft" size="sm">
          {isJa ? '公開中・招待限定' : 'Listed · Private Link'}
        </StatusBadge>
      )
    }
    return (
      <StatusBadge status="success" variant="soft" size="sm">
        {isJa ? '公開中 (Listed)' : 'Listed'}
      </StatusBadge>
    )
  }

  return (
    <div ref={containerRef} className="w-full min-h-screen bg-[#F8FAFF] text-[#232323]">
      <ScalablyProjectSidebarShell
        activeNavKey="passes"
        sections={PASS_HUB_NAV_SECTIONS}
        onSelectNav={(item) => handleHubShellNav(item, (id) => navigateLabFlow(id))}
        communities={getCommunityListForShell()}
        activeCommunityId={activeGroup.id}
        onSelectCommunity={(c) => handleGroupSwitch(c.id)}
        title={isJa ? 'パス管理 (Group Passes)' : 'Group Passes'}
        subtitle={
          state.roleMode === 'CO'
            ? isJa
              ? `${activeGroup.name} の全パス（下書き・公開・非公開）を一括管理`
              : `Flat list of all Draft, Listed, and Unlisted Passes in ${activeGroup.name}`
            : isJa
              ? `CL権限: 担当プロジェクトのパスのみ表示中`
              : `CL Scope: restricted to assigned Project only`
        }
        headerRight={
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <div className="inline-flex items-center gap-1 rounded-md border border-[#E6E8EC] bg-white p-0.5">
              <Button
                variant={state.roleMode === 'CO' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setHubRoleMode('CO')}
              >
                CO
              </Button>
              <Button
                variant={state.roleMode === 'CL' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setHubRoleMode('CL')}
              >
                CL
              </Button>
            </div>
            <div data-figma-component="Scalably / Button / Primary" className="shrink-0">
              <Button
                variant="default"
                size="md"
                leftIcon={<PlusIcon className="w-4 h-4" />}
                onClick={handleCreatePass}
              >
                {isJa ? '新規パス作成' : 'Create Pass'}
              </Button>
            </div>
          </div>
        }
      >
        {/* Group policy summary & QA state strip */}
        <ScalablyProjectCard className="!shadow-none" contentClassName={isMobile ? '!px-2.5 !py-2.5' : '!px-4 !py-3'}>
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2 min-w-0 text-[12px] text-[#777E90]">
              <span className="font-medium text-[#232323]">
                {activeGroup.name}
              </span>
              <span className="text-[#E6E8EC]">|</span>
              <span>
                {isJa ? `プロジェクト: ${groupProjects.length}` : `Projects: ${groupProjects.length}`}
                {!showProjectFilter && state.roleMode === 'CO' && (
                  <span className="ml-1 text-[#777E90]">
                    {isJa ? '(0/1件のため絞込非表示)' : '(filter hidden at 0/1)'}
                  </span>
                )}
              </span>
              <span className="text-[#E6E8EC]">|</span>
              <span>
                Stripe:{' '}
                <strong className={activeGroup.stripeReady ? 'font-medium text-[#067647]' : 'font-medium text-[#B42318]'}>
                  {activeGroup.stripeReady ? (isJa ? '接続済' : 'Ready') : isJa ? '未設定' : 'Not Connected'}
                </strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              {(['ready', 'loading', 'empty', 'error'] as ListViewState[]).map((st) => (
                <Button
                  key={st}
                  size="sm"
                  variant={viewState === st ? 'secondary' : 'outline'}
                  onClick={() => setViewState(st)}
                >
                  {st === 'ready'
                    ? isJa ? '通常' : 'Live'
                    : st === 'loading'
                      ? 'Loading'
                      : st === 'empty'
                        ? 'Empty'
                        : 'Error'}
                </Button>
              ))}
            </div>
          </div>
        </ScalablyProjectCard>

        {likeError && (
          <Alert
            status="error"
            variant="soft"
            title={likeError}
            onClose={clearLikeError}
          />
        )}

        {feedbackBanner && (
          <Alert
            status={feedbackBanner.tone}
            variant="soft"
            title={feedbackBanner.title}
            action={
              feedbackBanner.needsStripe ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSettingsSection('payment')
                    navigateLabFlow(PASS_HUB_FRAME_IDS.settings)
                  }}
                >
                  {isJa ? 'Stripe設定へ' : 'Stripe Setup'}
                </Button>
              ) : undefined
            }
          />
        )}

        {/* Filter toolbar: Tabs + Search + >=2 Project picker */}
        <ScalablyProjectCard className="!shadow-none" contentClassName={isMobile ? '!px-2.5 !py-2.5 space-y-2.5' : '!px-4 !py-3 space-y-3'}>
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            {isMobile ? (
              <div className="flex flex-wrap items-center gap-1.5 w-full min-w-0">
                {[
                  { key: 'all', label: isJa ? 'すべて' : 'All', badge: counts.all },
                  { key: 'listed', label: isJa ? '公開中' : 'Listed', badge: counts.listed },
                  { key: 'unlisted', label: isJa ? '非公開' : 'Unlisted', badge: counts.unlisted },
                  { key: 'draft', label: isJa ? '下書き' : 'Draft', badge: counts.draft }
                ].map((t) => (
                  <Button
                    key={t.key}
                    size="sm"
                    variant={statusTab === t.key ? 'default' : 'outline'}
                    onClick={() => {
                      setStatusTab(t.key as StatusFilter)
                      setPage(1)
                    }}
                  >
                    {`${t.label} (${t.badge})`}
                  </Button>
                ))}
              </div>
            ) : (
              <ScalablyProjectTabs
                activeKey={statusTab}
                onChange={(key) => {
                  setStatusTab(key as StatusFilter)
                  setPage(1)
                }}
                tabs={[
                  { key: 'all', label: isJa ? 'すべて' : 'All', badge: counts.all },
                  { key: 'listed', label: isJa ? '公開中' : 'Listed', badge: counts.listed },
                  { key: 'unlisted', label: isJa ? '非公開' : 'Unlisted', badge: counts.unlisted },
                  { key: 'draft', label: isJa ? '下書き' : 'Draft', badge: counts.draft }
                ]}
              />
            )}
          </div>

          <div
            className={
              isMobile
                ? 'flex flex-col gap-2 min-w-0'
                : 'flex flex-wrap items-center gap-2.5 min-w-0'
            }
          >
            <div data-figma-component="Scalably / Search / Field" className={isMobile ? 'w-full min-w-0' : 'flex-1 min-w-[220px]'}>
              <ScalablyProjectSearch
                value={searchQuery}
                onChange={(v) => {
                  setSearchQuery(v)
                  setPage(1)
                }}
                placeholder={isJa ? 'パス名・プロジェクト名で検索...' : 'Search Pass name or Project...'}
              />
            </div>

            {showProjectFilter && (
              <div className={isMobile ? 'w-full min-w-0' : 'w-[280px] shrink-0'}>
                <Select
                  searchable
                  clearable
                  size="md"
                  options={projectFilterOptions}
                  value={selectedProjectId}
                  onChange={(val) => {
                    const nextVal = typeof val === 'string' && val ? val : 'all'
                    setSelectedProjectId(nextVal)
                    setPage(1)
                  }}
                  placeholder={isJa ? 'プロジェクトで絞り込み' : 'Filter by Project'}
                />
              </div>
            )}
          </div>
        </ScalablyProjectCard>

        {/* 4 State Body */}
        {viewState === 'loading' && (
          <ScalablyProjectCard contentClassName={isMobile ? '!px-2.5 !py-3 space-y-3' : '!p-4 space-y-3'}>
            <div className="flex items-center gap-2 text-[13px] text-[#777E90]">
              <LoadingSpinner size={16} />
              <span>{isJa ? 'グループのパス一覧を読み込んでいます...' : 'Loading Group Passes...'}</span>
            </div>
            <Skeleton className="h-14 w-full rounded-md" />
            <Skeleton className="h-14 w-full rounded-md" />
            <Skeleton className="h-14 w-full rounded-md" />
          </ScalablyProjectCard>
        )}

        {viewState === 'error' && (
          <ScalablyProjectCard contentClassName={isMobile ? '!px-2.5 !py-4' : '!p-6'}>
            <Alert
              status="error"
              variant="soft"
              title={isJa ? 'パス一覧を取得できませんでした' : 'Unable to load Group Passes'}
              description={
                isJa
                  ? 'ネットワークまたは権限確認でエラーが発生しました。再試行してください。'
                  : 'A temporary API error interrupted loading Passes for this Group.'
              }
              action={
                <Button variant="default" size="sm" onClick={() => setViewState('ready')}>
                  {isJa ? '再試行' : 'Retry'}
                </Button>
              }
            />
          </ScalablyProjectCard>
        )}

        {(viewState === 'empty' || (viewState === 'ready' && pagedPasses.length === 0)) && (
          <ScalablyProjectCard contentClassName={isMobile ? '!px-2.5 !py-6' : '!p-8'}>
            <EmptyState
              preset={searchQuery ? 'search' : 'empty'}
              title={
                searchQuery
                  ? isJa ? '一致するパスが見つかりません' : 'No matching Passes'
                  : isJa ? 'まだパスがありません' : 'No Passes in this Group yet'
              }
              description={
                isJa
                  ? 'プロジェクトを作成せずに、そのままグループ最初のパスを作成できます。'
                  : 'Create your first Pass directly at the Group level without configuring a Project first.'
              }
              action={
                <Button variant="default" size="md" leftIcon={<PlusIcon className="w-4 h-4" />} onClick={handleCreatePass}>
                  {isJa ? '最初のパスを作成' : 'Create First Pass'}
                </Button>
              }
            />
          </ScalablyProjectCard>
        )}

        {viewState === 'ready' && pagedPasses.length > 0 && (
          <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
            {pagedPasses.map((pass) => {
              const availability = computeAvailableInStore(pass)
              const projName = pass.projectId ? projectNameMap.get(pass.projectId) : null
              const canDeleteClientHint = pass.status === 'draft' || (pass.issuedCount === 0 && pass.orderCount === 0)

              return (
                <div
                  key={pass.id}
                  data-figma-component="Scalably / Card / Item"
                  className={isMobile ? 'px-2.5 py-2.5 min-w-0' : 'px-4 py-3.5 min-w-0'}
                >
                  <div
                    className={
                      isMobile
                        ? 'flex flex-col gap-2.5 min-w-0'
                        : 'flex items-center justify-between gap-4 min-w-0'
                    }
                  >
                    {/* Left identity */}
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <div className="w-12 h-14 rounded-md border border-[#E6E8EC] bg-[#F8FAFF] overflow-hidden shrink-0 flex items-center justify-center">
                        {pass.coverImage ? (
                          <img src={pass.coverImage} alt={pass.name} className="w-full h-full object-cover" />
                        ) : (
                          <DigitalCardIcon className="w-5 h-5 text-[#777E90]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span className="text-[14px] font-medium text-[#232323] truncate max-w-full">
                            {pass.name}
                          </span>
                          {renderStatusBadge(pass)}
                          {showProjectFilter && projName && (
                            <StatusBadge status="inactive" variant="outline" size="sm">
                              {projName}
                            </StatusBadge>
                          )}
                          {showProjectFilter && !pass.projectId && (
                            <StatusBadge status="inactive" variant="soft" size="sm">
                              {isJa ? '旧パス(未紐付)' : 'Legacy · No Project'}
                            </StatusBadge>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#777E90] min-w-0">
                          <span className="font-medium text-[#232323]">
                            {formatJpy(pass.priceJpy, isJa)}
                          </span>
                          {pass.pricingMode === 'paid' && (
                            <span>{billingCycleLabel(pass.billingCycle, isJa)}</span>
                          )}
                          <span>{whoCanJoinLabel(pass.whoCanJoin, isJa)}</span>
                          <span className="inline-flex items-center gap-1">
                            <UsersIcon className="w-3.5 h-3.5 text-[#777E90]" />
                            {isJa ? `発行 ${pass.issuedCount}` : `Issued ${pass.issuedCount}`}
                          </span>
                          <span>
                            {availability.mode === 'legacy'
                              ? isJa
                                ? `旧販売上限残 ${availability.remaining}/${availability.limit}`
                                : `Legacy cap: ${availability.remaining}/${availability.limit} left`
                              : availability.mode === 'max_supply'
                                ? isJa
                                  ? `残 ${availability.remaining}/${availability.limit}`
                                  : `Store left: ${availability.remaining}/${availability.limit}`
                                : isJa
                                  ? '上限なし'
                                  : 'Unlimited'}
                          </span>
                        </div>

                        {pass.whoCanJoin === 'private' && (
                          <div className="inline-flex items-center gap-1 text-[11px] text-[#777E90]">
                            <LinkIcon className="w-3 h-3 shrink-0" />
                            <span>
                              {isJa
                                ? 'ストア非表示・招待リンク経由のみ参加可'
                                : 'Excluded from Store — join via invite link only'}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right actions */}
                    <div
                      className={
                        isMobile
                          ? 'flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#E6E8EC] min-w-0'
                          : isTablet
                            ? 'flex flex-wrap items-center justify-end gap-1.5 shrink-0'
                            : 'flex items-center gap-1.5 shrink-0'
                      }
                    >
                      {(() => {
                        const targetUserId = pass.creatorUserId ?? (100 + (pass.id.charCodeAt(pass.id.length - 1) || 1))
                        const isLiked = Boolean(likedMap[targetUserId])
                        return (
                          <IconButton
                            icon={
                              isLiked ? (
                                <LikeFilledIcon className="w-3.5 h-3.5 text-[#36499B]" />
                              ) : (
                                <LikeIcon className="w-3.5 h-3.5 text-[#777E90]" />
                              )
                            }
                            aria-label={isJa ? 'いいね' : 'Like'}
                            variant="outline"
                            size="sm"
                            disabled={likingUserId === targetUserId}
                            onClick={() => void toggleLikeUser(targetUserId)}
                            className={
                              isLiked ? '!border-[#36499B] !bg-[#EEF2FF]' : '!border-[#E6E8EC]'
                            }
                          />
                        )
                      })()}

                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<OpenInNewIcon className="w-3.5 h-3.5" />}
                        onClick={() => handleOpenDetail(pass)}
                      >
                        {isJa ? '詳細' : 'Detail'}
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<EditIcon className="w-3.5 h-3.5" />}
                        onClick={() => handleOpenEdit(pass)}
                      >
                        {isJa ? '編集' : 'Edit'}
                      </Button>

                      {pass.status !== 'draft' && (
                        <Button
                          size="sm"
                          variant={pass.status === 'listed' ? 'secondary' : 'outline'}
                          onClick={() => handleToggleList(pass)}
                        >
                          {pass.status === 'listed'
                            ? isJa ? '非公開にする' : 'Unlist'
                            : isJa ? '公開する' : 'List'}
                        </Button>
                      )}

                      {canDeleteClientHint ? (
                        <IconButton
                          variant="ghost"
                          size="sm"
                          aria-label={isJa ? '削除' : 'Delete Pass'}
                          icon={<DeleteIcon className="w-4 h-4 text-[#B42318]" />}
                          onClick={() => {
                            setDeleteBlockedReason(null)
                            setDeleteTarget(pass)
                          }}
                        />
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setDeleteBlockedReason(null)
                            setDeleteTarget(pass)
                          }}
                        >
                          {isJa ? '削除制限' : 'Delete Policy'}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {viewState === 'ready' && totalPages > 1 && (
          <div className="flex justify-center pt-1">
            <Pagination
              total={filteredPasses.length}
              pageSize={PAGE_SIZE}
              page={safePage}
              onPageChange={setPage}
              showInfo
            />
          </div>
        )}

        {/* Delete & Server Policy Modal */}
        <LabModal
          isOpen={Boolean(deleteTarget)}
          onClose={() => {
            setDeleteTarget(null)
            setDeleteBlockedReason(null)
          }}
          title={isJa ? 'パスの削除確認' : 'Delete Pass'}
          size="sm"
        >
          {deleteTarget && (
            <div className="space-y-3">
              <p className="text-[13px] text-[#232323] leading-relaxed">
                {isJa
                  ? `パス「${deleteTarget.name}」の削除を実行しますか？`
                  : `Confirm deleting “${deleteTarget.name}”?`}
              </p>

              {(deleteTarget.status !== 'draft' && (deleteTarget.issuedCount > 0 || deleteTarget.orderCount > 0)) && !deleteBlockedReason && (
                <Alert
                  status="warning"
                  variant="soft"
                  title={
                    isJa
                      ? `発行済み (${deleteTarget.issuedCount}) または注文履歴 (${deleteTarget.orderCount}) があるため削除できません。`
                      : `Cannot delete: ${deleteTarget.issuedCount} holder(s) and ${deleteTarget.orderCount} order(s) exist.`
                  }
                  description={
                    isJa
                      ? '既存購入者の記録を保持するため「非公開 (Unlist)」に切り替えてください。'
                      : 'Please use Unlist instead to preserve purchase and issuance records.'
                  }
                />
              )}

              {deleteBlockedReason && (
                <Alert status="error" variant="soft" title={deleteBlockedReason} />
              )}

              <div className="rounded-md border border-[#E6E8EC] bg-[#F8FAFF] px-3 py-2">
                <CheckBox
                  checked={state.staleLockSimulation}
                  onChange={(e) => toggleStaleServerSimulation(e.target.checked)}
                  label={
                    isJa
                      ? 'サーバー再検証シミュレーション（画面読込後に新規取得が発生した場合）'
                      : 'Simulate concurrent holder/order caught on server re-check'
                  }
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#E6E8EC]">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setDeleteTarget(null)
                    setDeleteBlockedReason(null)
                  }}
                >
                  {isJa ? 'キャンセル' : 'Cancel'}
                </Button>

                {deleteTarget.status === 'listed' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      handleToggleList(deleteTarget)
                      setDeleteTarget(null)
                      setDeleteBlockedReason(null)
                    }}
                  >
                    {isJa ? '代わりに非公開 (Unlist)' : 'Unlist Instead'}
                  </Button>
                )}

                <Button variant="destructive" size="sm" onClick={handleConfirmDelete}>
                  {isJa ? 'サーバー確認して削除' : 'Verify & Delete'}
                </Button>
              </div>
            </div>
          )}
        </LabModal>
      </ScalablyProjectSidebarShell>
    </div>
  )
}
