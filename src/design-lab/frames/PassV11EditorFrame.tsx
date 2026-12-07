import React, { useMemo, useRef, useState } from 'react'
import {
  Accordion,
  Alert,
  Button,
  CheckBox,
  CheckIcon,
  CloudUploadIcon,
  DateInput,
  DeleteIcon,
  DigitalCardIcon,
  EditIcon,
  IconButton,
  Input,
  LockIcon,
  PlusIcon,
  RadioGroup,
  Select,
  StatusBadge,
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
  V11_COVER_SAMPLES,
  V11_FRAME_IDS,
  V11_NAV_SECTIONS,
  formatJpyInteger,
  getV11ActiveGroup,
  getV11Communities,
  getV11Locks,
  getV11Pass,
  getV11Projects,
  handleV11SidebarNav,
  patchV11Form,
  saveV11Pass,
  setV11SettingsKey,
  switchV11Group,
  usePassV11Store,
  validateV11Draft,
  validateV11Publish,
  type V11BillingCycle,
  type V11JoinScope,
  type V11PricingMode,
  type V11TaxMode,
  type V11ValidationErrors
} from '../passV11Store'

const CARD_BG_SWATCHES = [
  { hex: '#36499B', label: 'Indigo' },
  { hex: '#1F2937', label: 'Charcoal' },
  { hex: '#0F766E', label: 'Teal' },
  { hex: '#F8FAFF', label: 'Snow' },
  { hex: '#FFFFFF', label: 'White' }
]

const CARD_TEXT_SWATCHES = [
  { hex: '#FFFFFF', label: 'White' },
  { hex: '#232323', label: 'Ink' },
  { hex: '#36499B', label: 'Indigo' }
]

const TZ_CHOICES = [
  { value: '(UTC+09:00) Osaka, Sapporo, Tokyo', label: '(UTC+09:00) Osaka, Sapporo, Tokyo' },
  { value: '(UTC+00:00) UTC', label: '(UTC+00:00) UTC' }
]

