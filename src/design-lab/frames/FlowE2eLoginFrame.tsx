import React, { useState } from 'react'
import {
  Alert,
  AppLogo,
  Button,
  CheckBox,
  DiscordIcon,
  GoogleIcon,
  Input,
  LineIcon,
  PasswordInput
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { useE2eFlowState } from '../e2eFlowState'
import { runLoginApi } from '../data/useE2eFlowApi'
import { useScreenDataMode } from '../ScreenDataModeContext'
import { E2eFlowShell, FigmaSlot } from '../e2eFlowShell'

const FRAME_ID = 'flow-e2e-login'

export default function FlowE2eLoginFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, update } = useE2eFlowState()
  const { isRealData } = useScreenDataMode(FRAME_ID)

  const [email, setEmail] = useState(state.email)
  const [password, setPassword] = useState('Scalably#2026')
  const [remember, setRemember] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      setError(isJa ? 'メールアドレスとパスワードを入力してください。' : 'Please enter both email and password.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await runLoginApi(isRealData, email.trim(), password)
      if (!res.ok) {
        setError(res.error || 'Authentication failed')
        return
      }
      navigateLabFlow('flow-e2e-communities')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div ref={containerRef} className="w-full max-w-none min-w-0">
      <E2eFlowShell
        frameId={FRAME_ID}
        layout="focused"
        title={isJa ? 'Scalably にログイン' : 'Sign in to Scalably'}
        subtitle={
          isJa
            ? 'ログイン後、JWTトークンが Swagger Live API セッションに自動連携されます。'
            : 'Authenticate once to explore communities, store offers, and live Swagger orders.'
        }
        endpointLabel="POST /auth/login · GET /auth/me"
        isMobile={isMobile}
        isTablet={isTablet}
        rightAction={
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigateLabFlow('flow-e2e-communities')}
            className="!h-7 !text-[12px]"
          >
            {isJa ? 'ストアへスキップ' : 'Explore Store'}
          </Button>
        }
      >
        <div
          className={`bg-white border border-[#E6E8EC] rounded-lg min-w-0 ${
            isMobile ? 'divide-y divide-[#E6E8EC]' : 'grid grid-cols-12 divide-x divide-[#E6E8EC]'
          }`}
        >
          {!isMobile && (
            <div className="col-span-5 p-6 flex flex-col justify-between bg-[#F8FAFF] rounded-l-lg min-w-0">
              <div className="space-y-4">
                <AppLogo size={24} />
                <div className="space-y-1.5">
                  <h2 className="text-[15px] font-medium text-[#232323]">
                    {isJa ? '会員・クリエイター統合フロー' : 'Unified Member & Creator Flow'}
                  </h2>
                  <p className="text-[12px] text-[#777E90] leading-relaxed">
                    {isJa
                      ? 'コミュニティ参加から決済・NFTパス受取・注文管理まで15画面を一貫接続。'
                      : '15 API-wired screens spanning auth, store browsing, preview-cart checkout, and creator operations.'}
                  </p>
                </div>
                <div className="space-y-2 text-[12px] text-[#232323]">
                  <div>· POST /auth/login → JWT Token Session</div>
                  <div>· GET /communities/beta → Storefront</div>
                  <div>· POST /orders → Checkout & Fulfillment</div>
                </div>
              </div>
              <div className="pt-4 border-t border-[#E6E8EC] text-[11px] text-[#777E90]">
                {state.isAuthenticated
                  ? `${isJa ? '認証済み' : 'Signed in as'} ${state.userName}`
                  : isJa
                    ? 'Mockモードで即時遷移可能'
                    : 'Ready in Mock Demo or Live Swagger API'}
              </div>
            </div>
          )}

          <div className={isMobile ? 'p-3 space-y-3' : 'col-span-7 p-6 space-y-4'}>
            {error && (
              <Alert status="error">
                <span>{error}</span>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-[12px] text-[#777E90] mb-1">
                  {isJa ? 'メールアドレス' : 'Email address'}
                </label>
                <FigmaSlot name="Scalably / Input / Text" label="Email address">
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="kenji.sato@scalably.com"
                  />
                </FigmaSlot>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[12px] text-[#777E90]">
                    {isJa ? 'パスワード' : 'Password'}
                  </label>
                  <Button
                    variant="text"
                    size="sm"
                    onClick={() => navigateLabFlow('flow-e2e-verify-otp')}
                    className="!h-auto !p-0 !border-0 !text-[12px] !text-[#2772F0]"
                  >
                    {isJa ? 'パスワードをお忘れですか？' : 'Forgot password?'}
                  </Button>
                </div>
                <PasswordInput
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <CheckBox
                checked={remember}
                onChange={() => setRemember((r) => !r)}
                label={isJa ? 'ログイン状態を保持する' : 'Keep me signed in'}
              />

              <FigmaSlot name="Scalably / Button / Primary" label={isJa ? 'ログインして続行' : 'Sign In & Continue'}>
                <Button type="submit" variant="default" disabled={loading} className="w-full rounded-md">
                  {loading
                    ? isJa
                      ? '認証中...'
                      : 'Signing in...'
                    : isJa
                      ? 'ログインして続行'
                      : 'Sign In & Continue'}
                </Button>
              </FigmaSlot>
            </form>

            <div className="pt-3 border-t border-[#E6E8EC] space-y-2.5">
              <div className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
                <Button
                  variant="outline"
                  onClick={() => {
                    update((p) => ({ ...p, isAuthenticated: true }))
                    navigateLabFlow('flow-e2e-communities')
                  }}
                  className="w-full gap-1.5 rounded-md"
                >
                  <LineIcon className="w-4 h-4 text-[#06C755]" />
                  <span>LINE</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    update((p) => ({ ...p, isAuthenticated: true }))
                    navigateLabFlow('flow-e2e-communities')
                  }}
                  className="w-full gap-1.5 rounded-md"
                >
                  <GoogleIcon className="w-4 h-4" />
                  <span>Google</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    update((p) => ({ ...p, isAuthenticated: true }))
                    navigateLabFlow('flow-e2e-communities')
                  }}
                  className="w-full gap-1.5 rounded-md"
                >
                  <DiscordIcon className="w-4 h-4 text-[#5865F2]" />
                  <span>Discord</span>
                </Button>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[12px] text-[#777E90]">
                <span>{isJa ? 'アカウントをお持ちでないですか？' : "Don't have an account?"}</span>
                <Button
                  variant="text"
                  size="sm"
                  onClick={() => navigateLabFlow('flow-e2e-register')}
                  className="!h-auto !p-0 !border-0 !text-[12px] !text-[#2772F0]"
                >
                  {isJa ? '新規登録' : 'Create account'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </E2eFlowShell>
    </div>
  )
}
