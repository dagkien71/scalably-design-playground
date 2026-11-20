import React, { useState, useMemo } from 'react'
import {
  Button,
  Badge,
  Input,
  ArrowRightIcon,
  CheckIcon,
  FlagEnIcon,
  FlagJaIcon,
  WalletIcon,
  StoreIcon,
  DigitalCardIcon,
  UsersIcon,
  ShieldIcon,
  SparklesIcon,
  StarIcon,
  CopyIcon,
  ExternalLinkIcon,
  CloseIcon,
  SearchIcon
} from '@scalably/ui'
import { LabModal } from '../labPortal'

interface StatMetric {
  id: string
  labelEn: string
  labelJa: string
  value: string
  growth: string
}

interface FeatureItem {
  id: string
  icon: 'pass' | 'crowdfund' | 'store' | 'review'
  titleEn: string
  titleJa: string
  descEn: string
  descJa: string
  statEn: string
  statJa: string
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
  metricValue: string
  metricLabelEn: string
  metricLabelJa: string
  rating: number
}

const MOBILE_STATS: StatMetric[] = [
  {
    id: 'volume',
    labelEn: 'Total Volume',
    labelJa: '累計流通額',
    value: '¥842M+',
    growth: '+24.8%'
  },
  {
    id: 'members',
    labelEn: 'Pass Holders',
    labelJa: '会員総数',
    value: '48.2K+',
    growth: '+18.2%'
  },
  {
    id: 'projects',
    labelEn: 'Live Hubs',
    labelJa: '公式ハブ',
    value: '142',
    growth: '100% On-chain'
  },
  {
    id: 'reviews',
    labelEn: 'Reviews',
    labelJa: 'レビュー数',
    value: '29.4K',
    growth: '4.9★'
  }
]

const MOBILE_FEATURES: FeatureItem[] = [
  {
    id: 'pass',
    icon: 'pass',
    titleEn: 'Digital Pass Loyalty',
    titleJa: 'デジタル会員パス',
    descEn: 'On-chain membership passes with tier-based perks, gated events, and QR check-in.',
    descJa: 'ランク別特典、限定イベント、店舗QR認証をスマートに一元管理。',
    statEn: '48,000+ passes minted',
    statJa: '48,000件以上の発行実績'
  },
  {
    id: 'crowdfund',
    icon: 'crowdfund',
    titleEn: 'Community Crowdfund',
    titleJa: '共創クラウドファンディング',
    descEn: 'Milestone-based escrows and transparent backer verification for creator projects.',
    descJa: 'マイルストーン管理とオンチェーン支援証明で安心の資金調達。',
    statEn: '¥420M+ raised',
    statJa: '調達総額4.2億円突破'
  },
  {
    id: 'store',
    icon: 'store',
    titleEn: 'Token-Gated Store',
    titleJa: '限定コマース＆グッズ',
    descEn: 'Specialty coffee beans and artisan merchandise with automatic holder discounts.',
    descJa: '焙煎豆や限定グッズをパス保有者限定割引でスムーズに購入。',
    statEn: '15,000+ orders',
    statJa: '15,000件の配送完了'
  },
  {
    id: 'review',
    icon: 'review',
    titleEn: 'Verified Reviews',
    titleJa: '検証済みレビュー',
    descEn: '100% authentic ratings written exclusively by verified pass holders and backers.',
    descJa: '実際のパス保有者と支援者のみが投稿できる改ざん不可レビュー。',
    statEn: '99.8% trusted score',
    statJa: '信頼度スコア99.8%'
  }
]

