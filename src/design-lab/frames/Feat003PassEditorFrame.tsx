import React, { useState } from 'react'
import {
  Alert,
  Button,
  CheckBox,
  CheckIcon,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  DateInput,
  DeleteIcon,
  ImageUploadIcon,
  Input,
  LockIcon,
  PlusIcon,
  QuantityInput,
  RadioGroup,
  Select,
  Textarea
} from '@scalably/ui'
import { ScalablyProjectCard, ScalablyProjectSidebarShell } from '../ScalablyProjectShell'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { navigateLabFlow } from '../labFlowNav'
import { LabModal } from '../labPortal'
import {
  FEAT003_NAV_SECTIONS,
  Feat003PassCardFrame,
  GROUP_PROJECTS_MULTI,
  INITIAL_GROUP_PASSES,
  PASS_COLOR_SWATCHES,
  type BillingCycle,
  type ExpirationType,
  type PassPrivacy
} from './Feat003Shared'

type EditorScenario = 'create' | 'edit-locked' | 'paid-no-stripe'

export default function Feat003PassEditorFrame() {
  const { containerRef, isMobile } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'

  const [scenario, setScenario] = useState<EditorScenario>('create')

  // Primary fields (Yama single-screen merge)
  const [name, setName] = useState('Summer Arena Member Pass')
  const [paymentMode, setPaymentMode] = useState<'free' | 'paid'>('free')
  const [priceInput, setPriceInput] = useState('2500')
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('one-time')
  const [privacy, setPrivacy] = useState<PassPrivacy>('public')
  const [hasCover, setHasCover] = useState(true)
  const [cardColor, setCardColor] = useState<string>('#36499B')
  const [expirationType, setExpirationType] = useState<ExpirationType>('none')
  const [expirationDate, setExpirationDate] = useState<Date | null>(null)
  const [expirationDays, setExpirationDays] = useState(30)

  // Collapsible Advanced Options (all preserved when closed/re-opened)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [projectId, setProjectId] = useState<string>('auto')
  const [extraImages, setExtraImages] = useState<Array<{ id: string; label: string; tone: string }>>([
    { id: 'img-1', label: 'VIP Lounge Access', tone: '#1E293B' }
  ])
  const [description, setDescription] = useState(
    'Access pass for community events, digital perks, and priority seating.'
  )
  const [activationDate, setActivationDate] = useState<Date | null>(() => new Date('2026-12-07'))
  const [timezone, setTimezone] = useState('Asia/Tokyo')
  const [noLimitSupply, setNoLimitSupply] = useState(true)
  const [maxSupply, setMaxSupply] = useState(200)
  const [taxIncluded, setTaxIncluded] = useState('included')

  // System / validation / modal states
  const [stripeConnected, setStripeConnected] = useState(true)
  const [lineConnected] = useState(false)
  const [submitting, setSubmitting] = useState<'draft' | 'publish' | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [cropOpen, setCropOpen] = useState(false)
  const [cropZoom, setCropZoom] = useState('100%')
  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const hasHoldersOrOrders = scenario === 'edit-locked'
  const parsedPrice = paymentMode === 'paid' ? Math.max(0, Math.round(Number(priceInput || 0))) : 0

  const applyScenario = (next: EditorScenario) => {
    setScenario(next)
    setFieldErrors({})
    setNotice(null)
    if (next === 'create') {
      setName('Summer Arena Member Pass')
      setPaymentMode('free')
      setPriceInput('0')
      setBillingCycle('one-time')
      setPrivacy('public')
      setHasCover(true)
      setStripeConnected(true)
      setExpirationType('none')
      setProjectId('auto')
      setNoLimitSupply(true)
    } else if (next === 'edit-locked') {
      const target = INITIAL_GROUP_PASSES[1]
      setName(target.name)
      setPaymentMode('paid')
      setPriceInput(String(target.priceJpy))
      setBillingCycle(target.billingCycle)
      setPrivacy(target.privacy)
      setHasCover(true)
      setCardColor(target.cardColor)
      setStripeConnected(true)
      setExpirationType(target.expirationType)
      setExpirationDays(30)
      setProjectId(target.projectId || 'auto')
      setDescription(target.description)
      setNoLimitSupply(false)
      setMaxSupply(target.maxSupply ?? 200)
    } else {
      setName('Creator Guild Gold (Paid)')
      setPaymentMode('paid')
      setPriceInput('3800')
      setBillingCycle('monthly')
      setPrivacy('public')
      setHasCover(false)
      setStripeConnected(false)
      setExpirationType('none')
      setProjectId('auto')
    }
  }

  const scrollToField = (id: string) => {
    window.requestAnimationFrame(() => {
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        const focusTarget = el.querySelector<HTMLElement>('input, textarea, button') || el
        focusTarget.focus?.()
      }
    })
  }

  const handleSaveDraft = () => {
    setNotice(null)
    if (!name.trim()) {
      setFieldErrors({
        name: isJa ? '下書き保存にはパス名が必須です。' : 'Pass name is required to save a Draft.'
      })
      scrollToField('feat003-field-name')
      return
    }
    setFieldErrors({})
    setSubmitting('draft')
    window.setTimeout(() => {
      setSubmitting(null)
      setNotice(
        isJa
          ? '下書きを保存しました（Default Project 自動紐付け済み・Stripe不要）。'
          : 'Draft saved! Default Project is attached automatically — Stripe not required for Drafts.'
      )
    }, 350)
  }

  const validateForPublish = (): boolean => {
    const errs: Record<string, string> = {}
    let firstInvalidId: string | null = null
    if (!name.trim()) {
      errs.name = isJa ? 'パス名を入力してください。' : 'Pass name is required to Publish.'
      firstInvalidId = firstInvalidId || 'feat003-field-name'
    }
    if (!hasCover) {
      errs.cover = isJa ? '公開前にパス表紙画像を設定してください。' : 'Pass cover image is required to Publish.'
      firstInvalidId = firstInvalidId || 'feat003-field-cover'
    }
    if (paymentMode === 'paid') {
      if (!Number.isInteger(Number(priceInput)) || parsedPrice <= 0) {
        errs.price = isJa
          ? '価格は1円以上の整数(JPY)で入力してください。'
          : 'Enter a valid whole-number JPY price above ¥0.'
        firstInvalidId = firstInvalidId || 'feat003-field-price'
      }
      if (!stripeConnected) {
        errs.stripe = isJa
          ? '有料パスを公開するには Stripe 設定を完了してください。'
          : 'Stripe payouts must be ready before publishing a Paid Pass.'
        firstInvalidId = firstInvalidId || 'feat003-field-stripe'
      }
    }
    setFieldErrors(errs)
    if (firstInvalidId) scrollToField(firstInvalidId)
    return Object.keys(errs).length === 0
  }

  const handleRequestPublish = () => {
    setNotice(null)
    if (!validateForPublish()) return
    setPublishConfirmOpen(true)
  }

  const handleConfirmPublish = () => {
    setPublishConfirmOpen(false)
    setSubmitting('publish')
    window.setTimeout(() => {
      setSubmitting(null)
      // Release 11/12 contract: Publish redirects directly to Admin Pass Detail
      navigateLabFlow('feat003-pass-detail')
    }, 450)
  }

  return (
    <div ref={containerRef} className="w-full min-w-0">
      <ScalablyProjectSidebarShell
        activeNavKey="passes"
        sections={FEAT003_NAV_SECTIONS}
        backLabel={isJa ? 'パス一覧へ' : 'Back to Passes'}
        onBack={() => navigateLabFlow('feat003-passes-list')}
        title={
          scenario === 'edit-locked'
            ? isJa
              ? 'パス編集（保有者あり）'
              : 'Edit Pass (Active Holders)'
            : isJa
              ? 'パスを作成'
              : 'Create Pass'
        }
        subtitle={
          isJa
            ? '設定・カードプレビュー・詳細オプションを1画面で作成してすぐ公開できます。'
            : 'Configure settings, live card preview, and Advanced Options in one unified screen.'
        }
        headerRight={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              loading={submitting === 'draft'}
              disabled={submitting !== null}
              onClick={handleSaveDraft}
              className="!rounded-md"
            >
              {isJa ? '下書き保存' : 'Save Draft'}
            </Button>
            <div data-figma-component="Scalably / Button / Primary" className="inline-flex">
              <Button
                variant="default"
                size="sm"
                loading={submitting === 'publish'}
                disabled={submitting !== null}
                onClick={handleRequestPublish}
                className="!bg-[#36499B] !text-white !rounded-md"
              >
                {scenario === 'edit-locked'
                  ? isJa
                    ? '変更を保存'
                    : 'Save Changes'
                  : isJa
                    ? '公開する (Publish)'
                    : 'Publish'}
              </Button>
            </div>
          </div>
        }
      >
        {/* Scenario Switcher for verifying Locked Fields & Stripe rules */}
        <ScalablyProjectCard contentClassName="!py-2.5">
          <div className={`grid gap-2.5 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
            <Select
              size="sm"
              label={isJa ? '検証シナリオ' : 'Editor Scenario'}
              value={scenario}
              onChange={(v) => applyScenario((v as EditorScenario) || 'create')}
              options={[
                { value: 'create', label: isJa ? '新規作成 (無料パス)' : 'New Free Pass (Auto Default Project)' },
                { value: 'edit-locked', label: isJa ? '公開済み編集 (保有者あり・項目ロック)' : 'Edit Published w/ Holders (Locked Fields)' },
                { value: 'paid-no-stripe', label: isJa ? '有料パス (Stripe未連携エラー検証)' : 'Paid Pass w/o Stripe (Draft OK / Publish Gate)' }
              ]}
            />
            <div className="flex items-end justify-between gap-2 text-[12px] text-[#777E90] pb-1">
              <span>
                {!lineConnected
                  ? isJa
                    ? 'LINE未連携でも無料パスはそのまま公開できます'
                    : 'Free Pass publishes even if LINE is disconnected'
                  : ''}
              </span>
              <Button
                variant="text"
                size="sm"
                onClick={() => navigateLabFlow('feat003-group-settings')}
                className="!px-1 !h-7 !text-[#36499B]"
              >
                {isJa ? '連携チャネルへ' : 'Connected channels →'}
              </Button>
            </div>
          </div>
        </ScalablyProjectCard>

        {notice && <Alert status="success" variant="soft" title={notice} />}

        {fieldErrors.stripe && (
          <div id="feat003-field-stripe">
            <Alert
              status="error"
              variant="soft"
              title={fieldErrors.stripe}
              description={
                isJa
                  ? '下書き保存は可能ですが、有料パスの公開・再掲載には Stripe アカウントの連携が必要です。'
                  : 'You can save this Paid Pass as Draft, but publishing requires Stripe payment setup.'
              }
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigateLabFlow('feat003-group-settings')}
                >
                  {isJa ? 'Stripe 設定へ' : 'Configure Stripe'}
                </Button>
              }
            />
          </div>
        )}

        {/* Main 2-column layout matching UI Root auth-community-project-create-pass.png */}
        <div className={`flex gap-5 items-start min-w-0 ${isMobile ? 'flex-col' : 'flex-row'}`}>
          {/* Left Column: Live Pass Preview & Color Swatches */}
          <div className={isMobile ? 'w-full min-w-0 space-y-3' : 'w-[280px] shrink-0 space-y-3'}>
            <div className="text-[13px] font-medium text-[#232323]">
              {isJa ? 'カードプレビュー' : 'Pass Preview'}
            </div>
            <Feat003PassCardFrame
              name={name}
              coverLabel={hasCover ? 'PASS' : 'NO COVER'}
              cardColor={cardColor}
              isPaid={paymentMode === 'paid'}
              priceJpy={parsedPrice}
              billingCycle={billingCycle}
              privacy={privacy}
              isJa={isJa}
            />
            <ScalablyProjectCard contentClassName="!p-3 space-y-2">
              <div className="text-[12px] font-medium text-[#232323]">
                {isJa ? 'カードカラー' : 'Card Color'}
              </div>
              <div className="flex flex-wrap gap-2">
                {PASS_COLOR_SWATCHES.map((swatch) => {
                  const active = cardColor === swatch.value
                  return (
                    <Button
                      key={swatch.value}
                      variant="outline"
                      size="sm"
                      onClick={() => setCardColor(swatch.value)}
                      aria-label={swatch.label}
                      className={`!w-8 !h-8 !p-0 !rounded-md ${active ? 'ring-2 ring-[#36499B] ring-offset-1' : ''
                        }`}
                      style={{ backgroundColor: swatch.value }}
                    >
                      {active && <CheckIcon className="w-3.5 h-3.5 text-white" />}
                    </Button>
                  )
                })}
              </div>
            </ScalablyProjectCard>
          </div>

          {/* Right Column: Unified Configuration Form */}
          <div className="flex-1 min-w-0 w-full space-y-3.5">
            <ScalablyProjectCard contentClassName={isMobile ? '!p-3 space-y-4' : '!p-5 space-y-4'}>
              {/* 1. Name */}
              <div id="feat003-field-name" data-figma-component="Scalably / Input / Text">
                <Input
                  label={isJa ? 'パス名 *' : 'Name of Pass *'}
                  placeholder={isJa ? 'パス名を入力' : 'Enter the name of the pass'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  error={fieldErrors.name}
                  helperText={
                    isJa ? '下書き保存ではパス名のみ必須です。' : 'Only Pass Name is required for Save Draft.'
                  }
                />
              </div>

              {/* 2. Payment Option & Price (JPY integer) */}
              <div className="border border-[#E6E8EC] rounded-lg p-3.5 space-y-3 bg-[#FFFFFF]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-[#232323]">
                    {isJa ? '料金設定 *' : 'Payment Option *'}
                  </span>
                  {hasHoldersOrOrders && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#777E90]">
                      <LockIcon className="w-3 h-3" />
                      {isJa ? '保有者ありのため種別変更不可' : 'Type locked (holders exist)'}
                    </span>
                  )}
                </div>

                <RadioGroup
                  value={paymentMode}
                  onChange={(v) => setPaymentMode(v as 'free' | 'paid')}
                  options={[
                    {
                      value: 'free',
                      label: isJa ? '無料 (Free)' : 'Free',
                      description: isJa
                        ? '料金なし・Stripe未連携でも公開可能'
                        : 'No fee required — publishes without Stripe setup',
                      disabled: hasHoldersOrOrders
                    },
                    {
                      value: 'paid',
                      label: isJa ? '有料アクセス (Paid Access)' : 'Paid Access',
                      description: isJa
                        ? '日本円 (JPY) の買い切り・月額・年額を設定'
                        : 'Set whole-number JPY price for one-time or recurring access',
                      disabled: hasHoldersOrOrders
                    }
                  ]}
                />

                {paymentMode === 'paid' && (
                  <div id="feat003-field-price" className={`grid gap-3 pt-1 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    <Input
                      type="number"
                      label={isJa ? '価格 (JPY・整数) *' : 'Price (JPY, whole number) *'}
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value.replace(/[^\d]/g, ''))}
                      error={fieldErrors.price}
                      placeholder="2500"
                    />
                    <Select
                      label={isJa ? '請求サイクル' : 'Billing Cycle'}
                      value={billingCycle}
                      disabled={hasHoldersOrOrders}
                      onChange={(v) => setBillingCycle((v as BillingCycle) || 'one-time')}
                      options={[
                        { value: 'one-time', label: isJa ? '買い切り (One-time)' : 'One-time' },
                        { value: 'monthly', label: isJa ? '月額 (Monthly)' : 'Monthly' },
                        { value: 'yearly', label: isJa ? '年額 (Yearly)' : 'Yearly' }
                      ]}
                    />
                  </div>
                )}

                {hasHoldersOrOrders && paymentMode === 'paid' && (
                  <Alert
                    status="info"
                    variant="soft"
                    description={
                      isJa
                        ? '価格の変更は「新規購入者」にのみ適用され、既存の保有者・サブスク契約者の条件は維持されます。無料/有料や買い切り/サブスクを切り替える場合は新しいパスを作成してください。'
                        : 'Price edits apply to NEW buyers only — existing holders and subscribers keep original terms. Create a new Pass to switch billing model.'
                    }
                  />
                )}
              </div>

              {/* 3. Who can join / Privacy (No Blockchain/NFT options) */}
              <div className="border border-[#E6E8EC] rounded-lg p-3.5 space-y-2.5">
                <div className="text-[13px] font-medium text-[#232323]">
                  {isJa ? '参加範囲 (Who can join)' : 'Who can join'}
                </div>
                <RadioGroup
                  value={privacy}
                  onChange={(v) => setPrivacy(v as PassPrivacy)}
                  options={[
                    {
                      value: 'public',
                      label: isJa ? '公開 (Public)' : 'Public',
                      description: isJa
                        ? 'グループのストアおよび一覧に表示されます'
                        : 'Visible on Store and community showcase'
                    },
                    {
                      value: 'private',
                      label: isJa ? '非公開 (Private)' : 'Private',
                      description: isJa
                        ? 'ストアには表示されず、招待リンク経由でのみ受け取れます'
                        : 'Hidden from Store — joined via invite link only'
                    }
                  ]}
                />
              </div>

              {/* 4. Pass Cover Upload & 1280x800 Viewport-Safe Crop Modal trigger */}
              <div id="feat003-field-cover" className="space-y-1.5">
                <div className="text-[13px] font-medium text-[#232323]">
                  {isJa ? 'パス表紙画像 *' : 'Pass Cover *'}
                </div>
                <div className="border border-dashed border-[#36499B] rounded-lg bg-[#F8FAFF] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-md bg-[#E1EAF8] text-[#36499B] flex items-center justify-center shrink-0">
                      <ImageUploadIcon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-[#232323] truncate">
                        {hasCover
                          ? isJa
                            ? '表紙画像が設定されています'
                            : 'Cover artwork uploaded'
                          : isJa
                            ? '画像をアップロード・トリミング'
                            : 'Upload & crop pass artwork'}
                      </div>
                      <div className="text-[11px] text-[#777E90]">
                        PNG, JPG, SVG · Max 7MB
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCropOpen(true)}
                      className="!rounded-md"
                    >
                      {hasCover ? (isJa ? 'トリミング調整' : 'Crop Artwork') : isJa ? '画像を選択' : 'Upload & Crop'}
                    </Button>
                  </div>
                </div>
                {fieldErrors.cover && (
                  <p className="text-[12px] text-[#EA3540]">{fieldErrors.cover}</p>
                )}
              </div>

              {/* 5. Expiration */}
              <div className="border border-[#E6E8EC] rounded-lg p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-[#232323]">
                    {isJa ? '有効期限 (Expiration)' : 'Expiration'}
                  </span>
                  {hasHoldersOrOrders && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#777E90]">
                      <LockIcon className="w-3 h-3" />
                      {isJa ? '保有者ありのため変更不可' : 'Locked'}
                    </span>
                  )}
                </div>
                <Select
                  value={expirationType}
                  disabled={hasHoldersOrOrders}
                  onChange={(v) => setExpirationType((v as ExpirationType) || 'none')}
                  options={[
                    { value: 'none', label: isJa ? '無期限 (デフォルト)' : 'No expiration date (Default)' },
                    { value: 'date', label: isJa ? '終了日を指定' : 'Specific end date' },
                    { value: 'duration', label: isJa ? '付与からの日数指定' : 'Fixed duration after claim' }
                  ]}
                />
                {expirationType === 'date' && (
                  <DateInput
                    label={isJa ? '有効終了日' : 'Expiration Date'}
                    value={expirationDate}
                    disabled={hasHoldersOrOrders}
                    onChange={(d) => setExpirationDate(d)}
                  />
                )}
                {expirationType === 'duration' && (
                  <QuantityInput
                    label={isJa ? '有効日数' : 'Valid Days'}
                    value={expirationDays}
                    min={1}
                    max={3650}
                    disabled={hasHoldersOrOrders}
                    onChange={(val) => setExpirationDays(val)}
                  />
                )}
              </div>

              {/* 6. Collapsible Advanced Options (preserves state when toggled) */}
              <Collapsible
                open={advancedOpen}
                onOpenChange={setAdvancedOpen}
                className="border border-[#E6E8EC] rounded-lg"
              >
                <CollapsibleTrigger className="w-full px-3.5 py-2.5 text-[13px] font-medium text-[#232323] bg-[#F8FAFF] rounded-lg">
                  {isJa ? '詳細オプション (Advanced Options)' : 'Advanced Options'}
                </CollapsibleTrigger>
                <CollapsibleContent className="p-3.5 space-y-3.5 border-t border-[#E6E8EC]">
                  <Select
                    searchable
                    label={isJa ? 'プロジェクト割り当て (任意)' : 'Assign to Project (Optional)'}
                    value={projectId}
                    onChange={(v) => setProjectId(String(v || 'auto'))}
                    helperText={
                      isJa
                        ? '未選択の場合、バックエンドがグループの Default Project に自動紐付けします。'
                        : 'Optional — leave automatic so backend attaches your Group Default Project silently.'
                    }
                    options={[
                      {
                        value: 'auto',
                        label: isJa ? '自動設定 (Default Project)' : 'Auto-assign Group Default Project'
                      },
                      ...GROUP_PROJECTS_MULTI.slice(1).map((p) => ({
                        value: p.id,
                        label: p.name
                      }))
                    ]}
                  />

                  {/* Other Pass Images (matching UI Root auth-community-project-create-pass.png) */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-medium text-[#232323]">
                        {isJa ? `その他の画像 (${extraImages.length})` : `Other Pass Images (${extraImages.length})`}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<PlusIcon className="w-3.5 h-3.5" />}
                        onClick={() =>
                          setExtraImages((prev) => [
                            ...prev,
                            {
                              id: `img-${Date.now()}`,
                              label: `Preview Slide ${prev.length + 1}`,
                              tone: cardColor
                            }
                          ])
                        }
                        className="!h-7 !text-[11px] !rounded"
                      >
                        {isJa ? '画像を追加' : 'Add Image'}
                      </Button>
                    </div>
                    {extraImages.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {extraImages.map((img) => (
                          <div
                            key={img.id}
                            className="flex items-center gap-2 border border-[#E6E8EC] bg-[#F8FAFF] rounded-md px-2 py-1.5 min-w-0"
                          >
                            <span
                              className="w-6 h-6 rounded shrink-0"
                              style={{ backgroundColor: img.tone }}
                            />
                            <span className="text-[11px] text-[#232323] truncate max-w-[110px]">
                              {img.label}
                            </span>
                            <Button
                              variant="text"
                              size="sm"
                              onClick={() =>
                                setExtraImages((prev) => prev.filter((x) => x.id !== img.id))
                              }
                              aria-label="Remove image"
                              className="!w-7 !h-7 !p-0"
                            >
                              <DeleteIcon className="w-3.5 h-3.5 text-[#777E90]" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <Textarea
                    label={isJa ? '説明文 (Description)' : 'Description'}
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={isJa ? '特典や利用条件を入力…' : 'Describe member benefits…'}
                  />

                  <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    <DateInput
                      label={isJa ? '有効開始日 (Activation)' : 'Activation Date'}
                      value={activationDate}
                      disabled={hasHoldersOrOrders}
                      onChange={(d) => setActivationDate(d)}
                    />
                    <Select
                      label={isJa ? 'タイムゾーン' : 'Timezone'}
                      value={timezone}
                      onChange={(v) => setTimezone(String(v || 'Asia/Tokyo'))}
                      options={[
                        { value: 'Asia/Tokyo', label: '(UTC+09:00) Osaka, Sapporo, Tokyo' },
                        { value: 'UTC', label: '(UTC+00:00) Coordinated Universal Time' },
                        { value: 'America/Los_Angeles', label: '(UTC-08:00) Pacific Time' }
                      ]}
                    />
                  </div>

                  <div className="space-y-2">
                    <CheckBox
                      checked={noLimitSupply}
                      onChange={(e) => setNoLimitSupply(e.target.checked)}
                      label={isJa ? '発行上限なし (Max Supply No Limit)' : 'Max Supply: No Limit'}
                    />
                    {!noLimitSupply && (
                      <QuantityInput
                        label={isJa ? '最大発行数 (Max Supply)' : 'Max Supply Limit'}
                        value={maxSupply}
                        min={1}
                        max={100000}
                        onChange={(val) => setMaxSupply(val)}
                      />
                    )}
                  </div>

                  <Select
                    label={isJa ? '価格表示・税設定' : 'Displayed Price / Tax'}
                    value={taxIncluded}
                    onChange={(v) => setTaxIncluded(String(v || 'included'))}
                    options={[
                      { value: 'included', label: isJa ? '税込表示 (Tax Included)' : 'Tax Included' },
                      { value: 'excluded', label: isJa ? '税抜表示 (Tax Excluded)' : 'Tax Excluded' }
                    ]}
                  />
                </CollapsibleContent>
              </Collapsible>
            </ScalablyProjectCard>
          </div>
        </div>

        {/* 1280x800 Viewport-Safe Image Crop Modal (Save button ALWAYS visible without scrolling) */}
        {cropOpen && (
          <LabModal
            isOpen={cropOpen}
            onClose={() => setCropOpen(false)}
            placement="top"
            size="md"
            title={isJa ? 'パス画像のトリミング' : 'Crop Pass Cover'}
            description={isJa ? '1280×800 対応 · スクロール不要で保存可能' : '1280×800 safe · Save always visible without scrolling'}
            footer={
              <div className="flex items-center justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setCropOpen(false)}>
                  {isJa ? 'キャンセル' : 'Cancel'}
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => {
                    setHasCover(true)
                    setFieldErrors((prev) => {
                      const next = { ...prev }
                      delete next.cover
                      return next
                    })
                    setCropOpen(false)
                  }}
                  className="!bg-[#36499B] !text-white"
                >
                  {isJa ? '画像を保存 (Save)' : 'Save Cover'}
                </Button>
              </div>
            }
          >
            <div className="space-y-3">
              <div
                className="w-full h-[180px] rounded-md flex items-center justify-center text-white text-[13px] font-medium border border-[#E6E8EC]"
                style={{ backgroundColor: cardColor }}
              >
                {isJa ? `プレビュー領域 (拡大率 ${cropZoom})` : `Crop Preview Frame (${cropZoom})`}
              </div>
              <Select
                size="sm"
                label={isJa ? '拡大率' : 'Zoom Preset'}
                value={cropZoom}
                onChange={(v) => setCropZoom(String(v || '100%'))}
                options={[
                  { value: '100%', label: '100% (Fit)' },
                  { value: '115%', label: '115%' },
                  { value: '130%', label: '130%' }
                ]}
              />
            </div>
          </LabModal>
        )}

        {/* 1-Click Publish Confirmation Modal */}
        {publishConfirmOpen && (
          <LabModal
            isOpen={publishConfirmOpen}
            onClose={() => setPublishConfirmOpen(false)}
            placement="top"
            size="sm"
            title={isJa ? 'パスを公開しますか？' : 'Confirm Pass Publish'}
            footer={
              <div className="flex items-center justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setPublishConfirmOpen(false)}>
                  {isJa ? '戻る' : 'Cancel'}
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleConfirmPublish}
                  className="!bg-[#36499B] !text-white"
                >
                  {isJa ? '確定して公開' : 'Publish Now'}
                </Button>
              </div>
            }
          >
            <p className="text-[13px] text-[#777E90] leading-relaxed">
              {privacy === 'private'
                ? isJa
                  ? `「${name}」を公開します。Private設定のためストアには表示されず、招待リンクから受け取れます。`
                  : `Publish "${name}"? Because it is Private, it stays hidden from Store and accepts invited link joins.`
                : isJa
                  ? `「${name}」を公開し、自動的に Listed 状態でストアへ掲載します。`
                  : `Publish "${name}"? It will automatically be Listed on your Group Store.`}
            </p>
          </LabModal>
        )}
      </ScalablyProjectSidebarShell>
    </div>
  )
}
