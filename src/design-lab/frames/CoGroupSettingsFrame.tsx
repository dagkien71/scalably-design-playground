import React, { useState } from 'react'
import {
  Alert,
  AlertDescription,
  AlertTitle,
  ArchiveIcon,
  ArrowLeftIcon,
  Badge,
  Button,
  ChevronRightIcon,
  Divider,
  EditIcon,
  Input,
  LineIcon,
  LinkIcon,
  LockIcon,
  MessageIcon,
  PauseCircleIcon,
  QuantityInput,
  Radio,
  RadioGroup,
  StatusBadge,
  Switch,
  WalletIcon
} from '@scalably/ui'
import { ScalablyProjectSidebarShell } from '../ScalablyProjectShell'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { LabModal } from '../labPortal'
import { navigateLabFlow } from '../labFlowNav'
import { updateCoPassesState, useCoPassesStore } from '../coPassesStore'

type SettingsSectionKey =
  | 'channels'
  | 'edit'
  | 'privacy'
  | 'pause'
  | 'archive'
  | 'frequency_cap'

export function CoGroupSettingsFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const store = useCoPassesStore()
  const { group } = store

  const [activeKey, setActiveKey] = useState<SettingsSectionKey>('channels')
  const [mobileDrillDetail, setMobileDrillDetail] = useState(false)

  const [groupName, setGroupName] = useState(group.name)
  const [groupAlias, setGroupAlias] = useState(group.alias)
  const [savedBanner, setSavedBanner] = useState<string | null>(null)
  const [archiveConfirmOpen, setArchiveConfirmOpen] = useState(false)

  // Strictly ordered per Yama feedback:
  // Connected channels -> Edit Group -> Group Privacy -> Pause Group -> Archive Group (+ Frequency Cap)
  const navItems: Array<{
    key: SettingsSectionKey
    label: string
    badge?: string
    icon: React.ReactNode
    afterDivider?: boolean
  }> = [
    {
      key: 'channels',
      label: isJa ? 'Connected channels (チャネル連携)' : 'Connected channels',
      badge: group.lineConnected ? 'LINE ON' : isJa ? '未接続' : 'Setup',
      icon: <LinkIcon className="w-4 h-4 text-[#36499B]" />
    },
    {
      key: 'edit',
      label: isJa ? 'Edit Group (グループ編集)' : 'Edit Group',
      icon: <EditIcon className="w-4 h-4 text-[#777E90]" />
    },
    {
      key: 'privacy',
      label: isJa ? 'Group Privacy (公開設定)' : 'Group Privacy',
      icon: <LockIcon className="w-4 h-4 text-[#777E90]" />
    },
    {
      key: 'pause',
      label: isJa ? 'Pause Group (一時停止)' : 'Pause Group',
      icon: <PauseCircleIcon className="w-4 h-4 text-[#777E90]" />
    },
    {
      key: 'archive',
      label: isJa ? 'Archive Group (アーカイブ)' : 'Archive Group',
      icon: <ArchiveIcon className="w-4 h-4 text-[#777E90]" />
    },
    {
      key: 'frequency_cap',
      label: isJa ? 'Frequency Cap (配信頻度制限)' : 'Frequency Cap',
      icon: <MessageIcon className="w-4 h-4 text-[#777E90]" />,
      afterDivider: true
    }
  ]

  const selectSection = (key: SettingsSectionKey) => {
    setActiveKey(key)
    setSavedBanner(null)
    if (isMobile) setMobileDrillDetail(true)
  }

  const handleSaveIdentity = () => {
    updateCoPassesState((prev) => ({
      ...prev,
      group: {
        ...prev.group,
        name: groupName.trim() || prev.group.name,
        alias: groupAlias.trim() || prev.group.alias
      }
    }))
    setSavedBanner(isJa ? 'グループ情報を保存しました。' : 'Group details saved.')
  }

  const renderDetailContent = () => {
    switch (activeKey) {
      case 'channels':
        return (
          <div className="space-y-4 min-w-0">
            <div>
              <h2 className="m-0 text-[16px] font-medium text-[#232323]">
                {isJa ? 'Connected channels & 決済連携' : 'Connected channels'}
              </h2>
              <p className="m-0 mt-1 text-[12.5px] text-[#777E90]">
                {isJa
                  ? 'Home・パス作成・Direct Marketingで共有される公式連携設定です（重複ページなし）。'
                  : 'Single shared route used across Home, Pass creation, and Direct Marketing.'}
              </p>
            </div>

            <div className="rounded-lg border border-[#E6E8EC] divide-y divide-[#E6E8EC] bg-white">
              <div className="p-3.5 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5 min-w-0">
                  <LineIcon className="w-5 h-5 text-[#06C755] shrink-0" />
                  <div className="min-w-0">
                    <p className="m-0 text-[13px] font-medium text-[#232323]">LINE Official Account</p>
                    <p className="m-0 text-[11.5px] text-[#777E90]">
                      {group.lineConnected
                        ? isJa
                          ? '連携済み（無料・有料どちらのパスも通知配信可能）'
                          : 'Connected — member delivery & notifications active'
                        : isJa
                          ? '未接続（無料パスのPublishはブロックされません）'
                          : 'Not connected yet (never blocks Free Pass publishing)'}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={group.lineConnected}
                  onChange={(e) =>
                    updateCoPassesState((prev) => ({
                      ...prev,
                      group: { ...prev.group, lineConnected: e.target.checked }
                    }))
                  }
                />
              </div>

              <div className="p-3.5 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5 min-w-0">
                  <MessageIcon className="w-5 h-5 text-[#36499B] shrink-0" />
                  <div className="min-w-0">
                    <p className="m-0 text-[13px] font-medium text-[#232323]">Email Channel</p>
                    <p className="m-0 text-[11.5px] text-[#777E90]">
                      {isJa ? 'トランザクション・招待メール送信設定' : 'Transactional & pass invite emails'}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={group.emailConnected}
                  onChange={(e) =>
                    updateCoPassesState((prev) => ({
                      ...prev,
                      group: { ...prev.group, emailConnected: e.target.checked }
                    }))
                  }
                />
              </div>

              <div className="p-3.5 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5 min-w-0">
                  <WalletIcon className="w-5 h-5 text-[#36499B] shrink-0" />
                  <div className="min-w-0">
                    <p className="m-0 text-[13px] font-medium text-[#232323]">
                      Stripe Payout Readiness
                    </p>
                    <p className="m-0 text-[11.5px] text-[#777E90]">
                      {group.stripeReady
                        ? isJa
                          ? '有効（有料パスのPublish・再掲載が可能）'
                          : 'Ready — Paid Passes can be Published & Listed'
                        : isJa
                          ? '未完了（有料パスのPublish・Listが制限されます）'
                          : 'Incomplete — Paid Pass Publish/List blocked until verified'}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={group.stripeReady}
                  onChange={(e) =>
                    updateCoPassesState((prev) => ({
                      ...prev,
                      group: { ...prev.group, stripeReady: e.target.checked }
                    }))
                  }
                />
              </div>
            </div>
          </div>
        )

      case 'edit':
        return (
          <div className="space-y-4 min-w-0">
            <div>
              <h2 className="m-0 text-[16px] font-medium text-[#232323]">
                {isJa ? 'Edit Group (グループ編集)' : 'Edit Group'}
              </h2>
              <p className="m-0 mt-1 text-[12.5px] text-[#777E90]">
                {isJa
                  ? 'メンバー向けに表示されるグループ名とURLエイリアスを設定します。'
                  : 'Update your Community Group display name and personalized web alias.'}
              </p>
            </div>

            <div className="space-y-3 max-w-[420px] min-w-0">
              <div>
                <label className="block text-[12px] font-medium text-[#232323] mb-1">
                  {isJa ? 'グループ名' : 'Group Name'}
                </label>
                <div data-figma-component="Scalably / Input / Text">
                  <Input
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="Lumaris Community"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#232323] mb-1">
                  {isJa ? 'グループエイリアス (URL)' : 'Group Alias'}
                </label>
                <Input
                  value={groupAlias}
                  onChange={(e) => setGroupAlias(e.target.value)}
                  placeholder="lumaris-hub12"
                />
              </div>
              <div data-figma-component="Scalably / Button / Primary" className="pt-1">
                <Button
                  size="sm"
                  variant="default"
                  className="!bg-[#36499B] !text-white !rounded-md"
                  onClick={handleSaveIdentity}
                >
                  {isJa ? '変更を保存' : 'Save Changes'}
                </Button>
              </div>
            </div>
          </div>
        )

      case 'privacy':
        return (
          <div className="space-y-4 min-w-0">
            <div>
              <h2 className="m-0 text-[16px] font-medium text-[#232323]">Group Privacy</h2>
              <p className="m-0 mt-1 text-[12.5px] text-[#777E90]">
                {isJa
                  ? 'グループの公開範囲を管理します。'
                  : 'Control discovery and membership visibility for this Group.'}
              </p>
            </div>
            <RadioGroup
              value={group.privacy}
              onChange={(val) =>
                updateCoPassesState((prev) => ({
                  ...prev,
                  group: {
                    ...prev.group,
                    privacy: val as 'public' | 'private' | 'invite'
                  }
                }))
              }
            >
              <Radio
                value="public"
                label={isJa ? '公開グループ (Public)' : 'Public Group'}
                description={isJa ? '検索およびストアから閲覧可能' : 'Discoverable across public directory & store'}
              />
              <Radio
                value="private"
                label={isJa ? '非公開グループ (Private)' : 'Private Group'}
                description={isJa ? '既存メンバー・リンク保有者のみアクセス可能' : 'Accessible only to members or direct invitees'}
              />
              <Radio
                value="invite"
                label={isJa ? '招待制 (Invite Only)' : 'Invite Only'}
              />
            </RadioGroup>
          </div>
        )

      case 'pause':
        return (
          <div className="space-y-4 min-w-0">
            <div>
              <h2 className="m-0 text-[16px] font-medium text-[#232323]">Pause Group</h2>
              <p className="m-0 mt-1 text-[12.5px] text-[#777E90]">
                {isJa
                  ? '一時停止中は新規パス購入とメンバー参加を一時的に停止します。'
                  : 'Temporarily pause new pass purchases and member enrollments without deleting history.'}
              </p>
            </div>
            <div className="rounded-lg border border-[#E6E8EC] bg-white p-4 flex items-center justify-between gap-3">
              <div>
                <p className="m-0 text-[13px] font-medium text-[#232323]">
                  {group.paused
                    ? isJa
                      ? 'グループ一時停止中'
                      : 'Group Paused'
                    : isJa
                      ? 'グループ稼働中'
                      : 'Group Active'}
                </p>
                <p className="m-0 text-[11.5px] text-[#777E90]">
                  {isJa ? 'いつでも再開できます' : 'You can resume operations anytime'}
                </p>
              </div>
              <Switch
                checked={group.paused}
                onChange={(e) =>
                  updateCoPassesState((prev) => ({
                    ...prev,
                    group: { ...prev.group, paused: e.target.checked }
                  }))
                }
              />
            </div>
          </div>
        )

      case 'archive':
        return (
          <div className="space-y-4 min-w-0">
            <div>
              <h2 className="m-0 text-[16px] font-medium text-[#232323]">Archive Group</h2>
              <p className="m-0 mt-1 text-[12.5px] text-[#777E90]">
                {isJa
                  ? 'アーカイブすると運用を終了し、過去の注文・発行データのみ読み取り専用で保持します。'
                  : 'Archiving freezes active campaigns and preserves historical issuance & order records.'}
              </p>
            </div>
            {group.archived ? (
              <Alert status="warning" variant="soft">
                <AlertTitle>{isJa ? 'アーカイブ済み' : 'Group Archived'}</AlertTitle>
                <AlertDescription className="flex items-center justify-between gap-2 flex-wrap">
                  <span>{isJa ? '読み取り専用状態です。' : 'Currently archived in read-only state.'}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      updateCoPassesState((prev) => ({
                        ...prev,
                        group: { ...prev.group, archived: false }
                      }))
                    }
                  >
                    {isJa ? 'アーカイブ解除' : 'Restore Group'}
                  </Button>
                </AlertDescription>
              </Alert>
            ) : (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => setArchiveConfirmOpen(true)}
              >
                {isJa ? 'グループをアーカイブ' : 'Archive Group'}
              </Button>
            )}
          </div>
        )

      case 'frequency_cap':
        return (
          <div className="space-y-4 min-w-0">
            <div>
              <h2 className="m-0 text-[16px] font-medium text-[#232323]">Frequency Cap</h2>
              <p className="m-0 mt-1 text-[12.5px] text-[#777E90]">
                {isJa
                  ? 'Release 1ではGroup Settings内で配信上限を設定できます（次期アップデートでDirect Marketingへ統合予定）。'
                  : 'Accessible inside Group Settings for Release 1 (scheduled to move to Direct Marketing in a follow-up task).'}
              </p>
            </div>
            <div className="max-w-[260px]">
              <QuantityInput
                label={isJa ? '週間配信上限 (通/週)' : 'Max messages per member / week'}
                value={group.frequencyCapPerWeek}
                min={1}
                max={21}
                onChange={(v) =>
                  updateCoPassesState((prev) => ({
                    ...prev,
                    group: { ...prev.group, frequencyCapPerWeek: v }
                  }))
                }
              />
            </div>
          </div>
        )
    }
  }

  return (
    <div ref={containerRef} className="w-full min-h-screen bg-[#F8FAFF]">
      <ScalablyProjectSidebarShell
        activeNavKey="settings"
        onSelectNav={(nav) => {
          if (nav.key === 'passes') navigateLabFlow('co-passes-list')
          else if (nav.key === 'settings') navigateLabFlow('co-group-settings')
        }}
        title={isJa ? 'グループ設定 (Group Settings)' : 'Group Settings'}
        subtitle={
          isJa
            ? 'Yama順: Connected channels → Edit Group → Group Privacy → Pause → Archive（Frequency Cap含む）'
            : 'Ordered per Yama: Connected channels → Edit Group → Group Privacy → Pause Group → Archive Group'
        }
        headerRight={
          <Button
            size="sm"
            variant="outline"
            className="!rounded-md !bg-white"
            onClick={() => navigateLabFlow('co-passes-list')}
          >
            {isJa ? 'パス一覧へ戻る' : 'Back to Passes'}
          </Button>
        }
      >
        <div className={isMobile ? 'space-y-2.5 min-w-0' : 'space-y-4 min-w-0'}>
          {savedBanner && (
            <Alert status="success" variant="soft">
              <AlertDescription>{savedBanner}</AlertDescription>
            </Alert>
          )}

          {isMobile ? (
            /* Mobile 390px Master-Detail Drill-Down inside Single Unified Sheet */
            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
              {!mobileDrillDetail ? (
                navItems.map((item) => (
                  <div key={item.key} className="px-3 py-2.5">
                    <Button
                      variant="ghost"
                      className="w-full !justify-between !px-1 !h-auto !py-1"
                      onClick={() => selectSection(item.key)}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        {item.icon}
                        <span className="text-[13px] font-medium text-[#232323] truncate">
                          {item.label}
                        </span>
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0">
                        {item.badge && <Badge size="sm">{item.badge}</Badge>}
                        <ChevronRightIcon className="w-4 h-4 text-[#777E90]" />
                      </span>
                    </Button>
                  </div>
                ))
              ) : (
                <div className="px-3 py-3 space-y-3 min-w-0">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="!px-1 text-[#36499B]"
                    onClick={() => setMobileDrillDetail(false)}
                  >
                    <ArrowLeftIcon className="w-3.5 h-3.5 mr-1" />
                    {isJa ? 'Group Settings 一覧へ戻る' : 'Back to Group Settings'}
                  </Button>
                  <Divider />
                  {renderDetailContent()}
                </div>
              )}
            </div>
          ) : (
            /* Desktop / Tablet Master-Detail */
            <div
              className={
                isTablet
                  ? 'grid grid-cols-[230px_1fr] gap-4 items-start min-w-0'
                  : 'grid grid-cols-[270px_1fr] gap-6 items-start min-w-0'
              }
            >
              <div className="bg-white border border-[#E6E8EC] rounded-lg p-2 space-y-1 min-w-0">
                {navItems.map((item) => {
                  const active = activeKey === item.key
                  return (
                    <React.Fragment key={item.key}>
                      {item.afterDivider && <Divider className="my-1.5" />}
                      <Button
                        variant={active ? 'secondary' : 'ghost'}
                        className={`w-full !justify-between !rounded-md !px-2.5 !py-2 !h-auto ${
                          active ? '!bg-[#E1EAF8] !text-[#36499B]' : 'text-[#232323]'
                        }`}
                        onClick={() => selectSection(item.key)}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          {item.icon}
                          <span className="text-[12.5px] font-medium truncate">{item.label}</span>
                        </span>
                        <span className="flex items-center gap-1 shrink-0">
                          {item.badge && (
                            <StatusBadge
                              size="sm"
                              status={group.lineConnected ? 'success' : 'warning'}
                            >
                              {item.badge}
                            </StatusBadge>
                          )}
                          <ChevronRightIcon className="w-3.5 h-3.5 text-[#777E90]" />
                        </span>
                      </Button>
                    </React.Fragment>
                  )
                })}
              </div>

              <div className="bg-white border border-[#E6E8EC] rounded-lg p-5 min-w-0">
                {renderDetailContent()}
              </div>
            </div>
          )}
        </div>

        <LabModal
          isOpen={archiveConfirmOpen}
          onClose={() => setArchiveConfirmOpen(false)}
          title={isJa ? 'グループをアーカイブしますか？' : 'Confirm Archive Group'}
          size="sm"
        >
          <div className="space-y-3">
            <p className="m-0 text-[13px] text-[#777E90]">
              {isJa
                ? 'アーカイブ後は新規パスの公開が停止されます（履歴データは保持されます）。'
                : 'Archiving stops active pass sales while preserving all historical data.'}
            </p>
            <div className="flex items-center justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => setArchiveConfirmOpen(false)}>
                {isJa ? 'キャンセル' : 'Cancel'}
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  updateCoPassesState((prev) => ({
                    ...prev,
                    group: { ...prev.group, archived: true }
                  }))
                  setArchiveConfirmOpen(false)
                }}
              >
                {isJa ? 'アーカイブする' : 'Confirm Archive'}
              </Button>
            </div>
          </div>
        </LabModal>
      </ScalablyProjectSidebarShell>
    </div>
  )
}
export default CoGroupSettingsFrame
