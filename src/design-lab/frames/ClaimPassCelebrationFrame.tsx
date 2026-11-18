import React, { useState } from 'react'
import { ScalablyUIProvider, Button } from '@scalably/ui'
import {
  CheckCircle2,
  Sparkles,
  Ticket,
  Check,
  RotateCcw,
  Layers,
  Share2,
  Download,
  X
} from 'lucide-react'
import { useLabLocale } from '../labLocale'

export default function ClaimPassCelebrationFrame() {
  const [isOpen, setIsOpen] = useState(true)
  const { locale, isJapanese } = useLabLocale()

  const t = {
    ja: {
      tag: 'デザイン案 1: カードビジュアル重視 (Card Celebration)',
      title: 'パスの取得が完了しました！',
      subtitle: 'おめでとうございます！あなたのアカウントに限定パスが付与されました。',
      passName: 'Scalably Genesis VIP Pass',
      passSub: 'Tier 1 Exclusive Membership',
      validLabel: '有効期間',
      validValue: '2026.11.18 〜 2027.11.17',
      serialLabel: 'シリアル番号',
      serialValue: '#VIP-0842-JP',
      perksTitle: 'メンバー特典',
      perks: [
        '全Perk Dropへの優先＆無料アクセス',
        'エコシステム内取引手数料の20%キャッシュバック',
        'VIP限定Discordチャンネル＆先行投票権'
      ],
      viewBtn: 'パスを確認する',
      walletBtn: 'Apple Walletに追加',
      closeBtn: '閉じる',
      footer: 'パスはマイページまたは接続ウォレットから確認できます。',
      reopen: 'ポップアップを開く'
    },
    en: {
      tag: 'Design 1: Card Visual Celebration',
      title: 'Pass Claimed Successfully!',
      subtitle: 'Congratulations! Your digital membership pass has been unlocked.',
      passName: 'Scalably Genesis VIP Pass',
      passSub: 'Tier 1 Exclusive Membership',
      validLabel: 'Valid Period',
      validValue: '2026.11.18 — 2027.11.17',
      serialLabel: 'Serial Number',
      serialValue: '#VIP-0842-JP',
      perksTitle: 'Member Privileges',
      perks: [
        'Priority & Free Access to all Perk Drops',
        '20% Cashback on Ecosystem Transaction Fees',
        'VIP Discord Role & Early Governance Voting'
      ],
      viewBtn: 'View My Pass',
      walletBtn: 'Add to Apple Wallet',
      closeBtn: 'Close',
      footer: 'Pass is accessible anytime in your profile or connected wallet.',
      reopen: 'Open Popup'
    }
  }[locale]

  return (
    <ScalablyUIProvider>
      <div className="relative min-h-[720px] bg-[#F8FAFF] flex flex-col font-sans select-none overflow-hidden items-center justify-center p-6">
        {/* Component Header Tag */}
        <div className="absolute top-4 inset-x-6 flex items-center justify-between pointer-events-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#36499B]/10 text-[#36499B] border border-[#36499B]/20">
            <Layers className="w-3.5 h-3.5" />
            {t.tag}
          </span>

          {!isOpen && (
            <Button
              variant="default"
              size="sm"
              onClick={() => setIsOpen(true)}
              className="gap-1.5 text-xs bg-[#36499B] text-white"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.reopen}
            </Button>
          )}
        </div>

        {/* Modal Popup Component */}
        {isOpen ? (
          <div className="w-full max-w-[480px] bg-white rounded-3xl shadow-[0_12px_40px_rgba(54,73,155,0.12)] border border-[#E6E8EC] overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
            {/* Top decorative banner */}
            <div className="h-2 bg-gradient-to-r from-amber-400 via-[#36499B] to-[#2772F0]" />

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors z-10"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-7 sm:p-8 flex flex-col items-center text-center">
              {/* Badge Icon */}
              <div className="relative mb-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#E1EAF8] to-white border-2 border-[#36499B]/20 flex items-center justify-center text-[#36499B] shadow-sm">
                  <Ticket className="w-8 h-8" />
                </div>
                <span className="absolute -top-1 -right-1 p-1.5 rounded-full bg-amber-400 text-white shadow-xs">
                  <Sparkles className="w-3.5 h-3.5 fill-current" />
                </span>
              </div>

              {/* Title & Subtitle */}
              <h2 className="text-xl font-bold text-[#232323] tracking-tight mb-1.5">
                {t.title}
              </h2>
              <p className="text-xs text-[#777E90] max-w-sm mb-5 leading-relaxed">
                {t.subtitle}
              </p>

              {/* Graphical VIP Pass Card */}
              <div className="w-full rounded-2xl p-5 border text-left relative overflow-hidden shadow-sm bg-gradient-to-br from-slate-900 via-[#1a2347] to-[#36499B] text-white border-slate-800 mb-5">
                {/* Holographic accent glow */}
                <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-amber-400/20 blur-2xl pointer-events-none" />

                <div className="flex items-start justify-between mb-6">
                  <div>
                    <div className="text-[10px] tracking-wider uppercase text-amber-300 font-semibold mb-0.5">
                      SCALABLY MEMBERSHIP
                    </div>
                    <div className="text-sm font-bold tracking-tight">
                      {t.passName}
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40">
                    VIP TIER
                  </span>
                </div>

                {/* Card metadata */}
                <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-white/10">
                  <div>
                    <div className="text-[10px] text-slate-300 uppercase">{t.serialLabel}</div>
                    <div className="font-mono font-bold text-amber-200">{t.serialValue}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-300 uppercase">{t.validLabel}</div>
                    <div className="font-medium text-slate-200">{t.validValue}</div>
                  </div>
                </div>
              </div>

              {/* Perks list */}
              <div className="w-full bg-[#F8FAFF] rounded-xl p-3.5 border border-[#E6E8EC] mb-5 text-left">
                <div className="text-[11px] font-bold text-[#36499B] uppercase tracking-wider mb-2">
                  {t.perksTitle}
                </div>
                <div className="space-y-1.5">
                  {t.perks.map((perk, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-[#232323]">
                      <Check className="w-3.5 h-3.5 text-[#22BC4D] shrink-0 mt-0.5" />
                      <span>{perk}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="w-full flex flex-col gap-2">
                <Button
                  variant="default"
                  className="w-full justify-center gap-2 text-xs font-semibold py-2.5 bg-[#36499B] hover:bg-[#2E3E84] text-white rounded-xl shadow-xs"
                >
                  <Ticket className="w-4 h-4" />
                  <span>{t.viewBtn}</span>
                </Button>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1 justify-center gap-1.5 text-xs font-semibold py-2 border-[#E6E8EC] text-slate-700 hover:bg-slate-50 rounded-xl"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-500" />
                    <span>{t.walletBtn}</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="justify-center text-xs font-semibold py-2 px-4 border-[#E6E8EC] text-slate-600 hover:bg-slate-50 rounded-xl"
                    onClick={() => setIsOpen(false)}
                  >
                    <span>{t.closeBtn}</span>
                  </Button>
                </div>
              </div>

              <p className="mt-4 text-[11px] text-[#777E90]">
                {t.footer}
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </ScalablyUIProvider>
  )
}
