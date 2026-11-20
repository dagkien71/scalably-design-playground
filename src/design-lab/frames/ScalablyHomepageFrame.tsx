import React, { useState, useMemo } from 'react'
import {
  Button,
  Badge,
  StatusBadge,
  Card,
  Input,
  SearchInput,
  Logo,
  ArrowRightIcon,
  CheckIcon,
  CloseIcon,
  FlagEnIcon,
  FlagJaIcon,
  BellIcon,
  UserIcon,
  StarIcon,
  WalletIcon,
  StoreIcon,
  DigitalCardIcon,
  UsersIcon,
  ShieldIcon,
  SparklesIcon,
  ArrowUpRightIcon,
  MessageIcon,
  CopyIcon,
  ExternalLinkIcon
} from '@scalably/ui'
import { LabModal } from '../labPortal'

interface StatMetric {
  id: string
  labelEn: string
  labelJa: string
  value: string
  subtextEn: string
  subtextJa: string
  growth: string
}

interface FeatureItem {
  id: string
  icon: 'pass' | 'crowdfund' | 'store' | 'review' | 'ai'
  titleEn: string
  titleJa: string
  descEn: string
  descJa: string
  badgeEn: string
  badgeJa: string
  metricsTextEn: string
  metricsTextJa: string
}

interface ProjectCardData {
  id: string
  name: string
  category: 'pass' | 'crowdfund' | 'store'
  categoryLabelEn: string
  categoryLabelJa: string
  coverUrl: string
  avatarUrl: string
  summaryEn: string
  summaryJa: string
  raisedOrHolders: string
  metricLabelEn: string
  metricLabelJa: string
  rating: number
  verified: boolean
}

const STATS_DATA: StatMetric[] = [
  {
    id: 'volume',
    labelEn: 'Total Ecosystem Volume',
    labelJa: 'エコシステム累計流通額',
    value: '¥842,500,000',
    subtextEn: 'On-chain passes & crowdfunding',
    subtextJa: 'オンチェーンパス＆クラウドファンディング',
    growth: '+24.8% YoY'
  },
  {
    id: 'members',
    labelEn: 'Verified Community Members',
    labelJa: '検証済みコミュニティ会員',
    value: '48,250+',
    subtextEn: 'Active pass holders across 120+ hubs',
    subtextJa: '120以上のハブにおけるアクティブ会員',
    growth: '+18.2% MoM'
  },
  {
    id: 'projects',
    labelEn: 'Launched Projects & Stores',
    labelJa: '開設済みプロジェクト＆ストア',
    value: '142',
    subtextEn: 'Verified Japanese & Global brands',
    subtextJa: '日米グローバル公式ブランド',
    growth: '100% On-chain'
  },
  {
    id: 'reviews',
    labelEn: 'Verified On-Chain Reviews',
    labelJa: '検証済みレビュー総数',
    value: '29,480',
    subtextEn: 'Authentic backer ratings (Avg 4.9★)',
    subtextJa: '支援者による真正評価（平均4.9★）',
    growth: '99.8% Trusted'
  }
]

