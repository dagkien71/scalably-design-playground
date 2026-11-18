import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button
} from '@scalably/ui'
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Check,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Info
} from 'lucide-react'
import { useLabLocale, type LabLocale } from '../labLocale'

type Locale = LabLocale

const I18N = {
  ja: {
    stepper: 'ステップ 1 / 3: アカウント情報の入力',
    heroTag: '新規メンバー登録',
    title: 'Scalably アカウントを作成',
    subtitle: 'コミュニティ限定パスの購入、特典の受取、Web3プロジェクトへの参加を始めましょう。',
    socialHeader: 'ソーシャルアカウントで登録',
    orDivider: 'またはメールアドレスで登録',
    nameLabel: 'ニックネーム / 表示名',
    namePlaceholder: '例: Kenji_Web3',
    emailLabel: 'メールアドレス',
    emailPlaceholder: 'name@example.com',
    passwordLabel: 'パスワード',
    passwordPlaceholder: '8文字以上の英数字記号',
    confirmPasswordLabel: 'パスワード (確認)',
    confirmPasswordPlaceholder: 'もう一度入力してください',
    pwRuleLength: '8文字以上',
    pwRuleNumber: '数字を含む',
    pwRuleSpecial: '記号を含む',
    termsAgree: 'Scalably の利用規約およびプライバシーポリシーに同意します',
    newsletterAgree: '最新のPerk Dropやコミュニティ限定イベントの通知を受け取る (任意)',
    nextBtn: '認証コードを送信する',
    loginPrompt: 'すでにアカウントをお持ちですか？',
    loginLink: 'ログインはこちら',
    errorRequired: 'すべての必須項目を入力してください',
    errorTerms: '利用規約への同意が必要です'
  },
  en: {
    stepper: 'Step 1 of 3: Account Credentials',
    heroTag: 'New Member Registration',
    title: 'Create Your Scalably Account',
    subtitle: 'Unlock community access, claim exclusive pass rewards, and participate in Web3 projects.',
    socialHeader: 'Fast sign up with social account',
    orDivider: 'Or sign up with email',
    nameLabel: 'Nickname / Display Name',
    namePlaceholder: 'e.g. Kenji_Web3',
    emailLabel: 'Email Address',
    emailPlaceholder: 'name@example.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'At least 8 characters with symbols',
    confirmPasswordLabel: 'Confirm Password',
    confirmPasswordPlaceholder: 'Re-enter your password',
    pwRuleLength: '8+ chars',
    pwRuleNumber: 'Include number',
    pwRuleSpecial: 'Include symbol',
    termsAgree: 'I agree to the Scalably Terms of Service and Privacy Policy',
    newsletterAgree: 'Send me updates on new Perk Drops and community events (Optional)',
    nextBtn: 'Send Verification Code',
    loginPrompt: 'Already have an account?',
    loginLink: 'Sign In here',
    errorRequired: 'Please fill in all required fields',
    errorTerms: 'You must agree to the Terms of Service'
  }
}

const SOCIAL = [
  { id: 'google', label: 'Google', tone: '#EA4335' },
  { id: 'apple', label: 'Apple', tone: '#111111' },
  { id: 'line', label: 'LINE', tone: '#06C755' },
  { id: 'discord', label: 'Discord', tone: '#5865F2' }
]

