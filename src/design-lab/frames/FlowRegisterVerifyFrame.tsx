import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button
} from '@scalably/ui'
import {
  MailCheck,
  ShieldCheck,
  RotateCcw,
  Wallet,
  Check,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Camera,
  Hash
} from 'lucide-react'
import { useLabLocale, type LabLocale } from '../labLocale'

type Locale = LabLocale

const I18N = {
  ja: {
    stepper: 'ステップ 2 / 3: メール認証と初期設定',
    heroTag: 'セキュリティ & プロフィール',
    title: 'メールアドレスの認証',
    subtitle: '以下のメールアドレスに送信された6桁の認証コードを入力してください。',
    emailSent: '送信先: alex.web3@example.com',
    resendIn: '再送信まで',
    resendBtn: '認証コードを再送信',
    profileSection: '初期プロフィール設定',
    avatarLabel: 'アバターアイコン',
    avatarHint: 'プリセットまたはお好みのアイコンを選択',
    interestsLabel: '興味のある分野 (複数選択可)',
    walletSection: 'Web3 ウォレットの連携 (任意)',
    walletDesc: 'ウォレットを接続すると、所有パスやNFT特典が自動で同期されます。',
    walletConnected: 'ウォレット接続済み: 0x71C4...39F2 (Polygon)',
    connectWalletBtn: 'MetaMask を接続する',
    backBtn: '前のステップへ戻る',
    verifyBtn: '認証して登録を完了する'
  },
  en: {
    stepper: 'Step 2 of 3: Verification & Preferences',
    heroTag: 'Security & Profile',
    title: 'Verify Your Email',
    subtitle: 'Please enter the 6-digit confirmation code sent to your email address.',
    emailSent: 'Sent to: alex.web3@example.com',
    resendIn: 'Resend in',
    resendBtn: 'Resend Code',
    profileSection: 'Initial Profile Setup',
    avatarLabel: 'Avatar Icon',
    avatarHint: 'Choose a preset emblem or upload your PFP',
    interestsLabel: 'Areas of Interest (Multi-select)',
    walletSection: 'Connect Web3 Wallet (Optional)',
    walletDesc: 'Connect your wallet to automatically sync memberships and NFT perks.',
    walletConnected: 'Wallet Connected: 0x71C4...39F2 (Polygon)',
    connectWalletBtn: 'Connect MetaMask',
    backBtn: 'Back to Step 1',
    verifyBtn: 'Verify & Complete Setup'
  }
}

const INTERESTS = [
  { id: 'pass', labelJa: 'NFT メンバーシップ', labelEn: 'NFT Membership' },
  { id: 'drops', labelJa: '限定 Perk Drops', labelEn: 'Perk Drops' },
  { id: 'defi', labelJa: 'DeFi & キャッシュバック', labelEn: 'DeFi & Rewards' },
  { id: 'creators', labelJa: 'クリエイター支援', labelEn: 'Creator Support' },
  { id: 'dao', labelJa: 'コミュニティガバナンス', labelEn: 'DAO Governance' }
]

const AVATAR_PRESETS = [
  { id: 'blue', color: 'from-[#36499B] to-[#2772F0]', initial: 'AL' },
  { id: 'purple', color: 'from-[#6366F1] to-[#8B5CF6]', initial: 'AX' },
  { id: 'emerald', color: 'from-[#059669] to-[#10B981]', initial: 'SC' },
  { id: 'amber', color: 'from-[#D97706] to-[#F59E0B]', initial: 'JP' }
]

