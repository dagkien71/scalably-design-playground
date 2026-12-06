import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  Input,
  FlagEnIcon,
  FlagJaIcon
} from '@scalably/ui'
import { useLabLocale, type LabLocale } from '../labLocale'

type Locale = LabLocale

const I18N = {
  ja: {
    groupName: 'JACK IT.',
    title: 'Welcome to {Group Name}',
    subtitle: '登録を完了するためのメールアドレスを入力してください',
    emailLabel: 'メールアドレス',
    emailPlaceholder: 'alice@gmail.com',
    emailHelper: 'このメールアドレス宛に認証コードを送信します',
    verifyBtn: 'Verify Email',
    alreadyAccount: 'すでに Scalably アカウントをお持ちですか？',
    terms: '利用規約',
    privacy: 'プライバシーポリシー',
    badge: 'メール登録',
    langLabel: '日本語'
  },
  en: {
    groupName: 'JACK IT.',
    title: 'Welcome to {Group Name}',
    subtitle: 'Enter your email to complete your registration',
    emailLabel: 'Email',
    emailPlaceholder: 'alice@gmail.com',
    emailHelper: "we'll send a code to verify this email",
    verifyBtn: 'Verify Email',
    alreadyAccount: 'I already have a Scalably account',
    terms: 'Terms of Service',
    privacy: 'Privacy Policy',
    badge: 'Enter Email',
    langLabel: 'ENG'
  }
}

export function FlowRegisterAccountFrame() {
  const { locale, setLocale } = useLabLocale()
  const t = I18N[locale === "ja" ? "ja" : "en"]

  const [email, setEmail] = useState('alice@gmail.com')

  return (
    <ScalablyUIProvider>
      <div className="w-full min-h-[820px] bg-[#F8FAFF] flex flex-col items-center justify-center p-4 sm:p-6 font-sans selection:bg-[#E1EAF8] selection:text-[#36499B]">
        {/* Device Canvas Frame (390px mobile preset width) */}
        <div className="relative w-full max-w-[390px] min-h-[740px] bg-white rounded-xl border border-[#E6E8EC] shadow-sm flex flex-col justify-between overflow-hidden">
          
          {/* Top Header / Language Switcher */}
          <div className="w-full px-5 pt-5 flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#777E90] bg-[#F8FAFF] px-2.5 py-1 rounded-full border border-[#E6E8EC]">
              {t.badge}
            </span>

            {/* Language Switcher */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocale(locale === 'ja' ? 'en' : 'ja')}
              className="h-7 px-2.5 text-xs font-medium gap-1.5 text-[#232323] border-[#E6E8EC] shadow-2xs hover:bg-[#F8FAFF]"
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

          {/* Centered Main Form Area */}
          <div className="px-6 sm:px-8 py-6 flex-1 flex flex-col items-center justify-center text-center">
            
            {/* Group Logo: Black circle with JACK IT. */}
            <div className="w-16 h-16 rounded-full bg-[#111827] text-white flex items-center justify-center text-xs font-bold tracking-tight mb-6 shadow-sm border border-[#E6E8EC]">
              <span>JACK IT.</span>
            </div>

            {/* Title & Subtitle */}
            <h1 className="text-[19px] font-medium text-[#232323] tracking-tight">
              {t.title}
            </h1>
            <p className="text-[13px] text-[#777E90] mt-1.5 max-w-[280px] leading-relaxed">
              {t.subtitle}
            </p>

            {/* Registration Email Form */}
            <div className="w-full mt-7 text-left space-y-4">
              <div>
                <label className="block text-xs font-normal text-[#6B7280] mb-1.5">
                  {t.emailLabel}
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="w-full h-11 text-sm border-[#D1D5DB] rounded-md focus:border-[#36499B]"
                />
                <span className="block text-[11px] text-[#777E90] mt-1.5">
                  {t.emailHelper}
                </span>
              </div>

              {/* Primary Action Button (Solid Primary #36499B) */}
              <Button
                variant="default"
                className="w-full h-11 bg-[#36499B] hover:bg-[#2E3E84] text-white text-sm font-medium rounded-md shadow-xs transition-colors"
                onClick={() => {}}
              >
                {t.verifyBtn}
              </Button>

              {/* Secondary Link: I already have a Scalably account */}
              <div className="text-center pt-2">
                <div className="inline-block p-0.5 rounded border border-[#36499B]/30 bg-white">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs text-[#36499B] hover:bg-[#E1EAF8] font-medium h-auto py-1.5 px-3"
                    onClick={() => {}}
                  >
                    {t.alreadyAccount}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Legal Links */}
          <div className="w-full py-4 text-center border-t border-[#E6E8EC] bg-[#F8FAFF]/50">
            <div className="flex items-center justify-center gap-3 text-xs text-[#777E90]">
              <span className="hover:text-[#232323] cursor-pointer">
                {t.terms}
              </span>
              <span>•</span>
              <span className="hover:text-[#232323] cursor-pointer">
                {t.privacy}
              </span>
            </div>
          </div>
        </div>
      </div>
    </ScalablyUIProvider>
  )
}

export default FlowRegisterAccountFrame