const FEATURES_DATA: FeatureItem[] = [
  {
    id: 'pass',
    icon: 'pass',
    titleEn: 'Digital Pass & Tier Loyalty',
    titleJa: 'デジタルパス＆会員ロイヤリティ',
    descEn: 'Issue tamper-proof membership passes with tier-based rewards, gated content, and offline QR verification.',
    descJa: '改ざん不可能な会員パスを発行し、ランク別特典、限定コンテンツ、店舗QRコード認証を一元管理。',
    badgeEn: 'Core Engine',
    badgeJa: 'コア機能',
    metricsTextEn: '48,000+ passes minted',
    metricsTextJa: '48,000件以上のパス発行実績'
  },
  {
    id: 'crowdfund',
    icon: 'crowdfund',
    titleEn: 'Community Crowdfunding',
    titleJa: 'コミュニティ・クラウドファンディング',
    descEn: 'Fund real-world and Web3 initiatives with transparent milestone escrows, backer verification, and pass rewards.',
    descJa: 'マイルストーン管理とオンチェーン支援証明により、リアル店舗・Web3両面の共創資金調達を実現。',
    badgeEn: 'Funding',
    badgeJa: '資金調達',
    metricsTextEn: '¥420M+ raised',
    metricsTextJa: '累計調達額4.2億円突破'
  },
  {
    id: 'store',
    icon: 'store',
    titleEn: 'Token-Gated Merchant Store',
    titleJa: '限定コマース＆グッズストア',
    descEn: 'Offer specialty products, limited merchandise, and physical perks with automated holder discounts and global shipping.',
    descJa: '焙煎豆や限定アパレルなど、パス保有者限定割引と世界配送に対応した公式ストア機能。',
    badgeEn: 'Commerce',
    badgeJa: 'コマース',
    metricsTextEn: '15,000+ orders fulfilled',
    metricsTextJa: '15,000件以上の配送完了'
  },
  {
    id: 'review',
    icon: 'review',
    titleEn: 'On-Chain Verified Reviews',
    titleJa: 'オンチェーン検証済みレビュー',
    descEn: 'Sybil-resistant feedback written solely by authentic pass holders and backers to ensure absolute trust.',
    descJa: '実際のパス保有者および支援者のみが投稿できる、信頼度100%の改ざん不可レビューハブ。',
    badgeEn: 'Trust Hub',
    badgeJa: '信頼ハブ',
    metricsTextEn: '4.9/5.0 average score',
    metricsTextJa: '平均スコア4.9点'
  }
]

const FEATURED_PROJECTS: ProjectCardData[] = [
  {
    id: 'proj-community-pass',
    name: 'Scalably Genesis Pass',
    category: 'pass',
    categoryLabelEn: 'Digital Pass',
    categoryLabelJa: 'デジタルパス',
    coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=700&q=80',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    summaryEn: 'Founding membership with lifetime VIP access across all ecosystem events and coffee partner drops.',
    summaryJa: 'エコシステム内の全イベントおよび提携カフェ特典を生涯利用できる創設VIPメンバーパス。',
    raisedOrHolders: '1,250 Holders',
    metricLabelEn: 'Pass Holders',
    metricLabelJa: '保有者数',
    rating: 5.0,
    verified: true
  },
  {
    id: 'proj-roastery-crowdfund',
    name: 'Kyoto Artisanal Roastery Project',
    category: 'crowdfund',
    categoryLabelEn: 'Crowdfunding',
    categoryLabelJa: 'クラウドファンディング',
    coverUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=80',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
    summaryEn: 'Community-funded single-origin roastery expansion in Higashiyama, Kyoto with quarterly bean subscriptions.',
    summaryJa: '京都東山に新設するクラフト焙煎所の共同ファンディング。四半期ごとの厳選豆デリバリー付き。',
    raisedOrHolders: '¥18,450,000',
    metricLabelEn: '184% Funded',
    metricLabelJa: '達成率184%',
    rating: 4.9,
    verified: true
  },
  {
    id: 'proj-brew-kit-store',
    name: 'Scalable Precision Cold Brew Kit',
    category: 'store',
    categoryLabelEn: 'Store & Merch',
    categoryLabelJa: '公式ストア',
    coverUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=700&q=80',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
    summaryEn: 'Borosilicate glass cold extraction kit with custom laser-etched stainless steel Scalably micro-mesh.',
    summaryJa: '耐熱ガラスとScalably特注レーザー刻印ステンレスメッシュを備えた本格水出し抽出キット。',
    raisedOrHolders: '¥4,500',
    metricLabelEn: '840 Sold',
    metricLabelJa: '販売数 840個',
    rating: 4.8,
    verified: true
  }
]

