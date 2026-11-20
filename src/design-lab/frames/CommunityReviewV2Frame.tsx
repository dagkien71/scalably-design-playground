import React, { useState, useMemo, useEffect } from 'react'
import {
  Button,
  Badge,
  StatusBadge,
  Card,
  Input,
  Textarea,
  SearchIcon,
  StarIcon,
  MessageIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  CheckIcon,
  CloseIcon,
  FlagEnIcon,
  FlagJaIcon,
  BellIcon,
  UserIcon,
  ShareIcon,
  DigitalCardIcon,
  StoreIcon,
  CartIcon,
  FilterIcon
} from '@scalably/ui'
import { LabModal } from '../labPortal'

interface HeroSlide {
  id: string
  tagEn: string
  tagJa: string
  titleEn: string
  titleJa: string
  subtitleEn: string
  subtitleJa: string
  rating: number
  reviewCount: number
  imageUrl: string
  ctaTextEn: string
  ctaTextJa: string
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-genesis',
    tagEn: 'COMMUNITY PASS EXCLUSIVE',
    tagJa: 'コミュニティパス限定',
    titleEn: 'Genesis Founder Experience & On-Chain Review Hub',
    titleJa: 'ジェネシス創設者パス & オンチェーン検証ハブ',
    subtitleEn: 'Explore peer-verified member feedback across digital passes, single-origin roasts, and partner wellness checks.',
    subtitleJa: 'デジタルメンバーシップパス、有機栽培コーヒー豆、提携クリニックの検証済みレビューを閲覧・投稿できます。',
    rating: 4.9,
    reviewCount: 29,
    imageUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=1200&auto=format&fit=crop',
    ctaTextEn: 'Explore Passes',
    ctaTextJa: 'パス一覧を見る'
  },
  {
    id: 'slide-products',
    tagEn: 'TOP RATED MERCHANDISE',
    tagJa: '高評価グッズ・コーヒー豆',
    titleEn: 'Pure Nature Organic Blend & Handcrafted Ceramic Dripper',
    titleJa: 'Pure Nature 有機特選ブレンド & 日本職人製陶器ドリッパー',
    subtitleEn: 'Rated 4.9/5 by 13 verified coffee lovers. Exclusive 10% discount for pass holders with instant on-chain verification.',
    subtitleJa: 'コーヒー愛好家13名が星4.9と評価。コミュニティパス保有者は10%OFFで限定ストアから即時注文可能。',
    rating: 4.9,
    reviewCount: 13,
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1200&auto=format&fit=crop',
    ctaTextEn: 'View Products',
    ctaTextJa: '商品を見る'
  },
  {
    id: 'slide-services',
    tagEn: 'VERIFIED HEALTHCARE PARTNER',
    tagJa: '公認ヘルスケアパートナー',
    titleEn: 'VIGO MEDICAL Health Checkups & Wellness Consultations',
    titleJa: 'VIGO MEDICAL 総合ウェルネス検診 & 提携クリニック優待',
    subtitleEn: 'Exclusive 25% off comprehensive health checkups for token holders across Tokyo and Osaka clinic networks.',
    subtitleJa: '東京・大阪の提携ネットワークにて、トークン保有者限定25%優待価格で提供されるプレミアム健康診断。',
    rating: 4.8,
    reviewCount: 4,
    imageUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=1200&auto=format&fit=crop',
    ctaTextEn: 'View Partner Perks',
    ctaTextJa: '提携特典を見る'
  }
]

interface ReviewCardItem {
  id: string
  category: 'passes' | 'products' | 'services'
  titleEn: string
  titleJa: string
  badgeTextEn: string
  badgeTextJa: string
  badgeVariant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
  reviewsCount: number
  rating: number
  supplierEn?: string
  supplierJa?: string
  summaryEn: string
  summaryJa: string
  priceEn?: string
  priceJa?: string
  tags: string[]
}

