import React, { useState } from 'react'
import { ScalablyUIProvider, Button } from '@scalably/ui'
import {
  Sparkles,
  Gift,
  Coins,
  MessageSquare,
  Share2,
  Ticket,
  RotateCcw,
  Layers,
  ChevronRight,
  X
} from 'lucide-react'
import { useLabLocale } from '../labLocale'

export default function ClaimPassRewardFrame() {
  const [isOpen, setIsOpen] = useState(true)
  const { locale } = useLabLocale()

  const t = {
    ja: {
      tag: 'デザイン案 3: リワード＆ソーシャル拡散重視 (Reward & Share)',
      badge: 'LEVEL 1 メンバーシップ解除',
      title: '特別リワードを獲得しました！',
      subtitle: 'パス取得に伴い、コミュニティ限定ボーナスが全てアクティブ化されました。',
      rewardsHeader: '付与されたリワード一覧',
      item1Title: 'Genesis VIP Pass',
      item1Sub: '会員資格トークン付与完了',
      item2Title: '500 Scalably ポイント',
      item2Sub: '初回Claim記念ウェルカムボーナス',
      item3Title: 'VIP Discord ロール',
      item3Sub: '専用チャンネルへの入室権',
      shareBtn: 'X (Twitter) でシェア',
      dashboardBtn: '特典ダッシュボードへ',
      closeBtn: '閉じる',
      reopen: 'ポップアップを開く'
    },
    en: {
      tag: 'Design 3: Rewards & Social Share Focus',
      badge: 'LEVEL 1 MEMBERSHIP UNLOCKED',
      title: 'Rewards Unlocked!',
      subtitle: 'Your membership pass and exclusive pioneer perks are now active.',
      rewardsHeader: 'Unlocked Perks & Assets',
      item1Title: 'Genesis VIP Pass',
      item1Sub: 'Membership Token in Wallet',
      item2Title: '500 Scalably Points',
      item2Sub: 'First-claim Welcome Bonus',
      item3Title: 'VIP Discord Role',
      item3Sub: 'Access to Private Channels',
      shareBtn: 'Share on X (Twitter)',
      dashboardBtn: 'Explore Perks Dashboard',
      closeBtn: 'Close',
      reopen: 'Open Popup'
    }
  }[locale]

  return (
    <ScalablyUIProvider>
      <div className="relative min-h-[720px] bg-[#F8FAFF] flex flex-col font-sans select-none overflow-hidden items-center justify-center p-6">
        {/* Component Header Tag */}
        <div className="absolute top-4 inset-x-6 flex items-center justify-between pointer-events-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-amber-500/10 text-amber-700 border border-amber-500/20">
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
          <div className="w-full max-w-[460px] bg-white rounded-3xl shadow-[0_16px_48px_rgba(54,73,155,0.12)] border border-[#E6E8EC] overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors z-10"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-7 sm:p-8 flex flex-col items-center text-center">
              {/* Gamified celebration icon */}
              <div className="relative mb-3">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-200 text-amber-950 flex items-center justify-center shadow-md">
                  <Gift className="w-8 h-8" />
                </div>
                <span className="absolute -top-1 -right-1 p-1 bg-[#36499B] text-white rounded-full shadow-xs">
                  <Sparkles className="w-3 h-3 fill-current" />
                </span>
              </div>

              {/* Level badge */}
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 mb-2">
                {t.badge}
              </span>

              {/* Title & Description */}
              <h2 className="text-xl font-bold text-[#232323] tracking-tight mb-1">
                {t.title}
              </h2>
              <p className="text-xs text-[#777E90] max-w-xs mb-5 leading-relaxed">
                {t.subtitle}
              </p>

              {/* Unlocked Reward Cards Stack */}
              <div className="w-full space-y-2 mb-6 text-left">
                {/* Reward Item 1 */}
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F8FAFF] border border-[#E6E8EC]">
                  <div className="w-9 h-9 rounded-xl bg-[#36499B]/10 text-[#36499B] flex items-center justify-center shrink-0">
                    <Ticket className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-[#232323]">{t.item1Title}</div>
                    <div className="text-[11px] text-[#777E90] truncate">{t.item1Sub}</div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#22BC4D]/10 text-[#22BC4D]">
                    CLAIMED
                  </span>
                </div>

                {/* Reward Item 2 */}
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-amber-50/50 border border-amber-200/80">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <Coins className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-[#232323]">{t.item2Title}</div>
                    <div className="text-[11px] text-[#777E90] truncate">{t.item2Sub}</div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
                    +500 PTS
                  </span>
                </div>

                {/* Reward Item 3 */}
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#F8FAFF] border border-[#E6E8EC]">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-[#232323]">{t.item3Title}</div>
                    <div className="text-[11px] text-[#777E90] truncate">{t.item3Sub}</div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                    ACTIVE
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="w-full space-y-2">
                <Button
                  variant="default"
                  className="w-full justify-center gap-2 text-xs font-semibold py-2.5 bg-[#36499B] hover:bg-[#2E3E84] text-white rounded-xl shadow-xs"
                >
                  <span>{t.dashboardBtn}</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1 justify-center gap-1.5 text-xs font-semibold py-2 border-[#E6E8EC] text-slate-800 hover:bg-slate-50 rounded-xl"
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
                  <Button
                    variant="outline"
                    className="justify-center text-xs font-semibold py-2 px-4 border-[#E6E8EC] text-slate-600 hover:bg-slate-50 rounded-xl"
                    onClick={() => setIsOpen(false)}
                  >
                    <span>{t.closeBtn}</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </ScalablyUIProvider>
  )
}
