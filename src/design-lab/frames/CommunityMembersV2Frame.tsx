import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  IconButton,
  Input,
  SearchInput,
  CheckBox,
  Badge,
  SearchIcon,
  FilterIcon,
  PlusIcon,
  UsersIcon,
  DownloadIcon,
  CopyIcon,
  EditIcon,
  CheckIcon,
  FlagEnIcon,
  FlagJaIcon
} from '@scalably/ui'
import { useLabLocale } from '../labLocale'
import { LabModal } from '../labPortal'
import { useArtboardDevice } from '../useArtboardDevice'

interface Member {
  id: string
  name: string
  handle: string
  avatarColor: string
  wallet: string
  role: 'Leader' | 'Admin' | 'VIP' | 'Member'
  joinedDate: string
  points: number
}

const MEMBERS: Member[] = [
  {
    id: 'mem-001',
    name: 'Kenji Takahashi',
    handle: '@kenji_t',
    avatarColor: '#36499B',
    wallet: '0x71C...824A',
    role: 'Leader',
    joinedDate: 'Jan 2025',
    points: 8420
  },
  {
    id: 'mem-002',
    name: 'Aoi Tanaka',
    handle: '@aoi_jp',
    avatarColor: '#2772F0',
    wallet: '0x3F9...D412',
    role: 'Admin',
    joinedDate: 'Feb 2025',
    points: 6150
  },
  {
    id: 'mem-003',
    name: 'Alex Vance',
    handle: '@avance',
    avatarColor: '#8B5CF6',
    wallet: '0x8B2...198C',
    role: 'VIP',
    joinedDate: 'Mar 2025',
    points: 4980
  },
  {
    id: 'mem-004',
    name: 'Yuki Mori',
    handle: '@yukimori',
    avatarColor: '#22BC4D',
    wallet: '0x5C4...77A1',
    role: 'VIP',
    joinedDate: 'Apr 2025',
    points: 3820
  },
  {
    id: 'mem-005',
    name: 'Chloe Dupont',
    handle: '@chloed',
    avatarColor: '#EC4899',
    wallet: '0x992...33F4',
    role: 'Member',
    joinedDate: 'May 2025',
    points: 1250
  },
  {
    id: 'mem-006',
    name: 'Daiki Sato',
    handle: '@daiki_s',
    avatarColor: '#6366F1',
    wallet: '0x12E...BC05',
    role: 'Member',
    joinedDate: 'Jun 2025',
    points: 940
  }
]