export function FlowRegisterAccountFrame() {
  const { locale } = useLabLocale()
  const t = I18N[locale]

  const [name, setName] = useState('Alex_Scalably')
  const [email, setEmail] = useState('alex.web3@example.com')
  const [password, setPassword] = useState('Scalably@2026')
  const [confirmPassword, setConfirmPassword] = useState('Scalably@2026')
  const [showPw, setShowPw] = useState(false)
  const [terms, setTerms] = useState(true)
  const [newsletter, setNewsletter] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const isLengthOk = password.length >= 8
  const hasNumber = /\d/.test(password)
  const hasSpecial = /[^A-Za-z0-9]/.test(password)

  return (
    <ScalablyUIProvider>
      <div className="w-full min-h-[960px] bg-[#F8FAFF] flex flex-col items-center justify-center p-4 sm:p-10 font-sans selection:bg-[#E1EAF8] selection:text-[#36499B]">
        {/* Main Card Container */}
        <div className="w-full max-w-[560px] bg-white rounded-2xl border border-[#E6E8EC] shadow-[0_12px_36px_rgba(3,7,18,0.06)] overflow-hidden">
          {/* Flow Stepper Header */}
          <div className="px-6 py-4 bg-[#F2F6FC]/80 border-b border-[#E6E8EC] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#36499B] text-white text-xs font-bold flex items-center justify-center shadow-xs">
                1
              </span>
              <span className="text-xs font-semibold text-[#36499B] tracking-wide">
                {t.stepper}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-7 h-1.5 rounded-full bg-[#36499B]" />
              <span className="w-4 h-1.5 rounded-full bg-[#E6E8EC]" />
              <span className="w-4 h-1.5 rounded-full bg-[#E6E8EC]" />
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Title Section */}
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E1EAF8] text-[#36499B] text-xs font-semibold uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5 text-[#2772F0]" />
                {t.heroTag}
              </div>
              <h1 className="text-2xl font-bold text-[#232323] tracking-tight">
                {t.title}
              </h1>
              <p className="text-sm text-[#777E90] mt-1 leading-relaxed">
                {t.subtitle}
              </p>
            </div>

            {/* Social Auth Grid */}
            <div className="space-y-3">
              <span className="text-xs font-medium text-[#777E90] block">
                {t.socialHeader}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SOCIAL.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="flex items-center justify-center gap-2 h-10 px-3 rounded-lg border border-[#E6E8EC] bg-white hover:bg-[#F8FAFF] hover:border-[#D1D5DB] transition-all text-xs font-medium text-[#232323] shadow-xs active:scale-[0.98]"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: s.tone }}
                    />
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="relative flex items-center justify-center my-2">
              <div className="border-t border-[#E6E8EC] w-full" />
              <span className="bg-white px-3 text-xs text-[#777E90] uppercase tracking-wider">
                {t.orDivider}
              </span>
            </div>

            {/* Registration Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setSubmitted(true)
              }}
              className="space-y-4"
            >
              {/* Display Name */}
              <div>
                <label className="block text-xs font-medium text-[#232323] mb-1.5">
                  {t.nameLabel} <span className="text-[#EA3540]">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#777E90] absolute left-3 top-3" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.namePlaceholder}
                    className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E6E8EC] text-sm text-[#232323] placeholder:text-[#B1B5C3] focus:outline-none focus:ring-2 focus:ring-[#36499B]/20 focus:border-[#36499B] transition-all"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-[#232323] mb-1.5">
                  {t.emailLabel} <span className="text-[#EA3540]">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#777E90] absolute left-3 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.emailPlaceholder}
                    className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E6E8EC] text-sm text-[#232323] placeholder:text-[#B1B5C3] focus:outline-none focus:ring-2 focus:ring-[#36499B]/20 focus:border-[#36499B] transition-all"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-medium text-[#232323] mb-1.5">
                  {t.passwordLabel} <span className="text-[#EA3540]">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#777E90] absolute left-3 top-3" />
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.passwordPlaceholder}
                    className="w-full h-10 pl-9 pr-10 rounded-lg border border-[#E6E8EC] text-sm text-[#232323] placeholder:text-[#B1B5C3] focus:outline-none focus:ring-2 focus:ring-[#36499B]/20 focus:border-[#36499B] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-3 text-[#777E90] hover:text-[#232323] transition-colors"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password strength tags */}
                <div className="flex items-center gap-2 mt-2 text-[11px]">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded ${
                      isLengthOk
                        ? 'bg-[#EAF8F0] text-[#22BC4D] font-medium'
                        : 'bg-[#F4F5F7] text-[#777E90]'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    {t.pwRuleLength}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded ${
                      hasNumber
                        ? 'bg-[#EAF8F0] text-[#22BC4D] font-medium'
                        : 'bg-[#F4F5F7] text-[#777E90]'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    {t.pwRuleNumber}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded ${
                      hasSpecial
                        ? 'bg-[#EAF8F0] text-[#22BC4D] font-medium'
                        : 'bg-[#F4F5F7] text-[#777E90]'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    {t.pwRuleSpecial}
                  </span>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-medium text-[#232323] mb-1.5">
                  {t.confirmPasswordLabel} <span className="text-[#EA3540]">*</span>
                </label>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 text-[#777E90] absolute left-3 top-3" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t.confirmPasswordPlaceholder}
                    className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E6E8EC] text-sm text-[#232323] placeholder:text-[#B1B5C3] focus:outline-none focus:ring-2 focus:ring-[#36499B]/20 focus:border-[#36499B] transition-all"
                  />
                </div>
              </div>

              {/* Checkboxes */}
              <div className="pt-2 space-y-2.5">
                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#232323] leading-relaxed select-none">
                  <input
                    type="checkbox"
                    checked={terms}
                    onChange={(e) => setTerms(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-[#E6E8EC] text-[#36499B] focus:ring-[#36499B]"
                  />
                  <span>{t.termsAgree}</span>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#777E90] leading-relaxed select-none">
                  <input
                    type="checkbox"
                    checked={newsletter}
                    onChange={(e) => setNewsletter(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-[#E6E8EC] text-[#36499B] focus:ring-[#36499B]"
                  />
                  <span>{t.newsletterAgree}</span>
                </label>
              </div>

              {/* Action Button */}
              <div className="pt-3">
                <Button
                  variant="default"
                  type="submit"
                  className="w-full h-11 bg-[#36499B] hover:bg-[#2E3E84] text-white font-medium text-sm rounded-xl shadow-xs flex items-center justify-center gap-2 group"
                >
                  <span>{t.nextBtn}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Button>
              </div>
            </form>

            {/* Footer Sign-in Link */}
            <div className="pt-2 text-center text-xs text-[#777E90]">
              <span>{t.loginPrompt} </span>
              <a
                href="#login"
                onClick={(e) => e.preventDefault()}
                className="text-[#36499B] font-semibold hover:underline"
              >
                {t.loginLink}
              </a>
            </div>
          </div>
        </div>
      </div>
    </ScalablyUIProvider>
  )
}
export default FlowRegisterAccountFrame
