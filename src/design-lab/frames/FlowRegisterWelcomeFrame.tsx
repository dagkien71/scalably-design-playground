import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  Badge,
  Avatar,
  AvatarFallback,
  ChatBubbleIcon,
  PlayIcon,
  FlagEnIcon,
  FlagJaIcon
} from '@scalably/ui'
import { useLabLocale, type LabLocale } from '../labLocale'

type Locale = LabLocale

const I18N = {
  ja: {
    badge: 'LINE 公式アカウント',
    accountName: '#ワンプロ ｜ キミの写真が曲になる',
    unverified: 'Unverified',
    friendsCount: 'Friends 53',
    bio: 'キミだけの曲が生まれる魔法のスタジオ',
    chatBtn: 'Chat',
    youMightLike: 'You might like',
    accountsViewing: 'Accounts others are viewing',
    acc1Name: 'Yahoo!ダイレクトオファー',
    acc1Friends: 'Friends 1,728,469',
    acc2Name: 'ZOZOTOWN',
    acc2Friends: 'Friends 940,210',
    videoBannerTitle: 'ワンプロ\n1分だけ、音楽プロデューサーになろう',
    seeMore: 'See more',
    langLabel: '日本語'
  },
  en: {
    badge: 'LINE Official Account',
    accountName: '#OnePro | Turn Your Photos Into Music',
    unverified: 'Unverified',
    friendsCount: 'Friends 53',
    bio: 'A magical studio where your photos become music',
    chatBtn: 'Chat',
    youMightLike: 'You might like',
    accountsViewing: 'Accounts others are viewing',
    acc1Name: 'Yahoo! Direct Offers',
    acc1Friends: 'Friends 1,728,469',
    acc2Name: 'ZOZOTOWN',
    acc2Friends: 'Friends 940,210',
    videoBannerTitle: 'OnePro\nBe a music producer in just 1 minute',
    seeMore: 'See more',
    langLabel: 'ENG'
  }
}