export default function CommunityMembersV2Frame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale, setLocale } = useLabLocale()
  const isJa = locale === 'ja'

  const [members, setMembers] = useState<Member[]>(MEMBERS)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<'All' | 'Leader' | 'Admin' | 'VIP' | 'Member'>('All')
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [targetMember, setTargetMember] = useState<Member | null>(null)
  const [selectedRole, setSelectedRole] = useState<'Leader' | 'Admin' | 'VIP' | 'Member'>('Leader')

  const filtered = members.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.handle.toLowerCase().includes(search.toLowerCase()) ||
      m.wallet.toLowerCase().includes(search.toLowerCase())
    const matchesRole = roleFilter === 'All' || m.role === roleFilter
    return matchesSearch && matchesRole
  })

  const handleOpenAssign = (m: Member) => {
    setTargetMember(m)
    setSelectedRole(m.role)
    setAssignModalOpen(true)
  }

  const handleSaveRole = () => {
    if (!targetMember) return
    setMembers(
      members.map((m) => (m.id === targetMember.id ? { ...m, role: selectedRole } : m))
    )
    setAssignModalOpen(false)
  }

  return (
    <ScalablyUIProvider>
      <div
        ref={containerRef}
        className={`w-full min-h-screen bg-[#F8FAFF] text-[#232323] ${
          isMobile ? 'p-3' : isTablet ? 'p-4 sm:p-5' : 'p-6 sm:p-8'
        } font-sans`}
      >
        <div className="w-full max-w-6xl mx-auto space-y-4 sm:space-y-6">
          {/* Header */}
          <div className={`flex ${isMobile ? 'flex-col items-stretch gap-2.5' : 'flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4'} pb-3 sm:pb-4 border-b border-[#E6E8EC]`}>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-[11px] font-semibold tracking-wider uppercase text-[#36499B] bg-[#36499B]/10 px-2 py-0.5 rounded-full">
                  {isJa ? 'コミュニティ管理' : 'Community Administration'}
                </span>
                <span className="text-xs text-[#777E90]">/ Lumaris (ID: 147)</span>
              </div>
              <h1 className="text-lg sm:text-2xl font-semibold tracking-tight text-[#232323] truncate">
                {isJa ? 'メンバー一覧・権限設定' : 'Member Directory & Roles'}
              </h1>
              <p className="text-xs text-[#777E90] mt-0.5 line-clamp-2">
                {isJa
                  ? '総参加者 1,420 名 (オンライン 128 名)。リーダー任命やロールの付与が可能です。'
                  : 'Total 1,420 members (128 active online). Manage leadership roles, permissions, and activity scores.'}
              </p>
            </div>

            <div className={`flex items-center gap-2 shrink-0 ${isMobile ? 'w-full justify-between pt-1' : ''}`}>
              {/* Bilingual switcher */}
              <div className="flex items-center bg-white border border-[#E6E8EC] rounded-lg p-0.5">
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

              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs flex items-center gap-1.5"
                onClick={() => window.alert(isJa ? 'メンバーリストをダウンロードしました' : 'Exported members CSV')}
              >
                <DownloadIcon className="w-3.5 h-3.5" />
                <span>{isJa ? 'エクスポート' : 'Export CSV'}</span>
              </Button>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className={`grid ${isMobile ? 'grid-cols-2 gap-2.5' : 'grid-cols-2 sm:grid-cols-4 gap-3.5'}`}>
            <div className={`bg-white border border-[#E6E8EC] rounded-xl ${isMobile ? 'p-2.5' : 'p-4'} shadow-xs`}>
              <span className="text-[10px] sm:text-[11px] font-medium text-[#777E90] block mb-0.5">
                {isJa ? '総メンバー数' : 'Total Members'}
              </span>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-lg sm:text-xl font-semibold text-[#232323]">1,420</span>
                <span className="text-[10px] sm:text-[11px] font-medium text-[#22BC4D]">+42 wk</span>
              </div>
            </div>

            <div className={`bg-white border border-[#E6E8EC] rounded-xl ${isMobile ? 'p-2.5' : 'p-4'} shadow-xs`}>
              <span className="text-[10px] sm:text-[11px] font-medium text-[#777E90] block mb-0.5">
                {isJa ? 'リーダー & 管理者' : 'Leaders & Admins'}
              </span>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-lg sm:text-xl font-semibold text-[#36499B]">32</span>
                <span className="text-[10px] sm:text-xs text-[#777E90]">8 L · 24 A</span>
              </div>
            </div>

            <div className={`bg-white border border-[#E6E8EC] rounded-xl ${isMobile ? 'p-2.5' : 'p-4'} shadow-xs`}>
              <span className="text-[10px] sm:text-[11px] font-medium text-[#777E90] block mb-0.5">
                {isJa ? 'VIP パス保有者' : 'VIP Pass Holders'}
              </span>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-lg sm:text-xl font-semibold text-[#8B5CF6]">310</span>
                <span className="text-[10px] sm:text-[11px] font-medium text-[#2772F0]">21.8%</span>
              </div>
            </div>

            <div className={`bg-white border border-[#E6E8EC] rounded-xl ${isMobile ? 'p-2.5' : 'p-4'} shadow-xs`}>
              <span className="text-[10px] sm:text-[11px] font-medium text-[#777E90] block mb-0.5">
                {isJa ? 'アクティブ率' : 'Weekly Retention'}
              </span>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-lg sm:text-xl font-semibold text-[#22BC4D]">74.2%</span>
                <span className="text-[10px] sm:text-[11px] font-medium text-[#22BC4D]">High</span>
              </div>
            </div>
          </div>

          {/* Search & Role Filters Toolbar */}
          <div className="bg-white border border-[#E6E8EC] rounded-xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shadow-xs">
            <div className="flex items-center gap-2 flex-1 w-full max-w-md">
              <SearchInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isJa ? '名前、ウォレットで検索…' : 'Search members…'}
                className="w-full text-xs"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
              {(['All', 'Leader', 'Admin', 'VIP', 'Member'] as const).map((r) => {
                const isActive = roleFilter === r
                return (
                  <Button
                    key={r}
                    variant={isActive ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setRoleFilter(r)}
                    className={`h-7 px-2.5 text-xs rounded-lg shrink-0 ${
                      isActive ? 'bg-[#36499B] text-white' : 'text-[#777E90] border-[#E6E8EC]'
                    }`}
                  >
                    {r}
                  </Button>
                )
              })}
            </div>
          </div>

          {/* Members Display: Mobile Card View vs Desktop Table */}
          {isMobile ? (
            <div className="bg-white border border-[#E6E8EC] rounded-xl overflow-hidden shadow-xs divide-y divide-[#E6E8EC]">
              {filtered.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#777E90]">
                  {isJa ? '該当するメンバーはいません' : 'No members found matching the criteria.'}
                </div>
              ) : (
                filtered.map((m) => (
                  <div key={m.id} className="p-3.5 space-y-2.5 hover:bg-[#F8FAFF]/70 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-xs shrink-0 shadow-2xs"
                          style={{ backgroundColor: m.avatarColor }}
                        >
                          {m.name.slice(0, 2).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <span className="font-semibold text-[#232323] block text-[13px] truncate">{m.name}</span>
                          <span className="text-[11px] text-[#777E90] block truncate">{m.handle}</span>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider shrink-0 ${
                          m.role === 'Leader'
                            ? 'bg-[#36499B]/10 text-[#36499B] border border-[#36499B]/30'
                            : m.role === 'Admin'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : m.role === 'VIP'
                                ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {m.role}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <div className="inline-flex items-center gap-1 font-mono text-[10px] text-[#777E90] bg-[#F8FAFF] px-2 py-0.5 rounded-md border border-[#E6E8EC]">
                        <span>{m.wallet}</span>
                        <CopyIcon className="w-3 h-3 cursor-pointer hover:text-[#36499B]" />
                      </div>
                      <div className="text-[11px] text-[#777E90]">
                        <span className="font-semibold text-[#232323]">{m.points.toLocaleString()}</span> pts
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-[#E6E8EC]/60">
                      <span className="text-[10px] text-[#777E90]">{isJa ? '参加' : 'Joined'}: {m.joinedDate}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-6 px-2.5 text-[11px]"
                        onClick={() => handleOpenAssign(m)}
                      >
                        {isJa ? 'ロール変更' : 'Assign Role'}
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="bg-white border border-[#E6E8EC] rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFF] border-b border-[#E6E8EC] text-[#777E90] font-medium">
                      <th className="py-3 px-4">{isJa ? 'メンバー' : 'Member'}</th>
                      <th className="py-3 px-3">{isJa ? 'ウォレット' : 'Wallet Address'}</th>
                      <th className="py-3 px-3">{isJa ? 'ロール' : 'Role'}</th>
                      <th className="py-3 px-3">{isJa ? '参加時期' : 'Joined'}</th>
                      <th className="py-3 px-3">{isJa ? '活動ポイント' : 'Points'}</th>
                      <th className="py-3 px-4 text-right">{isJa ? '権限操作' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E8EC]">
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-xs text-[#777E90]">
                          {isJa ? '該当するメンバーはいません' : 'No members found matching the criteria.'}
                        </td>
                      </tr>
                    ) : (
                      filtered.map((m) => (
                        <tr key={m.id} className="hover:bg-[#F8FAFF]/70 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              <span
                                className="w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-xs shrink-0 shadow-2xs"
                                style={{ backgroundColor: m.avatarColor }}
                              >
                                {m.name.slice(0, 2).toUpperCase()}
                              </span>
                              <div>
                                <span className="font-semibold text-[#232323] block text-[13px]">{m.name}</span>
                                <span className="text-[11px] text-[#777E90]">{m.handle}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="inline-flex items-center gap-1 font-mono text-[11px] text-[#777E90] bg-[#F8FAFF] px-2 py-0.5 rounded-md border border-[#E6E8EC]">
                              <span>{m.wallet}</span>
                              <CopyIcon className="w-3 h-3 cursor-pointer hover:text-[#36499B]" />
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                                m.role === 'Leader'
                                  ? 'bg-[#36499B]/10 text-[#36499B] border border-[#36499B]/30'
                                  : m.role === 'Admin'
                                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                    : m.role === 'VIP'
                                      ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                              }`}
                            >
                              {m.role}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-[#777E90] font-medium">{m.joinedDate}</td>
                          <td className="py-3 px-3">
                            <span className="font-semibold text-[#232323]">{m.points.toLocaleString()}</span>
                            <span className="text-[10px] text-[#777E90] ml-1">pts</span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 px-2.5 text-[11px]"
                              onClick={() => handleOpenAssign(m)}
                            >
                              {isJa ? 'ロール変更' : 'Assign Role'}
                            </Button>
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

        {/* Assign Role Modal */}
        <LabModal
          isOpen={assignModalOpen}
          onClose={() => setAssignModalOpen(false)}
          title={isJa ? 'グループリーダー / ロール任命' : 'Assign Member Role'}
        >
          {targetMember && (
            <div className="p-5 space-y-4 text-xs">
              <div className="flex items-center gap-3 p-3 bg-[#F8FAFF] border border-[#E6E8EC] rounded-xl">
                <span
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white font-semibold text-xs shrink-0"
                  style={{ backgroundColor: targetMember.avatarColor }}
                >
                  {targetMember.name.slice(0, 2).toUpperCase()}
                </span>
                <div>
                  <span className="font-semibold text-sm text-[#232323] block">{targetMember.name}</span>
                  <span className="text-xs text-[#777E90]">{targetMember.handle} · {targetMember.wallet}</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#232323] mb-1.5">
                  {isJa ? '割り当てるロール' : 'Target Role'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Leader', 'Admin', 'VIP', 'Member'] as const).map((r) => (
                    <Button
                      key={r}
                      variant={selectedRole === r ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSelectedRole(r)}
                      className={`h-8 text-xs ${
                        selectedRole === r ? 'bg-[#36499B] text-white' : 'text-[#232323]'
                      }`}
                    >
                      {r}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-blue-50/60 border border-blue-200/60 rounded-xl space-y-1">
                <span className="font-semibold text-[11px] text-blue-900 block">
                  {isJa ? 'ロールの権限について' : 'Role Permissions Notice'}
                </span>
                <p className="text-[11px] text-blue-700 leading-relaxed">
                  {selectedRole === 'Leader'
                    ? isJa
                      ? 'リーダー権限: キャンペーン作成、ギフトイベント開催、モデレーター管理が可能です。'
                      : 'Leader: Full access to create campaigns, launch gift drops, and manage community moderators.'
                    : selectedRole === 'Admin'
                      ? isJa
                        ? '管理者権限: メンバーの招待、チャット管理、通報処理が可能です。'
                        : 'Admin: Manage member invites, moderate discussions, and review reported content.'
                      : isJa
                        ? 'VIP / 通常メンバー権限: コミュニティへの参加および限定コンテンツの閲覧が可能です。'
                        : 'VIP / Member: Access to community channels, pass drops, and public voting.'}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E6E8EC] flex items-center justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAssignModalOpen(false)}
                  className="h-8 text-xs"
                >
                  {isJa ? 'キャンセル' : 'Cancel'}
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleSaveRole}
                  className="h-8 text-xs bg-[#36499B] text-white hover:bg-[#2E3E84]"
                >
                  {isJa ? '変更を保存' : 'Save Changes'}
                </Button>
              </div>
            </div>
          )}
        </LabModal>
      </div>
    </ScalablyUIProvider>
  )
}