export function FlowRegisterVerifyFrame() {
  const { locale } = useLabLocale()
  const t = I18N[locale]

  const [otp, setOtp] = useState(['4', '8', '2', '9', '1', '6'])
  const [activeAvatar, setActiveAvatar] = useState('blue')
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['pass', 'drops'])
  const [walletConnected, setWalletConnected] = useState(true)

  const toggleInterest = (id: string) => {
    setSelectedInterests((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  return (
    <ScalablyUIProvider>
      <div className="w-full min-h-[960px] bg-[#F8FAFF] flex flex-col items-center justify-center p-4 sm:p-10 font-sans selection:bg-[#E1EAF8] selection:text-[#36499B]">
        {/* Main Card Container */}
        <div className="w-full max-w-[560px] bg-white rounded-2xl border border-[#E6E8EC] shadow-[0_12px_36px_rgba(3,7,18,0.06)] overflow-hidden">
          {/* Flow Stepper Header */}
          <div className="px-6 py-4 bg-[#F2F6FC]/80 border-b border-[#E6E8EC] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#36499B] text-white text-xs font-bold flex items-center justify-center shadow-xs">
                2
              </span>
              <span className="text-xs font-semibold text-[#36499B] tracking-wide">
                {t.stepper}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-4 h-1.5 rounded-full bg-[#22BC4D]" />
              <span className="w-7 h-1.5 rounded-full bg-[#36499B]" />
              <span className="w-4 h-1.5 rounded-full bg-[#E6E8EC]" />
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Header */}
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E1EAF8] text-[#36499B] text-[11px] font-medium tracking-wide uppercase mb-1.5">
                <ShieldCheck className="w-3 h-3 text-[#2772F0]" />
                {t.heroTag}
              </div>
              <h1 className="text-[19px] font-medium text-[#232323] tracking-tight">
                {t.title}
              </h1>
              <p className="text-xs text-[#777E90] mt-1 leading-relaxed">
                {t.subtitle}
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-normal text-[#36499B] bg-[#E1EAF8]/70 px-2.5 py-1 rounded-md">
                <MailCheck className="w-3.5 h-3.5 text-[#2772F0]" />
                <span>{t.emailSent}</span>
              </div>
            </div>

            {/* OTP Inputs */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 sm:gap-3">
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
                    className="w-11 sm:w-13 h-13 text-center text-xl font-bold rounded-xl border border-[#E6E8EC] bg-[#F8FAFF] text-[#232323] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#36499B]/30 focus:border-[#36499B] transition-all font-mono shadow-xs"
                  />
                ))}
              </div>
              <div className="flex items-center justify-between text-xs text-[#777E90] pt-1">
                <span>{t.resendIn}: <span className="font-mono font-medium text-[#232323]">00:45</span></span>
                <button
                  type="button"
                  className="font-medium text-[#2772F0] hover:underline flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {t.resendBtn}
                </button>
              </div>
            </div>

            <div className="border-t border-[#E6E8EC]" />

            {/* Profile Setup Section */}
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-[#232323]">
                {t.profileSection}
              </h2>

              {/* Avatar Picker */}
              <div>
                <label className="block text-xs font-medium text-[#777E90] mb-2">
                  {t.avatarLabel} — <span className="font-normal">{t.avatarHint}</span>
                </label>
                <div className="flex items-center gap-3">
                  {AVATAR_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setActiveAvatar(preset.id)}
                      className={`w-11 h-11 rounded-xl bg-gradient-to-br ${preset.color} text-white font-bold text-xs flex items-center justify-center transition-transform ${
                        activeAvatar === preset.id
                          ? 'ring-3 ring-[#36499B] scale-105 shadow-xs'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      {preset.initial}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="w-11 h-11 rounded-xl border border-dashed border-[#E6E8EC] hover:border-[#36499B] flex items-center justify-center text-[#777E90] hover:text-[#36499B] transition-colors"
                    title="Upload Custom PFP"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Interests Picker */}
              <div>
                <label className="block text-xs font-medium text-[#777E90] mb-2">
                  {t.interestsLabel}
                </label>
                <div className="flex flex-wrap gap-2">
                  {INTERESTS.map((item) => {
                    const isSelected = selectedInterests.includes(item.id)
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleInterest(item.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-[#36499B] text-white shadow-xs'
                            : 'bg-[#F2F6FC] text-[#777E90] hover:bg-[#E1EAF8] hover:text-[#36499B]'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                        <span>{locale === 'ja' ? item.labelJa : item.labelEn}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Web3 Wallet Section */}
              <div className="p-3.5 rounded-xl border border-[#E6E8EC] bg-[#F8FAFF] space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#232323]">
                    <Wallet className="w-4 h-4 text-[#2772F0]" />
                    <span>{t.walletSection}</span>
                  </div>
                  {walletConnected && (
                    <span className="text-[11px] font-medium text-[#22BC4D] bg-[#EAF8F0] px-2 py-0.5 rounded-full">
                      Connected
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#777E90]">
                  {walletConnected ? t.walletConnected : t.walletDesc}
                </p>
                {!walletConnected && (
                  <Button
                    variant="outline"
                    onClick={() => setWalletConnected(true)}
                    className="text-xs h-8 px-3 border-[#E6E8EC] text-[#36499B] hover:bg-white"
                  >
                    {t.connectWalletBtn}
                  </Button>
                )}
              </div>
            </div>

            {/* Stepper Buttons */}
            <div className="pt-2 flex items-center gap-3">
              <Button
                variant="outline"
                className="flex-1 h-11 border-[#E6E8EC] text-[#232323] hover:bg-[#F8FAFF] font-medium text-xs rounded-xl flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{t.backBtn}</span>
              </Button>
              <Button
                variant="default"
                className="flex-2 h-11 bg-[#36499B] hover:bg-[#2E3E84] text-white font-medium text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 group"
              >
                <span>{t.verifyBtn}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </ScalablyUIProvider>
  )
}
export default FlowRegisterVerifyFrame
