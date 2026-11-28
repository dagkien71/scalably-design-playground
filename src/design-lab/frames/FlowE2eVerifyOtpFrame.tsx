import React, { useState } from 'react'
import { Alert, Button, Input, OtpInput, PasswordInput } from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { useE2eFlowState } from '../e2eFlowState'
import { runVerifyOtpApi } from '../data/useE2eFlowApi'
import { useScreenDataMode } from '../ScreenDataModeContext'
import { E2eFlowShell, FigmaSlot } from '../e2eFlowShell'

const FRAME_ID = 'flow-e2e-verify-otp'

export default function FlowE2eVerifyOtpFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, update } = useE2eFlowState()
  const { isRealData } = useScreenDataMode(FRAME_ID)

  const [mode, setMode] = useState<'verify' | 'reset'>('verify')
  const [email, setEmail] = useState(state.verifyCodeEmail || state.email)
  const [otp, setOtp] = useState('123456')
  const [newPassword, setNewPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [verified, setVerified] = useState(false)

  const handleConfirm = async () => {
    if (otp.trim().length < 4) {
      setError(isJa ? '認証コードを入力してください。' : 'Please enter the verification code.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await runVerifyOtpApi(
        isRealData,
        mode,
        email.trim(),
        otp.trim(),
        newPassword || 'Scalably#2026',
        state.communityId
      )
      if (!res.ok) {
        setError(res.error || 'OTP verification failed')
        return
      }
      setVerified(true)
      update((p) => ({ ...p, isAuthenticated: true, email: email.trim() }))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div ref={containerRef} className="w-full max-w-none min-w-0">
      <E2eFlowShell
        frameId={FRAME_ID}
        layout="focused"
        title={
          mode === 'verify'
            ? isJa
              ? 'メールアドレス確認 (OTP)'
              : 'Verify Email Code'
            : isJa
              ? 'パスワード再設定 (OTP)'
              : 'Reset Password with Code'
        }
        subtitle={
          isJa
            ? `${email} 宛ての6桁コードを入力して認証を完了します。`
            : `Enter the 6-digit verification code sent to ${email}.`
        }
        backTarget="flow-e2e-register"
        backLabel={isJa ? '戻る' : 'Back'}
        endpointLabel="PATCH /auth/verify-code · POST /auth/verify-code-forgot-pass"
        isMobile={isMobile}
        isTablet={isTablet}
      >
        <div className="bg-white border border-[#E6E8EC] rounded-lg max-w-xl mx-auto p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button
              variant={mode === 'verify' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMode('verify')}
            >
              {isJa ? 'メール認証' : 'Verify Email'}
            </Button>
            <Button
              variant={mode === 'reset' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMode('reset')}
            >
              {isJa ? 'パスワード再設定' : 'Forgot Password Reset'}
            </Button>
          </div>

          {error && (
            <Alert status="error">
              <span>{error}</span>
            </Alert>
          )}
          {verified && (
            <Alert status="success">
              <span>
                {isJa
                  ? '認証が完了しました。コミュニティ一覧へ進めます。'
                  : 'Verification confirmed. Your session is ready.'}
              </span>
            </Alert>
          )}

          <div>
            <label className="block text-[12px] text-[#777E90] mb-1">
              {isJa ? '確認対象メール' : 'Target email'}
            </label>
            <FigmaSlot name="Scalably / Input / Text" label={email}>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} />
            </FigmaSlot>
          </div>

          <div>
            <label className="block text-[12px] text-[#777E90] mb-1.5">
              {isJa ? '6桁コード' : '6-digit verification code'}
            </label>
            <OtpInput length={6} value={otp} onChange={setOtp} />
          </div>

          {mode === 'reset' && (
            <div>
              <label className="block text-[12px] text-[#777E90] mb-1">
                {isJa ? '新しいパスワード' : 'New password'}
              </label>
              <PasswordInput
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
              />
            </div>
          )}

          <div className={`flex gap-2 ${isMobile ? 'flex-col' : 'items-center'}`}>
            <FigmaSlot name="Scalably / Button / Primary" label={isJa ? 'コードを確認する' : 'Verify & Activate'} className="flex-1">
              <Button
                variant="default"
                disabled={loading}
                onClick={handleConfirm}
                className="w-full rounded-md"
              >
                {loading
                  ? isJa
                    ? '確認中...'
                    : 'Verifying...'
                  : isJa
                    ? 'コードを確認する'
                    : 'Verify & Activate'}
              </Button>
            </FigmaSlot>
            <Button
              variant="outline"
              onClick={() => navigateLabFlow('flow-e2e-communities')}
              className="rounded-md"
            >
              {isJa ? 'コミュニティへ進む' : 'Enter Workspace'}
            </Button>
          </div>
        </div>
      </E2eFlowShell>
    </div>
  )
}
