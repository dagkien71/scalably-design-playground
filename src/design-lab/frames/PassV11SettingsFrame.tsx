import React, { useState } from 'react'
import {
  Alert,
  ArrowLeftIcon,
  Button,
  CheckIcon,
  ChevronRightIcon,
  Input,
  LineIcon,
  RadioGroup,
  Select,
  StatusBadge,
  Switch,
  Textarea
} from '@scalably/ui'
import {
  ScalablyProjectCard,
  ScalablyProjectSidebarShell
} from '../ScalablyProjectShell'
import { LabModal } from '../labPortal'
import { navigateLabFlow } from '../labFlowNav'
import { useLabLocale } from '../labLocale'
import { useArtboardDevice } from '../useArtboardDevice'
import {
  V11_FRAME_IDS,
  V11_NAV_SECTIONS,
  getV11ActiveGroup,
  getV11Communities,
  handleV11SidebarNav,
  patchV11Group,
  setV11SettingsKey,
  switchV11Group,
  usePassV11Store,
  type V11SettingsKey
} from '../passV11Store'

interface SettingsItemSpec {
  key: V11SettingsKey
  labelEn: string
  labelJa: string
  subEn?: string
  subJa?: string
}

// Strict DEC-09 Top-to-Bottom Official Order (Pause & Archive at the very bottom)
const DEC09_SETTINGS_ORDER: SettingsItemSpec[] = [
  {
    key: 'channels',
    labelEn: '1. Connected channels',
    labelJa: '1. 連携チャネル (Connected channels)',
    subEn: 'LINE & Email · Default #1',
    subJa: 'LINE・Email（既定表示）'
  },
  {
    key: 'login-requirement',
    labelEn: '2. Login / Register Requirement',
    labelJa: '2. ログイン・登録要件'
  },
  {
    key: 'general-settings',
    labelEn: '3. General Settings',
    labelJa: '3. 一般設定 (Alias & Edit Group)'
  },
  {
    key: 'analytics',
    labelEn: '4. Analytics & Tracking',
    labelJa: '4. アナリティクス設定'
  },
  {
    key: 'group-privacy',
    labelEn: '5. Group Privacy',
    labelJa: '5. グループ公開設定'
  },
  {
    key: 'frequency-cap',
    labelEn: '6. Frequency Cap',
    labelJa: '6. 配信頻度制限 (Frequency Cap)',
    subEn: 'Kept in Release 1',
    subJa: 'Release 1 維持項目'
  },
  {
    key: 'pause-group',
    labelEn: '7. Pause Group',
    labelJa: '7. グループ一時停止 (Pause Group)'
  },
  {
    key: 'archive-group',
    labelEn: '8. Archive Group',
    labelJa: '8. アーカイブ (Archive Group)'
  }
]