export default function ScalablyHomepageFrame() {
  const [lang, setLang] = useState<'en' | 'ja'>('en')
  const [activeCategory, setActiveCategory] = useState<'all' | 'pass' | 'crowdfund' | 'store'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFeatureTab, setActiveFeatureTab] = useState<string>('pass')
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false)
  const [copiedContract, setCopiedContract] = useState(false)

  const filteredProjects = useMemo(() => {
    return FEATURED_PROJECTS.filter((proj) => {
      const matchCat = activeCategory === 'all' || proj.category === activeCategory
      const q = searchQuery.toLowerCase().trim()
      const matchQuery =
        !q ||
        proj.name.toLowerCase().includes(q) ||
        proj.summaryEn.toLowerCase().includes(q) ||
        proj.summaryJa.toLowerCase().includes(q)
      return matchCat && matchQuery
    })
  }, [activeCategory, searchQuery])

  const copyAddress = () => {
    setCopiedContract(true)
    setTimeout(() => setCopiedContract(false), 2000)
  }

  return (
    <div className="w-full min-h-screen bg-[#F8FAFF] text-[#232323] flex flex-col font-sans select-none antialiased pb-16 sm:pb-0">
      {/* 1. Global Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E6E8EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-4 sm:gap-8">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#36499B] flex items-center justify-center text-white font-semibold text-xs sm:text-sm shadow-xs">
                S
              </div>
              <span className="font-semibold text-sm sm:text-base text-[#232323] tracking-tight">Scalably</span>
              <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#E1EAF8] text-[#36499B]">
                Protocol v2.4
              </span>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-6 text-xs font-medium text-[#777E90]">
              <a href="#features" className="hover:text-[#36499B] transition-colors">
                {lang === 'en' ? 'Features' : '機能一覧'}
              </a>
              <a href="#metrics" className="hover:text-[#36499B] transition-colors">
                {lang === 'en' ? 'Stats & Metrics' : '実績数値'}
              </a>
              <a href="#projects" className="hover:text-[#36499B] transition-colors">
                {lang === 'en' ? 'Ecosystem Hub' : 'プロジェクト'}
              </a>
              <a href="#trust" className="hover:text-[#36499B] transition-colors">
                {lang === 'en' ? 'Trust & Security' : '信頼性・監査'}
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher */}
            <div className="flex items-center bg-[#F2F6FC] rounded-md p-0.5 border border-[#E6E8EC]">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setLang('en')}
                onKeyDown={(e) => e.key === 'Enter' && setLang('en')}
                className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded text-[11px] sm:text-xs cursor-pointer select-none transition-all ${
                  lang === 'en' ? 'bg-white shadow-xs font-semibold text-[#36499B]' : 'text-[#777E90] hover:text-[#232323]'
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
                className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded text-[11px] sm:text-xs cursor-pointer select-none transition-all ${
                  lang === 'ja' ? 'bg-white shadow-xs font-semibold text-[#36499B]' : 'text-[#777E90] hover:text-[#232323]'
                }`}
              >
                <FlagJaIcon className="w-3.5 h-3.5" />
                <span>JA</span>
              </div>
            </div>

            {/* Connect Wallet Button */}
            <Button
              variant="default"
              onClick={() => setIsWalletModalOpen(true)}
              className="!bg-[#36499B] hover:!bg-[#2E3E84] !text-white !h-8 sm:!h-9 px-2.5 sm:px-3.5 text-xs font-medium rounded-md shadow-xs flex items-center gap-1.5"
            >
              <WalletIcon className="w-3.5 h-3.5 text-white" />
              <span className="hidden sm:inline">{lang === 'en' ? 'Connect Wallet' : 'ウォレット接続'}</span>
              <span className="sm:hidden">{lang === 'en' ? 'Connect' : '接続'}</span>
            </Button>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden bg-white border-b border-[#E6E8EC] py-10 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-[#E1EAF8] text-[#36499B] text-[11px] sm:text-xs font-medium mb-4 sm:mb-6">
              <SparklesIcon className="w-3.5 h-3.5" />
              <span>
                {lang === 'en'
                  ? 'Borderless Community & Web3 Loyalty Platform'
                  : '国境を越えるコミュニティ＆Web3ロイヤリティ基盤'}
              </span>
            </div>

            <h1 className="text-xl sm:text-3xl lg:text-4xl font-semibold text-[#232323] tracking-tight leading-snug sm:leading-tight mb-3 sm:mb-4">
              {lang === 'en' ? (
                <>
                  Connect Japanese Communities with the World Through <span className="text-[#36499B]">Digital Passes</span> & Verified Commerce.
                </>
              ) : (
                <>
                  <span className="text-[#36499B]">デジタルパス</span>と確かなコマースで、日本のコミュニティと世界をつなぐ。
                </>
              )}
            </h1>

            <p className="text-xs sm:text-sm lg:text-base text-[#777E90] leading-relaxed mb-6 sm:mb-8 max-w-2xl">
              {lang === 'en'
                ? 'Scalably empowers creators, artisan roasters, and brands to issue on-chain memberships, run transparent crowdfunding, and deliver token-gated perks to loyal global backers.'
                : 'クリエイター、クラフト珈琲店、公式ブランドのオンチェーン会員証発行、透明なクラウドファンディング、そして世界中のファンへの限定特典配送を一気通貫で支援します。'}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Button
                variant="default"
                onClick={() => {
                  const el = document.getElementById('projects')
                  el?.scrollIntoView({ behavior: 'smooth' })
                }}
                className="!bg-[#36499B] hover:!bg-[#2E3E84] !text-white !h-9 sm:!h-10 px-4 sm:px-5 text-xs font-medium rounded-md shadow-xs flex items-center justify-center gap-2"
              >
                <span>{lang === 'en' ? 'Explore Ecosystem' : 'エコシステムを見る'}</span>
                <ArrowRightIcon className="w-3.5 h-3.5 text-white" />
              </Button>

              <Button
                variant="secondary"
                onClick={() => setIsWalletModalOpen(true)}
                className="!bg-[#F8FAFF] hover:!bg-[#E1EAF8] !text-[#36499B] !border-[#E6E8EC] !h-9 sm:!h-10 px-4 text-xs font-medium rounded-md flex items-center justify-center gap-2"
              >
                <ShieldIcon className="w-3.5 h-3.5 text-[#36499B]" />
                <span>{lang === 'en' ? 'Verify On-Chain Pass' : 'パス認証・保有確認'}</span>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Key Metrics / Stats Bar (Thông số cốt lõi) */}
      <section id="metrics" className="bg-[#F8FAFF] py-10 border-b border-[#E6E8EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="text-xs uppercase tracking-wider font-semibold text-[#777E90]">
                {lang === 'en' ? 'Ecosystem Live Metrics' : 'エコシステム リアルタイム指標'}
              </h2>
              <p className="text-sm font-medium text-[#232323]">
                {lang === 'en' ? 'Transparent on-chain activity & verified growth' : '透明性の高いオンチェーン実績と成長数値'}
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-[#22BC4D] font-medium bg-[#22BC4D]/10 px-2.5 py-1 rounded-full self-start sm:self-auto">
              <span className="w-2 h-2 rounded-full bg-[#22BC4D] animate-pulse" />
              <span>{lang === 'en' ? 'Mainnet Live' : 'メインネット稼働中'}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {STATS_DATA.map((st) => (
              <div
                key={st.id}
                className="bg-white p-5 rounded-lg border border-[#E6E8EC] shadow-xs flex flex-col justify-between hover:border-[#36499B]/30 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-[#777E90] font-medium">
                      {lang === 'en' ? st.labelEn : st.labelJa}
                    </span>
                    <span className="text-[11px] font-semibold text-[#22BC4D] bg-[#22BC4D]/10 px-1.5 py-0.5 rounded">
                      {st.growth}
                    </span>
                  </div>
                  <div className="text-xl sm:text-2xl font-semibold text-[#232323] tracking-tight">
                    {st.value}
                  </div>
                </div>
                <div className="text-[11px] text-[#777E90] pt-3 mt-3 border-t border-[#E6E8EC]/60">
                  {lang === 'en' ? st.subtextEn : st.subtextJa}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Core Features Showcase (Các chức năng) */}
      <section id="features" className="bg-white py-14 sm:py-20 border-b border-[#E6E8EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-semibold text-[#36499B] bg-[#E1EAF8] px-3 py-1 rounded-full uppercase tracking-wider">
              {lang === 'en' ? 'Comprehensive Suite' : '包括的な機能スイート'}
            </span>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#232323] tracking-tight mt-3 mb-2">
              {lang === 'en'
                ? 'Everything Needed to Run a Web3-Powered Brand Community'
                : 'Web3コミュニティ運営に必要なすべてを一つの基盤で'}
            </h2>
            <p className="text-xs sm:text-sm text-[#777E90]">
              {lang === 'en'
                ? 'Modular tools built on Scalably Protocol, battle-tested by leading Japanese lifestyle brands.'
                : 'Scalablyプロトコル上に構築され、日本の先進ブランドで検証されたモジュール群。'}
            </p>
          </div>

          {/* Interactive Feature Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES_DATA.map((feat) => {
              const isSelected = activeFeatureTab === feat.id
              return (
                <div
                  key={feat.id}
                  onClick={() => setActiveFeatureTab(feat.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setActiveFeatureTab(feat.id)}
                  className={`p-6 rounded-lg border transition-all cursor-pointer flex flex-col justify-between text-left ${
                    isSelected
                      ? 'bg-[#F8FAFF] border-[#36499B] shadow-sm'
                      : 'bg-white border-[#E6E8EC] hover:border-[#36499B]/40 hover:shadow-xs'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-lg bg-[#E1EAF8] flex items-center justify-center text-[#36499B]">
                        {feat.icon === 'pass' && <DigitalCardIcon className="w-5 h-5" />}
                        {feat.icon === 'crowdfund' && <UsersIcon className="w-5 h-5" />}
                        {feat.icon === 'store' && <StoreIcon className="w-5 h-5" />}
                        {feat.icon === 'review' && <StarIcon className="w-5 h-5" />}
                      </div>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white border border-[#E6E8EC] text-[#36499B]">
                        {lang === 'en' ? feat.badgeEn : feat.badgeJa}
                      </span>
                    </div>

                    <h3 className="text-sm font-semibold text-[#232323] mb-2">
                      {lang === 'en' ? feat.titleEn : feat.titleJa}
                    </h3>
                    <p className="text-xs text-[#777E90] leading-relaxed mb-4">
                      {lang === 'en' ? feat.descEn : feat.descJa}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E6E8EC] flex items-center justify-between text-[11px] font-medium text-[#36499B]">
                    <span>{lang === 'en' ? feat.metricsTextEn : feat.metricsTextJa}</span>
                    <ArrowRightIcon className="w-3 h-3" />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 5. Featured Projects & Ecosystem Hub */}
      <section id="projects" className="bg-[#F8FAFF] py-14 sm:py-20 border-b border-[#E6E8EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-semibold text-[#2772F0] uppercase tracking-wider">
                {lang === 'en' ? 'Active Showcases' : '注目プロジェクト'}
              </span>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#232323] tracking-tight mt-1">
                {lang === 'en' ? 'Discover Verified Community Initiatives' : '検証済みのコミュニティプロジェクトを探す'}
              </h2>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant={activeCategory === 'all' ? 'default' : 'secondary'}
                onClick={() => setActiveCategory('all')}
                className={`!h-8 px-3 text-xs font-medium rounded-md ${
                  activeCategory === 'all'
                    ? '!bg-[#36499B] !text-white'
                    : '!bg-white !text-[#777E90] !border-[#E6E8EC] hover:!text-[#232323]'
                }`}
              >
                {lang === 'en' ? 'All (3)' : 'すべて (3)'}
              </Button>
              <Button
                variant={activeCategory === 'pass' ? 'default' : 'secondary'}
                onClick={() => setActiveCategory('pass')}
                className={`!h-8 px-3 text-xs font-medium rounded-md ${
                  activeCategory === 'pass'
                    ? '!bg-[#36499B] !text-white'
                    : '!bg-white !text-[#777E90] !border-[#E6E8EC] hover:!text-[#232323]'
                }`}
              >
                {lang === 'en' ? 'Passes' : 'デジタルパス'}
              </Button>
              <Button
                variant={activeCategory === 'crowdfund' ? 'default' : 'secondary'}
                onClick={() => setActiveCategory('crowdfund')}
                className={`!h-8 px-3 text-xs font-medium rounded-md ${
                  activeCategory === 'crowdfund'
                    ? '!bg-[#36499B] !text-white'
                    : '!bg-white !text-[#777E90] !border-[#E6E8EC] hover:!text-[#232323]'
                }`}
              >
                {lang === 'en' ? 'Crowdfunding' : 'クラファン'}
              </Button>
              <Button
                variant={activeCategory === 'store' ? 'default' : 'secondary'}
                onClick={() => setActiveCategory('store')}
                className={`!h-8 px-3 text-xs font-medium rounded-md ${
                  activeCategory === 'store'
                    ? '!bg-[#36499B] !text-white'
                    : '!bg-white !text-[#777E90] !border-[#E6E8EC] hover:!text-[#232323]'
                }`}
              >
                {lang === 'en' ? 'Store & Merch' : '公式ストア'}
              </Button>
            </div>
          </div>

          {/* Search bar inside hub */}
          <div className="mb-6 max-w-md">
            <Input
              type="text"
              placeholder={lang === 'en' ? 'Search by project name or description...' : 'プロジェクト名やキーワードで検索...'}
              value={searchQuery}
              onChange={(e: any) => setSearchQuery(e.target.value)}
              className="!h-9 !text-xs bg-white border-[#E6E8EC] rounded-md"
            />
          </div>

          {/* Project Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredProjects.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-lg border border-[#E6E8EC] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-44 overflow-hidden bg-slate-100">
                    <img
                      src={p.coverUrl}
                      alt={p.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/90 text-[#36499B] backdrop-blur-sm border border-white/40 shadow-xs">
                        {lang === 'en' ? p.categoryLabelEn : p.categoryLabelJa}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 text-white text-[11px] backdrop-blur-sm">
                      <StarIcon className="w-3 h-3 text-[#F59E0B]" />
                      <span className="font-semibold">{p.rating.toFixed(1)}</span>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <img
                        src={p.avatarUrl}
                        alt="Avatar"
                        className="w-6 h-6 rounded-full object-cover border border-[#E6E8EC]"
                      />
                      <h3 className="text-sm font-semibold text-[#232323] truncate group-hover:text-[#36499B] transition-colors">
                        {p.name}
                      </h3>
                      {p.verified && (
                        <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D] flex-shrink-0" />
                      )}
                    </div>

                    <p className="text-xs text-[#777E90] line-clamp-2 leading-relaxed">
                      {lang === 'en' ? p.summaryEn : p.summaryJa}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-[#F8FAFF] border-t border-[#E6E8EC] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-[#777E90] block">
                      {lang === 'en' ? p.metricLabelEn : p.metricLabelJa}
                    </span>
                    <span className="text-xs font-semibold text-[#232323]">
                      {p.raisedOrHolders}
                    </span>
                  </div>

                  <Button
                    variant="secondary"
                    onClick={() => setIsWalletModalOpen(true)}
                    className="!bg-white hover:!bg-[#E1EAF8] !text-[#36499B] !border-[#E6E8EC] !h-7 px-2.5 text-[11px] font-medium rounded"
                  >
                    <span>{lang === 'en' ? 'View Details' : '詳細を見る'}</span>
                    <ArrowRightIcon className="w-3 h-3 text-[#36499B]" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {filteredProjects.length === 0 && (
            <div className="text-center py-12 bg-white rounded-lg border border-dashed border-[#E6E8EC]">
              <p className="text-xs text-[#777E90]">
                {lang === 'en' ? 'No projects match your filter query.' : '該当するプロジェクトが見つかりませんでした。'}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 6. Protocol Trust, Security & Verification Section */}
      <section id="trust" className="bg-white py-14 sm:py-20 border-b border-[#E6E8EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#F8FAFF] rounded-xl border border-[#E6E8EC] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 mb-3">
                <ShieldIcon className="w-5 h-5 text-[#36499B]" />
                <span className="text-xs font-semibold uppercase tracking-wider text-[#36499B]">
                  {lang === 'en' ? 'Institutional Grade Security' : '企業レベルのオンチェーン信頼基盤'}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-semibold text-[#232323] mb-2">
                {lang === 'en'
                  ? 'Audited Smart Contracts & Cryptographic Nonce Checks'
                  : '監査済みスマートコントラクトと暗号署名による完全性保証'}
              </h2>
              <p className="text-xs text-[#777E90] leading-relaxed mb-4">
                {lang === 'en'
                  ? 'Every pass transfer, review submission, and escrow disbursement is validated by zero-knowledge nonce signatures to prevent sybil manipulation and unauthorized perk claims.'
                  : 'パスの譲渡、レビュー投稿、資金エスクローの解除はすべて暗号署名で検証され、不正なレビュー操作や未認可の特典取得を未然に防止します。'}
              </p>

              <div className="flex items-center gap-2">
                <div className="px-3 py-1.5 rounded-md bg-white border border-[#E6E8EC] font-mono text-[11px] text-[#232323] flex items-center gap-2">
                  <span>Contract: 0x71cA...84E2</span>
                  <button
                    type="button"
                    onClick={copyAddress}
                    className="text-[#777E90] hover:text-[#36499B] cursor-pointer"
                    title="Copy address"
                  >
                    <CopyIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
                {copiedContract && (
                  <span className="text-[11px] text-[#22BC4D] font-medium flex items-center gap-1">
                    <CheckIcon className="w-3 h-3" />
                    <span>{lang === 'en' ? 'Copied' : 'コピー完了'}</span>
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Button
                variant="default"
                onClick={() => setIsWalletModalOpen(true)}
                className="!bg-[#36499B] hover:!bg-[#2E3E84] !text-white !h-10 px-5 text-xs font-medium rounded-md shadow-xs flex items-center justify-center gap-2"
              >
                <span>{lang === 'en' ? 'Get Started as Creator' : 'プロジェクトを開設する'}</span>
                <ArrowRightIcon className="w-3.5 h-3.5 text-white" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Footer */}
      <footer className="bg-white py-10 sm:py-12 border-t border-[#E6E8EC] text-xs text-[#777E90]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-[#36499B] flex items-center justify-center text-white text-xs font-semibold">
              S
            </div>
            <span className="font-semibold text-sm text-[#232323]">Scalably</span>
            <span className="text-[11px] text-[#777E90]">© 2026 Scalably, Inc. All rights reserved.</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-[11px] sm:text-xs">
            <span className="hover:text-[#36499B] cursor-pointer">{lang === 'en' ? 'Terms of Service' : '利用規約'}</span>
            <span className="hover:text-[#36499B] cursor-pointer">{lang === 'en' ? 'Privacy Policy' : 'プライバシーポリシー'}</span>
            <span className="hover:text-[#36499B] cursor-pointer">{lang === 'en' ? 'Documentation' : 'ドキュメント'}</span>
          </div>
        </div>
      </footer>

      {/* 8. Mobile Sticky Bottom Action Dock (Visible only on mobile screens < 640px) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-[#E6E8EC] px-4 py-2.5 shadow-lg flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#22BC4D] animate-pulse" />
          <span className="text-[11px] font-medium text-[#777E90]">
            {lang === 'en' ? 'Mainnet Live' : '稼働中'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              const el = document.getElementById('projects')
              el?.scrollIntoView({ behavior: 'smooth' })
            }}
            className="!h-8 px-2.5 text-[11px] font-medium rounded !bg-[#F8FAFF] !border-[#E6E8EC] !text-[#36499B]"
          >
            {lang === 'en' ? 'Explore' : '探す'}
          </Button>

          <Button
            variant="default"
            onClick={() => setIsWalletModalOpen(true)}
            className="!h-8 px-3 text-[11px] font-medium rounded !bg-[#36499B] !text-white flex items-center gap-1.5 shadow-xs"
          >
            <WalletIcon className="w-3 h-3 text-white" />
            <span>{lang === 'en' ? 'Connect' : '接続'}</span>
          </Button>
        </div>
      </div>

      {/* Interactive Wallet Connect Modal (LabModal) */}
      <LabModal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        title={lang === 'en' ? 'Connect Wallet / Verify Pass' : 'ウォレット接続 / パス保有確認'}
      >
        <div className="p-4 sm:p-6 space-y-4">
          <p className="text-xs text-[#777E90] leading-relaxed">
            {lang === 'en'
              ? 'Connect your Web3 wallet to verify existing Scalably passes, participate in crowdfunding, or access token-gated drops.'
              : 'Web3ウォレットを接続して、保有中のScalablyパスの確認、クラウドファンディング支援、限定ドロップの取得を行います。'}
          </p>

          <div className="space-y-2">
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                alert(lang === 'en' ? 'Wallet connected: 0x3649...9B84' : 'ウォレットを接続しました: 0x3649...9B84')
                setIsWalletModalOpen(false)
              }}
              onKeyDown={(e) => e.key === 'Enter' && setIsWalletModalOpen(false)}
              className="p-3 rounded-lg border border-[#E6E8EC] hover:border-[#36499B] bg-[#F8FAFF] flex items-center justify-between cursor-pointer transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#E1EAF8] flex items-center justify-center text-[#36499B]">
                  <WalletIcon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#232323]">MetaMask / Browser Wallet</div>
                  <div className="text-[11px] text-[#777E90]">Ethereum & Polygon Mainnet</div>
                </div>
              </div>
              <ArrowRightIcon className="w-3.5 h-3.5 text-[#777E90]" />
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                alert(lang === 'en' ? 'Wallet connected via WalletConnect' : 'WalletConnectで接続しました')
                setIsWalletModalOpen(false)
              }}
              onKeyDown={(e) => e.key === 'Enter' && setIsWalletModalOpen(false)}
              className="p-3 rounded-lg border border-[#E6E8EC] hover:border-[#36499B] bg-[#F8FAFF] flex items-center justify-between cursor-pointer transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#E1EAF8] flex items-center justify-center text-[#36499B]">
                  <ExternalLinkIcon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#232323]">WalletConnect / Mobile App</div>
                  <div className="text-[11px] text-[#777E90]">Scan QR code on mobile</div>
                </div>
              </div>
              <ArrowRightIcon className="w-3.5 h-3.5 text-[#777E90]" />
            </div>
          </div>

          <div className="pt-3 border-t border-[#E6E8EC] flex justify-end">
            <Button
              variant="secondary"
              onClick={() => setIsWalletModalOpen(false)}
              className="!h-8 px-3 text-xs font-medium rounded-md !border-[#E6E8EC] !text-[#777E90]"
            >
              {lang === 'en' ? 'Cancel' : '閉じる'}
            </Button>
          </div>
        </div>
      </LabModal>
    </div>
  )
}
