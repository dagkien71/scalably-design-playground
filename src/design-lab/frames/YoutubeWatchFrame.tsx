import React, { useEffect, useState } from 'react'
import {
  Avatar,
  AvatarFallback,
  Badge,
  BellIcon,
  Button,
  CheckIcon,
  ChevronRightIcon,
  CloseIcon,
  Input,
  LikeIcon,
  ListIcon,
  MoreHorizontalIcon,
  PauseCircleIcon,
  PlayIcon,
  PlusIcon,
  RotateRightIcon,
  ScalablyUIProvider,
  SearchIcon,
  ShareIcon,
  SparklesIcon,
  ToNextIcon,
  ToPreviousIcon,
  VerifiedIcon,
  YoutubeIcon
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'

interface YoutubeTrack {
  id: string
  title: string
  channel: string
  viewsLabel: string
  duration: string
  durationSec: number
  category: 'all' | 'search' | 'related'
  lyricLine1: string
  lyricLine2: string
  thumbAccent: string
  thumbMood: 'highway' | 'autumn' | 'ballad' | 'cafe' | 'rain'
  overlayLabel: string
}

const YOUTUBE_TRACKS: YoutubeTrack[] = [
  {
    id: 'bui-chill-2026',
    title:
      'Nhạc Chill Nhẹ Nhàng - BXH Nhạc Chill TikTok Triệu View - Nhạc Lofi Chill Buồn Nhẹ Nhàng 2026',
    channel: 'Bụi Chill',
    viewsLabel: '1,4 Tr lượt xem · 2 tuần trước',
    duration: '1:23:27',
    durationSec: 5007,
    category: 'search',
    lyricLine1: 'cùng em âm nhạc tìm vui trong cuộc sống',
    lyricLine2: 'Và em sẽ thấu hạnh phúc là gì ca hát âm nhạc em',
    thumbAccent: '#1D4ED8',
    thumbMood: 'highway',
    overlayLabel: 'Bụi Chill'
  },
  {
    id: 'gio-thu-tran-ve',
    title: 'Playlist nên nghe gì khi gió Thu tràn về? · Playlist Nhạc Chill Mùa Thu nhẹ nhàng',
    channel: 'chill out',
    viewsLabel: '3 Tr lượt xem · 2 tháng trước',
    duration: '1:23:27',
    durationSec: 5007,
    category: 'search',
    lyricLine1: 'Gió thu tràn về trên từng con phố nhỏ chiều nay',
    lyricLine2: 'Một tách cà phê ấm cùng giai điệu dịu êm',
    thumbAccent: '#6B7280',
    thumbMood: 'autumn',
    overlayLabel: 'Gió Thu Tràn Về'
  },
  {
    id: 'ha-an-huy-duong-domic',
    title: 'Hà An Huy x Dương Domic | Tuyển Tập Top HITS Triệu View | Chậm Lại Một Nhịp',
    channel: 'Dư Âm Ballad',
    viewsLabel: '117 N lượt xem · 3 tuần trước',
    duration: '1:29:34',
    durationSec: 5374,
    category: 'related',
    lyricLine1: 'Đèn đường khuya hắt bóng những nhịp bước lặng thầm',
    lyricLine2: 'Chậm lại một nhịp để nghe lòng mình bình yên hơn',
    thumbAccent: '#374151',
    thumbMood: 'ballad',
    overlayLabel: 'Top HITS'
  },
  {
    id: 'cafe-and-chill',
    title: 'Playlist | Nhạc quán cà phê hay thế này thì sao nỡ về? · Acoustic Pop nhẹ nhàng',
    channel: 'Gardn Sori',
    viewsLabel: '660 N lượt xem · 2 tháng trước',
    duration: '2:27:59',
    durationSec: 8879,
    category: 'related',
    lyricLine1: 'Hương cà phê rang nhẹ giữa buổi chiều nắng tắt',
    lyricLine2: 'Những bản acoustic ấm áp cho góc làm việc yên tĩnh',
    thumbAccent: '#5C4033',
    thumbMood: 'cafe',
    overlayLabel: 'Cafe and Chill'
  },
  {
    id: 'vien-da-nho-guitar',
    title: 'Viên Đá Nhỏ (Guitar Acoustic) · Nhạc Không Lời Nghe Lúc Mưa Rơi Thư Giãn',
    channel: 'Mưa Đêm Studio',
    viewsLabel: '410 N lượt xem · 1 tháng trước',
    duration: '54:12',
    durationSec: 3252,
    category: 'search',
    lyricLine1: 'Tiếng mưa rơi bên hiên hòa nhịp dây đàn mộc',
    lyricLine2: 'Giữ lại chút bình yên sau ngày dài thành phố',
    thumbAccent: '#1E3A5F',
    thumbMood: 'rain',
    overlayLabel: 'Guitar Rain'
  }
]

const FILTER_TABS: Array<{ id: 'all' | 'search' | 'related'; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'search', label: 'Dựa trên nội dung bạn tìm kiếm' },
  { id: 'related', label: 'Video có liên quan' }
]

