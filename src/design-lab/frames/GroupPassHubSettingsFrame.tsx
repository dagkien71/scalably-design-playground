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
  PASS_HUB_FRAME_IDS,
  PASS_HUB_NAV_SECTIONS,
  getActiveGroup,
  getCommunityListForShell,
  handleHubShellNav,
  setSettingsSection,
  switchHubGroup,
  updateActiveGroupSettings,
  useGroupPassHubStore,
  type HubSettingsSectionKey
} from '../groupPassHubStore'

interface SettingsNavSpec {
  key: HubSettingsSectionKey
  group: 'primary' | 'preserved'
  labelEn: string
  labelJa: string
  hintEn?: string
  hintJa?: string
}

const SETTINGS_MENU: SettingsNavSpec[] = [
  // Strict Yama priority order
  {
    key: 'channels',
    group: 'primary',
    labelEn: 'Connected channels',
    labelJa: '連携チャネル (Connected channels)',
    hintEn: 'LINE & Email (shared hub)',
    hintJa: 'LINE・メール共通設定'
  },
  { key: 'edit-group', group: 'primary', labelEn: 'Edit Group', labelJa: 'グループ編集 (Edit Group)' },
  { key: 'privacy', group: 'primary', labelEn: 'Group Privacy', labelJa: '公開範囲 (Group Privacy)' },
  { key: 'pause', group: 'primary', labelEn: 'Pause Group', labelJa: 'グループ一時停止 (Pause)' },
  { key: 'archive', group: 'primary', labelEn: 'Archive Group', labelJa: 'アーカイブ (Archive)' },
  // Preserved existing settings items
  {
    key: 'frequency-cap',
    group: 'preserved',
    labelEn: 'Frequency Cap',
    labelJa: '配信頻度制限 (Frequency Cap)',
    hintEn: 'Release 1 Settings',
    hintJa: 'Release 1 設定箇所'
  },
  {
    key: 'payment',
    group: 'preserved',
    labelEn: 'Payment & Stripe',
    labelJa: '決済・Stripe設定'
  },
  {
    key: 'analytics',
    group: 'preserved',
    labelEn: 'Analytics & Tracking',
    labelJa: 'アクセス解析・計測'
  },
  {
    key: 'auth-requirement',
    group: 'preserved',
    labelEn: 'Login / Register Requirement',
    labelJa: 'ログイン・登録要件'
  }
]

