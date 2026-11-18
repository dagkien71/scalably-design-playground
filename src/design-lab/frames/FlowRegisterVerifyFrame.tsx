import React, { useState } from 'react'
import { ScalablyUIProvider } from '@scalably/ui'
import { ArrowLeft, Globe, AlertCircle } from 'lucide-react'
import { useLabLocale, type LabLocale } from '../labLocale'

type Locale = LabLocale

const I18N = {
  ja: {
    title: 'メールアドレスの認証',
    subtitle: 'アカウントが存在する場合、認証コードを送信しました',
    errorMsg: '入力されたコードが正しくありません。再度ご確認ください。',
    resendTimer: '再送信まで: 01:59',
    resendReady: '認証コードを再送信',
    backBtn: 'メールアドレスを変更する',
    expiresLabel: 'コードの有効期限: 59:59',
    stepLabel: 'ステップ 2 / 3',
    stateNormal: '通常状態 (Screen 3)',
    stateError: 'エラー状態 (Screen 4)'
  },
  en: {
    title: 'Verify Email',
    subtitle: "If this account exists, we've sent a request",
    errorMsg: 'The code you entered is incorrect. Please check again',
    resendTimer: 'Resend after: 01:59',
    resendReady: 'Resend Code',
    backBtn: 'Back to Edit Email',
    expiresLabel: 'Verification expires after: 59:59',
    stepLabel: 'Step 2 of 3',
    stateNormal: 'Normal State (Screen 3)',
    stateError: 'Error State (Screen 4)'
  }
}

export function FlowRegisterVerifyFrame() {
  const { locale, setLocale } = useLabLocale()
  const t = I18N[locale]

  const [hasError, setHasError] = useState(false)
  const [otp, setOtp] = useState(['2', '3', '5', '4', '2', '9'])

  return (
    <ScalablyUIProvider>
      <div className="w-full min-h-[820px] bg-[#F8FAFF] flex flex-col items-center justify-center p-4 sm:p-6 font-sans selection:bg-[#E1EAF8] selection:text-[#36499B]">
        {/* Lab Toolbar to test Screen 3 vs Screen 4 */}
        <div className="w-full max-w-[420px] mb-3 flex items-center justify-between text-xs text-[#777E90] px-1">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setHasError(false)}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                !hasError
                  ? 'bg-[#36499B] text-white shadow-xs'
                  : 'bg-white border border-[#E6E8EC] text-[#777E90]'
              }`}
            >
              {t.stateNormal}
            </button>
            <button
              type="button"
              onClick={() => setHasError(true)}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                hasError
                  ? 'bg-[#EA3540] text-white shadow-xs'
                  : 'bg-white border border-[#E6E8EC] text-[#777E90]'
              }`}
            >
              {t.stateError}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setLocale(locale === 'ja' ? 'en' : 'ja')}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#E6E8EC] bg-white text-[11px] text-[#232323]"
          >
            <Globe className="w-3 h-3 text-[#777E90]" />
            <span>{locale === 'ja' ? 'JA' : 'EN'}</span>
          </button>
        </div>

        {/* Mobile / Compact Artboard Card */}
        <div className="w-full max-w-[420px] bg-white rounded-lg border border-[#E6E8EC] shadow-xs overflow-hidden flex flex-col justify-between min-h-[580px]">
          {/* Top Bar */}
          <div className="px-5 pt-4 flex items-center justify-between text-xs text-[#777E90]">
            <span className="text-[11px] font-medium text-[#777E90] uppercase tracking-wider">
              {t.stepLabel}
            </span>
            <span className="text-[11px] text-[#9CA3AF]">alice@gmail.com</span>
          </div>

          {/* Main Content Area */}
          <div className="px-6 sm:px-8 py-8 flex-1 flex flex-col items-center justify-center text-center">
            {/* Title & Subtitle */}
            <h1 className="text-[18px] sm:text-[19px] font-medium text-[#232323] tracking-tight">
              {t.title}
            </h1>
            <p className="text-xs text-[#777E90] mt-1.5 max-w-[280px] leading-relaxed">
              {t.subtitle}
            </p>

            {/* 6 OTP Boxes (Clean 6px radius, border #D1D5DB, error state #EA3540) */}
            <div className="w-full mt-7 space-y-3">
              <div className="flex items-center justify-center gap-2 sm:gap-2.5">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => {
                      const next = [...otp]
                      next[idx] = e.target.value
                      setOtp(next)
                    }}
                    className={`w-11 sm:w-12 h-13 text-center text-lg font-medium rounded-md border text-[#232323] focus:outline-none transition-all font-mono bg-white shadow-xs ${
                      hasError
                        ? 'border-[#EA3540] focus:ring-1 focus:ring-[#EA3540]'
                        : 'border-[#D1D5DB] focus:border-[#36499B] focus:ring-1 focus:ring-[#36499B]'
                    }`}
                  />
                ))}
              </div>

              {/* Error Message banner from Screen 4 */}
              {hasError ? (
                <div className="text-[11px] text-[#EA3540] pt-1 flex items-center justify-center gap-1 animate-in fade-in duration-150">
                  <span>{t.errorMsg}</span>
                </div>
              ) : (
                <div className="h-4" />
              )}

              {/* Resend Action Button (Muted blue-gray button with 6px radius) */}
              <div className="pt-2 space-y-2.5">
                <button
                  type="button"
                  disabled
                  className="w-full h-11 bg-[#9AA8CE]/70 text-white text-xs font-medium rounded-md cursor-not-allowed transition-colors"
                >
                  {t.resendTimer}
                </button>

                {/* Back to Edit Email (Clean outline button with arrow icon) */}
                <button
                  type="button"
                  className="w-full h-11 bg-white hover:bg-[#F9FAFB] border border-[#D1D5DB] text-[#232323] text-xs font-medium rounded-md flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#232323]" />
                  <span>{t.backBtn}</span>
                </button>
              </div>

              {/* Verification expires countdown */}
              <div className="text-center pt-2">
                <span className="text-[11px] text-[#9CA3AF]">
                  {t.expiresLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Footer spacer */}
          <div className="py-2" />
        </div>
      </div>
    </ScalablyUIProvider>
  )
}
export default FlowRegisterVerifyFrame
