import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  IconButton,
  Input,
  SearchInput,
  CheckBox,
  Badge,
  StatusBadge,
  SearchIcon,
  FilterIcon,
  PlusIcon,
  ArrowRightIcon,
  CheckIcon,
  CloseIcon,
  CalendarIcon,
  BellIcon,
  UsersIcon,
  DownloadIcon,
  EditIcon,
  DeleteIcon,
  FlagEnIcon,
  FlagJaIcon
} from '@scalably/ui'
import { useLabLocale } from '../labLocale'
import { LabModal } from '../labPortal'
import { useArtboardDevice } from '../useArtboardDevice'

interface Campaign {
  id: string
  name: string
  channel: 'X / Twitter' | 'Discord' | 'Telegram' | 'LINE'
  budget: string
  spend: string
  reach: string
  engagement: string
  status: 'active' | 'scheduled' | 'completed'
  startDate: string
  endDate: string
}

const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: 'CMP-2026-001',
    name: 'Genesis VIP Pass Whitelist Airdrop',
    channel: 'X / Twitter',
    budget: '¥850,000',
    spend: '¥620,000',
    reach: '142,500',
    engagement: '8.4%',
    status: 'active',
    startDate: '2026-03-01',
    endDate: '2026-03-25'
  },
  {
    id: 'CMP-2026-002',
    name: 'Lumaris Esports Arena Community Bounty',
    channel: 'Discord',
    budget: '¥500,000',
    spend: '¥310,000',
    reach: '68,200',
    engagement: '12.1%',
    status: 'active',
    startDate: '2026-03-05',
    endDate: '2026-03-30'
  },
  {
    id: 'CMP-2026-003',
    name: 'LINE Official Account Onboarding Gift',
    channel: 'LINE',
    budget: '¥1,200,000',
    spend: '¥1,200,000',
    reach: '220,000',
    engagement: '5.2%',
    status: 'completed',
    startDate: '2026-02-01',
    endDate: '2026-02-28'
  },
  {
    id: 'CMP-2026-004',
    name: 'Tokyo Web3 Spring Showcase Booth Pass',
    channel: 'Telegram',
    budget: '¥650,000',
    spend: '¥0',
    reach: '—',
    engagement: '—',
    status: 'scheduled',
    startDate: '2026-04-10',
    endDate: '2026-04-20'
  }
]

