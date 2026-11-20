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
  ExternalLinkIcon
} from '@scalably/ui'
import { LabModal } from '../labPortal'

interface StatMetric {
  id: string
  labelEn: string
  labelJa: string
  value: string
  growth: string
  subtextEn: string
  subtextJa: string
}

interface FeatureItem {
  id: string
  icon: 'pass' | 'crowdfund' | 'store' | 'review'
  titleEn: string
  titleJa: string
  descEn: string
  descJa: string
  metricEn: string
  metricJa: string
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

const TABLET_STATS: StatMetric[] = [
  {
    id: 'volume',
    labelEn: 'Total Ecosystem Volume',
    labelJa: '累計流通額',
    value: '¥842,500,000',
    growth: '+24.8%',
    subtextEn: 'On-chain passes & crowdfunding',
    subtextJa: 'オンチェーンパス＆クラファン'
  },
  {
    id: 'members',
    labelEn: 'Verified Members',
    labelJa: '会員総数',
    value: '48,250+',
    growth: '+18.2%',
    subtextEn: 'Active pass holders across 120+ hubs',
    subtextJa: '120以上のハブのアクティブ会員'
  },
  {
    id: 'projects',
    labelEn: 'Launched Projects',
    labelJa: '公式プロジェクト',
    value: '142',
    growth: '100% On-chain',
    subtextEn: 'Verified Japanese & Global brands',
    subtextJa: '日米公式パートナーブランド'
  },
  {
    id: 'reviews',
    labelEn: 'On-Chain Reviews',
    labelJa: '検証済みレビュー',
    value: '29,480',
    growth: '4.9★',
    subtextEn: 'Authentic backer ratings (99.8% Trusted)',
    subtextJa: '支援者による真正評価（信頼度99.8%）'
  }
]

const TABLET_FEATURES: FeatureItem[] = [
  {
    id: 'pass',
    icon: 'pass',
    titleEn: 'Digital Pass & Tier Loyalty',
    titleJa: 'デジタル会員パス＆ランク特典',
    descEn: 'Issue tamper-proof membership passes with tier-based rewards, gated content, and offline QR verification.',
    descJa: '改ざん不可能な会員パスを発行し、ランク別特典、限定コンテンツ、店舗QRコード認証を一元管理。',
    metricEn: '48,000+ passes minted',
    metricJa: '48,000件以上の発行実績'
  },
  {
    id: 'crowdfund',
    icon: 'crowdfund',
    titleEn: 'Community Crowdfunding',
    titleJa: '共創クラウドファンディング',
    descEn: 'Fund real-world and Web3 initiatives with transparent milestone escrows and backer verification.',
    descJa: 'マイルストーン管理とオンチェーン支援証明により、リアル店舗・Web3両面の共創資金調達を実現。',
    metricEn: '¥420M+ raised',
    metricJa: '累計調達額4.2億円突破'
  },
  {
    id: 'store',
    icon: 'store',
    titleEn: 'Token-Gated Merchant Store',
    titleJa: '限定コマース＆グッズストア',
    descEn: 'Offer specialty products and physical perks with automated holder discounts and global shipping.',
    descJa: '焙煎豆や限定アパレルなど、パス保有者限定割引と世界配送に対応した公式ストア機能。',
    metricEn: '15,000+ orders fulfilled',
    metricJa: '15,000件以上の配送完了'
  },
  {
    id: 'review',
    icon: 'review',
    titleEn: 'On-Chain Verified Reviews',
    titleJa: 'オンチェーン検証済みレビュー',
    descEn: 'Sybil-resistant feedback written solely by authentic pass holders and backers to ensure absolute trust.',
    descJa: '実際のパス保有者および支援者のみが投稿できる、信頼度100%の改ざん不可レビューハブ。',
    metricEn: '4.9/5.0 average score',
    metricJa: '平均スコア4.9点'
  }
]

const TABLET_PROJECTS: ProjectCardData[] = [
  {
    id: 'proj-community-pass',
    name: 'Scalably Genesis VIP Pass',
    category: 'pass',
    categoryLabelEn: 'Digital Pass',
    categoryLabelJa: 'デジタルパス',
    coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=700&q=80',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    summaryEn: 'Lifetime VIP access across all ecosystem events and specialty coffee partner drops.',
    summaryJa: 'エコシステム内の全イベントおよび提携カフェ特典を生涯利用できる創設VIPメンバーパス。',
    metricValue: '1,250 Holders',
    metricLabelEn: 'Holders',
    metricLabelJa: '保有者数',
    rating: 5.0
  },
  {
    id: 'proj-roastery-crowdfund',
    name: 'Kyoto Artisanal Roastery Project',
    category: 'crowdfund',
    categoryLabelEn: 'Crowdfunding',
    categoryLabelJa: 'クラウドファンディング',
    coverUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=80',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
    summaryEn: 'Community-funded single-origin roastery expansion in Higashiyama, Kyoto with quarterly bean delivery.',
    summaryJa: '京都東山に新設するクラフト焙煎所の共同ファンディング。四半期ごとの厳選豆デリバリー付き。',
    metricValue: '¥18,450,000 (184%)',
    metricLabelEn: 'Funded',
    metricLabelJa: '達成率',
    rating: 4.9
  },
  {
    id: 'proj-brew-kit-store',
    name: 'Scalable Precision Cold Brew Kit',
    category: 'store',
    categoryLabelEn: 'Store & Merch',
    categoryLabelJa: '公式ストア',
    coverUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=700&q=80',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
    summaryEn: 'Borosilicate glass cold extraction kit with custom laser-etched stainless steel micro-mesh.',
    summaryJa: '耐熱ガラスとScalably特注レーザー刻印ステンレスメッシュを備えた本格水出し抽出キット。',
    metricValue: '¥4,500 (840 Sold)',
    metricLabelEn: 'Orders',
    metricLabelJa: '販売実績',
    rating: 4.8
  }
]

export default function ScalablyHomepageTabletFrame() {
  const [lang, setLang] = useState<'en' | 'ja'>('en')
  const [activeTab, setActiveTab] = useState<'all' | 'pass' | 'crowdfund' | 'store'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false)
  const [copiedContract, setCopiedContract] = useState(false)

