import React, { useMemo, useState } from 'react'
import {
  Alert,
  ArrowLeftIcon,
  ArrowRightIcon,
  Avatar,
  AvatarFallback,
  Button,
  Card,
  CheckBox,
  InfoCircleIcon,
  Select,
  ShieldIcon,
  StatusBadge,
  Switch,
  Textarea
} from '@scalably/ui'
import { LabModal } from '../labPortal'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { FrlhiGateShell } from '../frlhiGateShell'
import { useFrlhiGateState } from '../frlhiGateState'

export default function FlowCheckinConfirmFrlhiFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, selectedAttendee, update } = useFrlhiGateState()

  const [flagModalOpen, setFlagModalOpen] = useState(false)
  const [flagReason, setFlagReason] = useState('id-mismatch')
  const [flagNote, setFlagNote] = useState('')

  const gateOptions = useMemo(
    () => [
      { value: 'Gate A2', label: isJa ? 'Gate A2 · 北口 VIP' : 'Gate A2 · North VIP' },
      { value: 'Gate A1', label: isJa ? 'Gate A1 · 登壇者口' : 'Gate A1 · Speaker Desk' },
      { value: 'Gate B4', label: isJa ? 'Gate B4 · メイン広場' : 'Gate B4 · Main Plaza' },
      { value: 'Gate C1', label: isJa ? 'Gate C1 · プレス受付' : 'Gate C1 · Press & Media' }
    ],
    [isJa]
  )

  const flagOptions = useMemo(
    () => [
      { value: 'id-mismatch', label: isJa ? '本人確認書類と氏名不一致' : 'Photo ID does not match holder' },
      { value: 'duplicate-qr', label: isJa ? 'QRコード二重スキャン検知' : 'Duplicate QR scan detected' },
      { value: 'expired-pass', label: isJa ? 'パスの有効期限切れ・無効' : 'Pass revoked or expired' }
    ],
    [isJa]
  )

  const requiredCleared = state.checks.idVerified && state.checks.signatureChecked

  const handleConfirmEntry = () => {
    if (!requiredCleared) return
    const nowTime = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }) + ' JST'

    update((prev) => ({
      ...prev,
      badgePrinted: false,
      digitalSent: false,
      attendees: prev.attendees.map((a) =>
        a.id === selectedAttendee.id
          ? { ...a, status: 'admitted', checkedInAt: nowTime, flagReason: null }
          : a
      )
    }))
    navigateLabFlow('flow-checkin-done-frlhi')
  }

  const handleFlagSubmit = () => {
    const label =
      flagOptions.find((f) => f.value === flagReason)?.label || 'Manual staff hold'
    update((prev) => ({
      ...prev,
      attendees: prev.attendees.map((a) =>
        a.id === selectedAttendee.id
          ? {
              ...a,
              status: 'flagged',
              flagReason: flagNote.trim() ? `${label} — ${flagNote.trim()}` : label
            }
          : a
      )
    }))
    setFlagModalOpen(false)
    setFlagNote('')
  }

  const dossierSection = (
    <div className="space-y-4 min-w-0">
      {/* Identity Header */}
      <div className="flex items-start justify-between gap-2.5 min-w-0">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <Avatar className={isMobile ? 'h-11 w-11 shrink-0' : 'h-12 w-12 shrink-0'}>
            <AvatarFallback className="bg-[#E1EAF8] text-[#36499B] text-[14px] font-medium">
              {selectedAttendee.initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h2 className="text-[16px] font-medium text-[#232323] truncate">
              {isJa ? selectedAttendee.nameJa : selectedAttendee.nameEn}
            </h2>
            <p className="text-[12px] text-[#777E90] truncate">
              {selectedAttendee.org} · {isJa ? selectedAttendee.roleJa : selectedAttendee.roleEn}
            </p>
            <p className="text-[11px] font-mono text-[#777E90] truncate mt-0.5">
              {selectedAttendee.email} · {selectedAttendee.wallet}
            </p>
          </div>
        </div>
        <div className="shrink-0">
          {selectedAttendee.status === 'admitted' ? (
            <StatusBadge status="success" variant="soft">
              {isJa ? '入場承認済' : 'Admitted'}
            </StatusBadge>
          ) : selectedAttendee.status === 'flagged' ? (
            <StatusBadge status="error" variant="soft">
              {isJa ? '要確認' : 'Flagged'}
            </StatusBadge>
          ) : (
            <StatusBadge status="info" variant="soft">
              {isJa ? '確認待ち' : 'Awaiting Check'}
            </StatusBadge>
          )}
        </div>
      </div>

      {selectedAttendee.flagReason && (
        <Alert status="error" variant="soft" size="sm">
          {selectedAttendee.flagReason}
        </Alert>
      )}

      {/* Credential Spec Ledger (Hairline rows, NO nested card-in-card!) */}
      <div className="border-t border-b border-[#E6E8EC] divide-y divide-[#E6E8EC] text-[13px]">
        <div className="py-2 flex items-center justify-between gap-2 min-w-0">
          <span className="text-[#777E90]">{isJa ? 'シリアル番号' : 'Pass Serial'}</span>
          <span className="font-mono font-medium text-[#232323] truncate">
            {selectedAttendee.serialNumber} (#{selectedAttendee.passCode})
          </span>
        </div>
        <div className="py-2 flex items-center justify-between gap-2 min-w-0">
          <span className="text-[#777E90]">{isJa ? 'アクセス権限' : 'Pass Tier'}</span>
          <span className="px-2 py-0.5 rounded bg-[#E1EAF8] text-[#36499B] text-[12px] font-medium">
            {isJa ? selectedAttendee.tierJa : selectedAttendee.tier}
          </span>
        </div>
        <div className="py-2 flex items-center justify-between gap-2 min-w-0">
          <span className="text-[#777E90]">{isJa ? '指定エリア・座席' : 'Zone & Seat'}</span>
          <span className="font-medium text-[#232323] truncate">
            {isJa ? selectedAttendee.zoneJa : selectedAttendee.zoneEn} · {selectedAttendee.seat}
          </span>
        </div>
        <div className="py-2 flex flex-col gap-1.5 min-w-0">
          <span className="text-[#777E90]">{isJa ? '含まれる特典' : 'Included Perks'}</span>
          <div className="flex flex-wrap gap-1.5">
            {(isJa ? selectedAttendee.perksJa : selectedAttendee.perksEn).map((perk) => (
              <span
                key={perk}
                className="px-2 py-0.5 rounded border border-[#E6E8EC] bg-[#F8FAFF] text-[11px] text-[#232323]"
              >
                {perk}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Staff Note & Flag Trigger */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label className="text-[12px] font-medium text-[#232323]">
            {isJa ? 'スタッフメモ' : 'Desk Verification Note'}
          </label>
          <Button
            variant="outline"
            size="md"
            leftIcon={<InfoCircleIcon className="w-3.5 h-3.5 text-[#EA3540]" />}
            onClick={() => setFlagModalOpen(true)}
            style={{ minHeight: 32 }}
            className="!h-8 !px-3 !text-[12px] rounded-md !border-[#E6E8EC] !text-[#EA3540] hover:!bg-[#EA3540]/5"
          >
            {isJa ? '問題報告' : 'Flag Issue'}
          </Button>
        </div>
        <Textarea
          rows={2}
          value={selectedAttendee.note}
          onChange={(e) => {
            const val = e.target.value
            update((prev) => ({
              ...prev,
              attendees: prev.attendees.map((a) =>
                a.id === selectedAttendee.id ? { ...a, note: val } : a
              )
            }))
          }}
          placeholder={
            isJa
              ? '特記事項（車椅子補助、機材搬入など）を入力...'
              : 'Optional note (equipment check, companion escort...)'
          }
        />
      </div>
    </div>
  )

  const clearanceSection = (
    <div className="flex flex-col justify-between gap-4 h-full min-w-0">
      <div className="space-y-4 min-w-0">
        <div className="flex items-center gap-2">
          <ShieldIcon className="w-4 h-4 text-[#36499B] shrink-0" />
          <h3 className="text-[14px] font-medium text-[#232323]">
            {isJa ? '入場チェックリスト' : 'Gate Clearance Checklist'}
          </h3>
        </div>

        {/* Mandatory Verification Checkboxes */}
        <div className="space-y-2.5">
          <CheckBox
            checked={state.checks.idVerified}
            onChange={(e) =>
              update((prev) => ({
                ...prev,
                checks: { ...prev.checks, idVerified: e.target.checked }
              }))
            }
            label={isJa ? '写真付き身分証が登録名義と一致' : 'Photo ID matches pass holder'}
          />
          <CheckBox
            checked={state.checks.signatureChecked}
            onChange={(e) =>
              update((prev) => ({
                ...prev,
                checks: { ...prev.checks, signatureChecked: e.target.checked }
              }))
            }
            label={isJa ? 'オンチェーン署名・所有権を確認済み' : 'On-chain pass signature verified'}
          />
          <CheckBox
            checked={state.checks.wristbandPaired}
            onChange={(e) =>
              update((prev) => ({
                ...prev,
                checks: { ...prev.checks, wristbandPaired: e.target.checked }
              }))
            }
            label={isJa ? 'RFID リストバンド紐付け（任意）' : 'RFID wristband paired (optional)'}
          />
        </div>

        {/* Gate Routing Override */}
        <div className="pt-2 border-t border-[#E6E8EC] space-y-1.5">
          <label className="block text-[12px] font-medium text-[#232323]">
            {isJa ? '通過ゲート割当' : 'Assigned Entry Gate'}
          </label>
          <Select
            size="md"
            value={selectedAttendee.gate}
            onChange={(v) => {
              const nextGate = String(v || selectedAttendee.gate)
              update((prev) => ({
                ...prev,
                attendees: prev.attendees.map((a) =>
                  a.id === selectedAttendee.id ? { ...a, gate: nextGate } : a
                )
              }))
            }}
            options={gateOptions}
            className="w-full"
          />
        </div>

        {/* Perks & Gear Switches */}
        <div className="pt-2 border-t border-[#E6E8EC] space-y-2.5">
          <Switch
            checked={state.checks.lanyardIssued}
            onChange={(e) =>
              update((prev) => ({
                ...prev,
                checks: { ...prev.checks, lanyardIssued: e.target.checked }
              }))
            }
            label={isJa ? 'VIP ネックストラップ配布' : 'Issue lanyard & welcome kit'}
          />
          <Switch
            checked={state.checks.wifiEnabled}
            onChange={(e) =>
              update((prev) => ({
                ...prev,
                checks: { ...prev.checks, wifiEnabled: e.target.checked }
              }))
            }
            label={isJa ? '会場専用 Wi-Fi 認証コードを発行' : 'Include venue Wi-Fi PIN on pass'}
          />
        </div>

        {!requiredCleared && (
          <Alert status="warning" variant="soft" size="sm">
            {isJa
              ? '本人確認とオンチェーン署名の2項目をチェックしてください。'
              : 'Check both Photo ID and On-chain Signature to unlock entry.'}
          </Alert>
        )}
      </div>

      {/* Single Primary CTA at bottom (Back stays strictly at top-left!) */}
      <Button
        variant="default"
        disabled={!requiredCleared}
        onClick={handleConfirmEntry}
        rightIcon={<ArrowRightIcon className="w-4 h-4 text-white" />}
        className="w-full !h-10 !bg-[#36499B] hover:!bg-[#2E3E84] !text-white rounded-md text-[13px] font-medium"
      >
        {isJa ? '確認してゲートパスを発行' : 'Confirm & Issue Gate Pass'}
      </Button>
    </div>
  )

  return (
    <div ref={containerRef} className="w-full">
      <FrlhiGateShell
        activeFrame="flow-checkin-confirm-frlhi"
        isMobile={isMobile}
        isTablet={isTablet}
      >
        <div className={isMobile ? 'space-y-3' : 'space-y-4'}>
          {/* Strict Ghost Black Back Control at Top-Left of Content (above H1) */}
          <div>
            <Button
              variant="text"
              onClick={() => navigateLabFlow('flow-checkin-scan-frlhi')}
              leftIcon={<ArrowLeftIcon className="w-4 h-4 text-[#232323]" />}
              style={{ minHeight: 34 }}
              className="!border-0 !bg-transparent !text-[#232323] hover:!bg-[#F2F6FC] !px-0 text-[13px] font-medium"
            >
              {isJa ? '戻る' : 'Back'}
            </Button>
          </div>

          {/* Content Title Block */}
          <div className="min-w-0">
            <h1
              className={`font-medium tracking-tight text-[#232323] ${
                isMobile ? 'text-[18px]' : 'text-[20px]'
              }`}
            >
              {isJa ? '来場者情報・入場承認' : 'Verify Holder & Clear Entry'}
            </h1>
            <p className="text-[12px] text-[#777E90] mt-0.5">
              {isJa
                ? 'パスの保有情報と特典を確認し、承認チェック後にゲートパスを発行します。'
                : 'Review pass ownership, gate assignment, and required checks before issuing admission.'}
            </p>
          </div>

          {/* Body: Unified Sheet on Mobile vs Asymmetric 2-Panel Dossier on Desktop/Tablet */}
          {isMobile ? (
            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC]">
              <div className="px-2.5 py-2.5">{dossierSection}</div>
              <div className="px-2.5 py-2.5">{clearanceSection}</div>
            </div>
          ) : (
            <div
              className={`grid gap-4 items-start ${
                isTablet ? 'grid-cols-1' : 'grid-cols-12'
              }`}
            >
              <Card
                className={`!bg-white !border !border-[#E6E8EC] !rounded-lg !p-5 shadow-xs min-w-0 ${
                  isTablet ? '' : 'col-span-7'
                }`}
              >
                {dossierSection}
              </Card>
              <Card
                className={`!bg-white !border !border-[#E6E8EC] !rounded-lg !p-5 shadow-xs min-w-0 ${
                  isTablet ? '' : 'col-span-5'
                }`}
              >
                {clearanceSection}
              </Card>
            </div>
          )}
        </div>

        {/* Interactive Flag Issue LabModal */}
        <LabModal
          isOpen={flagModalOpen}
          onClose={() => setFlagModalOpen(false)}
          title={isJa ? '入場保留・問題報告' : 'Flag Entry Discrepancy'}
        >
          <div className="p-4 space-y-3 font-['Poppins','Noto_Sans_JP',sans-serif]">
            <p className="text-[12px] text-[#777E90]">
              {isJa
                ? `${selectedAttendee.nameJa} (${selectedAttendee.serialNumber}) を要確認として保留します。`
                : `Hold admission for ${selectedAttendee.nameEn} (${selectedAttendee.serialNumber}) for supervisor review.`}
            </p>
            <div className="space-y-1.5">
              <label className="block text-[12px] font-medium text-[#232323]">
                {isJa ? '理由を選択' : 'Discrepancy Reason'}
              </label>
              <Select
                size="sm"
                value={flagReason}
                onChange={(v) => setFlagReason(String(v || 'id-mismatch'))}
                options={flagOptions}
                className="w-full"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-[12px] font-medium text-[#232323]">
                {isJa ? '補足メモ' : 'Additional Details'}
              </label>
              <Textarea
                rows={3}
                value={flagNote}
                onChange={(e) => setFlagNote(e.target.value)}
                placeholder={
                  isJa ? '状況を入力してください...' : 'Describe issue for gate supervisor...'
                }
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setFlagModalOpen(false)}
                className="rounded-md border-[#E6E8EC] text-[#232323]"
              >
                {isJa ? 'キャンセル' : 'Cancel'}
              </Button>
              <Button
                variant="destructive"
                onClick={handleFlagSubmit}
                className="rounded-md"
              >
                {isJa ? '要確認として保留' : 'Save Hold Flag'}
              </Button>
            </div>
          </div>
        </LabModal>
      </FrlhiGateShell>
    </div>
  )
}
