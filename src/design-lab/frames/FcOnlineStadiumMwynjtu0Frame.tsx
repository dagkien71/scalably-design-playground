import React, { useMemo, useState } from 'react'
import {
  Alert,
  Badge,
  BellIcon,
  Button,
  CheckIcon,
  CloseIcon,
  HomeIcon,
  Input,
  MessageIcon,
  PlayIcon,
  ScalablyUIProvider,
  SearchIcon,
  SettingsIcon,
  ShieldIcon,
  SparklesIcon,
  StarIcon,
  StoreIcon,
  UserIcon,
  UsersIcon
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { LabModal } from '../labPortal'

type ModeGroup = 'recommended' | 'all'

interface LobbyModeItem {
  id: string
  group: ModeGroup
  label: string
  enLabel: string
  tag?: string
  queueNote: string
}

interface SquadPlayerItem {
  id: string
  seasonCode: string
  name: string
  jersey: string
  kitSponsor: string
  ovr: number
  role: string
  accentHex: string
}

interface PromoCampaignItem {
  id: string
  eyebrow: string
  headline: string
  subline: string
  dateRange: string
  badgeText: string
}

const TOP_NAV_ITEMS = [
  { id: 'team-rep', vi: 'Đại diện thông đội', en: 'Club Overview' },
  { id: 'club-house', vi: 'Club House', en: 'Club House' },
  { id: 'player-mgr', vi: 'Quản lý cầu thủ', en: 'Squad Roster' },
  { id: 'formation', vi: 'Quản lý đội hình', en: 'Formation' },
  { id: 'guide', vi: 'Hướng dẫn chơi', en: 'Play Guide' }
] as const

const LOBBY_MODES: LobbyModeItem[] = [
  {
    id: 'xh-1v1',
    group: 'recommended',
    label: 'Đấu XH 1vs1',
    enLabel: 'Ranked 1vs1',
    tag: '1',
    queueNote: 'Thách Đấu · Challenger Season · Tìm trận 1vs1 theo ELO hiện tại'
  },
  {
    id: 'xh-sim',
    group: 'recommended',
    label: 'Đấu XH Giả Lập',
    enLabel: 'Manager Ranked',
    queueNote: 'Chỉ đạo chiến thuật tự động từ băng ghế HLV'
  },
  {
    id: 'xh-2v2',
    group: 'recommended',
    label: 'Đấu XH 2vs2',
    enLabel: 'Ranked 2vs2',
    queueNote: 'Lập tổ đội 2 người leo hạng cùng bạn bè'
  },
  {
    id: 'quick-match',
    group: 'recommended',
    label: 'QUICK MATCH',
    enLabel: 'Quick Match',
    queueNote: 'Ghép trận giao hữu nhanh toàn máy chủ VN'
  },
  {
    id: 'entertainment',
    group: 'recommended',
    label: 'Mode giải trí',
    enLabel: 'Arcade Modes',
    queueNote: 'Chế độ đặc biệt luật tự do cuối tuần'
  },
  {
    id: 'volta-live',
    group: 'recommended',
    label: 'Volta Live',
    enLabel: 'Volta Live',
    tag: 'VOLTA',
    queueNote: 'Bóng đá đường phố 4vs4 kỹ thuật cao'
  },
  {
    id: 'custom-hub',
    group: 'all',
    label: 'Trung tâm tùy chỉnh',
    enLabel: 'Custom Lobby',
    queueNote: 'Tạo phòng đấu mời trực tiếp HLV khác'
  },
  {
    id: 'arena',
    group: 'all',
    label: 'Arena',
    enLabel: 'Arena Cup',
    queueNote: 'Đấu trường loại trực tiếp nhận gói cầu thủ'
  },
  {
    id: 'squad-battle',
    group: 'all',
    label: 'Squad Battle',
    enLabel: 'Squad Battle',
    queueNote: 'Chinh phục đội hình tiêu biểu hàng tuần'
  }
]

const SQUAD_PLAYERS: SquadPlayerItem[] = [
  {
    id: 'rudiger',
    seasonCode: 'CU',
    name: 'A. Rüdiger',
    jersey: '22',
    kitSponsor: 'LUCAS',
    ovr: 116,
    role: 'CB · Trung vệ thép',
    accentHex: '#10B981'
  },
  {
    id: 'bellingham',
    seasonCode: '24TS',
    name: 'J. Bellingham',
    jersey: '5',
    kitSponsor: 'MADRID',
    ovr: 118,
    role: 'CAM · Nhạc trưởng',
    accentHex: '#2772F0'
  },
  {
    id: 'son',
    seasonCode: 'ICON',
    name: 'H. M. Son',
    jersey: '7',
    kitSponsor: 'SEOUL',
    ovr: 117,
    role: 'LW · Tiền đạo cánh',
    accentHex: '#F59E0B'
  }
]

const PROMO_CARDS: PromoCampaignItem[] = [
  {
    id: 'hlv-31',
    eyebrow: 'ALL-STAR · SÁT CÁNH SIÊU SAO',
    headline: 'SỔ TAY HLV MÙA 31',
    subline: '26 UNDROPPABLE PLAYERS',
    dateRange: '04.11 - 30.11.2026',
    badgeText: 'ONLINE'
  },
  {
    id: 'challenger-pass',
    eyebrow: 'SEASON REWARD · CHALLENGER',
    headline: 'QUÀ XẾP HẠNG THÁNG 11',
    subline: 'NHẬN GÓI ICONS & 1.5B BP',
    dateRange: 'ƯU ĐÃI ĐẶC QUYỀN SVIP',
    badgeText: 'SVIP'
  }
]

const DOCK_LINKS = [
  { id: 'register', vi: 'Đăng ký cầu thủ', en: 'Register' },
  { id: 'missions', vi: 'Trung tâm nhiệm vụ', en: 'Missions' },
  { id: 'locker', vi: 'Phòng thay đồ', en: 'Locker' },
  { id: 'ttcn', vi: 'TTCN', en: 'Market' },
  { id: 'follow', vi: 'Theo dõi', en: 'Following' },
  { id: 'items', vi: 'Vật phẩm', en: 'Inventory' },
  { id: 'shop', vi: 'Shop', en: 'Shop' },
  { id: 'clb', vi: 'CLB', en: 'Club' },
  { id: 'events', vi: 'Sự kiện', en: 'Events' }
] as const

export default function FcOnlineStadiumMwynjtu0Frame() {
  const { containerRef, isMobile, isTablet, isDesktop } = useArtboardDevice(1280)

  const [lang, setLang] = useState<'vi' | 'en'>('vi')
  const [activeNav, setActiveNav] = useState<string>('team-rep')
  const [selectedModeId, setSelectedModeId] = useState<string>('xh-1v1')
  const [playerIndex, setPlayerIndex] = useState(0)
  const [promoIndex, setPromoIndex] = useState(0)
  const [activeDock, setActiveDock] = useState<string>('clb')
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [promoModalOpen, setPromoModalOpen] = useState(false)
  const [chatModalOpen, setChatModalOpen] = useState(false)
  const [matchStatusMsg, setMatchStatusMsg] = useState('')
  const [unreadCount, setUnreadCount] = useState(1)

  const currentMode = useMemo(
    () => LOBBY_MODES.find((m) => m.id === selectedModeId) ?? LOBBY_MODES[0],
    [selectedModeId]
  )
  const currentPlayer = SQUAD_PLAYERS[playerIndex % SQUAD_PLAYERS.length]
  const currentPromo = PROMO_CARDS[promoIndex % PROMO_CARDS.length]

  const recommendedModes = LOBBY_MODES.filter((m) => m.group === 'recommended')
  const allModes = LOBBY_MODES.filter((m) => m.group === 'all')

  const handleModeClick = (mode: LobbyModeItem) => {
    setSelectedModeId(mode.id)
    setMatchStatusMsg(
      lang === 'vi'
        ? `Đã chọn chế độ "${mode.label}" — sẵn sàng ghép trận.`
        : `Selected "${mode.enLabel}" — ready for matchmaking.`
    )
  }

  return (
    <div
      ref={containerRef}
      className={`w-full ${
        isMobile ? '' : 'min-h-[820px]'
      } bg-[#09111E] text-[#F8FAFC] font-['Poppins','Noto_Sans_JP',sans-serif] flex flex-col justify-between`}
      style={{
        background:
          'radial-gradient(ellipse at 50% 34%, rgba(30, 64, 175, 0.34), rgba(9, 17, 30, 0.96) 62%), linear-gradient(180deg, #070C16 0%, #102033 58%, #15341B 84%, #1E471E 100%)'
      }}
    >
      <ScalablyUIProvider>
        {/* TOP HEADER & STADIUM NAV */}
        <header className="w-full border-b border-white/10 bg-[#0A111D]/90">
          {/* Account & SVIP Strip */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 ${
              isMobile ? 'px-2.5 py-2' : 'px-5 py-2'
            } border-b border-white/10 min-w-0`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {isDesktop ? (
                <div className="hidden-note flex items-center gap-1.5 text-[10px] text-[#CBD5E1] shrink-0">
                  <span className="px-1.5 py-0.5 rounded bg-black/50 border border-white/20 font-semibold text-white">
                    00+
                  </span>
                  <span className="max-w-[165px] leading-tight text-[#94A3B8]">
                    Chơi quá 180 phút một ngày sẽ ảnh hưởng xấu đến sức khỏe.
                  </span>
                </div>
              ) : null}

              {/* Challenger Shield Crest */}
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className="w-9 h-9 rounded-lg border border-[#F59E0B]/70 flex flex-col items-center justify-center shrink-0"
                  style={{
                    background: 'linear-gradient(135deg, #1E3A8A 0%, #0F172A 65%, #78350F 100%)'
                  }}
                >
                  <ShieldIcon className="w-4 h-4 text-[#FBBF24]" />
                  <span className="text-[7px] font-semibold tracking-tight text-[#38BDF8] leading-none">
                    CHALLENGER
                  </span>
                </div>

                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-[13px] font-semibold text-white truncate">TWxDTK</span>
                  <span className="px-1.5 py-0.5 rounded bg-white/10 text-[11px] text-[#CBD5E1] font-medium shrink-0">
                    248
                  </span>
                  {!isMobile ? (
                    <span className="inline-flex items-center gap-1 text-[12px] text-[#E2E8F0] truncate ml-1">
                      <UserIcon className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
                      <span>59saigon</span>
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Right: Search, Language, SVIP, BP Currency */}
            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                variant="outline"
                size="sm"
                type="button"
                aria-label="Search coach"
                onClick={() => setSearchOpen((prev) => !prev)}
                className={`!border-white/20 !bg-[#111C2D] hover:!bg-[#1C2C44] !text-[#E2E8F0] !rounded ${
                  isMobile ? '!min-h-[42px] !min-w-[42px]' : '!min-h-[32px]'
                } !px-2.5`}
              >
                <SearchIcon className="w-3.5 h-3.5" />
              </Button>

              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
                className={`!border-white/20 !bg-[#111C2D] hover:!bg-[#1C2C44] !text-[#CBD5E1] !rounded ${
                  isMobile ? '!min-h-[42px]' : '!min-h-[32px]'
                } !px-2.5 text-[11px] font-medium`}
              >
                {lang === 'vi' ? 'VN' : 'EN'}
              </Button>

              <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-[#141F31] border border-[#F59E0B]/40">
                <span className="text-[11px] font-semibold text-[#FBBF24] tracking-wide">SVIP</span>
                <span className="text-[#CBD5E1] text-[12px] font-semibold">3.87B</span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] inline-block shrink-0" />
              </div>
            </div>
          </div>

          {searchOpen ? (
            <div className="px-3 py-2 bg-[#0F1828] border-b border-white/10 flex items-center gap-2 min-w-0">
              <div className="flex-1 min-w-0">
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={lang === 'vi' ? 'Tìm HLV, CLB hoặc cầu thủ...' : 'Search club or player...'}
                  className="!bg-[#09111E] !border-white/20 !text-white !rounded-md !min-h-[36px] text-[12px]"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={() => {
                  if (searchTerm.trim()) {
                    setMatchStatusMsg(`Tìm thấy hồ sơ HLV "${searchTerm.trim()}" tại máy chủ VN.`)
                  }
                  setSearchOpen(false)
                }}
                className="!border-[#2772F0] !bg-[#36499B] !text-white !rounded-md !min-h-[38px] text-[12px]"
              >
                {lang === 'vi' ? 'Tìm' : 'Go'}
              </Button>
            </div>
          ) : null}

          {/* Stadium Glowing Nav Tabs */}
          <nav
            aria-label="Primary club navigation"
            className={`w-full ${
              isMobile ? 'px-2 py-1.5' : 'px-5 py-1.5'
            } flex flex-wrap items-center gap-1.5`}
            style={{
              background:
                'linear-gradient(90deg, rgba(24, 59, 179, 0.85) 0%, rgba(109, 40, 217, 0.82) 38%, rgba(29, 78, 216, 0.65) 75%, rgba(10, 17, 29, 0.9) 100%)'
            }}
          >
            {TOP_NAV_ITEMS.map((tab) => {
              const active = activeNav === tab.id
              return (
                <Button
                  key={tab.id}
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() => setActiveNav(tab.id)}
                  className={`!border-0 !rounded-md ${
                    isMobile ? '!min-h-[42px] !px-2.5 text-[12px]' : '!min-h-[34px] !px-3.5 text-[13px]'
                  } font-medium transition ${
                    active
                      ? '!bg-white/20 !text-white shadow-xs'
                      : '!bg-transparent hover:!bg-white/10 !text-white/80'
                  }`}
                >
                  {lang === 'vi' ? tab.vi : tab.en}
                </Button>
              )
            })}
          </nav>
        </header>

        {/* CENTER STADIUM ARENA */}
        <main
          className={`flex-1 w-full ${
            isMobile ? 'px-2 py-2.5 flex flex-col gap-3' : isTablet ? 'p-4 grid grid-cols-12 gap-4' : 'px-6 py-5 grid grid-cols-12 gap-5 items-center'
          } min-w-0`}
        >
          {/* LEFT: Game Mode Selector List */}
          <section
            aria-label="Game modes"
            className={`${
              isDesktop ? 'col-span-4' : isTablet ? 'col-span-5' : 'w-full'
            } flex flex-col gap-2 min-w-0 bg-[#0A1322]/75 border border-white/10 rounded-lg ${
              isMobile ? 'p-2.5' : 'p-4'
            }`}
          >
            <div className="flex items-center justify-between gap-2 min-w-0">
              <span className="text-[11px] uppercase tracking-wider text-[#94A3B8] font-medium">
                {lang === 'vi' ? 'Chế độ đề xuất' : 'Recommended Modes'}
              </span>
              <Badge className="!rounded !bg-[#36499B]/80 !text-white !border-0 text-[10px] font-medium">
                {currentMode.label}
              </Badge>
            </div>

            <div className="flex flex-col gap-1 min-w-0">
              {recommendedModes.map((mode) => {
                const isSelected = selectedModeId === mode.id
                return (
                  <Button
                    key={mode.id}
                    variant="outline"
                    size="sm"
                    type="button"
                    onClick={() => handleModeClick(mode)}
                    className={`!w-full !justify-between !border ${
                      isSelected
                        ? '!bg-[#36499B]/85 !border-[#38BDF8]/70 !text-white'
                        : '!bg-white/5 hover:!bg-white/10 !border-transparent !text-[#E2E8F0]'
                    } !rounded-md ${
                      isMobile ? '!min-h-[44px] !px-2.5' : '!min-h-[38px] !px-3'
                    } text-[13px] font-medium`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {mode.tag === 'VOLTA' ? (
                        <span className="text-[10px] font-semibold italic tracking-wider px-1.5 py-0.5 rounded bg-[#14B8A6]/20 text-[#2DD4BF] shrink-0">
                          VOLTA
                        </span>
                      ) : mode.tag ? (
                        <span className="w-5 h-5 rounded-full border border-white/40 bg-white/10 flex items-center justify-center text-[10px] font-semibold text-white shrink-0">
                          {mode.tag}
                        </span>
                      ) : (
                        <PlayIcon className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                      )}
                      <span className="truncate">{lang === 'vi' ? mode.label : mode.enLabel}</span>
                    </span>
                    {isSelected ? <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" /> : null}
                  </Button>
                )
              })}
            </div>

            <div className="pt-2 border-t border-white/10 flex flex-col gap-1 min-w-0">
              <span className="text-[11px] uppercase tracking-wider text-[#94A3B8] font-medium mb-0.5">
                {lang === 'vi' ? 'Chế độ tất cả' : 'All Modes'}
              </span>
              <div className={`${isMobile ? 'grid grid-cols-1 gap-1' : 'flex flex-col gap-1'}`}>
                {allModes.map((mode) => {
                  const isSelected = selectedModeId === mode.id
                  return (
                    <Button
                      key={mode.id}
                      variant="outline"
                      size="sm"
                      type="button"
                      onClick={() => handleModeClick(mode)}
                      className={`!w-full !justify-start !border-0 ${
                        isSelected
                          ? '!bg-[#36499B]/80 !text-white'
                          : '!bg-transparent hover:!bg-white/10 !text-[#CBD5E1]'
                      } !rounded-md ${
                        isMobile ? '!min-h-[42px] !px-2.5' : '!min-h-[34px] !px-3'
                      } text-[12px] font-medium`}
                    >
                      <span className="truncate">{lang === 'vi' ? mode.label : mode.enLabel}</span>
                    </Button>
                  )
                })}
              </div>
            </div>
          </section>

          {/* CENTER: Stadium Jumbotron + Featured Kit Player */}
          <section
            aria-label="Stadium hero stage"
            className={`${
              isDesktop ? 'col-span-5' : isTablet ? 'col-span-7' : 'w-full'
            } flex flex-col gap-3 min-w-0`}
          >
            {/* Jumbotron + Pitch Artwork Card */}
            <div
              className="relative rounded-lg border border-white/15 p-3.5 flex flex-col justify-between min-w-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 42%, rgba(20, 184, 166, 0.24), rgba(15, 23, 42, 0.94) 68%), linear-gradient(180deg, #0D1B2A 0%, #111827 72%, #1D4B1B 100%)'
              }}
            >
              {/* Jumbotron Banner */}
              <div className="flex items-start justify-between gap-2 min-w-0">
                <div className="min-w-0">
                  <div className="text-[10px] tracking-widest text-[#38BDF8] font-medium uppercase">
                    EA SPORTS · FC ONLINE
                  </div>
                  <h1 className="text-[18px] font-semibold text-white leading-tight mt-0.5 break-words">
                    THE WORLD&apos;S GAME
                  </h1>
                  <p className="text-[11px] text-[#94A3B8] mt-1 break-words">
                    {currentMode.queueNote}
                  </p>
                </div>

                <span className="px-2 py-0.5 rounded bg-[#10B981]/20 border border-[#10B981]/40 text-[#34D399] text-[10px] font-medium shrink-0">
                  OVR {currentPlayer.ovr}
                </span>
              </div>

              {/* Pitch Graphic & Player Jersey Preview */}
              <div className="my-3 flex items-center justify-between gap-3 min-w-0 px-2 py-3 rounded-md border border-white/10 bg-[#0A1320]/70">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
                    {currentPlayer.role}
                  </span>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-1.5 py-0.5 rounded bg-[#2772F0] text-white text-[10px] font-semibold">
                      {currentPlayer.seasonCode}
                    </span>
                    <span className="text-[15px] font-semibold text-white">
                      {currentPlayer.name}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#34D399]">
                    VOLTA LIVE · WORLD&apos;S GAME
                  </span>
                </div>

                {/* Stylized #22 Kit Silhouette (SVG matching white & green stadium jersey) */}
                <svg
                  viewBox="0 0 88 96"
                  aria-hidden="true"
                  className="w-16 h-18 shrink-0"
                >
                  <path
                    d="M26 14 L62 14 L74 28 L66 36 L60 30 L60 80 L28 80 L28 30 L22 36 L14 28 Z"
                    fill="#F8FAFC"
                    stroke={currentPlayer.accentHex}
                    strokeWidth="2.5"
                  />
                  <rect x="28" y="14" width="32" height="5" fill={currentPlayer.accentHex} />
                  <text
                    x="44"
                    y="33"
                    textAnchor="middle"
                    fontSize="7"
                    fontWeight="600"
                    fill="#0F172A"
                  >
                    {currentPlayer.name.split(' ').pop()?.toUpperCase()}
                  </text>
                  <text
                    x="44"
                    y="54"
                    textAnchor="middle"
                    fontSize="18"
                    fontWeight="600"
                    fill="#111827"
                  >
                    {currentPlayer.jersey}
                  </text>
                  <rect x="33" y="61" width="22" height="7" rx="2" fill="#2772F0" />
                  <text
                    x="44"
                    y="66.5"
                    textAnchor="middle"
                    fontSize="5"
                    fontWeight="600"
                    fill="#FFFFFF"
                  >
                    {currentPlayer.kitSponsor}
                  </text>
                </svg>
              </div>

              {/* Pitch Controls: Switch Active Player + Free Training */}
              <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() => setPlayerIndex((prev) => prev + 1)}
                  className={`!border-white/20 !bg-[#0F172A]/90 hover:!bg-[#1E293B] !text-white !rounded-md ${
                    isMobile ? '!min-h-[42px] flex-1' : '!min-h-[34px]'
                  } text-[12px] font-medium gap-1.5`}
                >
                  <span className="px-1 py-0.5 rounded bg-[#6D28D9] text-white text-[10px] font-semibold">
                    {currentPlayer.seasonCode}
                  </span>
                  <span className="truncate">{currentPlayer.name}</span>
                  <span className="text-[#94A3B8] text-[10px]">▴</span>
                </Button>

                <Button
                  variant="default"
                  size="sm"
                  type="button"
                  onClick={() =>
                    setMatchStatusMsg(
                      lang === 'vi'
                        ? `Đang vào sân tập tự do với ${currentPlayer.name} (#${currentPlayer.jersey})...`
                        : `Entering Free Practice Pitch with ${currentPlayer.name} (#${currentPlayer.jersey})...`
                    )
                  }
                  className={`!bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-md ${
                    isMobile ? '!min-h-[42px] flex-1' : '!min-h-[34px]'
                  } text-[12px] font-medium`}
                >
                  {lang === 'vi' ? 'Luyện Tập Tự Do' : 'Free Training'}
                </Button>
              </div>
            </div>

            {matchStatusMsg ? (
              <Alert
                status="info"
                title={lang === 'vi' ? 'Trạng thái phòng chờ' : 'Lobby Status'}
                description={matchStatusMsg}
              />
            ) : null}
          </section>

          {/* RIGHT: ALL-STAR & SỔ TAY HLV MÙA 31 Promo + Coach Chat */}
          <aside
            aria-label="Event banners"
            className={`${
              isDesktop ? 'col-span-3' : isTablet ? 'col-span-12' : 'w-full'
            } flex flex-col gap-2.5 min-w-0`}
          >
            {/* Upper All-Star Strip */}
            <div
              className="rounded-lg border border-[#F59E0B]/40 p-3 flex items-center justify-between gap-2 min-w-0"
              style={{
                background: 'linear-gradient(135deg, #2E1065 0%, #1E1B4B 60%, #0F172A 100%)'
              }}
            >
              <div className="min-w-0">
                <div className="text-[10px] font-semibold text-[#FBBF24] tracking-wider truncate">
                  ALL-STAR
                </div>
                <div className="text-[12px] font-medium text-white truncate">
                  {currentPromo.eyebrow}
                </div>
              </div>
              <SparklesIcon className="w-5 h-5 text-[#FBBF24] shrink-0" />
            </div>

            {/* Golden Cream Banner: SỔ TAY HLV MÙA 31 */}
            <div
              className="rounded-lg border border-[#F59E0B]/70 p-3.5 text-[#1F2937] flex flex-col gap-2 min-w-0"
              style={{
                background: 'linear-gradient(180deg, #FFFDF5 0%, #FDE68A 100%)'
              }}
            >
              <div className="flex items-center justify-between gap-2 min-w-0">
                <span className="px-1.5 py-0.5 rounded bg-[#111827] text-[#FBBF24] text-[10px] font-semibold shrink-0">
                  FC ONLINE
                </span>
                <span className="text-[10px] font-semibold text-[#78350F] truncate">
                  {currentPromo.badgeText}
                </span>
              </div>

              <div className="min-w-0">
                <h2 className="text-[17px] font-semibold text-[#78350F] leading-tight break-words">
                  {currentPromo.headline}
                </h2>
                <p className="text-[11px] font-medium text-[#451A03] mt-0.5 break-words">
                  {currentPromo.subline}
                </p>
                <p className="text-[10px] text-[#92400E] mt-1">{currentPromo.dateRange}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  {PROMO_CARDS.map((slide, idx) => (
                    <Button
                      key={slide.id}
                      variant="outline"
                      size="sm"
                      type="button"
                      aria-label={`Slide ${idx + 1}`}
                      onClick={() => setPromoIndex(idx)}
                      className={`!p-0 !rounded-full ${
                        isMobile ? '!min-w-[36px] !min-h-[36px]' : '!min-w-[20px] !min-h-[20px]'
                      } ${
                        idx === promoIndex % PROMO_CARDS.length
                          ? '!bg-[#78350F] !border-[#78350F] !text-white'
                          : '!bg-white/70 !border-[#B45309]/40 !text-[#78350F]'
                      } text-[10px]`}
                    >
                      {idx + 1}
                    </Button>
                  ))}
                </div>

                <Button
                  variant="default"
                  size="sm"
                  type="button"
                  onClick={() => setPromoModalOpen(true)}
                  className={`!bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-md ${
                    isMobile ? '!min-h-[42px]' : '!min-h-[32px]'
                  } text-[12px] font-medium`}
                >
                  {lang === 'vi' ? 'Mở Sổ Tay' : 'Open Pass'}
                </Button>
              </div>
            </div>

            {/* Coach Chat Bubble Trigger */}
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() => setChatModalOpen(true)}
              className={`!w-full !justify-between !border-white/15 !bg-[#1A1B3A] hover:!bg-[#262857] !text-white !rounded-lg ${
                isMobile ? '!min-h-[44px]' : '!min-h-[38px]'
              } !px-3 text-[12px] font-medium`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <MessageIcon className="w-4 h-4 text-[#A78BFA] shrink-0" />
                <span className="truncate">
                  {lang === 'vi' ? 'Kênh HLV & Thông báo CLB' : 'Club Chat & Notices'}
                </span>
              </span>
              <span className="px-1.5 py-0.5 rounded bg-[#2772F0] text-white text-[10px] shrink-0">
                {unreadCount}
              </span>
            </Button>
          </aside>
        </main>

        {/* BOTTOM DOCK BAR */}
        <footer
          className={`w-full border-t border-white/10 bg-[#070D17]/95 ${
            isMobile ? 'px-2 py-2' : 'px-5 py-2'
          } flex flex-wrap items-center justify-between gap-2 min-w-0`}
        >
          <div className="flex flex-wrap items-center gap-1 min-w-0">
            {DOCK_LINKS.map((item) => {
              const active = activeDock === item.id
              return (
                <Button
                  key={item.id}
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() => {
                    setActiveDock(item.id)
                    setMatchStatusMsg(
                      lang === 'vi'
                        ? `Đang mở phân khu "${item.vi}"`
                        : `Opening "${item.en}" section`
                    )
                  }}
                  className={`!border-0 !rounded-md ${
                    isMobile ? '!min-h-[40px] !px-2 text-[11px]' : '!min-h-[32px] !px-2.5 text-[12px]'
                  } font-medium ${
                    active
                      ? '!bg-white/15 !text-white'
                      : '!bg-transparent hover:!bg-white/10 !text-[#94A3B8]'
                  }`}
                >
                  {lang === 'vi' ? item.vi : item.en}
                </Button>
              )
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant="outline"
              size="sm"
              type="button"
              aria-label="Messages"
              onClick={() => setChatModalOpen(true)}
              className={`!border-white/15 !bg-white/5 hover:!bg-white/15 !text-[#CBD5E1] !rounded-md ${
                isMobile ? '!min-h-[42px] !min-w-[42px]' : '!min-h-[32px]'
              }`}
            >
              <MessageIcon className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              type="button"
              aria-label="Club Home"
              onClick={() => setActiveNav('club-house')}
              className={`!border-white/15 !bg-white/5 hover:!bg-white/15 !text-[#CBD5E1] !rounded-md ${
                isMobile ? '!min-h-[42px] !min-w-[42px]' : '!min-h-[32px]'
              }`}
            >
              <HomeIcon className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              type="button"
              aria-label="Notifications"
              onClick={() => setUnreadCount(0)}
              className={`!border-white/15 !bg-white/5 hover:!bg-white/15 !text-[#CBD5E1] !rounded-md ${
                isMobile ? '!min-h-[42px] !min-w-[42px]' : '!min-h-[32px]'
              } gap-1`}
            >
              <BellIcon className="w-4 h-4" />
              {unreadCount > 0 ? (
                <span className="px-1 rounded bg-[#2772F0] text-white text-[10px]">
                  {unreadCount}
                </span>
              ) : null}
            </Button>
            <Button
              variant="outline"
              size="sm"
              type="button"
              aria-label="Friends"
              onClick={() => setActiveNav('player-mgr')}
              className={`!border-white/15 !bg-white/5 hover:!bg-white/15 !text-[#CBD5E1] !rounded-md ${
                isMobile ? '!min-h-[42px] !min-w-[42px]' : '!min-h-[32px]'
              }`}
            >
              <UsersIcon className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              type="button"
              aria-label="Store"
              onClick={() => setActiveDock('shop')}
              className={`!border-white/15 !bg-white/5 hover:!bg-white/15 !text-[#CBD5E1] !rounded-md ${
                isMobile ? '!min-h-[42px] !min-w-[42px]' : '!min-h-[32px]'
              }`}
            >
              <StoreIcon className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              type="button"
              aria-label="Settings"
              onClick={() => setMatchStatusMsg('Đã mở Cài đặt đồ họa & Âm thanh trận đấu.')}
              className={`!border-white/15 !bg-white/5 hover:!bg-white/15 !text-[#CBD5E1] !rounded-md ${
                isMobile ? '!min-h-[42px] !min-w-[42px]' : '!min-h-[32px]'
              }`}
            >
              <SettingsIcon className="w-4 h-4" />
            </Button>
          </div>
        </footer>

        {/* PROMO MODAL: SỔ TAY HLV MÙA 31 */}
        <LabModal
          isOpen={promoModalOpen}
          onClose={() => setPromoModalOpen(false)}
          size="sm"
          title="Sổ Tay HLV Mùa 31 · 26 Undroppable Players"
          description="Thời gian sự kiện: 04.11 - 30.11.2026"
        >
          <div className="flex flex-col gap-3 text-[12px] text-[#232323]">
            <div className="p-3 rounded-lg border border-[#E6E8EC] bg-[#F8FAFF] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <StarIcon className="w-4 h-4 text-[#F59E0B]" />
                <span className="font-medium">Mở khóa mốc 26 cầu thủ Undroppable</span>
              </div>
              <Badge className="!rounded !bg-[#EAF8EF] !text-[#22BC4D] !border-0 text-[11px] font-medium">
                SVIP Active
              </Badge>
            </div>
            <p className="text-[#777E90] leading-relaxed">
              Hoàn thành nhiệm vụ Đấu XH 1vs1 và Volta Live mỗi ngày để nhận điểm Sổ Tay và mở gói
              cầu thủ giới hạn mùa giải mới.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#E6E8EC]">
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={() => setPromoModalOpen(false)}
                className="!rounded-md !border-[#E6E8EC] !min-h-[36px] gap-1"
              >
                <CloseIcon className="w-3.5 h-3.5" />
                <span>Đóng</span>
              </Button>
              <Button
                variant="default"
                size="sm"
                type="button"
                onClick={() => {
                  setPromoModalOpen(false)
                  setMatchStatusMsg('Đã kích hoạt nhiệm vụ Sổ Tay HLV Mùa 31!')
                }}
                className="!rounded-md !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !min-h-[36px]"
              >
                Nhận Nhiệm Vụ
              </Button>
            </div>
          </div>
        </LabModal>

        {/* COACH CHAT MODAL */}
        <LabModal
          isOpen={chatModalOpen}
          onClose={() => setChatModalOpen(false)}
          size="sm"
          title="Kênh HLV · 59saigon (TWxDTK)"
          description="Tin nhắn tổ đội & thông báo CLB"
        >
          <div className="flex flex-col gap-2.5 text-[12px]">
            <div className="p-2.5 rounded-md border border-[#E6E8EC] bg-[#F8FAFF]">
              <div className="font-medium text-[#232323]">Hệ thống Xếp Hạng Challenger</div>
              <div className="text-[#777E90] mt-0.5">
                Phần thưởng cuối mùa 31 đã sẵn sàng nhận tại Trung tâm nhiệm vụ.
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                variant="default"
                size="sm"
                type="button"
                onClick={() => {
                  setUnreadCount(0)
                  setChatModalOpen(false)
                }}
                className="!rounded-md !bg-[#36499B] !text-white !min-h-[36px]"
              >
                Đã xem
              </Button>
            </div>
          </div>
        </LabModal>
      </ScalablyUIProvider>
    </div>
  )
}
