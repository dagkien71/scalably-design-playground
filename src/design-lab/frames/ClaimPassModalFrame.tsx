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
  ExternalLink,
  ShieldCheck,
  Zap,
  Gift,
  Share2,
  Eye,
  RefreshCw,
  Layers,
  X
} from 'lucide-react'
import { LabModal } from '../labPortal'

const PRIMARY = '#36499B'
const ACCENT = '#2772F0'

export default function ClaimPassModalFrame() {
  const [isOpen, setIsOpen] = useState(true)
  const [viewMode, setViewMode] = useState<'context' | 'isolated'>('context')
  const [passType, setPassType] = useState<'vip' | 'community'>('vip')
  const [claimedCount, setClaimedCount] = useState(1)

  const isVip = passType === 'vip'

  const passDetails = isVip
    ? {
        name: 'Scalably Genesis VIP Pass',
        sub: 'Tier 1 Exclusive Membership',
        id: '#PASS-8842-VIP',
        period: '2026.11.18 — 2027.11.17',
        gradient: 'from-amber-500/15 via-[#36499B]/5 to-[#2772F0]/10',
        badgeColor: 'bg-amber-50 text-amber-800 border-amber-300',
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
        perks: [
          'アーリーアクセス: 新作プロジェクトの先行参加',
          'イベント招待: 月次コミュニティミートアップ',
          '限定バッジ: プロフィールへの限定ロール付与'
        ]
      }

  return (
    <ScalablyUIProvider>
      <div className="relative min-h-[760px] bg-slate-900 flex flex-col font-sans select-none overflow-hidden">
        {/* Top Control Bar for UI Component Inspection */}
        <header className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 bg-slate-950/80 border-b border-slate-800 backdrop-blur-md z-30">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-[#36499B]/30 text-white border border-[#36499B]/50">
              <Layers className="w-3.5 h-3.5 text-[#5983D8]" />
              Scalably Component
            </span>
            <span className="text-slate-300 text-sm font-semibold">
              Popup · Claim Pass Success Modal
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-800 p-0.5 rounded-lg border border-slate-700">
              <button
                type="button"
                onClick={() => setViewMode('context')}
                className={`px-3 py-1 rounded-md transition-all font-medium ${
                  viewMode === 'context'
                    ? 'bg-[#36499B] text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                In Context (Modal)
              </button>
              <button
                type="button"
                onClick={() => setViewMode('isolated')}
                className={`px-3 py-1 rounded-md transition-all font-medium ${
                  viewMode === 'isolated'
                    ? 'bg-[#36499B] text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Isolated Card
              </button>
            </div>

            {/* Pass Type Switcher */}
            <div className="flex items-center bg-slate-800 p-0.5 rounded-lg border border-slate-700">
              <button
                type="button"
                onClick={() => setPassType('vip')}
                className={`px-2.5 py-1 rounded-md transition-all font-medium ${
                  isVip ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-400'
                }`}
              >
                VIP Pass
              </button>
              <button
                type="button"
                onClick={() => setPassType('community')}
                className={`px-2.5 py-1 rounded-md transition-all font-medium ${
                  !isVip ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'text-slate-400'
                }`}
              >
                Community Pass
              </button>
            </div>

            {/* Trigger / Reset */}
            {!isOpen && viewMode === 'context' && (
              <Button
                variant="default"
                size="sm"
                onClick={() => setIsOpen(true)}
                className="gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" />
                Open Modal
              </Button>
            )}
          </div>
        </header>

        {/* Component Showcase Canvas */}
        <div className="relative flex-1 flex items-center justify-center p-8 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]">
          {viewMode === 'context' ? (
            /* Context Preview: Background mock app with LabModal */
            <div className="w-full max-w-4xl h-[620px] rounded-2xl bg-white border border-slate-200 shadow-2xl relative overflow-hidden flex flex-col pointer-events-auto">
              {/* Mock App Header */}
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-[#36499B] flex items-center justify-center text-white font-bold text-sm">
                    S
                  </div>
                  <span className="font-bold text-slate-800 text-sm">Scalably Portal</span>
                  <span className="text-xs text-slate-400">/ Perks / Pass Claim</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Wallet Connected (0x71C...39F2)</span>
                </div>
              </div>

              {/* Mock App Page Content Behind Modal */}
              <div className="p-8 flex-1 flex flex-col items-center justify-center text-center opacity-40">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-[#36499B] mb-4">
                  <Ticket className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-1">
                  Community Member Pass Campaign
                </h3>
                <p className="text-sm text-slate-500 max-w-md mb-6">
                  Verify your eligibility to claim your exclusive member pass with special ecosystem privileges.
                </p>
                <Button
                  variant="default"
                  onClick={() => {
                    setIsOpen(true)
                    setClaimedCount((c) => c + 1)
                  }}
                >
                  Claim Pass Again
                </Button>
              </div>

              {/* LabModal Implementation */}
              <LabModal
                open={isOpen}
                onClose={() => setIsOpen(false)}
                size="md"
              >
                <div className="p-6 sm:p-8 flex flex-col items-center text-center relative">
                  {/* Decorative background glow */}
                  <div className="absolute top-0 inset-x-0 h-28 bg-gradient-to-b from-[#E1EAF8]/50 to-transparent pointer-events-none rounded-t-2xl" />

                  {/* Success Icon Badge with Ripple */}
                  <div className="relative mb-4">
                    <div className="w-16 h-16 rounded-2xl bg-emerald-50 border-2 border-emerald-100 flex items-center justify-center text-emerald-600 shadow-md">
                      <CheckCircle2 className="w-9 h-9" />
                    </div>
                    <span className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-amber-400 text-white shadow-xs">
                      <Sparkles className="w-3.5 h-3.5 fill-current" />
                    </span>
                  </div>

                  {/* Title & Subtitle */}
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight mb-1.5">
                    パスの取得が完了しました！
                  </h2>
                  <p className="text-xs text-slate-500 max-w-sm mb-6 leading-relaxed">
                    おめでとうございます！{passDetails.name} があなたのアカウントに正常に付与されました。
                  </p>

                  {/* Pass Visual Card */}
                  <div
                    className={`w-full rounded-2xl p-5 border text-left relative overflow-hidden shadow-sm bg-gradient-to-br ${passDetails.gradient} border-slate-200/80 mb-6`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-white shadow-2xs border border-slate-200 flex items-center justify-center text-[#36499B]">
                          <Ticket className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">
                            {passDetails.name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {passDetails.sub}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${passDetails.badgeColor}`}
                      >
                        {isVip ? 'VIP PASS' : 'MEMBER PASS'}
                      </span>
                    </div>

                    {/* Metadata Grid */}
                    <div className="grid grid-cols-2 gap-2 text-[11px] py-2.5 px-3 rounded-xl bg-white/70 backdrop-blur-xs border border-slate-200/60 mb-3.5">
                      <div>
                        <div className="text-slate-400 text-[10px]">Pass ID</div>
                        <div className="font-mono font-semibold text-slate-700">
                          {passDetails.id}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-400 text-[10px]">有効期限</div>
                        <div className="font-semibold text-slate-700">
                          {passDetails.period}
                        </div>
                      </div>
                    </div>

                    {/* Privileges Checklist */}
                    <div className="space-y-1.5">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        付与された特典
                      </div>
                      {passDetails.perks.map((perk, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-slate-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{perk}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Modal Action Buttons */}
                  <div className="w-full flex flex-col sm:flex-row gap-2.5">
                    <Button
                      variant="default"
                      className="flex-1 justify-center gap-2 text-xs font-bold py-2.5"
                      onClick={() => alert(`Redirecting to Pass Details: ${passDetails.id}`)}
                    >
                      <Ticket className="w-4 h-4" />
                      <span>パスを確認する</span>
                    </Button>
                    <Button
                      variant="outline"
                      className="justify-center gap-1.5 text-xs font-semibold py-2.5"
                      onClick={() => setIsOpen(false)}
                    >
                      <span>閉じる</span>
                    </Button>
                  </div>

                  <p className="mt-4 text-[11px] text-slate-400">
                    パスはマイページおよび連携ウォレットからいつでも確認できます。
                  </p>
                </div>
              </LabModal>
            </div>
          ) : (
            /* Isolated Component Card View for Direct Design Inspection */
            <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
              <div className="p-6 sm:p-8 flex flex-col items-center text-center">
                {/* Success Icon Badge */}
                <div className="relative mb-4">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-50 border-2 border-emerald-100 flex items-center justify-center text-emerald-600 shadow-md">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <span className="absolute -top-1.5 -right-1.5 p-1 rounded-full bg-amber-400 text-white shadow-xs">
                    <Sparkles className="w-3.5 h-3.5 fill-current" />
                  </span>
                </div>

                {/* Title & Subtitle */}
                <h2 className="text-xl font-bold text-slate-900 tracking-tight mb-1.5">
                  パスの取得が完了しました！
                </h2>
                <p className="text-xs text-slate-500 max-w-sm mb-6 leading-relaxed">
                  おめでとうございます！{passDetails.name} があなたのアカウントに正常に付与されました。
                </p>

                {/* Pass Visual Card */}
                <div
                  className={`w-full rounded-2xl p-5 border text-left relative overflow-hidden shadow-sm bg-gradient-to-br ${passDetails.gradient} border-slate-200/80 mb-6`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-white shadow-2xs border border-slate-200 flex items-center justify-center text-[#36499B]">
                        <Ticket className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          {passDetails.name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {passDetails.sub}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${passDetails.badgeColor}`}
                    >
                      {isVip ? 'VIP PASS' : 'MEMBER PASS'}
                    </span>
                  </div>

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] py-2.5 px-3 rounded-xl bg-white/70 backdrop-blur-xs border border-slate-200/60 mb-3.5">
                    <div>
                      <div className="text-slate-400 text-[10px]">Pass ID</div>
                      <div className="font-mono font-semibold text-slate-700">
                        {passDetails.id}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[10px]">有効期限</div>
                      <div className="font-semibold text-slate-700">
                        {passDetails.period}
                      </div>
                    </div>
                  </div>

                  {/* Privileges Checklist */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      付与された特典
                    </div>
                    {passDetails.perks.map((perk, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{perk}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Modal Action Buttons */}
                <div className="w-full flex flex-col sm:flex-row gap-2.5">
                  <Button
                    variant="default"
                    className="flex-1 justify-center gap-2 text-xs font-bold py-2.5"
                  >
                    <Ticket className="w-4 h-4" />
                    <span>パスを確認する</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="justify-center gap-1.5 text-xs font-semibold py-2.5"
                  >
                    <span>閉じる</span>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </ScalablyUIProvider>
  )
}
