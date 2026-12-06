import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  Badge,
  SparklesIcon,
  DigitalCardIcon,
  RotateLeftIcon,
  ArrowRightIcon,
  ShareIcon,
  CloseIcon,
  ChatBubbleIcon
} from '@scalably/ui'
import { useLabLocale } from '../labLocale'

export default function ClaimPassRewardFrame() {
  const [isOpen, setIsOpen] = useState(true)
  const { locale } = useLabLocale()

  const t = {
    ja: {
      tag: 'デザイン案 3: チケット引換券型＆アクションバー (Perforated Ticket Voucher)',
      ticketType: 'Scalably Genesis Pass 引換証',
      badge: '特典アンロック済み',
      title: '3つの特別リワードを獲得！',
      subtitle: '会員権の付与とともにボーナス特典が有効になりました。',
      perk1: 'Genesis VIP Pass #8842',
      perk1Tag: 'ウォレット付与',
      perk2: '+500 Scalably Points',
      perk2Tag: '初回ボーナス',
      perk3: 'VIP Discord Role',
      perk3Tag: '専用チャンネル',
      dashboardBtn: '特典ダッシュボードを開く',
      shareBtn: 'Xでシェア',
      reopen: 'ポップアップを開く'
    },
    en: {
      tag: 'Design 3: Perforated Ticket Voucher & Bottom Action Dock',
      ticketType: 'Scalably Genesis Voucher',
      badge: 'Rewards Unlocked',
      title: '3 Exclusive Perks Unlocked!',
      subtitle: 'Your pass and membership perks are now activated.',
      perk1: 'Genesis VIP Pass #8842',
      perk1Tag: 'In Wallet',
      perk2: '+500 Scalably Points',
      perk2Tag: 'Welcome Bonus',
      perk3: 'VIP Discord Role',
      perk3Tag: 'Private Channel',
      dashboardBtn: 'Open Perks Dashboard',
      shareBtn: 'Share on X',
      reopen: 'Open Popup'
    }
  }[locale === "ja" ? "ja" : "en"]

  return (
    <ScalablyUIProvider>
      <div className="relative min-h-[720px] bg-[#F8FAFF] flex flex-col font-sans select-none overflow-hidden items-center justify-center p-6">
        {/* Component Header Tag */}
        <div className="absolute top-4 inset-x-6 flex items-center justify-between pointer-events-auto">
          <Badge variant="standard" className="px-3 py-1 text-xs font-semibold gap-1.5">
            <DigitalCardIcon className="w-3.5 h-3.5" />
            {t.tag}
          </Badge>

          {!isOpen && (
            <Button
              variant="default"
              size="sm"
              onClick={() => setIsOpen(true)}
              className="gap-1.5 text-xs bg-[#36499B] text-white"
            >
              <RotateLeftIcon className="w-3.5 h-3.5" />
              {t.reopen}
            </Button>
          )}
        </div>

        {/* Ticket Voucher Modal */}
        {isOpen ? (
          <div className="w-full max-w-[500px] bg-white rounded-xl shadow-[0_16px_48px_rgba(54,73,155,0.12)] border border-[#E6E8EC] overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
            {/* Top Ticket Header Bar */}
            <div className="px-6 py-3.5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DigitalCardIcon className="w-4 h-4 text-amber-400" />
                <span className="text-[11px] font-mono tracking-wider uppercase text-slate-300">
                  {t.ticketType}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="w-6 h-6 p-0 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
                aria-label="Close"
              >
                <CloseIcon className="w-3.5 h-3.5" />
              </Button>
            </div>

            {/* Upper Stub: Celebration Info */}
            <div className="p-6 text-center">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-medium mb-2">
                <SparklesIcon className="w-3 h-3 text-amber-500" />
                <span>{t.badge}</span>
              </div>
              <h2 className="text-lg font-medium text-[#232323] tracking-tight mb-1">
                {t.title}
              </h2>
              <p className="text-xs text-[#777E90] max-w-sm mx-auto">
                {t.subtitle}
              </p>
            </div>

            {/* Perforated Divider */}
            <div className="relative flex items-center justify-between px-2">
              <div className="w-4 h-4 rounded-full bg-[#F8FAFF] -ml-4 border-r border-[#E6E8EC]" />
              <div className="flex-1 border-t border-dashed border-[#E6E8EC] mx-2" />
              <div className="w-4 h-4 rounded-full bg-[#F8FAFF] -mr-4 border-l border-[#E6E8EC]" />
            </div>

            {/* Lower Stub: Unlocked 3 Rewards Grid */}
            <div className="p-6 pt-4 space-y-2.5">
              <div className="grid grid-cols-3 gap-2">
                {/* Reward 1 */}
                <div className="p-3 rounded-lg bg-[#F8FAFF] border border-[#E6E8EC] text-center flex flex-col items-center">
                  <div className="w-8 h-8 rounded-md bg-[#36499B]/10 text-[#36499B] flex items-center justify-center mb-1.5">
                    <DigitalCardIcon className="w-4 h-4" />
                  </div>
                  <div className="text-[11px] font-medium text-[#232323] line-clamp-1">{t.perk1}</div>
                  <span className="text-[9px] font-medium text-emerald-600 mt-0.5">{t.perk1Tag}</span>
                </div>

                {/* Reward 2 */}
                <div className="p-3 rounded-lg bg-amber-50/60 border border-amber-200 text-center flex flex-col items-center">
                  <div className="w-8 h-8 rounded-md bg-amber-100 text-amber-700 flex items-center justify-center mb-1.5">
                    <SparklesIcon className="w-4 h-4" />
                  </div>
                  <div className="text-[11px] font-medium text-[#232323] line-clamp-1">{t.perk2}</div>
                  <span className="text-[9px] font-medium text-amber-800 mt-0.5">{t.perk2Tag}</span>
                </div>

                {/* Reward 3 */}
                <div className="p-3 rounded-lg bg-indigo-50/60 border border-indigo-200 text-center flex flex-col items-center">
                  <div className="w-8 h-8 rounded-md bg-indigo-100 text-indigo-700 flex items-center justify-center mb-1.5">
                    <ChatBubbleIcon className="w-4 h-4 text-indigo-700" />
                  </div>
                  <div className="text-[11px] font-medium text-[#232323] line-clamp-1">{t.perk3}</div>
                  <span className="text-[9px] font-medium text-indigo-700 mt-0.5">{t.perk3Tag}</span>
                </div>
              </div>
            </div>

            {/* Bottom Action Dock */}
            <div className="border-t border-[#E6E8EC] bg-slate-50 p-3.5 flex items-center gap-2">
              <Button
                variant="default"
                className="flex-1 justify-center gap-2 text-xs font-medium py-2.5 bg-[#36499B] hover:bg-[#2E3E84] text-white rounded-md shadow-xs"
              >
                <span>{t.dashboardBtn}</span>
                <ArrowRightIcon className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="outline"
                className="justify-center gap-1.5 text-xs font-medium py-2.5 px-4 border-[#E6E8EC] text-slate-800 hover:bg-slate-100 rounded-md"
                onClick={() => {
                  const shareText = encodeURIComponent(
                    locale === 'ja'
                      ? 'Scalably Genesis Pass を獲得しました！🎉'
                      : 'Just claimed my Scalably Genesis Pass! 🎉'
                  )
                  window.open(`https://twitter.com/intent/tweet?text=${shareText}`, '_blank')
                }}
              >
                <ShareIcon className="w-3.5 h-3.5 text-slate-500" />
                <span>{t.shareBtn}</span>
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </ScalablyUIProvider>
  )
}
