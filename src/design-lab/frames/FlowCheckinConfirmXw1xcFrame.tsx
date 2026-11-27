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
import { useXw1xcCheckinStore, Xw1xcReceptionShell } from '../xw1xcCheckinStore'

export default function FlowCheckinConfirmXw1xcFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice(1280)
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, activeGuest, updateState } = useXw1xcCheckinStore()

  const handleToggleCheck =
    (key: 'idMatched' | 'nfcKitIssued' | 'loungeGuided'): React.ChangeEventHandler<HTMLInputElement> =>
    (e) => {
      const checked =
        typeof (e as unknown) === 'boolean'
          ? (e as unknown as boolean)
          : Boolean(e?.target?.checked)
      updateState((prev) => ({
        ...prev,
        checks: { ...prev.checks, [key]: checked }
      }))
    }

  const handleApproveEntry = () => {
    const now = new Date()
    const stamp = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')} JST`

    updateState((prev) => ({
      ...prev,
      guests: prev.guests.map((g) =>
        g.passId === prev.selectedPassId
          ? { ...g, status: 'admitted', admittedAt: g.admittedAt || stamp }
          : g
      )
    }))
    navigateLabFlow('flow-checkin-done-xw1xc', { focus: true })
  }

  const credentialRows = [
    { label: isJa ? 'パスコード' : 'Pass Code', value: activeGuest.passId },
    { label: isJa ? 'シリアル番号' : 'Serial No.', value: activeGuest.serialCode },
    {
      label: isJa ? 'ゲート・席番' : 'Gate & Booth',
      value: `${activeGuest.pavilionGate} · ${activeGuest.boothSeat}`
    },
    {
      label: isJa ? 'アクセス権' : 'Zone Scope',
      value: isJa ? activeGuest.zoneJa : activeGuest.zoneEn
    },
    { label: isJa ? '登録メール' : 'Email', value: activeGuest.email }
  ]

  return (
    <div
      ref={containerRef}
      className={`w-full ${
        isMobile ? '' : 'min-h-screen'
      } bg-[#F8FAFF] text-[#232323] font-['Poppins','Noto_Sans_JP',sans-serif]`}
    >
      <ScalablyUIProvider>
        <Xw1xcReceptionShell
          currentFrame="flow-checkin-confirm-xw1xc"
          isMobile={isMobile}
          isTablet={isTablet}
          titleEn="Verify Guest & Clearance"
          titleJa="来場者照会・パス承認"
          subtitleEn="Inspect pass details, complete reception checks, and approve pavilion entry."
          subtitleJa="パス登録情報と配布物を確認し、入場を承認してください。"
          backFrameId="flow-checkin-scan-xw1xc"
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
                    <div className="text-[11px] text-[#777E90] truncate">
                      {activeGuest.company} · {isJa ? activeGuest.roleJa : activeGuest.roleEn}
                    </div>
                  </div>
                </div>
                <Badge className="!rounded !bg-[#E1EAF8] !text-[#2772F0] !border-0 text-[11px] font-medium shrink-0">
                  {isJa ? activeGuest.tierJa : activeGuest.tierEn}
                </Badge>
              </div>

              <div className="divide-y divide-[#E6E8EC] w-full min-w-0">
                {credentialRows.slice(0, 4).map((row) => (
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
                  {isJa ? '窓口チェック項目' : 'Reception Checklist'}
                </div>
                <CheckBox
                  checked={state.checks.idMatched}
                  onChange={handleToggleCheck('idMatched')}
                  label={isJa ? '本人確認書類を確認済み' : 'Government / Photo ID verified'}
                />
                <CheckBox
                  checked={state.checks.nfcKitIssued}
                  onChange={handleToggleCheck('nfcKitIssued')}
                  label={isJa ? 'リストバンド / NFCバッジ配布' : 'NFC wristband & kit handed over'}
                />
                <CheckBox
                  checked={state.checks.loungeGuided}
                  onChange={handleToggleCheck('loungeGuided')}
                  label={isJa ? 'パビリオン入場ルート案内' : 'Pavilion route briefed'}
                />
              </div>

              <div className="px-2.5 py-2 flex flex-col gap-2 min-w-0">
                <Input
                  value={activeGuest.counterRemark}
                  onChange={(e) => {
                    const val = e.target.value
                    updateState((prev) => ({
                      ...prev,
                      guests: prev.guests.map((g) =>
                        g.passId === prev.selectedPassId ? { ...g, counterRemark: val } : g
                      )
                    }))
                  }}
                  placeholder={isJa ? '受付備考（任意）...' : 'Counter note (optional)...'}
                  className="!rounded-md !border-[#E6E8EC] !min-h-[38px] text-[13px]"
                />
                <Button
                  variant="default"
                  onClick={handleApproveEntry}
                  className="!w-full !min-h-[44px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-md font-medium text-[13px] gap-1.5"
                >
                  <span>{isJa ? '入場承認・チケット発行' : 'Approve Entry & Print Receipt'}</span>
                  <ArrowRightIcon className="w-4 h-4 shrink-0" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4 w-full min-w-0">
              {/* Top Full-Width Guest Hero Identity Banner */}
              <section className="bg-white border border-[#E6E8EC] rounded-lg p-4 flex items-center justify-between gap-4 min-w-0">
                <div className="flex items-center gap-3.5 min-w-0">
                  <Avatar className="w-12 h-12 shrink-0">
                    <AvatarFallback className="bg-[#36499B] text-white text-[15px] font-medium">
                      {activeGuest.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[17px] font-medium text-[#232323] truncate">
                        {isJa ? activeGuest.nameJa : activeGuest.nameEn}
                      </span>
                      <Badge className="!rounded !bg-[#E1EAF8] !text-[#2772F0] !border-0 text-[11px] font-medium shrink-0">
                        {isJa ? activeGuest.tierJa : activeGuest.tierEn}
                      </Badge>
                    </div>
                    <div className="text-[13px] text-[#777E90] truncate">
                      {activeGuest.company} · {isJa ? activeGuest.roleJa : activeGuest.roleEn}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 text-right">
                  <div>
                    <div className="text-[11px] text-[#777E90]">{isJa ? '指定ゲート' : 'GATE'}</div>
                    <div className="text-[14px] font-medium text-[#232323]">
                      {activeGuest.pavilionGate}
                    </div>
                  </div>
                  <div className="w-px h-8 bg-[#E6E8EC]" />
                  <div>
                    <div className="text-[11px] text-[#777E90]">{isJa ? '席番' : 'BOOTH'}</div>
                    <div className="text-[14px] font-medium text-[#36499B]">
                      {activeGuest.boothSeat}
                    </div>
                  </div>
                </div>
              </section>

              {/* Lower 2-Column Split: Verification Controls Left, Spec Table Right */}
              <div className="grid grid-cols-12 gap-5 items-start w-full min-w-0">
                <section className="col-span-6 bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
                  <div className="p-4 flex flex-col gap-3 min-w-0">
                    <div className="text-[14px] font-medium text-[#232323]">
                      {isJa ? '窓口確認事項' : 'Reception Verification'}
                    </div>
                    <CheckBox
                      checked={state.checks.idMatched}
                      onChange={handleToggleCheck('idMatched')}
                      label={isJa ? '本人確認書類と申込情報が一致' : 'Photo ID matches guest booking'}
                    />
                    <CheckBox
                      checked={state.checks.nfcKitIssued}
                      onChange={handleToggleCheck('nfcKitIssued')}
                      label={isJa ? 'NFCパス・歓迎キット配布完了' : 'NFC pass & lanyard kit issued'}
                    />
                    <CheckBox
                      checked={state.checks.loungeGuided}
                      onChange={handleToggleCheck('loungeGuided')}
                      label={isJa ? '南パビリオン・ラウンジ案内済み' : 'South Pavilion route briefed'}
                    />
                  </div>

                  <div className="p-4 flex flex-col gap-2 min-w-0">
                    <label className="text-[12px] font-medium text-[#232323]">
                      {isJa ? 'カウンターメモ（任意）' : 'Reception Desk Remark (Optional)'}
                    </label>
                    <Input
                      value={activeGuest.counterRemark}
                      onChange={(e) => {
                        const val = e.target.value
                        updateState((prev) => ({
                          ...prev,
                          guests: prev.guests.map((g) =>
                            g.passId === prev.selectedPassId ? { ...g, counterRemark: val } : g
                          )
                        }))
                      }}
                      placeholder={
                        isJa ? 'ロッカー番号・アテンド依頼など...' : 'Locker number, VIP escort, press kit...'
                      }
                      className="!rounded-md !border-[#E6E8EC] !min-h-[38px] text-[13px]"
                    />
                  </div>
                </section>

                <aside className="col-span-6 bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
                  <div className="p-4 min-w-0">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-[#F8FAFF]">
                          <TableHead className="text-[12px] font-medium text-[#777E90]">
                            {isJa ? '項目' : 'Credential'}
                          </TableHead>
                          <TableHead className="text-[12px] font-medium text-[#777E90]">
                            {isJa ? '詳細' : 'Registered Value'}
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {credentialRows.map((row) => (
                          <TableRow key={row.label}>
                            <TableCell className="text-[12px] text-[#777E90]">{row.label}</TableCell>
                            <TableCell className="text-[13px] font-medium text-[#232323]">
                              {row.value}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  <div className="p-4 bg-[#F8FAFF] rounded-b-lg">
                    <Button
                      variant="default"
                      onClick={handleApproveEntry}
                      className="!w-full !min-h-[42px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-md font-medium text-[13px] gap-1.5"
                    >
                      <span>
                        {isJa ? '入場承認・ゲートチケット発行' : 'Approve Entry & Print Receipt'}
                      </span>
                      <ArrowRightIcon className="w-4 h-4 shrink-0" />
                    </Button>
                  </div>
                </aside>
              </div>
            </div>
          )}
        </Xw1xcReceptionShell>
      </ScalablyUIProvider>
    </div>
  )
}