const MOBILE_PROJECTS: ProjectCardData[] = [
  {
    id: 'proj-genesis-pass',
    name: 'Scalably Genesis VIP Pass',
    category: 'pass',
    categoryLabelEn: 'Pass',
    categoryLabelJa: 'パス',
    coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
    summaryEn: 'Lifetime VIP access to all ecosystem events and coffee partner drops.',
    summaryJa: 'エコシステム全イベントおよび提携カフェ特典を生涯利用可能。',
    metricValue: '1,250 Holders',
    metricLabelEn: 'Holders',
    metricLabelJa: '保有者',
    rating: 5.0
  },
  {
    id: 'proj-kyoto-roastery',
    name: 'Kyoto Artisanal Roastery',
    category: 'crowdfund',
    categoryLabelEn: 'Crowdfund',
    categoryLabelJa: 'クラファン',
    coverUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
    summaryEn: 'Community-funded single-origin roastery expansion in Higashiyama, Kyoto.',
    summaryJa: '京都東山に新設するクラフト焙煎所の共同ファンディング。',
    metricValue: '¥18.4M (184%)',
    metricLabelEn: 'Funded',
    metricLabelJa: '達成率',
    rating: 4.9
  },
  {
    id: 'proj-brew-kit',
    name: 'Precision Cold Brew Kit',
    category: 'store',
    categoryLabelEn: 'Store',
    categoryLabelJa: 'ストア',
    coverUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
    summaryEn: 'Borosilicate glass extraction kit with laser-etched stainless steel micro-mesh.',
    summaryJa: '特注レーザー刻印メッシュを備えた本格水出し抽出キット。',
    metricValue: '¥4,500',
    metricLabelEn: '840 Sold',
    metricLabelJa: '販売数',
    rating: 4.8
  }
]

