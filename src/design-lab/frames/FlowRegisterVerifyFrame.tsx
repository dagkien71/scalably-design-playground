import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  OtpInput,
  ArrowLeftIcon,
  GlobeIcon
} from '@scalably/ui'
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
  const [otp, setOtp] = useState('235429')

  return (
    <ScalablyUIProvider>
      <div className="w-full min-h-[820px] bg-[#F8FAFF] flex flex-col items-center justify-center p-4 sm:p-6 font-sans selection:bg-[#E1EAF8] selection:text-[#36499B]">
        {/* Lab Toolbar to test Screen 3 vs Screen 4 */}
        <div className="w-full max-w-[420px] mb-3 flex items-center justify-between text-xs text-[#777E90] px-1">
          <div className="flex items-center gap-1.5">
            <Button
              variant={!hasError ? 'default' : 'outline'}
              size="sm"
              onClick={() => setHasError(false)}
              className="h-6 px-2 text-[11px] font-medium"
            >
              {t.stateNormal}
            </Button>
            <Button
              variant={hasError ? 'destructive' : 'outline'}
              size="sm"
              onClick={() => setHasError(true)}
              className="h-6 px-2 text-[11px] font-medium"
            >
              {t.stateError}
            </Button>
          </div>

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

            {/* Scalably OtpInput Component */}
            <div className="w-full mt-7 space-y-3">
              <div className="flex items-center justify-center">
                <OtpInput
                  length={6}
                  value={otp}
                  onChange={setOtp}
                  variant="inline"
                  size="md"
                  status={hasError ? 'error' : 'idle'}
                  separatorIndex={false}
                />
              </div>

              {/* Error Message banner from Screen 4 */}
              {hasError ? (
                <div className="text-[11px] text-[#EA3540] pt-1 flex items-center justify-center gap-1 animate-in fade-in duration-150">
                  <span>{t.errorMsg}</span>
                </div>
              ) : (
                <div className="h-4" />
              )}

              {/* Resend Action Button */}
              <div className="pt-2 space-y-2.5">
                <Button
                  variant="secondary"
                  disabled
                  className="w-full h-11 bg-[#9AA8CE]/70 text-white text-xs font-medium rounded-md cursor-not-allowed"
                >
                  {t.resendTimer}
                </Button>

                {/* Back to Edit Email (Clean outline button with arrow icon) */}
                <Button
                  variant="outline"
                  className="w-full h-11 bg-white hover:bg-[#F9FAFB] border-[#D1D5DB] text-[#232323] text-xs font-medium rounded-md flex items-center justify-center gap-2 shadow-xs"
                >
                  <ArrowLeftIcon className="w-3.5 h-3.5 text-[#232323]" />
                  <span>{t.backBtn}</span>
                </Button>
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
