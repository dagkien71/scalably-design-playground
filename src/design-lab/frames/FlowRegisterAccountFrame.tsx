import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  Input,
  LineIcon,
  GlobeIcon
} from '@scalably/ui'
import { useLabLocale, type LabLocale } from '../labLocale'

type Locale = LabLocale

const I18N = {
  ja: {
    title: 'Scalably へようこそ',
    subtitle: '登録を完了するためのメールアドレスを入力してください',
    emailLabel: 'メールアドレス',
    emailPlaceholder: 'alice@gmail.com',
    emailHelper: 'このメールアドレス宛に認証コードを送信します',
    verifyBtn: '認証コードを送信',
    alreadyAccount: 'すでに Scalably アカウントをお持ちですか？',
    lineBtn: 'LINE で続ける',
    terms: '利用規約',
    privacy: 'プライバシーポリシー',
    brandName: 'Scalably Group',
    stepLabel: 'ステップ 1 / 3'
  },
  en: {
    title: 'Welcome to Scalably',
    subtitle: 'Enter your email to complete your registration',
    emailLabel: 'Email',
    emailPlaceholder: 'alice@gmail.com',
    emailHelper: "we'll send a code to verify this email",
    verifyBtn: 'Verify Email',
    alreadyAccount: 'I already have a Scalably account',
    lineBtn: 'Continue with LINE',
    terms: 'Terms of Service',
    privacy: 'Privacy Policy',
    brandName: 'Scalably Group',
    stepLabel: 'Step 1 of 3'
  }
}

export function FlowRegisterAccountFrame() {
  const { locale, setLocale } = useLabLocale()
  const t = I18N[locale]

  const [email, setEmail] = useState('alice@gmail.com')

  return (
    <ScalablyUIProvider>
      <div className="w-full min-h-[820px] bg-[#F8FAFF] flex flex-col items-center justify-center p-4 sm:p-6 font-sans selection:bg-[#E1EAF8] selection:text-[#36499B]">
        {/* Mobile / Compact Artboard Canvas matching Scalably habit */}
        <div className="w-full max-w-[420px] bg-white rounded-lg border border-[#E6E8EC] shadow-xs overflow-hidden flex flex-col justify-between min-h-[640px]">
          {/* Top Bar with Language selector */}
          <div className="px-5 pt-4 flex items-center justify-between text-xs text-[#777E90]">
            <span className="text-[11px] font-medium text-[#777E90] uppercase tracking-wider">
              {t.stepLabel}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocale(locale === 'ja' ? 'en' : 'ja')}
              className="h-7 px-2 text-xs font-medium gap-1 text-[#232323] border-[#E6E8EC]"
            >
              <GlobeIcon className="w-3.5 h-3.5 text-[#777E90]" />
              <span>{locale === 'ja' ? '日本語' : 'ENG'}</span>
            </Button>
          </div>

          {/* Main Content Area */}
          <div className="px-6 sm:px-8 py-6 flex-1 flex flex-col items-center justify-center text-center">
            {/* Minimal Circular Brand Logo */}
            <div className="w-14 h-14 rounded-full bg-[#18181B] text-white flex items-center justify-center text-xs font-semibold tracking-wider mb-5 shadow-xs">
              SCB
            </div>

            {/* Title & Subtitle */}
            <h1 className="text-[18px] sm:text-[19px] font-medium text-[#232323] tracking-tight">
              {t.title}
            </h1>
            <p className="text-xs text-[#777E90] mt-1.5 max-w-[280px] leading-relaxed">
              {t.subtitle}
            </p>

            {/* Email Form */}
            <form
              onSubmit={(e) => e.preventDefault()}
              className="w-full mt-7 text-left space-y-4"
            >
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
                <span className="block text-[11px] text-[#9CA3AF] mt-1.5">
                  {t.emailHelper}
                </span>
              </div>

              {/* Primary Action Button (Clean 6px radius, #36499B) */}
              <Button
                variant="default"
                className="w-full h-11 bg-[#36499B] hover:bg-[#2E3E84] text-white text-sm font-medium rounded-md shadow-xs"
                onClick={() => {}}
              >
                {t.verifyBtn}
              </Button>

              {/* Secondary Link Button */}
              <div className="text-center pt-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-[#36499B] hover:bg-[#E1EAF8] font-medium h-auto py-1"
                >
                  {t.alreadyAccount}
                </Button>
              </div>

              {/* Social Login Alternative (LINE) */}
              <div className="pt-3">
                <div className="relative flex items-center justify-center my-3">
                  <div className="border-t border-[#E6E8EC] w-full" />
                  <span className="bg-white px-2.5 text-[11px] text-[#9CA3AF] uppercase">
                    or
                  </span>
                </div>

                <Button
                  variant="outline"
                  className="w-full h-11 bg-white hover:bg-[#F9FAFB] border-[#D1D5DB] rounded-md text-xs font-medium text-[#232323] flex items-center justify-center gap-2 shadow-xs"
                >
                  <LineIcon className="w-4 h-4 text-[#06C755]" />
                  <span>{t.lineBtn}</span>
                </Button>
              </div>
            </form>
          </div>

          {/* Footer Terms */}
          <div className="py-4 border-t border-[#F3F4F6] text-center text-[11px] text-[#9CA3AF]">
            <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:underline">
              {t.terms}
            </a>
            <span className="mx-2">·</span>
            <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:underline">
              {t.privacy}
            </a>
          </div>
        </div>
      </div>
    </ScalablyUIProvider>
  )
}
export default FlowRegisterAccountFrame