const REVIEW_ITEMS: ReviewCardItem[] = [
  // Passes
  {
    id: 'pass-genesis',
    category: 'passes',
    titleEn: 'Genesis Founder Pass 2026',
    titleJa: '創設者ジェネシスパス 2026',
    badgeTextEn: 'DIGITAL CARD · Active',
    badgeTextJa: 'デジタルカード · 有効',
    badgeVariant: 'primary',
    reviewsCount: 2,
    rating: 5.0,
    supplierEn: 'Scalably Genesis Hub',
    supplierJa: 'Scalably 創設ハブ',
    summaryEn: 'Full governance pass with instant Discord roles and perpetual store discounts.',
    summaryJa: 'ガバナンス投票権、限定Discordロール、永続ストア割引を含む最上位パス。',
    priceEn: '¥15,000 / 65 MATIC',
    priceJa: '¥15,000 / 65 MATIC',
    tags: ['EVM NFT', 'VIP Tier', 'Discord Sync']
  },
  {
    id: 'pass-vip-member',
    category: 'passes',
    titleEn: 'VIP Community Member Pass',
    titleJa: 'VIP コミュニティメンバーパス',
    badgeTextEn: 'MEMBER ONLY · No Expiration',
    badgeTextJa: '会員限定 · 無期限',
    badgeVariant: 'secondary',
    reviewsCount: 4,
    rating: 4.8,
    supplierEn: 'Lumaris Core',
    supplierJa: 'Lumaris コア',
    summaryEn: 'Access private community perks, early campaign drops, and partner deals.',
    summaryJa: '限定コミュニティ特典、先行キャンペーン、パートナー優待にアクセス可能。',
    priceEn: '¥5,000 / Free Claim',
    priceJa: '¥5,000 / 無料付与',
    tags: ['Perk Pass', 'Verified']
  },
  {
    id: 'pass-paid-159',
    category: 'passes',
    titleEn: 'Paid Membership Pass 159',
    titleJa: '有料会員メンバーシップ 159',
    badgeTextEn: 'Paid Membership 159',
    badgeTextJa: '有料メンバーシップ 159',
    badgeVariant: 'success',
    reviewsCount: 1,
    rating: 4.5,
    supplierEn: 'Lumaris Syndicate',
    supplierJa: 'Lumaris シンジケート',
    summaryEn: 'Standard membership card with monthly perks and offline event check-in.',
    summaryJa: '月次特典とオフラインイベント入場権が付いた標準メンバーシップカード。',
    priceEn: '¥2,500 / mo',
    priceJa: '¥2,500 / 月',
    tags: ['Subscription', 'Event Entry']
  },
  {
    id: 'pass-free-159',
    category: 'passes',
    titleEn: 'Free Community Membership 159',
    titleJa: 'フリーコミュニティメンバー 159',
    badgeTextEn: 'FREE Membership',
    badgeTextJa: '無料メンバーシップ',
    badgeVariant: 'secondary',
    reviewsCount: 3,
    rating: 4.7,
    supplierEn: 'Lumaris Public',
    supplierJa: 'Lumaris パブリック',
    summaryEn: 'Introductory free pass for newcomers to participate in reviews and forum talks.',
    summaryJa: '新規参加者がレビュー投稿やフォーラムに参加できる入門用無料パス。',
    priceEn: 'Free',
    priceJa: '無料',
    tags: ['Public Tier', 'Open Access']
  },

  // Products
  {
    id: 'prod-pure-nature',
    category: 'products',
    titleEn: 'Pure Nature Specialty Blend Box',
    titleJa: 'Pure Nature 特選ブレンドボックス',
    badgeTextEn: 'Top Rated Product',
    badgeTextJa: '高評価アイテム',
    badgeVariant: 'success',
    reviewsCount: 13,
    rating: 4.9,
    supplierEn: 'Pure Nature Roastery',
    supplierJa: 'ピュアネイチャー焙煎所',
    summaryEn: 'Single origin organic beans with tasting notes of jasmine and wild berries.',
    summaryJa: 'ジャスミンと野イチゴのアロマが際立つシングルオリジン有機栽培豆。',
    priceEn: '¥3,800',
    priceJa: '¥3,800',
    tags: ['Organic', 'Eco Pack', 'Member-10%']
  },
  {
    id: 'prod-gold-standard',
    category: 'products',
    titleEn: 'Gold Standard Ceramic Dripper',
    titleJa: 'Gold Standard 陶器製コーヒードリッパー',
    badgeTextEn: 'Featured Gear',
    badgeTextJa: '注目ギア',
    badgeVariant: 'primary',
    reviewsCount: 8,
    rating: 4.7,
    supplierEn: 'Gold Standard Craft',
    supplierJa: 'ゴールドスタンダード工芸',
    summaryEn: 'Handmade Japanese ceramic dripper optimized for consistent water flow extraction.',
    summaryJa: '安定した湯抜けを実現する日本職人手作りの特製陶器ドリッパー。',
    priceEn: '¥6,200',
    priceJa: '¥6,200',
    tags: ['Handcrafted', 'Made in Japan']
  },
  {
    id: 'prod-scalable-solution',
    category: 'products',
    titleEn: 'Scalable Cold Brew Kit Pro',
    titleJa: 'Scalable 水出しコールドブリューキット Pro',
    badgeTextEn: 'Bestseller',
    badgeTextJa: 'ベストセラー',
    badgeVariant: 'secondary',
    reviewsCount: 5,
    rating: 5.0,
    supplierEn: 'Scalable Solution Labs',
    supplierJa: 'Scalable ソリューション研究所',
    summaryEn: 'Airtight borosilicate glass with stainless filter for smooth overnight extraction.',
    summaryJa: '一晩で滑らかな水出しコーヒーを抽出できる耐熱ガラス＆ステンレスフィルター。',
    priceEn: '¥4,500',
    priceJa: '¥4,500',
    tags: ['Cold Brew', 'Stainless 316']
  },
  {
    id: 'prod-sm-supplier',
    category: 'products',
    titleEn: 'SM Supplier Thermal Travel Tumbler 480ml',
    titleJa: 'SM Supplier 真空断熱トラベルタンブラー 480ml',
    badgeTextEn: 'Store Exclusive',
    badgeTextJa: 'ストア限定品',
    badgeVariant: 'primary',
    reviewsCount: 2,
    rating: 4.5,
    supplierEn: 'SM Supplier Goods',
    supplierJa: 'SM サプライヤー商事',
    summaryEn: 'Double-walled vacuum insulation keeping drinks steaming hot for up to 8 hours.',
    summaryJa: '最大8時間の保温・保冷効果を持つ二重構造真空断熱タンブラー。',
    priceEn: '¥3,200',
    priceJa: '¥3,200',
    tags: ['Thermal', 'BPA Free']
  },

  // Services
  {
    id: 'serv-vigo-medical',
    category: 'services',
    titleEn: 'VIGO MEDICAL Health & Wellness Checkup',
    titleJa: 'VIGO MEDICAL 総合ウェルネス検診',
    badgeTextEn: 'Verified Healthcare Partner',
    badgeTextJa: '公認医療パートナー',
    badgeVariant: 'success',
    reviewsCount: 2,
    rating: 4.8,
    supplierEn: 'VIGO MEDICAL Co., Ltd.',
    supplierJa: '株式会社 VIGO MEDICAL',
    summaryEn: 'VIP health monitoring consultations discounted exclusively for token holders.',
    summaryJa: 'トークンホルダー限定の優待価格で提供されるプレミアム健康診断・カウンセリング。',
    priceEn: 'Member Discount -25%',
    priceJa: '会員優待 25% OFF',
    tags: ['Healthcare', 'On-chain Benefit']
  },
  {
    id: 'serv-cutchienbo',
    category: 'services',
    titleEn: 'CUTCHIENBO Web3 Creative Studio',
    titleJa: 'CUTCHIENBO Web3 クリエイティブスタジオ',
    badgeTextEn: 'Design Partner',
    badgeTextJa: 'デザインパートナー',
    badgeVariant: 'secondary',
    reviewsCount: 1,
    rating: 4.9,
    supplierEn: 'CUTCHIENBO Studio',
    supplierJa: 'CUTCHIENBO スタジオ',
    summaryEn: 'Graphic and 3D NFT pass artwork production with smart contract integration.',
    summaryJa: 'スマートコントラクト実装に対応したNFTパス券面アートワーク・3Dデザイン制作。',
    priceEn: 'Custom Quote',
    priceJa: '見積もり対応',
    tags: ['Art Direction', 'Pass Design']
  }
]

