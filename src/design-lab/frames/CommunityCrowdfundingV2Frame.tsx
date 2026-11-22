import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  IconButton,
  Input,
  CheckBox,
  Badge,
  CheckIcon,
  FlagEnIcon,
  FlagJaIcon,
  UsersIcon,
  CalendarIcon,
  WalletIcon,
  SparklesIcon,
  ArrowRightIcon
} from '@scalably/ui'
import { useLabLocale } from '../labLocale'
import { LabModal } from '../labPortal'
import { useArtboardDevice } from '../useArtboardDevice'

interface RewardTier {
  id: string
  title: string
  amount: number
  amountFormatted: string
  badge: string
  description: string
  perks: string[]
  backersCount: number
  estimatedDelivery: string
}

const TIERS: RewardTier[] = [
  {
    id: 'tier-early',
    title: 'Early Arena Supporter',
    amount: 5000,
    amountFormatted: '¥5,000',
    badge: 'POPULAR',
    description: 'Entry-level backing for community fans who want recognition in the official event credits.',
    perks: [
      'Name listed in official broadcast roll',
      'Exclusive Discord "Supporter 2026" badge',
      'Digital commemorative high-res wallpaper pack'
    ],
    backersCount: 198,
    estimatedDelivery: 'May 2026'
  },
  {
    id: 'tier-vip',
    title: 'VIP Arena & Jersey Pack',
    amount: 25000,
    amountFormatted: '¥25,000',
    badge: 'FEATURED',
    description: 'Premium physical event experience including reserved seat and official team apparel.',
    perks: [
      'All Early Supporter perks included',
      '1x Reserved Tier-A seat at Tokyo Arena Finals',
      'Official Lumaris 2026 Customized Team Jersey',
      'Scalably Genesis VIP on-chain attendance token'
    ],
    backersCount: 114,
    estimatedDelivery: 'June 2026'
  },
  {
    id: 'tier-executive',
    title: 'Genesis Founder Executive',
    amount: 100000,
    amountFormatted: '¥100,000',
    badge: 'LIMITED (12/20)',
    description: 'Ultimate backer tier with private dinner, lounge access, and project governance rights.',
    perks: [
      'All VIP Arena perks included',
      'Exclusive Backstage VIP lounge pass for 2 guests',
      'Private celebration dinner with players & creators',
      'Governance voting token for 2027 season roadmap'
    ],
    backersCount: 12,
    estimatedDelivery: 'June 2026'
  }
]

