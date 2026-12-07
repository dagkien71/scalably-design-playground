import React, { useState } from 'react'
import {
  Alert,
  ArrowLeftIcon,
  Button,
  CheckIcon,
  ChevronRightIcon,
  Input,
  RadioGroup,
  StatusBadge,
  Switch,
  Textarea
} from '@scalably/ui'
import { ScalablyProjectCard, ScalablyProjectSidebarShell } from '../ScalablyProjectShell'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { LabModal } from '../labPortal'
import { FEAT003_NAV_SECTIONS } from './Feat003Shared'

type SettingsSectionId =
  | 'connected-channels'
  | 'edit-group'
  | 'group-privacy'
  | 'pause-group'
  | 'archive-group'
  | 'analytics-tracking'
  | 'frequency-cap'
  | 'stripe-payments'

interface SettingsMenuSpec {
  id: SettingsSectionId
  en: string
  ja: string
  group: 'primary' | 'retained'
}

/** Strict Yama priority order: Connected channels -> Edit Group -> Group Privacy -> Pause Group -> Archive Group + retained Frequency Cap / Analytics */
const SETTINGS_MENU: SettingsMenuSpec[] = [
  { id: 'connected-channels', en: 'Connected channels', ja: '連携チャネル', group: 'primary' },
  { id: 'edit-group', en: 'Edit Group', ja: 'グループ編集', group: 'primary' },
  { id: 'group-privacy', en: 'Group Privacy', ja: 'グループ公開範囲', group: 'primary' },
  { id: 'pause-group', en: 'Pause Group', ja: 'グループ一時停止', group: 'primary' },
  { id: 'archive-group', en: 'Archive Group', ja: 'グループアーカイブ', group: 'primary' },
  { id: 'analytics-tracking', en: 'Analytics & Tracking', ja: 'アクセス解析・計測', group: 'retained' },
  { id: 'frequency-cap', en: 'Frequency Cap', ja: '配信頻度上限 (Frequency Cap)', group: 'retained' },
  { id: 'stripe-payments', en: 'Stripe & Payouts', ja: 'Stripe 決済・受取設定', group: 'retained' }
]

