import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  Badge,
  CheckIcon,
  CloseIcon,
  RotateLeftIcon,
  GlobeIcon,
  DigitalCardIcon,
  SparklesIcon
} from '@scalably/ui'
import { useLabLocale, type LabLocale } from '../labLocale'

type Locale = LabLocale

const I18N = {
  ja: {
    popupTitle: 'パスの取得が完了しました！',
    popupDesc: (name: string) => `おめでとうございます！${name} があなたのアカウントに正常に付与されました。`,
    passIdLabel: 'Pass ID',
    periodLabel: '有効期限',
    perksHeader: '付与された特典',
    viewPassBtn: 'パスを確認する',
    copiedMsg: 'パス情報をコピーしました',
    closeBtn: '閉じる',
    footnote: 'パスはマイページおよび連携ウォレットからいつでも確認できます。',
    closedTitle: 'Popup đã được đóng',
    closedDesc: 'Nhấn nút bên dưới để mở lại component popup',
    reopenBtn: 'Mở lại Popup',
    vip: {
      name: 'Scalably Genesis VIP Pass',
      sub: 'Tier 1 プレミアムメンバーシップ',
      badge: 'VIP PASS',
      perks: [
        '優先アクセス: 全ての限定Perk Dropへ無料参加',
        '手数料還元: エコシステム内20%キャッシュバック',
        'VIP限定ロール: Discord VIP専用チャット・先行投票権'
      ]
    },
    community: {
      name: 'Scalably Community Pass',
      sub: 'Standard メンバーシップ',
      badge: 'COMMUNITY',
      perks: [
        '一般アクセス: コミュニティイベントへの参加',
        'メンバー限定ニュースレター配信',
        'Discord コミュニティロールの付与'
      ]
    }
  },
  en: {
    popupTitle: 'Pass Claimed Successfully!',
    popupDesc: (name: string) => `Congratulations! ${name} has been added to your account.`,
    passIdLabel: 'Pass ID',
    periodLabel: 'Valid Period',
    perksHeader: 'Unlocked Perks',
    viewPassBtn: 'View Pass',
    copiedMsg: 'Copied Pass Info',
    closeBtn: 'Close',
    footnote: 'You can inspect your digital pass anytime from your profile or linked wallet.',
    closedTitle: 'Modal is closed',
    closedDesc: 'Click the button below to re-open the component popup',
    reopenBtn: 'Reopen Popup',
    vip: {
      name: 'Scalably Genesis VIP Pass',
      sub: 'Tier 1 Premium Membership',
      badge: 'VIP PASS',
      perks: [
        'Priority Access: Free entrance to all Perk Drops',
        'Cashback: 20% refund on ecosystem transaction fees',
        'VIP Role: Private Discord channels and early voting'
      ]
    },
    community: {
      name: 'Scalably Community Pass',
      sub: 'Standard Membership',
      badge: 'COMMUNITY',
      perks: [
        'General Access: Join open community events',
        'Exclusive newsletter & developer updates',
        'Discord Community verified role'
      ]
    }
  }
}