export default function CommunityCrowdfundingV2Frame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale, setLocale } = useLabLocale()
  const isJa = locale === 'ja'

  const [selectedTier, setSelectedTier] = useState<RewardTier | null>(null)
  const [pledgeModalOpen, setPledgeModalOpen] = useState(false)
  const [agreeTerms, setAgreeTerms] = useState(true)
  const [pledgeSuccess, setPledgeSuccess] = useState(false)

  const raised = 12600000
  const target = 15000000
  const percentage = Math.round((raised / target) * 100)

  const handlePledgeClick = (tier: RewardTier) => {
    setSelectedTier(tier)
    setPledgeSuccess(false)
    setPledgeModalOpen(true)
  }

  return (
    <ScalablyUIProvider>
      <div
        ref={containerRef}
        className={`w-full min-h-screen bg-[#F8FAFF] text-[#232323] ${
          isMobile ? 'p-3' : isTablet ? 'p-4 sm:p-5' : 'p-6 sm:p-8'
        } font-sans`}
      >
        <div className="w-full max-w-5xl mx-auto space-y-4 sm:space-y-6">
          {/* Top Bar with Language Toggle */}
          <div className="flex items-center justify-between pb-3 border-b border-[#E6E8EC] gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#36499B] bg-[#36499B]/10 px-2 py-0.5 rounded-full shrink-0">
                {isJa ? 'クラファン' : 'Crowdfunding'}
              </span>
              <span className="text-xs text-[#777E90] truncate">/ Lumaris Esports</span>
            </div>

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
          </div>

          {/* Project Hero Header */}
          <div className="bg-white border border-[#E6E8EC] rounded-xl sm:rounded-2xl overflow-hidden shadow-xs">
            {/* Banner Cover */}
            <div
              className={`${
                isMobile ? 'p-4 min-h-[140px]' : 'h-44 sm:h-52 p-6'
              } bg-gradient-to-r from-[#222E68] via-[#36499B] to-[#1E293B] relative flex flex-col justify-end text-white`}
            >
              <div className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-black/40 backdrop-blur-md px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[11px] sm:text-xs font-medium border border-white/20">
                18 {isJa ? '日残り' : 'Days Left'}
              </div>
              <span className="text-[10px] sm:text-xs font-medium opacity-80 uppercase tracking-widest text-sky-200">
                Official Arena Project 2026
              </span>
              <h1 className="text-lg sm:text-2xl lg:text-3xl font-semibold tracking-tight text-white mt-0.5 sm:mt-1">
                Lumaris Genesis Arena Finals
              </h1>
              <p className="text-[11px] sm:text-sm text-slate-200 max-w-2xl mt-1 leading-relaxed line-clamp-2 sm:line-clamp-none">
                {isJa
                  ? '国境を超えた挑戦とドラマを日本の地で。最高峰のアリーナ大会をコミュニティと共に実現します。'
                  : 'Empowering community-driven arena championships with global players and transparent on-chain milestone funding.'}
              </p>
            </div>

            {/* Live Progress Bar & Stats */}
            <div className={`${isMobile ? 'p-3.5 space-y-3' : 'p-6 space-y-4'} bg-white`}>
              <div className={`grid ${isMobile ? 'grid-cols-2 gap-2.5' : 'grid-cols-2 sm:grid-cols-4 gap-4'} pb-3 sm:pb-4 border-b border-[#E6E8EC]`}>
                <div className={`${isMobile ? 'p-2 bg-[#F8FAFF] rounded-md border border-[#E6E8EC]/60' : ''}`}>
                  <span className="text-[10px] sm:text-[11px] font-medium text-[#777E90] block">
                    {isJa ? '集まった金額' : 'Total Raised'}
                  </span>
                  <span className="text-lg sm:text-2xl font-bold text-[#36499B]">¥12.6M</span>
                  <span className="text-[10px] sm:text-[11px] font-semibold text-[#22BC4D] mt-0.5 block">{percentage}% of goal</span>
                </div>
                <div className={`${isMobile ? 'p-2 bg-[#F8FAFF] rounded-md border border-[#E6E8EC]/60' : ''}`}>
                  <span className="text-[10px] sm:text-[11px] font-medium text-[#777E90] block">
                    {isJa ? '目標金額' : 'Funding Goal'}
                  </span>
                  <span className="text-lg sm:text-2xl font-semibold text-[#232323]">¥15.0M</span>
                  <span className="text-[10px] sm:text-[11px] text-[#777E90] mt-0.5 block">Flexible funding</span>
                </div>
                <div className={`${isMobile ? 'p-2 bg-[#F8FAFF] rounded-md border border-[#E6E8EC]/60' : ''}`}>
                  <span className="text-[10px] sm:text-[11px] font-medium text-[#777E90] block">
                    {isJa ? '支援者数' : 'Total Backers'}
                  </span>
                  <span className="text-lg sm:text-2xl font-semibold text-[#232323]">342</span>
                  <span className="text-[10px] sm:text-[11px] text-[#2772F0] mt-0.5 block">+18 today</span>
                </div>
                <div className={`${isMobile ? 'p-2 bg-[#F8FAFF] rounded-md border border-[#E6E8EC]/60' : ''}`}>
                  <span className="text-[10px] sm:text-[11px] font-medium text-[#777E90] block">
                    {isJa ? '残り日数' : 'Days Remaining'}
                  </span>
                  <span className="text-lg sm:text-2xl font-semibold text-[#232323]">18</span>
                  <span className="text-[10px] sm:text-[11px] text-[#EA3540] mt-0.5 block">Ends March 31</span>
                </div>
              </div>

              {/* Progress Bar Container */}
              <div className="space-y-1.5">
                <div className="w-full h-2.5 sm:h-3 rounded-full bg-[#E6E8EC] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#36499B] to-[#2772F0] transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <div className={`flex justify-between items-center text-[10px] sm:text-[11px] text-[#777E90] ${isMobile ? 'pt-0.5' : ''}`}>
                  <span className="truncate">{isJa ? '¥5M: 会場' : '¥5M: Venue'}</span>
                  <span className="truncate text-center">{isJa ? '¥10M: 機材' : '¥10M: Broadcast'}</span>
                  <span className="font-semibold text-[#36499B] truncate text-right">{isJa ? '¥15M: 招待' : '¥15M: Invites'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Reward Tiers Section */}
          <div className="space-y-3 sm:space-y-4">
            <div>
              <h2 className="text-base sm:text-lg font-semibold tracking-tight text-[#232323]">
                {isJa ? 'リターン一覧・支援プラン' : 'Reward Tiers & Backing Packages'}
              </h2>
              <p className="text-xs text-[#777E90]">
                {isJa
                  ? 'プロジェクトをご支援いただくと限定グッズやVIPパスが提供されます。'
                  : 'Select your preferred tier to support the project and unlock commemorative digital & physical perks.'}
              </p>
            </div>

            <div
              className={`grid ${
                isMobile ? 'grid-cols-1 gap-3.5' : isTablet ? 'grid-cols-2 gap-4' : 'grid-cols-1 md:grid-cols-3 gap-4'
              }`}
            >
              {TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className="bg-white border border-[#E6E8EC] rounded-xl p-4 sm:p-5 shadow-xs flex flex-col justify-between hover:border-[#36499B]/40 transition-colors"
                >
                  <div className="space-y-2.5 sm:space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#36499B] bg-[#E1EAF8] px-2 py-0.5 rounded-full">
                        {tier.badge}
                      </span>
                      <span className="text-[11px] text-[#777E90]">{tier.backersCount} {isJa ? '人支援' : 'backers'}</span>
                    </div>

                    <div>
                      <h3 className="font-semibold text-sm sm:text-base text-[#232323]">{tier.title}</h3>
                      <div className="text-xl sm:text-2xl font-bold text-[#36499B] mt-0.5 sm:mt-1">{tier.amountFormatted}</div>
                    </div>

                    <p className="text-xs text-[#777E90] leading-relaxed">{tier.description}</p>

                    <div className="pt-2 border-t border-[#E6E8EC] space-y-2">
                      <span className="text-[11px] font-semibold text-[#232323] block">
                        {isJa ? '含まれるリターン:' : 'Included Perks:'}
                      </span>
                      {tier.perks.map((p, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-[11px] text-[#232323]">
                          <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0 mt-0.5" />
                          <span>{p}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 mt-3 sm:pt-5 sm:mt-4 border-t border-[#E6E8EC]">
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => handlePledgeClick(tier)}
                      className="w-full text-xs font-semibold h-9 bg-[#36499B] hover:bg-[#2E3E84] text-white flex items-center justify-center gap-1.5"
                    >
                      <WalletIcon className="w-3.5 h-3.5" />
                      <span>{isJa ? `${tier.amountFormatted} で支援する` : `Back this tier · ${tier.amountFormatted}`}</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Back / Pledge Modal */}
        <LabModal
          isOpen={pledgeModalOpen}
          onClose={() => setPledgeModalOpen(false)}
          title={isJa ? '支援内容の確認' : 'Confirm Your Pledge'}
        >
          {selectedTier && (
            <div className="p-5 space-y-4 text-xs">
              {pledgeSuccess ? (
                <div className="py-6 text-center space-y-3">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckIcon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-semibold text-[#232323]">
                    {isJa ? 'ご支援ありがとうございます！' : 'Pledge Confirmed!'}
                  </h3>
                  <p className="text-xs text-[#777E90] max-w-xs mx-auto">
                    {isJa
                      ? `${selectedTier.title} のご支援が完了しました。確認メールを送信しました。`
                      : `You have successfully backed ${selectedTier.title}. A receipt has been sent to your email.`}
                  </p>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => setPledgeModalOpen(false)}
                    className="mt-2 bg-[#36499B] text-white px-5 h-8 text-xs"
                  >
                    {isJa ? '閉じる' : 'Close'}
                  </Button>
                </div>
              ) : (
                <>
                  <div className="bg-[#F8FAFF] border border-[#E6E8EC] rounded-xl p-3.5 space-y-1">
                    <span className="text-[11px] text-[#777E90] block">{isJa ? '選択プラン' : 'Selected Tier'}</span>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-[#232323]">{selectedTier.title}</span>
                      <span className="text-base font-bold text-[#36499B]">{selectedTier.amountFormatted}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-[#232323]">
                      {isJa ? 'お届け予定時期' : 'Estimated Delivery'}:
                    </span>
                    <span className="text-xs text-[#777E90] block">{selectedTier.estimatedDelivery}</span>
                  </div>

                  <div className="pt-2">
                    <CheckBox
                      checked={agreeTerms}
                      onChange={(checked) => setAgreeTerms(!!checked)}
                      label={
                        isJa
                          ? 'Scalably コミュニティ利用規約および支援ポリシーに同意します'
                          : 'I agree to the Scalably Crowdfunding terms & backer policy'
                      }
                    />
                  </div>

                  <div className="pt-3 border-t border-[#E6E8EC] flex items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPledgeModalOpen(false)}
                      className="h-8 text-xs"
                    >
                      {isJa ? 'キャンセル' : 'Cancel'}
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      disabled={!agreeTerms}
                      onClick={() => setPledgeSuccess(true)}
                      className="h-8 text-xs bg-[#36499B] text-white hover:bg-[#2E3E84]"
                    >
                      {isJa ? '支払いを確定する' : 'Confirm & Back Project'}
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}
        </LabModal>
      </div>
    </ScalablyUIProvider>
  )
}
