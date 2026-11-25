import React, { useState } from 'react'
import {
  Avatar,
  AvatarFallback,
  Badge,
  BellIcon,
  Button,
  HomeIcon,
  MessageIcon,
  PlayIcon,
  ScalablyUIProvider,
  SearchIcon,
  SettingsIcon,
  ShieldIcon,
  SparklesIcon,
  UsersIcon
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'

interface GameModeOption {
  id: string
  label: string
  group: 'featured' | 'all'
  badge?: string
  accent?: string
  subtitle: string
}

const TOP_TABS = [
  { id: 'overview', label: 'Đại diện thông đội' },
  { id: 'clubhouse', label: 'Club House' },
  { id: 'players', label: 'Quản lý cầu thủ' },
  { id: 'squad', label: 'Quản lý đội hình' },
  { id: 'guide', label: 'Hướng dẫn chơi' }
] as const

const GAME_MODES: GameModeOption[] = [
  {
    id: 'rank-1v1',
    label: 'Đấu XH 1vs1',
    group: 'featured',
    badge: '1',
    subtitle: 'Xếp hạng 1vs1 · Thách Đấu'
  },
  {
    id: 'rank-sim',
    label: 'Đấu XH Giả Lập',
    group: 'featured',
    subtitle: 'Đấu chiến thuật tự động mùa giải'
  },
  {
    id: 'rank-2v2',
    label: 'Đấu XH 2vs2',
    group: 'featured',
    subtitle: 'Phối hợp đồng đội xếp hạng 2vs2'
  },
  {
    id: 'quick-match',
    label: 'QUICK MATCH',
    group: 'featured',
    subtitle: 'Tìm trận giao hữu nhanh toàn server'
  },
  {
    id: 'fun-mode',
    label: 'Mode giải trí',
    group: 'featured',
    subtitle: 'Chế độ đặc biệt giới hạn thời gian'
  },
  {
    id: 'volta-live',
    label: 'Volta Live',
    group: 'featured',
    badge: 'VOLTA',
    accent: '#14B8A6',
    subtitle: 'Bóng đá đường phố 4vs4 sôi động'
  },
  {
    id: 'custom-hub',
    label: 'Trung tâm tùy chỉnh',
    group: 'all',
    subtitle: 'Tạo phòng đấu tùy chọn cùng bạn bè'
  },
  {
    id: 'arena',
    label: 'Arena',
    group: 'all',
    subtitle: 'Đấu trường loại trực tiếp nhận thưởng'
  },
  {
    id: 'squad-battle',
    label: 'Squad Battle',
    group: 'all',
    subtitle: 'Thử thách đội hình AI hàng tuần'
  }
]

const PLAYERS = [
  { id: 'rudiger', code: 'CU', name: 'A. Rüdiger', number: '22', ovr: '116', kit: 'LUCAS' },
  { id: 'mbappe', code: 'TOTY', name: 'K. Mbappé', number: '9', ovr: '119', kit: 'PARIS' },
  { id: 'bellingham', code: 'BDO', name: 'J. Bellingham', number: '5', ovr: '118', kit: 'MADRID' }
] as const

const PROMO_SLIDES = [
  {
    id: 'hlv-31',
    tag: 'SÁT CÁNH SIÊU SAO',
    title: 'SỔ TAY HLV MÙA 31',
    period: '04.11 - 30.11.2026',
    sub: '26 UNDROPPABLE PLAYERS · ONLINE'
  },
  {
    id: 'all-star',
    tag: 'ALL-STAR PASS',
    title: 'GÓI CHÀO MÙA GIẢI MỚI',
    period: 'ƯU ĐÃI ĐẶC QUYỀN SVIP',
    sub: 'TẶNG THẺ ICONS & 1.5B BP'
  }
] as const

const BOTTOM_DOCK_ITEMS = [
  'Đăng ký cầu thủ',
  'Trung tâm nhiệm vụ',
  'Phòng thay đồ',
  'TTCN',
  'Theo dõi',
  'Vật phẩm',
  'Shop',
  'CLB',
  'Sự kiện'
] as const

export default function FcOnlineLobbyFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice(1280)
  const [activeTopTab, setActiveTopTab] = useState<string>('clubhouse')
  const [selectedModeId, setSelectedModeId] = useState<string>('rank-1v1')
  const [playerIdx, setPlayerIdx] = useState(0)
  const [promoIdx, setPromoIdx] = useState(0)
  const [activeDock, setActiveDock] = useState<string>('CLB')
  const [searchOpen, setSearchOpen] = useState(false)
  const [trainingActive, setTrainingActive] = useState(false)
  const [unreadAlerts, setUnreadAlerts] = useState(1)

  const selectedMode = GAME_MODES.find((m) => m.id === selectedModeId) ?? GAME_MODES[0]
  const activePlayer = PLAYERS[playerIdx % PLAYERS.length]
  const activePromo = PROMO_SLIDES[promoIdx % PROMO_SLIDES.length]

  const featuredModes = GAME_MODES.filter((m) => m.group === 'featured')
  const extraModes = GAME_MODES.filter((m) => m.group === 'all')

  return (
    <div
      ref={containerRef}
      className={`w-full ${
        isMobile ? '' : 'min-h-screen'
      } bg-[#080E18] text-[#F1F5F9] font-['Poppins','Noto_Sans_JP',sans-serif] flex flex-col justify-between`}
      style={{
        background:
          'radial-gradient(ellipse at 52% 28%, rgba(30, 58, 138, 0.35), rgba(8, 14, 24, 0.98) 65%), linear-gradient(180deg, #070C15 0%, #0D1B2A 62%, #112A1C 100%)'
      }}
    >
      <ScalablyUIProvider>
        {/* Top Manager & Navigation Header */}
        <header className="w-full border-b border-[#1E293B] bg-[#090F1B]/95">
          {/* Row 1: Rank Crest + Club Identity + SVIP + Currency */}
          <div
            className={`flex items-center justify-between gap-2 border-b border-[#1E293B] ${
              isMobile ? 'px-2.5 py-2' : 'px-5 py-2'
            } min-w-0`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {!isMobile ? (
                <div className="px-1.5 py-0.5 rounded bg-[#111827] border border-[#334155] text-[10px] text-[#CBD5E1] shrink-0">
                  00+
                </div>
              ) : null}

              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-md bg-[#0F2A44] border border-[#38BDF8]/60 flex items-center justify-center shrink-0">
                  <ShieldIcon className="w-4 h-4 text-[#38BDF8]" />
                </div>
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-[13px] font-semibold text-white truncate">TWxDTK</span>
                  <Badge className="!rounded !bg-[#1E293B] !text-[#94A3B8] !border-0 text-[10px] font-medium shrink-0">
                    248
                  </Badge>
                  {!isMobile ? (
                    <span className="text-[12px] text-[#CBD5E1] truncate ml-1">· 59saigon</span>
                  ) : null}
                </div>
              </div>

              {!isMobile ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSearchOpen((p) => !p)}
                  aria-label="Tìm HLV"
                  className="!border-[#334155] !bg-[#111827] hover:!bg-[#1E293B] !text-[#CBD5E1] !min-h-[30px] !min-w-[30px] !px-2 !rounded"
                >
                  <SearchIcon className="w-3.5 h-3.5" />
                </Button>
              ) : null}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Badge className="!rounded !bg-[#78350F]/60 !text-[#FBBF24] !border !border-[#F59E0B]/40 text-[11px] font-semibold">
                SVIP
              </Badge>
              <span className="text-[13px] font-semibold text-[#FBBF24]">3.87B</span>
            </div>
          </div>

          {/* Row 2: Main Category Nav Tabs (wraps cleanly on Mobile!) */}
          <nav
            aria-label="Main lobby navigation"
            className={`flex flex-wrap items-center gap-1.5 ${
              isMobile ? 'px-2 py-1.5' : 'px-5 py-2'
            } min-w-0`}
            style={{
              background: 'linear-gradient(90deg, #0B1426 0%, #16306B 48%, #0E172A 100%)'
            }}
          >
            {TOP_TABS.map((tab) => {
              const active = activeTopTab === tab.id
              return (
                <Button
                  key={tab.id}
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTopTab(tab.id)}
                  className={`!border-0 !rounded-md ${
                    isMobile ? '!min-h-[38px] !px-2.5 text-[11px]' : '!min-h-[34px] !px-3.5 text-[12px]'
                  } font-medium transition-colors ${
                    active
                      ? '!bg-[#22BC4D] !text-[#07130C]'
                      : '!bg-transparent hover:!bg-[#FFFFFF]/10 !text-[#E2E8F0]'
                  }`}
                >
                  {tab.label}
                </Button>
              )
            })}
          </nav>

          {searchOpen ? (
            <div className="px-5 py-2 bg-[#0F172A] border-t border-[#1E293B] flex items-center justify-between gap-2 text-[12px]">
              <span className="text-[#CBD5E1] truncate">
                Đang tìm kiếm HLV / CLB gần đây: <strong className="font-semibold text-white">59saigon</strong>
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSearchOpen(false)}
                className="!border-[#334155] !bg-[#1E293B] !text-white !min-h-[28px] !px-2.5 text-[11px]"
              >
                Đóng
              </Button>
            </div>
          ) : null}
        </header>

        {/* Stadium Pitch Main Lobby Content */}
        <main
          className={`w-full min-w-0 flex-1 ${
            isMobile
              ? 'px-2 py-2.5 flex flex-col gap-3'
              : `mx-auto max-w-7xl ${isTablet ? 'px-4 py-4' : 'px-6 py-5'} grid grid-cols-12 gap-5 items-center`
          }`}
        >
          {/* Mobile Compact Hero Stage First for crisp visual identity */}
          {isMobile ? (
            <section
              className="rounded-lg border border-[#1E3A5F] p-3 flex flex-col gap-2.5 min-w-0"
              style={{
                background:
                  'linear-gradient(135deg, #081226 0%, #102A43 52%, #0F3524 100%)'
              }}
            >
              <div className="flex items-center justify-between gap-2 min-w-0">
                <div className="min-w-0">
                  <div className="text-[10px] font-medium text-[#22BC4D] tracking-wider uppercase">
                    EA SPORTS FC ONLINE
                  </div>
                  <div className="text-[16px] font-semibold text-white leading-tight truncate">
                    THE WORLD&apos;S GAME
                  </div>
                </div>
                <Badge className="!rounded !bg-[#22BC4D]/20 !text-[#4ADE80] !border !border-[#22BC4D]/40 text-[10px] font-medium shrink-0">
                  {selectedMode.label}
                </Badge>
              </div>

              {/* Active Player Spotlight Strip */}
              <div className="flex items-center justify-between gap-2 rounded-md bg-[#09111E]/90 border border-[#1E293B] px-2.5 py-2 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <Avatar className="w-8 h-8 shrink-0">
                    <AvatarFallback className="bg-[#1E293B] text-[#FBBF24] text-[11px] font-semibold">
                      #{activePlayer.number}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="text-[12px] font-semibold text-white truncate">
                      {activePlayer.code} · {activePlayer.name}
                    </div>
                    <div className="text-[11px] text-[#94A3B8] truncate">
                      OVR {activePlayer.ovr} · {selectedMode.subtitle}
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPlayerIdx((p) => p + 1)}
                  className="!border-[#334155] !bg-[#1E293B] !text-white !rounded-md !min-h-[38px] !px-2.5 text-[11px] font-medium shrink-0"
                >
                  Đổi cầu thủ
                </Button>
              </div>
            </section>
          ) : null}

          {/* Left Column (Web): Game Mode Menu matching screenshot left list */}
          <section
            className={`min-w-0 flex flex-col gap-3 ${
              isMobile ? 'w-full' : isTablet ? 'col-span-4' : 'col-span-3'
            }`}
          >
            <div className="flex flex-col gap-1 min-w-0">
              <div className="text-[11px] font-medium text-[#94A3B8] px-1">
                Chế độ đề xuất
              </div>
              <div className={isMobile ? 'grid grid-cols-2 gap-1.5' : 'flex flex-col gap-1'}>
                {featuredModes.map((mode) => {
                  const selected = selectedMode.id === mode.id
                  return (
                    <Button
                      key={mode.id}
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedModeId(mode.id)}
                      className={`!w-full !justify-between !rounded-md !min-h-[38px] !px-2.5 text-[12px] font-medium transition-colors ${
                        selected
                          ? '!border-l-4 !border-l-[#22BC4D] !border-[#22BC4D]/50 !bg-[#102A3A] !text-white'
                          : '!border-transparent !bg-[#0E1726]/80 hover:!bg-[#162338] !text-[#E2E8F0]'
                      }`}
                    >
                      <span className="truncate flex items-center gap-1.5 min-w-0">
                        {mode.accent ? (
                          <span className="px-1 py-0.5 rounded bg-[#0F766E] text-[9px] font-semibold text-white shrink-0">
                            {mode.badge}
                          </span>
                        ) : (
                          <PlayIcon className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                        )}
                        <span className="truncate">{mode.label}</span>
                      </span>
                      {mode.badge && !mode.accent ? (
                        <span className="px-1.5 py-0.5 rounded bg-[#1E293B] text-[10px] text-[#94A3B8] shrink-0">
                          {mode.badge}
                        </span>
                      ) : null}
                    </Button>
                  )
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1 pt-1 border-t border-[#1E293B] min-w-0">
              <div className="text-[11px] font-medium text-[#94A3B8] px-1">
                Chế độ tất cả
              </div>
              <div className={isMobile ? 'flex flex-wrap gap-1.5' : 'flex flex-col gap-1'}>
                {extraModes.map((mode) => {
                  const selected = selectedMode.id === mode.id
                  return (
                    <Button
                      key={mode.id}
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedModeId(mode.id)}
                      className={`${
                        isMobile ? '!min-h-[38px]' : '!w-full !justify-start !min-h-[34px]'
                      } !rounded-md !px-2.5 text-[12px] font-medium ${
                        selected
                          ? '!border-[#22BC4D]/60 !bg-[#102A3A] !text-white'
                          : '!border-transparent !bg-transparent hover:!bg-[#162338] !text-[#CBD5E1]'
                      }`}
                    >
                      <span className="truncate">{mode.label}</span>
                    </Button>
                  )
                })}
              </div>
            </div>
          </section>

          {/* Center Stage (Web): Stadium Jumbo Banner "THE WORLD'S GAME" + Neon FC Swoosh */}
          {!isMobile ? (
            <section
              className={`${
                isTablet ? 'col-span-4' : 'col-span-5'
              } min-w-0 flex flex-col gap-3`}
            >
              <div
                className="relative rounded-lg border border-[#1E3A5F] p-5 flex flex-col justify-between min-h-[260px]"
                style={{
                  background:
                    'linear-gradient(125deg, #091529 0%, #152C4E 48%, #0E3A2A 100%)'
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge className="!rounded !bg-[#0F172A]/80 !text-[#4ADE80] !border !border-[#22BC4D]/50 text-[11px] font-medium">
                    EA SPORTS · FC ONLINE
                  </Badge>
                  <span className="text-[11px] text-[#CBD5E1]">Sân vận động chính</span>
                </div>

                <div className="my-auto py-4 flex flex-col gap-2">
                  <div className="text-[12px] font-medium text-[#4ADE80] tracking-widest uppercase">
                    THE
                  </div>
                  <div className="text-[26px] font-semibold text-white leading-none tracking-tight">
                    WORLD&apos;S GAME
                  </div>
                  <div className="h-1.5 w-36 rounded bg-[#22BC4D]" />
                  <p className="text-[12px] text-[#CBD5E1] mt-1">
                    Chế độ đang chọn:{' '}
                    <span className="font-semibold text-white">{selectedMode.label}</span> —{' '}
                    {selectedMode.subtitle}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#FFFFFF]/10 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#94A3B8] truncate">
                    WORLD&apos;S GAME · Sẵn sàng ghép trận
                  </span>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => setTrainingActive((p) => !p)}
                    className="!bg-[#22BC4D] hover:!bg-[#1CA341] !text-[#06120B] !border-0 !rounded-md !min-h-[34px] !px-3.5 text-[12px] font-semibold shrink-0"
                  >
                    {trainingActive ? 'Đang tìm trận...' : 'Vào trận ngay'}
                  </Button>
                </div>
              </div>
            </section>
          ) : null}

          {/* Right Column: Promo Card + Player Pitch Card + Free Training */}
          <aside
            className={`min-w-0 flex flex-col gap-3 ${
              isMobile ? 'w-full' : 'col-span-4'
            }`}
          >
            {/* Event Banner Card matching "SỔ TAY HLV MÙA 31" */}
            <div
              className="rounded-lg border border-[#F59E0B]/40 p-3 flex flex-col gap-2 min-w-0"
              style={{
                background:
                  'linear-gradient(140deg, #0F172A 0%, #1E3A5F 42%, #78350F 100%)'
              }}
            >
              <div className="flex items-center justify-between gap-2 min-w-0">
                <Badge className="!rounded !bg-[#0F172A]/80 !text-[#FDE68A] !border-0 text-[10px] font-medium truncate">
                  {activePromo.tag}
                </Badge>
                <div className="flex items-center gap-1 shrink-0">
                  {PROMO_SLIDES.map((s, idx) => (
                    <Button
                      key={s.id}
                      variant="outline"
                      size="sm"
                      onClick={() => setPromoIdx(idx)}
                      aria-label={s.title}
                      className={`!p-0 ${
                        isMobile ? '!min-h-[36px] !min-w-[36px]' : '!min-h-[28px] !min-w-[28px]'
                      } !border-0 !rounded ${
                        promoIdx === idx
                          ? '!bg-[#FBBF24] !text-[#0F172A]'
                          : '!bg-[#0F172A]/60 !text-[#CBD5E1]'
                      } text-[10px] font-semibold`}
                    >
                      {idx + 1}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="bg-[#FEF3C7] text-[#1E293B] rounded-md px-3 py-2 text-center">
                <div className="text-[14px] font-semibold text-[#78350F] leading-snug">
                  {activePromo.title}
                </div>
                <div className="text-[10px] font-medium text-[#92400E] mt-0.5">
                  {activePromo.period} · {activePromo.sub}
                </div>
              </div>
            </div>

            {/* Pitch Player Card matching A. Rüdiger #22 */}
            {!isMobile ? (
              <div className="bg-[#0C1423]/95 border border-[#1E293B] rounded-lg p-3 flex flex-col gap-2.5 min-w-0">
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-md bg-[#F8FAFC] border border-[#22BC4D] text-[#0F172A] flex flex-col items-center justify-center shrink-0">
                      <span className="text-[12px] font-semibold leading-none">
                        {activePlayer.number}
                      </span>
                      <span className="text-[8px] font-medium text-[#15803D]">
                        {activePlayer.kit}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Badge className="!rounded !bg-[#1E293B] !text-[#FBBF24] !border-0 text-[10px] font-semibold shrink-0">
                          {activePlayer.code}
                        </Badge>
                        <span className="text-[13px] font-semibold text-white truncate">
                          {activePlayer.name}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#94A3B8] truncate">
                        OVR {activePlayer.ovr} · Đại diện sân cỏ
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPlayerIdx((p) => p + 1)}
                    className="!border-[#334155] !bg-[#111827] hover:!bg-[#1E293B] !text-white !rounded-md !min-h-[32px] !px-2.5 text-[11px] font-medium shrink-0"
                  >
                    Đổi
                  </Button>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setTrainingActive((p) => !p)}
                  className={`!w-full !rounded-md !min-h-[36px] text-[12px] font-medium gap-1.5 ${
                    trainingActive
                      ? '!border-[#22BC4D] !bg-[#064E3B] !text-white'
                      : '!border-[#334155] !bg-[#111827] hover:!bg-[#1E293B] !text-[#E2E8F0]'
                  }`}
                >
                  <SparklesIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                  <span>{trainingActive ? 'Đang mở Luyện Tập Tự Do' : 'Luyện Tập Tự Do'}</span>
                </Button>
              </div>
            ) : null}
          </aside>
        </main>

        {/* Bottom Dock Bar matching screenshot */}
        <footer
          className={`w-full border-t border-[#1E293B] bg-[#080D17]/95 flex flex-wrap items-center justify-between gap-2 ${
            isMobile ? 'px-2 py-2' : 'px-5 py-2'
          }`}
        >
          <div className="flex flex-wrap items-center gap-1 min-w-0">
            {(isMobile ? BOTTOM_DOCK_ITEMS.slice(0, 5) : BOTTOM_DOCK_ITEMS).map((label) => {
              const active = activeDock === label
              return (
                <Button
                  key={label}
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveDock(label)}
                  className={`!border-0 !rounded-md ${
                    isMobile ? '!min-h-[38px] !px-2 text-[11px]' : '!min-h-[34px] !px-2.5 text-[12px]'
                  } font-medium ${
                    active
                      ? '!bg-[#1E293B] !text-[#22BC4D]'
                      : '!bg-transparent hover:!bg-[#162032] !text-[#CBD5E1]'
                  }`}
                >
                  {label}
                </Button>
              )
            })}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <Button
              variant="outline"
              size="sm"
              aria-label="Chat"
              className={`!border-0 !bg-transparent hover:!bg-[#1E293B] !text-[#94A3B8] ${
                isMobile ? '!min-h-[38px] !min-w-[38px]' : '!min-h-[34px] !min-w-[34px]'
              } !px-1.5 !rounded`}
            >
              <MessageIcon className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              aria-label="Home"
              className={`!border-0 !bg-transparent hover:!bg-[#1E293B] !text-[#94A3B8] ${
                isMobile ? '!min-h-[38px] !min-w-[38px]' : '!min-h-[34px] !min-w-[34px]'
              } !px-1.5 !rounded`}
            >
              <HomeIcon className="w-4 h-4" />
            </Button>
            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                aria-label="Thông báo"
                onClick={() => setUnreadAlerts(0)}
                className={`!border-0 !bg-transparent hover:!bg-[#1E293B] !text-[#94A3B8] ${
                  isMobile ? '!min-h-[38px] !min-w-[38px]' : '!min-h-[34px] !min-w-[34px]'
                } !px-1.5 !rounded`}
              >
                <BellIcon className="w-4 h-4" />
              </Button>
              {unreadAlerts > 0 ? (
                <span className="pointer-events-none absolute -top-0.5 right-0 px-1 rounded bg-[#2772F0] text-white text-[9px] font-medium leading-tight">
                  {unreadAlerts}
                </span>
              ) : null}
            </div>
            <Button
              variant="outline"
              size="sm"
              aria-label="Bạn bè"
              className={`!border-0 !bg-transparent hover:!bg-[#1E293B] !text-[#94A3B8] ${
                isMobile ? '!min-h-[38px] !min-w-[38px]' : '!min-h-[34px] !min-w-[34px]'
              } !px-1.5 !rounded`}
            >
              <UsersIcon className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              aria-label="Cài đặt"
              className={`!border-0 !bg-transparent hover:!bg-[#1E293B] !text-[#94A3B8] ${
                isMobile ? '!min-h-[38px] !min-w-[38px]' : '!min-h-[34px] !min-w-[34px]'
              } !px-1.5 !rounded`}
            >
              <SettingsIcon className="w-4 h-4" />
            </Button>
          </div>
        </footer>
      </ScalablyUIProvider>
    </div>
  )
}