export function FlowRegisterWelcomeFrame() {
  const { locale, setLocale } = useLabLocale()
  const t = I18N[locale === "ja" ? "ja" : "en"]
  const [isPlaying, setIsPlaying] = useState(false)

  return (
    <ScalablyUIProvider>
      <div className="w-full min-h-[820px] bg-[#F8FAFF] flex flex-col items-center justify-center p-4 sm:p-6 font-sans selection:bg-[#E1EAF8] selection:text-[#36499B]">
        {/* Mobile Device Canvas Frame (390px mobile preset width matching LINE app) */}
        <div className="relative w-full max-w-[390px] min-h-[780px] bg-[#FFFFFF] rounded-2xl border border-[#E6E8EC] shadow-md flex flex-col justify-between overflow-hidden">
          
          {/* Top Notch & LINE Top Bar */}
          <div className="w-full bg-[#111827] text-white pt-2 pb-2 px-4 flex items-center justify-between text-xs z-20">
            {/* Clock / Notch Simulator */}
            <div className="flex items-center gap-2">
              <div className="w-3.5 h-3.5 rounded-full bg-white/20 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-white/60" />
              </div>
              <span className="font-semibold text-[11px] tracking-wide">12:45</span>
            </div>

            {/* Dynamic Island Pill */}
            <div className="w-20 h-4 bg-black rounded-full mx-auto" />

            {/* LINE Navigation Action Icons */}
            <div className="flex items-center gap-3 text-white/80">
              {/* Language Switcher */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocale(locale === 'ja' ? 'en' : 'ja')}
                className="h-6 px-1.5 text-[10px] text-white/90 hover:bg-white/10 gap-1 rounded-xs"
              >
                {locale === 'ja' ? <FlagJaIcon className="w-3 h-3" /> : <FlagEnIcon className="w-3 h-3" />}
                <span>{t.langLabel}</span>
              </Button>
              <span className="cursor-pointer hover:text-white text-sm">⋮</span>
              <span className="cursor-pointer hover:text-white text-xs font-bold">✕</span>
            </div>
          </div>

          {/* Main Mobile App Scroll Content */}
          <div className="flex-1 overflow-y-auto">
            
            {/* Video Hero Banner */}
            <div className="relative w-full h-[220px] bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#3B1E08] flex items-center justify-center overflow-hidden">
              {/* Video Backdrop Graphic */}
              <div className="absolute inset-0 opacity-40 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-600 via-stone-800 to-black" />
              
              {/* Japanese Music Producer Title */}
              <div className="relative z-10 text-center px-6">
                <span className="block text-2xl font-bold text-white tracking-wider drop-shadow-md">
                  ワンプロ
                </span>
                <p className="text-xs text-white/90 mt-1 font-medium whitespace-pre-line leading-relaxed drop-shadow-sm">
                  {t.videoBannerTitle}
                </p>
                <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-white/70">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  <span>Official Promotion</span>
                </div>
              </div>

              {/* Bottom Video Progress Scrub Bar */}
              <div className="absolute bottom-0 left-0 right-0 h-8 bg-black/60 backdrop-blur-xs px-3 flex items-center justify-between text-[11px] text-white/90">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="flex items-center gap-1.5 hover:text-white hover:bg-transparent text-white/90 p-0 h-auto font-normal"
                >
                  <PlayIcon className="w-3.5 h-3.5 fill-white text-white" />
                  <span className="font-mono text-[10px]">0:10 / 0:24</span>
                </Button>
                <div className="flex-1 mx-3 h-1 bg-white/30 rounded-full overflow-hidden">
                  <div className="w-[42%] h-full bg-[#06C755]" />
                </div>
                <span className="text-[10px] text-white/70 font-mono">HD</span>
              </div>
            </div>

            {/* Profile Section */}
            <div className="p-4 bg-white border-b border-[#E6E8EC]">
              <div className="flex items-start gap-3">
                {/* Avatar with sunset / OnePro badge */}
                <Avatar className="w-14 h-14 rounded-full border-2 border-white shadow-sm ring-1 ring-[#E6E8EC]">
                  <AvatarFallback className="bg-gradient-to-tr from-[#EA580C] to-[#F59E0B] text-white font-bold text-xs">
                    ワンプロ
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                  <h2 className="text-sm font-semibold text-[#111827] truncate">
                    {t.accountName}
                  </h2>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="standard" className="text-[10px] h-5 px-1.5 py-0 font-normal text-[#6B7280] border-[#D1D5DB] bg-[#F9FAFB]">
                      {t.unverified}
                    </Badge>
                    <span className="text-[11px] text-[#6B7280]">
                      {t.friendsCount}
                    </span>
                  </div>
                  <p className="text-xs text-[#4B5563] mt-1.5 leading-snug">
                    {t.bio}
                  </p>
                </div>
              </div>

              {/* Chat CTA Button */}
              <div className="mt-3.5">
                <Button
                  variant="outline"
                  className="w-full h-9 border-[#D1D5DB] hover:bg-[#F9FAFB] text-[#111827] text-xs font-medium rounded-full flex items-center justify-center gap-2 shadow-2xs"
                  onClick={() => {}}
                >
                  <ChatBubbleIcon className="w-3.5 h-3.5 text-[#06C755]" />
                  <span>{t.chatBtn}</span>
                </Button>
              </div>
            </div>

            {/* "You might like" Section (Accounts others are viewing) */}
            <div className="p-4 bg-white">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#111827]">
                  {t.youMightLike}
                </span>
                <span className="text-[11px] text-[#6B7280] hover:text-[#111827] cursor-pointer">
                  {t.seeMore}
                </span>
              </div>
              <p className="text-[11px] text-[#9CA3AF] mb-3">
                {t.accountsViewing}
              </p>

              {/* Recommendation Items */}
              <div className="space-y-3">
                {/* Account 1: Yahoo! ダイレクトオファー */}
                <div className="flex items-center justify-between p-2 rounded-lg hover:bg-[#F8FAFF] transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#EA3540] text-white flex items-center justify-center font-bold text-xs shadow-2xs">
                      Y!
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-[#06C755]" />
                        <span className="text-xs font-medium text-[#111827]">
                          {t.acc1Name}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#6B7280] block mt-0.5">
                        {t.acc1Friends}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 px-3 text-[11px] font-medium rounded-full border-[#D1D5DB] text-[#111827]"
                  >
                    + Add
                  </Button>
                </div>

                {/* Account 2: ZOZOTOWN */}
                <div className="flex items-center justify-between p-2 rounded-lg hover:bg-[#F8FAFF] transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#111827] text-white flex items-center justify-center font-bold text-[9px] tracking-tighter shadow-2xs">
                      ZOZO
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-[#06C755]" />
                        <span className="text-xs font-medium text-[#111827]">
                          {t.acc2Name}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#6B7280] block mt-0.5">
                        {t.acc2Friends}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 px-3 text-[11px] font-medium rounded-full border-[#D1D5DB] text-[#111827]"
                  >
                    + Add
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Bottom LINE Dock */}
          <div className="w-full bg-[#FFFFFF] border-t border-[#E6E8EC] p-3 flex items-center justify-center z-10 shadow-lg">
            <Button
              variant="default"
              className="w-full h-11 bg-gradient-to-r from-[#06C755] to-[#05B04B] hover:opacity-95 text-white text-xs font-medium rounded-full flex items-center justify-center gap-2 shadow-sm"
              onClick={() => {}}
            >
              <ChatBubbleIcon className="w-4 h-4 fill-white" />
              <span>{t.chatBtn}</span>
            </Button>
          </div>
        </div>
      </div>
    </ScalablyUIProvider>
  )
}

export default FlowRegisterWelcomeFrame
