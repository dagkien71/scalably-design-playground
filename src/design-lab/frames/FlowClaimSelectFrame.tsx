import React, { useState } from 'react'
import { ScalablyUIProvider, Button, Card, Badge } from '@scalably/ui'
import {
  Ticket,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  Users,
  ChevronRight,
  Lock,
  Globe
} from 'lucide-react'
import { useLabLocale } from '../labLocale'

export default function FlowClaimSelectFrame() {
  const { locale } = useLabLocale()
  const [selectedPassId, setSelectedPassId] = useState('pass-vip')

  const t = {
    ja: {
      stepBadge: 'ステップ 1 / 3',
      headerTitle: 'メンバーシップパスを選択',
      headerDesc: 'Lumarisコミュニティに参加し、限定Perkやオンチェーン特典を受け取るためのパスを選択してください。',
      eligibilityHeader: 'Claim資格の確認',
      eligibleStatus: 'すべての条件を達成済み (Claim可能)',
      cond1: 'Discord サーバー参加済み',
      cond2: '公式X (Twitter) フォロー済み',
      passes: [
        {
          id: 'pass-vip',
          title: 'Genesis VIP Pass',
          tier: 'VIP TIER 1',
          price: '無料 (Free Claim)',
          remaining: '残り 58 / 200 点',
          gradient: 'from-amber-500/15 via-[#36499B]/10 to-[#2772F0]/15',
          borderColor: 'border-[#36499B]',
          badge: 'おすすめ',
          perks: ['全Perk Dropへの優先・無料アクセス', 'エコシステム手数料の20%キャッシュバック', 'VIP専用Discordロール & ガバナンス投票権']
        },
        {
          id: 'pass-pioneer',
          title: 'Community Pioneer Pass',
          tier: 'STANDARD',
          price: '無料 (Free Claim)',
          remaining: '残り 312 / 500 点',
          gradient: 'from-blue-500/10 via-slate-100 to-indigo-500/10',
          borderColor: 'border-[#E6E8EC]',
          badge: '一般枠',
          perks: ['コミュニティプロジェクトの先行参加', '月次ミートアップイベント招待', 'プロフィール限定Pioneerバッジ']
        }
      ],
      nextBtn: 'このパスをClaimする (次へ)'
    },
    en: {
      stepBadge: 'STEP 1 / 3',
      headerTitle: 'Select Your Membership Pass',
      headerDesc: 'Choose your pass to join the Lumaris community and unlock exclusive ecosystem perks.',
      eligibilityHeader: 'Eligibility Checklist',
      eligibleStatus: 'All Requirements Met (Eligible to Claim)',
      cond1: 'Discord Server Joined',
      cond2: 'Official X (Twitter) Followed',
      passes: [
        {
          id: 'pass-vip',
          title: 'Genesis VIP Pass',
          tier: 'VIP TIER 1',
          price: 'Free Claim (0 MATIC)',
          remaining: '58 / 200 Left',
          gradient: 'from-amber-500/15 via-[#36499B]/10 to-[#2772F0]/15',
          borderColor: 'border-[#36499B]',
          badge: 'Recommended',
          perks: ['Priority & Free Access to all Perk Drops', '20% Ecosystem Fee Cashback', 'VIP Discord Role & Early Governance Voting']
        },
        {
          id: 'pass-pioneer',
          title: 'Community Pioneer Pass',
          tier: 'STANDARD',
          price: 'Free Claim (0 MATIC)',
          remaining: '312 / 500 Left',
          gradient: 'from-blue-500/10 via-slate-100 to-indigo-500/10',
          borderColor: 'border-[#E6E8EC]',
          badge: 'Standard',
          perks: ['Early Access to Community Projects', 'Monthly Community Meetup Invitations', 'Exclusive Profile Pioneer Badge']
        }
      ],
      nextBtn: 'Claim This Pass (Continue)'
    }
  }[locale]

  return (
    <ScalablyUIProvider>
      <div className="min-h-screen bg-[#F8FAFF] text-slate-800 pb-16 font-sans">
        {/* Top Header / Progress Stepper */}
        <header className="bg-white border-b border-[#E6E8EC] sticky top-0 z-20">
          <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-[#36499B] text-white flex items-center justify-center font-bold text-xs">
                S
              </div>
              <span className="text-xs font-bold text-slate-900">Scalably Pass Portal</span>
              <span className="text-slate-300">/</span>
              <span className="text-xs text-[#36499B] font-semibold">{t.stepBadge}</span>
            </div>

            {/* Step Indicators */}
            <div className="flex items-center gap-2 text-xs">
              <span className="w-5 h-5 rounded-full bg-[#36499B] text-white flex items-center justify-center font-bold text-[10px]">
                1
              </span>
              <span className="text-xs font-semibold text-slate-900 hidden sm:inline">Select</span>
              <div className="w-6 h-0.5 bg-slate-200" />
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-[10px]">
                2
              </span>
              <span className="text-xs text-slate-400 hidden sm:inline">Confirm</span>
              <div className="w-6 h-0.5 bg-slate-200" />
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-[10px]">
                3
              </span>
              <span className="text-xs text-slate-400 hidden sm:inline">Success</span>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="max-w-3xl mx-auto px-6 pt-8">
          {/* Title Block */}
          <div className="text-center max-w-xl mx-auto mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#36499B]/10 text-[#36499B] text-xs font-bold mb-2">
              <Ticket className="w-3.5 h-3.5" />
              <span>{t.stepBadge}</span>
            </div>
            <h1 className="text-2xl font-bold text-[#232323] tracking-tight mb-2">
              {t.headerTitle}
            </h1>
            <p className="text-xs text-[#777E90] leading-relaxed">
              {t.headerDesc}
            </p>
          </div>

          {/* Eligibility Banner */}
          <div className="rounded-2xl bg-white border border-[#E6E8EC] p-4 mb-6 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#22BC4D]" />
                <span className="text-xs font-bold text-slate-800">{t.eligibilityHeader}</span>
              </div>
              <span className="text-[11px] font-semibold text-[#22BC4D] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                {t.eligibleStatus}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                <span>{t.cond1}</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                <span>{t.cond2}</span>
              </div>
            </div>
          </div>

          {/* Pass Selection Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {t.passes.map((pass) => {
              const isSelected = selectedPassId === pass.id
              return (
                <div
                  key={pass.id}
                  onClick={() => setSelectedPassId(pass.id)}
                  className={`rounded-2xl p-5 border-2 transition-all cursor-pointer relative bg-gradient-to-br ${
                    pass.gradient
                  } ${
                    isSelected
                      ? 'border-[#36499B] shadow-md ring-4 ring-[#36499B]/10'
                      : 'border-[#E6E8EC] hover:border-slate-300'
                  }`}
                >
                  {/* Selected Radio Badge */}
                  <div className="flex items-start justify-between mb-4">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/90 text-[#36499B] border border-slate-200 shadow-2xs">
                      {pass.tier}
                    </span>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                        isSelected
                          ? 'border-[#36499B] bg-[#36499B] text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-[#232323] mb-1">
                    {pass.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs mb-4">
                    <span className="font-bold text-[#22BC4D]">{pass.price}</span>
                    <span className="text-[#777E90] text-[11px]">{pass.remaining}</span>
                  </div>

                  {/* Perks list */}
                  <div className="space-y-1.5 pt-3 border-t border-slate-200/60">
                    {pass.perks.map((perk, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#36499B] shrink-0 mt-0.5" />
                        <span className="text-[11px] leading-tight">{perk}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Action CTA Button */}
          <div className="flex items-center justify-between pt-4 border-t border-[#E6E8EC]">
            <div className="text-xs text-[#777E90]">
              Wallet: <span className="font-mono font-semibold text-slate-800">0x71C...39F2</span>
            </div>
            <Button
              variant="default"
              className="gap-2 text-xs font-semibold px-6 py-2.5 bg-[#36499B] hover:bg-[#2E3E84] text-white rounded-xl shadow-xs"
              onClick={() => alert(`Selected pass: ${selectedPassId}. Next step: Confirm & Sign`)}
            >
              <span>{t.nextBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </main>
      </div>
    </ScalablyUIProvider>
  )
}
