import React, { useState } from 'react'
import { ScalablyUIProvider, Button } from '@scalably/ui'
import {
  Ticket,
  CheckCircle2,
  Sparkles,
  Share2,
  Download,
  ArrowRight,
  ShieldCheck,
  Check,
  ExternalLink,
  QrCode
} from 'lucide-react'
import { useLabLocale } from '../labLocale'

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
      <div className="min-h-screen bg-[#F8FAFF] text-slate-800 pb-16 font-sans">
        {/* Top Header / Stepper Completed */}
        <header className="bg-white border-b border-[#E6E8EC] sticky top-0 z-20">
          <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-[#36499B] text-white flex items-center justify-center font-bold text-xs">
                S
              </div>
              <span className="text-xs font-bold text-slate-900">Scalably Pass Portal</span>
              <span className="text-slate-300">/</span>
              <span className="text-xs text-[#22BC4D] font-semibold">{t.stepBadge}</span>
            </div>

            {/* Step Indicators: All Completed */}
            <div className="flex items-center gap-2 text-xs">
              <span className="w-5 h-5 rounded-full bg-[#22BC4D] text-white flex items-center justify-center font-bold text-[10px]">
                <Check className="w-3 h-3 stroke-[3]" />
              </span>
              <span className="text-xs font-semibold text-slate-500 hidden sm:inline">Select</span>
              <div className="w-6 h-0.5 bg-[#22BC4D]" />
              <span className="w-5 h-5 rounded-full bg-[#22BC4D] text-white flex items-center justify-center font-bold text-[10px]">
                <Check className="w-3 h-3 stroke-[3]" />
              </span>
              <span className="text-xs font-semibold text-slate-500 hidden sm:inline">Confirm</span>
              <div className="w-6 h-0.5 bg-[#22BC4D]" />
              <span className="w-5 h-5 rounded-full bg-[#22BC4D] text-white flex items-center justify-center font-bold text-[10px]">
                <Check className="w-3 h-3 stroke-[3]" />
              </span>
              <span className="text-xs font-bold text-[#22BC4D] hidden sm:inline">Success</span>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="max-w-xl mx-auto px-6 pt-8 text-center">
          {/* Success Icon */}
          <div className="relative inline-block mb-3">
            <div className="w-16 h-16 rounded-3xl bg-emerald-50 border-2 border-emerald-100 flex items-center justify-center text-[#22BC4D] shadow-sm">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <span className="absolute -top-1 -right-1 p-1.5 rounded-full bg-amber-400 text-white shadow-xs">
              <Sparkles className="w-3.5 h-3.5 fill-current" />
            </span>
          </div>

          <h1 className="text-2xl font-bold text-[#232323] tracking-tight mb-1.5">
            {t.headerTitle}
          </h1>
          <p className="text-xs text-[#777E90] max-w-sm mx-auto mb-6 leading-relaxed">
            {t.headerDesc}
          </p>

          {/* Minted Pass Graphic Card */}
          <div className="rounded-3xl p-6 bg-gradient-to-br from-slate-900 via-[#182142] to-[#36499B] text-white border border-slate-800 text-left relative overflow-hidden shadow-lg mb-6">
            <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-amber-400/15 blur-3xl pointer-events-none" />

            <div className="flex items-start justify-between mb-8">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  {t.passTier}
                </span>
                <h3 className="text-lg font-bold tracking-tight mt-2">{t.passName}</h3>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-xs flex items-center justify-center text-amber-300">
                <Ticket className="w-5 h-5" />
              </div>
            </div>

            {/* Token details grid */}
            <div className="grid grid-cols-3 gap-2 py-3 px-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs mb-3">
              <div>
                <div className="text-[10px] text-slate-400 uppercase">{t.tokenIdLabel}</div>
                <div className="font-mono font-bold text-amber-300">#8842</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 uppercase">{t.holderLabel}</div>
                <div className="font-mono font-medium text-slate-200">0x71C...39F2</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 uppercase">{t.validLabel}</div>
                <div className="font-medium text-slate-200">2027.11.17</div>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-300 pt-1">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                {t.passBadge}
              </span>
              <span className="font-mono text-slate-400">Polygon Network</span>
            </div>
          </div>

          {/* Perks Summary */}
          <div className="rounded-2xl bg-white border border-[#E6E8EC] p-4 text-left mb-6 shadow-2xs">
            <div className="text-xs font-bold text-[#36499B] uppercase tracking-wider mb-2.5">
              {t.perksTitle}
            </div>
            <div className="space-y-2">
              {[t.perk1, t.perk2, t.perk3].map((perk, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-slate-700">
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
              className="w-full justify-center gap-2 text-xs font-semibold py-2.5 bg-[#36499B] hover:bg-[#2E3E84] text-white rounded-xl shadow-xs"
              onClick={() => alert('Navigating to My Passes Dashboard...')}
            >
              <span>{t.dashboardBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </Button>

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 justify-center gap-1.5 text-xs font-semibold py-2.5 border-[#E6E8EC] text-slate-700 hover:bg-slate-50 rounded-xl"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>{t.walletBtn}</span>
              </Button>
              <Button
                variant="outline"
                className="flex-1 justify-center gap-1.5 text-xs font-semibold py-2.5 border-[#E6E8EC] text-slate-700 hover:bg-slate-50 rounded-xl"
                onClick={() => {
                  const shareText = encodeURIComponent(
                    locale === 'ja'
                      ? 'Scalably Genesis VIP Passを取得しました！🎉 #Scalably #Web3'
                      : 'I just claimed my Scalably Genesis VIP Pass! 🎉 #Scalably #Web3'
                  )
                  window.open(`https://twitter.com/intent/tweet?text=${shareText}`, '_blank')
                }}
              >
                <Share2 className="w-3.5 h-3.5 text-slate-500" />
                <span>{t.shareBtn}</span>
              </Button>
            </div>
          </div>
        </main>
      </div>
    </ScalablyUIProvider>
  )
}
