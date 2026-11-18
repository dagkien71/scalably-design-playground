import React, { useState } from 'react'
import {
  ScalablyUIProvider,
  Button,
  Badge
} from '@scalably/ui'
import {
  CheckCircle2,
  Sparkles,
  Ticket,
  Check,
  RotateCcw,
  Layers,
  X
} from 'lucide-react'

export default function ClaimPassModalFrame() {
  const [isOpen, setIsOpen] = useState(true)
  const [passType, setPassType] = useState<'vip' | 'community'>('vip')
  const [copied, setCopied] = useState(false)

  const isVip = passType === 'vip'

  const passDetails = isVip
    ? {
        name: 'Scalably Genesis VIP Pass',
        sub: 'Tier 1 Exclusive Membership',
        id: '#PASS-8842-VIP',
        period: '2026.11.18 — 2027.11.17',
        gradient: 'from-amber-500/15 via-[#36499B]/5 to-[#2772F0]/10',
        badgeColor: 'bg-amber-50 text-amber-800 border-amber-300',
        badgeText: 'VIP PASS',
        perks: [
          '優先アクセス: 全ての限定Perk Dropへ無料参加',
          '手数料還元: エコシステム内20%キャッシュバック',
          'コミュニティ: VIP Discord ロール & ガバナンス投票権'
        ]
      }
    : {
        name: 'Community Pioneer Pass',
        sub: 'Standard Membership & Early Access',
        id: '#PASS-3109-STD',
        period: '2026.11.18 — 2027.05.18',
        gradient: 'from-[#2772F0]/10 via-[#36499B]/5 to-slate-100',
        badgeColor: 'bg-blue-50 text-[#2772F0] border-blue-200',
        badgeText: 'COMMUNITY PASS',
        perks: [
          'アーリーアクセス: 新作プロジェクトの先行参加',
          'イベント招待: 月次コミュニティミートアップ',
          '限定バッジ: プロフィールへの限定ロール付与'
        ]
      }

  return (
    <ScalablyUIProvider>
      <div className="relative min-h-[760px] bg-[#F8FAFF] flex flex-col font-sans select-none overflow-hidden items-center justify-center p-6">
        {/* Component Toolbar — Compact inspection controls only, no fake page chrome */}
        <div className="absolute top-4 inset-x-6 flex items-center justify-between pointer-events-auto">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#36499B]/10 text-[#36499B] border border-[#36499B]/20">
              <Layers className="w-3.5 h-3.5" />
              UI Component
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Popup · Claim Pass Success Modal (480px)
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Variant Switcher */}
            <div className="flex items-center bg-white p-0.5 rounded-lg border border-[#E6E8EC] shadow-2xs text-xs">
              <button
                type="button"
                onClick={() => setPassType('vip')}
                className={`px-3 py-1 rounded-md transition-all font-medium ${
                  isVip ? 'bg-[#36499B] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                VIP Pass
              </button>
              <button
                type="button"
                onClick={() => setPassType('community')}
                className={`px-3 py-1 rounded-md transition-all font-medium ${
                  !isVip ? 'bg-[#36499B] text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Community Pass
              </button>
            </div>

            {/* Reopen / Reset Control */}
            {!isOpen && (
              <Button
                variant="default"
                size="sm"
                onClick={() => setIsOpen(true)}
                className="gap-1.5 text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Mở lại Popup
              </Button>
            )}
          </div>
        </div>

        {/* The Component — Focused purely on the Modal Popup */}
        {isOpen ? (
          <div className="w-full max-w-[480px] bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-[#E6E8EC] overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
            {/* Close button top right */}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors z-10"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-7 sm:p-8 flex flex-col items-center text-center">
              {/* Success Badge Icon */}
              <div className="relative mb-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 border-2 border-emerald-100 flex items-center justify-center text-[#22BC4D] shadow-sm">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <span className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-amber-400 text-white shadow-2xs">
                  <Sparkles className="w-3.5 h-3.5 fill-current" />
                </span>
              </div>

              {/* Title & Japanese / Scalably copy */}
              <h2 className="text-xl font-bold text-[#232323] tracking-tight mb-1.5">
                パスの取得が完了しました！
              </h2>
              <p className="text-xs text-[#777E90] max-w-sm mb-6 leading-relaxed">
                おめでとうございます！{passDetails.name} があなたのアカウントに正常に付与されました。
              </p>

              {/* Pass Card Preview (Scalably Design Tokens) */}
              <div
                className={`w-full rounded-2xl p-5 border text-left relative overflow-hidden shadow-2xs bg-gradient-to-br ${passDetails.gradient} border-[#E6E8EC] mb-6`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-white shadow-2xs border border-[#E6E8EC] flex items-center justify-center text-[#36499B]">
                      <Ticket className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#232323]">
                        {passDetails.name}
                      </div>
                      <div className="text-[11px] text-[#777E90]">
                        {passDetails.sub}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${passDetails.badgeColor}`}
                  >
                    {passDetails.badgeText}
                  </span>
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-2 gap-2 text-[11px] py-2.5 px-3 rounded-xl bg-white/80 backdrop-blur-xs border border-[#E6E8EC]/80 mb-3.5">
                  <div>
                    <div className="text-[#777E90] text-[10px]">Pass ID</div>
                    <div className="font-mono font-semibold text-[#232323]">
                      {passDetails.id}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#777E90] text-[10px]">有効期限</div>
                    <div className="font-semibold text-[#232323]">
                      {passDetails.period}
                    </div>
                  </div>
                </div>

                {/* Privileges List */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold text-[#777E90] uppercase tracking-wider">
                    付与された特典
                  </div>
                  {passDetails.perks.map((perk, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-[#232323]">
                      <Check className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                      <span>{perk}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="w-full flex flex-col sm:flex-row gap-2.5">
                <Button
                  variant="default"
                  className="flex-1 justify-center gap-2 text-xs font-semibold py-2.5 bg-[#36499B] hover:bg-[#2E3E84] text-white"
                  onClick={() => {
                    setCopied(true)
                    setTimeout(() => setCopied(false), 2000)
                  }}
                >
                  <Ticket className="w-4 h-4" />
                  <span>{copied ? 'パス情報をコピーしました' : 'パスを確認する'}</span>
                </Button>
                <Button
                  variant="outline"
                  className="justify-center gap-1.5 text-xs font-semibold py-2.5 border-[#E6E8EC] text-slate-700 hover:bg-slate-50"
                  onClick={() => setIsOpen(false)}
                >
                  <span>閉じる</span>
                </Button>
              </div>

              <p className="mt-4 text-[11px] text-[#777E90]">
                パスはマイページおよび連携ウォレットからいつでも確認できます。
              </p>
            </div>
          </div>
        ) : (
          /* Empty / Closed state: Allows tester to re-open easily */
          <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-dashed border-[#E6E8EC] text-center max-w-sm">
            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
              <Ticket className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-700 mb-1">
              Popup đã được đóng
            </p>
            <p className="text-xs text-slate-400 mb-4">
              Nhấn nút bên dưới để mở lại component popup
            </p>
            <Button
              variant="default"
              size="sm"
              onClick={() => setIsOpen(true)}
              className="gap-1.5 bg-[#36499B] text-white"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Mở lại Popup
            </Button>
          </div>
        )}
      </div>
    </ScalablyUIProvider>
  )
}