export default function PassV11EditorFrame() {
  const state = usePassV11Store()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { containerRef, isMobile } = useArtboardDevice()

  const group = getV11ActiveGroup()
  const projects = getV11Projects(group.id)
  const form = state.form
  const existingPass = form.editingId ? getV11Pass(form.editingId) : undefined
  const locks = getV11Locks(existingPass)
  const hasMultiProjects = projects.length >= 2

  const [errors, setErrors] = useState<V11ValidationErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [topFeedback, setTopFeedback] = useState<{
    tone: 'error' | 'success' | 'info'
    text: string
    stripeAction?: boolean
  } | null>(null)
  const [publishCheckOpen, setPublishCheckOpen] = useState(false)
  const [cropOpen, setCropOpen] = useState(false)
  const [cropImg, setCropImg] = useState(form.coverImage || V11_COVER_SAMPLES[0].url)
  const [cropZoom, setCropZoom] = useState(110)

  const nameRef = useRef<HTMLDivElement | null>(null)
  const priceRef = useRef<HTMLDivElement | null>(null)
  const coverRef = useRef<HTMLDivElement | null>(null)
  const advRef = useRef<HTMLDivElement | null>(null)

  const projectChoices = useMemo(
    () =>
      projects.map((p, idx) => ({
        value: p.id,
        label: idx === 0 ? `${p.name}` : p.name
      })),
    [projects]
  )

  const jumpToFirstError = (errs: V11ValidationErrors) => {
    if (errs.name && nameRef.current) nameRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    else if (errs.priceJpy && priceRef.current) priceRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    else if (errs.coverImage && coverRef.current) coverRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    else if (errs.maxSupply && advRef.current) advRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const handleSaveDraft = () => {
    if (submitting) return
    setSubmitting(true)
    const draftErrs = validateV11Draft(form, isJa)
    if (Object.keys(draftErrs).length > 0) {
      setSubmitting(false)
      setErrors(draftErrs)
      jumpToFirstError(draftErrs)
      setTopFeedback({
        tone: 'error',
        text: isJa ? '下書き保存にはパス名が必要です。' : 'Pass name is required to save Draft.'
      })
      return
    }
    const res = saveV11Pass('draft', isJa)
    setSubmitting(false)
    if (res.ok && res.saved) {
      setErrors({})
      setTopFeedback({
        tone: 'success',
        text: isJa ? `下書き「${res.saved.name}」を保存しました。` : `Saved Draft “${res.saved.name}”.`
      })
    }
  }

  const handlePublishClick = () => {
    if (submitting) return
    const pubErrs = validateV11Publish(form, group, existingPass, isJa)
    setErrors(pubErrs)
    if (Object.keys(pubErrs).length > 0) {
      jumpToFirstError(pubErrs)
      setTopFeedback({
        tone: 'error',
        text: pubErrs.stripe ?? (isJa ? '必須項目を確認してください。' : 'Please resolve the required fields below.'),
        stripeAction: Boolean(pubErrs.stripe)
      })
      return
    }
    setTopFeedback(null)
    setPublishCheckOpen(true)
  }

  const handleOneClickPublish = () => {
    if (submitting) return
    setSubmitting(true)
    const res = saveV11Pass('publish', isJa)
    setSubmitting(false)
    setPublishCheckOpen(false)
    if (!res.ok) {
      setErrors(res.errors)
      jumpToFirstError(res.errors)
      setTopFeedback({
        tone: 'error',
        text: res.errors.stripe ?? (isJa ? '公開に失敗しました。' : 'Unable to publish.'),
        stripeAction: Boolean(res.errors.stripe)
      })
      return
    }
    // Transitions straight to Pass Page > Tab Share (FEAT-004) per DEC-02 / AC-02
    navigateLabFlow(V11_FRAME_IDS.detail)
  }

  const isPublishedEdit = Boolean(existingPass && existingPass.status !== 'draft')
  const previewPrice = form.pricingMode === 'paid' ? Number(form.priceJpy) || 0 : 0

  const renderLivePreviewColumn = () => (
    <div data-figma-component="Scalably / Card / Item" className="space-y-3 min-w-0">
      <div
        className="rounded-lg border border-[#E6E8EC] overflow-hidden shadow-xs transition-colors"
        style={{ backgroundColor: form.cardBgColor || '#36499B', color: form.cardTextColor || '#FFFFFF' }}
      >
        <div className="p-3 space-y-2.5">
          <div className="aspect-[4/4.3] rounded-md border border-black/10 bg-black/10 overflow-hidden flex items-center justify-center relative">
            {form.coverImage ? (
              <img src={form.coverImage} alt="Pass preview" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-1 opacity-80">
                <DigitalCardIcon className="w-8 h-8" />
                <span className="text-[11px]">{isJa ? 'カバー画像' : 'Cover'}</span>
              </div>
            )}
          </div>

          <div className="space-y-1 min-w-0">
            <div className="text-[14px] font-medium truncate">
              {form.name.trim() || (isJa ? 'パス名プレビュー' : 'Pass Name Preview')}
            </div>
            <div className="flex items-center justify-between gap-2 text-[12px] opacity-90">
              <span className="font-medium">{formatJpyInteger(previewPrice, isJa)}</span>
              {form.pricingMode === 'paid' && (
                <span>
                  {form.billingCycle === 'monthly'
                    ? '/mo'
                    : form.billingCycle === 'yearly'
                      ? '/yr'
                      : 'One-time'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Card Background & Text Color Pickers on same screen (PHẦN 2.2) */}
      <ScalablyProjectCard contentClassName={isMobile ? '!px-2.5 !py-2.5 space-y-3' : '!p-3.5 space-y-3'}>
        <div className="space-y-1.5">
          <div className="text-[12px] font-medium text-[#232323]">
            {isJa ? 'カード背景色 (Background)' : 'Card Background Color'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CARD_BG_SWATCHES.map((s) => (
              <Button
                key={s.hex}
                size="sm"
                variant={form.cardBgColor === s.hex ? 'default' : 'outline'}
                onClick={() => patchV11Form({ cardBgColor: s.hex })}
                leftIcon={
                  <span
                    className="w-3 h-3 rounded-sm border border-[#E6E8EC] inline-block"
                    style={{ backgroundColor: s.hex }}
                  />
                }
              >
                {s.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5 pt-2 border-t border-[#E6E8EC]">
          <div className="text-[12px] font-medium text-[#232323]">
            {isJa ? 'カード文字色 (Text Color)' : 'Card Text Color'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CARD_TEXT_SWATCHES.map((s) => (
              <Button
                key={s.hex}
                size="sm"
                variant={form.cardTextColor === s.hex ? 'default' : 'outline'}
                onClick={() => patchV11Form({ cardTextColor: s.hex })}
                leftIcon={
                  <span
                    className="w-3 h-3 rounded-sm border border-[#E6E8EC] inline-block"
                    style={{ backgroundColor: s.hex }}
                  />
                }
              >
                {s.label}
              </Button>
            ))}
          </div>
        </div>
      </ScalablyProjectCard>
    </div>
  )

  return (
    <div ref={containerRef} className="w-full min-h-screen bg-[#F8FAFF] text-[#232323]">
      <ScalablyProjectSidebarShell
        activeNavKey="passes"
        sections={V11_NAV_SECTIONS}
        onSelectNav={(nav) => handleV11SidebarNav(nav, (id) => navigateLabFlow(id))}
        communities={getV11Communities()}
        activeCommunityId={group.id}
        onSelectCommunity={(c) => switchV11Group(c.id)}
        backLabel={isJa ? 'Passes一覧へ' : 'Back to Passes'}
        onBack={() => navigateLabFlow(V11_FRAME_IDS.list)}
        title={
          isPublishedEdit
            ? isJa ? `パス編集: ${existingPass?.name}` : `Edit Pass: ${existingPass?.name}`
            : isJa ? 'パス作成（1画面）' : 'Create Pass (Single Screen)'
        }
        subtitle={
          isJa
            ? '5つの主要項目と会員向けプレビュー・カラー設定を1画面で完了'
            : '5 core fields, collapsible Advanced options, and Live Card Color Preview on one screen'
        }
      >
        {/* Slim LINE setup shortcut when disconnected */}
        {!group.lineConnected && (
          <Alert
            status="info"
            variant="soft"
            title={
              isJa
                ? 'LINE未接続です（無料パスの公開はそのまま可能・通知連携は設定から）'
                : 'LINE Official Account not connected yet'
            }
            action={
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setV11SettingsKey('channels')
                  navigateLabFlow(V11_FRAME_IDS.settings)
                }}
              >
                {isJa ? 'Connected channelsへ' : 'Setup Connected channels'}
              </Button>
            }
          />
        )}

        {topFeedback && (
          <Alert
            status={topFeedback.tone}
            variant="soft"
            title={topFeedback.text}
            action={
              topFeedback.stripeAction ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setV11SettingsKey('channels')
                    navigateLabFlow(V11_FRAME_IDS.settings)
                  }}
                >
                  {isJa ? 'Stripe設定へ' : 'Stripe Setup'}
                </Button>
              ) : undefined
            }
          />
        )}

        {locks.hasHoldersOrOrders && (
          <Alert
            status="warning"
            variant="soft"
            title={
              isJa
                ? `保有者あり (${existingPass?.issuedCount}名) — 構造変更はロックされています`
                : `Active holders (${existingPass?.issuedCount}) — Type & dates locked`
            }
            description={
              isJa
                ? '無料/有料・1回/定額・開始日/有効期限は変更不可です（別条件は新規パスを作成）。価格/請求周期の変更は新規購入者にのみ適用されます。'
                : 'Free/Paid, One-time/Subscription, Activation & Expiration dates are locked. Price/cycle edits affect new buyers only.'
            }
          />
        )}

        <div
          className={
            isMobile
              ? 'flex flex-col gap-3 min-w-0'
              : 'grid grid-cols-[minmax(0,1fr)_292px] gap-5 items-start min-w-0'
          }
        >
          {/* Left Form Column: Strictly 5 Core Fields + Conditional >=2 Project + Collapsed Advanced */}
          <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
            {/* Core Field 1: Pass Name */}
            <div ref={nameRef} className={isMobile ? 'px-2.5 py-3 space-y-1.5' : 'p-5 space-y-1.5'}>
              <label className="block text-[13px] font-medium text-[#232323]">
                1. {isJa ? 'パス名 (Pass Name)' : 'Pass Name'} <span className="text-[#D92D20]">*</span>
              </label>
              <Input
                value={form.name}
                className={errors.name ? '!border-[#D92D20]' : ''}
                onChange={(e) => {
                  patchV11Form({ name: e.target.value })
                  if (errors.name) setErrors((p) => ({ ...p, name: undefined }))
                }}
                placeholder="Gold Member Pass"
              />
              {errors.name && <p className="text-[12px] text-[#D92D20]">{errors.name}</p>}
            </div>

            {/* Core Field 2: Free or Paid (¥ JPY fixed) */}
            <div ref={priceRef} className={isMobile ? 'px-2.5 py-3 space-y-2.5' : 'p-5 space-y-2.5'}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#232323]">
                  2. {isJa ? '無料 / 有料 (¥ JPY)' : 'Free or Paid (¥ JPY)'}
                </span>
                {locks.lockPricingMode && (
                  <StatusBadge status="inactive" variant="soft" size="sm">
                    Locked
                  </StatusBadge>
                )}
              </div>

              <RadioGroup
                row={!isMobile}
                value={form.pricingMode}
                onChange={(v) => {
                  if (locks.lockPricingMode) return
                  const next = v as V11PricingMode
                  patchV11Form({ pricingMode: next, priceJpy: next === 'free' ? '' : form.priceJpy })
                  setErrors((p) => ({ ...p, priceJpy: undefined, stripe: undefined }))
                }}
                options={[
                  { value: 'free', disabled: locks.lockPricingMode, label: isJa ? '無料 (Free)' : 'Free' },
                  { value: 'paid', disabled: locks.lockPricingMode, label: isJa ? '有料 (¥ JPY)' : 'Paid (¥ JPY)' }
                ]}
              />

              {form.pricingMode === 'paid' && (
                <div className={isMobile ? 'w-full space-y-1' : 'max-w-[260px] space-y-1'}>
                  <label className="block text-[12px] font-medium text-[#232323]">
                    {isJa ? '価格 (¥ 整数固定)' : 'Price (¥ JPY whole number)'} <span className="text-[#D92D20]">*</span>
                  </label>
                  <Input
                    className={errors.priceJpy ? '!border-[#D92D20]' : ''}
                    value={form.priceJpy}
                    onChange={(e) => {
                      patchV11Form({ priceJpy: e.target.value.replace(/[^\d]/g, '') })
                      if (errors.priceJpy) setErrors((p) => ({ ...p, priceJpy: undefined }))
                    }}
                    placeholder="1000"
                  />
                  {errors.priceJpy && <p className="text-[12px] text-[#D92D20]">{errors.priceJpy}</p>}
                </div>
              )}

              {locks.showNewBuyerPriceNotice && (
                <div className="flex items-start gap-1.5 text-[12px] text-[#777E90] bg-[#F8FAFF] border border-[#E6E8EC] rounded-md px-2.5 py-2">
                  <LockIcon className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#36499B]" />
                  <span>
                    {isJa
                      ? '価格・周期の新設定は新規購入者にのみ適用されます（既存保持者の条件は維持）。'
                      : 'New price/cycle terms apply to new buyers only; existing holders retain prior terms.'}
                  </span>
                </div>
              )}
            </div>

            {/* Core Field 3: Who can join (4 options preserved) */}
            <div className={isMobile ? 'px-2.5 py-3 space-y-2' : 'p-5 space-y-2'}>
              <span className="block text-[13px] font-medium text-[#232323]">
                3. {isJa ? '参加条件 (Who can join)' : 'Who can join'}
              </span>
              <RadioGroup
                value={form.whoCanJoin}
                onChange={(v) => patchV11Form({ whoCanJoin: v as V11JoinScope })}
                options={[
                  {
                    value: 'private',
                    label: 'Private',
                    description: isJa
                      ? 'ストア非表示・招待リンクからのみ取得可能'
                      : 'Excluded from Store — join via invite link only'
                  },
                  { value: 'group_members', label: 'Group Members Only' },
                  { value: 'pass_holder', label: 'Specific Pass Holder' },
                  { value: 'public', label: 'Public' }
                ]}
              />
            </div>

            {/* Core Field 4: Cover Image + 1280x800 safe Crop Modal */}
            <div ref={coverRef} className={isMobile ? 'px-2.5 py-3 space-y-2.5' : 'p-5 space-y-2.5'}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[13px] font-medium text-[#232323]">
                    4. {isJa ? 'カバー画像 (Cover)' : 'Pass Cover'} <span className="text-[#D92D20]">*</span>
                  </span>
                  <p className="text-[11px] text-[#777E90]">
                    {isJa ? '公開時に必須（トリミング画面は1280×800でSave即操作可）' : 'Required to Publish (Crop Save fits 1280×800 cleanly)'}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<EditIcon className="w-3.5 h-3.5" />}
                  onClick={() => {
                    setCropImg(form.coverImage || V11_COVER_SAMPLES[0].url)
                    setCropZoom(110)
                    setCropOpen(true)
                  }}
                >
                  {form.coverImage ? 'Crop Cover' : 'Choose & Crop'}
                </Button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {V11_COVER_SAMPLES.map((s) => (
                  <Button
                    key={s.id}
                    size="sm"
                    variant={form.coverImage === s.url ? 'secondary' : 'outline'}
                    onClick={() => {
                      setCropImg(s.url)
                      setCropZoom(110)
                      setCropOpen(true)
                    }}
                  >
                    {s.label}
                  </Button>
                ))}
              </div>
              {errors.coverImage && <p className="text-[12px] text-[#D92D20]">{errors.coverImage}</p>}
            </div>

            {/* Core Field 5: Expiration (Default: No expiration date) */}
            <div className={isMobile ? 'px-2.5 py-3 space-y-2' : 'p-5 space-y-2'}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#232323]">
                  5. {isJa ? '有効期限 (Expiration)' : 'Expiration'}
                </span>
                {locks.lockDates && (
                  <StatusBadge status="inactive" variant="soft" size="sm">
                    Locked
                  </StatusBadge>
                )}
              </div>
              <CheckBox
                disabled={locks.lockDates}
                checked={!form.hasExpiration}
                onChange={(e) => patchV11Form({ hasExpiration: !e.target.checked })}
                label={isJa ? '無期限 (No expiration date · 既定値)' : 'No expiration date (Default)'}
              />
              {form.hasExpiration && (
                <div className={isMobile ? 'w-full' : 'max-w-[260px]'}>
                  <DateInput
                    disabled={locks.lockDates}
                    value={form.expirationDate ? new Date(form.expirationDate) : null}
                    onChange={(d) =>
                      patchV11Form({ expirationDate: d instanceof Date ? d.toISOString().slice(0, 10) : '' })
                    }
                  />
                </div>
              )}
            </div>

            {/* Conditional Project Field: ONLY when >= 2 Projects (Oldest selected by default, NO Create Custom Project button) */}
            {hasMultiProjects && (
              <div className={isMobile ? 'px-2.5 py-3 space-y-1.5' : 'p-5 space-y-1.5'}>
                <label className="block text-[13px] font-medium text-[#232323]">
                  Project
                </label>
                <Select
                  searchable
                  size="md"
                  options={projectChoices}
                  value={form.projectId ?? projectChoices[0]?.value ?? ''}
                  onChange={(v) => patchV11Form({ projectId: typeof v === 'string' && v ? v : projectChoices[0]?.value ?? null })}
                />
                <p className="text-[11px] text-[#777E90]">
                  {isJa
                    ? '既定では最初に作成されたProjectが選択されます。'
                    : 'Pre-selected with this Group’s earliest Project by default.'}
                </p>
              </div>
            )}

            {/* Collapsible Advanced Options (closed by default per DEC-04) */}
            <div ref={advRef} className={isMobile ? 'px-2.5 py-2' : 'px-5 py-3'}>
              <Accordion type="single" collapsible>
                <Accordion.Item value="advanced-options">
                  <Accordion.Header>
                    <Accordion.Trigger className="w-full flex items-center justify-between gap-2 py-2 text-[13px] font-medium text-[#232323] text-left min-w-0">
                      <span className="min-w-0 flex-1 whitespace-normal break-words">
                        {isJa ? '詳細設定 (Advanced options)' : 'Advanced options'}
                      </span>
                    </Accordion.Trigger>
                  </Accordion.Header>
                  <Accordion.Content className="pt-3 pb-2 space-y-4 border-t border-[#E6E8EC]">
                    {form.pricingMode === 'paid' && (
                      <div className="space-y-1">
                        <label className="block text-[12px] font-medium text-[#232323]">
                          {isJa ? '課金タイプ (1回 / 月額 / 年額)' : 'Billing Type'}
                        </label>
                        <Select
                          size="md"
                          value={form.billingCycle}
                          onChange={(v) => {
                            const next = (typeof v === 'string' ? v : 'one_time') as V11BillingCycle
                            if (locks.lockBillingKind && existingPass) {
                              if ((existingPass.billingCycle === 'one_time') !== (next === 'one_time')) return
                            }
                            patchV11Form({ billingCycle: next })
                          }}
                          options={
                            locks.lockBillingKind && existingPass
                              ? existingPass.billingCycle === 'one_time'
                                ? [{ value: 'one_time', label: 'One-time (Locked)' }]
                                : [
                                    { value: 'monthly', label: 'Monthly Subscription' },
                                    { value: 'yearly', label: 'Yearly Subscription' }
                                  ]
                              : [
                                  { value: 'one_time', label: 'One-time Purchase' },
                                  { value: 'monthly', label: 'Monthly Subscription' },
                                  { value: 'yearly', label: 'Yearly Subscription' }
                                ]
                          }
                        />
                      </div>
                    )}

                    {/* Max Supply ONLY (No Listing Quantity on create) */}
                    <div className="space-y-2">
                      <span className="block text-[12px] font-medium text-[#232323]">Max Supply</span>
                      <CheckBox
                        checked={form.unlimitedSupply}
                        onChange={(e) => {
                          patchV11Form({ unlimitedSupply: e.target.checked })
                          setErrors((p) => ({ ...p, maxSupply: undefined }))
                        }}
                        label={isJa ? '無制限 (No limit · 既定値)' : 'No limit (Default)'}
                      />
                      {!form.unlimitedSupply && (
                        <div className={isMobile ? 'w-full space-y-1' : 'max-w-[220px] space-y-1'}>
                          <Input
                            className={errors.maxSupply ? '!border-[#D92D20]' : ''}
                            value={form.maxSupply}
                            onChange={(e) => {
                              patchV11Form({ maxSupply: e.target.value.replace(/[^\d]/g, '') })
                              if (errors.maxSupply) setErrors((p) => ({ ...p, maxSupply: undefined }))
                            }}
                            placeholder="100"
                          />
                          {errors.maxSupply && <p className="text-[12px] text-[#D92D20]">{errors.maxSupply}</p>}
                        </div>
                      )}
                    </div>

                    {/* Activation Date & Timezone */}
                    <div className={isMobile ? 'space-y-2.5' : 'grid grid-cols-2 gap-3'}>
                      <div className="space-y-1">
                        <label className="block text-[12px] font-medium text-[#232323]">Activation date</label>
                        <Input
                          disabled={locks.lockDates}
                          value={form.activationDate}
                          onChange={(e) => patchV11Form({ activationDate: e.target.value })}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[12px] font-medium text-[#232323]">Time zone</label>
                        <Select
                          size="md"
                          value={form.timezone}
                          onChange={(v) => patchV11Form({ timezone: typeof v === 'string' ? v : group.timezone })}
                          options={TZ_CHOICES}
                        />
                      </div>
                    </div>

                    {/* Tax */}
                    <div className="space-y-1">
                      <span className="block text-[12px] font-medium text-[#232323]">Tax (10%)</span>
                      <RadioGroup
                        row={!isMobile}
                        value={form.taxMode}
                        onChange={(v) => patchV11Form({ taxMode: v as V11TaxMode })}
                        options={[
                          { value: 'excluded', label: 'Tax Excluded' },
                          { value: 'included', label: 'Tax Included' }
                        ]}
                      />
                    </div>

                    {/* Additional Images */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-medium text-[#232323]">
                          Additional images ({form.additionalImages.length})
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={<PlusIcon className="w-3.5 h-3.5" />}
                          onClick={() => {
                            const nextUrl = V11_COVER_SAMPLES[form.additionalImages.length % V11_COVER_SAMPLES.length].url
                            patchV11Form({ additionalImages: [...form.additionalImages, nextUrl] })
                          }}
                        >
                          Add Image
                        </Button>
                      </div>
                      {form.additionalImages.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {form.additionalImages.map((u, idx) => (
                            <div key={`${idx}-${u.slice(0, 10)}`} className="relative w-12 h-12 rounded border border-[#E6E8EC] overflow-hidden">
                              <img src={u} alt={`Extra ${idx + 1}`} className="w-full h-full object-cover" />
                              <div className="absolute top-0 right-0 bg-white/90">
                                <IconButton
                                  size="sm"
                                  variant="ghost"
                                  aria-label="Remove"
                                  icon={<DeleteIcon className="w-3 h-3 text-[#B42318]" />}
                                  onClick={() =>
                                    patchV11Form({ additionalImages: form.additionalImages.filter((_, i) => i !== idx) })
                                  }
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Detailed Description */}
                    <div className="space-y-1">
                      <label className="block text-[12px] font-medium text-[#232323]">Detailed description</label>
                      <Textarea
                        rows={3}
                        value={form.description}
                        onChange={(e) => patchV11Form({ description: e.target.value })}
                        placeholder="Benefits & usage notes..."
                      />
                    </div>
                  </Accordion.Content>
                </Accordion.Item>
              </Accordion>
            </div>

            {/* Form Footer Buttons */}
            <div className={isMobile ? 'px-2.5 py-3 flex flex-wrap gap-2' : 'px-5 py-3.5 flex flex-wrap justify-end gap-2 bg-[#F8FAFF]'}>
              {!isPublishedEdit && (
                <Button
                  variant="outline"
                  size="md"
                  loading={submitting}
                  className={isMobile ? 'flex-1' : ''}
                  onClick={handleSaveDraft}
                >
                  {isJa ? '下書きを保存' : 'Save Draft'}
                </Button>
              )}
              <div data-figma-component="Scalably / Button / Primary" className={isMobile ? 'flex-1' : ''}>
                <Button
                  variant="default"
                  size="md"
                  loading={submitting}
                  className="w-full"
                  onClick={handlePublishClick}
                >
                  {isPublishedEdit
                    ? isJa ? '変更を保存' : 'Save Changes'
                    : isJa ? '公開する (Publish)' : 'Publish'}
                </Button>
              </div>
            </div>
          </div>

          {/* Right Live Card Preview (会員から見た図) */}
          <div className={isMobile ? '' : 'sticky top-4'}>
            {renderLivePreviewColumn()}
          </div>
        </div>

        {/* 1280x800 Guaranteed Save Crop Modal */}
        <LabModal
          isOpen={cropOpen}
          onClose={() => setCropOpen(false)}
          title={isJa ? 'カバー画像クロップ' : 'Crop Pass Cover'}
          size="md"
        >
          <div className="space-y-3">
            <div className="w-full h-[240px] rounded-md border border-[#E6E8EC] bg-[#111827] overflow-hidden flex items-center justify-center relative">
              <img
                src={cropImg}
                alt="Crop preview"
                className="max-h-full object-contain transition-transform"
                style={{ transform: `scale(${cropZoom / 100})` }}
              />
              <div className="pointer-events-none absolute inset-4 border border-dashed border-white/80 rounded-md" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                size="sm"
                variant="outline"
                leftIcon={<CloudUploadIcon className="w-3.5 h-3.5" />}
                onClick={() => {
                  const next = (V11_COVER_SAMPLES.findIndex((c) => c.url === cropImg) + 1) % V11_COVER_SAMPLES.length
                  setCropImg(V11_COVER_SAMPLES[next].url)
                }}
              >
                {isJa ? '画像切替' : 'Switch Artwork'}
              </Button>
              <div className="flex items-center gap-1">
                {[100, 115, 130].map((z) => (
                  <Button key={z} size="sm" variant={cropZoom === z ? 'secondary' : 'outline'} onClick={() => setCropZoom(z)}>
                    {z}%
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E6E8EC]">
              <Button size="sm" variant="outline" onClick={() => setCropOpen(false)}>
                {isJa ? 'キャンセル' : 'Cancel'}
              </Button>
              <Button
                size="sm"
                variant="default"
                leftIcon={<CheckIcon className="w-3.5 h-3.5" />}
                onClick={() => {
                  patchV11Form({ coverImage: cropImg })
                  setErrors((p) => ({ ...p, coverImage: undefined }))
                  setCropOpen(false)
                }}
              >
                Save Cover
              </Button>
            </div>
          </div>
        </LabModal>

        {/* 1-Click Publish Check Modal (4-digit random code removed per DEC-04) */}
        <LabModal
          isOpen={publishCheckOpen}
          onClose={() => setPublishCheckOpen(false)}
          title={isJa ? 'Publish Check（1クリック公開確認）' : 'Publish Check'}
          size="sm"
        >
          <div className="space-y-3">
            <p className="text-[13px] text-[#232323] leading-relaxed">
              {isJa
                ? `「${form.name.trim() || 'パス'}」を公開します。公開後は自動で Listed 状態となり Share タブへ移動します。`
                : `Publish “${form.name.trim() || 'Pass'}”? It will automatically become Listed and open the Pass Share tab.`}
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#E6E8EC]">
              <Button size="sm" variant="outline" onClick={() => setPublishCheckOpen(false)}>
                {isJa ? '戻る' : 'Cancel'}
              </Button>
              <Button size="sm" variant="default" loading={submitting} onClick={handleOneClickPublish}>
                {isJa ? '公開を確定' : 'Confirm Publish'}
              </Button>
            </div>
          </div>
        </LabModal>
      </ScalablyProjectSidebarShell>
    </div>
  )
}