export default function CampaignManagementV2Frame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale, setLocale } = useLabLocale()
  const isJa = locale === 'ja'

  const [campaigns, setCampaigns] = useState<Campaign[]>(INITIAL_CAMPAIGNS)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'scheduled' | 'completed'>('all')
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [newCampaignName, setNewCampaignName] = useState('')
  const [newChannel, setNewChannel] = useState<'X / Twitter' | 'Discord' | 'Telegram' | 'LINE'>('X / Twitter')
  const [newBudget, setNewBudget] = useState('¥500,000')

  // Editable Title State
  const [customTitle, setCustomTitle] = useState<string | null>(null)
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [tempTitle, setTempTitle] = useState('')
  const activeTitle = customTitle ?? (isJa ? 'キャンペーン管理' : 'Campaign Management')

  const filtered = campaigns.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.id.toLowerCase().includes(search.toLowerCase()) ||
      c.channel.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleCreate = () => {
    if (!newCampaignName.trim()) return
    const created: Campaign = {
      id: `CMP-2026-00${campaigns.length + 1}`,
      name: newCampaignName.trim(),
      channel: newChannel,
      budget: newBudget || '¥500,000',
      spend: '¥0',
      reach: '0',
      engagement: '0.0%',
      status: 'active',
      startDate: new Date().toISOString().slice(0, 10),
      endDate: '2026-04-30'
    }
    setCampaigns([created, ...campaigns])
    setNewCampaignName('')
    setCreateModalOpen(false)
  }

  return (
    <ScalablyUIProvider>
      <div
        ref={containerRef}
        className={`w-full min-h-screen bg-[#F8FAFF] text-[#232323] ${
          isMobile ? 'p-3' : isTablet ? 'p-4 sm:p-5' : 'p-6 sm:p-8'
        } font-sans`}
      >
        {/* Top Header Bar */}
        <div className="w-full max-w-6xl mx-auto space-y-4 sm:space-y-6">
          <div
            className={`flex ${
              isMobile ? 'flex-col items-stretch gap-3' : 'flex-row items-center justify-between gap-4'
            } pb-3.5 border-b border-[#E6E8EC]`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase text-[#36499B] bg-[#36499B]/10 px-2 py-0.5 rounded-full">
                  {isJa ? 'マーケティング管理' : 'Campaign Operations'}
                </span>
                <span className="text-xs text-[#777E90]">/ Scalably Workspace</span>
              </div>
              {isEditingTitle ? (
                <div className="flex items-center gap-1.5 my-1">
                  <Input
                    value={tempTitle}
                    onChange={(e) => setTempTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (tempTitle.trim()) setCustomTitle(tempTitle.trim())
                        setIsEditingTitle(false)
                      } else if (e.key === 'Escape') {
                        setIsEditingTitle(false)
                      }
                    }}
                    autoFocus
                    placeholder={activeTitle}
                    className="text-base font-semibold h-8 w-64 max-w-full"
                  />
                  <IconButton
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      if (tempTitle.trim()) setCustomTitle(tempTitle.trim())
                      setIsEditingTitle(false)
                    }}
                    aria-label="Save title"
                    className="h-8 w-8 text-emerald-600 hover:bg-emerald-50 shrink-0"
                  >
                    <CheckIcon className="w-3.5 h-3.5" />
                  </IconButton>
                  <IconButton
                    size="sm"
                    variant="outline"
                    onClick={() => setIsEditingTitle(false)}
                    aria-label="Cancel editing"
                    className="h-8 w-8 text-slate-500 shrink-0"
                  >
                    <CloseIcon className="w-3.5 h-3.5" />
                  </IconButton>
                </div>
              ) : (
                <div
                  className="flex items-center gap-2 group cursor-pointer inline-flex max-w-full"
                  onClick={() => {
                    setTempTitle(activeTitle)
                    setIsEditingTitle(true)
                  }}
                  title={isJa ? 'クリックしてタイトルを編集' : 'Click to edit title'}
                >
                  <h1 className="text-base sm:text-xl font-semibold tracking-tight text-[#232323] group-hover:text-[#36499B] transition-colors truncate">
                    {activeTitle}
                  </h1>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[#777E90] group-hover:text-[#36499B] p-1 shrink-0">
                    <EditIcon className="w-3.5 h-3.5" />
                  </span>
                </div>
              )}
              <p className="text-xs text-[#777E90] mt-0.5 line-clamp-2">
                {isJa
                  ? 'コミュニティ向けプロモーション、リーチ実績、予算執行状況をリアルタイムで追跡'
                  : 'Monitor multichannel community reach, budget allocation, and live engagement metrics.'}
              </p>
            </div>

            <div
              className={`flex items-center gap-2 ${
                isMobile ? 'w-full justify-between pt-2 border-t border-[#E6E8EC]/70' : 'shrink-0'
              }`}
            >
              {/* Bilingual switcher */}
              <div className="flex items-center bg-white border border-[#E6E8EC] rounded-lg p-0.5 shrink-0">
                <Button
                  variant={!isJa ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setLocale('en')}
                  className="text-xs h-7 px-2.5"
                >
                  <FlagEnIcon className="w-3.5 h-3.5 mr-1" />
                  EN
                </Button>
                <Button
                  variant={isJa ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setLocale('ja')}
                  className="text-xs h-7 px-2.5"
                >
                  <FlagJaIcon className="w-3.5 h-3.5 mr-1" />
                  JA
                </Button>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs flex items-center gap-1 px-2.5"
                  onClick={() => window.alert(isJa ? 'CSVエクスポート完了' : 'CSV exported')}
                >
                  <DownloadIcon className="w-3.5 h-3.5" />
                  <span className={isMobile ? 'hidden' : 'inline'}>{isJa ? 'エクスポート' : 'Export CSV'}</span>
                </Button>

                <Button
                  variant="default"
                  size="sm"
                  className="h-7 text-xs flex items-center gap-1 px-3 bg-[#36499B] hover:bg-[#2E3E84] text-white shrink-0"
                  onClick={() => setCreateModalOpen(true)}
                >
                  <PlusIcon className="w-3.5 h-3.5" />
                  <span>{isJa ? '新規作成' : 'Create'}</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Unified Metric Bar — Responsive Grid */}
          <div
            className={`bg-white border border-[#E6E8EC] rounded-lg p-3 ${
              isMobile
                ? 'grid grid-cols-2 gap-2.5'
                : 'grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E6E8EC]'
            }`}
          >
            <div className={`${isMobile ? 'p-2 bg-[#F8FAFF] rounded-md border border-[#E6E8EC]/60' : 'py-1 px-3 first:pl-1'}`}>
              <span className="text-[11px] font-medium text-[#777E90] block mb-0.5">
                {isJa ? '総インプレッション' : 'Total Reach'}
              </span>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-lg sm:text-xl font-semibold text-[#232323]">430,700</span>
                <span className="text-[11px] font-medium text-[#22BC4D]">+18.4%</span>
              </div>
              <span className="text-[10px] text-[#777E90] mt-0.5 block truncate">
                {isJa ? '前月比 +67,200' : 'vs last month'}
              </span>
            </div>

            <div className={`${isMobile ? 'p-2 bg-[#F8FAFF] rounded-md border border-[#E6E8EC]/60' : 'py-1 px-3'}`}>
              <span className="text-[11px] font-medium text-[#777E90] block mb-0.5">
                {isJa ? 'アクティブ中' : 'Active Campaigns'}
              </span>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-lg sm:text-xl font-semibold text-[#36499B]">
                  {campaigns.filter((c) => c.status === 'active').length}
                </span>
                <span className="text-[11px] text-[#777E90]">/ {campaigns.length} Total</span>
              </div>
              <span className="text-[10px] text-[#777E90] mt-0.5 block truncate">
                {isJa ? '進行中' : 'Running right now'}
              </span>
            </div>

            <div className={`${isMobile ? 'p-2 bg-[#F8FAFF] rounded-md border border-[#E6E8EC]/60' : 'py-1 px-3'}`}>
              <span className="text-[11px] font-medium text-[#777E90] block mb-0.5">
                {isJa ? '累計予算執行' : 'Budget Spent'}
              </span>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-lg sm:text-xl font-semibold text-[#232323]">¥2,130k</span>
                <span className="text-[11px] font-medium text-[#2772F0]">66.5%</span>
              </div>
              <span className="text-[10px] text-[#777E90] mt-0.5 block truncate">
                {isJa ? '総予算: ¥3,200k' : 'Total ¥3.2M'}
              </span>
            </div>

            <div className={`${isMobile ? 'p-2 bg-[#F8FAFF] rounded-md border border-[#E6E8EC]/60' : 'py-1 px-3'}`}>
              <span className="text-[11px] font-medium text-[#777E90] block mb-0.5">
                {isJa ? '平均エンゲージメント' : 'Avg. Engagement'}
              </span>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-lg sm:text-xl font-semibold text-[#22BC4D]">8.56%</span>
                <span className="text-[11px] font-medium text-[#22BC4D]">+2.1%</span>
              </div>
              <span className="text-[10px] text-[#777E90] mt-0.5 block truncate">
                {isJa ? '業界基準以上' : 'Above benchmark'}
              </span>
            </div>
          </div>

          {/* Clean Flat Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-1">
            <div className="flex items-center gap-2 flex-1 w-full max-w-sm">
              <SearchInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isJa ? '検索…' : 'Search campaigns…'}
                className="w-full text-xs"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
              {(['all', 'active', 'scheduled', 'completed'] as const).map((st) => {
                const isActive = statusFilter === st
                const label =
                  st === 'all'
                    ? isJa ? 'すべて' : 'All'
                    : st === 'active'
                      ? isJa ? '進行中' : 'Active'
                      : st === 'scheduled'
                        ? isJa ? '予定' : 'Scheduled'
                        : isJa ? '完了' : 'Completed'
                return (
                  <Button
                    key={st}
                    variant={isActive ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setStatusFilter(st)}
                    className={`h-7 px-2.5 text-xs rounded-md capitalize shrink-0 ${
                      isActive ? 'bg-[#36499B] text-white' : 'text-[#777E90] border-[#E6E8EC] bg-white'
                    }`}
                  >
                    {label}
                  </Button>
                )
              })}
            </div>
          </div>

          {/* Campaign Data Display: Mobile Card View vs Desktop Table */}
          {isMobile ? (
            <div className="bg-white border border-[#E6E8EC] rounded-lg overflow-hidden divide-y divide-[#E6E8EC]">
              {filtered.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#777E90]">
                  {isJa ? '該当するキャンペーンはありません' : 'No campaigns match the selected filters.'}
                </div>
              ) : (
                filtered.map((item) => (
                  <div key={item.id} className="p-3.5 space-y-2.5 hover:bg-[#F8FAFF]/70 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold text-[#232323] block text-[13px] leading-tight">
                          {item.name}
                        </span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] text-[#777E90] font-mono">{item.id}</span>
                          <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-medium bg-[#F2F6FC] text-[#36499B] border border-[#E1EAF8]">
                            {item.channel}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider shrink-0 ${
                          item.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : item.status === 'scheduled'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-[#F8FAFF] p-2 rounded-md border border-[#E6E8EC]/60 text-center">
                      <div>
                        <span className="text-[9px] text-[#777E90] block uppercase">{isJa ? '予算' : 'Budget'}</span>
                        <span className="text-[11px] font-semibold text-[#232323]">{item.budget}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-[#777E90] block uppercase">{isJa ? 'リーチ' : 'Reach'}</span>
                        <span className="text-[11px] font-semibold text-[#232323]">{item.reach}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-[#777E90] block uppercase">{isJa ? 'エンゲージ' : 'Engage'}</span>
                        <span className="text-[11px] font-semibold text-[#22BC4D]">{item.engagement}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-[11px] text-[#777E90]">
                      <span>{item.startDate} ~ {item.endDate}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-6 px-2 text-[11px]"
                        onClick={() => window.alert(`${item.name} details`)}
                      >
                        {isJa ? '詳細' : 'Inspect'}
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="bg-white border border-[#E6E8EC] rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFF] border-b border-[#E6E8EC] text-[#777E90] font-medium">
                      <th className="py-3 px-4">{isJa ? 'キャンペーン' : 'Campaign'}</th>
                      <th className="py-3 px-3">{isJa ? 'チャネル' : 'Channel'}</th>
                      <th className="py-3 px-3">{isJa ? '予算 / 消化' : 'Budget / Spend'}</th>
                      <th className="py-3 px-3">{isJa ? 'リーチ' : 'Reach'}</th>
                      <th className="py-3 px-3">{isJa ? 'エンゲージメント' : 'Engagement'}</th>
                      <th className="py-3 px-3">{isJa ? 'ステータス' : 'Status'}</th>
                      <th className="py-3 px-4 text-right">{isJa ? '操作' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E8EC]">
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-xs text-[#777E90]">
                          {isJa ? '該当するキャンペーンはありません' : 'No campaigns match the selected filters.'}
                        </td>
                      </tr>
                    ) : (
                      filtered.map((item) => (
                        <tr key={item.id} className="hover:bg-[#F8FAFF]/70 transition-colors">
                          <td className="py-3.5 px-4">
                            <span className="font-semibold text-[#232323] block text-[13px]">{item.name}</span>
                            <span className="text-[11px] text-[#777E90] font-mono">{item.id}</span>
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#F2F6FC] text-[#36499B] border border-[#E1EAF8]">
                              {item.channel}
                            </span>
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="font-medium text-[#232323] block">{item.budget}</span>
                            <span className="text-[11px] text-[#777E90]">
                              {item.spend} {isJa ? '消化' : 'used'}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 font-semibold text-[#232323]">{item.reach}</td>
                          <td className="py-3.5 px-3 font-medium text-[#22BC4D]">{item.engagement}</td>
                          <td className="py-3.5 px-3">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                                item.status === 'active'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : item.status === 'scheduled'
                                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-7 px-2 text-[11px]"
                                onClick={() => window.alert(`${item.name} details`)}
                              >
                                {isJa ? '詳細' : 'Inspect'}
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Create Campaign Modal */}
        <LabModal
          isOpen={createModalOpen}
          onClose={() => setCreateModalOpen(false)}
          title={isJa ? '新規キャンペーン作成' : 'Create New Campaign'}
        >
          <div className="p-5 space-y-4 text-xs">
            <div>
              <label className="block text-[11px] font-medium text-[#232323] mb-1.5">
                {isJa ? 'キャンペーン名称' : 'Campaign Title'}
              </label>
              <Input
                value={newCampaignName}
                onChange={(e) => setNewCampaignName(e.target.value)}
                placeholder={isJa ? '例: VIP Pass 2026 Spring Launch' : 'e.g. VIP Pass 2026 Spring Launch'}
                className="w-full text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#232323] mb-1.5">
                {isJa ? 'プロモーションチャネル' : 'Distribution Channel'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['X / Twitter', 'Discord', 'Telegram', 'LINE'] as const).map((ch) => (
                  <Button
                    key={ch}
                    variant={newChannel === ch ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setNewChannel(ch)}
                    className={`h-8 text-xs ${
                      newChannel === ch ? 'bg-[#36499B] text-white' : 'text-[#232323]'
                    }`}
                  >
                    {ch}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#232323] mb-1.5">
                {isJa ? '想定予算 (JPY)' : 'Budget Allocation (JPY)'}
              </label>
              <Input
                value={newBudget}
                onChange={(e) => setNewBudget(e.target.value)}
                placeholder="¥500,000"
                className="w-full text-xs font-mono"
              />
            </div>

            <div className="pt-3 border-t border-[#E6E8EC] flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCreateModalOpen(false)}
                className="h-8 text-xs"
              >
                {isJa ? 'キャンセル' : 'Cancel'}
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={handleCreate}
                className="h-8 text-xs bg-[#36499B] text-white hover:bg-[#2E3E84]"
              >
                {isJa ? 'キャンペーンを開始' : 'Launch Campaign'}
              </Button>
            </div>
          </div>
        </LabModal>
      </div>
    </ScalablyUIProvider>
  )
}
