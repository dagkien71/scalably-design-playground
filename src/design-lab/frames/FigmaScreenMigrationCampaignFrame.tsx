import React, { useState } from 'react'
import { ArrowLeft, Bell, Check, ChevronsRight, Shield, ShoppingBag, User, Users } from 'lucide-react'
import { useArtboardDevice } from '../useArtboardDevice'

const MERGE_TAGS = ['{{member_name}}', '{{invite_url}}', '{{expiration_date}}']

const STEPS = [
  { id: 1, label: 'Setup', done: true },
  { id: 2, label: 'Process 2', active: true },
  { id: 3, label: 'Onboarding Experience' },
  { id: 4, label: 'Review' }
]

export default function FigmaScreenMigrationCampaignFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const [senderName, setSenderName] = useState('Ascension Esport Team')
  const [subjectLine, setSubjectLine] = useState(
    'Action Required: Claim your official Scalably ID and Dream Partner Pass'
  )
  const [savedToast, setSavedToast] = useState(false)

  const appendTag = (tag: string) => {
    setSubjectLine((prev) => (prev.includes(tag) ? prev : `${prev} ${tag}`.trim()))
  }

  return (
    <div ref={containerRef} className="w-full min-h-screen bg-[#F8FAFF] text-[#232323] font-sans flex">
      {/* Left Icon Rail (Desktop / Tablet) */}
      {!isMobile && (
        <aside className="w-[52px] shrink-0 bg-white border-r border-[#E6E8EC] py-3 flex flex-col items-center justify-between">
          <div className="flex flex-col items-center gap-2.5">
            <button
              type="button"
              className="w-7 h-7 rounded border border-[#E6E8EC] flex items-center justify-center text-[#7D848F]"
            >
              <ChevronsRight className="w-3.5 h-3.5" />
            </button>
            <div className="w-8 h-8 rounded-full bg-[#EEF2FF] text-[#36499B] border border-[#36499B] flex items-center justify-center">
              <Users className="w-3.5 h-3.5" />
            </div>
            {['AE', 'SC', 'DP', 'MK', 'LN'].map((lbl) => (
              <div
                key={lbl}
                className="w-8 h-8 rounded-full bg-[#F1F5F9] border border-[#E6E8EC] text-[10px] font-semibold text-[#4B5563] flex items-center justify-center"
              >
                {lbl}
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center gap-2.5 text-[#5B6370]">
            <div className="w-8 h-8 rounded-full border border-[#E6E8EC] flex items-center justify-center">
              <User className="w-3.5 h-3.5" />
            </div>
            <div className="relative w-8 h-8 rounded-full border border-[#E6E8EC] flex items-center justify-center">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#EF4444] text-white text-[9px] font-bold flex items-center justify-center">
                2
              </span>
            </div>
            <div className="relative w-8 h-8 rounded-full border border-[#E6E8EC] flex items-center justify-center">
              <Bell className="w-3.5 h-3.5" />
              <span className="absolute -top-1 -right-1 px-1 h-4 rounded-full bg-[#EF4444] text-white text-[8px] font-bold flex items-center justify-center">
                99+
              </span>
            </div>
            <div className="text-[10px] font-bold text-[#36499B] pt-1">SC</div>
          </div>
        </aside>
      )}

      {/* Main Content */}
      <main className={`flex-1 min-w-0 ${isMobile ? 'px-2 py-2.5' : isTablet ? 'px-4 py-4' : 'px-8 py-5'} space-y-4`}>
        {/* Header Bar */}
        <div className={`flex ${isMobile ? 'flex-col gap-2' : 'items-center justify-between gap-4'}`}>
          <div className="flex items-center gap-2 min-w-0">
            <ArrowLeft className="w-4 h-4 text-[#232323] shrink-0" />
            <h1 className={`${isMobile ? 'text-[16px]' : 'text-[18px]'} font-semibold text-[#232323] truncate`}>
              Create Identity Migration Campaign
            </h1>
          </div>
          <div className={`flex items-center gap-2 ${isMobile ? 'w-full' : 'shrink-0'}`}>
            <button
              type="button"
              onClick={() => {
                setSavedToast(true)
                window.setTimeout(() => setSavedToast(false), 2000)
              }}
              className="h-8 px-3 rounded-md border border-[#36499B] bg-white hover:bg-[#F8FAFF] text-[#36499B] text-[12px] font-medium cursor-pointer"
            >
              {savedToast ? 'Saved!' : 'Save Draft'}
            </button>
            <button
              type="button"
              className={`h-8 px-3.5 rounded-md bg-[#36499B] hover:bg-[#2E3E84] text-white text-[12px] font-medium cursor-pointer ${
                isMobile ? 'flex-1' : ''
              }`}
            >
              Next: Onboarding Experience
            </button>
          </div>
        </div>

        {/* 4-Step Progress Bar */}
        <div className={`bg-white border border-[#E6E8EC] rounded-lg ${isMobile ? 'px-2.5 py-2.5' : 'px-6 py-3.5'}`}>
          <div className={`grid ${isMobile ? 'grid-cols-2 gap-2' : 'grid-cols-4 gap-4'}`}>
            {STEPS.map((st) => (
              <div key={st.id} className="flex items-center gap-2 min-w-0">
                <div
                  className={`w-5 h-5 rounded-full text-[10px] font-semibold flex items-center justify-center shrink-0 ${
                    st.done
                      ? 'bg-[#10B981] text-white'
                      : st.active
                        ? 'border-2 border-[#36499B] text-[#36499B] bg-white'
                        : 'border border-[#E6E8EC] text-[#9CA3AF] bg-[#F8FAFF]'
                  }`}
                >
                  {st.done ? <Check className="w-3 h-3" /> : st.id}
                </div>
                <span
                  className={`text-[11px] font-medium truncate ${
                    st.done ? 'text-[#059669]' : st.active ? 'text-[#36499B] font-semibold' : 'text-[#7D848F]'
                  }`}
                >
                  {st.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 2-Column Editor & Preview */}
        <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-12 gap-5'}`}>
          {/* Left: Email Settings & Templates */}
          <section className={`${isMobile ? '' : 'col-span-6'} bg-white border border-[#E6E8EC] rounded-lg ${isMobile ? 'px-2.5 py-2.5' : 'p-4'} space-y-3.5`}>
            <h2 className="text-[13px] font-semibold text-[#232323]">Email Settings & Templates</h2>

            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-[#5B6370]">
                Sender Identity Name <span className="text-[#EF4444]">*</span>
              </label>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="w-full h-9 px-3 rounded-md border border-[#E6E8EC] bg-white text-[12px] text-[#232323] outline-none focus:border-[#36499B]"
              />
              <p className="text-[10px] text-[#7D848F]">This will show as the sender&apos;s display name.</p>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-medium text-[#5B6370]">
                Subject Line <span className="text-[#EF4444]">*</span>
              </label>
              <input
                type="text"
                value={subjectLine}
                onChange={(e) => setSubjectLine(e.target.value)}
                className="w-full h-9 px-3 rounded-md border border-[#E6E8EC] bg-white text-[12px] text-[#232323] outline-none focus:border-[#36499B]"
              />
            </div>

            <div className="p-3 rounded-md bg-[#F8FAFF] border border-[#E6E8EC] space-y-2">
              <div className="text-[11px] font-semibold text-[#232323]">Available Merge Tags</div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {MERGE_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => appendTag(tag)}
                    className="px-2 py-1 rounded bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#36499B] font-mono text-[10px] font-medium cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Right: Email Layout Preview */}
          <section className={`${isMobile ? '' : 'col-span-6'} bg-white border border-[#E6E8EC] rounded-lg ${isMobile ? 'px-2.5 py-2.5' : 'p-4'} space-y-3`}>
            <div className="flex items-center justify-between">
              <h2 className="text-[12px] font-medium text-[#5B6370]">Email Layout Preview</h2>
              <span className="text-[10px] text-[#7D848F] truncate max-w-[160px]">From: {senderName}</span>
            </div>

            <div className="border border-[#E6E8EC] rounded-lg p-3.5 bg-white space-y-3">
              <div className="h-24 rounded-md bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#0F172A] flex items-center justify-center text-white/90 gap-2">
                <Shield className="w-6 h-6 text-[#60A5FA]" />
                <span className="text-[12px] font-semibold tracking-wide">SCALABLY IDENTITY</span>
              </div>

              <h3 className="text-[14px] font-bold text-[#232323] leading-snug">{subjectLine}</h3>
              <p className="text-[12px] font-medium text-[#232323]">Hello {'{{member_name}}'},</p>
              <p className="text-[12px] text-[#5B6370] leading-relaxed">
                We are upgrading our membership infrastructure to Scalably ID. Click below to confirm your account, customize your profile handle, and receive your digital membership pass.
              </p>

              <div className="py-1 flex justify-center">
                <button
                  type="button"
                  className="h-9 px-5 rounded-md bg-[#36499B] hover:bg-[#2E3E84] text-white text-[12px] font-medium cursor-pointer"
                >
                  Claim My Scalably ID
                </button>
              </div>

              <div className="pt-2.5 border-t border-[#E6E8EC] text-[10px] text-[#9CA3AF]">
                Addresses and phone numbers are no longer retained centrally. You maintain sovereign ownership of your ID.
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
