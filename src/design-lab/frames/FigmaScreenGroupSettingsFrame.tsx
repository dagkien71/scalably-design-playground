import React, { useState } from 'react'
import { ArrowLeft, ChevronRight, Mail, MessageCircle } from 'lucide-react'
import { useArtboardDevice } from '../useArtboardDevice'
import { LabModal } from '../labPortal'

type SettingsNav = 'alias' | 'analytics' | 'channels' | 'login'

const NAV_ITEMS: { id: SettingsNav; label: string }[] = [
  { id: 'alias', label: 'Group Alias' },
  { id: 'analytics', label: 'Analytics & Tracking' },
  { id: 'channels', label: 'Channel Settings' },
  { id: 'login', label: 'Login/Register Requirement' }
]

export default function FigmaScreenGroupSettingsFrame() {
  const { containerRef, isMobile } = useArtboardDevice()
  const [activeNav, setActiveNav] = useState<SettingsNav>('channels')
  const [lineConfigured, setLineConfigured] = useState(false)
  const [emailConfigured, setEmailConfigured] = useState(false)
  const [modalChannel, setModalChannel] = useState<'line' | 'email' | null>(null)
  const [channelInput, setChannelInput] = useState('')

  const handleSaveChannel = (e: React.FormEvent) => {
    e.preventDefault()
    if (modalChannel === 'line') setLineConfigured(true)
    if (modalChannel === 'email') setEmailConfigured(true)
    setModalChannel(null)
    setChannelInput('')
  }

  return (
    <div ref={containerRef} className={`w-full min-h-screen bg-white text-[#232323] font-sans ${isMobile ? 'px-2 py-2.5' : 'px-8 py-6'}`}>
      <div className={`max-w-5xl mx-auto flex ${isMobile ? 'flex-col gap-3' : 'gap-8 items-start'}`}>
        {/* Left Navigation */}
        <aside className={`${isMobile ? 'w-full' : 'w-[260px] shrink-0'} space-y-2`}>
          <div className="flex items-center gap-2 pb-2">
            <ArrowLeft className="w-4 h-4 text-[#232323]" />
            <h1 className="text-[16px] font-semibold text-[#232323]">Group Settings</h1>
          </div>

          <nav className={isMobile ? 'flex flex-wrap gap-1.5' : 'space-y-1'}>
            {NAV_ITEMS.map((item) => {
              const active = activeNav === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`${
                    isMobile ? 'px-2.5 py-1.5 rounded-md border text-[11px]' : 'w-full px-3 py-2.5 rounded-lg text-[13px] flex items-center justify-between'
                  } font-medium cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#EEF2FF] text-[#232323] border-[#C7D2FE]'
                      : 'text-[#232323] hover:bg-[#F8FAFF] border-[#E6E8EC]'
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  {!isMobile && <ChevronRight className="w-4 h-4 text-[#7D848F] shrink-0" />}
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Right Content */}
        <main className="flex-1 min-w-0 space-y-3">
          <div>
            <h2 className="text-[16px] font-semibold text-[#232323]">
              {NAV_ITEMS.find((n) => n.id === activeNav)?.label}
            </h2>
            <p className="text-[12px] text-[#7D848F] mt-0.5">
              Connect/Verify to send notifications and messages to members via Community Channels
            </p>
          </div>

          {activeNav === 'channels' ? (
            <div className="space-y-3">
              {/* LINE Card */}
              <div className={`bg-white border border-[#E6E8EC] rounded-lg ${isMobile ? 'px-2.5 py-2.5' : 'p-4'} space-y-2`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-md bg-[#06C755] text-white flex items-center justify-center shrink-0">
                      <MessageCircle className="w-4 h-4" />
                    </div>
                    <span className="text-[13px] font-semibold text-[#232323]">LINE</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                        lineConfigured
                          ? 'bg-[#ECFDF5] text-[#059669]'
                          : 'bg-[#E5E7EB] text-[#6B7280]'
                      }`}
                    >
                      {lineConfigured ? 'Configured' : 'Not Configured'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setModalChannel('line')}
                      className="h-8 px-3.5 rounded-md border border-[#36499B] bg-white hover:bg-[#EEF2FF] text-[#36499B] text-[12px] font-medium cursor-pointer"
                    >
                      {lineConfigured ? 'Edit' : 'Set Up'}
                    </button>
                  </div>
                </div>
                <p className="text-[12px] text-[#5B6370]">
                  Set up your LINE Official Account to send notifications and messages to members via LINE.
                </p>
              </div>

              {/* Email Card */}
              <div className={`bg-white border border-[#E6E8EC] rounded-lg ${isMobile ? 'px-2.5 py-2.5' : 'p-4'} space-y-2`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-md bg-[#EEF2FF] text-[#36499B] flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <span className="text-[13px] font-semibold text-[#232323]">Email</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                        emailConfigured
                          ? 'bg-[#ECFDF5] text-[#059669]'
                          : 'bg-[#E5E7EB] text-[#6B7280]'
                      }`}
                    >
                      {emailConfigured ? 'Configured' : 'Not Configured'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setModalChannel('email')}
                      className="h-8 px-3.5 rounded-md border border-[#36499B] bg-white hover:bg-[#EEF2FF] text-[#36499B] text-[12px] font-medium cursor-pointer"
                    >
                      {emailConfigured ? 'Edit' : 'Set Up'}
                    </button>
                  </div>
                </div>
                <p className="text-[12px] text-[#5B6370]">
                  Set up your Email Official Account to send notifications and messages to members via Email.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#E6E8EC] rounded-lg p-4 text-[12px] text-[#5B6370]">
              Configure {NAV_ITEMS.find((n) => n.id === activeNav)?.label} settings for this community.
            </div>
          )}
        </main>
      </div>

      {modalChannel && (
        <LabModal onClose={() => setModalChannel(null)}>
          <form
            onSubmit={handleSaveChannel}
            className="bg-white border border-[#E6E8EC] rounded-lg p-4 w-full max-w-[380px] space-y-3 shadow-lg"
          >
            <h3 className="text-[14px] font-semibold text-[#232323]">
              Set Up {modalChannel === 'line' ? 'LINE Official Account' : 'Email Channel'}
            </h3>
            <input
              type="text"
              required
              value={channelInput}
              onChange={(e) => setChannelInput(e.target.value)}
              placeholder={modalChannel === 'line' ? 'Channel Secret / LIFF ID' : 'sender@community.com'}
              className="w-full h-9 px-3 rounded-md border border-[#E6E8EC] text-[12px] outline-none focus:border-[#36499B]"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalChannel(null)}
                className="h-8 px-3 rounded-md border border-[#E6E8EC] text-[12px] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-8 px-3.5 rounded-md bg-[#36499B] text-white text-[12px] font-medium cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>
        </LabModal>
      )}
    </div>
  )
}
