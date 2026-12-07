import React, { useState } from 'react'
import {
  ArrowLeftIcon,
  Button,
  CheckIcon,
  ChevronRightIcon,
  Input,
  LineIcon,
  MessageIcon
} from '@scalably/ui'
import { LabModal } from '../labPortal'
import { useArtboardDevice } from '../useArtboardDevice'

type SettingsSection = 'alias' | 'analytics' | 'channels' | 'auth'

const MENU_ITEMS: { id: SettingsSection; label: string }[] = [
  { id: 'alias', label: 'Group Alias' },
  { id: 'analytics', label: 'Analytics & Tracking' },
  { id: 'channels', label: 'Channel Settings' },
  { id: 'auth', label: 'Login/Register Requirement' }
]

export default function FigmaGroupChannelSettingsFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const [activeSection, setActiveSection] = useState<SettingsSection>('channels')
  const [mobileShowDetail, setMobileShowDetail] = useState(true)

  const [lineConfigured, setLineConfigured] = useState(false)
  const [emailConfigured, setEmailConfigured] = useState(false)
  const [setupTarget, setSetupTarget] = useState<'line' | 'email' | null>(null)
  const [channelId, setChannelId] = useState('1657890123')
  const [senderEmail, setSenderEmail] = useState('noreply@lumaris.community')
  const [groupAlias, setGroupAlias] = useState('lumaris')

  const renderChannelCard = (kind: 'line' | 'email') => {
    const isLine = kind === 'line'
    const configured = isLine ? lineConfigured : emailConfigured
    const title = isLine ? 'LINE' : 'Email'
    const desc = isLine
      ? 'Set up your LINE Official Account to send notifications and messages to members via LINE.'
      : 'Set up your Email Official Account to send notifications and messages to members via Email.'

    return (
      <div
        key={kind}
        className={`bg-white border border-[#E5E7EB] rounded-lg ${
          isMobile ? 'p-3.5 space-y-2.5' : 'p-5 space-y-3'
        }`}
      >
        <div
          className={`flex ${
            isMobile
              ? 'flex-col gap-2.5'
              : 'items-center justify-between gap-4'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            {isLine ? (
              <div className="w-8 h-8 rounded-full bg-[#06C755] text-white flex items-center justify-center shrink-0">
                <LineIcon className="w-4 h-4" />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#EEF2FF] text-[#36499B] flex items-center justify-center shrink-0">
                <MessageIcon className="w-4 h-4" />
              </div>
            )}
            <span className="text-[15px] font-medium text-[#111827]">{title}</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span
              className={`rounded px-3 py-1 text-[12px] font-medium ${
                configured
                  ? 'bg-[#ECFDF5] text-[#15803D]'
                  : 'bg-[#E5E7EB] text-[#6B7280]'
              }`}
            >
              {configured ? 'Configured' : 'Not Configured'}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSetupTarget(kind)}
              className="rounded-md border-[#36499B] text-[#36499B] hover:bg-[#EEF2FF] font-medium whitespace-nowrap"
            >
              {configured ? 'Manage' : 'Set Up'}
            </Button>
          </div>
        </div>

        <p className="text-[13px] text-[#4B5563] leading-relaxed">{desc}</p>
      </div>
    )
  }

  const renderDetailContent = () => {
    if (activeSection === 'channels') {
      return (
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-[18px] font-medium text-[#111827]">Channel Settings</h2>
            <p className="text-[13px] text-[#6B7280]">
              Connect/Verify to send notifications and messages to members via Community Channels
            </p>
          </div>

          <div className="space-y-3">
            {renderChannelCard('line')}
            {renderChannelCard('email')}
          </div>
        </div>
      )
    }

    if (activeSection === 'alias') {
      return (
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-[18px] font-medium text-[#111827]">Group Alias</h2>
            <p className="text-[13px] text-[#6B7280]">
              Customize your community public URL slug.
            </p>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-lg p-5 space-y-3">
            <label className="block text-[12px] font-medium text-[#232323]">Alias Slug</label>
            <Input
              value={groupAlias}
              onChange={(e) => setGroupAlias(e.target.value)}
              className="w-full rounded-md border-[#E5E7EB] text-[13px]"
            />
          </div>
        </div>
      )
    }

    return (
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-[18px] font-medium text-[#111827]">
            {MENU_ITEMS.find((m) => m.id === activeSection)?.label}
          </h2>
          <p className="text-[13px] text-[#6B7280]">
            Configure settings for this section.
          </p>
        </div>
        <div className="bg-white border border-[#E5E7EB] rounded-lg p-5 text-[13px] text-[#6B7280]">
          Standard configuration active.
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="w-full min-h-screen bg-[#FFFFFF] text-[#111827] font-sans"
    >
      <div
        className={`max-w-[1320px] mx-auto ${
          isMobile
            ? 'px-2.5 py-3'
            : isTablet
              ? 'px-5 py-6 flex gap-6 items-start'
              : 'px-10 py-8 flex gap-10 items-start'
        }`}
      >
        {/* Left Navigation Column */}
        {(!isMobile || !mobileShowDetail) && (
          <aside className={isMobile ? 'w-full space-y-3' : 'w-[280px] shrink-0 space-y-4'}>
            <div className="flex items-center gap-2.5 px-2">
              <Button
                variant="ghost"
                size="sm"
                aria-label="Back"
                className="!p-1.5 !min-w-0 text-[#111827]"
              >
                <ArrowLeftIcon className="w-4 h-4" />
              </Button>
              <h1 className="text-[18px] font-medium text-[#111827]">Group Settings</h1>
            </div>

            <nav className="space-y-1">
              {MENU_ITEMS.map((item) => {
                const active = item.id === activeSection
                return (
                  <Button
                    key={item.id}
                    variant="ghost"
                    size="md"
                    onClick={() => {
                      setActiveSection(item.id)
                      if (isMobile) setMobileShowDetail(true)
                    }}
                    className={`w-full !justify-between !px-4 !py-3 !h-auto rounded-lg text-[14px] font-normal ${
                      active
                        ? '!bg-[#E8EEF8] !text-[#111827] !font-medium'
                        : '!text-[#111827] hover:!bg-[#F9FAFB]'
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                    <ChevronRightIcon className="w-4 h-4 text-[#4B5563] shrink-0" />
                  </Button>
                )
              })}
            </nav>
          </aside>
        )}

        {/* Right Detail Panel */}
        {(!isMobile || mobileShowDetail) && (
          <main className="flex-1 min-w-0">
            {isMobile && (
              <div className="mb-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setMobileShowDetail(false)}
                  className="!px-1 text-[13px] text-[#36499B]"
                >
                  <ArrowLeftIcon className="w-3.5 h-3.5 mr-1" />
                  <span>Group Settings</span>
                </Button>
              </div>
            )}
            {renderDetailContent()}
          </main>
        )}
      </div>

      {/* Set Up Modal */}
      <LabModal
        open={setupTarget !== null}
        onClose={() => setSetupTarget(null)}
        title={setupTarget === 'line' ? 'Set Up LINE Channel' : 'Set Up Email Channel'}
      >
        <div className="space-y-4">
          {setupTarget === 'line' ? (
            <div className="space-y-1.5">
              <label className="block text-[12px] font-medium text-[#232323]">
                LINE Channel ID
              </label>
              <Input
                value={channelId}
                onChange={(e) => setChannelId(e.target.value)}
                className="w-full rounded-md border-[#E5E7EB] text-[13px]"
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="block text-[12px] font-medium text-[#232323]">
                Verified Sender Email
              </label>
              <Input
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                className="w-full rounded-md border-[#E5E7EB] text-[13px]"
              />
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSetupTarget(null)}
              className="rounded-md border-[#E5E7EB]"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (setupTarget === 'line') setLineConfigured(true)
                if (setupTarget === 'email') setEmailConfigured(true)
                setSetupTarget(null)
              }}
              className="bg-[#36499B] text-white rounded-md"
            >
              <CheckIcon className="w-3.5 h-3.5 mr-1" />
              <span>Save &amp; Verify</span>
            </Button>
          </div>
        </div>
      </LabModal>
    </div>
  )
}
