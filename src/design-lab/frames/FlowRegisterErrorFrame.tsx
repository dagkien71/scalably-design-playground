import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  OtpInput,
  ArrowLeftIcon,
  FlagEnIcon,
  FlagJaIcon
} from '@scalably/ui'
import { useLabLocale, type LabLocale } from '../labLocale'

type Locale = LabLocale

const I18N = {
  ja: {
    title: 'Verify Email',
    subtitle: 'アカウントが存在する場合、リクエストを送信しました',
    errorMsg: '入力されたコードが正しくありません。再度ご確認ください。',
    resendTimer: 'Resend after: 01:59',
    backBtn: 'Back to Edit Email',
    expiresLabel: 'Verification expires after: 59:59',
    badge: 'ステップ (4): コードエラー状態',
    langLabel: '日本語'
  },
  en: {
    title: 'Verify Email',
    subtitle: "If this account exists, we've sent a request",
    errorMsg: 'The code you entered is incorrect. Please check again',
    resendTimer: 'Resend after: 01:59',
    backBtn: 'Back to Edit Email',
    expiresLabel: 'Verification expires after: 59:59',
    badge: 'Step (4): Error State',
    langLabel: 'ENG'
  }
}

export function FlowRegisterErrorFrame() {
  const { locale, setLocale } = useLabLocale()
  const t = I18N[locale]

  const [otp, setOtp] = useState('235429')

  return (
    <ScalablyUIProvider>
      <div className="w-full min-h-[820px] bg-[#F8FAFF] flex flex-col items-center justify-center p-4 sm:p-6 font-sans selection:bg-[#E1EAF8] selection:text-[#36499B]">
        {/* Device Canvas Frame (390px mobile preset width) */}
        <div className="relative w-full max-w-[390px] min-h-[740px] bg-white rounded-xl border border-[#E6E8EC] shadow-sm flex flex-col justify-between overflow-hidden">
          
          {/* Top Header / Language Switcher */}
          <div className="w-full px-5 pt-5 flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#EA3540] bg-[#FEF2F2] px-2.5 py-1 rounded-full border border-[#FCA5A5]/40">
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
            
            {/* Title & Subtitle */}
            <h1 className="text-[20px] font-medium text-[#232323] tracking-tight">
              {t.title}
            </h1>
            <p className="text-[13px] text-[#777E90] mt-2 max-w-[280px] leading-relaxed">
              {t.subtitle}
            </p>

            {/* 6-digit OTP Code Input Container (With Incorrect Code State: 2 3 5 4 2 9) */}
            <div className="w-full mt-8 p-1.5 rounded-lg border border-[#EA3540]/30 bg-[#FEF2F2]/30">
              <div className="flex justify-center">
                <OtpInput
                  value={otp}
                  onChange={setOtp}
                  numInputs={6}
                  isInputNum
                  hasErrored
                  containerStyle="flex gap-2 justify-center"
                  inputStyle={{
                    width: '42px',
                    height: '46px',
                    fontSize: '16px',
                    fontWeight: 600,
                    borderRadius: '6px',
                    border: '1px solid #EA3540',
                    backgroundColor: '#FFFFFF',
                    color: '#232323',
                    textAlign: 'center',
                    outline: 'none',
                    transition: 'all 0.15s ease'
                  }}
                  focusStyle={{
                    borderColor: '#EA3540',
                    boxShadow: '0 0 0 1px #EA3540'
                  }}
                />
              </div>
            </div>

            {/* Error Message in Red */}
            <p className="text-[12px] font-medium text-[#EA3540] mt-3">
              {t.errorMsg}
            </p>

            {/* Flow Actions */}
            <div className="w-full mt-7 space-y-3">
              {/* Secondary Disabled Action Button: Resend timer */}
              <Button
                variant="secondary"
                disabled
                className="w-full h-11 bg-[#9CA3AF]/20 text-[#6B7280] cursor-not-allowed text-xs font-medium rounded-md shadow-2xs"
              >
                {t.resendTimer}
              </Button>

              {/* Outline Back Button: Back to Edit Email */}
              <Button
                variant="outline"
                className="w-full h-11 bg-white hover:bg-[#F9FAFB] border-[#D1D5DB] text-[#232323] text-xs font-medium rounded-md flex items-center justify-center gap-2 shadow-2xs"
                onClick={() => {}}
              >
                <ArrowLeftIcon className="w-4 h-4 text-[#777E90]" />
                <span>{t.backBtn}</span>
              </Button>
            </div>

            {/* Expiration Footnote */}
            <p className="text-[11px] text-[#777E90] mt-4 font-mono">
              {t.expiresLabel}
            </p>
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

export default FlowRegisterErrorFrame
