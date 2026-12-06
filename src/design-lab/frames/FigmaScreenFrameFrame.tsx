import React, { useState } from 'react'
import {
  ArrowLeftIcon,
  BellIcon,
  Button,
  CheckIcon,
  ChevronRightIcon,
  Input,
  LikeIcon,
  LockIcon,
  ScalablyIcon,
  ShieldIcon,
  UserIcon,
  UsersIcon
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'

const MERGE_TAGS = ['{{member_name}}', '{{invite_url}}', '{{expiration_date}}']

const RAIL_AVATARS = [
  { id: 'ae', label: 'AE', bg: '#1E293B', fg: '#FFFFFF', active: true },
  { id: 'comm', label: '', bg: '#F1F5F9', fg: '#475569', isGroup: true },
  { id: 'sc', label: 'SC', bg: '#E0E7FF', fg: '#36499B' },
  { id: 'dp', label: 'DP', bg: '#FEF3C7', fg: '#92400E' },
  { id: 'mk', label: 'MK', bg: '#DCFCE7', fg: '#166534' },
  { id: 'ln', label: 'LN', bg: '#FCE7F3', fg: '#9D174D' },
  { id: 'kt', label: 'KT', bg: '#E0F2FE', fg: '#075985' },
  { id: 'ry', label: 'RY', bg: '#F3E8FF', fg: '#6B21A8' },
  { id: 'am', label: 'AM', bg: '#FEE2E2', fg: '#991B1B' },
  { id: 'hn', label: 'HN', bg: '#E2E8F0', fg: '#334155' }
]

const STEPS = [
  { id: 1, label: 'Setup', short: 'Setup' },
  { id: 2, label: 'Process 2', short: 'Process 2' },
  { id: 3, label: 'Onboarding Experience', short: 'Onboarding' },
  { id: 4, label: 'Review', short: 'Review' }
]

export default function FigmaScreenFrameFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const [activeStep, setActiveStep] = useState(2)
  const [senderName, setSenderName] = useState('Ascension Esport Team')
  const [subjectLine, setSubjectLine] = useState(
    'Action Required: Claim your official Scalably ID and Dream Partner Pass'
  )
  const [savedNotice, setSavedNotice] = useState(false)
  const [insertedTag, setInsertedTag] = useState<string | null>(null)
  const [previewClaimed, setPreviewClaimed] = useState(false)

  const handleInsertTag = (tag: string) => {
    setSubjectLine((prev) => (prev.includes(tag) ? prev : `${prev} ${tag}`.trim()))
    setInsertedTag(tag)
    window.setTimeout(() => setInsertedTag((cur) => (cur === tag ? null : cur)), 1200)
  }

  const handleSaveDraft = () => {
    setSavedNotice(true)
    window.setTimeout(() => setSavedNotice(false), 2000)
  }

  const handleNext = () => {
    setActiveStep((prev) => (prev < 4 ? prev + 1 : 2))
  }

  return (
    <div
      ref={containerRef}
      className="w-full min-h-screen bg-[#FFFFFF] text-[#232323] font-sans flex"
    >
      {/* Left Community Icon Rail (Desktop & Tablet) */}
      {!isMobile && (
        <aside className="w-[60px] shrink-0 bg-[#FFFFFF] border-r border-[#E5E7EB] py-3 flex flex-col items-center justify-between">
          <div className="flex flex-col items-center gap-2.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Toggle sidebar"
              className="!w-8 !h-8 rounded-md text-[#64748B] hover:bg-[#F8FAFF]"
            >
              <ChevronRightIcon className="w-4 h-4" />
            </Button>

            {RAIL_AVATARS.map((item) => (
              <div
                key={item.id}
                className={`w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-medium shrink-0 ${
                  item.active
                    ? 'ring-2 ring-[#36499B]/25 border border-[#36499B]/40'
                    : 'border border-[#E5E7EB]'
                }`}
                style={{ backgroundColor: item.bg, color: item.fg }}
              >
                {item.isGroup ? <UsersIcon className="w-4 h-4" /> : item.label}
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center gap-2.5 pt-3 border-t border-[#E5E7EB] w-10">
            <div className="w-9 h-9 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#64748B] bg-white">
              <UserIcon className="w-4 h-4" />
            </div>
            <div className="relative w-9 h-9 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#64748B] bg-white">
              <LikeIcon className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#EF4444] text-white text-[9px] font-semibold flex items-center justify-center">
                2
              </span>
            </div>
            <div className="relative w-9 h-9 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#64748B] bg-white">
              <BellIcon className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 min-w-[20px] h-4 px-1 rounded-full bg-[#EF4444] text-white text-[9px] font-semibold flex items-center justify-center">
                99+
              </span>
            </div>
            <div className="pt-1 flex items-center justify-center text-[#36499B]">
              <ScalablyIcon className="w-6 h-6" />
            </div>
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col bg-[#FFFFFF]">
        {/* Top Header */}
        <header
          className={`border-b border-[#E5E7EB] bg-[#FFFFFF] ${
            isMobile ? 'px-2.5 py-2.5 space-y-2.5' : isTablet ? 'px-5 py-3.5' : 'px-8 py-4'
          }`}
        >
          <div
            className={`flex gap-3 min-w-0 ${
              isMobile ? 'flex-col' : 'items-center justify-between'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Back"
                className="!w-8 !h-8 rounded-md text-[#232323] hover:bg-[#F8FAFF] shrink-0"
              >
                <ArrowLeftIcon className="w-4 h-4" />
              </Button>
              <h1
                className={`font-medium text-[#111827] min-w-0 break-words ${
                  isMobile ? 'text-[16px] leading-snug' : 'text-[20px]'
                }`}
              >
                Create Identity Migration Campaign
              </h1>
            </div>

            <div className={`flex items-center gap-2 shrink-0 ${isMobile ? 'w-full' : ''}`}>
              <Button
                type="button"
                variant="outline"
                onClick={handleSaveDraft}
                className={`rounded-md !border-[#36499B] !text-[#36499B] hover:!bg-[#EEF2FF] text-[13px] font-medium ${
                  isMobile ? 'flex-1 h-9 px-2.5' : 'h-9 px-4'
                }`}
              >
                {savedNotice ? 'Saved Draft' : 'Save Draft'}
              </Button>
              <Button
                type="button"
                variant="default"
                onClick={handleNext}
                className={`rounded-md !bg-[#36499B] hover:!bg-[#2C3C82] !text-white text-[13px] font-medium ${
                  isMobile ? 'flex-1 h-9 px-2.5' : 'h-9 px-4'
                }`}
              >
                Next: Onboarding Experience
              </Button>
            </div>
          </div>
        </header>

        {/* Body Content */}
        <main
          className={`flex-1 min-w-0 w-full max-w-none ${
            isMobile ? 'px-2.5 py-2.5 space-y-2.5' : isTablet ? 'p-5 space-y-4' : 'px-8 py-6 space-y-5'
          }`}
        >
          {/* 4-Step Progress Stepper */}
          <section
            className={`bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg ${
              isMobile ? 'px-2.5 py-2.5' : 'px-8 py-4'
            }`}
          >
            {isMobile ? (
              <div className="grid grid-cols-2 gap-2">
                {STEPS.map((step) => {
                  const done = step.id < activeStep
                  const current = step.id === activeStep
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setActiveStep(step.id)}
                      className={`flex items-center gap-2 px-2 py-1.5 rounded-md border text-left transition cursor-pointer min-w-0 ${
                        current
                          ? 'border-[#36499B] bg-[#F8FAFF]'
                          : done
                            ? 'border-[#BBF7D0] bg-[#F0FDF4]'
                            : 'border-[#E5E7EB] bg-[#FFFFFF]'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                          done
                            ? 'bg-[#22C55E] text-white'
                            : current
                              ? 'border-2 border-[#36499B] bg-white'
                              : 'border border-[#CBD5E1] bg-[#F1F5F9]'
                        }`}
                      >
                        {done ? (
                          <CheckIcon className="w-3 h-3" />
                        ) : current ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#36499B]" />
                        ) : null}
                      </span>
                      <span
                        className={`text-[11px] font-medium truncate ${
                          done
                            ? 'text-[#16A34A]'
                            : current
                              ? 'text-[#111827]'
                              : 'text-[#64748B]'
                        }`}
                      >
                        {step.short}
                      </span>
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="flex items-start justify-between relative max-w-5xl mx-auto">
                {STEPS.map((step, idx) => {
                  const done = step.id < activeStep
                  const current = step.id === activeStep
                  const lineGreen = step.id < activeStep
                  return (
                    <div key={step.id} className="flex-1 flex flex-col items-center relative min-w-0">
                      {idx < STEPS.length - 1 && (
                        <div
                          className={`absolute top-3 left-1/2 w-full h-[1.5px] ${
                            lineGreen ? 'bg-[#22C55E]' : 'bg-[#E5E7EB]'
                          }`}
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => setActiveStep(step.id)}
                        className="relative z-10 flex flex-col items-center gap-1.5 cursor-pointer group"
                      >
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center transition ${
                            done
                              ? 'bg-[#22C55E] text-white'
                              : current
                                ? 'bg-white border-2 border-[#36499B]'
                                : 'bg-[#F1F5F9] border border-[#E2E8F0]'
                          }`}
                        >
                          {done ? (
                            <CheckIcon className="w-3.5 h-3.5" />
                          ) : current ? (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#36499B]" />
                          ) : null}
                        </span>
                        <span
                          className={`text-[12px] font-medium whitespace-nowrap ${
                            done
                              ? 'text-[#16A34A]'
                              : current
                                ? 'text-[#232323]'
                                : 'text-[#64748B]'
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

          {/* 2-Column Editor + Live Email Preview */}
          <div
            className={`grid gap-4 items-start ${
              isMobile ? 'grid-cols-1 gap-2.5' : 'grid-cols-2 gap-5'
            }`}
          >
            {/* Left: Email Settings & Templates */}
            <section
              className={`bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg min-w-0 ${
                isMobile ? 'px-2.5 py-3 space-y-3' : 'p-6 space-y-5'
              }`}
            >
              <h2 className="text-[15px] font-medium text-[#111827]">
                Email Settings &amp; Templates
              </h2>

              <div className="space-y-1.5 min-w-0">
                <label className="block text-[12px] font-normal text-[#777E90]">
                  Sender Identity Name <span className="text-[#EF4444]">*</span>
                </label>
                <Input
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Enter sender display name"
                  className="w-full rounded-md text-[13px] text-[#232323] border-[#E5E7EB]"
                />
                <p className="text-[11px] text-[#777E90]">
                  This will show as the sender&apos;s display name.
                </p>
              </div>

              <div className="space-y-1.5 min-w-0">
                <label className="block text-[12px] font-normal text-[#777E90]">
                  Subject Line <span className="text-[#EF4444]">*</span>
                </label>
                <Input
                  value={subjectLine}
                  onChange={(e) => setSubjectLine(e.target.value)}
                  placeholder="Enter email subject line"
                  className="w-full rounded-md text-[13px] text-[#232323] border-[#E5E7EB]"
                />
              </div>

              <div
                className={`bg-[#F8FAFC] border border-[#F1F5F9] rounded-md space-y-2.5 ${
                  isMobile ? 'p-2.5' : 'p-4'
                }`}
              >
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <span className="text-[13px] font-medium text-[#111827]">
                    Available Merge Tags
                  </span>
                  {insertedTag && (
                    <span className="text-[11px] text-[#16A34A] font-medium">
                      Added {insertedTag}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {MERGE_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleInsertTag(tag)}
                      className="px-2.5 py-1 rounded bg-[#E0E7FF]/70 hover:bg-[#E0E7FF] text-[#36499B] text-[12px] font-mono transition cursor-pointer"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Right: Email Layout Preview */}
            <section
              className={`bg-[#F8FAFC] border border-[#E5E7EB] rounded-lg min-w-0 ${
                isMobile ? 'px-2.5 py-3 space-y-2.5' : 'p-6 space-y-4'
              }`}
            >
              <div className="flex items-center justify-between gap-2 min-w-0">
                <span className="text-[14px] font-normal text-[#64748B]">
                  Email Layout Preview
                </span>
                <span className="text-[11px] text-[#777E90] truncate">
                  From: {senderName || 'Ascension Esport Team'}
                </span>
              </div>

              <div
                className={`bg-[#FFFFFF] border border-[#E5E7EB] rounded-lg shadow-xs min-w-0 ${
                  isMobile ? 'p-3 space-y-3' : 'p-6 space-y-4'
                }`}
              >
                {/* Cybersecurity Network Banner */}
                <div className="w-full h-[112px] rounded-md overflow-hidden relative bg-gradient-to-r from-[#020817] via-[#0A2558] to-[#020817] flex items-center justify-center border border-[#1E3A8A]/40">
                  <svg
                    viewBox="0 0 480 120"
                    className="w-full h-full opacity-90"
                    preserveAspectRatio="xMidYMid slice"
                    aria-hidden="true"
                  >
                    <defs>
                      <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0" />
                      </radialGradient>
                    </defs>
                    <circle cx="240" cy="60" r="56" fill="url(#nodeGlow)" />
                    <g stroke="#3B82F6" strokeOpacity="0.45" strokeWidth="1" fill="none">
                      <line x1="60" y1="60" x2="150" y2="30" />
                      <line x1="60" y1="60" x2="150" y2="90" />
                      <line x1="150" y1="30" x2="240" y2="60" />
                      <line x1="150" y1="90" x2="240" y2="60" />
                      <line x1="240" y1="60" x2="330" y2="30" />
                      <line x1="240" y1="60" x2="330" y2="90" />
                      <line x1="330" y1="30" x2="420" y2="60" />
                      <line x1="330" y1="90" x2="420" y2="60" />
                      <circle cx="240" cy="60" r="24" stroke="#93C5FD" strokeOpacity="0.7" />
                      <circle cx="240" cy="60" r="38" strokeDasharray="3 3" />
                    </g>
                    <g fill="#93C5FD">
                      <circle cx="60" cy="60" r="3" />
                      <circle cx="150" cy="30" r="3" />
                      <circle cx="150" cy="90" r="3" />
                      <circle cx="330" cy="30" r="3" />
                      <circle cx="330" cy="90" r="3" />
                      <circle cx="420" cy="60" r="3" />
                    </g>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-between px-6 pointer-events-none">
                    <div className="w-9 h-9 rounded-md border border-[#60A5FA]/50 bg-[#0F172A]/70 flex items-center justify-center text-[#93C5FD]">
                      <LockIcon className="w-4 h-4" />
                    </div>
                    <div className="w-11 h-11 rounded-full border border-[#93C5FD]/70 bg-[#1E3A8A]/60 flex items-center justify-center text-[#DBEAFE] shadow-sm">
                      <ShieldIcon className="w-5 h-5" />
                    </div>
                    <div className="w-9 h-9 rounded-md border border-[#60A5FA]/50 bg-[#0F172A]/70 flex items-center justify-center text-[#93C5FD]">
                      <LockIcon className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                <h3 className="text-[16px] font-semibold text-[#111827] leading-snug break-words">
                  {subjectLine ||
                    'Action Required: Claim your official Scalably ID and Dream Partner Pass'}
                </h3>

                <p className="text-[13px] text-[#232323]">
                  Hello <span className="font-mono">{'{{member_name}}'}</span>,
                </p>

                <p className="text-[13px] text-[#64748B] leading-relaxed break-words">
                  We are upgrading our membership infrastructure to Scalably ID. Click below to
                  confirm your account, customize your profile handle, and receive your digital
                  membership pass.
                </p>

                <div className="pt-1 pb-2 flex justify-center">
                  <Button
                    type="button"
                    variant="default"
                    onClick={() => {
                      setPreviewClaimed(true)
                      window.setTimeout(() => setPreviewClaimed(false), 1500)
                    }}
                    className={`rounded-md !bg-[#36499B] hover:!bg-[#2C3C82] !text-white text-[13px] font-medium h-10 px-6 ${
                      isMobile ? 'w-full' : ''
                    }`}
                  >
                    {previewClaimed ? 'Preview Triggered!' : 'Claim My Scalably ID'}
                  </Button>
                </div>

                <div className="pt-3 border-t border-[#E5E7EB]">
                  <p className="text-[11px] text-[#94A3B8] leading-relaxed break-words">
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