function formatSeconds(sec: number): string {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = Math.floor(sec % 60)
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m)
  const ss = String(s).padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

function ThumbnailVisual({
  track,
  compact = false
}: {
  track: YoutubeTrack
  compact?: boolean
}) {
  return (
    <div
      className={`relative rounded-md bg-[#090D16] border border-[#2A2A2A] flex items-center justify-center shrink-0 select-none ${
        compact ? 'w-[136px] h-[76px]' : 'w-[168px] h-[94px]'
      }`}
    >
      <div
        className="w-full h-full rounded-md relative flex flex-col justify-between p-2"
        style={{
          background:
            track.thumbMood === 'highway'
              ? 'linear-gradient(180deg, #070B18 0%, #101E3A 58%, #1C2434 100%)'
              : track.thumbMood === 'autumn'
                ? 'linear-gradient(135deg, #27323A 0%, #3E4C53 60%, #1F262C 100%)'
                : track.thumbMood === 'ballad'
                  ? 'linear-gradient(135deg, #1E242B 0%, #313B47 55%, #171A20 100%)'
                  : track.thumbMood === 'cafe'
                    ? 'linear-gradient(135deg, #3A2A20 0%, #523A2A 58%, #221A15 100%)'
                    : 'linear-gradient(180deg, #0D1B2A 0%, #1B3048 100%)'
        }}
      >
        <div className="flex items-center justify-between gap-1 min-w-0">
          <span className="text-[10px] font-medium text-[#E5E7EB] truncate">
            {track.channel}
          </span>
        </div>
        <div className="text-[12px] font-medium text-white leading-tight truncate">
          {track.overlayLabel}
        </div>
        <span className="self-end px-1.5 py-0.5 rounded bg-[#0F0F0F]/90 text-[10px] font-medium text-white">
          {track.duration}
        </span>
      </div>
    </div>
  )
}

