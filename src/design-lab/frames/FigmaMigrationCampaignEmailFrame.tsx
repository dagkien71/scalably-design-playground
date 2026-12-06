import React, { useState } from 'react'
import { Button, Input } from '@scalably/ui'
import { ArrowLeft, Bell, Check, ChevronsRight, ThumbsUp, User, Users } from 'lucide-react'
import { useArtboardDevice } from '../useArtboardDevice'

const MERGE_TAGS = ['{{member_name}}', '{{invite_url}}', '{{expiration_date}}'] as const

const STEPS = [
  { id: 1, label: 'Setup' },
  { id: 2, label: 'Process 2' },
  { id: 3, label: 'Onboarding Experience' },
  { id: 4, label: 'Review' }
] as const

const RAIL_AVATARS = [
  { id: 'c1', bg: '#DBEAFE', fg: '#1D4ED8', label: 'SC', active: true },
  { id: 'c2', bg: '#F3F4F6', fg: '#6B7280', label: 'group' },
  { id: 'c3', bg: '#E0F2FE', fg: '#0369A1', label: 'AK' },
  { id: 'c4', bg: '#FEF3C7', fg: '#92400E', label: 'MT' },
  { id: 'c5', bg: '#FCE7F3', fg: '#9D174D', label: 'RN' },
  { id: 'c6', bg: '#E0E7FF', fg: '#3730A3', label: 'DK' },
  { id: 'c7', bg: '#DCFCE7', fg: '#166534', label: 'HS' },
  { id: 'c8', bg: '#F3E8FF', fg: '#6B21A8', label: 'YL' },
  { id: 'c9', bg: '#FFE4E6', fg: '#9F1239', label: 'KM' },
  { id: 'c10', bg: '#F1F5F9', fg: '#334155', label: 'JN' }
]

export default function FigmaMigrationCampaignEmailFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const [activeStep, setActiveStep] = useState<number>(2)
  const [senderName, setSenderName] = useState('Ascension Esport Team')
  const [subjectLine, setSubjectLine] = useState(
    'Action Required: Claim your official Scalably ID and Dream Partner Pass'
  )
  const [lastInsertedTag, setLastInsertedTag] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const handleInsertTag = (tag: string) => {
    setSubjectLine((prev) => (prev.includes(tag) ? prev : `${prev} ${tag}`.trim()))
    setLastInsertedTag(tag)
    window.setTimeout(() => setLastInsertedTag(null), 1200)
  }

  const showFeedback = (msg: string) => {
    setFeedback(msg)
    window.setTimeout(() => setFeedback(null), 2200)
  }

  return (
    <div
      ref={containerRef}
      className="w-full min-h-screen bg-[#FFFFFF] text-[#232323] font-sans flex"
    >
      {/* Left Community Icon Rail (Desktop & Tablet) */}
      {!isMobile && (
        <aside className="w-[64px] shrink-0 bg-[#FFFFFF] border-r border-[#E6E8EC] py-3.5 flex flex-col items-center justify-between">
          <div className="flex flex-col items-center gap-2.5">
            <button
              type="button"
              aria-label="Expand sidebar"
              className="w-8 h-8 rounded-md flex items-center justify-center text-[#374151] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center gap-2.5 mt-1">
              {RAIL_AVATARS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-semibold transition cursor-pointer ${
                    item.active
                      ? 'ring-2 ring-[#36499B]/25 border border-[#36499B]'
                      : 'border border-[#E5E7EB] hover:border-[#CBD5E1]'
                  }`}
                  style={{ backgroundColor: item.bg, color: item.fg }}
                >
                  {item.label === 'group' ? (
                    <Users className="w-4 h-4 text-[#6B7280]" />
                  ) : (
                    item.label
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center gap-3 pt-4 border-t border-[#E6E8EC] w-10">
            <button
              type="button"
              aria-label="Account"
              className="w-9 h-9 rounded-full border border-[#E5E7EB] bg-white flex items-center justify-center text-[#6B7280] hover:text-[#232323] cursor-pointer"
            >
              <User className="w-4 h-4" />
            </button>

            <button
              type="button"
              aria-label="Likes"
              className="relative w-9 h-9 rounded-full border border-[#E5E7EB] bg-white flex items-center justify-center text-[#6B7280] hover:text-[#232323] cursor-pointer"
            >
              <ThumbsUp className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#EF4444] text-white text-[9px] font-semibold flex items-center justify-center">
                2
              </span>
            </button>

            <button
              type="button"
              aria-label="Notifications"
              className="relative w-9 h-9 rounded-full border border-[#E5E7EB] bg-white flex items-center justify-center text-[#6B7280] hover:text-[#232323] cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1.5 min-w-[20px] h-[16px] px-1 rounded-full bg-[#EF4444] text-white text-[9px] font-semibold flex items-center justify-center">
                99+
              </span>
            </button>

            {/* Scalably Dot Mark */}
            <div className="pt-2 flex items-center justify-center" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <circle cx="10" cy="6" r="1.8" fill="#36499B" />
                <circle cx="15" cy="9" r="1.8" fill="#36499B" />
                <circle cx="16.5" cy="14" r="1.6" fill="#36499B" opacity="0.85" />
                <circle cx="12.5" cy="18" r="1.7" fill="#36499B" opacity="0.7" />
                <circle cx="7.5" cy="15.5" r="1.5" fill="#36499B" opacity="0.55" />
                <circle cx="11.5" cy="11.5" r="1.8" fill="#36499B" />
              </svg>
            </div>
          </div>
        </aside>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col bg-[#FFFFFF]">
        {/* Top Header */}
        <header
          className={`border-b border-[#E5E7EB] bg-[#FFFFFF] ${
            isMobile ? 'px-2.5 py-3' : isTablet ? 'px-5 py-3.5' : 'px-8 py-4'
          }`}
        >
          <div
            className={`flex ${
              isMobile ? 'flex-col gap-2.5' : 'items-center justify-between gap-4'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                aria-label="Back"
                onClick={() => setActiveStep((s) => Math.max(1, s - 1))}
                className="w-7 h-7 shrink-0 rounded-md flex items-center justify-center text-[#232323] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h1
                className={`font-medium text-[#111827] tracking-[-0.01em] truncate ${
                  isMobile ? 'text-[16px]' : 'text-[19px]'
                }`}
              >
                Create Identity Migration Campaign
              </h1>
            </div>

            <div
              className={`flex items-center gap-2 shrink-0 ${
                isMobile ? 'w-full' : ''
              }`}
            >
              <Button
                variant="outline"
                size="sm"
                onClick={() => showFeedback('Campaign draft saved')}
                className={`border-[#36499B] text-[#36499B] hover:bg-[#EEF2FF] rounded-md font-medium whitespace-nowrap ${
                  isMobile ? 'flex-1 justify-center' : ''
                }`}
              >
                Save Draft
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setActiveStep(3)
                  showFeedback('Moved to Step 3: Onboarding Experience')
                }}
                className={`bg-[#36499B] hover:bg-[#2B3B80] text-white rounded-md font-medium whitespace-nowrap ${
                  isMobile ? 'flex-[1.5] justify-center' : ''
                }`}
              >
                Next: Onboarding Experience
              </Button>
            </div>
          </div>

          {feedback && (
            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded bg-[#ECFDF5] border border-[#BBF7D0] px-2.5 py-1 text-[12px] text-[#15803D]">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}
        </header>

        {/* Main Content Body */}
        <main
          className={`flex-1 min-w-0 ${
            isMobile
              ? 'px-2.5 py-2.5 space-y-2.5'
              : isTablet
                ? 'px-5 py-4 space-y-4'
                : 'px-8 py-6 space-y-5'
          }`}
        >
          {/* 4-Step Progress Bar Card */}
          <section
            className={`bg-white border border-[#E5E7EB] rounded-lg ${
              isMobile ? 'px-2.5 py-3' : 'px-6 py-4'
            }`}
          >
            {isMobile ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                {STEPS.map((step) => {
                  const isDone = step.id < activeStep
                  const isCurrent = step.id === activeStep
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setActiveStep(step.id)}
                      className="flex items-center gap-1.5 text-left cursor-pointer"
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-medium shrink-0 ${
                          isDone
                            ? 'bg-[#22C55E] text-white'
                            : isCurrent
                              ? 'bg-white border-2 border-[#36499B] text-[#36499B]'
                              : 'bg-[#F1F5F9] border border-[#E2E8F0] text-[#94A3B8]'
                        }`}
                      >
                        {isDone ? (
                          <Check className="w-3 h-3" strokeWidth={2.5} />
                        ) : isCurrent ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#36499B]" />
                        ) : null}
                      </span>
                      <span
                        className={`text-[11px] font-medium ${
                          isDone
                            ? 'text-[#16A34A]'
                            : isCurrent
                              ? 'text-[#111827]'
                              : 'text-[#6B7280]'
                        }`}
                      >
                        {step.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="flex items-start justify-between max-w-[960px] mx-auto">
                {STEPS.map((step, idx) => {
                  const isDone = step.id < activeStep
                  const isCurrent = step.id === activeStep
                  const prevDone = step.id <= activeStep
                  const nextDone = step.id < activeStep
                  return (
                    <div key={step.id} className="flex-1 flex flex-col items-center relative">
                      {/* Left connector */}
                      {idx > 0 && (
                        <div
                          className={`absolute top-3 right-1/2 left-0 h-[1.5px] ${
                            prevDone ? 'bg-[#22C55E]' : 'bg-[#E5E7EB]'
                          }`}
                        />
                      )}
                      {/* Right connector */}
                      {idx < STEPS.length - 1 && (
                        <div
                          className={`absolute top-3 left-1/2 right-0 h-[1.5px] ${
                            nextDone ? 'bg-[#22C55E]' : 'bg-[#E5E7EB]'
                          }`}
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => setActiveStep(step.id)}
                        className="relative z-10 flex flex-col items-center gap-1.5 cursor-pointer group"
                      >
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                            isDone
                              ? 'bg-[#22C55E] text-white'
                              : isCurrent
                                ? 'bg-white border-[1.5px] border-[#36499B]'
                                : 'bg-[#F1F5F9] border border-[#E2E8F0]'
                          }`}
                        >
                          {isDone ? (
                            <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                          ) : isCurrent ? (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#36499B]" />
                          ) : null}
                        </span>
                        <span
                          className={`text-[12px] font-medium whitespace-nowrap ${
                            isDone
                              ? 'text-[#16A34A]'
                              : isCurrent
                                ? 'text-[#111827]'
                                : 'text-[#374151]'
                          }`}
                        >
                          {step.label}
                        </span>
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* 2-Column Editor & Preview */}
          <div
            className={`grid gap-4 items-start ${
              isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-2'
            }`}
          >
            {/* Left Column: Email Settings & Templates */}
            <section
              className={`bg-white border border-[#E5E7EB] rounded-lg min-w-0 ${
                isMobile ? 'p-3 space-y-3.5' : 'p-5 space-y-4'
              }`}
            >
              <h2 className="text-[15px] font-medium text-[#111827]">
                Email Settings &amp; Templates
              </h2>

              <div className="space-y-1.5">
                <label className="block text-[12px] font-medium text-[#6B7280]">
                  Sender Identity Name <span className="text-[#EF4444]">*</span>
                </label>
                <Input
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Enter sender display name"
                  className="w-full rounded-md border-[#E5E7EB] text-[13px] text-[#111827]"
                />
                <p className="text-[11px] text-[#777E90]">
                  This will show as the sender&apos;s display name.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[12px] font-medium text-[#6B7280]">
                  Subject Line <span className="text-[#EF4444]">*</span>
                </label>
                <Input
                  value={subjectLine}
                  onChange={(e) => setSubjectLine(e.target.value)}
                  placeholder="Enter email subject line"
                  className="w-full rounded-md border-[#E5E7EB] text-[13px] text-[#111827]"
                />
              </div>

              {/* Available Merge Tags */}
              <div className="bg-[#F8FAFC] border border-[#F1F5F9] rounded-md p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-[#111827]">
                    Available Merge Tags
                  </span>
                  {lastInsertedTag && (
                    <span className="text-[11px] text-[#36499B] font-medium">
                      Added {lastInsertedTag}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {MERGE_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleInsertTag(tag)}
                      className="rounded bg-[#EBF1FF] hover:bg-[#DCE6FF] text-[#36499B] px-2.5 py-1 text-[12px] font-mono transition-colors cursor-pointer"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Right Column: Email Layout Preview */}
            <section
              className={`bg-[#FAFBFC] border border-[#E5E7EB] rounded-lg min-w-0 ${
                isMobile ? 'p-3 space-y-3' : 'p-5 space-y-3.5'
              }`}
            >
              <h2 className="text-[14px] font-medium text-[#6B7280]">
                Email Layout Preview
              </h2>

              <div
                className={`bg-white border border-[#E5E7EB] rounded-lg shadow-xs min-w-0 ${
                  isMobile ? 'p-3 space-y-3.5' : 'p-5 space-y-4'
                }`}
              >
                {/* Dark Cyber Identity Network Banner */}
                <div className="relative w-full h-[96px] rounded-md overflow-hidden bg-gradient-to-r from-[#040D21] via-[#0B2A6B] to-[#040D21] flex items-center justify-center">
                  <svg
                    viewBox="0 0 420 96"
                    className="w-full h-full"
                    preserveAspectRatio="xMidYMid slice"
                    aria-hidden="true"
                  >
                    <defs>
                      <radialGradient id="cyberGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#040D21" stopOpacity="0" />
                      </radialGradient>
                    </defs>
                    <rect width="420" height="96" fill="url(#cyberGlow)" />
                    <g stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="1">
                      <line x1="60" y1="48" x2="145" y2="26" />
                      <line x1="60" y1="48" x2="145" y2="70" />
                      <line x1="145" y1="26" x2="210" y2="48" />
                      <line x1="145" y1="70" x2="210" y2="48" />
                      <line x1="210" y1="48" x2="275" y2="26" />
                      <line x1="210" y1="48" x2="275" y2="70" />
                      <line x1="275" y1="26" x2="360" y2="48" />
                      <line x1="275" y1="70" x2="360" y2="48" />
                    </g>
                    {/* Left Shield Node */}
                    <polygon
                      points="60,26 78,36 78,58 60,68 42,58 42,36"
                      fill="#0F347A"
                      stroke="#60A5FA"
                      strokeWidth="1.5"
                    />
                    <rect x="54" y="44" width="12" height="10" rx="2" fill="#93C5FD" />
                    {/* Center Ring */}
                    <circle
                      cx="210"
                      cy="48"
                      r="22"
                      fill="#0B2A6B"
                      stroke="#38BDF8"
                      strokeWidth="1.5"
                    />
                    <circle
                      cx="210"
                      cy="48"
                      r="11"
                      fill="none"
                      stroke="#93C5FD"
                      strokeWidth="1.2"
                      strokeDasharray="3 2"
                    />
                    {/* Right Shield Node */}
                    <polygon
                      points="360,26 378,36 378,58 360,68 342,58 342,36"
                      fill="#0F347A"
                      stroke="#60A5FA"
                      strokeWidth="1.5"
                    />
                    <rect x="354" y="44" width="12" height="10" rx="2" fill="#93C5FD" />
                    {/* Small Dots */}
                    <circle cx="145" cy="26" r="3" fill="#60A5FA" />
                    <circle cx="145" cy="70" r="3" fill="#60A5FA" />
                    <circle cx="275" cy="26" r="3" fill="#60A5FA" />
                    <circle cx="275" cy="70" r="3" fill="#60A5FA" />
                  </svg>
                </div>

                {/* Subject Heading */}
                <h3 className="text-[16px] font-semibold text-[#111827] leading-snug break-words">
                  {subjectLine || 'Action Required: Claim your official Scalably ID'}
                </h3>

                {/* Greeting & Body */}
                <div className="space-y-2.5 text-[13px] leading-relaxed">
                  <p className="text-[#111827] font-medium">Hello {'{{member_name}}'},</p>
                  <p className="text-[#6B7280]">
                    We are upgrading our membership infrastructure to Scalably ID. Click below
                    to confirm your account, customize your profile handle, and receive your
                    digital membership pass.
                  </p>
                </div>

                {/* Centered CTA */}
                <div className="flex justify-center py-2">
                  <Button
                    size="md"
                    onClick={() =>
                      showFeedback(`Preview CTA clicked (Sender: ${senderName || 'Scalably'})`)
                    }
                    className="bg-[#36499B] hover:bg-[#2B3B80] text-white rounded-md px-5 font-medium"
                  >
                    Claim My Scalably ID
                  </Button>
                </div>

                {/* Footer Note */}
                <div className="pt-3 border-t border-[#E5E7EB]">
                  <p className="text-[11px] text-[#9CA3AF] leading-relaxed">
                    Addresses and phone numbers are no longer retained centrally. You maintain
                    sovereign ownership of your ID.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}