export default function PassV11SettingsFrame() {
  const state = usePassV11Store()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { containerRef, isMobile } = useArtboardDevice()

  const group = getV11ActiveGroup()
  const activeKey = state.settingsKey
  const [mobileDetail, setMobileDetail] = useState(false)
  const [savedBanner, setSavedBanner] = useState<string | null>(null)
  const [archiveModalOpen, setArchiveModalOpen] = useState(false)

  const pickKey = (k: V11SettingsKey) => {
    setV11SettingsKey(k)
    setSavedBanner(null)
    if (isMobile) setMobileDetail(true)
  }

  const renderMenu = () => (
    <div className="bg-white border border-[#E6E8EC] rounded-lg p-2 space-y-1 min-w-0">
      {DEC09_SETTINGS_ORDER.map((item) => {
        const active = activeKey === item.key
        return (
          <Button
            key={item.key}
            variant={active ? 'secondary' : 'ghost'}
            size="md"
            onClick={() => pickKey(item.key)}
            className={`!w-full !justify-between !px-3 !py-2.5 !h-auto !text-left ${
              active ? '!bg-[#EEF2FF] !text-[#36499B]' : '!bg-white !text-[#232323]'
            }`}
            rightIcon={<ChevronRightIcon className={`w-4 h-4 shrink-0 ${active ? 'text-[#36499B]' : 'text-[#777E90]'}`} />}
          >
            <span className="min-w-0 flex-1 text-left">
              <span className={`block text-[13px] truncate ${active ? 'font-medium text-[#36499B]' : 'font-normal text-[#232323]'}`}>
                {isJa ? item.labelJa : item.labelEn}
              </span>
              {(item.subEn || item.subJa) && (
                <span className="block text-[11px] font-normal text-[#777E90] truncate">
                  {isJa ? item.subJa : item.subEn}
                </span>
              )}
            </span>
          </Button>
        )
      })}
    </div>
  )

  const renderDetail = () => {
    const spec = DEC09_SETTINGS_ORDER.find((s) => s.key === activeKey) ?? DEC09_SETTINGS_ORDER[0]
    return (
      <ScalablyProjectCard
        title={isJa ? spec.labelJa : spec.labelEn}
        contentClassName={isMobile ? '!px-2.5 !py-3 space-y-3' : '!p-5 space-y-4'}
      >
        {savedBanner && <Alert status="success" variant="soft" title={savedBanner} />}

        {activeKey === 'channels' && (
          <div className="space-y-4">
            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC]">
              {/* LINE Official Account Card */}
              <div className="p-3.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <LineIcon className="w-5 h-5 text-[#06C755] shrink-0" />
                    <span className="text-[14px] font-medium text-[#232323]">LINE</span>
                    <StatusBadge
                      status={group.lineConnected ? 'success' : 'warning'}
                      variant="soft"
                      size="sm"
                    >
                      {group.lineConnected
                        ? isJa ? '接続済み' : 'Connected'
                        : isJa ? '未設定' : 'Not Configured'}
                    </StatusBadge>
                  </div>
                  <div data-figma-component="Scalably / Button / Primary">
                    <Button
                      size="sm"
                      variant={group.lineConnected ? 'outline' : 'default'}
                      onClick={() => {
                        patchV11Group({ lineConnected: !group.lineConnected })
                        setSavedBanner(isJa ? 'LINEチャネルを更新しました。' : 'LINE channel updated.')
                      }}
                    >
                      {group.lineConnected ? (isJa ? '設定を開く' : 'Open Settings') : (isJa ? '設定する' : 'Setup LINE')}
                    </Button>
                  </div>
                </div>
                <p className="text-[12px] text-[#777E90]">
                  {isJa
                    ? 'LINEは参加時のログイン認証と通知配信の両方に使用されます。'
                    : 'LINE được dùng cho cả đăng nhập khi tham gia và gửi thông báo.'}
                </p>
              </div>

              {/* Email Card */}
              <div className="p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[14px] font-medium text-[#232323]">Email</div>
                  <div className="text-[12px] text-[#777E90]">
                    {isJa ? 'トランザクション通知・招待メール送信' : 'Transactional receipts & member invites'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={group.emailConnected ? 'success' : 'inactive'} variant="soft" size="sm">
                    {group.emailConnected ? 'Active' : 'Off'}
                  </StatusBadge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => patchV11Group({ emailConnected: !group.emailConnected })}
                  >
                    {group.emailConnected ? 'Configure' : 'Enable'}
                  </Button>
                </div>
              </div>

              {/* Stripe Connect link for Paid Passes */}
              <div className="p-3.5 flex flex-wrap items-center justify-between gap-2 bg-[#F8FAFF]">
                <div>
                  <div className="text-[13px] font-medium text-[#232323]">Stripe Connect (Paid Pass Payouts)</div>
                  <div className="text-[11px] text-[#777E90]">
                    {isJa ? '有料パスのPublishおよびストア掲載時に検証されます' : 'Required only when Publishing or Listing Paid Passes'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={group.stripeConnected ? 'success' : 'error'} variant="soft" size="sm">
                    {group.stripeConnected ? 'Ready' : 'Not Connected'}
                  </StatusBadge>
                  <Button
                    size="sm"
                    variant={group.stripeConnected ? 'outline' : 'default'}
                    onClick={() => {
                      patchV11Group({ stripeConnected: !group.stripeConnected })
                      setSavedBanner(isJa ? 'Stripe接続状態を更新しました。' : 'Updated Stripe readiness.')
                    }}
                  >
                    {group.stripeConnected ? 'Disconnect' : 'Connect Stripe'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeKey === 'login-requirement' && (
          <div className="space-y-3">
            <Select
              label={isJa ? '参加時のログイン方式' : 'Member Login / Register Requirement'}
              value={group.loginRequirement}
              onChange={(v) => {
                patchV11Group({ loginRequirement: (typeof v === 'string' ? v : 'email_or_line') as typeof group.loginRequirement })
                setSavedBanner('Saved Login/Register requirement.')
              }}
              options={[
                { value: 'email_or_line', label: 'Email or LINE' },
                { value: 'line_only', label: 'LINE Required' },
                { value: 'verified_email', label: 'Verified Email Required' }
              ]}
            />
          </div>
        )}

        {activeKey === 'general-settings' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="block text-[12px] font-medium text-[#232323]">Group Alias</label>
              <Input
                value={group.alias}
                onChange={(e) => patchV11Group({ alias: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[12px] font-medium text-[#232323]">Group Name</label>
              <Input value={group.name} onChange={(e) => patchV11Group({ name: e.target.value })} />
            </div>
            <div className="space-y-1">
              <label className="block text-[12px] font-medium text-[#232323]">Description</label>
              <Textarea rows={3} value={group.description} onChange={(e) => patchV11Group({ description: e.target.value })} />
            </div>
            <Button
              size="md"
              variant="default"
              leftIcon={<CheckIcon className="w-4 h-4" />}
              onClick={() => setSavedBanner('Saved General Settings.')}
            >
              Save General Settings
            </Button>
          </div>
        )}

        {activeKey === 'analytics' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="block text-[12px] font-medium text-[#232323]">Analytics Measurement ID</label>
              <Input
                value={group.analyticsId}
                onChange={(e) => patchV11Group({ analyticsId: e.target.value })}
                placeholder="G-XXXXXXXXXX"
              />
            </div>
            <Button size="sm" variant="default" onClick={() => setSavedBanner('Saved Analytics ID.')}>
              Save Tracking
            </Button>
          </div>
        )}

        {activeKey === 'group-privacy' && (
          <div className="space-y-3">
            <RadioGroup
              value={group.privacy}
              onChange={(v) => {
                patchV11Group({ privacy: v as 'public' | 'private' })
                setSavedBanner('Saved Group Privacy.')
              }}
              options={[
                { value: 'public', label: 'Public Group', description: 'Discoverable with Public Store listings' },
                { value: 'private', label: 'Private Group', description: 'Invite links only' }
              ]}
            />
          </div>
        )}

        {activeKey === 'frequency-cap' && (
          <div className="space-y-3">
            <p className="text-[12px] text-[#777E90]">
              {isJa
                ? 'Release 1ではここでアクセス可能（Release 3でDirect Marketing設定へ移行予定）。'
                : 'Temporarily preserved in Group Settings for Release 1 prior to Release 3 Direct Marketing migration.'}
            </p>
            <Switch
              checked={group.frequencyCapEnabled}
              label="Enable Weekly Cap"
              onChange={(e) => patchV11Group({ frequencyCapEnabled: e.target.checked })}
            />
            {group.frequencyCapEnabled && (
              <div className="max-w-[180px] space-y-1">
                <label className="block text-[12px] font-medium text-[#232323]">Max messages / week</label>
                <Input
                  value={String(group.frequencyCapWeekly)}
                  onChange={(e) =>
                    patchV11Group({ frequencyCapWeekly: Math.max(1, Number(e.target.value.replace(/[^\d]/g, '')) || 1) })
                  }
                />
              </div>
            )}
            <Button size="sm" variant="default" onClick={() => setSavedBanner('Saved Frequency Cap.')}>
              Save Frequency Cap
            </Button>
          </div>
        )}

        {activeKey === 'pause-group' && (
          <div className="space-y-3">
            <Alert
              status={group.paused ? 'warning' : 'info'}
              variant="soft"
              title={group.paused ? 'Group is Paused' : 'Group is Running'}
              description="Pausing halts new checkouts/joins while keeping existing member Passes intact."
            />
            <Button
              variant={group.paused ? 'default' : 'outline'}
              onClick={() => {
                patchV11Group({ paused: !group.paused })
                setSavedBanner(group.paused ? 'Group resumed.' : 'Group paused.')
              }}
            >
              {group.paused ? 'Resume Group' : 'Pause Group'}
            </Button>
          </div>
        )}

        {activeKey === 'archive-group' && (
          <div className="space-y-3">
            <Alert
              status={group.archived ? 'error' : 'warning'}
              variant="soft"
              title={group.archived ? 'Group Archived' : 'Archive Group (Final Action)'}
              description="Locks the Group as read-only archive while retaining historical purchase & invoice records."
            />
            <Button variant="destructive" onClick={() => setArchiveModalOpen(true)}>
              {group.archived ? 'Restore Group' : 'Archive Group'}
            </Button>
          </div>
        )}
      </ScalablyProjectCard>
    )
  }

  return (
    <div ref={containerRef} className="w-full min-h-screen bg-[#F8FAFF] text-[#232323]">
      <ScalablyProjectSidebarShell
        activeNavKey="settings"
        sections={V11_NAV_SECTIONS}
        onSelectNav={(nav) => handleV11SidebarNav(nav, (id) => navigateLabFlow(id))}
        communities={getV11Communities()}
        activeCommunityId={group.id}
        onSelectCommunity={(c) => switchV11Group(c.id)}
        backLabel={isJa ? 'Passes一覧へ' : 'Back to Passes'}
        onBack={() => navigateLabFlow(V11_FRAME_IDS.list)}
        title={isJa ? 'Group Settings' : 'Group Settings'}
        subtitle="DEC-09 Official Order · Opens #1 Connected channels by default"
      >
        {isMobile ? (
          !mobileDetail ? (
            renderMenu()
          ) : (
            <div className="space-y-2.5">
              <Button
                size="sm"
                variant="outline"
                leftIcon={<ArrowLeftIcon className="w-3.5 h-3.5" />}
                onClick={() => setMobileDetail(false)}
              >
                All Group Settings
              </Button>
              {renderDetail()}
            </div>
          )
        ) : (
          <div className="grid grid-cols-[276px_minmax(0,1fr)] gap-4 items-start min-w-0">
            {renderMenu()}
            {renderDetail()}
          </div>
        )}

        <LabModal
          isOpen={archiveModalOpen}
          onClose={() => setArchiveModalOpen(false)}
          title="Archive Group"
          size="sm"
        >
          <div className="space-y-3">
            <p className="text-[13px] text-[#232323]">
              {group.archived ? `Restore “${group.name}”?` : `Archive “${group.name}”?`}
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#E6E8EC]">
              <Button size="sm" variant="outline" onClick={() => setArchiveModalOpen(false)}>Cancel</Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  patchV11Group({ archived: !group.archived })
                  setArchiveModalOpen(false)
                  setSavedBanner('Archive status updated.')
                }}
              >
                Confirm
              </Button>
            </div>
          </div>
        </LabModal>
      </ScalablyProjectSidebarShell>
    </div>
  )
}
