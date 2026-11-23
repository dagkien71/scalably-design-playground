import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  IconButton,
  Input,
  SearchInput,
  StatusBadge,
  PlusIcon,
  DownloadIcon,
  FlagEnIcon,
  FlagJaIcon,
  CalendarIcon,
  UsersIcon,
  ArrowRightIcon,
  EditIcon,
  CheckIcon,
  CloseIcon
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

export default function CampaignManagementMobileFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice(390)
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
        className={`w-full min-h-screen bg-[#F8FAFF] text-[#232323] font-sans ${isMobile ? 'px-2.5 py-3 space-y-3' : 'p-6 sm:p-8'
          }`}
      >
        {/* Main Container */}
        <div className={`w-full ${isMobile ? 'space-y-3' : 'max-w-6xl mx-auto space-y-6'}`}>
          {/* Top Header Bar */}
          <div
            className={`flex pb-3.5 border-b border-[#E6E8EC] ${isMobile ? 'flex-col gap-3' : 'flex-row items-center justify-between gap-3'
              }`}
          >
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-[10px] font-semibold tracking-wider uppercase text-[#36499B] bg-[#36499B]/10 px-2 py-0.5 rounded-full whitespace-nowrap">
                  {isJa ? 'マーケティング管理' : 'Campaign Operations'}
                </span>
                <span className="text-[11px] text-[#777E90] whitespace-nowrap">/ Scalably Workspace</span>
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
                    className="text-sm font-semibold h-7 w-56"
                  />
                  <IconButton
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      if (tempTitle.trim()) setCustomTitle(tempTitle.trim())
                      setIsEditingTitle(false)
                    }}
                    aria-label="Save title"
                    className="h-7 w-7 text-emerald-600 hover:bg-emerald-50"
                  >
                    <CheckIcon className="w-3.5 h-3.5" />
                  </IconButton>
                  <IconButton
                    size="sm"
                    variant="outline"
                    onClick={() => setIsEditingTitle(false)}
                    aria-label="Cancel editing"
                    className="h-7 w-7 text-slate-500"
                  >
                    <CloseIcon className="w-3.5 h-3.5" />
                  </IconButton>
                </div>
              ) : (
                <div
                  className="flex items-center gap-1.5 group cursor-pointer inline-flex"
                  onClick={() => {
                    setTempTitle(activeTitle)
                    setIsEditingTitle(true)
                  }}
                  title={isJa ? 'クリックしてタイトルを編集' : 'Click to edit title'}
                >
                  <h1 className={`${isMobile ? 'text-base' : 'text-xl'} font-semibold tracking-tight text-[#232323] group-hover:text-[#36499B] transition-colors`}>
                    {activeTitle}
                  </h1>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[#777E90] group-hover:text-[#36499B] p-0.5">
                    <EditIcon className="w-3.5 h-3.5" />
                  </span>
                </div>
              )}
              <p className="text-xs text-[#777E90] mt-0.5">
                {isJa
                  ? 'コミュニティ向けプロモーション、リーチ実績、予算執行状況をリアルタイムで追跡'
                  : 'Monitor multichannel community reach, budget allocation, and live engagement metrics.'}
              </p>
            </div>

            {/* Action Buttons & Locale Switcher */}
            <div className={`flex items-center gap-2 ${isMobile ? 'w-full pt-0.5' : 'shrink-0'}`}>
              {/* Bilingual switcher */}
              <div className="flex items-center bg-white border border-[#E6E8EC] rounded-lg p-0.5 shrink-0">
                <Button
                  variant={!isJa ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setLocale('en')}
                  className="text-xs h-7 px-2"
                >
                  <FlagEnIcon className="w-3.5 h-3.5 mr-1" />
                  EN
                </Button>
                <Button
                  variant={isJa ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setLocale('ja')}
                  className="text-xs h-7 px-2"
                >
                  <FlagJaIcon className="w-3.5 h-3.5 mr-1" />
                  JA
                </Button>
              </div>

              {!isMobile && (
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs flex items-center gap-1.5"
                  onClick={() => window.alert(isJa ? 'CSVエクスポート完了' : 'CSV exported')}
                >
                  <DownloadIcon className="w-3.5 h-3.5" />
                  <span>{isJa ? 'エクスポート' : 'Export CSV'}</span>
                </Button>
              )}

              <Button
                variant="default"
                size="sm"
                className={`h-8 text-xs flex items-center justify-center gap-1.5 bg-[#36499B] hover:bg-[#2E3E84] text-white ${isMobile ? 'flex-1' : ''
                  }`}
                onClick={() => setCreateModalOpen(true)}
              >
                <PlusIcon className="w-3.5 h-3.5" />
                <span>{isJa ? '新規キャンペーン' : 'Create Campaign'}</span>
              </Button>
            </div>
          </div>

          {/* Unified Metric Bar — Clean Cohesive Panel */}
          <div
            className={`bg-white border border-[#E6E8EC] rounded-lg ${
              isMobile
                ? 'grid grid-cols-2 divide-x divide-y divide-[#E6E8EC]'
                : 'grid grid-cols-4 divide-x divide-[#E6E8EC] p-3'
            } shadow-2xs`}
          >
            <div className={isMobile ? 'p-2.5' : 'py-1 px-3 first:pl-1'}>
              <span className="text-[11px] font-medium text-[#777E90] block mb-1 truncate">
                {isJa ? '総インプレッション' : 'Total Reach'}
              </span>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-base sm:text-lg font-semibold text-[#232323]">430,700</span>
                <span className="text-[10px] font-medium text-[#22BC4D] bg-[#EAF8EE] px-1 py-0.5 rounded leading-none shrink-0">
                  +18.4%
                </span>
              </div>
              <span className="text-[10px] text-[#777E90] mt-1 block truncate">
                {isJa ? '前月比 +67,200' : 'vs last month'}
              </span>
            </div>

            <div className={isMobile ? 'p-2.5' : 'py-1 px-3'}>
              <span className="text-[11px] font-medium text-[#777E90] block mb-1 truncate">
                {isJa ? 'アクティブ中' : 'Active'}
              </span>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-base sm:text-lg font-semibold text-[#36499B]">
                  {campaigns.filter((c) => c.status === 'active').length}
                </span>
                <span className="text-[11px] text-[#777E90]">/ {campaigns.length} Total</span>
              </div>
              <span className="text-[10px] text-[#777E90] mt-1 block truncate">
                {isJa ? 'リアルタイム進行中' : 'Running live'}
              </span>
            </div>

            <div className={isMobile ? 'p-2.5' : 'py-1 px-3'}>
              <span className="text-[11px] font-medium text-[#777E90] block mb-1 truncate">
                {isJa ? '累計予算執行' : 'Budget Spent'}
              </span>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-base sm:text-lg font-semibold text-[#232323]">¥2,130k</span>
                <span className="text-[10px] font-medium text-[#2772F0] bg-[#EBF2FC] px-1 py-0.5 rounded leading-none shrink-0">
                  66.5%
                </span>
              </div>
              <span className="text-[10px] text-[#777E90] mt-1 block truncate">
                {isJa ? '総予算: ¥3,200,000' : 'Cap: ¥3.2M'}
              </span>
            </div>

            <div className={isMobile ? 'p-2.5' : 'py-1 px-3'}>
              <span className="text-[11px] font-medium text-[#777E90] block mb-1 truncate">
                {isJa ? '平均エンゲージ率' : 'Avg. Engagement'}
              </span>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-base sm:text-lg font-semibold text-[#22BC4D]">8.56%</span>
                <span className="text-[10px] font-medium text-[#22BC4D] bg-[#EAF8EE] px-1 py-0.5 rounded leading-none shrink-0">
                  +2.1%
                </span>
              </div>
              <span className="text-[10px] text-[#777E90] mt-1 block truncate">
                {isJa ? '業界基準クリア' : 'Exceeds benchmark'}
              </span>
            </div>
          </div>

          {/* Clean Flat Toolbar — No Enclosing Box */}
          <div className={`flex gap-2 ${isMobile ? 'flex-col items-stretch' : 'flex-row items-center justify-between'}`}>
            <div className={`flex items-center gap-2 ${isMobile ? 'w-full' : 'flex-1 max-w-sm'}`}>
              <SearchInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isJa ? 'キャンペーン名、ID、チャネルで検索…' : 'Search campaigns, IDs, or channels…'}
                className="w-full text-xs"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none">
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

          {/* Campaign Data: Desktop Table vs Mobile Unified List */}
          {isMobile ? (
            /* Mobile Unified List: 1 Container with Divider Rows (No Card-in-Card Box Fatigue) */
            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC]">
              {filtered.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#777E90]">
                  {isJa ? '該当するキャンペーンはありません' : 'No campaigns match the selected filters.'}
                </div>
              ) : (
                filtered.map((item) => (
                  <div key={item.id} className="p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium tracking-wide ${
                            item.status === 'active'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : item.status === 'scheduled'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {item.status}
                        </span>
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#F2F6FC] text-[#36499B] border border-[#E1EAF8]">
                          {item.channel}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#777E90] font-mono shrink-0">{item.id}</span>
                    </div>

                    <div>
                      <h3 className="font-medium text-[#232323] text-[13px] leading-snug">{item.name}</h3>
                      <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-[#777E90]">
                        <CalendarIcon className="w-3 h-3 text-[#777E90]" />
                        <span>{item.startDate} ~ {item.endDate}</span>
                      </div>
                    </div>

                    {/* Clean Stats Row — No Nested Gray Box */}
                    <div className="flex items-center justify-between text-xs pt-0.5 border-t border-[#F0F2F5]">
                      <div>
                        <span className="text-[10px] text-[#777E90] block">{isJa ? '予算 / 消化' : 'Spend / Budget'}</span>
                        <span className="font-semibold text-[#232323] text-xs">{item.spend}</span>
                        <span className="text-[10px] text-[#777E90] ml-1">/ {item.budget}</span>
                      </div>
                      <div className="text-center">
                        <span className="text-[10px] text-[#777E90] block">{isJa ? 'リーチ' : 'Reach'}</span>
                        <span className="font-semibold text-[#232323] text-xs">{item.reach}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-[#777E90] block">{isJa ? 'エンゲージ' : 'Engagement'}</span>
                        <span className="font-semibold text-[#22BC4D] text-xs">{item.engagement}</span>
                      </div>
                    </div>

                    <div className="pt-1 flex items-center justify-end">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full h-7 text-xs rounded-md flex items-center justify-center gap-1 text-[#36499B] border-[#36499B]/30 hover:bg-[#F2F6FC]"
                        onClick={() => window.alert(`${item.name} details`)}
                      >
                        <span>{isJa ? '詳細を確認' : 'View Details'}</span>
                        <ArrowRightIcon className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            /* Desktop / Tablet Table View */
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
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${item.status === 'active'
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
                                className="h-7 px-2.5 text-[11px]"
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
          <div className="p-4 sm:p-5 space-y-4 text-xs">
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
                    className={`h-8 text-xs ${newChannel === ch ? 'bg-[#36499B] text-white' : 'text-[#232323]'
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