export default function YoutubeWatchFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice(1280)
  const [searchQuery, setSearchQuery] = useState('nhạc chill')
  const [activeTrackId, setActiveTrackId] = useState(YOUTUBE_TRACKS[0].id)
  const [activeFilter, setActiveFilter] = useState<'all' | 'search' | 'related'>('all')
  const [isPlaying, setIsPlaying] = useState(true)
  const [repeatOn, setRepeatOn] = useState(false)
  const [progressPct, setProgressPct] = useState(34)
  const [subscribed, setSubscribed] = useState(false)
  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(1100)
  const [savedVideo, setSavedVideo] = useState(false)
  const [shareToast, setShareToast] = useState(false)
  const [aiBannerVisible, setAiBannerVisible] = useState(true)
  const [aiPanelOpen, setAiPanelOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(6)
  const [queueExpanded, setQueueExpanded] = useState(false)
  const [descExpanded, setDescExpanded] = useState(false)
  const [showAllMobileTracks, setShowAllMobileTracks] = useState(false)

  const activeTrack =
    YOUTUBE_TRACKS.find((t) => t.id === activeTrackId) ?? YOUTUBE_TRACKS[0]
  const currentIndex = YOUTUBE_TRACKS.findIndex((t) => t.id === activeTrack.id)
  const nextTrack = YOUTUBE_TRACKS[(currentIndex + 1) % YOUTUBE_TRACKS.length]

  useEffect(() => {
    if (!isPlaying) return
    const timer = window.setInterval(() => {
      setProgressPct((prev) => (prev >= 100 ? (repeatOn ? 0 : 100) : prev + 1))
    }, 3000)
    return () => window.clearInterval(timer)
  }, [isPlaying, repeatOn])

  const filteredRecommendations = YOUTUBE_TRACKS.filter((track) => {
    if (activeFilter !== 'all' && track.category !== activeFilter) return false
    const q = searchQuery.trim().toLowerCase()
    if (!q || q === 'nhạc chill') return true
    return (
      track.title.toLowerCase().includes(q) ||
      track.channel.toLowerCase().includes(q) ||
      track.overlayLabel.toLowerCase().includes(q)
    )
  })

  const handleSelectTrack = (track: YoutubeTrack) => {
    setActiveTrackId(track.id)
    setProgressPct(12)
    setIsPlaying(true)
  }

  const handlePrevNext = (delta: number) => {
    const idx = (currentIndex + delta + YOUTUBE_TRACKS.length) % YOUTUBE_TRACKS.length
    handleSelectTrack(YOUTUBE_TRACKS[idx])
  }

  const handleToggleLike = () => {
    setLiked((prev) => {
      setLikeCount((c) => (prev ? c - 1 : c + 1))
      return !prev
    })
  }

  const handleShare = () => {
    try {
      navigator.clipboard?.writeText(`https://youtube.com/watch?v=${activeTrack.id}`)
    } catch {
      // Ignore sandboxed clipboard denials
    }
    setShareToast(true)
    window.setTimeout(() => setShareToast(false), 1800)
  }

  const elapsedSec = Math.round((progressPct / 100) * activeTrack.durationSec)
  const formattedLikes =
    likeCount >= 1101 ? '1,1 N+' : `${(likeCount / 1000).toFixed(1).replace('.', ',')} N`

  return (
    <div
      ref={containerRef}
      className={`w-full ${
        isMobile ? '' : 'min-h-screen'
      } bg-[#0F0F0F] text-[#F1F1F1] font-['Poppins','Noto_Sans_JP',sans-serif]`}
    >
      <ScalablyUIProvider>
        {/* Top YouTube Navbar matching screenshot */}
        <header
          className={`w-full border-b border-[#222222] bg-[#0F0F0F] flex items-center justify-between gap-2 ${
            isMobile ? 'px-2 py-2' : 'px-4 py-2.5'
          }`}
        >
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              aria-label="Menu"
              className="!border-0 !bg-transparent hover:!bg-[#272727] !text-[#F1F1F1] !px-2 !min-h-[36px] !min-w-[36px] !rounded-md"
            >
              <ListIcon className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-1 select-none">
              <YoutubeIcon className="w-6 h-6 text-[#FF0000] shrink-0" />
              <span className="text-[16px] font-medium text-white tracking-tight">
                YouTube
              </span>
              <span className="text-[10px] text-[#AAAAAA] self-start leading-none mt-0.5">
                VN
              </span>
            </div>
          </div>

          {!isMobile ? (
            <div className={`flex-1 ${isTablet ? 'max-w-md' : 'max-w-xl'} mx-2 flex items-center gap-1.5 min-w-0`}>
              <div className="flex-1 min-w-0 flex items-center bg-[#121212] border border-[#303030] rounded-md">
                <div className="flex-1 min-w-0">
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm kiếm"
                    className="!bg-transparent !border-0 !text-[#F1F1F1] !placeholder-[#777E90] !min-h-[36px] !h-9 text-[13px] !shadow-none"
                  />
                </div>
                {searchQuery ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="!border-0 !bg-transparent hover:!bg-[#272727] !text-[#AAAAAA] !px-2 !min-h-[34px] !rounded"
                  >
                    <CloseIcon className="w-3.5 h-3.5" />
                  </Button>
                ) : null}
                <Button
                  variant="outline"
                  size="sm"
                  aria-label="Search"
                  className="!border-0 !border-l !border-[#303030] !bg-[#222222] hover:!bg-[#303030] !text-[#F1F1F1] !px-3.5 !min-h-[36px] !rounded-none !rounded-r-md shrink-0"
                >
                  <SearchIcon className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ) : null}

          <div className="flex items-center gap-1.5 shrink-0">
            {!isMobile ? (
              <Button
                variant="outline"
                size="sm"
                className="!border-0 !bg-[#272727] hover:!bg-[#3A3A3A] !text-[#F1F1F1] !rounded-md !min-h-[36px] !px-3 text-[12px] font-medium gap-1"
              >
                <PlusIcon className="w-4 h-4 shrink-0" />
                <span>Tạo</span>
              </Button>
            ) : null}

            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setUnreadCount(0)}
                aria-label="Notifications"
                className="!border-0 !bg-transparent hover:!bg-[#272727] !text-[#F1F1F1] !min-h-[36px] !min-w-[36px] !px-2 !rounded-md"
              >
                <BellIcon className="w-4 h-4" />
              </Button>
              {unreadCount > 0 ? (
                <span className="pointer-events-none absolute -top-0.5 right-0.5 px-1 rounded bg-[#CC0000] text-white text-[10px] font-medium leading-tight">
                  {unreadCount}
                </span>
              ) : null}
            </div>

            <Avatar className="w-8 h-8 shrink-0">
              <AvatarFallback className="bg-[#7C4D3A] text-white text-[12px] font-medium">
                K
              </AvatarFallback>
            </Avatar>
          </div>
        </header>

        {/* Mobile inline search bar */}
        {isMobile ? (
          <div className="px-2 pt-2 flex items-center gap-1.5 w-full min-w-0">
            <div className="flex-1 min-w-0 flex items-center bg-[#181818] border border-[#303030] rounded-md">
              <div className="flex-1 min-w-0">
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm nhạc chill..."
                  className="!bg-transparent !border-0 !text-[#F1F1F1] !min-h-[36px] !h-9 text-[12px] !shadow-none"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                aria-label="Search"
                className="!border-0 !border-l !border-[#303030] !bg-[#222222] !text-[#F1F1F1] !px-2.5 !min-h-[36px] !rounded-none !rounded-r-md shrink-0"
              >
                <SearchIcon className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ) : null}

        {/* Main Content Area */}
        <main
          className={`w-full min-w-0 ${
            isMobile
              ? 'px-2 py-2 flex flex-col gap-2.5'
              : `mx-auto max-w-7xl ${
                  isTablet ? 'px-4 py-4' : 'px-6 py-4'
                } grid grid-cols-12 gap-5 items-start`
          }`}
        >
          {/* Left Stage: Video Player + Metadata + Action Bar */}
          <section
            className={`min-w-0 flex flex-col gap-3 ${
              isMobile ? 'w-full' : isTablet ? 'col-span-7' : 'col-span-8'
            }`}
          >
            {/* Video Player Canvas matching dark highway driving scene + lyrics */}
            <div
              className={`relative w-full aspect-video rounded-lg border border-[#242424] bg-[#060913] flex flex-col justify-between ${
                isMobile ? 'p-3' : 'p-4'
              } select-none`}
            >
              {/* Atmospheric night highway perspective artwork layers */}
              <div
                className="absolute inset-0 rounded-lg pointer-events-none"
                style={{
                  background:
                    activeTrack.thumbMood === 'highway'
                      ? 'radial-gradient(circle at 50% 42%, rgba(54, 73, 155, 0.35), rgba(6, 9, 19, 0.96) 72%)'
                      : 'radial-gradient(circle at 50% 42%, rgba(39, 114, 240, 0.25), rgba(10, 12, 18, 0.96) 75%)'
                }}
              />

              {/* Perspective highway streetlamps & vehicle taillights */}
              <div className="relative z-10 flex items-start justify-between gap-2">
                <span className="text-[15px] font-medium text-[#F1F1F1] tracking-wide">
                  {activeTrack.channel}
                </span>
                <div className="px-2 py-0.5 rounded bg-[#FFFFFF]/10 border border-[#FFFFFF]/20 text-[11px] font-medium text-white">
                  {isPlaying ? 'ĐANG PHÁT' : 'TẠM DỪNG'}
                </div>
              </div>

              {/* Center Visual Scene Cue + Tailights silhouette */}
              <div className="relative z-10 flex flex-col items-center justify-center gap-2 my-auto">
                <div className="flex items-center gap-10">
                  <span className="w-2 h-2 rounded bg-[#93C5FD]/80" />
                  <span className="w-1.5 h-1.5 rounded bg-[#93C5FD]/60" />
                  <span className="w-1.5 h-1.5 rounded bg-[#93C5FD]/60" />
                  <span className="w-2 h-2 rounded bg-[#93C5FD]/80" />
                </div>

                {/* Sedan rear taillights matching dark highway screenshot */}
                <div className="w-36 h-12 rounded-lg bg-[#111827]/90 border border-[#273145] flex items-center justify-between px-3">
                  <span className="w-6 h-1.5 rounded bg-[#EA3540]" />
                  <span className="text-[10px] font-medium text-[#93C5FD]">
                    {activeTrack.overlayLabel}
                  </span>
                  <span className="w-6 h-1.5 rounded bg-[#EA3540]" />
                </div>

                {/* Lyric subtitle overlay matching screenshot amber text */}
                <div className="bg-[#000000]/65 rounded-md px-3 py-1.5 text-center max-w-[92%]">
                  <div className="text-[12px] text-[#FDE68A] leading-snug truncate">
                    {activeTrack.lyricLine1}
                  </div>
                  <div className="text-[12px] text-[#FBBF24] leading-snug truncate">
                    {activeTrack.lyricLine2}
                  </div>
                </div>
              </div>

              {/* Player Bottom Bar: Playback Buttons + Progress */}
              <div className="relative z-10 flex flex-col gap-2">
                <div className="flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQueueExpanded((p) => !p)}
                    aria-label="Playlist"
                    className="!border-0 !bg-[#1A1A1A]/85 hover:!bg-[#2C2C2C] !text-white !min-h-[36px] !min-w-[36px] !px-2 !rounded-md"
                  >
                    <ListIcon className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePrevNext(-1)}
                    aria-label="Previous track"
                    className="!border-0 !bg-[#1A1A1A]/85 hover:!bg-[#2C2C2C] !text-white !min-h-[36px] !min-w-[36px] !px-2 !rounded-md"
                  >
                    <ToPreviousIcon className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => setIsPlaying((p) => !p)}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    className="!bg-white hover:!bg-[#E5E7EB] !text-[#0F0F0F] !border-0 !min-h-[38px] !min-w-[38px] !px-2.5 !rounded-md"
                  >
                    {isPlaying ? (
                      <PauseCircleIcon className="w-5 h-5" />
                    ) : (
                      <PlayIcon className="w-5 h-5" />
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePrevNext(1)}
                    aria-label="Next track"
                    className="!border-0 !bg-[#1A1A1A]/85 hover:!bg-[#2C2C2C] !text-white !min-h-[36px] !min-w-[36px] !px-2 !rounded-md"
                  >
                    <ToNextIcon className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setRepeatOn((p) => !p)}
                    aria-label="Repeat"
                    className={`!border-0 !min-h-[36px] !min-w-[36px] !px-2 !rounded-md ${
                      repeatOn
                        ? '!bg-[#36499B] !text-white'
                        : '!bg-[#1A1A1A]/85 hover:!bg-[#2C2C2C] !text-white'
                    }`}
                  >
                    <RotateRightIcon className="w-4 h-4" />
                  </Button>
                </div>

                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-[11px] text-[#E5E7EB] shrink-0">
                    {formatSeconds(elapsedSec)}
                  </span>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setProgressPct((p) => (p >= 90 ? 15 : p + 15))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        setProgressPct((p) => (p >= 90 ? 15 : p + 15))
                      }
                    }}
                    className="flex-1 h-1.5 rounded bg-[#FFFFFF]/25 cursor-pointer min-w-0"
                    aria-label="Seek progress"
                  >
                    <div
                      className="h-full rounded bg-[#FF0000]"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-[#AAAAAA] shrink-0">
                    {activeTrack.duration}
                  </span>
                </div>
              </div>
            </div>

            {/* Video Title */}
            <h1
              className={`${
                isMobile ? 'text-[16px]' : 'text-[19px]'
              } font-medium text-[#F1F1F1] leading-snug break-words`}
            >
              {activeTrack.title}
            </h1>

            {/* Channel & Actions Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar className="w-9 h-9 shrink-0">
                  <AvatarFallback className="bg-[#991B1B] text-white text-[12px] font-medium">
                    BC
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <div className="flex items-center gap-1 min-w-0">
                    <span className="text-[14px] font-medium text-white truncate">
                      {activeTrack.channel}
                    </span>
                    <VerifiedIcon className="w-3.5 h-3.5 text-[#AAAAAA] shrink-0" />
                  </div>
                  <div className="text-[11px] text-[#AAAAAA] truncate">
                    422 N người đăng ký
                  </div>
                </div>
                <Button
                  variant={subscribed ? 'outline' : 'default'}
                  size="sm"
                  onClick={() => setSubscribed((p) => !p)}
                  className={`!rounded-md !min-h-[36px] !px-3.5 text-[12px] font-medium gap-1 shrink-0 ${
                    subscribed
                      ? '!bg-[#272727] !border-[#3F3F3F] !text-[#F1F1F1] hover:!bg-[#3A3A3A]'
                      : '!bg-[#F1F1F1] !border-0 !text-[#0F0F0F] hover:!bg-white'
                  }`}
                >
                  {subscribed ? <CheckIcon className="w-3.5 h-3.5 shrink-0" /> : null}
                  <span>{subscribed ? 'Đã đăng ký' : 'Đăng ký'}</span>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleToggleLike}
                  className={`!border-0 !rounded-md !min-h-[36px] !px-3 text-[12px] font-medium gap-1.5 ${
                    liked
                      ? '!bg-[#36499B] !text-white'
                      : '!bg-[#272727] hover:!bg-[#3A3A3A] !text-[#F1F1F1]'
                  }`}
                >
                  <LikeIcon className="w-4 h-4 shrink-0" />
                  <span>{formattedLikes}</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleShare}
                  className="!border-0 !bg-[#272727] hover:!bg-[#3A3A3A] !text-[#F1F1F1] !rounded-md !min-h-[36px] !px-3 text-[12px] font-medium gap-1.5"
                >
                  {shareToast ? (
                    <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                  ) : (
                    <ShareIcon className="w-4 h-4 shrink-0" />
                  )}
                  <span>{shareToast ? 'Đã chép link' : 'Chia sẻ'}</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAiPanelOpen((p) => !p)}
                  className={`!border-0 !rounded-md !min-h-[36px] !px-3 text-[12px] font-medium gap-1.5 ${
                    aiPanelOpen
                      ? '!bg-[#2772F0] !text-white'
                      : '!bg-[#272727] hover:!bg-[#3A3A3A] !text-[#F1F1F1]'
                  }`}
                >
                  <SparklesIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>Ask AI</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSavedVideo((p) => !p)}
                  className={`!border-0 !rounded-md !min-h-[36px] !px-3 text-[12px] font-medium gap-1.5 ${
                    savedVideo
                      ? '!bg-[#22BC4D] !text-white'
                      : '!bg-[#272727] hover:!bg-[#3A3A3A] !text-[#F1F1F1]'
                  }`}
                >
                  <CheckIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{savedVideo ? 'Đã lưu' : 'Lưu'}</span>
                </Button>

                {!isMobile ? (
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label="More actions"
                    onClick={() => setDescExpanded((p) => !p)}
                    className="!border-0 !bg-[#272727] hover:!bg-[#3A3A3A] !text-[#F1F1F1] !rounded-md !min-h-[36px] !min-w-[36px] !px-2"
                  >
                    <MoreHorizontalIcon className="w-4 h-4" />
                  </Button>
                ) : null}
              </div>
            </div>

            {/* Expandable Video Info / Tracklist Drawer */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => setDescExpanded((p) => !p)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setDescExpanded((p) => !p)
                }
              }}
              className="bg-[#212121] hover:bg-[#2A2A2A] rounded-lg p-3 text-[12px] text-[#E5E7EB] cursor-pointer transition-colors"
            >
              <div className="flex items-center justify-between gap-2 font-medium text-white">
                <span className="truncate">{activeTrack.viewsLabel} · #NhacChill #Lofi2026</span>
                <span className="text-[#AAAAAA] shrink-0">
                  {descExpanded ? 'Thu gọn' : 'Xem thêm'}
                </span>
              </div>
              {descExpanded ? (
                <div className="mt-2 pt-2 border-t border-[#333333] text-[#CCCCCC] space-y-1">
                  <div>00:00 — {activeTrack.lyricLine1}</div>
                  <div>18:24 — {activeTrack.lyricLine2}</div>
                  <div className="text-[#AAAAAA]">
                    Danh sách nhạc Lofi chill nghe khi làm việc và lái xe ban đêm.
                  </div>
                </div>
              ) : null}
            </div>
          </section>

          {/* Right Sidebar: AI Assistant Banner + Next Queue + Filters + Playlist */}
          <aside
            className={`min-w-0 flex flex-col gap-3 ${
              isMobile ? 'w-full' : isTablet ? 'col-span-5' : 'col-span-4'
            }`}
          >
            {/* eJOY - AI Assistant banner matching top-right white/blue card */}
            {aiBannerVisible ? (
              <div className="bg-white border border-[#E6E8EC] rounded-lg p-3 flex flex-col gap-2 min-w-0">
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <SparklesIcon className="w-4 h-4 text-[#2772F0] shrink-0" />
                    <span className="text-[13px] font-medium text-[#2772F0] truncate">
                      eJOY - AI Assistant
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label="Close AI banner"
                    onClick={() => setAiBannerVisible(false)}
                    className="!border-0 !bg-transparent hover:!bg-[#F2F6FC] !text-[#777E90] !min-h-[32px] !min-w-[32px] !px-1.5 !rounded"
                  >
                    <CloseIcon className="w-3.5 h-3.5" />
                  </Button>
                </div>

                <Button
                  variant="default"
                  size="sm"
                  onClick={() => setAiPanelOpen((p) => !p)}
                  className="!w-full !bg-[#2772F0] hover:!bg-[#1D5ED6] !text-white !border-0 !rounded-md !min-h-[36px] text-[12px] font-medium gap-1.5"
                >
                  <SparklesIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>Ask AI</span>
                </Button>

                {aiPanelOpen ? (
                  <div className="rounded-md bg-[#F8FAFF] border border-[#E6E8EC] p-2.5 text-[12px] text-[#232323]">
                    <div className="font-medium text-[#36499B]">
                      Tóm tắt nhanh ({activeTrack.duration})
                    </div>
                    <p className="text-[#777E90] mt-1 leading-snug">
                      Tuyển tập nhạc Lofi Chill Acoustic tiết tấu chậm giúp tập trung và thư giãn.
                    </p>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Up Next Mix Header Box matching "Tiếp theo" card */}
            <div className="bg-[#212121] border border-[#303030] rounded-lg p-3 flex flex-col gap-1.5 min-w-0">
              <div className="flex items-center justify-between gap-2 min-w-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[11px] font-medium text-[#AAAAAA] shrink-0">
                      Tiếp theo
                    </span>
                    <span className="text-[12px] font-medium text-white truncate">
                      {nextTrack.title}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#AAAAAA] mt-0.5 truncate">
                    Danh sách kết hợp – {activeTrack.channel} · {nextTrack.channel}
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQueueExpanded((p) => !p)}
                  aria-label="Toggle queue details"
                  className="!border-0 !bg-transparent hover:!bg-[#303030] !text-[#F1F1F1] !min-h-[34px] !min-w-[34px] !px-1.5 !rounded shrink-0"
                >
                  <ChevronRightIcon className="w-4 h-4" />
                </Button>
              </div>
              {queueExpanded ? (
                <div className="pt-2 mt-1 border-t border-[#303030] flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#E5E7EB] truncate">
                    Phát kế tiếp: {nextTrack.overlayLabel}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleSelectTrack(nextTrack)}
                    className="!border-[#3F3F3F] !bg-[#2B2B2B] !text-white !rounded-md !min-h-[32px] !px-2.5 text-[11px] font-medium shrink-0"
                  >
                    Phát ngay
                  </Button>
                </div>
              ) : null}
            </div>

            {/* Filter Tabs with flex-wrap (Zero horizontal scroll on Mobile!) */}
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              {FILTER_TABS.map((tab) => {
                const selected = activeFilter === tab.id
                return (
                  <Button
                    key={tab.id}
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveFilter(tab.id)}
                    className={`!border-0 !rounded-md !min-h-[34px] !px-2.5 text-[12px] font-medium ${
                      selected
                        ? '!bg-[#F1F1F1] !text-[#0F0F0F]'
                        : '!bg-[#272727] hover:!bg-[#3A3A3A] !text-[#F1F1F1]'
                    }`}
                  >
                    {tab.label}
                  </Button>
                )
              })}
            </div>

            {/* Recommendation List */}
            <div className="flex flex-col gap-2 min-w-0">
              {(isMobile && !showAllMobileTracks
                ? filteredRecommendations.slice(0, 2)
                : filteredRecommendations
              ).map((track) => {
                const isCurrent = track.id === activeTrack.id
                return (
                  <div
                    key={track.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelectTrack(track)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        handleSelectTrack(track)
                      }
                    }}
                    className={`flex items-start gap-2.5 p-1.5 rounded-lg cursor-pointer transition-colors min-w-0 ${
                      isCurrent
                        ? 'bg-[#212121] border border-[#3F3F3F]'
                        : 'hover:bg-[#1A1A1A] border border-transparent'
                    }`}
                  >
                    <ThumbnailVisual track={track} compact={isMobile} />
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <div className="text-[13px] font-medium text-[#F1F1F1] leading-snug break-words">
                        {track.title}
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-[#AAAAAA] min-w-0">
                        <span className="truncate">{track.channel}</span>
                        <VerifiedIcon className="w-3 h-3 text-[#AAAAAA] shrink-0" />
                      </div>
                      <div className="text-[11px] text-[#AAAAAA] truncate">
                        {track.viewsLabel}
                      </div>
                      {isCurrent ? (
                        <Badge className="!w-fit !rounded !bg-[#36499B] !text-white !border-0 text-[10px] font-medium">
                          Đang phát
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                )
              })}
              {isMobile && filteredRecommendations.length > 2 ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAllMobileTracks((p) => !p)}
                  className="!w-full !border-[#303030] !bg-[#1A1A1A] hover:!bg-[#272727] !text-[#F1F1F1] !rounded-md !min-h-[36px] text-[12px] font-medium"
                >
                  {showAllMobileTracks
                    ? 'Thu gọn danh sách'
                    : `Xem thêm ${filteredRecommendations.length - 2} playlist gợi ý`}
                </Button>
              ) : null}
            </div>
          </aside>
        </main>
      </ScalablyUIProvider>
    </div>
  )
}
