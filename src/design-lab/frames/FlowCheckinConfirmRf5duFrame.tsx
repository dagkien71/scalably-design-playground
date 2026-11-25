import React from 'react'
import {
  ArrowRightIcon,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  CheckBox,
  Input,
  ScalablyUIProvider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { Rf5duDeskShell, useRf5duDeskState } from '../rf5duDeskWorkspace'

export default function FlowCheckinConfirmRf5duFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice(1280)
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, activeGuest, updateState } = useRf5duDeskState()

  const handleChecklistToggle =
    (key: 'photoId' | 'lanyardKit' | 'vipAccess'): React.ChangeEventHandler<HTMLInputElement> =>
    (e) => {
      const nextChecked =
        typeof (e as unknown) === 'boolean'
          ? (e as unknown as boolean)
          : Boolean(e?.target?.checked)
      updateState((prev) => ({
        ...prev,
        checklist: { ...prev.checklist, [key]: nextChecked }
      }))
    }

  const handleConfirmEntry = () => {
    const now = new Date()
    const hh = String(now.getHours()).padStart(2, '0')
    const mm = String(now.getMinutes()).padStart(2, '0')
    const timestamp = `${hh}:${mm} JST`

    updateState((prev) => ({
      ...prev,
      guests: prev.guests.map((guest) =>
        guest.passId === prev.selectedPassId
          ? {
              ...guest,
              status: 'checked_in',
              checkedInAt: guest.checkedInAt || timestamp
            }
          : guest
      )
    }))
    navigateLabFlow('flow-checkin-done-rf5du', { focus: true })
  }

  const specRows = [
    {
      label: isJa ? 'パスID' : 'Pass ID',
      value: activeGuest.passId
    },
    {
      label: isJa ? 'シリアルコード' : 'Barcode Serial',
      value: activeGuest.barcode
    },
    {
      label: isJa ? '指定ゲート / 席' : 'Assigned Gate / Seat',
      value: `${activeGuest.gate} · ${activeGuest.seat}`
    },
    {
      label: isJa ? '許可エリア' : 'Access Zone',
      value: isJa ? activeGuest.zoneJa : activeGuest.zoneEn
    },
    {
      label: isJa ? 'メールアドレス' : 'Registration Email',
      value: activeGuest.email
    }
  ]

  const tierAccessItems =
    activeGuest.tier === 'VIP All-Access'
      ? isJa
        ? ['メインステージ優先席', 'VIPラウンジ終日利用', '専用Wi-Fi認証']
        : ['Priority Main Stage', 'All-Day VIP Lounge', 'Dedicated Wi-Fi']
      : isJa
        ? ['基調講演ホール入場', '展示ブース全域', '会場Wi-Fi利用']
        : ['Keynote Hall Entry', 'Expo Floor Access', 'Venue Wi-Fi Pass']

  return (
    <div
      ref={containerRef}
      className="w-full min-h-screen bg-[#F8FAFF] text-[#232323] font-['Poppins','Noto_Sans_JP',sans-serif]"
    >
      <ScalablyUIProvider>
        <Rf5duDeskShell
          currentFrame="flow-checkin-confirm-rf5du"
          isMobile={isMobile}
          isTablet={isTablet}
          titleEn="Verify Attendee & Pass Credentials"
          titleJa="来場者情報・パス確認"
          subtitleEn="Confirm identity and pass assignment before issuing the active gate ticket."
          subtitleJa="本人確認と配布物をチェックして、ゲートパスを発行します。"
          backFrameId="flow-checkin-scan-rf5du"
        >
          {isMobile ? (
            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] w-full min-w-0">
              <div className="px-2.5 py-2.5 flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar className="w-9 h-9 shrink-0">
                    <AvatarFallback className="bg-[#36499B] text-white text-[12px] font-medium">
                      {activeGuest.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="text-[14px] font-medium text-[#232323] truncate">
                      {isJa ? activeGuest.nameJa : activeGuest.nameEn}
                    </div>
                    <div className="text-[12px] text-[#777E90] truncate">
                      {activeGuest.company} · {isJa ? activeGuest.roleJa : activeGuest.roleEn}
                    </div>
                  </div>
                </div>
                <Badge className="!rounded !bg-[#E1EAF8] !text-[#2772F0] !border-0 text-[11px] font-medium shrink-0">
                  {isJa ? activeGuest.tierJa : activeGuest.tier}
                </Badge>
              </div>

              <div className="divide-y divide-[#E6E8EC] w-full min-w-0">
                {specRows.slice(0, 4).map((row) => (
                  <div
                    key={row.label}
                    className="px-2.5 py-1.5 flex items-center justify-between gap-3 text-[12px] min-w-0"
                  >
                    <span className="text-[#777E90] shrink-0">{row.label}</span>
                    <span className="font-medium text-[#232323] truncate text-right">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="px-2.5 py-2 flex flex-col gap-1.5 min-w-0">
                <div className="text-[12px] font-medium text-[#232323]">
                  {isJa ? '受付確認チェックリスト' : 'Desk Clearance Checklist'}
                </div>
                <CheckBox
                  checked={state.checklist.photoId}
                  onChange={handleChecklistToggle('photoId')}
                  label={isJa ? '写真付き本人確認書類と一致' : 'Photo ID matches reservation'}
                />
                <CheckBox
                  checked={state.checklist.lanyardKit}
                  onChange={handleChecklistToggle('lanyardKit')}
                  label={isJa ? 'ネックストラップ・NFCカード配布' : 'Badge & lanyard kit handed over'}
                />
                <CheckBox
                  checked={state.checklist.vipAccess}
                  onChange={handleChecklistToggle('vipAccess')}
                  label={isJa ? 'ゲート権限・入場枠を案内' : 'Gate route & perks briefed'}
                />
              </div>

              <div className="px-2.5 py-2 flex flex-col gap-2 min-w-0">
                <Input
                  value={activeGuest.deskNote}
                  onChange={(e) => {
                    const value = e.target.value
                    updateState((prev) => ({
                      ...prev,
                      guests: prev.guests.map((g) =>
                        g.passId === prev.selectedPassId ? { ...g, deskNote: value } : g
                      )
                    }))
                  }}
                  placeholder={isJa ? 'カウンターメモ（任意）...' : 'Counter note (optional)...'}
                  className="!rounded-md !border-[#E6E8EC] !min-h-[36px] text-[13px]"
                />
                <Button
                  variant="default"
                  onClick={handleConfirmEntry}
                  className="!w-full !min-h-[44px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-md font-medium text-[13px] gap-1.5"
                >
                  <span>{isJa ? '入場を確定してパス発行' : 'Confirm Entry & Issue Pass'}</span>
                  <ArrowRightIcon className="w-4 h-4 shrink-0" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-5 items-start w-full min-w-0">
              <section className="col-span-7 bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
                <div className="p-4 flex items-center justify-between gap-3 min-w-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="w-11 h-11 shrink-0">
                      <AvatarFallback className="bg-[#36499B] text-white text-[14px] font-medium">
                        {activeGuest.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="text-[16px] font-medium text-[#232323] truncate">
                        {isJa ? activeGuest.nameJa : activeGuest.nameEn}
                      </div>
                      <div className="text-[12px] text-[#777E90] truncate">
                        {activeGuest.company} · {isJa ? activeGuest.roleJa : activeGuest.roleEn}
                      </div>
                    </div>
                  </div>
                  <Badge className="!rounded !bg-[#E1EAF8] !text-[#2772F0] !border-0 text-[12px] font-medium shrink-0">
                    {isJa ? activeGuest.tierJa : activeGuest.tier}
                  </Badge>
                </div>

                <div className="p-4 min-w-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-[#F8FAFF]">
                        <TableHead className="text-[12px] font-medium text-[#777E90]">
                          {isJa ? '確認項目' : 'Credential Field'}
                        </TableHead>
                        <TableHead className="text-[12px] font-medium text-[#777E90]">
                          {isJa ? '登録データ' : 'Verified Value'}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {specRows.map((row) => (
                        <TableRow key={row.label}>
                          <TableCell className="text-[13px] text-[#777E90]">
                            {row.label}
                          </TableCell>
                          <TableCell className="text-[13px] font-medium text-[#232323]">
                            {row.value}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="px-4 py-3 flex flex-wrap items-center gap-2">
                  <span className="text-[12px] text-[#777E90]">
                    {isJa ? 'パス特典:' : 'Included Access:'}
                  </span>
                  {tierAccessItems.map((perk) => (
                    <Badge
                      key={perk}
                      className="!rounded !bg-[#F8FAFF] !text-[#232323] !border !border-[#E6E8EC] text-[11px] font-normal"
                    >
                      {perk}
                    </Badge>
                  ))}
                </div>
              </section>

              <aside className="col-span-5 bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
                <div className="p-4 flex flex-col gap-3 min-w-0">
                  <div className="text-[14px] font-medium text-[#232323]">
                    {isJa ? 'デスク確認チェック' : 'Desk Clearance Checklist'}
                  </div>
                  <CheckBox
                    checked={state.checklist.photoId}
                    onChange={handleChecklistToggle('photoId')}
                    label={isJa ? '写真付き本人確認書類と一致' : 'Photo ID matches reservation'}
                  />
                  <CheckBox
                    checked={state.checklist.lanyardKit}
                    onChange={handleChecklistToggle('lanyardKit')}
                    label={isJa ? 'NFCストラップ・資料一式を配布' : 'Badge & NFC lanyard handed out'}
                  />
                  <CheckBox
                    checked={state.checklist.vipAccess}
                    onChange={handleChecklistToggle('vipAccess')}
                    label={isJa ? '利用エリアとゲート位置を案内' : 'Zone access & gate briefed'}
                  />
                </div>

                <div className="p-4 flex flex-col gap-2 min-w-0">
                  <label className="text-[12px] font-medium text-[#232323]">
                    {isJa ? 'カウンターメモ（任意）' : 'Operator Desk Note (Optional)'}
                  </label>
                  <Input
                    value={activeGuest.deskNote}
                    onChange={(e) => {
                      const value = e.target.value
                      updateState((prev) => ({
                        ...prev,
                        guests: prev.guests.map((g) =>
                          g.passId === prev.selectedPassId ? { ...g, deskNote: value } : g
                        )
                      }))
                    }}
                    placeholder={
                      isJa ? '機材持ち込み・代理受付など...' : 'Press kit, dietary, VIP escort...'
                    }
                    className="!rounded-md !border-[#E6E8EC] !min-h-[38px] text-[13px]"
                  />
                </div>

                <div className="p-4 bg-[#F8FAFF] rounded-b-lg">
                  <Button
                    variant="default"
                    onClick={handleConfirmEntry}
                    className="!w-full !min-h-[40px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-md font-medium text-[13px] gap-1.5"
                  >
                    <span>
                      {isJa ? '入場を確定してゲートパス発行' : 'Confirm Entry & Issue Gate Pass'}
                    </span>
                    <ArrowRightIcon className="w-4 h-4 shrink-0" />
                  </Button>
                </div>
              </aside>
            </div>
          )}
        </Rf5duDeskShell>
      </ScalablyUIProvider>
    </div>
  )
}
