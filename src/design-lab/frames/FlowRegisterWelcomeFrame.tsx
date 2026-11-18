import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button
} from '@scalably/ui'
import {
  CheckCircle2,
  Sparkles,
  Ticket,
  ExternalLink,
  ArrowRight,
  ShieldCheck,
  Gift,
  Compass,
  Users,
  Copy,
  Check,
  Award
} from 'lucide-react'
import { useLabLocale, type LabLocale } from '../labLocale'

type Locale = LabLocale

const I18N = {
  ja: {
    stepper: 'ステップ 3 / 3: 登録完了 & オンボーディング',
    heroTag: '登録完了',
    title: 'ようこそ Scalably へ！',
    subtitle: 'アカウントの登録および初期設定が正常に完了しました。メンバーシップ限定の体験をお楽しみください。',
    cardBadge: 'GENESIS MEMBER',
    memberName: 'Alex_Scalably',
    memberIdLabel: 'Member ID',
    memberId: '#SCB-2026-9142',
    memberTierLabel: 'メンバーランク',
    memberTier: 'パイオニアメンバー (Tier 1)',
    joinedLabel: '登録日',
    joinedDate: '2026.11.18',
    bonusHeader: '新規登録特典が付与されました',
    bonusPoints: '+100 Scalably Points',
    bonusDesc: 'Perk Dropsの参加や限定グッズ交換に利用できます。',
    nextStepsHeader: 'おすすめの最初のアクション',
    step1Title: '限定パス・Perk Drop を探す',
    step1Desc: '現在開催中のGenesis Pass販売や限定コミュニティ特典をチェック。',
    step2Title: '公式 Discord に参加する',
    step2Desc: 'メンバー限定チャンネルでロールを受け取り、交流を始めましょう。',
    step3Title: 'プロフィールの初回クエスト達成',
    step3Desc: '簡単なミッションを完了して初回限定NFTバッジを獲得。',
    primaryBtn: 'コミュニティダッシュボードへ',
    secondaryBtn: 'メンバーパスを保存',
    copiedText: 'Member IDをコピーしました'
  },
  en: {
    stepper: 'Step 3 of 3: Registration Success & Onboarding',
    heroTag: 'Success',
    title: 'Welcome to Scalably!',
    subtitle: 'Your account setup is complete. Get ready to experience exclusive community perks and Web3 passes.',
    cardBadge: 'GENESIS MEMBER',
    memberName: 'Alex_Scalably',
    memberIdLabel: 'Member ID',
    memberId: '#SCB-2026-9142',
    memberTierLabel: 'Membership Tier',
    memberTier: 'Pioneer Member (Tier 1)',
    joinedLabel: 'Joined Date',
    joinedDate: '2026.11.18',
    bonusHeader: 'Welcome Bonus Unlocked',
    bonusPoints: '+100 Scalably Points',
    bonusDesc: 'Can be redeemed for Perk Drops, discounts, and exclusive drops.',
    nextStepsHeader: 'Recommended First Steps',
    step1Title: 'Explore Passes & Perk Drops',
    step1Desc: 'Browse ongoing Genesis Pass sales and exclusive ecosystem drops.',
    step2Title: 'Join the Official Discord',
    step2Desc: 'Claim your community role and chat with fellow members.',
    step3Title: 'Complete First Profile Quest',
    step3Desc: 'Finish onboarding tasks to mint your starter commemorative badge.',
    primaryBtn: 'Go to Community Dashboard',
    secondaryBtn: 'Save Member Pass',
    copiedText: 'Member ID copied to clipboard'
  }
}