export default function ScalablyHomepageMobileFrame() {
  const [lang, setLang] = useState<'en' | 'ja'>('en')
  const [activeTab, setActiveTab] = useState<'all' | 'pass' | 'crowdfund' | 'store'>('all')
  const [selectedFeature, setSelectedFeature] = useState<string>('pass')
  const [searchQuery, setSearchQuery] = useState('')
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [copiedContract, setCopiedContract] = useState(false)

  const filteredProjects = useMemo(() => {
    return MOBILE_PROJECTS.filter((p) => {
      const matchCat = activeTab === 'all' || p.category === activeTab
      const q = searchQuery.toLowerCase().trim()
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.summaryEn.toLowerCase().includes(q) ||
        p.summaryJa.toLowerCase().includes(q)
      return matchCat && matchQ
    })
  }, [activeTab, searchQuery])

  const copyAddress = () => {
    setCopiedContract(true)
    setTimeout(() => setCopiedContract(false), 2000)
  }

  return (
    <div className="w-full min-h-screen bg-[#F2F6FC] py-6 px-3 flex justify-center font-sans select-none antialiased">
      {/* Mobile Device Frame Container (~390px) */}
      <div className="w-full max-w-[390px] bg-white rounded-2xl border border-[#E6E8EC] shadow-md overflow-hidden flex flex-col relative text-[#232323]">
        {/* 1. Mobile Top Status Bar Simulation */}
        <div className="bg-white px-5 pt-3 pb-1 flex items-center justify-between text-[11px] font-medium text-[#777E90]">
          <span>9:41</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#22BC4D]" />
            <span className="text-[10px]">5G</span>
            <span>100%</span>
          </div>
        </div>

        {/* 2. Mobile App Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-4 py-2.5 border-b border-[#E6E8EC] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-[#36499B] flex items-center justify-center text-white font-semibold text-xs shadow-xs">
              S
            </div>
            <div>
              <div className="font-semibold text-sm leading-tight text-[#232323]">Scalably</div>
              <div className="text-[10px] text-[#777E90]">Protocol v2.4</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <div className="flex items-center bg-[#F2F6FC] rounded p-0.5 border border-[#E6E8EC]">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setLang('en')}
                onKeyDown={(e) => e.key === 'Enter' && setLang('en')}
                className={`px-1.5 py-0.5 rounded text-[10px] cursor-pointer font-medium ${
                  lang === 'en' ? 'bg-white shadow-xs text-[#36499B]' : 'text-[#777E90]'
                }`}
              >
                EN
              </div>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setLang('ja')}
                onKeyDown={(e) => e.key === 'Enter' && setLang('ja')}
                className={`px-1.5 py-0.5 rounded text-[10px] cursor-pointer font-medium ${
                  lang === 'ja' ? 'bg-white shadow-xs text-[#36499B]' : 'text-[#777E90]'
                }`}
              >
                JA
              </div>
            </div>

            {/* Wallet Quick Button */}
            <Button
              variant="default"
              onClick={() => setIsWalletModalOpen(true)}
              className="!w-8 !h-8 !p-0 !rounded-md !bg-[#36499B] hover:!bg-[#2E3E84] flex items-center justify-center text-white"
              title="Connect Wallet"
            >
              <WalletIcon className="w-3.5 h-3.5" />
            </Button>
          </div>
        </header>

        {/* Scrollable Mobile Content */}
        <div className="flex-1 overflow-y-auto pb-20">
          {/* 3. Mobile Hero Banner */}
          <div className="p-4 bg-gradient-to-b from-[#F8FAFF] to-white border-b border-[#E6E8EC]">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E1EAF8] text-[#36499B] text-[11px] font-medium mb-3">
              <SparklesIcon className="w-3 h-3" />
              <span>{lang === 'en' ? 'Web3 Community Loyalty' : 'Web3コミュニティロイヤリティ'}</span>
            </div>

            <h1 className="text-lg font-semibold text-[#232323] leading-snug mb-2">
              {lang === 'en' ? (
                <>
                  Connect Japanese Communities with the World Through <span className="text-[#36499B]">Digital Passes</span>.
                </>
              ) : (
                <>
                  <span className="text-[#36499B]">デジタルパス</span>で日本のコミュニティと世界をつなぐ。
                </>
              )}
            </h1>

            <p className="text-xs text-[#777E90] leading-relaxed mb-4">
              {lang === 'en'
                ? 'Issue on-chain memberships, run transparent crowdfunding, and reward loyal global backers.'
                : 'オンチェーン会員証の発行、透明なクラウドファンディング、世界中のファンへの限定特典を提供。'}
            </p>

            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="default"
                onClick={() => {
                  const el = document.getElementById('mobile-projects')
                  el?.scrollIntoView({ behavior: 'smooth' })
                }}
                className="!bg-[#36499B] hover:!bg-[#2E3E84] !text-white !h-9 text-xs font-medium rounded-md flex items-center justify-center gap-1.5 shadow-xs"
              >
                <span>{lang === 'en' ? 'Explore Hub' : 'ハブを見る'}</span>
                <ArrowRightIcon className="w-3 h-3 text-white" />
              </Button>

              <Button
                variant="secondary"
                onClick={() => setIsWalletModalOpen(true)}
                className="!bg-white hover:!bg-[#F8FAFF] !text-[#36499B] !border-[#E6E8EC] !h-9 text-xs font-medium rounded-md flex items-center justify-center gap-1.5"
              >
                <ShieldIcon className="w-3 h-3 text-[#36499B]" />
                <span>{lang === 'en' ? 'Verify Pass' : 'パス認証'}</span>
              </Button>
            </div>
          </div>

          {/* 4. Mobile Live Metrics (2x2 Grid) - Soft Pink Theme */}
          <div className="p-4 bg-[#FFF5F7] border-b border-[#FCE7F0]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-semibold text-[#9F1239] uppercase tracking-wider">
                {lang === 'en' ? 'Protocol Metrics' : 'プロトコル指標'}
              </span>
              <span className="flex items-center gap-1 text-[10px] text-white font-medium bg-[#F43F5E] px-2 py-0.5 rounded-full shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span>Live Mainnet</span>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {MOBILE_STATS.map((st) => (
                <div
                  key={st.id}
                  className="bg-[#FFF0F5] p-3 rounded-lg border border-[#FBCFE8] shadow-xs hover:border-[#F43F5E] transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] text-[#9D174D] font-medium truncate">
                      {lang === 'en' ? st.labelEn : st.labelJa}
                    </span>
                    <span className="text-[9px] font-semibold text-white bg-[#F43F5E] px-1 rounded">
                      {st.growth}
                    </span>
                  </div>
                  <div className="text-base font-semibold text-[#881337]">{st.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Mobile Feature Suite (Interactive horizontal tabs) */}
          <div className="p-4 border-b border-[#E6E8EC]">
            <div className="mb-3">
              <span className="text-[11px] font-semibold text-[#36499B] uppercase tracking-wider">
                {lang === 'en' ? 'Core Capabilities' : '主要機能'}
              </span>
              <h2 className="text-sm font-semibold text-[#232323] mt-0.5">
                {lang === 'en' ? 'Complete Web3 Community Suite' : 'コミュニティ運営に必要なすべて'}
              </h2>
            </div>

            {/* Feature Select Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
              {MOBILE_FEATURES.map((feat) => {
                const active = selectedFeature === feat.id
                return (
                  <div
                    key={feat.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedFeature(feat.id)}
                    onKeyDown={(e) => e.key === 'Enter' && setSelectedFeature(feat.id)}
                    className={`flex-shrink-0 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-all border ${
                      active
                        ? 'bg-[#36499B] text-white border-[#36499B] shadow-xs'
                        : 'bg-[#F8FAFF] text-[#777E90] border-[#E6E8EC] hover:text-[#232323]'
                    }`}
                  >
                    {lang === 'en' ? feat.titleEn : feat.titleJa}
                  </div>
                )
              })}
            </div>

            {/* Selected Feature Card */}
            {(() => {
              const current = MOBILE_FEATURES.find((f) => f.id === selectedFeature) || MOBILE_FEATURES[0]
              return (
                <div className="mt-3 p-3.5 rounded-lg bg-[#F8FAFF] border border-[#36499B]/30 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-md bg-[#E1EAF8] flex items-center justify-center text-[#36499B]">
                        {current.icon === 'pass' && <DigitalCardIcon className="w-4 h-4" />}
                        {current.icon === 'crowdfund' && <UsersIcon className="w-4 h-4" />}
                        {current.icon === 'store' && <StoreIcon className="w-4 h-4" />}
                        {current.icon === 'review' && <StarIcon className="w-4 h-4" />}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-[#232323]">
                          {lang === 'en' ? current.titleEn : current.titleJa}
                        </div>
                        <div className="text-[10px] text-[#22BC4D] font-medium">
                          {lang === 'en' ? current.statEn : current.statJa}
                        </div>
                      </div>
                    </div>
                    <p className="text-[11px] text-[#777E90] leading-relaxed">
                      {lang === 'en' ? current.descEn : current.descJa}
                    </p>
                  </div>
                </div>
              )
            })()}
          </div>

          {/* 6. Mobile Ecosystem Hub */}
          <div id="mobile-projects" className="p-4 bg-[#F8FAFF] border-b border-[#E6E8EC]">
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-[11px] font-semibold text-[#2772F0] uppercase tracking-wider">
                  {lang === 'en' ? 'Ecosystem' : '注目ハブ'}
                </span>
                <h2 className="text-sm font-semibold text-[#232323] mt-0.5">
                  {lang === 'en' ? 'Featured Projects' : '公式プロジェクト'}
                </h2>
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 mb-3 overflow-x-auto pb-1 scrollbar-none">
              {(['all', 'pass', 'crowdfund', 'store'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`flex-shrink-0 px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
                    activeTab === tab
                      ? 'bg-[#36499B] text-white shadow-xs'
                      : 'bg-white text-[#777E90] border border-[#E6E8EC]'
                  }`}
                >
                  {tab === 'all' && (lang === 'en' ? 'All (3)' : 'すべて')}
                  {tab === 'pass' && (lang === 'en' ? 'Passes' : 'パス')}
                  {tab === 'crowdfund' && (lang === 'en' ? 'Crowdfund' : 'クラファン')}
                  {tab === 'store' && (lang === 'en' ? 'Store' : 'ストア')}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="mb-3">
              <Input
                type="text"
                placeholder={lang === 'en' ? 'Search projects...' : 'プロジェクト検索...'}
                value={searchQuery}
                onChange={(e: any) => setSearchQuery(e.target.value)}
                className="!h-8 !text-xs bg-white border-[#E6E8EC] rounded-md"
              />
            </div>

            {/* Mobile Cards Stack */}
            <div className="space-y-3">
              {filteredProjects.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-lg border border-[#E6E8EC] overflow-hidden shadow-xs"
                >
                  <div className="relative h-28 bg-slate-100">
                    <img src={p.coverUrl} alt={p.name} className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/90 text-[#36499B] backdrop-blur-sm border border-white/40">
                        {lang === 'en' ? p.categoryLabelEn : p.categoryLabelJa}
                      </span>
                    </div>
                    <div className="absolute top-2 right-2 flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-black/60 text-white text-[10px] backdrop-blur-sm">
                      <StarIcon className="w-2.5 h-2.5 text-[#F59E0B]" />
                      <span>{p.rating.toFixed(1)}</span>
                    </div>
                  </div>

                  <div className="p-3">
                    <div className="flex items-center gap-1.5 mb-1">
                      <img src={p.avatarUrl} alt="Avatar" className="w-5 h-5 rounded-full object-cover border" />
                      <h3 className="text-xs font-semibold text-[#232323] truncate">{p.name}</h3>
                      <CheckIcon className="w-3 h-3 text-[#22BC4D] flex-shrink-0" />
                    </div>

                    <p className="text-[11px] text-[#777E90] line-clamp-2 leading-relaxed mb-3">
                      {lang === 'en' ? p.summaryEn : p.summaryJa}
                    </p>

                    <div className="flex items-center justify-between pt-2 border-t border-[#E6E8EC]">
                      <div>
                        <span className="text-[9px] text-[#777E90] block">
                          {lang === 'en' ? p.metricLabelEn : p.metricLabelJa}
                        </span>
                        <span className="text-[11px] font-semibold text-[#232323]">{p.metricValue}</span>
                      </div>

                      <Button
                        variant="secondary"
                        onClick={() => setIsWalletModalOpen(true)}
                        className="!h-6 px-2 text-[10px] font-medium rounded !bg-[#F8FAFF] !text-[#36499B] !border-[#E6E8EC]"
                      >
                        <span>{lang === 'en' ? 'Details' : '詳細'}</span>
                        <ArrowRightIcon className="w-2.5 h-2.5 text-[#36499B]" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 7. Mobile Trust & Verification Bar */}
          <div className="p-4 bg-white border-b border-[#E6E8EC]">
            <div className="flex items-center gap-2 mb-2">
              <ShieldIcon className="w-4 h-4 text-[#36499B]" />
              <span className="text-xs font-semibold text-[#232323]">
                {lang === 'en' ? 'Audited Smart Contracts' : '監査済みスマートコントラクト'}
              </span>
            </div>
            <p className="text-[11px] text-[#777E90] leading-relaxed mb-3">
              {lang === 'en'
                ? 'All passes and reviews verified on-chain with cryptographic zero-knowledge nonces.'
                : 'パスやレビューはすべて暗号署名とゼロ知識ノンセによりオンチェーンで検証されます。'}
            </p>

            <div className="flex items-center justify-between p-2 rounded bg-[#F8FAFF] border border-[#E6E8EC]">
              <span className="font-mono text-[10px] text-[#485066]">0x71cA...84E2</span>
              <button
                type="button"
                onClick={copyAddress}
                className="text-[10px] text-[#36499B] font-medium flex items-center gap-1 cursor-pointer"
              >
                {copiedContract ? (
                  <>
                    <CheckIcon className="w-3 h-3 text-[#22BC4D]" />
                    <span className="text-[#22BC4D]">{lang === 'en' ? 'Copied' : '完了'}</span>
                  </>
                ) : (
                  <>
                    <CopyIcon className="w-3 h-3" />
                    <span>{lang === 'en' ? 'Copy' : 'コピー'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Footer note */}
          <div className="p-4 text-center text-[10px] text-[#777E90]">
            <div>© 2026 Scalably, Inc. All rights reserved.</div>
            <div className="mt-1 flex items-center justify-center gap-3">
              <span className="cursor-pointer">{lang === 'en' ? 'Terms' : '利用規約'}</span>
              <span>•</span>
              <span className="cursor-pointer">{lang === 'en' ? 'Privacy' : 'プライバシー'}</span>
            </div>
          </div>
        </div>

        {/* 8. Mobile Sticky Bottom Action Dock */}
        <div className="absolute bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md px-4 py-2.5 border-t border-[#E6E8EC] flex items-center gap-2">
          <Button
            variant="default"
            onClick={() => setIsWalletModalOpen(true)}
            className="flex-1 !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !h-9 text-xs font-medium rounded-md shadow-xs flex items-center justify-center gap-1.5"
          >
            <WalletIcon className="w-3.5 h-3.5 text-white" />
            <span>{lang === 'en' ? 'Connect Wallet' : 'ウォレット接続'}</span>
          </Button>

          <Button
            variant="secondary"
            onClick={() => {
              const el = document.getElementById('mobile-projects')
              el?.scrollIntoView({ behavior: 'smooth' })
            }}
            className="!h-9 px-3 text-xs font-medium rounded-md !bg-[#F8FAFF] !text-[#36499B] !border-[#E6E8EC]"
          >
            {lang === 'en' ? 'Hub' : 'ハブ'}
          </Button>
        </div>

        {/* Wallet Modal */}
        <LabModal
          isOpen={isWalletModalOpen}
          onClose={() => setIsWalletModalOpen(false)}
          title={lang === 'en' ? 'Connect Wallet' : 'ウォレット接続'}
        >
          <div className="p-4 space-y-3">
            <p className="text-xs text-[#777E90]">
              {lang === 'en'
                ? 'Select a Web3 wallet provider to verify your passes on mobile.'
                : '保有パスを確認するウォレットを選択してください。'}
            </p>

            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                alert(lang === 'en' ? 'Connected: 0x3649...9B84' : '接続しました: 0x3649...9B84')
                setIsWalletModalOpen(false)
              }}
              onKeyDown={(e) => e.key === 'Enter' && setIsWalletModalOpen(false)}
              className="p-3 rounded-lg border border-[#E6E8EC] hover:border-[#36499B] bg-[#F8FAFF] flex items-center justify-between cursor-pointer transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-[#E1EAF8] flex items-center justify-center text-[#36499B]">
                  <WalletIcon className="w-3.5 h-3.5" />
                </div>
                <div className="text-xs font-semibold text-[#232323]">MetaMask Mobile</div>
              </div>
              <ArrowRightIcon className="w-3 h-3 text-[#777E90]" />
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                alert(lang === 'en' ? 'WalletConnect launched' : 'WalletConnect起動')
                setIsWalletModalOpen(false)
              }}
              onKeyDown={(e) => e.key === 'Enter' && setIsWalletModalOpen(false)}
              className="p-3 rounded-lg border border-[#E6E8EC] hover:border-[#36499B] bg-[#F8FAFF] flex items-center justify-between cursor-pointer transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-[#E1EAF8] flex items-center justify-center text-[#36499B]">
                  <ExternalLinkIcon className="w-3.5 h-3.5" />
                </div>
                <div className="text-xs font-semibold text-[#232323]">WalletConnect</div>
              </div>
              <ArrowRightIcon className="w-3 h-3 text-[#777E90]" />
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                variant="secondary"
                onClick={() => setIsWalletModalOpen(false)}
                className="!h-7 px-3 text-[11px] font-medium rounded !border-[#E6E8EC] !text-[#777E90]"
              >
                {lang === 'en' ? 'Close' : '閉じる'}
              </Button>
            </div>
          </div>
        </LabModal>
      </div>
    </div>
  )
}