export default function Feat003GroupSettingsFrame() {
  const { containerRef, isMobile } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'

  const [activeSection, setActiveSection] = useState<SettingsSectionId>('connected-channels')
  const [mobileShowDetail, setMobileShowDetail] = useState(false)

  // States
  const [lineConnected, setLineConnected] = useState(true)
  const [emailConnected, setEmailConnected] = useState(false)
  const [stripeReady, setStripeReady] = useState(true)
  const [groupName, setGroupName] = useState('Lumaris')
  const [groupAlias, setGroupAlias] = useState('lumaris-hub12')
  const [groupBio, setGroupBio] = useState(
    'Official Japanese creative community & digital pass hub.'
  )
  const [groupPrivacy, setGroupPrivacy] = useState<'public' | 'private'>('public')
  const [requireApproval, setRequireApproval] = useState(false)
  const [groupPaused, setGroupPaused] = useState(false)
  const [frequencyCapLimit, setFrequencyCapLimit] = useState('3 messages / week')
  const [archiveModalOpen, setArchiveModalOpen] = useState(false)
  const [savedNotice, setSavedNotice] = useState<string | null>(null)

  const showSaved = (msg: string) => {
    setSavedNotice(msg)
    window.setTimeout(() => setSavedNotice(null), 2400)
  }

  const handleSelectSection = (id: SettingsSectionId) => {
    setActiveSection(id)
    setMobileShowDetail(true)
  }

  const primaryItems = SETTINGS_MENU.filter((m) => m.group === 'primary')
  const retainedItems = SETTINGS_MENU.filter((m) => m.group === 'retained')
  const currentSpec = SETTINGS_MENU.find((m) => m.id === activeSection) ?? SETTINGS_MENU[0]

  const renderMenuList = () => (
    <div className="space-y-3 min-w-0">
      <div className="space-y-1">
        {primaryItems.map((item) => {
          const active = item.id === activeSection
          return (
            <Button
              key={item.id}
              variant="text"
              onClick={() => handleSelectSection(item.id)}
              className={`w-full !justify-between !h-10 !px-3 !rounded-md !border-0 !text-[13px] ${
                active && !isMobile
                  ? '!bg-[#E1EAF8] !text-[#36499B] !font-medium'
                  : '!bg-transparent !text-[#232323] hover:!bg-[#F8FAFF]'
              }`}
            >
              <span className="truncate">{isJa ? item.ja : item.en}</span>
              <ChevronRightIcon
                className={`w-4 h-4 shrink-0 ${
                  active && !isMobile ? 'text-[#36499B]' : 'text-[#777E90]'
                }`}
              />
            </Button>
          )
        })}
      </div>

      <div className="pt-2.5 border-t border-[#E6E8EC] space-y-1">
        <div className="px-3 pb-1 text-[11px] font-medium text-[#777E90]">
          {isJa ? 'その他の設定（既存項目）' : 'Additional Settings'}
        </div>
        {retainedItems.map((item) => {
          const active = item.id === activeSection
          return (
            <Button
              key={item.id}
              variant="text"
              onClick={() => handleSelectSection(item.id)}
              className={`w-full !justify-between !h-10 !px-3 !rounded-md !border-0 !text-[13px] ${
                active && !isMobile
                  ? '!bg-[#E1EAF8] !text-[#36499B] !font-medium'
                  : '!bg-transparent !text-[#232323] hover:!bg-[#F8FAFF]'
              }`}
            >
              <span className="truncate">{isJa ? item.ja : item.en}</span>
              <ChevronRightIcon
                className={`w-4 h-4 shrink-0 ${
                  active && !isMobile ? 'text-[#36499B]' : 'text-[#777E90]'
                }`}
              />
            </Button>
          )
        })}
      </div>
    </div>
  )

  const renderSectionDetail = () => {
    switch (activeSection) {
      case 'connected-channels':
        return (
          <ScalablyProjectCard
            title={isJa ? '連携チャネル (Connected channels)' : 'Connected channels'}
            description={
              isJa
                ? 'Home・パス作成・ダイレクト配信から共通で案内される同一のチャネル設定画面です。'
                : 'Shared channel configuration reused from Home, Create Pass, and Direct Marketing (no duplicate setup screens).'
            }
            contentClassName="space-y-3"
          >
            <div className="border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC]">
              <div className="p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium text-[#232323]">LINE Official Account</span>
                    <StatusBadge status={lineConnected ? 'success' : 'inactive'} variant="soft" size="sm">
                      {lineConnected ? (isJa ? '接続済み' : 'Connected') : isJa ? '未接続' : 'Not Connected'}
                    </StatusBadge>
                  </div>
                  <div className="text-[12px] text-[#777E90] mt-0.5">
                    {isJa
                      ? '未接続でも無料パスの公開はブロックされません。'
                      : 'Disconnecting LINE never blocks Free Pass publishing.'}
                  </div>
                </div>
                <Switch
                  checked={lineConnected}
                  onChange={(e) => {
                    setLineConnected(e.target.checked)
                    showSaved(
                      e.target.checked
                        ? isJa
                          ? 'LINE 連携を有効にしました。'
                          : 'LINE Official Account connected.'
                        : isJa
                          ? 'LINE 連携を解除しました。'
                          : 'LINE Official Account disconnected.'
                    )
                  }}
                />
              </div>

              <div className="p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium text-[#232323]">
                      {isJa ? 'カスタム送信メール' : 'Group Sender Email'}
                    </span>
                    <StatusBadge status={emailConnected ? 'success' : 'inactive'} variant="soft" size="sm">
                      {emailConnected ? (isJa ? '認証済み' : 'Verified') : isJa ? '未設定' : 'Inactive'}
                    </StatusBadge>
                  </div>
                  <div className="text-[12px] text-[#777E90] mt-0.5">
                    {isJa ? '通知メールの送信元ドメインを設定します。' : 'Custom domain sender for member notifications.'}
                  </div>
                </div>
                <Switch
                  checked={emailConnected}
                  onChange={(e) => setEmailConnected(e.target.checked)}
                />
              </div>
            </div>
          </ScalablyProjectCard>
        )

      case 'edit-group':
        return (
          <ScalablyProjectCard
            title={isJa ? 'グループ情報編集 (Edit Group)' : 'Edit Group'}
            description={
              isJa
                ? 'グループ名・公開URLエイリアス・紹介文を更新します。'
                : 'Manage Group display name, personalized alias URL, and overview.'
            }
            contentClassName="space-y-3.5"
            footer={
              <div className="flex justify-end">
                <Button
                  variant="default"
                  size="sm"
                  onClick={() =>
                    showSaved(isJa ? 'グループ情報を保存しました。' : 'Group details saved.')
                  }
                  className="!bg-[#36499B] !text-white"
                >
                  {isJa ? '変更を保存' : 'Save Changes'}
                </Button>
              </div>
            }
          >
            <Input
              label={isJa ? 'グループ名' : 'Group Name'}
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
            />
            <Input
              label={isJa ? 'グループエイリアス (Group Alias)' : 'Group Alias'}
              value={groupAlias}
              onChange={(e) => setGroupAlias(e.target.value)}
              helperText={`https://membership.scalably.com/en/c/${groupAlias || 'alias'}`}
            />
            <Textarea
              label={isJa ? '説明文' : 'Description'}
              rows={3}
              value={groupBio}
              onChange={(e) => setGroupBio(e.target.value)}
            />
          </ScalablyProjectCard>
        )

      case 'group-privacy':
        return (
          <ScalablyProjectCard
            title={isJa ? 'グループ公開範囲 (Group Privacy)' : 'Group Privacy'}
            description={
              isJa
                ? 'コミュニティの検索露出とメンバー参加ルールを設定します。'
                : 'Control storefront visibility and membership approval rules.'
            }
            contentClassName="space-y-3.5"
          >
            <RadioGroup
              value={groupPrivacy}
              onChange={(v) => {
                setGroupPrivacy(v as 'public' | 'private')
                showSaved(isJa ? '公開範囲を更新しました。' : 'Group privacy updated.')
              }}
              options={[
                {
                  value: 'public',
                  label: isJa ? '公開グループ (Public)' : 'Public Group',
                  description: isJa
                    ? '一覧・ポータルに表示され誰でも参加・購入できます'
                    : 'Discoverable across portal and directory'
                },
                {
                  value: 'private',
                  label: isJa ? '非公開グループ (Private)' : 'Private Group',
                  description: isJa
                    ? '招待リンク経由でのみアクセスできます'
                    : 'Invite-link access only'
                }
              ]}
            />
            <div className="pt-2 border-t border-[#E6E8EC] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-[#232323]">
                  {isJa ? '新規参加を承認制にする' : 'Require admin join approval'}
                </div>
                <div className="text-[12px] text-[#777E90]">
                  {isJa ? '招待経由でも承認後に有効化されます。' : 'Hold new join requests until approved.'}
                </div>
              </div>
              <Switch
                checked={requireApproval}
                onChange={(e) => setRequireApproval(e.target.checked)}
              />
            </div>
          </ScalablyProjectCard>
        )

      case 'pause-group':
        return (
          <ScalablyProjectCard
            title={isJa ? 'グループ一時停止 (Pause Group)' : 'Pause Group'}
            description={
              isJa
                ? '新規パスの受取・購入を一時停止し、既存保有者の閲覧のみ維持します。'
                : 'Temporarily pause new pass purchases and claims while keeping existing holders intact.'
            }
            contentClassName="space-y-3"
          >
            <div className="flex items-center justify-between gap-3 p-3.5 border border-[#E6E8EC] rounded-lg">
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-[#232323]">
                  {isJa ? '一時停止モード' : 'Pause Status'}
                </div>
                <div className="text-[12px] text-[#777E90]">
                  {groupPaused
                    ? isJa
                      ? '現在グループは一時停止中です'
                      : 'Store checkout & new pass claims are paused'
                    : isJa
                      ? '現在通常どおり稼働中です'
                      : 'Group is active'}
                </div>
              </div>
              <Switch
                checked={groupPaused}
                onChange={(e) => {
                  setGroupPaused(e.target.checked)
                  showSaved(
                    e.target.checked
                      ? isJa
                        ? 'グループを一時停止しました。'
                        : 'Group paused.'
                      : isJa
                        ? 'グループを再開しました。'
                        : 'Group resumed.'
                  )
                }}
              />
            </div>
          </ScalablyProjectCard>
        )

      case 'archive-group':
        return (
          <ScalablyProjectCard
            title={isJa ? 'グループアーカイブ (Archive Group)' : 'Archive Group'}
            description={
              isJa
                ? 'グループを終了し読み取り専用アーカイブに移動します。'
                : 'Move this Group to Archived state and close all active Store listings.'
            }
            contentClassName="space-y-3"
          >
            <Alert
              status="warning"
              variant="soft"
              title={isJa ? 'アーカイブ実行前の確認' : 'Review impact before archiving'}
              description={
                isJa
                  ? 'アーカイブすると全てのパス販売が停止します。過去の注文・発行記録は引き続き参照可能です。'
                  : 'All active storefront passes will stop accepting new orders. Historical records remain intact.'
              }
            />
            <Button
              variant="destructive"
              size="sm"
              onClick={() => setArchiveModalOpen(true)}
            >
              {isJa ? 'グループをアーカイブ' : 'Archive Group'}
            </Button>
          </ScalablyProjectCard>
        )

      case 'analytics-tracking':
        return (
          <ScalablyProjectCard
            title={isJa ? 'アクセス解析・計測 (Analytics & Tracking)' : 'Analytics & Tracking'}
            description={
              isJa
                ? '既存の設定項目として保持されています。'
                : 'Retained setting for GA4 / Meta Pixel tracking IDs.'
            }
            contentClassName="space-y-3"
          >
            <Input
              label="Google Analytics 4 Measurement ID"
              defaultValue="G-SCALABLY147"
            />
          </ScalablyProjectCard>
        )

      case 'frequency-cap':
        return (
          <ScalablyProjectCard
            title={isJa ? '配信頻度上限 (Frequency Cap)' : 'Frequency Cap'}
            description={
              isJa
                ? 'Release 1 では Group Settings 内で継続して参照・設定できます。'
                : 'Remains accessible inside Group Settings in Release 1 prior to Direct Marketing migration.'
            }
            contentClassName="space-y-3"
          >
            <Input
              label={isJa ? '週あたり最大送信数' : 'Max broadcasts per member'}
              value={frequencyCapLimit}
              onChange={(e) => setFrequencyCapLimit(e.target.value)}
            />
            <Button
              variant="default"
              size="sm"
              onClick={() =>
                showSaved(isJa ? 'Frequency Cap を更新しました。' : 'Frequency Cap saved.')
              }
              className="!bg-[#36499B] !text-white"
            >
              {isJa ? '保存' : 'Save'}
            </Button>
          </ScalablyProjectCard>
        )

      case 'stripe-payments':
        return (
          <ScalablyProjectCard
            title={isJa ? 'Stripe 決済・受取設定' : 'Stripe & Payouts'}
            description={
              isJa
                ? '有料パスの公開 (Publish) と再掲載 (List) 時にアカウント有効性がチェックされます。'
                : 'Checked automatically whenever publishing or re-listing a Paid Pass.'
            }
            contentClassName="space-y-3"
          >
            <div className="p-3.5 border border-[#E6E8EC] rounded-lg flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <CheckIcon className="w-4 h-4 text-[#22BC4D] shrink-0" />
                <span className="text-[13px] font-medium text-[#232323]">Stripe Connect</span>
                <StatusBadge status={stripeReady ? 'success' : 'error'} variant="soft" size="sm">
                  {stripeReady ? (isJa ? '決済準備完了' : 'Payouts Enabled') : isJa ? '未完了' : 'Action Required'}
                </StatusBadge>
              </div>
              <Switch
                checked={stripeReady}
                onChange={(e) => setStripeReady(e.target.checked)}
              />
            </div>
          </ScalablyProjectCard>
        )
    }
  }

  return (
    <div ref={containerRef} className="w-full min-w-0">
      <ScalablyProjectSidebarShell
        activeNavKey="settings"
        sections={FEAT003_NAV_SECTIONS}
        backLabel={isJa ? 'パス一覧へ' : 'Back to Passes'}
        onBack={() => navigateLabFlow('feat003-passes-list')}
        title={isJa ? 'グループ設定' : 'Group Settings'}
        subtitle={
          isJa
            ? 'Yamaフィードバック準拠の項目順（既存設定・Frequency Cap を維持）'
            : 'Ordered per Yama feedback while preserving Analytics, Stripe & Frequency Cap.'
        }
      >
        {savedNotice && <Alert status="success" variant="soft" title={savedNotice} />}

        {/* UI Root 2-column Settings layout (`auth-community-settings.png`), Drill-down on 390px Mobile */}
        {isMobile ? (
          mobileShowDetail ? (
            <div className="space-y-3 min-w-0">
              <Button
                variant="text"
                size="sm"
                leftIcon={<ArrowLeftIcon className="w-4 h-4 text-[#232323]" />}
                onClick={() => setMobileShowDetail(false)}
                className="!border-0 !bg-transparent !text-[#232323] !px-0 !h-7 text-[13px] font-medium"
              >
                {isJa ? `← グループ設定 (${currentSpec.ja})` : `Group Settings · ${currentSpec.en}`}
              </Button>
              {renderSectionDetail()}
            </div>
          ) : (
            <div className="bg-white border border-[#E6E8EC] rounded-lg p-2.5 min-w-0">
              {renderMenuList()}
            </div>
          )
        ) : (
          <div className="flex gap-5 items-start min-w-0">
            <div className="w-[248px] shrink-0 bg-white border border-[#E6E8EC] rounded-lg p-2.5">
              {renderMenuList()}
            </div>
            <div className="flex-1 min-w-0">{renderSectionDetail()}</div>
          </div>
        )}

        {archiveModalOpen && (
          <LabModal
            isOpen={archiveModalOpen}
            onClose={() => setArchiveModalOpen(false)}
            placement="top"
            size="sm"
            title={isJa ? '本当にグループをアーカイブしますか？' : 'Confirm Group Archive'}
            footer={
              <div className="flex items-center justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setArchiveModalOpen(false)}>
                  {isJa ? 'キャンセル' : 'Cancel'}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    setArchiveModalOpen(false)
                    showSaved(isJa ? 'アーカイブ処理をシミュレートしました。' : 'Group archived.')
                  }}
                >
                  {isJa ? 'アーカイブ確定' : 'Archive Group'}
                </Button>
              </div>
            }
          >
            <p className="text-[13px] text-[#777E90] leading-relaxed">
              {isJa
                ? 'ストアへの公開がすべて停止されます。テスト環境ではキャンセル可能です。'
                : 'This stops all storefront sales for this Group.'}
            </p>
          </LabModal>
        )}
      </ScalablyProjectSidebarShell>
    </div>
  )
}
