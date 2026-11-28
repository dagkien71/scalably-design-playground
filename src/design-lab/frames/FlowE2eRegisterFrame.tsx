import React, { useState } from 'react'
import { Alert, Button, CheckBox, Input, PasswordInput, Select } from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { useE2eFlowState } from '../e2eFlowState'
import { runRegisterSendCodeApi } from '../data/useE2eFlowApi'
import { useScreenDataMode } from '../ScreenDataModeContext'
import { E2eFlowShell, FigmaSlot } from '../e2eFlowShell'

const FRAME_ID = 'flow-e2e-register'

export default function FlowE2eRegisterFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, update } = useE2eFlowState()
  const { isRealData } = useScreenDataMode(FRAME_ID)

  const [name, setName] = useState(state.userName)
  const [email, setEmail] = useState(state.email)
  const [password, setPassword] = useState('Scalably#2026')
  const [language, setLanguage] = useState(locale)
  const [agree, setAgree] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!agree) {
      setError(isJa ? '利用規約に同意してください。' : 'Please accept the Terms & Privacy Policy.')
      return
    }
    if (!email.includes('@') || password.length < 8) {
      setError(
        isJa
          ? '有効なメールアドレスと8文字以上のパスワードを入力してください。'
          : 'Enter a valid email and a password of at least 8 characters.'
      )
      return
    }
    setLoading(true)
    setError(null)
    try {
      update((p) => ({ ...p, userName: name.trim() || p.userName, email: email.trim() }))
      const res = await runRegisterSendCodeApi(
        isRealData,
        email.trim(),
        password,
        language,
        state.communityId
      )
      if (!res.ok) {
        setError(res.error || 'Registration failed')
        return
      }
      navigateLabFlow('flow-e2e-verify-otp')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div ref={containerRef} className="w-full max-w-none min-w-0">
      <E2eFlowShell
        frameId={FRAME_ID}
        layout="focused"
        title={isJa ? '新規アカウント登録' : 'Create Scalably Account'}
        subtitle={
          isJa
            ? 'メールアドレス確認後、6桁の認証コードを送信してアカウントを有効化します。'
            : 'Checks email availability, registers credentials, and sends a verification OTP.'
        }
        backTarget="flow-e2e-login"
        backLabel={isJa ? 'ログインへ戻る' : 'Back to Sign In'}
        endpointLabel="POST /auth/check-email-have-account · POST /auth/register · POST /auth/send-code-email"
        isMobile={isMobile}
        isTablet={isTablet}
      >
        <div className="bg-white border border-[#E6E8EC] rounded-lg max-w-2xl mx-auto p-4 sm:p-6 space-y-4">
          {error && (
            <Alert status="error">
              <span>{error}</span>
            </Alert>
          )}

          <form onSubmit={handleRegister} className="space-y-3.5">
            <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
              <div>
                <label className="block text-[12px] text-[#777E90] mb-1">
                  {isJa ? 'お名前' : 'Display name'}
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Kenji Sato"
                />
              </div>
              <div>
                <label className="block text-[12px] text-[#777E90] mb-1">
                  {isJa ? '言語設定' : 'Preferred language'}
                </label>
                <Select
                  value={language}
                  onChange={(val) => setLanguage(val === 'ja' ? 'ja' : 'en')}
                  options={[
                    { value: 'en', label: 'English (EN)' },
                    { value: 'ja', label: '日本語 (JA)' }
                  ]}
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] text-[#777E90] mb-1">
                {isJa ? 'メールアドレス' : 'Email address'}
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kenji.sato@scalably.com"
              />
            </div>

            <div>
              <label className="block text-[12px] text-[#777E90] mb-1">
                {isJa ? 'パスワード（8文字以上）' : 'Password (min 8 chars)'}
              </label>
              <PasswordInput
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
              />
            </div>

            <CheckBox
              checked={agree}
              onChange={() => setAgree((a) => !a)}
              label={
                isJa
                  ? 'Scalably 利用規約およびプライバシーポリシーに同意します'
                  : 'I agree to the Scalably Terms & Privacy Policy'
              }
            />

            <FigmaSlot name="Scalably / Button / Primary" label={isJa ? '登録して認証コードを送信' : 'Create Account & Send OTP'}>
              <Button type="submit" variant="default" disabled={loading} className="w-full rounded-md">
                {loading
                  ? isJa
                    ? '認証コード送信中...'
                    : 'Creating account & sending code...'
                  : isJa
                    ? '登録して認証コードを送信'
                    : 'Create Account & Send OTP'}
              </Button>
            </FigmaSlot>
          </form>
        </div>
      </E2eFlowShell>
    </div>
  )
}
