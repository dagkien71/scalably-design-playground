import React, { useMemo, useRef, useState } from 'react'
import {
  Accordion,
  Alert,
  ArrowLeftIcon,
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
  PASS_HUB_FRAME_IDS,
  PASS_HUB_NAV_SECTIONS,
  PRESET_COVER_ARTWORKS,
  billingCycleLabel,
  formatJpy,
  getActiveGroup,
  getCommunityListForShell,
  getLockedFieldsForPass,
  getPassById,
  getProjectsForGroup,
  handleHubShellNav,
  savePassFromEditor,
  setSettingsSection,
  switchHubGroup,
  updateDraftForm,
  useGroupPassHubStore,
  whoCanJoinLabel,
  type PassBillingCycle,
  type PassJoinScope,
  type PassPricingMode,
  type PassTaxMode,
  type PublishFieldErrors
} from '../groupPassHubStore'

const CARD_COLOR_PRESETS = [
  { hex: '#36499B', label: 'Scalably Indigo' },
  { hex: '#1F2937', label: 'Charcoal Slate' },
  { hex: '#0F766E', label: 'Deep Teal' },
  { hex: '#5B21B6', label: 'Studio Violet' }
]

const TIMEZONE_OPTIONS = [
  { value: '(UTC+09:00) Osaka, Sapporo, Tokyo', label: '(UTC+09:00) Osaka, Sapporo, Tokyo' },
  { value: '(UTC+00:00) UTC', label: '(UTC+00:00) UTC' },
  { value: '(UTC-08:00) Pacific Time (US)', label: '(UTC-08:00) Pacific Time (US)' }
]

