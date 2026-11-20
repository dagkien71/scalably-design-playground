import React, { useState } from 'react'
import {
  Badge,
  Button,
  CheckIcon,
  DigitalCardIcon,
  ScalablyUIProvider,
  StatusBadge,
  Tag
} from '@scalably/ui'
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Share2,
  ShieldCheck,
  Sparkles
} from 'lucide-react'
import { useLabLocale } from '../labLocale'

const PRIMARY = '#36499B'
const INFO = '#2772F0'
const SUCCESS = '#22BC4D'
const TEXT = '#232323'
const MUTED = '#777E90'
const BORDER = '#E6E8EC'

export default function FlowClaimSuccessFrame() {
  const { locale } = useLabLocale()

  const t = {
    ja: {
      stepBadge: 'ステップ 3 / 3',
      headerTitle: 'パスの取得が完了しました！',
      headerDesc: 'おめでとうございます！Genesis VIP Pass があなたのアカウントに正常にミントされました。',
      passBadge: 'MINT COMPLETED · ON-CHAIN',
      passName: 'Scalably Genesis VIP Pass',
      passTier: 'TIER 1 VIP MEMBER',
      tokenIdLabel: 'TOKEN ID',
      holderLabel: 'OWNER WALLET',
      validLabel: 'VALID UNTIL',
      perksTitle: '有効化されたメンバー特典',
      perk1: '全Perk Dropへの優先・無料アクセス (自動適用)',
      perk2: '20% 取引手数料キャッシュバック',
      perk3: 'VIP Discord ロール & ガバナンス投票権',
      walletBtn: 'Apple Wallet に追加',
      shareBtn: 'X (Twitter) でシェア',
      dashboardBtn: 'マイパス一覧へ'
    },
    en: {
      stepBadge: 'STEP 3 / 3',
      headerTitle: 'Pass Claimed Successfully!',
      headerDesc: 'Congratulations! Your Genesis VIP Pass has been successfully minted to your wallet.',
      passBadge: 'MINT COMPLETED · ON-CHAIN',
      passName: 'Scalably Genesis VIP Pass',
      passTier: 'TIER 1 VIP MEMBER',
      tokenIdLabel: 'TOKEN ID',
      holderLabel: 'OWNER WALLET',
      validLabel: 'VALID UNTIL',
      perksTitle: 'Activated Membership Privileges',
      perk1: 'Priority & Free Access to all Perk Drops (Active)',
      perk2: '20% Ecosystem Fee Cashback',
      perk3: 'VIP Discord Role & Governance Voting',
      walletBtn: 'Add to Apple Wallet',
      shareBtn: 'Share on X (Twitter)',
      dashboardBtn: 'View My Passes'
    }
  }[locale]

  return (
    <ScalablyUIProvider>
      <div className="min-h-screen bg-[#F8FAFF] text-[#232323] pb-16 font-sans select-none">
        {/* Top Header / Stepper Completed */}
        <header className="bg-white border-b border-[#E6E8EC] sticky top-0 z-20">
          <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-[#36499B] text-white flex items-center justify-center font-medium text-xs">
                S
              </div>
              <span className="text-xs font-semibold text-[#232323]">Scalably Pass Portal</span>
              <span className="text-[#777E90] text-xs">/</span>
              <span className="text-xs text-[#22BC4D] font-medium">{t.stepBadge}</span>
            </div>

            {/* Step Indicators: All Completed */}
            <div className="flex items-center gap-2 text-xs">
              <span className="w-5 h-5 rounded-full bg-[#22BC4D] text-white flex items-center justify-center font-medium text-[10px]">
                <CheckIcon className="w-3 h-3" />
              </span>
              <span className="text-xs font-medium text-[#777E90] hidden sm:inline">Select</span>
              <div className="w-6 h-0.5 bg-[#22BC4D]" />
              <span className="w-5 h-5 rounded-full bg-[#22BC4D] text-white flex items-center justify-center font-medium text-[10px]">
                <CheckIcon className="w-3 h-3" />
              </span>
              <span className="text-xs font-medium text-[#777E90] hidden sm:inline">Confirm</span>
              <div className="w-6 h-0.5 bg-[#22BC4D]" />
              <span className="w-5 h-5 rounded-full bg-[#22BC4D] text-white flex items-center justify-center font-medium text-[10px]">
                <CheckIcon className="w-3 h-3" />
              </span>
              <span className="text-xs font-medium text-[#22BC4D] hidden sm:inline">Success</span>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="max-w-xl mx-auto px-6 pt-8 text-center">
          {/* Success Icon */}
          <div className="relative inline-block mb-3">
            <div className="w-16 h-16 rounded-3xl bg-[#DCFCE7] border border-[#22BC4D]/30 flex items-center justify-center text-[#16A34A] shadow-xs">
              <CheckCircle2 className="w-9 h-9 stroke-[2]" />
            </div>
            <span className="absolute -top-1 -right-1 p-1.5 rounded-full bg-amber-400 text-white shadow-xs">
              <Sparkles className="w-3.5 h-3.5 fill-current" />
            </span>
          </div>

          <h1 className="text-2xl font-semibold text-[#232323] tracking-tight mb-1.5">
            {t.headerTitle}
          </h1>
          <p className="text-xs text-[#777E90] max-w-sm mx-auto mb-6 leading-relaxed">
            {t.headerDesc}
          </p>

          {/* Redesigned Minted Pass Card — Scalably Light Theme with Royal Blue Accents (No Dark Colors) */}
          <div className="rounded-3xl p-6 bg-white text-[#232323] border-2 border-[#36499B]/25 text-left relative overflow-hidden shadow-md mb-6 group hover:border-[#36499B]/50 transition-all">
            {/* Ambient Brand Glow */}
            <div className="absolute -right-12 -bottom-12 w-48 h-48 rounded-full bg-[#E1EAF8]/70 blur-2xl pointer-events-none" />
            <div className="absolute -left-12 -top-12 w-40 h-40 rounded-full bg-[#2772F0]/10 blur-xl pointer-events-none" />

            <div className="flex items-start justify-between mb-6 relative z-10">
              <div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E1EAF8] text-[#36499B] border border-[#36499B]/20 font-mono">
                  {t.passTier}
                </span>
                <h3 className="text-[18px] font-semibold tracking-tight text-[#232323] mt-2">
                  {t.passName}
                </h3>
              </div>
              <div className="w-11 h-11 rounded-xl bg-[#F8FAFF] border border-[#E6E8EC] flex items-center justify-center text-[#36499B] shadow-xs">
                <DigitalCardIcon className="w-6 h-6" />
              </div>
            </div>

            {/* Token details grid */}
            <div className="grid grid-cols-3 gap-2 py-3 px-3.5 rounded-2xl bg-[#F8FAFF] border border-[#E6E8EC] text-xs mb-3.5 relative z-10">
              <div>
                <div className="text-[10px] text-[#777E90] uppercase font-mono">{t.tokenIdLabel}</div>
                <div className="font-mono font-semibold text-[#36499B] text-sm mt-0.5">#8842</div>
              </div>
              <div>
                <div className="text-[10px] text-[#777E90] uppercase font-mono">{t.holderLabel}</div>
                <div className="font-mono font-medium text-[#232323] mt-0.5">0x71C...39F2</div>
              </div>
              <div>
                <div className="text-[10px] text-[#777E90] uppercase font-mono">{t.validLabel}</div>
                <div className="font-medium text-[#232323] mt-0.5">2027.11.17</div>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#777E90] pt-1 relative z-10">
              <span className="flex items-center gap-1.5 text-[#22BC4D] font-medium">
                <span className="w-2 h-2 rounded-full bg-[#22BC4D] animate-pulse" />
                {t.passBadge}
              </span>
              <span className="font-mono text-[#777E90]">Polygon Network</span>
            </div>
          </div>

          {/* Perks Summary */}
          <div className="rounded-2xl bg-white border border-[#E6E8EC] p-4 text-left mb-6 shadow-xs">
            <div className="text-xs font-semibold text-[#36499B] uppercase tracking-wider mb-2.5 font-mono">
              {t.perksTitle}
            </div>
            <div className="space-y-2">
              {[t.perk1, t.perk2, t.perk3].map((perk, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-[#555]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                  <span>{perk}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5">
            <Button
              variant="default"
              className="w-full justify-center"
              onClick={() => alert('Navigating to My Passes Dashboard...')}
            >
              <span>{t.dashboardBtn}</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 justify-center"
              >
                <Download className="w-3.5 h-3.5 mr-1.5 text-[#777E90]" />
                <span>{t.walletBtn}</span>
              </Button>
              <Button
                variant="outline"
                className="flex-1 justify-center"
                onClick={() => {
                  const shareText = encodeURIComponent(
                    locale === 'ja'
                      ? 'Scalably Genesis VIP Passを取得しました！🎉 #Scalably #Web3'
                      : 'I just claimed my Scalably Genesis VIP Pass! 🎉 #Scalably #Web3'
                  )
                  window.open(`https://twitter.com/intent/tweet?text=${shareText}`, '_blank')
                }}
              >
                <Share2 className="w-3.5 h-3.5 mr-1.5 text-[#777E90]" />
                <span>{t.shareBtn}</span>
              </Button>
            </div>
          </div>
        </main>
      </div>
    </ScalablyUIProvider>
  )
}