export default function CommunityReviewV2Frame() {
  const [lang, setLang] = useState<'en' | 'ja'>('en')
  const [activeTab, setActiveTab] = useState<'all' | 'passes' | 'products' | 'services'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [writeModalOpen, setWriteModalOpen] = useState(false)
  const [submittedMessage, setSubmittedMessage] = useState(false)
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  // Auto-advance slideshow every 6s unless paused
  useEffect(() => {
    if (isPaused) return
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [isPaused])

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
  }

  // Write review form state
  const [formCategory, setFormCategory] = useState<'passes' | 'products' | 'services'>('passes')
  const [formTargetId, setFormTargetId] = useState(REVIEW_ITEMS[0].id)
  const [formRating, setFormRating] = useState(5)
  const [formTitle, setFormTitle] = useState('')
  const [formBody, setFormBody] = useState('')

  const filteredItems = useMemo(() => {
    return REVIEW_ITEMS.filter((item) => {
      const matchTab = activeTab === 'all' || item.category === activeTab
      const q = searchQuery.trim().toLowerCase()
      if (!q) return matchTab
      const title = lang === 'en' ? item.titleEn : item.titleJa
      const summary = lang === 'en' ? item.summaryEn : item.summaryJa
      const supplier = lang === 'en' ? (item.supplierEn || '') : (item.supplierJa || '')
      const matchSearch =
        title.toLowerCase().includes(q) ||
        summary.toLowerCase().includes(q) ||
        supplier.toLowerCase().includes(q)
      return matchTab && matchSearch
    })
  }, [activeTab, searchQuery, lang])

  const passesItems = useMemo(() => filteredItems.filter((i) => i.category === 'passes'), [filteredItems])
  const productsItems = useMemo(() => filteredItems.filter((i) => i.category === 'products'), [filteredItems])
  const servicesItems = useMemo(() => filteredItems.filter((i) => i.category === 'services'), [filteredItems])

  const handleOpenWrite = (preselectId?: string) => {
    if (preselectId) {
      setFormTargetId(preselectId)
      const found = REVIEW_ITEMS.find((i) => i.id === preselectId)
      if (found) setFormCategory(found.category)
    }
    setWriteModalOpen(true)
  }

  const handleSubmitReview = () => {
    setSubmittedMessage(true)
    setTimeout(() => {
      setSubmittedMessage(false)
      setWriteModalOpen(false)
      setFormTitle('')
      setFormBody('')
    }, 1200)
  }

  return (
    <div className="w-full min-h-screen bg-[#F8FAFF] text-[#232323] font-['Poppins','Noto_Sans_JP',sans-serif] flex flex-col">
      {/* 1. Header / Community Navigation Bar */}
      <header className="w-full bg-white border-b border-[#E6E8EC] sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#36499B] text-white flex items-center justify-center font-semibold text-sm">
                L
              </div>
              <span className="font-semibold text-base text-[#232323] tracking-tight">
                Lumaris
              </span>
              <Badge variant="standard" className="text-[11px] font-medium !bg-[#E1EAF8] !text-[#36499B] px-2 py-0.5 rounded">
                Community #147
              </Badge>
            </div>

            {/* Nav links */}
            <nav className="hidden md:flex items-center gap-1 pl-4 border-l border-[#E6E8EC]">
              <span className="px-3 py-1.5 text-xs text-[#777E90] hover:text-[#232323] cursor-pointer">
                {lang === 'en' ? 'Shop' : 'ショップ'}
              </span>
              <span className="px-3 py-1.5 text-xs text-[#777E90] hover:text-[#232323] cursor-pointer">
                {lang === 'en' ? 'Campaigns' : 'キャンペーン'}
              </span>
              <span className="px-3 py-1.5 text-xs font-semibold text-[#36499B] bg-[#E1EAF8] rounded-md cursor-pointer">
                {lang === 'en' ? 'Reviews' : 'レビュー'}
              </span>
              <span className="px-3 py-1.5 text-xs text-[#777E90] hover:text-[#232323] cursor-pointer">
                {lang === 'en' ? 'All Categories' : 'カテゴリ一覧'}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {/* Language switch */}
            <div className="flex items-center bg-[#F2F6FC] p-0.5 rounded-lg border border-[#E6E8EC]">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setLang('en')}
                onKeyDown={(e) => e.key === 'Enter' && setLang('en')}
                className={`flex items-center gap-1 px-2 py-1 rounded text-xs cursor-pointer select-none ${
                  lang === 'en' ? 'bg-white shadow-xs font-semibold text-[#36499B]' : 'text-[#777E90]'
                }`}
              >
                <FlagEnIcon className="w-3.5 h-3.5" />
                <span>EN</span>
              </div>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setLang('ja')}
                onKeyDown={(e) => e.key === 'Enter' && setLang('ja')}
                className={`flex items-center gap-1 px-2 py-1 rounded text-xs cursor-pointer select-none ${
                  lang === 'ja' ? 'bg-white shadow-xs font-semibold text-[#36499B]' : 'text-[#777E90]'
                }`}
              >
                <FlagJaIcon className="w-3.5 h-3.5" />
                <span>JA</span>
              </div>
            </div>

            {/* Notification */}
            <div className="relative p-2 text-[#777E90] hover:text-[#232323] cursor-pointer">
              <BellIcon className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#EA3540]" />
            </div>

            {/* User Avatar */}
            <div className="w-8 h-8 rounded-full bg-[#E1EAF8] border border-[#36499B]/20 flex items-center justify-center text-[#36499B] font-medium text-xs">
              <UserIcon className="w-4 h-4" />
            </div>
          </div>
        </div>
      </header>

      {/* 2. Hero Hub: Large Cover Slideshow & Search Controls */}
      <section className="bg-white border-b border-[#E6E8EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Large Hero Slideshow Carousel */}
          <div
            className="relative w-full rounded-2xl overflow-hidden mb-6 border border-[#E6E8EC] shadow-sm bg-slate-900 group"
            style={{ minHeight: '320px' }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Background Image with smooth transition */}
            <div
              className="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-in-out scale-100 group-hover:scale-105"
              style={{
                backgroundImage: `url('${HERO_SLIDES[currentSlide].imageUrl}')`
              }}
            />
            {/* Dark gradient overlay for crisp text readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/30" />

            {/* Slide Content */}
            <div className="relative z-10 p-6 sm:p-10 flex flex-col justify-between min-h-[320px] max-w-3xl">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-white/20 text-white backdrop-blur-md border border-white/20">
                    {lang === 'en' ? HERO_SLIDES[currentSlide].tagEn : HERO_SLIDES[currentSlide].tagJa}
                  </span>
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/40 text-white text-[11px] backdrop-blur-md">
                    <StarIcon className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span className="font-semibold">{HERO_SLIDES[currentSlide].rating.toFixed(1)}</span>
                    <span className="opacity-70">({HERO_SLIDES[currentSlide].reviewCount} reviews)</span>
                  </div>
                </div>

                <h1 className="text-xl sm:text-3xl font-semibold text-white tracking-tight leading-snug mb-2">
                  {lang === 'en' ? HERO_SLIDES[currentSlide].titleEn : HERO_SLIDES[currentSlide].titleJa}
                </h1>

                <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-xl">
                  {lang === 'en' ? HERO_SLIDES[currentSlide].subtitleEn : HERO_SLIDES[currentSlide].subtitleJa}
                </p>
              </div>

              {/* Slide CTA & Indicators */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/10 mt-4">
                <div className="flex items-center gap-3">
                  <Button
                    variant="default"
                    onClick={() => {
                      if (currentSlide === 0) setActiveTab('passes')
                      else if (currentSlide === 1) setActiveTab('products')
                      else setActiveTab('services')
                    }}
                    className="!bg-[#36499B] hover:!bg-[#2E3E84] !text-white !h-9 px-4 text-xs font-medium rounded-lg shadow-sm"
                  >
                    <span>{lang === 'en' ? HERO_SLIDES[currentSlide].ctaTextEn : HERO_SLIDES[currentSlide].ctaTextJa}</span>
                    <ArrowRightIcon className="w-3.5 h-3.5 text-white" />
                  </Button>

                  <Button
                    variant="secondary"
                    onClick={() => handleOpenWrite()}
                    className="!bg-white/20 hover:!bg-white/30 !text-white !border-white/30 !h-9 px-3.5 text-xs font-medium rounded-lg backdrop-blur-md"
                  >
                    <MessageIcon className="w-3.5 h-3.5 text-white" />
                    <span>{lang === 'en' ? 'Write Review' : 'レビューを書く'}</span>
                  </Button>
                </div>

                {/* Navigation Controls: Prev / Next & Dots */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    {HERO_SLIDES.map((s, idx) => (
                      <div
                        key={s.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setCurrentSlide(idx)}
                        onKeyDown={(e) => e.key === 'Enter' && setCurrentSlide(idx)}
                        className={`h-2 rounded-full cursor-pointer transition-all ${
                          idx === currentSlide ? 'w-6 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
                        }`}
                        title={s.titleEn}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-1 pl-2">
                    <Button
                      variant="secondary"
                      onClick={prevSlide}
                      className="!w-8 !h-8 !p-0 !rounded-full !bg-white/15 hover:!bg-white/30 !text-white !border-white/20 flex items-center justify-center backdrop-blur-md"
                      title="Previous Slide"
                    >
                      <ArrowLeftIcon className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={nextSlide}
                      className="!w-8 !h-8 !p-0 !rounded-full !bg-white/15 hover:!bg-white/30 !text-white !border-white/20 flex items-center justify-center backdrop-blur-md"
                      title="Next Slide"
                    >
                      <ArrowRightIcon className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Search bar & Quick action row */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pt-2">
            <div>
              <h2 className="text-base font-semibold text-[#232323]">
                {lang === 'en' ? 'What are you looking for?' : 'お探しのレビューは何ですか？'}
              </h2>
              <p className="text-xs text-[#777E90] mt-0.5">
                {lang === 'en'
                  ? 'Search and filter honest on-chain ratings across passes, specialty beans, and partners.'
                  : 'デジタルパス、焙煎豆グッズ、提携クリニックの率直なレビューと検証結果を検索できます。'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              <div className="relative w-full sm:w-72">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#777E90]">
                  <SearchIcon className="w-4 h-4" />
                </div>
                <Input
                  type="text"
                  placeholder={lang === 'en' ? 'Search passes or items...' : 'パスや商品を検索...'}
                  value={searchQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 w-full text-xs bg-[#F8FAFF] border border-[#E6E8EC] rounded-lg focus:border-[#36499B] focus:bg-white"
                />
              </div>

              <Button
                variant="default"
                onClick={() => handleOpenWrite()}
                className="!bg-[#36499B] hover:!bg-[#2E3E84] !text-white !h-10 px-4 text-xs font-medium rounded-lg flex items-center justify-center gap-2 shadow-xs shrink-0"
              >
                <MessageIcon className="w-3.5 h-3.5 text-white" />
                <span>{lang === 'en' ? 'Share your experience' : 'レビューを投稿する'}</span>
              </Button>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-1 border-t border-[#F2F6FC] pt-4">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setActiveTab('all')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs cursor-pointer select-none transition-colors flex items-center gap-1.5 ${
                activeTab === 'all'
                  ? 'bg-[#36499B] text-white font-medium shadow-xs'
                  : 'bg-[#F2F6FC] text-[#485066] hover:bg-[#E1EAF8] font-normal'
              }`}
            >
              <span>{lang === 'en' ? 'All Reviews' : 'すべて'}</span>
              <span className={`text-[11px] px-1.5 py-0.2 rounded-full ${activeTab === 'all' ? 'bg-white/20 text-white' : 'bg-white text-[#777E90]'}`}>
                {REVIEW_ITEMS.length}
              </span>
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => setActiveTab('passes')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('passes')}
              className={`px-3.5 py-1.5 rounded-lg text-xs cursor-pointer select-none transition-colors flex items-center gap-1.5 ${
                activeTab === 'passes'
                  ? 'bg-[#36499B] text-white font-medium shadow-xs'
                  : 'bg-[#F2F6FC] text-[#485066] hover:bg-[#E1EAF8] font-normal'
              }`}
            >
              <DigitalCardIcon className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Passes' : 'メンバーパス'}</span>
              <span className={`text-[11px] px-1.5 py-0.2 rounded-full ${activeTab === 'passes' ? 'bg-white/20 text-white' : 'bg-white text-[#777E90]'}`}>
                4
              </span>
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => setActiveTab('products')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('products')}
              className={`px-3.5 py-1.5 rounded-lg text-xs cursor-pointer select-none transition-colors flex items-center gap-1.5 ${
                activeTab === 'products'
                  ? 'bg-[#36499B] text-white font-medium shadow-xs'
                  : 'bg-[#F2F6FC] text-[#485066] hover:bg-[#E1EAF8] font-normal'
              }`}
            >
              <CartIcon className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Products & Gear' : '商品・グッズ'}</span>
              <span className={`text-[11px] px-1.5 py-0.2 rounded-full ${activeTab === 'products' ? 'bg-white/20 text-white' : 'bg-white text-[#777E90]'}`}>
                4
              </span>
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => setActiveTab('services')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('services')}
              className={`px-3.5 py-1.5 rounded-lg text-xs cursor-pointer select-none transition-colors flex items-center gap-1.5 ${
                activeTab === 'services'
                  ? 'bg-[#36499B] text-white font-medium shadow-xs'
                  : 'bg-[#F2F6FC] text-[#485066] hover:bg-[#E1EAF8] font-normal'
              }`}
            >
              <StoreIcon className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Services / Partners' : 'サービス・パートナー'}</span>
              <span className={`text-[11px] px-1.5 py-0.2 rounded-full ${activeTab === 'services' ? 'bg-white/20 text-white' : 'bg-white text-[#777E90]'}`}>
                2
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Main Content: Categorized Reviews Sections */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 flex flex-col gap-10">
        {/* Section 1: Passes Reviews */}
        {(activeTab === 'all' || activeTab === 'passes') && (
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#36499B]" />
                <h2 className="text-base font-semibold text-[#232323]">
                  {lang === 'en' ? 'Digital Membership Passes' : 'デジタルメンバーシップパス レビュー'}
                </h2>
                <span className="text-xs text-[#777E90]">
                  ({passesItems.length})
                </span>
              </div>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setActiveTab('passes')}
                onKeyDown={(e) => e.key === 'Enter' && setActiveTab('passes')}
                className="text-xs font-medium text-[#2772F0] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>{lang === 'en' ? 'View all passes' : 'パス一覧を見る'}</span>
                <ArrowRightIcon className="w-3 h-3" />
              </div>
            </div>

            {passesItems.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-xl border border-[#E6E8EC] text-xs text-[#777E90]">
                {lang === 'en' ? 'No passes matching your search.' : '該当するパスは見つかりませんでした。'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {passesItems.map((item) => (
                  <Card
                    key={item.id}
                    className="!bg-white !p-4 !rounded-xl !border !border-[#E6E8EC] hover:!border-[#36499B]/40 hover:!shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-medium text-[#36499B] bg-[#E1EAF8] px-2 py-0.5 rounded">
                          {lang === 'en' ? item.badgeTextEn : item.badgeTextJa}
                        </span>
                        <div className="flex items-center gap-1 text-xs font-semibold text-[#232323]">
                          <StarIcon className="w-3.5 h-3.5 text-[#F59E0B]" />
                          <span>{item.rating.toFixed(1)}</span>
                        </div>
                      </div>

                      <h3 className="text-sm font-semibold text-[#232323] line-clamp-1 mb-1">
                        {lang === 'en' ? item.titleEn : item.titleJa}
                      </h3>

                      <p className="text-xs text-[#777E90] line-clamp-2 mb-3 leading-relaxed">
                        {lang === 'en' ? item.summaryEn : item.summaryJa}
                      </p>

                      <div className="flex flex-wrap gap-1 mb-3">
                        {item.tags.map((t) => (
                          <span key={t} className="text-[10px] bg-[#F2F6FC] text-[#485066] px-1.5 py-0.5 rounded">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#F2F6FC] flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-[#777E90]">
                          {item.reviewsCount} {lang === 'en' ? 'Reviews' : '件のレビュー'}
                        </span>
                        <span className="text-xs font-semibold text-[#232323]">
                          {lang === 'en' ? item.priceEn : item.priceJa}
                        </span>
                      </div>

                      <Button
                        variant="secondary"
                        onClick={() => handleOpenWrite(item.id)}
                        className="!h-7 !px-2.5 !text-[11px] !border-[#E6E8EC] !bg-[#F8FAFF] hover:!bg-[#E1EAF8] !text-[#36499B] rounded-md font-medium"
                      >
                        {lang === 'en' ? 'Review' : '書く'}
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Section 2: Products Reviews */}
        {(activeTab === 'all' || activeTab === 'products') && (
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#22BC4D]" />
                <h2 className="text-base font-semibold text-[#232323]">
                  {lang === 'en' ? 'Specialty Products & Merchandise' : '商品・オフィシャルグッズ レビュー'}
                </h2>
                <span className="text-xs text-[#777E90]">
                  ({productsItems.length})
                </span>
              </div>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setActiveTab('products')}
                onKeyDown={(e) => e.key === 'Enter' && setActiveTab('products')}
                className="text-xs font-medium text-[#2772F0] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>{lang === 'en' ? 'View all products' : '商品一覧を見る'}</span>
                <ArrowRightIcon className="w-3 h-3" />
              </div>
            </div>

            {productsItems.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-xl border border-[#E6E8EC] text-xs text-[#777E90]">
                {lang === 'en' ? 'No products matching your search.' : '該当する商品はありません。'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {productsItems.map((item) => (
                  <Card
                    key={item.id}
                    className="!bg-white !p-4 !rounded-xl !border !border-[#E6E8EC] hover:!border-[#22BC4D]/40 hover:!shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-medium text-[#22BC4D] bg-[#ECFDF5] px-2 py-0.5 rounded">
                          {lang === 'en' ? item.badgeTextEn : item.badgeTextJa}
                        </span>
                        <div className="flex items-center gap-1 text-xs font-semibold text-[#232323]">
                          <StarIcon className="w-3.5 h-3.5 text-[#F59E0B]" />
                          <span>{item.rating.toFixed(1)}</span>
                        </div>
                      </div>

                      <h3 className="text-sm font-semibold text-[#232323] line-clamp-1 mb-1">
                        {lang === 'en' ? item.titleEn : item.titleJa}
                      </h3>

                      <p className="text-[11px] text-[#36499B] font-medium mb-1">
                        {lang === 'en' ? item.supplierEn : item.supplierJa}
                      </p>

                      <p className="text-xs text-[#777E90] line-clamp-2 mb-3 leading-relaxed">
                        {lang === 'en' ? item.summaryEn : item.summaryJa}
                      </p>

                      <div className="flex flex-wrap gap-1 mb-3">
                        {item.tags.map((t) => (
                          <span key={t} className="text-[10px] bg-[#F2F6FC] text-[#485066] px-1.5 py-0.5 rounded">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#F2F6FC] flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-[#777E90]">
                          {item.reviewsCount} {lang === 'en' ? 'Verified Reviews' : '件の検証レビュー'}
                        </span>
                        <span className="text-xs font-semibold text-[#232323]">
                          {lang === 'en' ? item.priceEn : item.priceJa}
                        </span>
                      </div>

                      <Button
                        variant="secondary"
                        onClick={() => handleOpenWrite(item.id)}
                        className="!h-7 !px-2.5 !text-[11px] !border-[#E6E8EC] !bg-[#F8FAFF] hover:!bg-[#ECFDF5] !text-[#22BC4D] rounded-md font-medium"
                      >
                        {lang === 'en' ? 'Review' : '書く'}
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Section 3: Services / Partners Reviews */}
        {(activeTab === 'all' || activeTab === 'services') && (
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#2772F0]" />
                <h2 className="text-base font-semibold text-[#232323]">
                  {lang === 'en' ? 'Verified Partners & Healthcare Services' : '公認パートナー・提携サービス レビュー'}
                </h2>
                <span className="text-xs text-[#777E90]">
                  ({servicesItems.length})
                </span>
              </div>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setActiveTab('services')}
                onKeyDown={(e) => e.key === 'Enter' && setActiveTab('services')}
                className="text-xs font-medium text-[#2772F0] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>{lang === 'en' ? 'View all services' : 'サービス一覧を見る'}</span>
                <ArrowRightIcon className="w-3 h-3" />
              </div>
            </div>

            {servicesItems.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-xl border border-[#E6E8EC] text-xs text-[#777E90]">
                {lang === 'en' ? 'No partners matching your search.' : '該当するパートナーは見つかりませんでした。'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {servicesItems.map((item) => (
                  <Card
                    key={item.id}
                    className="!bg-white !p-4 !rounded-xl !border !border-[#E6E8EC] hover:!border-[#2772F0]/40 hover:!shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-medium text-[#2772F0] bg-[#EFF6FF] px-2 py-0.5 rounded">
                          {lang === 'en' ? item.badgeTextEn : item.badgeTextJa}
                        </span>
                        <div className="flex items-center gap-1 text-xs font-semibold text-[#232323]">
                          <StarIcon className="w-3.5 h-3.5 text-[#F59E0B]" />
                          <span>{item.rating.toFixed(1)}</span>
                        </div>
                      </div>

                      <h3 className="text-sm font-semibold text-[#232323] mb-1">
                        {lang === 'en' ? item.titleEn : item.titleJa}
                      </h3>

                      <p className="text-[11px] text-[#36499B] font-medium mb-1">
                        {lang === 'en' ? item.supplierEn : item.supplierJa}
                      </p>

                      <p className="text-xs text-[#777E90] mb-3 leading-relaxed">
                        {lang === 'en' ? item.summaryEn : item.summaryJa}
                      </p>

                      <div className="flex flex-wrap gap-1 mb-3">
                        {item.tags.map((t) => (
                          <span key={t} className="text-[10px] bg-[#F2F6FC] text-[#485066] px-1.5 py-0.5 rounded">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#F2F6FC] flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-[#777E90]">
                          {item.reviewsCount} {lang === 'en' ? 'Member Feedback' : '件のフィードバック'}
                        </span>
                        <span className="text-xs font-semibold text-[#22BC4D]">
                          {lang === 'en' ? item.priceEn : item.priceJa}
                        </span>
                      </div>

                      <Button
                        variant="secondary"
                        onClick={() => handleOpenWrite(item.id)}
                        className="!h-7 !px-3 !text-[11px] !border-[#E6E8EC] !bg-[#F8FAFF] hover:!bg-[#EFF6FF] !text-[#2772F0] rounded-md font-medium"
                      >
                        {lang === 'en' ? 'Write Feedback' : '評価を投稿'}
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* 4. Footer */}
      <footer className="w-full bg-white border-t border-[#E6E8EC] py-6 text-center text-xs text-[#777E90]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#232323]">Lumaris Community Reviews</span>
            <span>·</span>
            <span>Scalably On-Chain Reputation System</span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="hover:underline cursor-pointer">{lang === 'en' ? 'Review Guidelines' : '投稿ガイドライン'}</span>
            <span className="hover:underline cursor-pointer">{lang === 'en' ? 'Verification Specs' : '認証仕様'}</span>
            <span className="hover:underline cursor-pointer">{lang === 'en' ? 'Help & Support' : 'ヘルプ'}</span>
          </div>
        </div>
      </footer>

      {/* 5. Write Review LabModal (Interactive Overlay scoped to artboard) */}
      <LabModal
        open={writeModalOpen}
        onClose={() => setWriteModalOpen(false)}
        title={lang === 'en' ? 'Write a Community Review' : 'コミュニティレビューを投稿'}
      >
        <div className="p-4 sm:p-6 flex flex-col gap-4 font-['Poppins','Noto_Sans_JP',sans-serif]">
          {submittedMessage ? (
            <div className="p-6 text-center flex flex-col items-center justify-center gap-2">
              <div className="w-10 h-10 rounded-full bg-[#ECFDF5] text-[#22BC4D] flex items-center justify-center">
                <CheckIcon className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-[#232323]">
                {lang === 'en' ? 'Thank you for your feedback!' : 'レビューを投稿しました！'}
              </h3>
              <p className="text-xs text-[#777E90]">
                {lang === 'en' ? 'Your review is verified on-chain.' : 'ブロックチェーン上で検証され保存されました。'}
              </p>
            </div>
          ) : (
            <>
              {/* Category Select */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-[#485066]">
                  {lang === 'en' ? 'Review Target' : 'レビュー対象'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setFormCategory('passes')
                      setFormTargetId(REVIEW_ITEMS.find((i) => i.category === 'passes')?.id || '')
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && setFormCategory('passes')}
                    className={`p-2 rounded-lg border text-center text-xs cursor-pointer select-none ${
                      formCategory === 'passes'
                        ? 'border-[#36499B] bg-[#E1EAF8] text-[#36499B] font-medium'
                        : 'border-[#E6E8EC] bg-white text-[#777E90]'
                    }`}
                  >
                    {lang === 'en' ? 'Pass' : 'パス'}
                  </div>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setFormCategory('products')
                      setFormTargetId(REVIEW_ITEMS.find((i) => i.category === 'products')?.id || '')
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && setFormCategory('products')}
                    className={`p-2 rounded-lg border text-center text-xs cursor-pointer select-none ${
                      formCategory === 'products'
                        ? 'border-[#36499B] bg-[#E1EAF8] text-[#36499B] font-medium'
                        : 'border-[#E6E8EC] bg-white text-[#777E90]'
                    }`}
                  >
                    {lang === 'en' ? 'Product' : '商品'}
                  </div>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setFormCategory('services')
                      setFormTargetId(REVIEW_ITEMS.find((i) => i.category === 'services')?.id || '')
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && setFormCategory('services')}
                    className={`p-2 rounded-lg border text-center text-xs cursor-pointer select-none ${
                      formCategory === 'services'
                        ? 'border-[#36499B] bg-[#E1EAF8] text-[#36499B] font-medium'
                        : 'border-[#E6E8EC] bg-white text-[#777E90]'
                    }`}
                  >
                    {lang === 'en' ? 'Service' : 'サービス'}
                  </div>
                </div>
              </div>

              {/* Item selection */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-[#485066]">
                  {lang === 'en' ? 'Select Item' : 'アイテムを選択'}
                </label>
                <div className="flex flex-col gap-1 max-h-36 overflow-y-auto border border-[#E6E8EC] rounded-lg p-1 bg-[#F8FAFF]">
                  {REVIEW_ITEMS.filter((i) => i.category === formCategory).map((i) => (
                    <div
                      key={i.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setFormTargetId(i.id)}
                      onKeyDown={(e) => e.key === 'Enter' && setFormTargetId(i.id)}
                      className={`px-2.5 py-1.5 rounded text-xs cursor-pointer flex items-center justify-between ${
                        formTargetId === i.id
                          ? 'bg-white font-medium text-[#36499B] shadow-xs'
                          : 'text-[#485066] hover:bg-white/60'
                      }`}
                    >
                      <span>{lang === 'en' ? i.titleEn : i.titleJa}</span>
                      {formTargetId === i.id && <CheckIcon className="w-3.5 h-3.5 text-[#36499B]" />}
                    </div>
                  ))}
                </div>
              </div>

              {/* Rating Star Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-[#485066]">
                  {lang === 'en' ? 'Your Overall Rating' : '総合評価'}
                </label>
                <div className="flex items-center gap-1.5 bg-[#F8FAFF] p-2 rounded-lg border border-[#E6E8EC]">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <div
                      key={star}
                      role="button"
                      tabIndex={0}
                      onClick={() => setFormRating(star)}
                      onKeyDown={(e) => e.key === 'Enter' && setFormRating(star)}
                      className="p-1 cursor-pointer hover:scale-110 transition-transform"
                    >
                      <StarIcon
                        className={`w-5 h-5 ${
                          star <= formRating ? 'text-[#F59E0B]' : 'text-[#D1D5DB]'
                        }`}
                      />
                    </div>
                  ))}
                  <span className="text-xs font-semibold text-[#232323] ml-2">
                    {formRating}.0 / 5.0
                  </span>
                </div>
              </div>

              {/* Review Title */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-[#485066]">
                  {lang === 'en' ? 'Review Headline' : 'レビューのタイトル'}
                </label>
                <Input
                  type="text"
                  placeholder={lang === 'en' ? 'e.g. Outstanding utility and immediate discord role sync' : '例: Discordロールが即時同期され、非常に便利でした'}
                  value={formTitle}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormTitle(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-[#E6E8EC] rounded-lg"
                />
              </div>

              {/* Review Body */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-[#485066]">
                  {lang === 'en' ? 'Detailed Experience' : '詳細な体験談'}
                </label>
                <Textarea
                  rows={3}
                  placeholder={lang === 'en' ? 'Share your authentic experience with fellow community members...' : 'コミュニティの仲間へ、実際の使い心地や良かった点を教えてください...'}
                  value={formBody}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormBody(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-[#E6E8EC] rounded-lg focus:outline-none focus:border-[#36499B]"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F2F6FC]">
                <Button
                  variant="secondary"
                  onClick={() => setWriteModalOpen(false)}
                  className="!h-9 px-4 text-xs font-medium !border-[#E6E8EC] !bg-[#F4F5F6] !text-[#485066] rounded-lg"
                >
                  {lang === 'en' ? 'Cancel' : 'キャンセル'}
                </Button>
                <Button
                  variant="default"
                  onClick={handleSubmitReview}
                  className="!h-9 px-5 text-xs font-medium !bg-[#36499B] hover:!bg-[#2E3E84] !text-white rounded-lg shadow-xs"
                >
                  {lang === 'en' ? 'Publish Review' : '投稿を公開する'}
                </Button>
              </div>
            </>
          )}
        </div>
      </LabModal>
    </div>
  )
}
