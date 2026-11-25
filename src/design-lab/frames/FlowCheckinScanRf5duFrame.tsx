import React, { useState } from 'react'
import {
  ArrowRightIcon,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  CameraIcon,
  CheckIcon,
  ImageCropPlayground,
  ImageIcon,
  Input,
  ScalablyUIProvider,
  SearchIcon,
  Switch
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { LabModal } from '../labPortal'
import {
  buildBadgeSampleImages,
  Rf5duDeskShell,
  type Rf5duGuestRecord,
  useRf5duDeskState
} from '../rf5duDeskWorkspace'

function statusBadgeMeta(guest: Rf5duGuestRecord, isJa: boolean) {
  if (guest.status === 'checked_in') {
    return {
      label: isJa ? '受付済み' : 'Checked In',
      className: '!rounded !bg-[#EAF8EF] !text-[#22BC4D] !border-0 text-[11px] font-medium'
    }
  }
  return {
    label: isJa ? '待機中' : 'Pending',
    className: '!rounded !bg-[#E1EAF8] !text-[#2772F0] !border-0 text-[11px] font-medium'
  }
}

export default function FlowCheckinScanRf5duFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice(1280)
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { state, activeGuest, updateState } = useRf5duDeskState()
  const [showCropper, setShowCropper] = useState(true)
  const [cropModalOpen, setCropModalOpen] = useState(false)

  const badgeSamples = buildBadgeSampleImages(activeGuest)

  const normalizedQuery = state.searchQuery.trim().toLowerCase()
  const filteredGuests = normalizedQuery
    ? state.guests.filter((g) => {
        const haystack = [g.passId, g.nameEn, g.nameJa, g.company, g.gate]
          .join(' ')
          .toLowerCase()
        return haystack.includes(normalizedQuery)
      })
    : state.guests

  const handleSelectGuest = (passId: string) => {
    updateState((prev) => ({
      ...prev,
      selectedPassId: passId
    }))
  }

  const handleToggleCamera = (e: boolean | React.ChangeEvent<HTMLInputElement>) => {
    const next = typeof e === 'boolean' ? e : Boolean(e?.target?.checked)
    updateState((prev) => ({
      ...prev,
      cameraActive: next
    }))
  }

  const handleSimulateQr = () => {
    const pendingCandidate =
      state.guests.find((g) => g.status === 'pending' && g.passId !== activeGuest.passId) ??
      state.guests.find((g) => g.status === 'pending') ??
      state.guests[0]
    updateState((prev) => ({
      ...prev,
      selectedPassId: pendingCandidate.passId,
      searchQuery: pendingCandidate.passId,
      cameraActive: true
    }))
  }

  const activeStatus = statusBadgeMeta(activeGuest, isJa)

  return (
    <div
      ref={containerRef}
      className="w-full min-h-screen bg-[#F8FAFF] text-[#232323] font-['Poppins','Noto_Sans_JP',sans-serif]"
    >
      <ScalablyUIProvider>
        <Rf5duDeskShell
          currentFrame="flow-checkin-scan-rf5du"
          isMobile={isMobile}
          isTablet={isTablet}
          titleEn="Gate Pass Scan & Arrival Queue"
          titleJa="パス読み取り・来場者キュー"
          subtitleEn="Enter a pass code, toggle QR camera, or select an attendee waiting at the desk."
          subtitleJa="パスID入力・カメラ読取、または待機リストから来場者を選択して受付します。"
        >
          {isMobile ? (
            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] w-full min-w-0">
              <div className="px-2.5 py-2.5 flex flex-col gap-2 min-w-0">
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <span className="text-[12px] font-medium text-[#232323]">
                    {isJa ? 'パス検索・スキャン' : 'Pass Lookup'}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <CameraIcon className="w-3.5 h-3.5 text-[#36499B]" />
                    <Switch
                      checked={state.cameraActive}
                      onChange={handleToggleCamera}
                      label={isJa ? 'カメラ' : 'Camera'}
                    />
                  </div>
                </div>

                <div className="relative w-full min-w-0">
                  <Input
                    value={state.searchQuery}
                    onChange={(e) =>
                      updateState((prev) => ({ ...prev, searchQuery: e.target.value }))
                    }
                    placeholder={
                      isJa ? 'PASS-8492 または氏名で検索...' : 'Search PASS-8492 or guest name...'
                    }
                    className="!rounded-md !border-[#E6E8EC] !text-[13px] !min-h-[38px]"
                  />
                </div>

                {state.cameraActive ? (
                  <div className="pt-1 flex items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-sm bg-[#22BC4D] shrink-0" />
                      <span className="text-[12px] text-[#777E90] truncate">
                        {isJa ? 'QRフレーム待機中...' : 'QR viewfinder armed...'}
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleSimulateQr}
                      className="!rounded-md !border-[#36499B] !text-[#36499B] !bg-white hover:!bg-[#E1EAF8] !min-h-[34px] !px-2.5 text-[12px] font-medium shrink-0"
                    >
                      {isJa ? 'QR読取テスト' : 'Read QR'}
                    </Button>
                  </div>
                ) : null}
              </div>

              <div className="px-2.5 py-2 flex items-center justify-between gap-2 min-w-0">
                <span className="text-[12px] font-medium text-[#232323]">
                  {isJa ? '待機リスト' : 'Arrival Queue'}
                </span>
                <span className="text-[11px] text-[#777E90]">
                  {filteredGuests.length} {isJa ? '件' : 'guests'}
                </span>
              </div>

              <div className="divide-y divide-[#E6E8EC] w-full min-w-0">
                {filteredGuests.map((guest) => {
                  const selected = guest.passId === activeGuest.passId
                  const badge = statusBadgeMeta(guest, isJa)
                  return (
                    <div
                      key={guest.passId}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelectGuest(guest.passId)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          handleSelectGuest(guest.passId)
                        }
                      }}
                      className={`px-2.5 py-2.5 flex items-center justify-between gap-2 min-h-[48px] cursor-pointer transition-colors ${
                        selected ? 'bg-[#F8FAFF]' : 'bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar className="w-8 h-8 shrink-0">
                          <AvatarFallback className="bg-[#E1EAF8] text-[#36499B] text-[11px] font-medium">
                            {guest.initials}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-[13px] font-medium text-[#232323] truncate">
                              {isJa ? guest.nameJa : guest.nameEn}
                            </span>
                            {selected ? (
                              <CheckIcon className="w-3.5 h-3.5 text-[#36499B] shrink-0" />
                            ) : null}
                          </div>
                          <div className="text-[11px] text-[#777E90] truncate">
                            {guest.passId} · {guest.gate}
                          </div>
                        </div>
                      </div>
                      <Badge className={`${badge.className} shrink-0`}>{badge.label}</Badge>
                    </div>
                  )
                })}
              </div>

              <div className="px-2.5 py-2.5 flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={badgeSamples.smallSrc}
                    alt={activeGuest.nameEn}
                    className="w-9 h-9 rounded-md border border-[#E6E8EC] object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[12px] font-medium text-[#232323] truncate">
                      {isJa ? 'バッジ写真クロップ' : 'Badge Photo Studio'}
                    </div>
                    <div className="text-[11px] text-[#777E90] truncate">
                      ImageCropPlayground · {activeGuest.passId}
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCropModalOpen(true)}
                  className="!rounded-md !border-[#36499B] !text-[#36499B] !bg-white hover:!bg-[#E1EAF8] !min-h-[38px] !px-2.5 text-[12px] font-medium gap-1 shrink-0"
                >
                  <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{isJa ? 'トリミング' : 'Crop Photo'}</span>
                </Button>
              </div>

              <div className="px-2.5 py-2.5 flex flex-col gap-2 min-w-0">
                <div className="flex items-center justify-between gap-2 text-[12px] min-w-0">
                  <span className="text-[#777E90] shrink-0">
                    {isJa ? '選択中:' : 'Selected:'}
                  </span>
                  <span className="font-medium text-[#232323] truncate">
                    {isJa ? activeGuest.nameJa : activeGuest.nameEn} ({activeGuest.passId})
                  </span>
                </div>
                <Button
                  variant="default"
                  onClick={() => navigateLabFlow('flow-checkin-confirm-rf5du', { focus: true })}
                  className="!w-full !min-h-[40px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-md font-medium text-[13px] gap-1.5"
                >
                  <span>
                    {isJa
                      ? `${activeGuest.passId} を確認する`
                      : `Verify ${activeGuest.passId}`}
                  </span>
                  <ArrowRightIcon className="w-4 h-4 shrink-0" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-5 items-start w-full min-w-0">
              <section className="col-span-7 bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
                <div className="p-4 flex flex-col gap-3 min-w-0">
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-2 text-[14px] font-medium text-[#232323]">
                      <SearchIcon className="w-4 h-4 text-[#36499B] shrink-0" />
                      <span>
                        {isJa ? 'パスコード検索 / クイック選択' : 'Pass Code Lookup'}
                      </span>
                    </div>
                    <Badge className={activeStatus.className}>{activeStatus.label}</Badge>
                  </div>

                  <div className="flex items-center gap-2 min-w-0">
                    <div className="flex-1 min-w-0">
                      <Input
                        value={state.searchQuery}
                        onChange={(e) =>
                          updateState((prev) => ({ ...prev, searchQuery: e.target.value }))
                        }
                        placeholder={
                          isJa
                            ? 'パスID (PASS-8492)、氏名、企業名で検索...'
                            : 'Enter pass ID (PASS-8492), attendee name, or company...'
                        }
                        className="!rounded-md !border-[#E6E8EC] !min-h-[38px] text-[13px]"
                      />
                    </div>
                    {state.searchQuery ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateState((prev) => ({ ...prev, searchQuery: '' }))}
                        className="!rounded-md !border-[#E6E8EC] !min-h-[38px] text-[12px] font-medium shrink-0"
                      >
                        {isJa ? 'クリア' : 'Clear'}
                      </Button>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] text-[#777E90]">
                      {isJa ? 'よく使うコード:' : 'Quick presets:'}
                    </span>
                    {['PASS-8492', 'PASS-3104', 'PASS-5721'].map((code) => {
                      const active = activeGuest.passId === code
                      return (
                        <Button
                          key={code}
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            updateState((prev) => ({
                              ...prev,
                              selectedPassId: code,
                              searchQuery: code
                            }))
                          }
                          className={`!min-h-[32px] !h-8 !px-2.5 !rounded-md text-[12px] font-medium ${
                            active
                              ? '!border-[#36499B] !bg-[#E1EAF8] !text-[#36499B]'
                              : '!border-[#E6E8EC] !bg-white !text-[#232323] hover:!bg-[#F8FAFF]'
                          }`}
                        >
                          {code}
                        </Button>
                      )
                    })}
                  </div>
                </div>

                <div className="p-4 flex flex-col gap-3 min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <CameraIcon className="w-4 h-4 text-[#2772F0] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-[#232323]">
                          {isJa ? 'デスクQRカメラ' : 'Desk QR Camera'}
                        </div>
                        <div className="text-[11px] text-[#777E90]">
                          {isJa
                            ? 'カメラを有効にしてQRコードを自動取得します'
                            : 'Toggle hardware reader for live badge scanning'}
                        </div>
                      </div>
                    </div>
                    <Switch
                      checked={state.cameraActive}
                      onChange={handleToggleCamera}
                      label={state.cameraActive ? (isJa ? '稼働中' : 'Armed') : isJa ? '待機' : 'Off'}
                    />
                  </div>

                  {state.cameraActive ? (
                    <div className="rounded-lg border border-dashed border-[#36499B] bg-[#F8FAFF] p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-14 rounded-md border-2 border-[#36499B] bg-white flex items-center justify-center shrink-0">
                          <CameraIcon className="w-6 h-6 text-[#36499B]" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium text-[#232323]">
                            {isJa ? 'カメラリーダー準備完了' : 'Optical Scanner Ready'}
                          </div>
                          <div className="text-[12px] text-[#777E90]">
                            {isJa
                              ? 'パスQRを枠内に提示するかテスト読取を実行'
                              : 'Hold attendee badge up to lens or trigger sample capture'}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleSimulateQr}
                        className="!rounded-md !border-[#36499B] !text-[#36499B] !bg-white hover:!bg-[#E1EAF8] !min-h-[36px] text-[12px] font-medium shrink-0"
                      >
                        {isJa ? 'QR読取をシミュレート' : 'Simulate QR Scan'}
                      </Button>
                    </div>
                  ) : null}
                </div>

                <div className="p-4 bg-[#F8FAFF] rounded-b-lg flex items-center justify-between gap-4 min-w-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="w-9 h-9 shrink-0">
                      <AvatarFallback className="bg-[#36499B] text-white text-[12px] font-medium">
                        {activeGuest.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-[#232323] truncate">
                        {isJa ? activeGuest.nameJa : activeGuest.nameEn}
                      </div>
                      <div className="text-[12px] text-[#777E90] truncate">
                        {activeGuest.passId} · {activeGuest.company} · {activeGuest.gate}
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="default"
                    onClick={() => navigateLabFlow('flow-checkin-confirm-rf5du', { focus: true })}
                    className="!bg-[#36499B] hover:!bg-[#2E3E84] !text-white !rounded-md !min-h-[38px] !px-4 text-[13px] font-medium gap-1.5 shrink-0"
                  >
                    <span>{isJa ? '本人確認へ進む' : 'Verify Selected Pass'}</span>
                    <ArrowRightIcon className="w-4 h-4 shrink-0" />
                  </Button>
                </div>
              </section>

              <aside className="col-span-5 bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
                <div className="px-4 py-3 flex items-center justify-between gap-2">
                  <span className="text-[14px] font-medium text-[#232323]">
                    {isJa ? 'ゲート待機キュー' : 'Live Gate Queue'}
                  </span>
                  <Badge className="!rounded !bg-[#E1EAF8] !text-[#36499B] !border-0 text-[11px] font-medium">
                    {filteredGuests.length} {isJa ? '名' : 'listed'}
                  </Badge>
                </div>

                <div className="divide-y divide-[#E6E8EC]">
                  {filteredGuests.length === 0 ? (
                    <div className="p-5 text-center text-[13px] text-[#777E90]">
                      {isJa
                        ? '該当する来場者が見つかりません'
                        : 'No matching attendees found in queue'}
                    </div>
                  ) : (
                    filteredGuests.map((guest) => {
                      const selected = guest.passId === activeGuest.passId
                      const badge = statusBadgeMeta(guest, isJa)
                      return (
                        <div
                          key={guest.passId}
                          role="button"
                          tabIndex={0}
                          onClick={() => handleSelectGuest(guest.passId)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              handleSelectGuest(guest.passId)
                            }
                          }}
                          className={`px-4 py-3 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                            selected
                              ? 'bg-[#F8FAFF] border-l-2 border-l-[#36499B]'
                              : 'bg-white hover:bg-[#F8FAFF]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Avatar className="w-8 h-8 shrink-0">
                              <AvatarFallback className="bg-[#E1EAF8] text-[#36499B] text-[11px] font-medium">
                                {guest.initials}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <div className="text-[13px] font-medium text-[#232323] truncate">
                                {isJa ? guest.nameJa : guest.nameEn}
                              </div>
                              <div className="text-[11px] text-[#777E90] truncate">
                                {guest.passId} · {isJa ? guest.tierJa : guest.tier}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <Badge className={badge.className}>{badge.label}</Badge>
                            <span className="text-[11px] text-[#777E90]">{guest.gate}</span>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </aside>
            </div>
          )}

          {!isMobile ? (
            <section className="mt-5 bg-white border border-[#E6E8EC] rounded-lg min-w-0">
              <div className="px-4 py-3 border-b border-[#E6E8EC] flex items-center justify-between gap-3 min-w-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-md bg-[#E1EAF8] text-[#36499B] flex items-center justify-center shrink-0">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14px] font-medium text-[#232323] truncate">
                      {isJa
                        ? '来場者バッジ写真クロップスタジオ'
                        : 'Attendee Badge Photo Studio'}
                    </div>
                    <div className="text-[12px] text-[#777E90] truncate">
                      {isJa
                        ? `${activeGuest.nameJa} (${activeGuest.passId}) のバッジ写真をトリミング・最適化します`
                        : `Crop and normalize pass portrait for ${activeGuest.nameEn} (${activeGuest.passId})`}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge className="!rounded !bg-[#E1EAF8] !text-[#36499B] !border-0 text-[11px] font-medium">
                    ImageCropPlayground
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowCropper((prev) => !prev)}
                    className="!rounded-md !border-[#E6E8EC] !bg-white hover:!bg-[#F8FAFF] !text-[#232323] !min-h-[32px] text-[12px] font-medium"
                  >
                    {showCropper
                      ? isJa
                        ? '閉じる'
                        : 'Collapse'
                      : isJa
                        ? '開く'
                        : 'Expand'}
                  </Button>
                </div>
              </div>

              {showCropper ? (
                <div className="w-full min-w-0">
                  <ImageCropPlayground
                    key={activeGuest.passId}
                    initialImageSrc={badgeSamples.largeSrc}
                    smallImageSrc={badgeSamples.smallSrc}
                    largeImageSrc={badgeSamples.largeSrc}
                    initialPresetId="avatar"
                    title={
                      isJa
                        ? `バッジ写真調整 · ${activeGuest.passId}`
                        : `Badge Portrait Crop · ${activeGuest.passId}`
                    }
                    className="!min-h-0"
                  />
                </div>
              ) : null}
            </section>
          ) : null}

          <LabModal
            isOpen={cropModalOpen}
            onClose={() => setCropModalOpen(false)}
            size="lg"
            title={
              isJa
                ? `バッジ写真トリミング · ${activeGuest.passId}`
                : `Badge Photo Studio · ${activeGuest.passId}`
            }
          >
            <div className="w-full min-w-0">
              <ImageCropPlayground
                key={`modal-${activeGuest.passId}`}
                initialImageSrc={badgeSamples.largeSrc}
                smallImageSrc={badgeSamples.smallSrc}
                largeImageSrc={badgeSamples.largeSrc}
                initialPresetId="avatar"
                title={isJa ? 'バッジ写真クロップ' : 'Badge Photo Cropper'}
                className="!min-h-0"
              />
            </div>
          </LabModal>
        </Rf5duDeskShell>
      </ScalablyUIProvider>
    </div>
  )
}