export function FlowRegisterWelcomeFrame() {
  const { locale } = useLabLocale()
  const t = I18N[locale]

  const [copied, setCopied] = useState(false)

  const handleCopyId = () => {
    navigator.clipboard?.writeText('#SCB-2026-9142')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <ScalablyUIProvider>
      <div className="w-full min-h-[960px] bg-[#F8FAFF] flex flex-col items-center justify-center p-4 sm:p-10 font-sans selection:bg-[#E1EAF8] selection:text-[#36499B]">
        {/* Main Card Container */}
        <div className="w-full max-w-[580px] bg-white rounded-2xl border border-[#E6E8EC] shadow-[0_12px_36px_rgba(3,7,18,0.06)] overflow-hidden">
          {/* Flow Stepper Header */}
          <div className="px-6 py-4 bg-[#F2F6FC]/80 border-b border-[#E6E8EC] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#22BC4D] text-white text-xs font-bold flex items-center justify-center shadow-xs">
                ✓
              </span>
              <span className="text-xs font-semibold text-[#22BC4D] tracking-wide">
                {t.stepper}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-4 h-1.5 rounded-full bg-[#22BC4D]" />
              <span className="w-4 h-1.5 rounded-full bg-[#22BC4D]" />
              <span className="w-7 h-1.5 rounded-full bg-[#22BC4D]" />
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Header */}
            <div className="text-center space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EAF8F0] text-[#22BC4D] text-[11px] font-medium tracking-wide uppercase mb-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t.heroTag}
              </div>
              <h1 className="text-[20px] sm:text-[22px] font-medium text-[#232323] tracking-tight">
                {t.title}
              </h1>
              <p className="text-xs text-[#777E90] max-w-md mx-auto leading-relaxed">
                {t.subtitle}
              </p>
            </div>

            {/* Member Digital Pass Card */}
            <div className="relative rounded-2xl bg-gradient-to-br from-[#36499B] via-[#2E3E84] to-[#1E293B] text-white p-5 sm:p-6 shadow-[0_8px_24px_rgba(54,73,155,0.22)] overflow-hidden">
              {/* Background ambient lighting */}
              <div className="absolute -top-12 -right-12 w-40 h-40 bg-[#2772F0]/25 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-[#22BC4D]/15 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10 space-y-5">
                {/* Top card bar */}
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-semibold tracking-wider uppercase border border-white/20">
                    <Sparkles className="w-3 h-3 text-[#FFD700]" />
                    {t.cardBadge}
                  </div>
                  <span className="text-xs text-white/70 font-mono">SCALABLY PASSPORT</span>
                </div>

                {/* Member Info row */}
                <div className="flex items-center gap-4">
                  <div className="w-13 h-13 rounded-xl bg-gradient-to-br from-[#2772F0] to-[#60A5FA] flex items-center justify-center text-white text-base font-bold shadow-md ring-2 ring-white/30">
                    AL
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white tracking-tight">
                      {t.memberName}
                    </h2>
                    <p className="text-xs text-white/80">
                      {t.memberTier}
                    </p>
                  </div>
                </div>

                {/* Card metadata grid */}
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/15 text-xs">
                  <div>
                    <span className="text-white/60 block text-[11px]">{t.memberIdLabel}</span>
                    <div className="flex items-center gap-1.5 font-mono font-semibold text-white">
                      <span>{t.memberId}</span>
                      <button
                        type="button"
                        onClick={handleCopyId}
                        className="text-white/60 hover:text-white transition-colors"
                        title={t.copiedText}
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-[#22BC4D]" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <span className="text-white/60 block text-[11px]">{t.joinedLabel}</span>
                    <span className="font-mono font-medium text-white">{t.joinedDate}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Welcome Bonus Callout */}
            <div className="p-3.5 rounded-xl border border-[#DCE4F2] bg-[#F2F6FC] flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#36499B] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Gift className="w-5 h-5 text-[#FFD700]" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#232323]">{t.bonusHeader}</span>
                  <span className="text-xs font-bold text-[#22BC4D] bg-[#EAF8F0] px-2 py-0.5 rounded-md">
                    {t.bonusPoints}
                  </span>
                </div>
                <p className="text-[11px] text-[#777E90] mt-0.5 leading-normal">
                  {t.bonusDesc}
                </p>
              </div>
            </div>

            {/* Recommended Next Steps */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-[#777E90] uppercase tracking-wider">
                {t.nextStepsHeader}
              </h3>
              <div className="space-y-2">
                {/* Step 1 */}
                <div className="p-3 rounded-xl border border-[#E6E8EC] hover:border-[#36499B]/30 hover:bg-[#F8FAFF] transition-colors flex items-center justify-between cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#E1EAF8] text-[#36499B] flex items-center justify-center shrink-0">
                      <Ticket className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[#232323] group-hover:text-[#36499B] transition-colors">
                        {t.step1Title}
                      </div>
                      <div className="text-[11px] text-[#777E90]">
                        {t.step1Desc}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#777E90] group-hover:text-[#36499B] group-hover:translate-x-0.5 transition-all" />
                </div>

                {/* Step 2 */}
                <div className="p-3 rounded-xl border border-[#E6E8EC] hover:border-[#36499B]/30 hover:bg-[#F8FAFF] transition-colors flex items-center justify-between cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#E1EAF8] text-[#36499B] flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[#232323] group-hover:text-[#36499B] transition-colors">
                        {t.step2Title}
                      </div>
                      <div className="text-[11px] text-[#777E90]">
                        {t.step2Desc}
                      </div>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#777E90] group-hover:text-[#36499B] transition-colors" />
                </div>

                {/* Step 3 */}
                <div className="p-3 rounded-xl border border-[#E6E8EC] hover:border-[#36499B]/30 hover:bg-[#F8FAFF] transition-colors flex items-center justify-between cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#E1EAF8] text-[#36499B] flex items-center justify-center shrink-0">
                      <Award className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[#232323] group-hover:text-[#36499B] transition-colors">
                        {t.step3Title}
                      </div>
                      <div className="text-[11px] text-[#777E90]">
                        {t.step3Desc}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#777E90] group-hover:text-[#36499B] group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
              <Button
                variant="outline"
                className="w-full sm:flex-1 h-11 border-[#E6E8EC] text-[#232323] hover:bg-[#F8FAFF] font-medium text-xs rounded-xl"
              >
                {t.secondaryBtn}
              </Button>
              <Button
                variant="default"
                className="w-full sm:flex-2 h-11 bg-[#36499B] hover:bg-[#2E3E84] text-white font-medium text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 group"
              >
                <span>{t.primaryBtn}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </ScalablyUIProvider>
  )
}
export default FlowRegisterWelcomeFrame