  const filteredProjects = useMemo(() => {
    return TABLET_PROJECTS.filter((p) => {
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
    <div className="w-full min-h-screen bg-[#F8FAFF] text-[#232323] flex flex-col font-sans select-none antialiased max-w-[768px] mx-auto border-x border-[#E6E8EC] shadow-sm">
      {/* 1. Tablet Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-6 py-3.5 border-b border-[#E6E8EC] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#36499B] flex items-center justify-center text-white font-semibold text-sm shadow-xs">
            S
          </div>
          <div>
            <div className="font-semibold text-sm text-[#232323] leading-none">Scalably</div>
            <div className="text-[10px] text-[#777E90] mt-0.5">Protocol v2.4 Tablet Edition</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Language Switcher */}
          <div className="flex items-center bg-[#F2F6FC] rounded-md p-0.5 border border-[#E6E8EC]">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setLang('en')}
              onKeyDown={(e) => e.key === 'Enter' && setLang('en')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs cursor-pointer select-none transition-all ${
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
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs cursor-pointer select-none transition-all ${
                lang === 'ja' ? 'bg-white shadow-xs font-semibold text-[#36499B]' : 'text-[#777E90]'
              }`}
            >
              <FlagJaIcon className="w-3.5 h-3.5" />
              <span>JA</span>
            </div>
          </div>

          <Button
            variant="default"
            onClick={() => setIsWalletModalOpen(true)}
            className="!bg-[#36499B] hover:!bg-[#2E3E84] !text-white !h-8 px-3 text-xs font-medium rounded-md flex items-center gap-1.5 shadow-xs"
          >
            <WalletIcon className="w-3.5 h-3.5 text-white" />
            <span>{lang === 'en' ? 'Connect' : '接続'}</span>
          </Button>
        </div>
      </header>

      {/* 2. Tablet Hero */}
      <section className="p-6 bg-white border-b border-[#E6E8EC]">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E1EAF8] text-[#36499B] text-xs font-medium mb-3">
          <SparklesIcon className="w-3.5 h-3.5" />
          <span>{lang === 'en' ? 'Borderless Web3 Loyalty Hub' : 'Web3コミュニティロイヤリティ基盤'}</span>
        </div>

        <h1 className="text-xl font-semibold text-[#232323] leading-snug mb-3">
          {lang === 'en' ? (
            <>
              Connect Japanese Communities with the World Through <span className="text-[#36499B]">Digital Passes</span>.
            </>
          ) : (
            <>
              <span className="text-[#36499B]">デジタルパス</span>と確かなコマースで、日本のコミュニティと世界をつなぐ。
            </>
          )}
        </h1>

        <p className="text-xs text-[#777E90] leading-relaxed mb-5 max-w-xl">
          {lang === 'en'
            ? 'Issue tamper-proof membership passes, run transparent crowdfunding, and reward loyal global backers with specialty artisan perks.'
            : 'クリエイター、クラフト珈琲店、公式ブランドのオンチェーン会員証発行、透明なクラウドファンディング、そして世界中のファンへの限定特典配送を一気通貫で支援。'}
        </p>

        <div className="flex items-center gap-3">
          <Button
            variant="default"
            onClick={() => {
              const el = document.getElementById('tablet-projects')
              el?.scrollIntoView({ behavior: 'smooth' })
            }}
            className="!bg-[#36499B] hover:!bg-[#2E3E84] !text-white !h-9 px-4 text-xs font-medium rounded-md shadow-xs flex items-center gap-1.5"
          >
            <span>{lang === 'en' ? 'Explore Projects' : 'プロジェクト一覧'}</span>
            <ArrowRightIcon className="w-3 h-3 text-white" />
          </Button>

          <Button
            variant="secondary"
            onClick={() => setIsWalletModalOpen(true)}
            className="!bg-[#F8FAFF] hover:!bg-[#E1EAF8] !text-[#36499B] !border-[#E6E8EC] !h-9 px-4 text-xs font-medium rounded-md flex items-center gap-1.5"
          >
            <ShieldIcon className="w-3 h-3 text-[#36499B]" />
            <span>{lang === 'en' ? 'Verify Pass' : 'パス認証'}</span>
          </Button>
        </div>
      </section>

      {/* 3. Tablet Live Metrics (2x2 Grid) */}
      <section className="p-6 bg-[#F8FAFF] border-b border-[#E6E8EC]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-xs font-semibold text-[#777E90] uppercase tracking-wider">
              {lang === 'en' ? 'Protocol Metrics' : 'プロトコル実績'}
            </span>
            <div className="text-xs text-[#232323] font-medium">
              {lang === 'en' ? 'Live on-chain statistics' : '透明性の高いリアルタイム指標'}
            </div>
          </div>
          <span className="flex items-center gap-1 text-[11px] text-[#22BC4D] font-medium bg-[#22BC4D]/10 px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-[#22BC4D] animate-pulse" />
            <span>Live Mainnet</span>
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {TABLET_STATS.map((st) => (
            <div key={st.id} className="bg-white p-4 rounded-lg border border-[#E6E8EC] shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-[#777E90] font-medium truncate">
                    {lang === 'en' ? st.labelEn : st.labelJa}
                  </span>
                  <span className="text-[10px] font-semibold text-[#22BC4D] bg-[#22BC4D]/10 px-1.5 py-0.5 rounded">
                    {st.growth}
                  </span>
                </div>
                <div className="text-lg font-semibold text-[#232323]">{st.value}</div>
              </div>
              <div className="text-[10px] text-[#777E90] pt-2 mt-2 border-t border-[#E6E8EC]/60">
                {lang === 'en' ? st.subtextEn : st.subtextJa}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Tablet Features (2x2 Grid) */}
      <section className="p-6 bg-white border-b border-[#E6E8EC]">
        <div className="mb-4">
          <span className="text-xs font-semibold text-[#36499B] bg-[#E1EAF8] px-2.5 py-0.5 rounded uppercase tracking-wider">
            {lang === 'en' ? 'Core Suite' : '主要機能'}
          </span>
          <h2 className="text-base font-semibold text-[#232323] mt-2">
            {lang === 'en' ? 'Web3 Brand Community Infrastructure' : 'ブランドコミュニティ運営機能'}
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {TABLET_FEATURES.map((feat) => (
            <div key={feat.id} className="p-4 rounded-lg border border-[#E6E8EC] bg-[#F8FAFF] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-[#E1EAF8] flex items-center justify-center text-[#36499B]">
                    {feat.icon === 'pass' && <DigitalCardIcon className="w-4 h-4" />}
                    {feat.icon === 'crowdfund' && <UsersIcon className="w-4 h-4" />}
                    {feat.icon === 'store' && <StoreIcon className="w-4 h-4" />}
                    {feat.icon === 'review' && <StarIcon className="w-4 h-4" />}
                  </div>
                  <h3 className="text-xs font-semibold text-[#232323]">
                    {lang === 'en' ? feat.titleEn : feat.titleJa}
                  </h3>
                </div>
                <p className="text-[11px] text-[#777E90] leading-relaxed mb-3">
                  {lang === 'en' ? feat.descEn : feat.descJa}
                </p>
              </div>

              <div className="text-[10px] font-medium text-[#36499B] pt-2 border-t border-[#E6E8EC]">
                {lang === 'en' ? feat.metricEn : feat.metricJa}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Tablet Ecosystem Projects */}
      <section id="tablet-projects" className="p-6 bg-[#F8FAFF] border-b border-[#E6E8EC]">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <span className="text-xs font-semibold text-[#2772F0] uppercase tracking-wider">
              {lang === 'en' ? 'Featured Hubs' : '注目ハブ'}
            </span>
            <h2 className="text-base font-semibold text-[#232323] mt-0.5">
              {lang === 'en' ? 'Ecosystem Showcases' : '公式プロジェクト'}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {(['all', 'pass', 'crowdfund', 'store'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                  activeTab === tab
                    ? 'bg-[#36499B] text-white shadow-xs'
                    : 'bg-white text-[#777E90] border border-[#E6E8EC]'
                }`}
              >
                {tab === 'all' && (lang === 'en' ? 'All' : '全')}
                {tab === 'pass' && (lang === 'en' ? 'Pass' : 'パス')}
                {tab === 'crowdfund' && (lang === 'en' ? 'Fund' : 'クラファン')}
                {tab === 'store' && (lang === 'en' ? 'Store' : 'ストア')}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <Input
            type="text"
            placeholder={lang === 'en' ? 'Search projects...' : 'プロジェクト検索...'}
            value={searchQuery}
            onChange={(e: any) => setSearchQuery(e.target.value)}
            className="!h-8 !text-xs bg-white border-[#E6E8EC] rounded-md"
          />
        </div>

        {/* 2-Column Cards Grid for Tablet */}
        <div className="grid grid-cols-2 gap-4">
          {filteredProjects.map((p) => (
            <div key={p.id} className="bg-white rounded-lg border border-[#E6E8EC] overflow-hidden shadow-xs flex flex-col justify-between">
              <div>
                <div className="relative h-32 bg-slate-100">
                  <img src={p.coverUrl} alt={p.name} className="w-full h-full object-cover" />
                  <div className="absolute top-2 left-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/90 text-[#36499B] backdrop-blur-sm border">
                      {lang === 'en' ? p.categoryLabelEn : p.categoryLabelJa}
                    </span>
                  </div>
                  <div className="absolute top-2 right-2 flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-black/60 text-white text-[10px] backdrop-blur-sm">
                    <StarIcon className="w-2.5 h-2.5 text-[#F59E0B]" />
                    <span>{p.rating.toFixed(1)}</span>
                  </div>
                </div>

                <div className="p-3.5">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <img src={p.avatarUrl} alt="Avatar" className="w-5 h-5 rounded-full object-cover border" />
                    <h3 className="text-xs font-semibold text-[#232323] truncate">{p.name}</h3>
                  </div>
                  <p className="text-[11px] text-[#777E90] line-clamp-2 leading-relaxed">
                    {lang === 'en' ? p.summaryEn : p.summaryJa}
                  </p>
                </div>
              </div>

              <div className="p-3 bg-[#F8FAFF] border-t border-[#E6E8EC] flex items-center justify-between">
                <div>
                  <span className="text-[9px] text-[#777E90] block">
                    {lang === 'en' ? p.metricLabelEn : p.metricLabelJa}
                  </span>
                  <span className="text-xs font-semibold text-[#232323]">{p.metricValue}</span>
                </div>

                <Button
                  variant="secondary"
                  onClick={() => setIsWalletModalOpen(true)}
                  className="!h-6 px-2.5 text-[10px] font-medium rounded !bg-white !text-[#36499B] !border-[#E6E8EC]"
                >
                  <span>{lang === 'en' ? 'View' : '詳細'}</span>
                  <ArrowRightIcon className="w-2.5 h-2.5 text-[#36499B]" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Tablet Trust & Footer */}
      <footer className="p-6 bg-white flex flex-col gap-3 text-xs text-[#777E90]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldIcon className="w-4 h-4 text-[#36499B]" />
            <span className="text-xs font-semibold text-[#232323]">Audited Smart Contracts</span>
          </div>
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
                <span>0x71cA...84E2 (Copy)</span>
              </>
            )}
          </button>
        </div>

        <div className="pt-3 border-t border-[#E6E8EC] flex items-center justify-between text-[11px]">
          <span>© 2026 Scalably, Inc. All rights reserved.</span>
          <div className="flex items-center gap-3">
            <span>Terms</span>
            <span>•</span>
            <span>Privacy</span>
          </div>
        </div>
      </footer>

      {/* Wallet Modal */}
      <LabModal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        title={lang === 'en' ? 'Connect Wallet / Verify Pass' : 'ウォレット接続 / パス認証'}
      >
        <div className="p-4 space-y-3">
          <p className="text-xs text-[#777E90]">
            {lang === 'en'
              ? 'Connect your Web3 wallet to verify existing passes on tablet.'
              : 'タブレットで保有パスを確認するウォレットを選択してください。'}
          </p>
          <div
            role="button"
            tabIndex={0}
            onClick={() => {
              alert('Wallet connected!')
              setIsWalletModalOpen(false)
            }}
            onKeyDown={(e) => e.key === 'Enter' && setIsWalletModalOpen(false)}
            className="p-3 rounded-lg border border-[#E6E8EC] hover:border-[#36499B] bg-[#F8FAFF] flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#E1EAF8] flex items-center justify-center text-[#36499B]">
                <WalletIcon className="w-3.5 h-3.5" />
              </div>
              <div className="text-xs font-semibold text-[#232323]">MetaMask / Browser Extension</div>
            </div>
            <ArrowRightIcon className="w-3 h-3 text-[#777E90]" />
          </div>
        </div>
      </LabModal>
    </div>
  )
}