export default function GroupPassHubSettingsFrame() {
  const state = useGroupPassHubStore()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { containerRef, isMobile } = useArtboardDevice()

  const activeGroup = getActiveGroup()
  const activeKey = state.activeSettingsSection

  const [mobileDrillOpen, setMobileDrillOpen] = useState(false)
  const [savedNotice, setSavedNotice] = useState<string | null>(null)
  const [confirmArchiveOpen, setConfirmArchiveOpen] = useState(false)

  const handleSelectSection = (key: HubSettingsSectionKey) => {
    setSettingsSection(key)
    setSavedNotice(null)
    if (isMobile) setMobileDrillOpen(true)
  }

  const notifySaved = (msgEn: string, msgJa: string) => {
    setSavedNotice(isJa ? msgJa : msgEn)
  }

  const renderSectionMenu = () => {
    const primaryItems = SETTINGS_MENU.filter((m) => m.group === 'primary')
    const preservedItems = SETTINGS_MENU.filter((m) => m.group === 'preserved')

    const renderButtonRow = (item: SettingsNavSpec) => {
      const selected = activeKey === item.key
      return (
        <Button
          key={item.key}
          variant={selected ? 'secondary' : 'ghost'}
          size="md"
          onClick={() => handleSelectSection(item.key)}
          className={`!w-full !justify-between !px-3 !py-2.5 !h-auto !text-left ${
            selected ? '!bg-[#EEF2FF] !text-[#36499B]' : '!bg-white !text-[#232323] hover:!bg-[#F8FAFF]'
          }`}
          rightIcon={<ChevronRightIcon className={`w-4 h-4 shrink-0 ${selected ? 'text-[#36499B]' : 'text-[#777E90]'}`} />}
        >
          <span className="min-w-0 flex-1 text-left">
            <span className={`block text-[13px] truncate ${selected ? 'font-medium text-[#36499B]' : 'font-normal text-[#232323]'}`}>
              {isJa ? item.labelJa : item.labelEn}
            </span>
            {(item.hintEn || item.hintJa) && (
              <span className="block text-[11px] font-normal text-[#777E90] truncate">
                {isJa ? item.hintJa : item.hintEn}
              </span>
            )}
          </span>
        </Button>
      )
    }

    return (
      <div className="bg-white border border-[#E6E8EC] rounded-lg p-2 space-y-1 min-w-0">
        {primaryItems.map(renderButtonRow)}
        <div className="my-2 border-t border-[#E6E8EC] pt-2 px-2">
          <span className="text-[11px] font-medium text-[#777E90] uppercase tracking-wide">
            {isJa ? 'その他の設定（維持）' : 'Additional Settings'}
          </span>
        </div>
        {preservedItems.map(renderButtonRow)}
      </div>
    )
  }

  const renderDetailPane = () => {
    const activeMeta = SETTINGS_MENU.find((m) => m.key === activeKey) ?? SETTINGS_MENU[0]

    return (
      <ScalablyProjectCard
        title={isJa ? activeMeta.labelJa : activeMeta.labelEn}
        contentClassName={isMobile ? '!px-2.5 !py-3 space-y-3' : '!p-5 space-y-4'}
      >
        {savedNotice && (
          <Alert status="success" variant="soft" title={savedNotice} />
        )}

        {activeKey === 'channels' && (
          <div className="space-y-4">
            <p className="text-[12px] text-[#777E90] leading-relaxed">
              {isJa
                ? 'Home、パス作成、ダイレクト配信のすべてが同じ連携チャネル画面を参照します（設定画面は重複作成されません）。'
                : 'Home, Create Pass, and Direct Marketing all route here as the single canonical channel configuration hub.'}
            </p>

            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC]">
              <div className="p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <LineIcon className="w-5 h-5 text-[#06C755] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-[#232323]">LINE Official Account</div>
                    <div className="text-[11px] text-[#777E90]">
                      {activeGroup.lineConnected
                        ? isJa ? 'メンバー通知・パス連携が有効です' : 'Connected for member notifications & login'
                        : isJa ? '未連携（無料パスの公開はそのまま可能です）' : 'Disconnected (Free Passes still publish normally)'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={activeGroup.lineConnected ? 'success' : 'inactive'} variant="soft" size="sm">
                    {activeGroup.lineConnected ? 'Connected' : 'Not Connected'}
                  </StatusBadge>
                  <Button
                    size="sm"
                    variant={activeGroup.lineConnected ? 'outline' : 'default'}
                    onClick={() => {
                      updateActiveGroupSettings({ lineConnected: !activeGroup.lineConnected })
                      notifySaved('LINE channel status updated.', 'LINE連携状態を更新しました。')
                    }}
                  >
                    {activeGroup.lineConnected ? (isJa ? '解除' : 'Disconnect') : (isJa ? '連携する' : 'Connect LINE')}
                  </Button>
                </div>
              </div>

              <div className="p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-[#232323]">Email Notifications</div>
                  <div className="text-[11px] text-[#777E90]">
                    {isJa ? 'パス購入確認・招待メールを送信' : 'Sends transactional receipts and invite notifications'}
                  </div>
                </div>
                <Switch
                  checked={activeGroup.emailConnected}
                  onChange={(e) => {
                    updateActiveGroupSettings({ emailConnected: e.target.checked })
                    notifySaved('Email channel updated.', 'メールチャネル設定を更新しました。')
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {activeKey === 'edit-group' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="block text-[12px] font-medium text-[#232323]">
                {isJa ? 'グループ名' : 'Group Name'}
              </label>
              <Input
                value={activeGroup.name}
                onChange={(e) => updateActiveGroupSettings({ name: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[12px] font-medium text-[#232323]">
                {isJa ? 'グループエイリアス (Group Alias)' : 'Group Alias'}
              </label>
              <Input
                value={activeGroup.alias}
                onChange={(e) => updateActiveGroupSettings({ alias: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[12px] font-medium text-[#232323]">
                {isJa ? '説明文' : 'Description'}
              </label>
              <Textarea
                rows={3}
                value={activeGroup.description}
                onChange={(e) => updateActiveGroupSettings({ description: e.target.value })}
              />
            </div>

            <div data-figma-component="Scalably / Button / Primary" className="pt-1">
              <Button
                variant="default"
                size="md"
                leftIcon={<CheckIcon className="w-4 h-4" />}
                onClick={() => notifySaved('Group details saved.', 'グループ情報を保存しました。')}
              >
                {isJa ? '変更を保存' : 'Save Group Details'}
              </Button>
            </div>
          </div>
        )}

        {activeKey === 'privacy' && (
          <div className="space-y-3">
            <RadioGroup
              value={activeGroup.privacy}
              onChange={(val) => {
                updateActiveGroupSettings({ privacy: val as 'public' | 'private' })
                notifySaved('Group privacy saved.', 'グループ公開設定を保存しました。')
              }}
              options={[
                {
                  value: 'public',
                  label: isJa ? '公開グループ (Public Group)' : 'Public Group',
                  description: isJa
                    ? 'グループポータルと公開パスがストアに表示されます'
                    : 'Group portal and Public Passes can appear in discovery'
                },
                {
                  value: 'private',
                  label: isJa ? '非公開グループ (Private Group)' : 'Private Group',
                  description: isJa
                    ? '招待URLを知っているユーザーのみアクセスできます'
                    : 'Accessible exclusively via direct group/pass links'
                }
              ]}
            />
          </div>
        )}

        {activeKey === 'pause' && (
          <div className="space-y-3">
            <Alert
              status={activeGroup.paused ? 'warning' : 'info'}
              variant="soft"
              title={
                activeGroup.paused
                  ? isJa ? '現在このグループは一時停止中です' : 'Group is currently paused'
                  : isJa ? 'グループは通常稼働中です' : 'Group is active'
              }
              description={
                isJa
                  ? '一時停止中は新規パス発行・購入が停止され、既存会員のデータは保持されます。'
                  : 'Pausing stops new joins and Pass checkouts while preserving all existing holders.'
              }
            />
            <Button
              variant={activeGroup.paused ? 'default' : 'outline'}
              onClick={() => {
                updateActiveGroupSettings({ paused: !activeGroup.paused })
                notifySaved(
                  activeGroup.paused ? 'Group resumed.' : 'Group paused.',
                  activeGroup.paused ? 'グループを再開しました。' : 'グループを一時停止しました。'
                )
              }}
            >
              {activeGroup.paused ? (isJa ? '稼働を再開する' : 'Resume Group') : (isJa ? 'グループを一時停止する' : 'Pause Group')}
            </Button>
          </div>
        )}

        {activeKey === 'archive' && (
          <div className="space-y-3">
            <Alert
              status={activeGroup.archived ? 'error' : 'warning'}
              variant="soft"
              title={
                activeGroup.archived
                  ? isJa ? 'グループはアーカイブ済みです' : 'Group Archived'
                  : isJa ? 'グループのアーカイブ' : 'Archive Group'
              }
              description={
                isJa
                  ? '過去の注文履歴や会員記録を消さずに、グループ全体を読み取り専用アーカイブへ移動します。'
                  : 'Moves this Group to read-only archive while keeping historical order & Pass records intact.'
              }
            />
            <Button
              variant="destructive"
              size="md"
              onClick={() => setConfirmArchiveOpen(true)}
            >
              {activeGroup.archived ? (isJa ? 'アーカイブ解除' : 'Restore Group') : (isJa ? 'グループをアーカイブ' : 'Archive Group')}
            </Button>
          </div>
        )}

        {activeKey === 'frequency-cap' && (
          <div className="space-y-3">
            <p className="text-[12px] text-[#777E90] leading-relaxed">
              {isJa
                ? 'Release 1 ではグループ設定内で配信頻度上限を管理できます（今後のアップデートでダイレクト配信へ統合予定）。'
                : 'Accessible within Group Settings for Release 1 prior to future migration into Direct Marketing.'}
            </p>
            <Switch
              checked={activeGroup.frequencyCapEnabled}
              label={isJa ? '週間メッセージ配信上限を有効化' : 'Enable weekly message frequency cap'}
              onChange={(e) => updateActiveGroupSettings({ frequencyCapEnabled: e.target.checked })}
            />
            {activeGroup.frequencyCapEnabled && (
              <div className="max-w-[200px] space-y-1">
                <label className="block text-[12px] font-medium text-[#232323]">
                  {isJa ? '週あたり最大送信数' : 'Max messages / week'}
                </label>
                <Input
                  value={String(activeGroup.frequencyCapPerWeek)}
                  onChange={(e) =>
                    updateActiveGroupSettings({
                      frequencyCapPerWeek: Math.max(1, Number(e.target.value.replace(/[^\d]/g, '')) || 1)
                    })
                  }
                />
              </div>
            )}
            <Button
              variant="default"
              size="sm"
              onClick={() => notifySaved('Frequency Cap updated.', '配信頻度設定を更新しました。')}
            >
              {isJa ? '保存' : 'Save Cap'}
            </Button>
          </div>
        )}

        {activeKey === 'payment' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E6E8EC] p-3">
              <div>
                <div className="text-[13px] font-medium text-[#232323]">
                  {isJa ? 'Stripe 受取アカウント' : 'Stripe Payout Account'}
                </div>
                <div className="text-[11px] text-[#777E90]">
                  {isJa
                    ? '有料パスの公開・再掲載時にこのステータスがサーバー側で再検証されます'
                    : 'Verified server-side whenever a Paid Pass is Published or Listed'}
                </div>
              </div>
              <StatusBadge status={activeGroup.stripeReady ? 'success' : 'error'} variant="soft" size="sm">
                {activeGroup.stripeReady ? (isJa ? '連携済み' : 'Connected') : (isJa ? '未連携' : 'Disconnected')}
              </StatusBadge>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant={activeGroup.stripeReady ? 'outline' : 'default'}
                size="md"
                onClick={() => {
                  const next = !activeGroup.stripeReady
                  updateActiveGroupSettings({ stripeReady: next })
                  notifySaved(
                    next ? 'Stripe connected — Paid Passes ready to Publish/List.' : 'Stripe disconnected — Paid Publish/List now blocked.',
                    next ? 'Stripe接続を完了しました。' : 'Stripeを未連携にしました（有料パスの公開がブロックされます）。'
                  )
                }}
              >
                {activeGroup.stripeReady
                  ? isJa ? '未連携状態をテスト' : 'Simulate Stripe Disconnected'
                  : isJa ? 'Stripe接続を完了' : 'Complete Stripe Setup'}
              </Button>
              <Button variant="outline" size="md" onClick={() => navigateLabFlow(PASS_HUB_FRAME_IDS.editor)}>
                {isJa ? 'パス作成へ戻る' : 'Back to Pass Editor'}
              </Button>
            </div>
          </div>
        )}

        {activeKey === 'analytics' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="block text-[12px] font-medium text-[#232323]">GA4 Measurement ID</label>
              <Input
                value={activeGroup.analyticsMeasurementId}
                onChange={(e) => updateActiveGroupSettings({ analyticsMeasurementId: e.target.value })}
                placeholder="G-XXXXXXXXXX"
              />
            </div>
            <Button
              variant="default"
              size="sm"
              onClick={() => notifySaved('Analytics tracking saved.', '計測IDを保存しました。')}
            >
              {isJa ? '保存' : 'Save Analytics'}
            </Button>
          </div>
        )}

        {activeKey === 'auth-requirement' && (
          <div className="space-y-3">
            <Select
              label={isJa ? 'メンバー参加時の認証要件' : 'Member Join Verification'}
              value={activeGroup.loginRequirement}
              onChange={(val) => {
                updateActiveGroupSettings({
                  loginRequirement: (typeof val === 'string' ? val : 'email_or_line') as typeof activeGroup.loginRequirement
                })
                notifySaved('Auth requirement updated.', 'ログイン要件を更新しました。')
              }}
              options={[
                { value: 'email_or_line', label: isJa ? 'Email または LINE' : 'Email or LINE' },
                { value: 'line_required', label: isJa ? 'LINE連携必須' : 'LINE Account Required' },
                { value: 'email_verified', label: isJa ? '認証済みEmail必須' : 'Verified Email Required' }
              ]}
            />
          </div>
        )}
      </ScalablyProjectCard>
    )
  }

  return (
    <div ref={containerRef} className="w-full min-h-screen bg-[#F8FAFF] text-[#232323]">
      <ScalablyProjectSidebarShell
        activeNavKey="settings"
        sections={PASS_HUB_NAV_SECTIONS}
        onSelectNav={(item) => handleHubShellNav(item, (id) => navigateLabFlow(id))}
        communities={getCommunityListForShell()}
        activeCommunityId={activeGroup.id}
        onSelectCommunity={(c) => switchHubGroup(c.id)}
        backLabel={isJa ? 'パス一覧へ' : 'Back to Passes'}
        onBack={() => navigateLabFlow(PASS_HUB_FRAME_IDS.list)}
        title={isJa ? 'グループ設定 (Group Settings)' : 'Group Settings'}
        subtitle={
          isJa
            ? 'Yama優先順: Connected channels → Edit Group → Privacy → Pause → Archive + 既存設定維持'
            : 'Priority order: Connected channels → Edit Group → Group Privacy → Pause Group → Archive Group'
        }
      >
        {isMobile ? (
          !mobileDrillOpen ? (
            renderSectionMenu()
          ) : (
            <div className="space-y-2.5 min-w-0">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<ArrowLeftIcon className="w-3.5 h-3.5" />}
                onClick={() => setMobileDrillOpen(false)}
              >
                {isJa ? '設定メニュー一覧' : 'All Group Settings'}
              </Button>
              {renderDetailPane()}
            </div>
          )
        ) : (
          <div className="grid grid-cols-[260px_minmax(0,1fr)] gap-4 items-start min-w-0">
            {renderSectionMenu()}
            {renderDetailPane()}
          </div>
        )}

        <LabModal
          isOpen={confirmArchiveOpen}
          onClose={() => setConfirmArchiveOpen(false)}
          title={isJa ? 'アーカイブ確認' : 'Confirm Archive Action'}
          size="sm"
        >
          <div className="space-y-3">
            <p className="text-[13px] text-[#232323]">
              {activeGroup.archived
                ? isJa ? `「${activeGroup.name}」のアーカイブを解除しますか？` : `Restore “${activeGroup.name}”?`
                : isJa ? `「${activeGroup.name}」をアーカイブしてもよろしいですか？` : `Archive “${activeGroup.name}”?`}
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E6E8EC]">
              <Button variant="outline" size="sm" onClick={() => setConfirmArchiveOpen(false)}>
                {isJa ? 'キャンセル' : 'Cancel'}
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  updateActiveGroupSettings({ archived: !activeGroup.archived })
                  setConfirmArchiveOpen(false)
                  notifySaved('Archive state updated.', 'アーカイブ状態を更新しました。')
                }}
              >
                {isJa ? '確定' : 'Confirm'}
              </Button>
            </div>
          </div>
        </LabModal>
      </ScalablyProjectSidebarShell>
    </div>
  )
}
