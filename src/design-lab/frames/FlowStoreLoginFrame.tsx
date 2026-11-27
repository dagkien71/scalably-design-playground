import React, { useState } from 'react'
import {
  Alert,
  ArrowRightIcon,
  Button,
  CheckBox,
  CheckIcon,
  DiscordIcon,
  GoogleIcon,
  Input,
  LineIcon,
  Logo,
  PasswordInput
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { useStoreJourneyState } from '../storeJourneyState'

export default function FlowStoreLoginFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, update } = useStoreJourneyState()

  const [email, setEmail] = useState(state.userEmail || 'kenji.sato@scalably.com')
  const [password, setPassword] = useState('scalably-pass-2026')
  const [rememberMe, setRememberMe] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const submitLogin = (provider: 'email' | 'line' | 'google' | 'discord') => {
    setErrorMsg(null)
    if (provider === 'email') {
      const cleanEmail = email.trim()
      if (!cleanEmail || !cleanEmail.includes('@')) {
        setErrorMsg(
          isJa
            ? '有効なメールアドレスを入力してください。'
            : 'Please enter a valid email address.'
        )
        return
      }
      if (!password.trim()) {
        setErrorMsg(
          isJa ? 'パスワードを入力してください。' : 'Please enter your password.'
        )
        return
      }
    }

    setLoading(true)
    const derivedName =
      provider === 'email'
        ? email
            .split('@')[0]
            .split('.')
            .map((p) => (p ? p[0].toUpperCase() + p.slice(1) : ''))
            .join(' ') || 'Kenji Sato'
        : 'Kenji Sato'

    window.setTimeout(() => {
      update((prev) => ({
        ...prev,
        isLoggedIn: true,
        authProvider: provider,
        userEmail: email.trim() || prev.userEmail,
        userName: derivedName
      }))
      setLoading(false)
      navigateLabFlow('flow-store-catalog')
    }, 320)
  }

  const formContent = (
    <div className="space-y-4 min-w-0">
      {/* Brand Logo */}
      <div className={isMobile ? 'flex justify-center' : 'flex justify-start'}>
        <Logo variant="app" className="h-6 w-auto" />
      </div>

      {/* Title & Subtitle */}
      <div className={isMobile ? 'text-center space-y-1' : 'space-y-1'}>
        <h1
          className={`font-medium tracking-tight text-[#232323] ${
            isMobile ? 'text-[18px]' : 'text-[20px]'
          }`}
        >
          {isJa ? 'Lumaris ストアへログイン' : 'Sign in to Lumaris Store'}
        </h1>
        <p className="text-[12px] text-[#777E90]">
          {isJa
            ? '会員限定価格での購入・注文履歴の確認ができます。'
            : 'Access member-only pricing, coffee drops, and exclusive studio gear.'}
        </p>
      </div>

      {errorMsg && (
        <Alert status="error" variant="soft" size="sm">
          {errorMsg}
        </Alert>
      )}

      {/* Auth Fields */}
      <div className="space-y-3">
        <div>
          <label className="block text-[12px] font-medium text-[#232323] mb-1">
            {isJa ? 'メールアドレス' : 'Email address'}
          </label>
          <Input
            type="email"
            size="md"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@scalably.com"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-[12px] font-medium text-[#232323]">
              {isJa ? 'パスワード' : 'Password'}
            </label>
            <Button
              variant="text"
              size="sm"
              onClick={() =>
                setErrorMsg(
                  isJa
                    ? 'デモ用パスワードは入力済みです。そのままログインできます。'
                    : 'Demo credentials are pre-filled. Click Sign in to enter Store.'
                )
              }
              className="!h-auto !p-0 !border-0 text-[11px] font-normal text-[#2772F0] hover:underline"
            >
              {isJa ? 'パスワードをお忘れですか？' : 'Forgot password?'}
            </Button>
          </div>
          <PasswordInput
            size="md"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <CheckBox
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.target.checked)}
          label={isJa ? 'ログイン状態を保持する' : 'Keep me signed in for 30 days'}
        />
      </div>

      {/* Primary CTA */}
      <Button
        variant="default"
        loading={loading}
        onClick={() => submitLogin('email')}
        rightIcon={<ArrowRightIcon className="w-4 h-4 text-white" />}
        style={{ minHeight: 40 }}
        className="w-full !h-10 !bg-[#36499B] hover:!bg-[#2E3E84] !text-white rounded-md text-[13px] font-medium"
      >
        {isJa ? 'ストアへ入る' : 'Sign in & Enter Store'}
      </Button>

      {/* Social Divider */}
      <div className="flex items-center gap-2.5 py-0.5">
        <div className="h-px flex-1 bg-[#E6E8EC]" />
        <span className="text-[11px] text-[#777E90] uppercase">
          {isJa ? 'または' : 'or'}
        </span>
        <div className="h-px flex-1 bg-[#E6E8EC]" />
      </div>

      {/* Social Logins */}
      <div className="space-y-2">
        <Button
          variant="outline"
          onClick={() => submitLogin('line')}
          leftIcon={<LineIcon className="w-4 h-4 text-[#06C755]" />}
          style={{ minHeight: 38 }}
          className="w-full !h-9.5 rounded-md border-[#E6E8EC] text-[#232323] text-[13px] font-normal"
        >
          {isJa ? 'LINE でログイン' : 'Continue with LINE'}
        </Button>

        <div className={isMobile ? 'grid grid-cols-1 gap-2' : 'grid grid-cols-2 gap-2'}>
          <Button
            variant="outline"
            onClick={() => submitLogin('google')}
            leftIcon={<GoogleIcon className="w-4 h-4" />}
            style={{ minHeight: 38 }}
            className="w-full !h-9.5 rounded-md border-[#E6E8EC] text-[#232323] text-[12px] font-normal"
          >
            Google
          </Button>
          <Button
            variant="outline"
            onClick={() => submitLogin('discord')}
            leftIcon={<DiscordIcon className="w-4 h-4 text-[#5865F2]" />}
            style={{ minHeight: 38 }}
            className="w-full !h-9.5 rounded-md border-[#E6E8EC] text-[#232323] text-[12px] font-normal"
          >
            Discord
          </Button>
        </div>
      </div>

      <p className="text-[11px] text-[#777E90] text-center pt-1">
        {isJa
          ? '続行することで、Scalably 利用規約・プライバシーポリシーに同意したものとみなされます。'
          : 'Protected by Scalably Member Auth · Terms & Privacy apply.'}
      </p>
    </div>
  )

  return (
    <div
      ref={containerRef}
      className={`w-full max-w-full min-w-0 min-h-screen bg-[#F8FAFF] text-[#232323] flex items-center justify-center ${
        isMobile ? 'px-2 py-3' : isTablet ? 'px-4 py-6' : 'px-6 py-10'
      }`}
      style={{ fontFamily: 'Poppins, "Noto Sans JP", sans-serif' }}
    >
      {isMobile ? (
        <div className="w-full bg-white border border-[#E6E8EC] rounded-lg px-2.5 py-4 shadow-xs">
          {formContent}
        </div>
      ) : (
        <div className="w-full max-w-4xl bg-white border border-[#E6E8EC] rounded-lg shadow-xs overflow-hidden grid grid-cols-12">
          {/* Minimal Member Benefit Side Panel (Desktop/Tablet only) */}
          <div className="col-span-5 bg-[#F2F6FC] border-r border-[#E6E8EC] p-6 flex flex-col justify-between min-w-0">
            <div className="space-y-4">
              <span className="inline-block px-2 py-0.5 rounded bg-[#E1EAF8] text-[#36499B] text-[11px] font-medium">
                {isJa ? 'コミュニティ会員専用' : 'Community Storefront'}
              </span>
              <h2 className="text-[18px] font-medium text-[#232323] leading-snug">
                {isJa
                  ? '限定グッズと厳選アイテムを会員特別価格で。'
                  : 'Curated apparel, specialty coffee, and gear for pass holders.'}
              </h2>
              <div className="space-y-2.5 pt-2 text-[12px] text-[#4A4A4A]">
                {[
                  isJa ? '全商品 最大15% 会員割引' : 'Up to 15% member discount across catalog',
                  isJa ? '倉敷帆布・美濃焼の国産ラインナップ' : 'Crafted in Wakayama, Gifu & Kurashiki',
                  isJa ? 'ワンクリックで詳細確認・カート追加' : 'Instant pass verification at checkout'
                ].map((line) => (
                  <div key={line} className="flex items-start gap-2 min-w-0">
                    <CheckIcon className="w-4 h-4 text-[#22BC4D] shrink-0 mt-0.5" />
                    <span className="min-w-0 break-words">{line}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6E8EC] text-[11px] text-[#777E90]">
              Lumaris Community #147 · Scalably Commerce
            </div>
          </div>

          {/* Right White Auth Form */}
          <div className="col-span-7 p-6 min-w-0">{formContent}</div>
        </div>
      )}
    </div>
  )
}
