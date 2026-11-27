import React, { useMemo, useState } from 'react'
import {
  Alert,
  Button,
  CheckBox,
  CheckIcon,
  DiscordIcon,
  FlagEnIcon,
  FlagJaIcon,
  GoogleIcon,
  Input,
  LineIcon,
  LoadingSpinner,
  Logo,
  PasswordInput,
  ScalablyUIProvider,
  ShieldLockIcon
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { LabModal } from '../labPortal'

const COPY = {
  en: {
    title: 'Create your Scalably account',
    subtitle: 'Join communities, claim digital passes, and manage your member workspace.',
    sideHeadline: 'Start Managing Japanese & Global Member Communities',
    sideDesc:
      'Create one Scalably ID to claim event passes, check in effortlessly, and access partner workspaces.',
    bullet1: 'One account across LINE, Google, Apple, Discord, and email login',
    bullet2: 'Instant digital pass wallet and QR check-in verification',
    bullet3: 'Bilingual Japanese & English member portal experience',
    nameLabel: 'Full name',
    namePlaceholder: 'Taro Yamada',
    emailLabel: 'Email address',
    emailPlaceholder: 'name@company.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Minimum 8 characters',
    confirmPasswordLabel: 'Confirm password',
    confirmPasswordPlaceholder: 'Re-enter your password',
    passwordStrengthLabel: 'Password strength',
    strengthWeak: 'Too short (min 8 chars)',
    strengthMedium: 'Good — add numbers or symbols',
    strengthStrong: 'Strong password',
    agreePrefix: 'I agree to the',
    termsLink: 'Terms & Privacy Policy',
    submitBtn: 'Create Account',
    submittingBtn: 'Creating account...',
    orDivider: 'Or sign up with',
    hasAccount: 'Already have an account?',
    loginLink: 'Sign in',
    requiredErr: 'Please complete all required registration fields.',
    invalidEmailErr: 'Please enter a valid email address.',
    shortPasswordErr: 'Password must be at least 8 characters long.',
    mismatchPasswordErr: 'Passwords do not match. Please verify both fields.',
    termsErr: 'Please agree to the Terms & Privacy Policy before continuing.',
    successMsg: 'Account created cleanly! Verification link sent (interactive demo ready).',
    socialMsg: (provider: string) => `Connected ${provider} sign-up flow (demo).`,
    termsTitle: 'Scalably Terms of Service & Privacy Policy',
    termsDesc: 'Summary of account security, pass ownership, and data handling.',
    termsBody1:
      'Your Scalably account stores only verified profile details required for membership authentication, event pass issuance, and community permissions.',
    termsBody2:
      'Social sign-in providers (LINE, Google, Apple, Discord) are connected over encrypted OAuth2 tokens and can be unlinked anytime in Member Settings.',
    termsAgreeBtn: 'Agree & Close',
    termsCancelBtn: 'Close'
  },
  ja: {
    title: 'Scalably アカウント登録',
    subtitle: 'コミュニティ参加・デジタルパス受取・メンバー管理を始めましょう。',
    sideHeadline: '日本・グローバルコミュニティ向けの統合アカウント',
    sideDesc:
      '1つの Scalably ID でイベントパス受取、現地チェックイン、パートナー管理画面へアクセスできます。',
    bullet1: 'LINE / Google / Apple / Discord とメール登録の統合認証に対応',
    bullet2: 'デジタルパス発行とスムーズな QR チェックイン連携',
    bullet3: '日本語・英語の二言語切替と権限管理に標準対応',
    nameLabel: 'お名前',
    namePlaceholder: '山田 太郎',
    emailLabel: 'メールアドレス',
    emailPlaceholder: 'name@company.com',
    passwordLabel: 'パスワード',
    passwordPlaceholder: '8文字以上で入力',
    confirmPasswordLabel: 'パスワード（確認用）',
    confirmPasswordPlaceholder: 'パスワードを再入力',
    passwordStrengthLabel: 'パスワード強度',
    strengthWeak: '8文字以上で入力してください',
    strengthMedium: '標準（英数字・記号の組み合わせ推奨）',
    strengthStrong: '安全なパスワードです',
    agreePrefix: '利用規約・プライバシーポリシーに',
    termsLink: '同意内容を確認',
    submitBtn: 'アカウントを作成',
    submittingBtn: '登録処理中...',
    orDivider: 'または外部アカウントで登録',
    hasAccount: 'すでにアカウントをお持ちですか？',
    loginLink: 'ログイン',
    requiredErr: '必須項目をすべて入力してください。',
    invalidEmailErr: '有効なメールアドレス形式で入力してください。',
    shortPasswordErr: 'パスワードは8文字以上で入力してください。',
    mismatchPasswordErr: '確認用パスワードが一致しません。',
    termsErr: '利用規約・プライバシーポリシーへの同意が必要です。',
    successMsg: 'アカウントを作成しました。確認メールを送信しました（インタラクティブデモ）。',
    socialMsg: (provider: string) => `${provider} での新規登録フローを開始しました（デモ）。`,
    termsTitle: '利用規約およびプライバシーポリシー',
    termsDesc: 'アカウント認証、デジタルパス管理、個人情報保護の概要です。',
    termsBody1:
      'Scalably アカウントでは、メンバー認証・イベントパス発行・コミュニティ権限管理に必要な最小限のプロフィール情報のみを安全に管理します。',
    termsBody2:
      'LINE・Google・Apple・Discord 連携は暗号化された OAuth2 で保護され、設定画面からいつでも連携解除できます。',
    termsAgreeBtn: '同意して閉じる',
    termsCancelBtn: '閉じる'
  }
} as const

export default function RegisterScalablyFrame() {
  const { containerRef, isMobile, isTablet, isDesktop } = useArtboardDevice(1280)
  const { locale: globalLocale } = useLabLocale()
  const [lang, setLang] = useState<'en' | 'ja'>(globalLocale === 'ja' ? 'ja' : 'en')

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [agreeTerms, setAgreeTerms] = useState(true)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [termsModalOpen, setTermsModalOpen] = useState(false)

  const t = COPY[lang]

  const passwordStrength = useMemo(() => {
    if (!password) return 0
    if (password.length < 8) return 1
    const hasMixed = /[A-Z]/.test(password) && /[0-9]/.test(password)
    const hasSymbol = /[^A-Za-z0-9]/.test(password)
    if (password.length >= 10 && (hasMixed || hasSymbol)) return 3
    return 2
  }, [password])

  const handleAgreeChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const checked =
      typeof (e as unknown) === 'boolean'
        ? (e as unknown as boolean)
        : Boolean(e?.target?.checked)
    setAgreeTerms(checked)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return
    setErrorMsg('')
    setSuccessMsg('')

    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      setErrorMsg(t.requiredErr)
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg(t.invalidEmailErr)
      return
    }
    if (password.length < 8) {
      setErrorMsg(t.shortPasswordErr)
      return
    }
    if (password !== confirmPassword) {
      setErrorMsg(t.mismatchPasswordErr)
      return
    }
    if (!agreeTerms) {
      setErrorMsg(t.termsErr)
      return
    }

    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      setSuccessMsg(t.successMsg)
    }, 750)
  }

  const handleSocialRegister = (provider: string) => {
    setErrorMsg('')
    setSuccessMsg(t.socialMsg(provider))
  }

  const langSwitcher = (
    <Button
      variant="outline"
      size="sm"
      type="button"
      onClick={() => setLang((prev) => (prev === 'en' ? 'ja' : 'en'))}
      className={`!rounded-md !border-[#E6E8EC] !bg-white hover:!bg-[#F8FAFF] !text-[#232323] ${
        isMobile ? '!min-h-[42px] !px-2.5' : '!min-h-[34px] !px-3'
      } text-[12px] font-medium gap-1.5 shrink-0`}
    >
      {lang === 'en' ? (
        <FlagEnIcon className="w-4 h-4 shrink-0" />
      ) : (
        <FlagJaIcon className="w-4 h-4 shrink-0" />
      )}
      <span>{lang === 'en' ? 'EN' : '日本語'}</span>
    </Button>
  )

  const strengthLabel =
    passwordStrength === 1
      ? t.strengthWeak
      : passwordStrength === 2
        ? t.strengthMedium
        : t.strengthStrong

  const strengthColor =
    passwordStrength === 1
      ? 'text-[#EA3540]'
      : passwordStrength === 2
        ? 'text-[#2772F0]'
        : 'text-[#22BC4D]'

  const formContent = (
    <div className="flex flex-col gap-3.5 w-full min-w-0">
      <div className="flex items-start justify-between gap-3 min-w-0">
        <div className="min-w-0 flex-1">
          {!isDesktop ? (
            <div className="mb-2.5">
              <Logo variant="app" className={isMobile ? 'h-6' : 'h-7'} />
            </div>
          ) : null}
          <h1
            className={`${
              isMobile ? 'text-[18px]' : 'text-[20px]'
            } font-medium text-[#232323] leading-snug break-words`}
          >
            {t.title}
          </h1>
          <p className="text-[12px] text-[#777E90] mt-1 leading-snug break-words">
            {t.subtitle}
          </p>
        </div>
        {langSwitcher}
      </div>

      {errorMsg ? <Alert status="error" title="Notice" description={errorMsg} /> : null}
      {successMsg ? <Alert status="success" title="Success" description={successMsg} /> : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 w-full min-w-0">
        <div className="flex flex-col gap-1.5 min-w-0">
          <label className="text-[12px] font-medium text-[#232323]">
            {t.nameLabel} <span className="text-[#EA3540]">*</span>
          </label>
          <Input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={t.namePlaceholder}
            autoComplete="name"
            className="!rounded-md !border-[#E6E8EC] !min-h-[40px] text-[13px]"
          />
        </div>

        <div className="flex flex-col gap-1.5 min-w-0">
          <label className="text-[12px] font-medium text-[#232323]">
            {t.emailLabel} <span className="text-[#EA3540]">*</span>
          </label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.emailPlaceholder}
            autoComplete="email"
            className="!rounded-md !border-[#E6E8EC] !min-h-[40px] text-[13px]"
          />
        </div>

        <div className="flex flex-col gap-1.5 min-w-0">
          <label className="text-[12px] font-medium text-[#232323]">
            {t.passwordLabel} <span className="text-[#EA3540]">*</span>
          </label>
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.passwordPlaceholder}
            autoComplete="new-password"
            className="!rounded-md !border-[#E6E8EC] !min-h-[40px] text-[13px]"
          />
          {password.length > 0 ? (
            <div className="flex items-center justify-between gap-2 pt-0.5 min-w-0">
              <div className="flex items-center gap-1 flex-1 min-w-0">
                <span
                  className={`h-1 flex-1 rounded ${
                    passwordStrength >= 1
                      ? passwordStrength === 1
                        ? 'bg-[#EA3540]'
                        : passwordStrength === 2
                          ? 'bg-[#2772F0]'
                          : 'bg-[#22BC4D]'
                      : 'bg-[#E6E8EC]'
                  }`}
                />
                <span
                  className={`h-1 flex-1 rounded ${
                    passwordStrength >= 2
                      ? passwordStrength === 2
                        ? 'bg-[#2772F0]'
                        : 'bg-[#22BC4D]'
                      : 'bg-[#E6E8EC]'
                  }`}
                />
                <span
                  className={`h-1 flex-1 rounded ${
                    passwordStrength >= 3 ? 'bg-[#22BC4D]' : 'bg-[#E6E8EC]'
                  }`}
                />
              </div>
              <span className={`text-[11px] font-medium shrink-0 ${strengthColor}`}>
                {strengthLabel}
              </span>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5 min-w-0">
          <label className="text-[12px] font-medium text-[#232323]">
            {t.confirmPasswordLabel} <span className="text-[#EA3540]">*</span>
          </label>
          <PasswordInput
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder={t.confirmPasswordPlaceholder}
            autoComplete="new-password"
            className="!rounded-md !border-[#E6E8EC] !min-h-[40px] text-[13px]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 min-w-0">
          <div className="min-w-0">
            <CheckBox
              checked={agreeTerms}
              onChange={handleAgreeChange}
              label={t.agreePrefix}
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={() => setTermsModalOpen(true)}
            className={`!border-0 !bg-transparent hover:!bg-transparent !shadow-none !px-1 ${
              isMobile ? '!min-h-[42px]' : '!min-h-[32px]'
            } text-[12px] font-medium !text-[#2772F0] hover:underline shrink-0`}
          >
            {t.termsLink}
          </Button>
        </div>

        <Button
          type="submit"
          variant="default"
          disabled={loading}
          className="!w-full !min-h-[44px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-md text-[13px] font-medium gap-2 mt-0.5"
        >
          {loading ? (
            <>
              <LoadingSpinner size={16} initialDelay={0} />
              <span>{t.submittingBtn}</span>
            </>
          ) : (
            <span>{t.submitBtn}</span>
          )}
        </Button>
      </form>

      <div className="flex items-center gap-3 my-0.5">
        <div className="flex-1 h-px bg-[#E6E8EC]" />
        <span className="text-[11px] text-[#777E90] shrink-0">{t.orDivider}</span>
        <div className="flex-1 h-px bg-[#E6E8EC]" />
      </div>

      <div className="grid grid-cols-2 gap-2 w-full min-w-0">
        <Button
          variant="outline"
          size="sm"
          type="button"
          onClick={() => handleSocialRegister('LINE')}
          className={`!w-full ${
            isMobile ? '!min-h-[42px]' : '!min-h-[40px]'
          } !rounded-md !border-[#E6E8EC] !bg-white hover:!bg-[#F8FAFF] !text-[#232323] text-[12px] font-medium gap-2`}
        >
          <LineIcon className="w-4 h-4 text-[#22BC4D] shrink-0" />
          <span>LINE</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          type="button"
          onClick={() => handleSocialRegister('Google')}
          className={`!w-full ${
            isMobile ? '!min-h-[42px]' : '!min-h-[40px]'
          } !rounded-md !border-[#E6E8EC] !bg-white hover:!bg-[#F8FAFF] !text-[#232323] text-[12px] font-medium gap-2`}
        >
          <GoogleIcon className="w-4 h-4 shrink-0" />
          <span>Google</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          type="button"
          onClick={() => handleSocialRegister('Apple')}
          className={`!w-full ${
            isMobile ? '!min-h-[42px]' : '!min-h-[40px]'
          } !rounded-md !border-[#E6E8EC] !bg-white hover:!bg-[#F8FAFF] !text-[#232323] text-[12px] font-medium gap-2`}
        >
          <svg viewBox="0 0 170 170" aria-hidden="true" className="w-4 h-4 fill-[#232323] shrink-0">
            <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.7-3.04-7.58-7.71-11.65-14-4.88-7.5-8.87-16.14-11.97-25.91-3.1-9.78-4.65-19.34-4.65-28.69 0-14.12 3.69-25.54 11.08-34.27 7.39-8.72 16.51-13.16 27.36-13.31 4.58 0 9.78 1.25 15.6 3.76 5.82 2.5 9.78 3.82 11.88 3.93 1.91-.22 5.98-1.57 12.2-4.04 6.23-2.47 11.51-3.6 15.86-3.4 11.45.65 20.67 4.78 27.67 12.4-10.02 6.1-15 14.5-14.93 25.19.11 8.48 3.32 15.67 9.63 21.57 6.31 5.9 13.88 9.3 22.7 10.2-2.17 6.3-4.67 12.5-7.51 18.6zM119.22 31.84c0-7.39 2.61-14.24 7.83-20.55 5.22-6.31 11.63-10.29 19.23-11.95.87 7.07-1.31 14.02-6.53 20.85-5.22 6.84-11.88 10.74-19.98 11.71-.11-.06-.55-.06-.55-.06z" />
          </svg>
          <span>Apple</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          type="button"
          onClick={() => handleSocialRegister('Discord')}
          className={`!w-full ${
            isMobile ? '!min-h-[42px]' : '!min-h-[40px]'
          } !rounded-md !border-[#E6E8EC] !bg-white hover:!bg-[#F8FAFF] !text-[#232323] text-[12px] font-medium gap-2`}
        >
          <DiscordIcon className="w-4 h-4 text-[#36499B] shrink-0" />
          <span>Discord</span>
        </Button>
      </div>

      <div className="pt-2 border-t border-[#E6E8EC] flex flex-wrap items-center justify-center gap-1.5 text-[12px] text-[#777E90]">
        <span>{t.hasAccount}</span>
        <Button
          variant="outline"
          size="sm"
          type="button"
          onClick={() => navigateLabFlow('login-scalably', { focus: true })}
          className={`!border-0 !bg-transparent hover:!bg-transparent !shadow-none !px-1 ${
            isMobile ? '!min-h-[42px]' : '!min-h-[32px]'
          } text-[12px] font-medium !text-[#2772F0] hover:underline`}
        >
          {t.loginLink}
        </Button>
      </div>
    </div>
  )

  return (
    <div
      ref={containerRef}
      className={`w-full ${
        isMobile ? '' : 'min-h-screen'
      } bg-[#F8FAFF] text-[#232323] font-['Poppins','Noto_Sans_JP',sans-serif]`}
    >
      <ScalablyUIProvider>
        {isDesktop ? (
          <div className="min-h-screen w-full grid grid-cols-12 bg-[#F8FAFF]">
            <aside className="col-span-5 bg-white border-r border-[#E6E8EC] p-8 flex flex-col justify-between min-w-0">
              <div className="flex flex-col gap-8">
                <Logo variant="app" className="h-8 w-fit" />

                <div className="flex flex-col gap-3">
                  <div className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#36499B]">
                    <ShieldLockIcon className="w-4 h-4 shrink-0" />
                    <span>Scalably Membership Portal</span>
                  </div>
                  <h2 className="text-[22px] font-medium text-[#232323] leading-snug">
                    {t.sideHeadline}
                  </h2>
                  <p className="text-[13px] text-[#777E90] leading-relaxed">{t.sideDesc}</p>
                </div>

                <div className="flex flex-col gap-3 pt-2 border-t border-[#E6E8EC]">
                  {[t.bullet1, t.bullet2, t.bullet3].map((item) => (
                    <div key={item} className="flex items-start gap-2.5 text-[13px] text-[#232323]">
                      <span className="w-5 h-5 rounded bg-[#EAF8EF] text-[#22BC4D] flex items-center justify-center shrink-0 mt-0.5">
                        <CheckIcon className="w-3.5 h-3.5" />
                      </span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-[11px] text-[#777E90]">
                © Scalably Inc. · Secure OAuth2 &amp; Digital Pass Infrastructure
              </div>
            </aside>

            <main className="col-span-7 flex items-center justify-center p-8 min-w-0">
              <div className="w-full max-w-md bg-white border border-[#E6E8EC] rounded-lg p-6">
                {formContent}
              </div>
            </main>
          </div>
        ) : isTablet ? (
          <main className="min-h-screen w-full flex items-center justify-center p-6 bg-[#F8FAFF]">
            <div className="w-full max-w-md bg-white border border-[#E6E8EC] rounded-lg p-6">
              {formContent}
            </div>
          </main>
        ) : (
          <main className="w-full px-2 py-2.5 bg-[#F8FAFF]">
            <div className="w-full bg-white border border-[#E6E8EC] rounded-lg px-3 py-3">
              {formContent}
            </div>
          </main>
        )}

        <LabModal
          isOpen={termsModalOpen}
          onClose={() => setTermsModalOpen(false)}
          size="sm"
          title={t.termsTitle}
          description={t.termsDesc}
        >
          <div className="flex flex-col gap-3 text-[12px] text-[#232323] leading-relaxed">
            <p className="text-[#777E90]">{t.termsBody1}</p>
            <p className="text-[#777E90]">{t.termsBody2}</p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E6E8EC]">
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={() => setTermsModalOpen(false)}
                className="!rounded-md !border-[#E6E8EC] !min-h-[36px]"
              >
                {t.termsCancelBtn}
              </Button>
              <Button
                variant="default"
                size="sm"
                type="button"
                onClick={() => {
                  setAgreeTerms(true)
                  setTermsModalOpen(false)
                }}
                className="!rounded-md !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !min-h-[36px]"
              >
                {t.termsAgreeBtn}
              </Button>
            </div>
          </div>
        </LabModal>
      </ScalablyUIProvider>
    </div>
  )
}

