import React from 'react'
import {
  ScalablyUIProvider,
  Button,
  Badge,
  Avatar,
  AvatarFallback,
  ChatBubbleIcon,
  ChevronRightIcon,
  GlobeIcon
} from '@scalably/ui'
import { useLabLocale, type LabLocale } from '../labLocale'

type Locale = LabLocale

const I18N = {
  ja: {
    stepLabel: 'ステップ 3 / 3: 登録完了',
    groupName: '#ワンプロ | キミの写真が曲になる',
    badgeOfficial: '公式コミュニティ',
    friendsCount: '53 人のメンバー',
    groupDesc: 'キミだけの曲が生まれる魔法のスタジオへようこそ。コミュニティで最新のPerkや限定コンテンツを体験しましょう。',
    chatBtn: 'チャットを開始する',
    youMightLike: 'おすすめの公式アカウント',
    viewMore: 'もっと見る',
    rec1Title: 'Yahoo! ダイレクトオファー',
    rec1Desc: 'フォロワー 1,728,469 人',
    rec2Title: 'ZOZOTOWN 公式',
    rec2Desc: 'フォロワー 940,210 人',
    successToast: 'アカウント認証が完了しました！'
  },
  en: {
    stepLabel: 'Step 3 of 3: Complete',
    groupName: '#OnePro | Turn Your Photos Into Music',
    badgeOfficial: 'Official Community',
    friendsCount: '53 Members',
    groupDesc: 'Welcome to the magical studio where your photos become music. Join the community to unlock perks and exclusive drops.',
    chatBtn: 'Start Chat',
    youMightLike: 'Accounts you might like',
    viewMore: 'See more',
    rec1Title: 'Yahoo! Direct Offers',
    rec1Desc: '1,728,469 followers',
    rec2Title: 'ZOZOTOWN Official',
    rec2Desc: '940,210 followers',
    successToast: 'Account verified successfully!'
  }
}

export function FlowRegisterWelcomeFrame() {
  const { locale, setLocale } = useLabLocale()
  const t = I18N[locale]

  return (
    <ScalablyUIProvider>
      <div className="w-full min-h-[820px] bg-[#F8FAFF] flex flex-col items-center justify-center p-4 sm:p-6 font-sans selection:bg-[#E1EAF8] selection:text-[#36499B]">
        {/* Mobile / Compact Artboard Card */}
        <div className="w-full max-w-[420px] bg-white rounded-lg border border-[#E6E8EC] shadow-xs overflow-hidden flex flex-col justify-between min-h-[640px]">
          {/* Top Bar with Language selector */}
          <div className="px-5 pt-4 pb-2 flex items-center justify-between text-xs text-[#777E90]">
            <span className="text-[11px] font-medium text-[#777E90] uppercase tracking-wider">
              {t.stepLabel}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocale(locale === 'ja' ? 'en' : 'ja')}
              className="h-6 px-1.5 text-[11px] gap-1 border-[#E6E8EC]"
            >
              <GlobeIcon className="w-3 h-3 text-[#777E90]" />
              <span>{locale === 'ja' ? 'JA' : 'EN'}</span>
            </Button>
          </div>

          {/* Banner Graphic Header */}
          <div className="relative w-full h-36 bg-[#18181B] flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10" />
            <div className="relative z-20 text-center px-4">
              <span className="text-white text-xs font-medium tracking-widest uppercase opacity-90 block mb-1">
                ONEPRO STUDIO
              </span>
              <p className="text-white/80 text-[11px] font-light max-w-xs mx-auto">
                1分だけ、音楽プロデューサーになろう。
              </p>
            </div>
          </div>

          {/* Profile & Action Body */}
          <div className="px-6 py-5 flex-1 space-y-4">
            {/* Group Profile Row */}
            <div className="flex items-start gap-3">
              <Avatar className="w-13 h-13 rounded-full bg-[#18181B] text-white flex items-center justify-center text-xs font-semibold shrink-0 shadow-xs border border-white">
                <AvatarFallback>OP</AvatarFallback>
              </Avatar>
              <div className="space-y-0.5 flex-1">
                <h2 className="text-sm font-semibold text-[#232323] leading-snug">
                  {t.groupName}
                </h2>
                <div className="flex items-center gap-2 text-[11px] text-[#9CA3AF]">
                  <Badge variant="secondary" className="px-1.5 py-0.2 rounded text-[10px]">
                    {t.badgeOfficial}
                  </Badge>
                  <span>{t.friendsCount}</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <p className="text-xs text-[#777E90] leading-relaxed">
              {t.groupDesc}
            </p>

            {/* Clean Chat Button using @scalably/ui Button */}
            <Button
              variant="outline"
              className="w-full h-10 border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] text-xs font-medium text-[#232323] flex items-center justify-center gap-2 shadow-xs"
            >
              <ChatBubbleIcon className="w-3.5 h-3.5 text-[#232323]" />
              <span>{t.chatBtn}</span>
            </Button>

            <div className="border-t border-[#F3F4F6] pt-3" />

            {/* "You might like" list from reference */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#232323]">{t.youMightLike}</span>
                <a href="#more" onClick={(e) => e.preventDefault()} className="text-[11px] text-[#9CA3AF] hover:underline">
                  {t.viewMore}
                </a>
              </div>

              <div className="space-y-2">
                <div className="p-2.5 rounded-md hover:bg-[#F9FAFB] transition-colors flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Avatar className="w-9 h-9 rounded-full bg-[#EA4335] text-white flex items-center justify-center text-xs font-bold shrink-0">
                      <AvatarFallback>Y!</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-xs font-medium text-[#232323]">{t.rec1Title}</div>
                      <div className="text-[11px] text-[#9CA3AF]">{t.rec1Desc}</div>
                    </div>
                  </div>
                  <ChevronRightIcon className="w-4 h-4 text-[#9CA3AF]" />
                </div>

                <div className="p-2.5 rounded-md hover:bg-[#F9FAFB] transition-colors flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Avatar className="w-9 h-9 rounded-full bg-[#111111] text-white flex items-center justify-center text-xs font-bold shrink-0">
                      <AvatarFallback>Z</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-xs font-medium text-[#232323]">{t.rec2Title}</div>
                      <div className="text-[11px] text-[#9CA3AF]">{t.rec2Desc}</div>
                    </div>
                  </div>
                  <ChevronRightIcon className="w-4 h-4 text-[#9CA3AF]" />
                </div>
              </div>
            </div>
          </div>

          {/* Footer note */}
          <div className="py-3 border-t border-[#F3F4F6] text-center text-[11px] text-[#9CA3AF]">
            Scalably Inc. · LINE Official Integration
          </div>
        </div>
      </div>
    </ScalablyUIProvider>
  )
}
export default FlowRegisterWelcomeFrame
