import React from 'react'
import {
  ScalablyUIProvider,
  Button,
  LineIcon,
  FlagEnIcon,
  FlagJaIcon
} from '@scalably/ui'
import { useLabLocale, type LabLocale } from '../labLocale'

type Locale = LabLocale

const I18N = {
  ja: {
    title: 'OnePro',
    subtitle: 'グループに接続し、コンテンツを探索するためにログインしてください。',
    lineBtn: 'LINE で続ける',
    badge: 'LINE 連携',
    langLabel: '日本語'
  },
  en: {
    title: 'OnePro',
    subtitle: 'Login to explore and connect with the Group.',
    lineBtn: 'Continue with LINE',
    badge: 'Continue with LINE',
    langLabel: 'ENG'
  }
}

export function FlowRegisterOneProFrame() {
  const { locale, setLocale } = useLabLocale()
  const t = I18N[locale === "ja" ? "ja" : "en"]

  return (
    <ScalablyUIProvider>
      <div className="w-full min-h-[820px] bg-[#F8FAFF] flex flex-col items-center justify-center p-4 sm:p-6 font-sans selection:bg-[#E1EAF8] selection:text-[#36499B]">
        {/* Device Canvas Frame (390px mobile preset width) */}
        <div className="relative w-full max-w-[390px] min-h-[740px] bg-gradient-to-b from-[#F2F6FC] via-white to-[#F8FAFF] rounded-xl border border-[#E6E8EC] shadow-sm flex flex-col justify-between overflow-hidden">
          
          {/* Subtle Graphic Wave Background */}
          <div className="absolute inset-0 pointer-events-none opacity-40 overflow-hidden">
            <svg
              className="w-full h-full text-[#36499B]/10"
              viewBox="0 0 390 740"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M-40 450 C 60 380, 200 480, 420 360"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              <path
                d="M-20 480 C 80 410, 220 510, 440 390"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M0 510 C 100 440, 240 540, 460 420"
                stroke="currentColor"
                strokeWidth="1"
              />
              <path
                d="M20 540 C 120 470, 260 570, 480 450"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeDasharray="6 3"
              />
            </svg>
          </div>

          {/* Top Header / Language Switcher */}
          <div className="relative z-10 w-full px-5 pt-5 flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#777E90] bg-white/80 backdrop-blur-xs px-2.5 py-1 rounded-full border border-[#E6E8EC]">
              {t.badge}
            </span>

            {/* Language Switcher */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocale(locale === 'ja' ? 'en' : 'ja')}
              className="h-7 px-2.5 text-xs font-medium gap-1.5 text-[#232323] bg-white/90 border-[#E6E8EC] shadow-2xs hover:bg-[#F8FAFF]"
            >
              {locale === 'ja' ? (
                <FlagJaIcon className="w-3.5 h-3.5 rounded-xs" />
              ) : (
                <FlagEnIcon className="w-3.5 h-3.5 rounded-xs" />
              )}
              <span>{t.langLabel}</span>
              <span className="text-[10px] text-[#777E90]">▾</span>
            </Button>
          </div>

          {/* Centered Main Brand Section */}
          <div className="relative z-10 px-6 sm:px-8 py-10 flex-1 flex flex-col items-center justify-center text-center">
            
            {/* OnePro Emblem / Logo */}
            <div className="w-16 h-16 rounded-full bg-[#E5E7EB] text-[#4B5563] flex items-center justify-center mb-6 shadow-xs border border-white">
              <div className="w-10 h-10 rounded-full bg-[#D1D5DB] flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-[#6B7280]"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
                  <circle cx="12" cy="12" r="4" fill="currentColor" />
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="2" />
                </svg>
              </div>
            </div>

            {/* Title & Subtitle */}
            <h1 className="text-[20px] font-medium text-[#232323] tracking-tight">
              {t.title}
            </h1>
            <p className="text-[13px] text-[#777E90] mt-2 max-w-[260px] leading-relaxed">
              {t.subtitle}
            </p>

            {/* Primary Action Button: Continue with LINE */}
            <div className="w-full max-w-[300px] mt-10">
              <div className="p-0.5 rounded-md border border-[#36499B]/30 bg-white/60">
                <Button
                  variant="outline"
                  className="w-full h-11 bg-white hover:bg-[#F9FAFB] border-[#D1D5DB] rounded-md text-[13px] font-medium text-[#232323] flex items-center justify-center gap-2.5 shadow-xs transition-colors"
                  onClick={() => {}}
                >
                  <LineIcon className="w-5 h-5 text-[#06C755]" />
                  <span>{t.lineBtn}</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Bottom Branding / Footnote */}
          <div className="relative z-10 w-full py-4 text-center border-t border-[#E6E8EC]/60 bg-white/40">
            <span className="text-[11px] text-[#777E90]">
              Powered by Scalably Community
            </span>
          </div>
        </div>
      </div>
    </ScalablyUIProvider>
  )
}

export default FlowRegisterOneProFrame