export default function GroupPassHubEditorFrame() {
  const state = useGroupPassHubStore()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const { containerRef, isMobile } = useArtboardDevice()

  const activeGroup = getActiveGroup()
  const form = state.draftForm
  const groupProjects = getProjectsForGroup(activeGroup.id)
  const existingPass = form.editingId ? getPassById(form.editingId) : undefined
  const locks = getLockedFieldsForPass(existingPass)
  const showOptionalProjectPicker = groupProjects.length >= 2

  const [fieldErrors, setFieldErrors] = useState<PublishFieldErrors>({})
  const [banner, setBanner] = useState<{
    tone: 'success' | 'warning' | 'error' | 'info'
    title: string
    needsStripe?: boolean
  } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false)
  const [cropModalOpen, setCropModalOpen] = useState(false)
  const [cropTargetUrl, setCropTargetUrl] = useState<string>(form.coverImage || PRESET_COVER_ARTWORKS[0].url)
  const [cropZoom, setCropZoom] = useState<number>(110)

  const nameSectionRef = useRef<HTMLDivElement | null>(null)
  const priceSectionRef = useRef<HTMLDivElement | null>(null)
  const coverSectionRef = useRef<HTMLDivElement | null>(null)

  const projectOptions = useMemo(() => {
    const opts = [
      {
        value: '',
        label: isJa ? '未指定（既定プロジェクトへ自動割当）' : 'Auto-assign Default Project'
      }
    ]
    for (const proj of groupProjects) {
      opts.push({
        value: proj.id,
        label: proj.isDefault ? (isJa ? `${proj.name} (既定)` : `${proj.name} (Default)`) : proj.name
      })
    }
    return opts
  }, [groupProjects, isJa])

  const scrollToFirstError = (errs: PublishFieldErrors) => {
    if (errs.name && nameSectionRef.current) {
      nameSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    } else if (errs.priceJpy && priceSectionRef.current) {
      priceSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    } else if (errs.coverImage && coverSectionRef.current) {
      coverSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  const handleSaveDraft = () => {
    if (isSubmitting) return
    setIsSubmitting(true)
    const result = savePassFromEditor('draft', isJa)
    setIsSubmitting(false)
    setFieldErrors(result.errors)
    if (!result.ok) {
      scrollToFirstError(result.errors)
      setBanner({
        tone: 'error',
        title: isJa ? '下書きを保存するにはパス名が必要です。' : 'Enter a Pass name to save Draft.'
      })
      return
    }
    setBanner({
      tone: 'success',
      title: isJa
        ? `下書き「${result.savedPass?.name}」を保存しました（Stripe・カバー未設定でも保存可能）。`
        : `Draft “${result.savedPass?.name}” saved.`
    })
  }

  const handleRequestPublish = () => {
    if (isSubmitting) return
    const errs: PublishFieldErrors = {}
    if (!form.name.trim()) {
      errs.name = isJa ? 'パス名を入力してください。' : 'Enter a Pass name before publishing.'
    }
    if (!form.coverImage.trim()) {
      errs.coverImage = isJa ? '公開にはカバー画像が必須です。' : 'A Pass cover image is required to Publish.'
    }
    if (form.pricingMode === 'paid') {
      const parsed = Number(form.priceJpy)
      if (!Number.isInteger(parsed) || parsed <= 0) {
        errs.priceJpy = isJa
          ? '有料パスの価格は1円以上の整数で入力してください。'
          : 'Paid Pass price must be a positive whole JPY integer.'
      }
      if (!activeGroup.stripeReady) {
        errs.stripe = isJa
          ? '有料パスを公開するにはStripe決済設定の完了が必要です。'
          : 'Complete Stripe payout setup before publishing a Paid Pass.'
      }
    }
    setFieldErrors(errs)
    if (Object.keys(errs).length > 0) {
      scrollToFirstError(errs)
      setBanner({
        tone: 'error',
        title: errs.stripe ?? (isJa ? '赤枠の必須項目を確認してください。' : 'Please fix the highlighted required fields.'),
        needsStripe: Boolean(errs.stripe)
      })
      return
    }
    setPublishConfirmOpen(true)
  }

  const handleConfirmPublish = () => {
    if (isSubmitting) return
    setIsSubmitting(true)
    const result = savePassFromEditor('publish', isJa)
    setIsSubmitting(false)
    setPublishConfirmOpen(false)
    if (!result.ok) {
      setFieldErrors(result.errors)
      scrollToFirstError(result.errors)
      setBanner({
        tone: 'error',
        title: result.errors.stripe ?? (isJa ? '公開に失敗しました。' : 'Publish validation failed.'),
        needsStripe: Boolean(result.errors.stripe)
      })
      return
    }
    // Release 11/12 rule: Publish opens existing Admin Pass Detail for that Group & Pass
    navigateLabFlow(PASS_HUB_FRAME_IDS.detail)
  }

  const openCropWith = (url: string) => {
    setCropTargetUrl(url || PRESET_COVER_ARTWORKS[0].url)
    setCropZoom(110)
    setCropModalOpen(true)
  }

  const handleApplyCrop = () => {
    updateDraftForm({ coverImage: cropTargetUrl })
    setFieldErrors((prev) => ({ ...prev, coverImage: undefined }))
    setCropModalOpen(false)
  }

  const parsedJpy = form.pricingMode === 'paid' ? Math.max(0, Math.round(Number(form.priceJpy) || 0)) : 0
  const isEditingExisting = Boolean(existingPass)

  const renderCardPreview = () => (
    <div data-figma-component="Scalably / Card / Item" className="w-full max-w-[300px] mx-auto">
      <div className="bg-white border border-[#E6E8EC] rounded-lg overflow-hidden shadow-xs">
        <div
          className="h-1.5 w-full"
          style={{ backgroundColor: form.cardAccentColor || '#36499B' }}
        />
        <div className="p-3 space-y-2.5">
          <div className="aspect-[4/4.5] rounded-md border border-[#E6E8EC] bg-[#F8FAFF] overflow-hidden flex flex-col items-center justify-center relative">
            {form.coverImage ? (
              <img src={form.coverImage} alt={form.name || 'Pass Preview'} className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-1.5 px-4 text-center">
                <DigitalCardIcon className="w-8 h-8 text-[#777E90]" />
                <span className="text-[12px] text-[#777E90]">
                  {isJa ? 'カバー画像プレビュー' : 'Cover Preview'}
                </span>
              </div>
            )}
            <div className="absolute top-2 left-2">
              <StatusBadge
                status={form.whoCanJoin === 'private' ? 'warning' : 'info'}
                variant="solid"
                size="sm"
              >
                {form.whoCanJoin === 'private' ? (isJa ? '招待限定' : 'Private') : 'Pass'}
              </StatusBadge>
            </div>
          </div>

          <div className="space-y-1 min-w-0">
            <div className="text-[14px] font-medium text-[#232323] truncate">
              {form.name.trim() || (isJa ? 'パス名（プレビュー）' : 'Untitled Member Pass')}
            </div>
            <div className="flex items-center justify-between gap-2 text-[12px]">
              <span className="font-medium text-[#36499B]">
                {form.pricingMode === 'free'
                  ? isJa ? '無料' : 'FREE'
                  : parsedJpy > 0
                    ? `${formatJpy(parsedJpy, isJa)} (${form.taxMode === 'included' ? (isJa ? '税込' : 'Tax incl.') : isJa ? '税別' : 'Tax excl.'})`
                    : '¥0'}
              </span>
              {form.pricingMode === 'paid' && (
                <span className="text-[#777E90] truncate">
                  {billingCycleLabel(form.billingCycle, isJa)}
                </span>
              )}
            </div>
            <div className="text-[11px] text-[#777E90] truncate">
              {whoCanJoinLabel(form.whoCanJoin, isJa)}
            </div>
          </div>

          <Button variant="default" size="sm" className="w-full" disabled>
            {form.pricingMode === 'free' ? (isJa ? '無料で参加' : 'Join Free') : isJa ? '購入して参加' : 'Get Pass'}
          </Button>
        </div>
      </div>

      {/* Card Appearance Accent Selector */}
      <div className="mt-3 pt-3 border-t border-[#E6E8EC]">
        <div className="text-[12px] font-medium text-[#232323] mb-2">
          {isJa ? 'カードカラー (Appearance)' : 'Card Accent Color'}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {CARD_COLOR_PRESETS.map((preset) => {
            const active = form.cardAccentColor === preset.hex
            return (
              <Button
                key={preset.hex}
                size="sm"
                variant={active ? 'default' : 'outline'}
                onClick={() => updateDraftForm({ cardAccentColor: preset.hex })}
                leftIcon={
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-sm border border-white/60"
                    style={{ backgroundColor: preset.hex }}
                  />
                }
              >
                {preset.label.split(' ')[1]}
              </Button>
            )
          })}
        </div>
      </div>
    </div>
  )

  return (
    <div ref={containerRef} className="w-full min-h-screen bg-[#F8FAFF] text-[#232323]">
      <ScalablyProjectSidebarShell
        activeNavKey="passes"
        sections={PASS_HUB_NAV_SECTIONS}
        onSelectNav={(item) => handleHubShellNav(item, (id) => navigateLabFlow(id))}
        communities={getCommunityListForShell()}
        activeCommunityId={activeGroup.id}
        onSelectCommunity={(c) => switchHubGroup(c.id)}
        backLabel={isJa ? 'パス一覧へ戻る' : 'Back to Passes'}
        onBack={() => navigateLabFlow(PASS_HUB_FRAME_IDS.list)}
        title={
          isEditingExisting
            ? isJa ? `パス編集: ${existingPass?.name}` : `Edit Pass: ${existingPass?.name}`
            : isJa ? '新規パス作成（1画面統合）' : 'Create Pass (Single Screen)'
        }
        subtitle={
          isJa
            ? '基本設定・プレビュー・詳細オプションを1画面で完了できます（Project作成不要）'
            : 'Unified configuration, live card preview, and collapsible Advanced options in one screen'
        }
        headerRight={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="md"
              disabled={isSubmitting}
              onClick={handleSaveDraft}
            >
              {isJa ? '下書き保存' : 'Save Draft'}
            </Button>
            <div data-figma-component="Scalably / Button / Primary">
              <Button
                variant="default"
                size="md"
                loading={isSubmitting}
                onClick={handleRequestPublish}
              >
                {isEditingExisting && existingPass?.status !== 'draft'
                  ? isJa ? '変更を保存' : 'Save & Publish'
                  : isJa ? '公開する (Publish)' : 'Publish Pass'}
              </Button>
            </div>
          </div>
        }
      >
        {banner && (
          <Alert
            status={banner.tone}
            variant="soft"
            title={banner.title}
            action={
              banner.needsStripe ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSettingsSection('payment')
                    navigateLabFlow(PASS_HUB_FRAME_IDS.settings)
                  }}
                >
                  {isJa ? 'Stripe設定を開く' : 'Go to Stripe Setup'}
                </Button>
              ) : undefined
            }
          />
        )}

        {/* Non-blocking LINE recommendation on Free Pass */}
        {!activeGroup.lineConnected && (
          <Alert
            status="info"
            variant="soft"
            title={
              isJa
                ? 'LINE公式アカウントが未連携です（無料パスの公開はブロックされません）'
                : 'LINE Official Account not connected yet (Free Pass publishing remains available)'
            }
            action={
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setSettingsSection('channels')
                  navigateLabFlow(PASS_HUB_FRAME_IDS.settings)
                }}
              >
                {isJa ? '連携チャネルを設定' : 'Connected Channels'}
              </Button>
            }
          />
        )}

        {/* Published Lock & New-Buyer Policy Alert */}
        {locks.hasHoldersOrOrders && (
          <Alert
            status="warning"
            variant="soft"
            title={
              isJa
                ? `取得済みユーザー (${existingPass?.issuedCount}名) がいるため一部項目がロックされています`
                : `Published with ${existingPass?.issuedCount} active holder(s) — structural terms locked`
            }
            description={
              isJa
                ? '無料/有料の切替、買い切り/サブスク切替、開始/終了日は変更できません（別条件が必要な場合は新しいパスを作成してください）。価格・請求サイクルの変更は新規購入者にのみ適用されます。'
                : 'Switching Free/Paid, One-time/Subscription, or Activation/Expiration dates is locked (create a new Pass instead). Price/cycle updates apply to new buyers only; existing holders retain prior terms.'
            }
          />
        )}

        {/* Main Single-Screen Split Layout (Desktop/Tablet 2-col, Mobile stacked with Live Preview first) */}
        <div
          className={
            isMobile
              ? 'flex flex-col gap-3 min-w-0'
              : 'grid grid-cols-[minmax(0,1fr)_316px] gap-5 items-start min-w-0'
          }
        >
          {/* Mobile shows Live Preview Strip or Card concisely above/inside without box fatigue */}
          {isMobile && (
            <ScalablyProjectCard contentClassName="!px-2.5 !py-2.5">
              {renderCardPreview()}
            </ScalablyProjectCard>
          )}

          {/* Left Configuration Column */}
          <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
            {/* Section 1: Name */}
            <div ref={nameSectionRef} className={isMobile ? 'px-2.5 py-3 space-y-2' : 'p-5 space-y-2'}>
              <div className="flex items-center justify-between gap-2">
                <label className="text-[13px] font-medium text-[#232323]">
                  {isJa ? 'パス名' : 'Pass Name'} <span className="text-[#D92D20]">*</span>
                </label>
                <span className="text-[11px] text-[#777E90]">
                  {isJa ? '下書きも名前のみ必須' : 'Only field required for Draft'}
                </span>
              </div>
              <Input
                value={form.name}
                onChange={(e) => {
                  updateDraftForm({ name: e.target.value })
                  if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }))
                }}
                placeholder={isJa ? '例: Lumaris ゴールド会員パス' : 'e.g. Lumaris Gold Member Pass'}
              />
              {fieldErrors.name && (
                <p className="text-[12px] text-[#D92D20]">{fieldErrors.name}</p>
              )}
            </div>

            {/* Section 2: Pricing & Billing Cycle (JPY Whole Integer) */}
            <div ref={priceSectionRef} className={isMobile ? 'px-2.5 py-3 space-y-3' : 'p-5 space-y-3'}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#232323]">
                  {isJa ? '料金プラン (JPY)' : 'Pricing & Payment (JPY)'}
                </span>
                {locks.lockPricingMode && (
                  <StatusBadge status="inactive" variant="soft" size="sm">
                    {isJa ? '無料/有料 ロック中' : 'Pricing Mode Locked'}
                  </StatusBadge>
                )}
              </div>

              <RadioGroup
                row={!isMobile}
                value={form.pricingMode}
                onChange={(val) => {
                  if (locks.lockPricingMode) return
                  const nextMode = val as PassPricingMode
                  updateDraftForm({
                    pricingMode: nextMode,
                    priceJpy: nextMode === 'free' ? '' : form.priceJpy
                  })
                  setFieldErrors((p) => ({ ...p, priceJpy: undefined, stripe: undefined }))
                }}
                options={[
                  {
                    value: 'free',
                    disabled: locks.lockPricingMode,
                    label: isJa ? '無料 (Free)' : 'Free Pass',
                    description: isJa ? 'Stripe接続不要で公開可' : 'Publishable without Stripe setup'
                  },
                  {
                    value: 'paid',
                    disabled: locks.lockPricingMode,
                    label: isJa ? '有料 (Paid Access)' : 'Paid Access (JPY)',
                    description: isJa ? '公開・ストア掲載時にStripe決済確認' : 'Checks Stripe payout readiness on Publish/List'
                  }
                ]}
              />

              {form.pricingMode === 'paid' && (
                <div className={isMobile ? 'space-y-2.5 pt-1' : 'grid grid-cols-2 gap-3 pt-1'}>
                  <div className="space-y-1">
                    <label className="block text-[12px] font-medium text-[#232323]">
                      {isJa ? '価格 (JPY 整数)' : 'Price (JPY whole number)'} <span className="text-[#D92D20]">*</span>
                    </label>
                    <Input
                      value={form.priceJpy}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/[^\d]/g, '')
                        updateDraftForm({ priceJpy: digits })
                        if (fieldErrors.priceJpy) setFieldErrors((p) => ({ ...p, priceJpy: undefined }))
                      }}
                      placeholder="5000"
                    />
                    {fieldErrors.priceJpy && (
                      <p className="text-[12px] text-[#D92D20]">{fieldErrors.priceJpy}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[12px] font-medium text-[#232323]">
                      {isJa ? '課金タイプ / サイクル' : 'Billing Cycle'}
                    </label>
                    <Select
                      size="md"
                      value={form.billingCycle}
                      onChange={(val) => {
                        const next = (typeof val === 'string' ? val : 'one_time') as PassBillingCycle
                        if (locks.lockPurchaseKind && existingPass) {
                          const wasSub = existingPass.billingCycle !== 'one_time'
                          const nextIsSub = next !== 'one_time'
                          if (wasSub !== nextIsSub) return
                        }
                        updateDraftForm({ billingCycle: next })
                      }}
                      options={
                        locks.lockPurchaseKind && existingPass
                          ? existingPass.billingCycle === 'one_time'
                            ? [{ value: 'one_time', label: isJa ? '買い切り（ロック中）' : 'One-time (Locked)' }]
                            : [
                                { value: 'monthly', label: isJa ? '月額サブスク' : 'Monthly Subscription' },
                                { value: 'yearly', label: isJa ? '年額サブスク' : 'Yearly Subscription' }
                              ]
                          : [
                              { value: 'one_time', label: isJa ? '買い切り (1回払い)' : 'One-time Purchase' },
                              { value: 'monthly', label: isJa ? '月額サブスクリプション' : 'Monthly Subscription' },
                              { value: 'yearly', label: isJa ? '年額サブスクリプション' : 'Yearly Subscription' }
                            ]
                      }
                    />
                  </div>
                </div>
              )}

              {locks.newBuyerTermsNotice && (
                <div className="flex items-start gap-2 rounded-md border border-[#E6E8EC] bg-[#F8FAFF] px-3 py-2 text-[12px] text-[#777E90]">
                  <LockIcon className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#36499B]" />
                  <span>
                    {isJa
                      ? '金額およびサブスク周期の変更は新規購入者にのみ適用されます。既存会員の契約条件は自動変更されません。'
                      : 'Updates to JPY price or billing cycle apply only to new buyers. Existing holders retain their original contract terms.'}
                  </span>
                </div>
              )}
            </div>

            {/* Section 3: Who can join */}
            <div className={isMobile ? 'px-2.5 py-3 space-y-2.5' : 'p-5 space-y-2.5'}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#232323]">
                  {isJa ? '参加対象 (Who can join)' : 'Who can join'}
                </span>
                {form.whoCanJoin === 'private' && (
                  <span className="text-[11px] text-[#777E90]">
                    {isJa ? 'ストアには掲載されません' : 'Hidden from public Store'}
                  </span>
                )}
              </div>

              <RadioGroup
                value={form.whoCanJoin}
                onChange={(v) => updateDraftForm({ whoCanJoin: v as PassJoinScope })}
                options={[
                  {
                    value: 'private',
                    label: isJa ? 'プライベート (Private)' : 'Private',
                    description: isJa
                      ? 'ストア非表示・招待リンクからのみ参加できます'
                      : 'Not displayed in Store — members join strictly via Invite Link'
                  },
                  {
                    value: 'group_members',
                    label: isJa ? 'グループメンバー限定' : 'Group Members Only',
                    description: isJa ? '既存グループ参加者に表示' : 'Visible to members of this Group'
                  },
                  {
                    value: 'pass_holder',
                    label: isJa ? '特定パス保有者限定' : 'Specific Pass Holder',
                    description: isJa ? '指定パスを持つユーザー限定' : 'Visible to holders of a qualifying Pass'
                  },
                  {
                    value: 'public',
                    label: isJa ? '公開 (Public)' : 'Public',
                    description: isJa ? 'ストアで誰でも閲覧・取得可能' : 'Visible in Group Storefront'
                  }
                ]}
              />
            </div>

            {/* Section 4: Pass Cover & 1280x800 Safe Crop */}
            <div ref={coverSectionRef} className={isMobile ? 'px-2.5 py-3 space-y-2.5' : 'p-5 space-y-2.5'}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[13px] font-medium text-[#232323]">
                    {isJa ? 'パスカバー画像' : 'Pass Cover Image'} <span className="text-[#D92D20]">*</span>
                  </span>
                  <p className="text-[11px] text-[#777E90]">
                    {isJa ? '公開時に必須。トリミングモーダルは1280×800でSaveを即操作可能' : 'Required to Publish. Crop dialog keeps Save visible at 1280×800.'}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<EditIcon className="w-3.5 h-3.5" />}
                  onClick={() => openCropWith(form.coverImage || PRESET_COVER_ARTWORKS[0].url)}
                >
                  {form.coverImage ? (isJa ? '画像クロップ' : 'Crop Cover') : (isJa ? '画像選択・クロップ' : 'Choose & Crop')}
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {PRESET_COVER_ARTWORKS.map((art) => {
                  const selected = form.coverImage === art.url
                  return (
                    <Button
                      key={art.id}
                      size="sm"
                      variant={selected ? 'secondary' : 'outline'}
                      onClick={() => openCropWith(art.url)}
                      leftIcon={
                        <img
                          src={art.url}
                          alt={art.label}
                          className="w-5 h-5 rounded-sm object-cover border border-[#E6E8EC]"
                        />
                      }
                    >
                      {art.label}
                    </Button>
                  )
                })}
                {form.coverImage && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => updateDraftForm({ coverImage: '' })}
                  >
                    {isJa ? 'クリア' : 'Clear'}
                  </Button>
                )}
              </div>

              {fieldErrors.coverImage && (
                <p className="text-[12px] text-[#D92D20]">{fieldErrors.coverImage}</p>
              )}
            </div>

            {/* Section 5: Expiration (Default: No Expiration per Yama) */}
            <div className={isMobile ? 'px-2.5 py-3 space-y-2.5' : 'p-5 space-y-2.5'}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#232323]">
                  {isJa ? '有効期限 (Expiration)' : 'Expiration Date'}
                </span>
                {locks.lockDates && (
                  <StatusBadge status="inactive" variant="soft" size="sm">
                    {isJa ? '変更不可' : 'Locked'}
                  </StatusBadge>
                )}
              </div>

              <CheckBox
                disabled={locks.lockDates}
                checked={!form.expirationEnabled}
                onChange={(e) => updateDraftForm({ expirationEnabled: !e.target.checked })}
                label={isJa ? '有効期限なし（Yama標準既定値）' : 'No Expiration date (Default)'}
              />

              {form.expirationEnabled && (
                <div className={isMobile ? 'w-full' : 'max-w-[280px]'}>
                  <DateInput
                    disabled={locks.lockDates}
                    value={form.expirationDate ? new Date(form.expirationDate) : null}
                    onChange={(d) => {
                      const iso = d instanceof Date ? d.toISOString().slice(0, 10) : ''
                      updateDraftForm({ expirationDate: iso })
                    }}
                  />
                </div>
              )}
            </div>

            {/* Section 6: Collapsible Advanced Options */}
            <div className={isMobile ? 'px-2.5 py-2' : 'px-5 py-3'}>
              <Accordion type="single" collapsible>
                <Accordion.Item value="advanced">
                  <Accordion.Header>
                    <Accordion.Trigger className="w-full flex items-center justify-between gap-2 py-2 text-[13px] font-medium text-[#232323] text-left min-w-0">
                      <span className="min-w-0 flex-1 whitespace-normal break-words">
                        {isJa
                          ? '詳細設定 (Advanced options · 供給上限・開始日・税・画像・説明)'
                          : 'Advanced Options (Max Supply, Dates, Tax, Images, Description)'}
                      </span>
                    </Accordion.Trigger>
                  </Accordion.Header>
                  <Accordion.Content className="pt-3 pb-2 space-y-4 border-t border-[#E6E8EC]">
                    {/* Max Supply */}
                    <div className="space-y-2">
                      <span className="block text-[12px] font-medium text-[#232323]">
                        {isJa ? '最大発行数 (Max Supply)' : 'Max Supply Limit'}
                      </span>
                      <CheckBox
                        checked={form.maxSupplyUnlimited}
                        onChange={(e) => updateDraftForm({ maxSupplyUnlimited: e.target.checked })}
                        label={isJa ? '上限なし (No Limit · 既定値)' : 'No Limit (Unlimited on Store · Default)'}
                      />
                      {!form.maxSupplyUnlimited && (
                        <div className={isMobile ? 'w-full' : 'max-w-[220px]'}>
                          <Input
                            value={form.maxSupply}
                            onChange={(e) => updateDraftForm({ maxSupply: e.target.value.replace(/[^\d]/g, '') })}
                            placeholder="100"
                          />
                        </div>
                      )}
                    </div>

                    {/* Activation Date & Timezone */}
                    <div className={isMobile ? 'space-y-3' : 'grid grid-cols-2 gap-3'}>
                      <div className="space-y-1">
                        <label className="block text-[12px] font-medium text-[#232323]">
                          {isJa ? '利用開始日 (Activation)' : 'Activation Date'}
                        </label>
                        <Input
                          disabled={locks.lockDates}
                          value={form.activationDate}
                          onChange={(e) => updateDraftForm({ activationDate: e.target.value })}
                          placeholder="2026-12-07"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[12px] font-medium text-[#232323]">
                          {isJa ? 'タイムゾーン' : 'Timezone'}
                        </label>
                        <Select
                          size="md"
                          value={form.timezone}
                          onChange={(val) => updateDraftForm({ timezone: typeof val === 'string' ? val : activeGroup.timezone })}
                          options={TIMEZONE_OPTIONS}
                        />
                      </div>
                    </div>

                    {/* Tax & Display mode */}
                    <div className="space-y-1.5">
                      <span className="block text-[12px] font-medium text-[#232323]">
                        {isJa ? '価格表示・消費税 (10%)' : 'Tax Display Mode (10%)'}
                      </span>
                      <RadioGroup
                        row={!isMobile}
                        value={form.taxMode}
                        onChange={(val) => updateDraftForm({ taxMode: val as PassTaxMode })}
                        options={[
                          { value: 'excluded', label: isJa ? '税別 (Tax Excluded)' : 'Tax Excluded' },
                          { value: 'included', label: isJa ? '税込 (Tax Included)' : 'Tax Included' }
                        ]}
                      />
                    </div>

                    {/* Optional Project assignment ONLY when Group has >= 2 Projects */}
                    {showOptionalProjectPicker && (
                      <div className="space-y-1">
                        <label className="block text-[12px] font-medium text-[#232323]">
                          {isJa ? 'プロジェクト割当（任意）' : 'Assign Project (Optional)'}
                        </label>
                        <Select
                          searchable
                          clearable
                          size="md"
                          options={projectOptions}
                          value={form.projectId ?? ''}
                          onChange={(val) => updateDraftForm({ projectId: typeof val === 'string' && val ? val : null })}
                        />
                        <p className="text-[11px] text-[#777E90]">
                          {isJa
                            ? '未指定のまま公開してもバックエンドが自動で既定プロジェクトに紐付けます。'
                            : 'Leave blank to let the backend automatically assign this Group’s Default Project.'}
                        </p>
                      </div>
                    )}

                    {/* Other Pass Images */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-medium text-[#232323]">
                          {isJa ? `サブ画像 (${form.otherImages.length})` : `Other Pass Images (${form.otherImages.length})`}
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={<PlusIcon className="w-3.5 h-3.5" />}
                          onClick={() => {
                            const nextArt = PRESET_COVER_ARTWORKS[form.otherImages.length % PRESET_COVER_ARTWORKS.length].url
                            updateDraftForm({ otherImages: [...form.otherImages, nextArt] })
                          }}
                        >
                          {isJa ? '画像を追加' : 'Add Gallery Image'}
                        </Button>
                      </div>
                      {form.otherImages.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {form.otherImages.map((imgUrl, idx) => (
                            <div key={`${idx}-${imgUrl.slice(0, 12)}`} className="relative w-14 h-14 rounded-md border border-[#E6E8EC] overflow-hidden">
                              <img src={imgUrl} alt={`Secondary ${idx + 1}`} className="w-full h-full object-cover" />
                              <div className="absolute top-0.5 right-0.5 bg-white/90 rounded">
                                <IconButton
                                  size="sm"
                                  variant="ghost"
                                  aria-label="Remove image"
                                  icon={<DeleteIcon className="w-3 h-3 text-[#B42318]" />}
                                  onClick={() =>
                                    updateDraftForm({
                                      otherImages: form.otherImages.filter((_, i) => i !== idx)
                                    })
                                  }
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Description */}
                    <div className="space-y-1">
                      <label className="block text-[12px] font-medium text-[#232323]">
                        {isJa ? '詳細説明 (Description)' : 'Detailed Description'}
                      </label>
                      <Textarea
                        rows={3}
                        value={form.description}
                        onChange={(e) => updateDraftForm({ description: e.target.value })}
                        placeholder={isJa ? 'パスの特典・利用条件を入力...' : 'Describe Pass benefits and member access rules...'}
                      />
                    </div>
                  </Accordion.Content>
                </Accordion.Item>
              </Accordion>
            </div>
          </div>

          {/* Right Live Preview Column (Desktop & Tablet) */}
          {!isMobile && (
            <div className="sticky top-4">
              <ScalablyProjectCard
                title={isJa ? 'カードリアルタイムプレビュー' : 'Live Pass Card Preview'}
                contentClassName="!px-4 !py-3.5"
              >
                {renderCardPreview()}
              </ScalablyProjectCard>
            </div>
          )}
        </div>

        {/* Sticky mobile action dock */}
        {isMobile && (
          <div className="flex items-center gap-2 pt-1">
            <Button
              variant="outline"
              size="md"
              className="flex-1"
              disabled={isSubmitting}
              onClick={handleSaveDraft}
            >
              {isJa ? '下書き保存' : 'Save Draft'}
            </Button>
            <Button
              variant="default"
              size="md"
              className="flex-1"
              loading={isSubmitting}
              onClick={handleRequestPublish}
            >
              {isJa ? '公開する' : 'Publish'}
            </Button>
          </div>
        )}

        {/* 1280x800 Viewport-Safe Image Crop Modal (Compact height, Save always visible without scrolling) */}
        <LabModal
          isOpen={cropModalOpen}
          onClose={() => setCropModalOpen(false)}
          title={isJa ? 'カバー画像のトリミング (1280×800対応)' : 'Crop Pass Cover'}
          size="md"
        >
          <div className="flex flex-col gap-3">
            <div className="w-full h-[260px] rounded-md border border-[#E6E8EC] bg-[#111827] overflow-hidden flex items-center justify-center relative">
              <img
                src={cropTargetUrl}
                alt="Crop target"
                className="max-h-full object-contain transition-transform"
                style={{ transform: `scale(${cropZoom / 100})` }}
              />
              <div className="pointer-events-none absolute inset-4 border border-dashed border-white/80 rounded-md" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12px] text-[#777E90] shrink-0">
                {isJa ? `ズーム (${cropZoom}%)` : `Zoom (${cropZoom}%)`}
              </span>
              <div className="flex items-center gap-1.5">
                {[100, 115, 130, 150].map((pct) => (
                  <Button
                    key={pct}
                    size="sm"
                    variant={cropZoom === pct ? 'default' : 'outline'}
                    onClick={() => setCropZoom(pct)}
                  >
                    {pct}%
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E6E8EC]">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<CloudUploadIcon className="w-3.5 h-3.5" />}
                onClick={() => {
                  const nextIdx = (PRESET_COVER_ARTWORKS.findIndex((a) => a.url === cropTargetUrl) + 1) % PRESET_COVER_ARTWORKS.length
                  setCropTargetUrl(PRESET_COVER_ARTWORKS[nextIdx].url)
                }}
              >
                {isJa ? '別画像に切替' : 'Switch Artwork'}
              </Button>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setCropModalOpen(false)}>
                  {isJa ? 'キャンセル' : 'Cancel'}
                </Button>
                <Button variant="default" size="sm" leftIcon={<CheckIcon className="w-3.5 h-3.5" />} onClick={handleApplyCrop}>
                  Save Cover
                </Button>
              </div>
            </div>
          </div>
        </LabModal>

        {/* One-Click Publish Confirm Modal (no 4-digit random code) */}
        <LabModal
          isOpen={publishConfirmOpen}
          onClose={() => setPublishConfirmOpen(false)}
          title={isJa ? '公開確認 (One-Click Publish)' : 'Confirm Publish'}
          size="sm"
        >
          <div className="space-y-3">
            <p className="text-[13px] text-[#232323] leading-relaxed">
              {isJa
                ? `「${form.name || '新規パス'}」を公開しますか？公開後は自動的に Listed 状態となり、詳細管理画面へ遷移します。`
                : `Publish “${form.name || 'this Pass'}”? It will automatically become Listed and open the Admin Pass Detail page.`}
            </p>
            {form.whoCanJoin === 'private' && (
              <Alert
                status="info"
                variant="soft"
                title={
                  isJa
                    ? 'Privateパスのためストア一覧には表示されず、招待リンクでのみ利用可能になります。'
                    : 'This is a Private Pass — it will stay hidden from the public Store.'
                }
              />
            )}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E6E8EC]">
              <Button variant="outline" size="sm" onClick={() => setPublishConfirmOpen(false)}>
                {isJa ? '戻る' : 'Cancel'}
              </Button>
              <Button
                variant="default"
                size="sm"
                loading={isSubmitting}
                leftIcon={<ArrowLeftIcon className="w-3.5 h-3.5 rotate-180" />}
                onClick={handleConfirmPublish}
              >
                {isJa ? '確定して公開' : 'Confirm Publish'}
              </Button>
            </div>
          </div>
        </LabModal>
      </ScalablyProjectSidebarShell>
    </div>
  )
}
