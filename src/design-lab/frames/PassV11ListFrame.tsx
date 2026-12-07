import React, { useMemo, useState } from 'react'
import {
  Alert,
  Button,
  DeleteIcon,
  DigitalCardIcon,
  EditIcon,
  EmptyState,
  IconButton,
  LoadingSpinner,
  OpenInNewIcon,
  PlusIcon,
  Select,
  Skeleton,
  StatusBadge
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
import {
  V11_FRAME_IDS,
  V11_NAV_SECTIONS,
  deleteV11Pass,
  formatJpyInteger,
  getV11ActiveGroup,
  getV11Communities,
  getV11Passes,
  getV11Projects,
  handleV11SidebarNav,
  openV11EditPass,
  selectV11Pass,
  setV11Role,
  setV11SettingsKey,
  startV11NewPass,
  switchV11Group,
  toggleV11Listing,
  usePassV11Store,
  type V11PassRecord,
  type V11PassStatus
} from '../passV11Store'

type PanelMode = 'ready' | 'loading' | 'empty_group' | 'error'
type FilterTab = 'all' | V11PassStatus

export default function PassV11ListFrame() {
  const state = usePassV11Store()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { containerRef, isMobile, isTablet } = useArtboardDevice()

  const group = getV11ActiveGroup()
  const projects = getV11Projects(group.id)
  const passes = getV11Passes(group.id)
  const hasMultiProjects = projects.length >= 2 && state.role === 'CO'

  const [tab, setTab] = useState<FilterTab>('all')
  const [query, setQuery] = useState('')
  const [projectFilter, setProjectFilter] = useState<string>('all')
  const [panelMode, setPanelMode] = useState<PanelMode>('ready')
  const [notice, setNotice] = useState<{
    tone: 'error' | 'success' | 'warning' | 'info'
    text: string
    showStripeCta?: boolean
  } | null>(null)
  const [deleteCandidate, setDeleteCandidate] = useState<V11PassRecord | null>(null)
  const [deleteBlockMsg, setDeleteBlockMsg] = useState<string | null>(null)

  const projectNames = useMemo(() => {
    const m = new Map<string, string>()
    for (const p of projects) m.set(p.id, p.name)
    return m
  }, [projects])

  const projectOptions = useMemo(() => {
    return [
      { value: 'all', label: isJa ? 'すべてのプロジェクト' : 'All Projects' },
      ...projects.map((p) => ({ value: p.id, label: p.name }))
    ]
  }, [projects, isJa])

  const filtered = useMemo(() => {
    if (panelMode !== 'ready') return []
    const q = query.trim().toLowerCase()
    return passes.filter((item) => {
      if (tab !== 'all' && item.status !== tab) return false
      if (hasMultiProjects && projectFilter !== 'all' && item.projectId !== projectFilter) return false
      if (q) {
        const pLabel = hasMultiProjects && item.projectId ? (projectNames.get(item.projectId) ?? '') : ''
        if (!item.name.toLowerCase().includes(q) && !pLabel.toLowerCase().includes(q)) return false
      }
      return true
    })
  }, [panelMode, passes, tab, hasMultiProjects, projectFilter, query, projectNames])

  const tabCounts = useMemo(
    () => ({
      all: passes.length,
      draft: passes.filter((p) => p.status === 'draft').length,
      listed: passes.filter((p) => p.status === 'listed').length,
      unlisted: passes.filter((p) => p.status === 'unlisted').length
    }),
    [passes]
  )

  const resetFilters = () => {
    setTab('all')
    setQuery('')
    setProjectFilter('all')
    setPanelMode('ready')
  }

  const handleCreateNew = () => {
    startV11NewPass()
    navigateLabFlow(V11_FRAME_IDS.editor)
  }

  const handleToggleListing = (item: V11PassRecord) => {
    const res = toggleV11Listing(item.id, isJa)
    if (!res.ok) {
      setNotice({
        tone: 'error',
        text: res.reason ?? (isJa ? '更新できませんでした。' : 'Could not update listing.'),
        showStripeCta: res.needsStripe
      })
      return
    }
    setNotice({
      tone: 'success',
      text:
        item.status === 'listed'
          ? isJa ? `「${item.name}」を Unlisted に変更しました。` : `Moved “${item.name}” to Unlisted.`
          : isJa ? `「${item.name}」を Listed に変更しました。` : `Listed “${item.name}” on Store.`
    })
  }

  const confirmDelete = () => {
    if (!deleteCandidate) return
    const res = deleteV11Pass(deleteCandidate.id, isJa)
    if (!res.ok) {
      setDeleteBlockMsg(res.reason ?? (isJa ? '削除できません。' : 'Cannot delete this Pass.'))
      return
    }
    const deletedTitle = deleteCandidate.name
    setDeleteCandidate(null)
    setDeleteBlockMsg(null)
    setNotice({
      tone: 'success',
      text: isJa ? `「${deletedTitle}」を削除しました。` : `Deleted “${deletedTitle}”.`
    })
  }

  const renderBadge = (item: V11PassRecord) => {
    if (item.status === 'draft') {
      return (
        <StatusBadge status="info" variant="soft" size="sm">
          Draft
        </StatusBadge>
      )
    }
    if (item.status === 'unlisted') {
      return (
        <StatusBadge status="inactive" variant="soft" size="sm">
          Unlisted
        </StatusBadge>
      )
    }
    return (
      <StatusBadge status="success" variant="soft" size="sm">
        {item.whoCanJoin === 'private' ? (isJa ? 'Listed · 招待限定' : 'Listed · Private') : 'Listed'}
      </StatusBadge>
    )
  }

  return (
    <div ref={containerRef} className="w-full min-h-screen bg-[#F8FAFF] text-[#232323]">
      <ScalablyProjectSidebarShell
        activeNavKey="passes"
        sections={V11_NAV_SECTIONS}
        onSelectNav={(nav) => handleV11SidebarNav(nav, (id) => navigateLabFlow(id))}
        communities={getV11Communities()}
        activeCommunityId={group.id}
        onSelectCommunity={(c) => {
          switchV11Group(c.id)
          resetFilters()
          setNotice(null)
        }}
        title={isJa ? 'Passes（グループ管理）' : 'Passes'}
        subtitle={
          state.role === 'CO'
            ? isJa
              ? `${group.name} の全パスを1つの一覧で管理します`
              : `Flat list of all Passes in ${group.name}`
            : isJa
              ? 'CL権限: 担当範囲のみ表示中'
              : 'CL View: scoped to assigned area'
        }
        headerRight={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-md border border-[#E6E8EC] bg-white p-0.5">
              <Button size="sm" variant={state.role === 'CO' ? 'default' : 'ghost'} onClick={() => setV11Role('CO')}>
                CO
              </Button>
              <Button size="sm" variant={state.role === 'CL' ? 'default' : 'ghost'} onClick={() => setV11Role('CL')}>
                CL
              </Button>
            </div>
            <div data-figma-component="Scalably / Button / Primary">
              <Button
                variant="default"
                size="md"
                leftIcon={<PlusIcon className="w-4 h-4" />}
                onClick={handleCreateNew}
              >
                {isJa ? '新規パス作成' : 'Create Pass'}
              </Button>
            </div>
          </div>
        }
      >
        {/* QA Viewport / Scenario Bar */}
        <ScalablyProjectCard className="!shadow-none" contentClassName={isMobile ? '!px-2.5 !py-2' : '!px-4 !py-2.5'}>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
            <div className="flex flex-wrap items-center gap-2 text-[#777E90] min-w-0">
              <span className="font-medium text-[#232323] truncate">{group.name}</span>
              <span className="text-[#E6E8EC]">|</span>
              <span>
                Stripe:{' '}
                <strong className={group.stripeConnected ? 'font-medium text-[#067647]' : 'font-medium text-[#B42318]'}>
                  {group.stripeConnected ? 'Connected' : 'Not Connected'}
                </strong>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {([
                { key: 'ready', label: 'Success' },
                { key: 'loading', label: 'Loading' },
                { key: 'empty_group', label: 'Empty' },
                { key: 'error', label: 'Error' }
              ] as const).map((mode) => (
                <Button
                  key={mode.key}
                  size="sm"
                  variant={panelMode === mode.key ? 'secondary' : 'outline'}
                  onClick={() => setPanelMode(mode.key)}
                >
                  {mode.label}
                </Button>
              ))}
            </div>
          </div>
        </ScalablyProjectCard>

        {notice && (
          <Alert
            status={notice.tone}
            variant="soft"
            title={notice.text}
            action={
              notice.showStripeCta ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setV11SettingsKey('channels')
                    navigateLabFlow(V11_FRAME_IDS.settings)
                  }}
                >
                  {isJa ? 'Stripe設定へ' : 'Go to Stripe Setup'}
                </Button>
              ) : undefined
            }
          />
        )}

        {/* Filter Bar: Draft / Listed / Unlisted (No Blockchain, No Gift) + Search + Conditional >=2 Project picker */}
        <ScalablyProjectCard contentClassName={isMobile ? '!px-2.5 !py-2.5 space-y-2.5' : '!px-4 !py-3 space-y-3'}>
          {isMobile ? (
            <div className="flex flex-wrap items-center gap-1.5 w-full min-w-0">
              {([
                { key: 'all', label: isJa ? 'すべて' : 'All', count: tabCounts.all },
                { key: 'draft', label: 'Draft', count: tabCounts.draft },
                { key: 'listed', label: 'Listed', count: tabCounts.listed },
                { key: 'unlisted', label: 'Unlisted', count: tabCounts.unlisted }
              ] as const).map((t) => (
                <Button
                  key={t.key}
                  size="sm"
                  variant={tab === t.key ? 'default' : 'outline'}
                  onClick={() => setTab(t.key)}
                >
                  {`${t.label} (${t.count})`}
                </Button>
              ))}
            </div>
          ) : (
            <ScalablyProjectTabs
              activeKey={tab}
              onChange={(k) => setTab(k as FilterTab)}
              tabs={[
                { key: 'all', label: isJa ? 'すべて' : 'All', badge: tabCounts.all },
                { key: 'draft', label: 'Draft', badge: tabCounts.draft },
                { key: 'listed', label: 'Listed', badge: tabCounts.listed },
                { key: 'unlisted', label: 'Unlisted', badge: tabCounts.unlisted }
              ]}
            />
          )}

          <div className={isMobile ? 'flex flex-col gap-2 min-w-0' : 'flex flex-wrap items-center gap-2.5 min-w-0'}>
            <div data-figma-component="Scalably / Search / Field" className={isMobile ? 'w-full min-w-0' : 'flex-1 min-w-[220px]'}>
              <ScalablyProjectSearch
                value={query}
                onChange={setQuery}
                placeholder={isJa ? 'パス名で検索...' : 'Search Passes...'}
              />
            </div>
            {hasMultiProjects && (
              <div className={isMobile ? 'w-full min-w-0' : 'w-[260px] shrink-0'}>
                <Select
                  searchable
                  size="md"
                  options={projectOptions}
                  value={projectFilter}
                  onChange={(v) => setProjectFilter(typeof v === 'string' && v ? v : 'all')}
                />
              </div>
            )}
          </div>
        </ScalablyProjectCard>

        {/* Loading State */}
        {panelMode === 'loading' && (
          <ScalablyProjectCard contentClassName={isMobile ? '!px-2.5 !py-3 space-y-3' : '!p-4 space-y-3'}>
            <div className="flex items-center gap-2 text-[13px] text-[#777E90]">
              <LoadingSpinner size={16} />
              <span>{isJa ? 'パス一覧を読み込んでいます...' : 'Loading Passes...'}</span>
            </div>
            <Skeleton className="h-14 w-full rounded-md" />
            <Skeleton className="h-14 w-full rounded-md" />
            <Skeleton className="h-14 w-full rounded-md" />
          </ScalablyProjectCard>
        )}

        {/* Error State */}
        {panelMode === 'error' && (
          <ScalablyProjectCard contentClassName={isMobile ? '!px-2.5 !py-4' : '!p-6'}>
            <Alert
              status="error"
              variant="soft"
              title={isJa ? 'ネットワークまたはシステムエラーが発生しました' : 'Unable to load Passes'}
              description={
                isJa
                  ? '入力済みまたは既存の情報は保持されています。再試行してください。'
                  : 'A temporary network error occurred while fetching Group Passes.'
              }
              action={
                <Button variant="default" size="sm" onClick={() => setPanelMode('ready')}>
                  {isJa ? '再試行' : 'Retry'}
                </Button>
              }
            />
          </ScalablyProjectCard>
        )}

        {/* Empty State (4 elements FEAT-001 when 0 passes, OR Empty Filter Result) */}
        {(panelMode === 'empty_group' || (panelMode === 'ready' && filtered.length === 0)) && (
          <ScalablyProjectCard contentClassName={isMobile ? '!px-2.5 !py-6' : '!p-8'}>
            <EmptyState
              preset={panelMode === 'ready' && (query || tab !== 'all' || projectFilter !== 'all') ? 'search' : 'empty'}
              title={
                panelMode === 'ready' && (query || tab !== 'all' || projectFilter !== 'all')
                  ? isJa ? '一致するPassが見つかりません' : 'Không tìm thấy Pass phù hợp'
                  : isJa ? 'まだパスが作成されていません' : 'No Passes created yet'
              }
              description={
                panelMode === 'ready' && (query || tab !== 'all' || projectFilter !== 'all')
                  ? isJa ? '検索条件またはステータスフィルターをリセットしてください。' : 'Try clearing active search keywords or status filters.'
                  : isJa
                    ? '1画面のシンプル設定で最初のメンバーパスを作成し、公開・共有できます。'
                    : 'Create your first Pass in one streamlined screen and publish directly to your Group.'
              }
              action={
                panelMode === 'ready' && (query || tab !== 'all' || projectFilter !== 'all') ? (
                  <Button variant="outline" size="md" onClick={resetFilters}>
                    {isJa ? 'フィルターをクリア' : 'Xóa bộ lọc'}
                  </Button>
                ) : (
                  <Button variant="default" size="md" leftIcon={<PlusIcon className="w-4 h-4" />} onClick={handleCreateNew}>
                    {isJa ? 'パスを作成' : 'Create Pass'}
                  </Button>
                )
              }
            />
          </ScalablyProjectCard>
        )}

        {/* Success Flat List */}
        {panelMode === 'ready' && filtered.length > 0 && (
          <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
            {filtered.map((item) => {
              const pName = hasMultiProjects && item.projectId ? projectNames.get(item.projectId) : null
              const supplyText =
                item.maxSupply !== null
                  ? `${item.issuedCount} / ${item.maxSupply}`
                  : `${item.issuedCount} / ${isJa ? '無制限' : 'No limit'}`

              return (
                <div
                  key={item.id}
                  data-figma-component="Scalably / Card / Item"
                  className={isMobile ? 'px-2.5 py-2.5 min-w-0' : 'px-4 py-3.5 min-w-0'}
                >
                  <div className={isMobile ? 'flex flex-col gap-2.5 min-w-0' : 'flex items-center justify-between gap-4 min-w-0'}>
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <div className="w-12 h-14 rounded-md border border-[#E6E8EC] bg-[#F8FAFF] overflow-hidden shrink-0 flex items-center justify-center">
                        {item.coverImage ? (
                          <img src={item.coverImage} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <DigitalCardIcon className="w-5 h-5 text-[#777E90]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span className="text-[14px] font-medium text-[#232323] truncate max-w-full">
                            {item.name}
                          </span>
                          {renderBadge(item)}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12px] text-[#777E90] min-w-0">
                          <span className="font-medium text-[#232323]">{formatJpyInteger(item.priceJpy, isJa)}</span>
                          <span>
                            {isJa ? `発行: ${supplyText}` : `Issued / Max Supply: ${supplyText}`}
                          </span>
                          {item.whoCanJoin === 'private' && (
                            <span>{isJa ? 'ストア非表示' : 'Invite Link Only'}</span>
                          )}
                        </div>

                        {/* Small sub-label strictly ONLY when >= 2 Projects */}
                        {pName && (
                          <div className="text-[11px] text-[#777E90] truncate max-w-[260px]">
                            {pName}
                          </div>
                        )}
                      </div>
                    </div>

                    <div
                      className={
                        isMobile
                          ? 'flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#E6E8EC] min-w-0'
                          : isTablet
                            ? 'flex flex-wrap items-center justify-end gap-1.5 shrink-0'
                            : 'flex items-center gap-1.5 shrink-0'
                      }
                    >
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<OpenInNewIcon className="w-3.5 h-3.5" />}
                        onClick={() => {
                          selectV11Pass(item.id, 'overview')
                          navigateLabFlow(V11_FRAME_IDS.detail)
                        }}
                      >
                        {isJa ? '詳細' : 'Pass Page'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<EditIcon className="w-3.5 h-3.5" />}
                        onClick={() => {
                          openV11EditPass(item.id)
                          navigateLabFlow(V11_FRAME_IDS.editor)
                        }}
                      >
                        {isJa ? '編集' : 'Edit'}
                      </Button>
                      {item.status !== 'draft' && (
                        <Button
                          size="sm"
                          variant={item.status === 'listed' ? 'secondary' : 'outline'}
                          onClick={() => handleToggleListing(item)}
                        >
                          {item.status === 'listed' ? 'Unlist' : 'List'}
                        </Button>
                      )}
                      <IconButton
                        variant="ghost"
                        size="sm"
                        aria-label={isJa ? '削除' : 'Delete'}
                        icon={<DeleteIcon className="w-4 h-4 text-[#B42318]" />}
                        onClick={() => {
                          setDeleteBlockMsg(null)
                          setDeleteCandidate(item)
                        }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Delete Protection Modal */}
        <LabModal
          isOpen={Boolean(deleteCandidate)}
          onClose={() => {
            setDeleteCandidate(null)
            setDeleteBlockMsg(null)
          }}
          title={isJa ? 'パスの削除確認' : 'Delete Pass'}
          size="sm"
        >
          {deleteCandidate && (
            <div className="space-y-3">
              <p className="text-[13px] text-[#232323]">
                {isJa
                  ? `「${deleteCandidate.name}」を削除しますか？`
                  : `Delete “${deleteCandidate.name}”?`}
              </p>
              {deleteBlockMsg && <Alert status="error" variant="soft" title={deleteBlockMsg} />}
              <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-[#E6E8EC]">
                <Button variant="outline" size="sm" onClick={() => setDeleteCandidate(null)}>
                  {isJa ? 'キャンセル' : 'Cancel'}
                </Button>
                {deleteCandidate.status === 'listed' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      handleToggleListing(deleteCandidate)
                      setDeleteCandidate(null)
                    }}
                  >
                    {isJa ? '代わりに Unlist' : 'Unlist Instead'}
                  </Button>
                )}
                <Button variant="destructive" size="sm" onClick={confirmDelete}>
                  {isJa ? '削除実行' : 'Confirm Delete'}
                </Button>
              </div>
            </div>
          )}
        </LabModal>
      </ScalablyProjectSidebarShell>
    </div>
  )
}
