import React, { useEffect, useRef, useState } from 'react'
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  CheckBox,
  DateInput,
  DigitalCardIcon,
  EyeIcon,
  ImageUploadIcon,
  Input,
  LoadingSpinner,
  LockIcon,
  PlusIcon,
  QuantityInput,
  Radio,
  RadioGroup,
  Select,
  Tag,
  Textarea
} from '@scalably/ui'
import { ScalablyProjectSidebarShell } from '../ScalablyProjectShell'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { LabModal } from '../labPortal'
import { navigateLabFlow } from '../labFlowNav'
import {
  CARD_COLOR_PALETTE,
  createBlankPassTemplate,
  formatJpy,
  getSampleCoverByIndex,
  selectCoPassForDetail,
  updateCoPassesState,
  useCoPassesStore,
  type CoPassItem,
  type PassBillingCycle,
  type PassPriceType,
  type PassVisibility
} from '../coPassesStore'

export function CoPassEditorFrame() {
  const { containerRef, isMobile, isTablet } = useArtboardDevice()
  const { locale } = useLabLocale()
  const isJa = locale === 'ja'
  const store = useCoPassesStore()
  const { group, passes, selectedPassId, editorMode } = store

  const sourcePass =
    editorMode === 'edit'
      ? passes.find((p) => p.id === selectedPassId) || passes[0]
      : createBlankPassTemplate()

  const [form, setForm] = useState<CoPassItem>(() => ({ ...sourcePass }))
  const [priceText, setPriceText] = useState<string>(() =>
    sourcePass.priceJpy > 0 ? String(sourcePass.priceJpy) : ''
  )
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [submitting, setSubmitting] = useState<'draft' | 'publish' | null>(null)
  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false)
  const [cropOpen, setCropOpen] = useState(false)
  const [cropDraftIdx, setCropDraftIdx] = useState(0)
  const [cropZoom, setCropZoom] = useState(1)
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string
    cover?: string
    price?: string
    stripe?: string
  }>({})
  const [savedNotice, setSavedNotice] = useState<string | null>(null)

  const nameRef = useRef<HTMLDivElement>(null)
  const coverRef = useRef<HTMLDivElement>(null)
  const priceRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const next =
      editorMode === 'edit'
        ? passes.find((p) => p.id === selectedPassId) || passes[0]
        : createBlankPassTemplate()
    setForm({ ...next })
    setPriceText(next.priceJpy > 0 ? String(next.priceJpy) : '')
    setFieldErrors({})
    setSavedNotice(null)
    // Intentionally sync only when editor target changes so mid-edit API/Advanced toggles never reset form fields.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPassId, editorMode])

  const isPublishedLocked =
    form.status !== 'draft' && (form.issuedCount > 0 || form.ordersCount > 0)
  const visibleProjects = group.multiProjectMode ? group.projects : group.projects.slice(0, 1)
  const showOptionalProject = visibleProjects.length >= 2

  const scrollToRef = (el: HTMLDivElement | null) => {
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const handleSaveDraft = () => {
    if (submitting) return
    const trimmed = form.name.trim()
    if (!trimmed) {
      setFieldErrors({
        name: isJa ? '下書き保存にはパス名が必須です。' : 'Pass name is required to save a Draft.'
      })
      scrollToRef(nameRef.current)
      return
    }
    setFieldErrors({})
    setSubmitting('draft')

    const parsedJpy = Number.parseInt(priceText.replace(/[^0-9]/g, ''), 10)
    const draftRecord: CoPassItem = {
      ...form,
      name: trimmed,
      priceJpy: form.priceType === 'paid' && Number.isFinite(parsedJpy) ? parsedJpy : 0,
      status: form.status === 'listed' ? 'listed' : 'draft',
      updatedAt: new Date().toISOString()
    }

    window.setTimeout(() => {
      updateCoPassesState((prev) => {
        const exists = prev.passes.some((p) => p.id === draftRecord.id)
        const nextPasses = exists
          ? prev.passes.map((p) => (p.id === draftRecord.id ? draftRecord : p))
          : [draftRecord, ...prev.passes]
        return {
          ...prev,
          passes: nextPasses,
          selectedPassId: draftRecord.id,
          editorMode: 'edit'
        }
      })
      setSubmitting(null)
      setSavedNotice(
        isJa
          ? '下書きを保存しました（Default Project自動割り当て）。'
          : 'Draft saved (attached silently to Default Project if omitted).'
      )
    }, 220)
  }

  const validateForPublish = (): boolean => {
    const errors: typeof fieldErrors = {}
    if (!form.name.trim()) {
      errors.name = isJa ? 'パス名を入力してください。' : 'Name of Pass is required to Publish.'
    }
    if (form.priceType === 'paid') {
      const parsed = Number.parseInt(priceText.replace(/[^0-9]/g, ''), 10)
      if (!Number.isFinite(parsed) || parsed <= 0) {
        errors.price = isJa
          ? '有料パスは1以上の整数 (JPY) を入力してください。'
          : 'Enter a valid integer JPY price greater than 0.'
      }
      if (!group.stripeReady) {
        errors.stripe = isJa
          ? '有料パスを公開するにはStripe決済設定の完了が必要です。'
          : 'Stripe account readiness is required to publish a Paid Pass.'
      }
    }
    if (!form.coverUrl) {
      errors.cover = isJa ? 'パスのカバー画像を設定してください。' : 'Pass cover image is required to Publish.'
    }

    setFieldErrors(errors)
    if (errors.name) {
      scrollToRef(nameRef.current)
      return false
    }
    if (errors.price) {
      scrollToRef(priceRef.current)
      return false
    }
    if (errors.cover) {
      scrollToRef(coverRef.current)
      return false
    }
    if (errors.stripe) return false
    return true
  }

  const handleRequestPublish = () => {
    if (submitting) return
    if (!validateForPublish()) return
    setPublishConfirmOpen(true)
  }

  const handleConfirmPublish = () => {
    setPublishConfirmOpen(false)
    setSubmitting('publish')
    const parsedJpy = Number.parseInt(priceText.replace(/[^0-9]/g, ''), 10)
    const defaultProjId = group.projects.find((p) => p.isDefault)?.id ?? 'proj-default'
    const publishedRecord: CoPassItem = {
      ...form,
      name: form.name.trim(),
      priceJpy: form.priceType === 'paid' && Number.isFinite(parsedJpy) ? parsedJpy : 0,
      status: 'listed',
      projectId: form.projectId || defaultProjId,
      updatedAt: new Date().toISOString()
    }

    window.setTimeout(() => {
      updateCoPassesState((prev) => {
        const exists = prev.passes.some((p) => p.id === publishedRecord.id)
        const nextPasses = exists
          ? prev.passes.map((p) => (p.id === publishedRecord.id ? publishedRecord : p))
          : [publishedRecord, ...prev.passes]
        return {
          ...prev,
          passes: nextPasses,
          selectedPassId: publishedRecord.id,
          editorMode: 'edit'
        }
      })
      setSubmitting(null)
      selectCoPassForDetail(publishedRecord.id)
      navigateLabFlow('co-pass-detail')
    }, 260)
  }

  const displayJpy =
    form.priceType === 'free'
      ? isJa
        ? '無料'
        : 'FREE'
      : formatJpy(Number.parseInt(priceText.replace(/[^0-9]/g, ''), 10) || 0)

  const previewCard = (
    <div className="bg-white border border-[#E6E8EC] rounded-lg p-3.5 space-y-3 min-w-0">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-[#232323]">
          {isJa ? 'カードプレビュー' : 'Live Pass Preview'}
        </span>
        <Tag variant="outline" size="sm">
          {form.whoCanJoin === 'private'
            ? isJa
              ? '限定リンク'
              : 'Private'
            : isJa
              ? 'ストア表示'
              : 'Public'}
        </Tag>
      </div>

      <div
        className="rounded-lg overflow-hidden border border-[#E6E8EC] text-white"
        style={{ backgroundColor: form.cardColor }}
      >
        <div className="aspect-[4/3] w-full bg-black/20 flex items-center justify-center overflow-hidden">
          {form.coverUrl ? (
            <img
              src={form.coverUrl}
              alt={form.name || 'Pass Cover'}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-1.5 text-white/75 p-4 text-center">
              <DigitalCardIcon className="w-8 h-8" />
              <span className="text-[11px]">
                {isJa ? 'カバー画像未設定' : 'Cover preview'}
              </span>
            </div>
          )}
        </div>
        <div className="px-3.5 py-3 space-y-1">
          <p className="m-0 text-[13px] font-medium truncate">
            {form.name.trim() || (isJa ? 'パス名を入力…' : 'Untitled Pass')}
          </p>
          <p className="m-0 text-[12px] text-white/90 font-medium">
            {displayJpy}
            {form.priceType === 'paid' && form.billingCycle !== 'one_time'
              ? form.billingCycle === 'monthly'
                ? ' / mo'
                : ' / yr'
              : ''}
          </p>
        </div>
      </div>

      <div>
        <p className="m-0 mb-1.5 text-[12px] text-[#777E90]">
          {isJa ? 'カードカラー' : 'Card Accent Color'}
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          {CARD_COLOR_PALETTE.map((hex) => {
            const active = form.cardColor === hex
            return (
              <Button
                key={hex}
                size="sm"
                variant={active ? 'default' : 'outline'}
                className="!h-7 !w-7 !p-0 !rounded-md"
                style={{
                  backgroundColor: hex,
                  borderColor: active ? '#36499B' : '#E6E8EC',
                  boxShadow: active ? '0 0 0 2px #E1EAF8' : undefined
                }}
                aria-label={`Select color ${hex}`}
                onClick={() => setForm((f) => ({ ...f, cardColor: hex }))}
              >
                {active ? <span className="text-[10px] text-white">✓</span> : null}
              </Button>
            )
          })}
        </div>
      </div>
    </div>
  )

  return (
    <div ref={containerRef} className="w-full min-h-screen bg-[#F8FAFF]">
      <ScalablyProjectSidebarShell
        activeNavKey="passes"
        onSelectNav={(nav) => {
          if (nav.key === 'passes') navigateLabFlow('co-passes-list')
          else if (nav.key === 'settings') navigateLabFlow('co-group-settings')
        }}
        backLabel={isJa ? 'パス一覧に戻る' : 'Back to Passes'}
        onBack={() => navigateLabFlow('co-passes-list')}
        title={
          editorMode === 'create'
            ? isJa
              ? '新規パス作成'
              : 'Create Pass'
            : isJa
              ? `パス編集 · ${form.name || 'Pass'}`
              : `Edit Pass · ${form.name || 'Pass'}`
        }
        subtitle={
          isJa
            ? '設定・プレビュー・詳細オプションを1画面で管理（Project事前選択は不要）'
            : 'Single-screen Configuration & Appearance — no mandatory Project creation required'
        }
        headerRight={
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              size="sm"
              variant="outline"
              disabled={Boolean(submitting)}
              className="!rounded-md !bg-white"
              onClick={handleSaveDraft}
            >
              {submitting === 'draft' && <LoadingSpinner size={14} className="mr-1.5" />}
              {isJa ? '下書き保存' : 'Save Draft'}
            </Button>
            <div data-figma-component="Scalably / Button / Primary" className="shrink-0">
              <Button
                size="sm"
                variant="default"
                disabled={Boolean(submitting)}
                className="!bg-[#36499B] !text-white !rounded-md"
                onClick={handleRequestPublish}
              >
                {submitting === 'publish' && <LoadingSpinner size={14} className="mr-1.5" />}
                {form.status === 'listed'
                  ? isJa
                    ? '変更を保存'
                    : 'Save & Update'
                  : isJa
                    ? '公開 (Publish)'
                    : 'Publish'}
              </Button>
            </div>
          </div>
        }
      >
        <div className={isMobile ? 'space-y-2.5 min-w-0' : 'space-y-4 min-w-0'}>
          {savedNotice && (
            <Alert status="success" variant="soft">
              <AlertDescription>{savedNotice}</AlertDescription>
            </Alert>
          )}

          {fieldErrors.stripe && (
            <Alert status="error" variant="soft">
              <AlertTitle>{isJa ? 'Stripe未設定のため公開できません' : 'Stripe Setup Required'}</AlertTitle>
              <AlertDescription className="flex items-center justify-between gap-2 flex-wrap">
                <span>{fieldErrors.stripe}</span>
                <Button
                  size="sm"
                  variant="outline"
                  className="!bg-white !rounded-md"
                  onClick={() => navigateLabFlow('co-group-settings')}
                >
                  {isJa ? '決済設定へ' : 'Open Stripe Setup'}
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {!group.lineConnected && form.priceType === 'free' && (
            <Alert status="info" variant="soft">
              <AlertDescription className="flex items-center justify-between gap-2 flex-wrap">
                <span>
                  {isJa
                    ? 'LINE未連携でも無料パスは公開できます。配信を使う場合はConnected channelsで設定してください。'
                    : 'Free passes publish even without LINE connected. Connect LINE anytime via Connected channels.'}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => navigateLabFlow('co-group-settings')}
                >
                  {isJa ? 'チャネル連携' : 'Connected channels'}
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {isPublishedLocked && (
            <Alert status="warning" variant="soft">
              <AlertTitle className="inline-flex items-center gap-1.5">
                <LockIcon className="w-3.5 h-3.5" />
                {isJa
                  ? '公開済みパス（保有者・注文あり）の編集制限'
                  : 'Post-Publish Edit Restrictions Active'}
              </AlertTitle>
              <AlertDescription>
                {isJa
                  ? '無料/有料の切替、都度/定期課金、公開期間の変更はロックされています。価格変更は新規購入者のみに適用され、既存顧客の条件は維持されます。'
                  : 'Free/Paid type, Billing cycle, and Activation/Expiration are locked. Price edits apply only to new buyers — existing holders keep prior terms.'}
              </AlertDescription>
            </Alert>
          )}

          <div
            className={
              isMobile
                ? 'flex flex-col gap-2.5 min-w-0'
                : isTablet
                  ? 'grid grid-cols-[1fr_260px] gap-4 items-start min-w-0'
                  : 'grid grid-cols-[1fr_320px] gap-5 items-start min-w-0'
            }
          >
            {isMobile && previewCard}

            {/* Unified Single Sheet Form */}
            <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
              {/* Main Fields (Yama priority) */}
              <div className={isMobile ? 'px-3 py-3 space-y-3 min-w-0' : 'p-5 space-y-4 min-w-0'}>
                <div ref={nameRef} className="min-w-0">
                  <label className="block text-[12px] font-medium text-[#232323] mb-1.5">
                    {isJa ? 'パス名 *' : 'Name of Pass *'}
                  </label>
                  <div data-figma-component="Scalably / Input / Text" className="w-full min-w-0">
                    <Input
                      value={form.name}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, name: e.target.value }))
                        if (fieldErrors.name) setFieldErrors((er) => ({ ...er, name: undefined }))
                      }}
                      placeholder={isJa ? '例: Coffee Lover Pass' : 'Enter the name of the pass'}
                      error={fieldErrors.name}
                    />
                  </div>
                </div>

                {/* Payment Option & Price */}
                <div ref={priceRef} className="space-y-2.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-medium text-[#232323]">
                      {isJa ? '料金設定 *' : 'Payment Option *'}
                    </span>
                    {isPublishedLocked && (
                      <Tag variant="outline" size="sm">
                        <LockIcon className="w-3 h-3 mr-1" />
                        {isJa ? '切替ロック中' : 'Type Locked'}
                      </Tag>
                    )}
                  </div>
                  <RadioGroup
                    value={form.priceType}
                    onChange={(val) => {
                      if (isPublishedLocked) return
                      setForm((f) => ({ ...f, priceType: val as PassPriceType }))
                    }}
                    orientation={isMobile ? 'vertical' : 'horizontal'}
                  >
                    <Radio
                      value="free"
                      disabled={isPublishedLocked}
                      label={isJa ? '無料 (Free)' : 'Free'}
                      description={isJa ? 'Stripe設定なしで即公開可能' : 'No Stripe check required'}
                    />
                    <Radio
                      value="paid"
                      disabled={isPublishedLocked}
                      label={isJa ? '有料 (Paid · JPY)' : 'Paid Access (JPY)'}
                      description={isJa ? '日本円（整数）で価格を設定' : 'Integer JPY pricing'}
                    />
                  </RadioGroup>

                  {form.priceType === 'paid' && (
                    <div className="pt-1 max-w-[260px] min-w-0">
                      <label className="block text-[12px] text-[#777E90] mb-1">
                        {isJa ? '販売価格 (JPY / 整数) *' : 'Price (JPY integer) *'}
                      </label>
                      <Input
                        value={priceText}
                        onChange={(e) => {
                          const digitsOnly = e.target.value.replace(/[^0-9]/g, '')
                          setPriceText(digitsOnly)
                          if (fieldErrors.price) setFieldErrors((er) => ({ ...er, price: undefined }))
                        }}
                        placeholder="3800"
                        error={fieldErrors.price}
                      />
                      {!fieldErrors.price && isPublishedLocked ? (
                        <p className="m-0 mt-1 text-[11px] text-[#777E90]">
                          {isJa
                            ? '変更後の価格は新規購入者のみに適用されます。'
                            : 'Updated price applies to new buyers only.'}
                        </p>
                      ) : null}
                    </div>
                  )}
                </div>

                {/* Who can join */}
                <div className="space-y-2 min-w-0">
                  <span className="block text-[12px] font-medium text-[#232323]">
                    {isJa ? '参加対象 (Who can join)' : 'Who can join'}
                  </span>
                  <RadioGroup
                    value={form.whoCanJoin}
                    onChange={(val) => setForm((f) => ({ ...f, whoCanJoin: val as PassVisibility }))}
                  >
                    <Radio
                      value="public"
                      label={isJa ? '公開 (Public)' : 'Public'}
                      description={isJa ? 'ストア一覧に表示されます' : 'Visible in your Storefront'}
                    />
                    <Radio
                      value="members"
                      label={isJa ? 'グループメンバー限定' : 'Group Members Only'}
                    />
                    <Radio
                      value="pass_holder"
                      label={isJa ? '特定パス保有者限定' : 'Digital Pass Holder'}
                    />
                    <Radio
                      value="private"
                      label={isJa ? '非公開リンク限定 (Private Pass)' : 'Private (Link Only)'}
                      description={
                        isJa
                          ? 'ストアには表示されず招待リンクからのみ受取可能'
                          : 'Hidden from Storefront; accessible strictly via invite link'
                      }
                    />
                  </RadioGroup>
                </div>

                {/* Pass Cover & 1280x800 Crop Trigger */}
                <div ref={coverRef} className="space-y-2 min-w-0">
                  <label className="block text-[12px] font-medium text-[#232323]">
                    {isJa ? 'パスカバー画像 *' : 'Pass Cover *'}
                  </label>
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="w-24 h-24 rounded-md border border-dashed border-[#36499B]/50 bg-[#F8FAFF] overflow-hidden flex items-center justify-center shrink-0">
                      {form.coverUrl ? (
                        <img
                          src={form.coverUrl}
                          alt="Cover"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageUploadIcon className="w-6 h-6 text-[#36499B]" />
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <Button
                        size="sm"
                        variant="outline"
                        data-testid="co-crop-open-btn"
                        className="!rounded-md !bg-white"
                        onClick={() => setCropOpen(true)}
                      >
                        <ImageUploadIcon className="w-3.5 h-3.5 mr-1.5" />
                        {form.coverUrl
                          ? isJa
                            ? '画像をトリミング・変更'
                            : 'Crop / Change Cover'
                          : isJa
                            ? 'カバー画像を選択・トリミング'
                            : 'Upload & Crop Cover'}
                      </Button>
                      <span className="text-[11px] text-[#777E90]">
                        {isJa
                          ? '下書き保存時は任意・公開時のみ必須'
                          : 'Optional for Draft · Required only when Publishing'}
                      </span>
                    </div>
                  </div>
                  {fieldErrors.cover && (
                    <p className="m-0 text-[11.5px] text-red-600">{fieldErrors.cover}</p>
                  )}
                </div>

                {/* Expiration */}
                <div className="space-y-2 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[12px] font-medium text-[#232323]">
                      {isJa ? '有効期限 (Expiration)' : 'Expiration'}
                    </span>
                    {isPublishedLocked && (
                      <Tag variant="outline" size="sm">
                        <LockIcon className="w-3 h-3 mr-1" />
                        {isJa ? '期間ロック中' : 'Schedule Locked'}
                      </Tag>
                    )}
                  </div>
                  <CheckBox
                    checked={form.noExpiration}
                    disabled={isPublishedLocked}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, noExpiration: e.target.checked }))
                    }
                    label={isJa ? '無期限（デフォルト）' : 'No Expiration date (default)'}
                  />
                  {!form.noExpiration && (
                    <div className="max-w-[260px]">
                      <DateInput
                        mode="single"
                        disabled={isPublishedLocked}
                        value={form.expirationDate ? new Date(form.expirationDate) : null}
                        onChange={(d) =>
                          setForm((f) => ({
                            ...f,
                            expirationDate: d ? d.toISOString().slice(0, 10) : ''
                          }))
                        }
                        placeholder="Select expiration date"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Collapsible Advanced Options */}
              <div className={isMobile ? 'px-3 py-3 min-w-0' : 'px-5 py-4 min-w-0'}>
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="m-0 text-[13px] font-medium text-[#232323]">
                      {isJa ? '詳細オプション (Advanced options)' : 'Advanced options'}
                    </p>
                    <p className="m-0 text-[11px] text-[#777E90] truncate">
                      {isJa
                        ? '定期課金・補足画像・説明文・Activation・Timezone・Max Supply'
                        : 'Billing cycle, extra images, description, activation, timezone, tax & Max Supply'}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="!rounded-md shrink-0"
                    onClick={() => setAdvancedOpen((v) => !v)}
                  >
                    {advancedOpen
                      ? isJa
                        ? '閉じる'
                        : 'Collapse'
                      : isJa
                        ? '開く'
                        : 'Expand'}
                  </Button>
                </div>

                {advancedOpen && (
                  <div className="mt-4 pt-4 border-t border-[#E6E8EC] space-y-4 min-w-0">
                    {form.priceType === 'paid' && (
                      <div className="space-y-1.5 min-w-0">
                        <span className="block text-[12px] font-medium text-[#232323]">
                          {isJa ? '課金サイクル' : 'Billing Cycle'}
                        </span>
                        <Select
                          disabled={isPublishedLocked}
                          value={form.billingCycle}
                          onChange={(val) =>
                            setForm((f) => ({ ...f, billingCycle: val as PassBillingCycle }))
                          }
                          options={[
                            { value: 'one_time', label: isJa ? '都度払い (One-time)' : 'One-time Payment' },
                            { value: 'monthly', label: isJa ? '月額サブスク (Monthly)' : 'Monthly Subscription' },
                            { value: 'yearly', label: isJa ? '年額サブスク (Yearly)' : 'Yearly Subscription' }
                          ]}
                        />
                      </div>
                    )}

                    <div className="space-y-1.5 min-w-0">
                      <label className="block text-[12px] font-medium text-[#232323]">
                        {isJa ? '詳細説明 (Description)' : 'Description'}
                      </label>
                      <Textarea
                        rows={3}
                        value={form.description}
                        onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                        placeholder={
                          isJa
                            ? 'パスの特典や利用案内を入力…'
                            : 'Describe pass perks, store benefits, and member instructions…'
                        }
                      />
                    </div>

                    <div className="space-y-2 min-w-0">
                      <span className="block text-[12px] font-medium text-[#232323]">
                        {isJa ? '補足画像 (Other Pass Images)' : 'Other Pass Images'}
                      </span>
                      <div className="flex items-center gap-2 flex-wrap">
                        {form.extraImages.map((src, idx) => (
                          <img
                            key={`${src}-${idx}`}
                            src={src}
                            alt={`Extra ${idx + 1}`}
                            className="w-14 h-14 rounded object-cover border border-[#E6E8EC]"
                          />
                        ))}
                        <Button
                          size="sm"
                          variant="outline"
                          className="!rounded-md"
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              extraImages: [...f.extraImages, getSampleCoverByIndex(f.extraImages.length + 1)]
                            }))
                          }
                        >
                          <PlusIcon className="w-3.5 h-3.5 mr-1" />
                          {isJa ? '画像を追加' : 'Add Image'}
                        </Button>
                      </div>
                    </div>

                    <div className={isMobile ? 'space-y-3' : 'grid grid-cols-2 gap-3'}>
                      <div className="min-w-0">
                        <label className="block text-[12px] font-medium text-[#232323] mb-1">
                          {isJa ? '開始日 (Activation)' : 'Activation'}
                        </label>
                        <DateInput
                          mode="single"
                          disabled={isPublishedLocked}
                          value={form.activationDate ? new Date(form.activationDate) : new Date()}
                          onChange={(d) =>
                            setForm((f) => ({
                              ...f,
                              activationDate: d ? d.toISOString().slice(0, 10) : f.activationDate
                            }))
                          }
                        />
                      </div>
                      <div className="min-w-0">
                        <label className="block text-[12px] font-medium text-[#232323] mb-1">
                          {isJa ? 'タイムゾーン' : 'Timezone'}
                        </label>
                        <Select
                          value={form.timezone}
                          onChange={(v) => setForm((f) => ({ ...f, timezone: String(v) }))}
                          options={[
                            {
                              value: '(UTC+09:00) Osaka, Sapporo, Tokyo',
                              label: '(UTC+09:00) Osaka, Sapporo, Tokyo'
                            },
                            { value: '(UTC+00:00) UTC', label: '(UTC+00:00) UTC' }
                          ]}
                        />
                      </div>
                    </div>

                    <div className={isMobile ? 'space-y-3' : 'grid grid-cols-2 gap-3'}>
                      <div className="min-w-0">
                        <label className="block text-[12px] font-medium text-[#232323] mb-1">
                          {isJa ? '税表示 (Tax)' : 'Tax Display'}
                        </label>
                        <Select
                          value={form.taxMode}
                          onChange={(v) =>
                            setForm((f) => ({ ...f, taxMode: v as 'excluded' | 'included' }))
                          }
                          options={[
                            { value: 'excluded', label: isJa ? '税抜 (Tax Excluded)' : 'Tax Excluded' },
                            { value: 'included', label: isJa ? '税込 (Tax Included)' : 'Tax Included' }
                          ]}
                        />
                      </div>

                      <div className="min-w-0 space-y-1.5">
                        <label className="block text-[12px] font-medium text-[#232323]">
                          Max Supply
                        </label>
                        <CheckBox
                          checked={form.noSupplyLimit}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, noSupplyLimit: e.target.checked }))
                          }
                          label={isJa ? '無制限（デフォルト）' : 'No Limit (default)'}
                        />
                        {!form.noSupplyLimit && (
                          <QuantityInput
                            value={form.maxSupply}
                            min={Math.max(1, form.issuedCount)}
                            onChange={(qty) => setForm((f) => ({ ...f, maxSupply: qty }))}
                          />
                        )}
                      </div>
                    </div>

                    {form.legacySaleQty != null && (
                      <Alert status="info" variant="soft">
                        <AlertDescription>
                          {isJa
                            ? `旧仕様の在庫数 (Legacy sale quantity): ${form.legacySaleQty} 枠（既存購入者・販売実績維持のためMax Supplyへ自動変換しません）`
                            : `Legacy sale quantity: ${form.legacySaleQty} slots (preserved separately from Max Supply).`}
                        </AlertDescription>
                      </Alert>
                    )}

                    {showOptionalProject && (
                      <div className="space-y-1.5 min-w-0">
                        <label className="block text-[12px] font-medium text-[#232323]">
                          {isJa ? '紐付け Project（任意）' : 'Project (Optional)'}
                        </label>
                        <Select
                          value={form.projectId || ''}
                          onChange={(v) => setForm((f) => ({ ...f, projectId: v ? String(v) : null }))}
                          options={[
                            {
                              value: '',
                              label: isJa
                                ? '自動（Default Projectを使用）'
                                : 'Auto (Use Group Default Project)'
                            },
                            ...visibleProjects.map((p) => ({ value: p.id, label: p.name }))
                          ]}
                        />
                        <p className="m-0 text-[11px] text-[#777E90]">
                          {isJa
                            ? '未選択のまま作成してもバックエンドでDefault Projectへ自動割り当てされます。'
                            : 'Leave blank to silently assign the Group Default Project without extra steps.'}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {!isMobile && previewCard}
          </div>
        </div>

        {/* 1280x800 Viewport-Safe Image Crop Modal — Save button stays strictly above fold */}
        <LabModal
          isOpen={cropOpen}
          onClose={() => setCropOpen(false)}
          title={isJa ? 'カバー画像のトリミング' : 'Crop Pass Cover'}
          size="md"
        >
          <div className="space-y-2.5">
            <div className="max-h-[220px] w-full rounded-lg border border-[#E6E8EC] bg-[#111827] overflow-hidden flex items-center justify-center">
              <img
                src={getSampleCoverByIndex(cropDraftIdx)}
                alt="Crop target"
                className="max-h-[210px] w-auto object-contain transition-transform"
                style={{ transform: `scale(${cropZoom})` }}
              />
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                {[0, 1, 2, 3].map((idx) => (
                  <Button
                    key={idx}
                    size="sm"
                    variant={cropDraftIdx === idx ? 'default' : 'outline'}
                    className={cropDraftIdx === idx ? '!bg-[#36499B]' : ''}
                    onClick={() => setCropDraftIdx(idx)}
                  >
                    {isJa ? `サンプル ${idx + 1}` : `Photo ${idx + 1}`}
                  </Button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <Button size="sm" variant="outline" onClick={() => setCropZoom((z) => Math.max(1, +(z - 0.15).toFixed(2)))}>
                  -
                </Button>
                <span className="text-[11.5px] text-[#777E90] min-w-[42px] text-center">
                  {Math.round(cropZoom * 100)}%
                </span>
                <Button size="sm" variant="outline" onClick={() => setCropZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}>
                  +
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E6E8EC]">
              <Button size="sm" variant="outline" onClick={() => setCropOpen(false)}>
                {isJa ? 'キャンセル' : 'Cancel'}
              </Button>
              <Button
                size="sm"
                variant="default"
                data-testid="co-crop-save-btn"
                className="!bg-[#36499B] !text-white"
                onClick={() => {
                  setForm((f) => ({ ...f, coverUrl: getSampleCoverByIndex(cropDraftIdx) }))
                  setFieldErrors((er) => ({ ...er, cover: undefined }))
                  setCropOpen(false)
                }}
              >
                {isJa ? '画像を保存 (Save Cover)' : 'Save Cover'}
              </Button>
            </div>
          </div>
        </LabModal>

        {/* One-Click Publish Check Modal */}
        <LabModal
          isOpen={publishConfirmOpen}
          onClose={() => setPublishConfirmOpen(false)}
          title={isJa ? '公開確認 (Publish Check)' : 'Ready to Publish?'}
          size="sm"
        >
          <div className="space-y-3">
            <p className="m-0 text-[13px] text-[#232323]">
              {isJa
                ? `「${form.name}」を公開して管理詳細画面へ移動します。`
                : `Publish "${form.name}" (${displayJpy}) and open Admin Pass Detail?`}
            </p>
            <p className="m-0 text-[12px] text-[#777E90]">
              {form.whoCanJoin === 'private'
                ? isJa
                  ? 'Private Pass のためストアには表示されず、招待リンクのみ有効になります。'
                  : 'Private Pass stays hidden from the Storefront and can be claimed via invite link.'
                : isJa
                  ? '公開後は自動的に Listed 状態になります。'
                  : 'Published passes become Listed automatically.'}
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <Button size="sm" variant="outline" onClick={() => setPublishConfirmOpen(false)}>
                {isJa ? '戻る' : 'Review'}
              </Button>
              <Button
                size="sm"
                variant="default"
                className="!bg-[#36499B] !text-white inline-flex items-center gap-1.5"
                onClick={handleConfirmPublish}
              >
                <EyeIcon className="w-3.5 h-3.5" />
                {isJa ? '公開を確定する' : 'Confirm Publish'}
              </Button>
            </div>
          </div>
        </LabModal>
      </ScalablyProjectSidebarShell>
    </div>
  )
}
export default CoPassEditorFrame
