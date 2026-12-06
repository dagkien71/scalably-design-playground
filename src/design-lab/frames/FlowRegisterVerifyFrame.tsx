import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  OtpInput,
  ArrowLeftIcon
} from '@scalably/ui'
import { useLabLocale, type LabLocale } from '../labLocale'

const I18N = {
  ja: {
    title: 'Verify Email',
    subtitle: 'アカウントが存在する場合、リクエストを送信しました',
    resendTimer: 'Resend after: 01:59',
    backBtn: '戻る',
    expiresLabel: 'Verification expires after: 59:59',
    badge: 'コード入力',
    langLabel: '日本語',
    flowHint: '正しいコードを入力するとLINE公式アカウントへ自動遷移します'
  },
  en: {
    title: 'Verify Email',
    subtitle: "If this account exists, we've sent a request",
    resendTimer: 'Resend after: 01:59',
    backBtn: 'Back',
    expiresLabel: 'Verification expires after: 59:59',
    badge: 'Enter Code',
    langLabel: 'ENG',
    flowHint: 'Valid code immediately redirects to LINE Official Account'
  }
}

export function FlowRegisterVerifyFrame() {
  const { locale } = useLabLocale()
  const t = I18N[locale === "ja" ? "ja" : "en"]

  const [otp, setOtp] = useState('')

  return (
    <ScalablyUIProvider>
      <div className="w-full min-h-[820px] bg-[#F8FAFF] flex flex-col items-center justify-center p-4 sm:p-6 font-sans selection:bg-[#E1EAF8] selection:text-[#36499B]">
        {/* Device Canvas Frame (390px mobile preset width) */}
        <div className="relative w-full max-w-[390px] min-h-[740px] bg-white rounded-xl border border-[#E6E8EC] shadow-sm flex flex-col justify-between overflow-hidden">
          
          {/* Top — Back left (product habit); badge right */}
          <div className="w-full pl-3 pr-5 pt-5 flex items-center justify-between gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {}}
              className="inline-flex items-center gap-1 h-8 !px-0 !border-0 !border-transparent !shadow-none !ring-0 !bg-transparent hover:!bg-transparent hover:!border-transparent focus-visible:!ring-0 text-[14px] font-medium !text-[#232323] hover:!text-[#232323] shrink-0"
            >
              <ArrowLeftIcon className="w-4 h-4 text-[#232323]" />
              <span className="text-[#232323]">{t.backBtn}</span>
            </Button>
            <span className="text-[11px] font-medium text-[#777E90] bg-[#F8FAFF] px-2.5 py-1 rounded border border-[#E6E8EC]">
              {t.badge}
            </span>
          </div>

          {/* Centered Main Form Area */}
          <div className="px-6 sm:px-8 py-6 flex-1 flex flex-col items-center justify-center text-center">
            
            {/* Title & Subtitle */}
            <h1 className="text-[20px] font-medium text-[#232323] tracking-tight">
              {t.title}
            </h1>
            <p className="text-[13px] text-[#777E90] mt-2 max-w-[280px] leading-relaxed">
              {t.subtitle}
            </p>

            {/* 6-digit OTP Code Input Container (Highlighted with orange border box as in design reference) */}
            <div className="w-full mt-8 p-1.5 rounded-lg border-2 border-[#36499B]/30 bg-[#F8FAFF]/50">
              <div className="flex justify-center">
                <OtpInput
                  value={otp}
                  onChange={setOtp}
                  length={6}
                />
              </div>
            </div>

            <div className="w-full mt-7">
              <Button
                variant="secondary"
                disabled
                className="w-full h-11 bg-[#9CA3AF]/20 text-[#6B7280] cursor-not-allowed text-xs font-medium rounded-md shadow-2xs"
              >
                {t.resendTimer}
              </Button>
            </div>

            {/* Expiration Footnote */}
            <p className="text-[11px] text-[#777E90] mt-4 font-mono">
              {t.expiresLabel}
            </p>

            {/* Destination Hint (Matches user's note: Nếu code đúng thì dẫn về LINE Official) */}
            <div className="w-full mt-6 p-2.5 rounded-md bg-[#E1EAF8]/60 border border-[#36499B]/20 text-[11px] text-[#36499B] font-medium leading-relaxed text-center">
              {t.flowHint}
            </div>
          </div>

          {/* Bottom Space */}
          <div className="w-full py-4 text-center border-t border-[#E6E8EC] bg-[#F8FAFF]/50">
            <span className="text-[11px] text-[#777E90]">
              Scalably Secure Verification
            </span>
          </div>
        </div>
      </div>
    </ScalablyUIProvider>
  )
}

export default FlowRegisterVerifyFrame