export function ClaimPassModalFrame() {
  const [isOpen, setIsOpen] = useState(true)
  const [passType, setPassType] = useState<'vip' | 'community'>('vip')
  const [copied, setCopied] = useState(false)
  const { locale, setLocale } = useLabLocale()

  const isVip = passType === 'vip'
  const t = I18N[locale]
  const passInfo = isVip ? t.vip : t.community

  return (
    <ScalablyUIProvider>
      <div className="relative min-h-[720px] bg-[#F8FAFF] flex flex-col font-sans select-none overflow-hidden items-center justify-center p-6">
        {/* Interactive Controls Bar */}
        <div className="absolute top-4 inset-x-6 flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="px-2.5 py-1 text-xs font-medium gap-1.5">
              <DigitalCardIcon className="w-3.5 h-3.5" />
              UI Component
            </Badge>
            <span className="text-xs text-[#777E90] font-normal hidden sm:inline">
              Popup · Claim Pass Modal (480px)
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <div className="flex items-center bg-white p-0.5 rounded-md border border-[#E6E8EC] text-xs">
              <div className="px-1.5 text-slate-400 flex items-center">
                <GlobeIcon className="w-3.5 h-3.5" />
              </div>
              <Button
                variant={locale === 'ja' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setLocale('ja')}
                className={`h-6 px-2 text-xs font-medium ${locale === 'ja' ? 'bg-[#36499B] text-white' : 'text-slate-600'}`}
              >
                JA
              </Button>
              <Button
                variant={locale === 'en' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setLocale('en')}
                className={`h-6 px-2 text-xs font-medium ${locale === 'en' ? 'bg-[#36499B] text-white' : 'text-slate-600'}`}
              >
                EN
              </Button>
            </div>

            {/* Variant Switcher */}
            <div className="flex items-center bg-white p-0.5 rounded-md border border-[#E6E8EC] text-xs">
              <Button
                variant={isVip ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setPassType('vip')}
                className={`h-6 px-2 text-xs font-medium ${isVip ? 'bg-[#36499B] text-white' : 'text-slate-600'}`}
              >
                VIP Pass
              </Button>
              <Button
                variant={!isVip ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setPassType('community')}
                className={`h-6 px-2 text-xs font-medium ${!isVip ? 'bg-[#36499B] text-white' : 'text-slate-600'}`}
              >
                Community Pass
              </Button>
            </div>

            {/* Reopen Control */}
            {!isOpen && (
              <Button
                variant="default"
                size="sm"
                onClick={() => setIsOpen(true)}
                className="gap-1 text-xs bg-[#36499B] text-white h-7"
              >
                <RotateLeftIcon className="w-3.5 h-3.5" />
                {t.reopenBtn}
              </Button>
            )}
          </div>
        </div>

        {/* Modal Popup Component */}
        {isOpen ? (
          <div className="w-full max-w-[480px] bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-[#E6E8EC] overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
            {/* Close button top right */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 p-0 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors z-10"
              aria-label="Close"
            >
              <CloseIcon className="w-4 h-4" />
            </Button>

            <div className="p-7 sm:p-8 flex flex-col items-center text-center">
              {/* Success Badge Icon */}
              <div className="relative mb-4">
                <div className="w-14 h-14 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#22BC4D] shadow-xs">
                  <CheckIcon className="w-7 h-7 text-[#22BC4D]" />
                </div>
                <span className="absolute -top-1 -right-1 p-1 rounded-full bg-[#36499B] text-white shadow-xs">
                  <SparklesIcon className="w-3 h-3" />
                </span>
              </div>

              {/* Title & Multilingual Subtitle */}
              <h2 className="text-lg font-medium text-[#232323] tracking-tight mb-1.5">
                {t.popupTitle}
              </h2>
              <p className="text-xs text-[#777E90] max-w-sm mb-6 leading-relaxed">
                {t.popupDesc(passInfo.name)}
              </p>

              {/* Pass Card Preview */}
              <div className="w-full rounded-lg p-5 border text-left relative overflow-hidden bg-slate-50 border-[#E6E8EC] mb-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-md bg-white shadow-xs border border-[#E6E8EC] flex items-center justify-center text-[#36499B]">
                      <DigitalCardIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-[#232323]">
                        {passInfo.name}
                      </div>
                      <div className="text-[11px] text-[#777E90]">
                        {passInfo.sub}
                      </div>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-[10px]">
                    {passInfo.badge}
                  </Badge>
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-2 gap-2 text-[11px] py-2 px-3 rounded-md bg-white border border-[#E6E8EC]/80 mb-3.5">
                  <div>
                    <div className="text-[#777E90] text-[10px]">{t.passIdLabel}</div>
                    <div className="font-mono font-medium text-[#232323]">
                      #PASS-8842
                    </div>
                  </div>
                  <div>
                    <div className="text-[#777E90] text-[10px]">{t.periodLabel}</div>
                    <div className="font-medium text-[#232323]">
                      2026.11.18 - 2027.11.17
                    </div>
                  </div>
                </div>

                {/* Privileges List */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-medium text-[#777E90] uppercase tracking-wider">
                    {t.perksHeader}
                  </div>
                  {passInfo.perks.map((perk, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-[#232323]">
                      <CheckIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                      <span>{perk}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="w-full flex flex-col sm:flex-row gap-2.5">
                <Button
                  variant="default"
                  className="flex-1 justify-center gap-2 text-xs font-medium py-2.5 bg-[#36499B] hover:bg-[#2E3E84] text-white rounded-md shadow-xs"
                  onClick={() => {
                    setCopied(true)
                    setTimeout(() => setCopied(false), 2000)
                  }}
                >
                  <DigitalCardIcon className="w-4 h-4" />
                  <span>{copied ? t.copiedMsg : t.viewPassBtn}</span>
                </Button>
                <Button
                  variant="outline"
                  className="justify-center gap-1.5 text-xs font-medium py-2.5 border-[#E6E8EC] text-slate-700 hover:bg-slate-50 rounded-md"
                  onClick={() => setIsOpen(false)}
                >
                  <span>{t.closeBtn}</span>
                </Button>
              </div>

              <p className="mt-4 text-[11px] text-[#777E90]">
                {t.footnote}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-8 bg-white rounded-xl border border-dashed border-[#E6E8EC] text-center max-w-sm">
            <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
              <DigitalCardIcon className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-slate-700 mb-1">
              {t.closedTitle}
            </p>
            <p className="text-xs text-slate-400 mb-4">
              {t.closedDesc}
            </p>
            <Button
              variant="default"
              size="sm"
              onClick={() => setIsOpen(true)}
              className="gap-1.5 bg-[#36499B] text-white"
            >
              <RotateLeftIcon className="w-3.5 h-3.5" />
              {t.reopenBtn}
            </Button>
          </div>
        )}
      </div>
    </ScalablyUIProvider>
  )
}
export default ClaimPassModalFrame
