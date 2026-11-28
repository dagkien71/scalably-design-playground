import React, { useState } from 'react'
import { Alert, Button, CheckIcon, Input, LoadingSpinner, PasswordInput, Select } from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { useE2eFlowState } from '../e2eFlowState'
import { useE2eProfileData } from '../data/useE2eOpsApi'
import { E2eFlowShell, FigmaSlot } from '../e2eFlowShell'

const FRAME_ID = 'flow-e2e-account-profile'

export default function FlowE2eAccountProfileFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale, setLocale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state } = useE2eFlowState()
  const { loading, apiError, languages, saveProfile, updatePassword } = useE2eProfileData(FRAME_ID)

  const [displayName, setDisplayName] = useState(state.userName)
  const [email, setEmail] = useState(state.email)
  const [phone, setPhone] = useState(state.shippingAddress.phone)
  const [postcode, setPostcode] = useState(state.shippingAddress.postalCode)
  const [address, setAddress] = useState(state.shippingAddress.addressLine)
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [notice, setNotice] = useState<string | null>(null)

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await saveProfile({
      displayName,
      email,
      phone,
      postcode,
      address,
      language: locale
    })
    setNotice(res.ok ? (isJa ? 'プロフィールを保存しました。' : 'Profile updated cleanly.') : res.error || 'Failed')
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!oldPassword || newPassword.length < 8) {
      setNotice(isJa ? '8文字以上の新しいパスワードを入力してください。' : 'New password must be >= 8 characters.')
      return
    }
    const res = await updatePassword(oldPassword, newPassword)
    setNotice(res.ok ? (isJa ? 'パスワードを変更しました。' : 'Password updated.') : res.error || 'Failed')
    if (res.ok) {
      setOldPassword('')
      setNewPassword('')
    }
  }

  return (
    <div ref={containerRef} className="w-full max-w-none min-w-0">
      <E2eFlowShell
        frameId={FRAME_ID}
        layout="sidebar"
        title={isJa ? 'アカウント・セキュリティ設定' : 'Account & Security Settings'}
        subtitle={
          isJa
            ? 'GET/PATCH /auth/me および PATCH /auth/change-password と連動します。'
            : 'Manage member identity, delivery contact defaults, and account credentials.'
        }
        endpointLabel="GET /auth/me · PATCH /auth/me · PATCH /auth/change-password"
        isMobile={isMobile}
        isTablet={isTablet}
      >
        {notice && (
          <Alert status="info">
            <span>{notice}</span>
          </Alert>
        )}
        {apiError && (
          <Alert status="error">
            <span>{apiError}</span>
          </Alert>
        )}

        {loading ? (
          <div className="py-10 flex justify-center bg-white border border-[#E6E8EC] rounded-lg">
            <LoadingSpinner size={24} />
          </div>
        ) : (
          <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
            <form
              onSubmit={handleSaveProfile}
              className={`${isMobile ? '' : 'col-span-7'} bg-white border border-[#E6E8EC] rounded-lg p-4 sm:p-5 space-y-3`}
            >
              <h2 className="text-[15px] font-medium text-[#232323]">
                {isJa ? 'プロフィール情報' : 'Member Profile'}
              </h2>
              <div className={`grid gap-2.5 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                <div>
                  <label className="block text-[11px] text-[#777E90] mb-1">
                    {isJa ? '表示名' : 'Display name'}
                  </label>
                  <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
                </div>
                <div>
                  <label className="block text-[11px] text-[#777E90] mb-1">
                    {isJa ? 'メールアドレス' : 'Email'}
                  </label>
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
              </div>
              <div className={`grid gap-2.5 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                <div>
                  <label className="block text-[11px] text-[#777E90] mb-1">
                    {isJa ? '電話番号' : 'Phone'}
                  </label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div>
                  <label className="block text-[11px] text-[#777E90] mb-1">
                    {isJa ? '郵便番号' : 'Postal code'}
                  </label>
                  <Input value={postcode} onChange={(e) => setPostcode(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-[#777E90] mb-1">
                  {isJa ? '住所' : 'Default street address'}
                </label>
                <Input value={address} onChange={(e) => setAddress(e.target.value)} />
              </div>
              <div>
                <label className="block text-[11px] text-[#777E90] mb-1">
                  {isJa ? '表示言語' : 'Display language'}
                </label>
                <Select
                  value={locale}
                  onChange={(v) => setLocale(v === 'ja' ? 'ja' : 'en')}
                  options={languages.map((l) => ({ value: l.id, label: l.name }))}
                />
              </div>
              <FigmaSlot name="Scalably / Button / Primary" label={isJa ? '変更を保存' : 'Save Profile'}>
                <Button type="submit" variant="default" leftIcon={<CheckIcon size={13} />} className="rounded-md">
                  {isJa ? '変更を保存' : 'Save Profile'}
                </Button>
              </FigmaSlot>
            </form>

            <form
              onSubmit={handleChangePassword}
              className={`${isMobile ? '' : 'col-span-5'} bg-white border border-[#E6E8EC] rounded-lg p-4 sm:p-5 space-y-3 h-fit`}
            >
              <h2 className="text-[15px] font-medium text-[#232323]">
                {isJa ? 'パスワード変更' : 'Change Password'}
              </h2>
              <div>
                <label className="block text-[11px] text-[#777E90] mb-1">
                  {isJa ? '現在のパスワード' : 'Current password'}
                </label>
                <PasswordInput value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />
              </div>
              <div>
                <label className="block text-[11px] text-[#777E90] mb-1">
                  {isJa ? '新しいパスワード' : 'New password'}
                </label>
                <PasswordInput value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              </div>
              <Button type="submit" variant="outline" className="w-full rounded-md">
                {isJa ? 'パスワードを更新' : 'Update Password'}
              </Button>
            </form>
          </div>
        )}
      </E2eFlowShell>
    </div>
  )
}
