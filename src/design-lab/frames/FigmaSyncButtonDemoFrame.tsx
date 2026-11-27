import React, { useMemo, useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  CalendarIcon,
  CheckBox,
  CheckIcon,
  CloseIcon,
  DigitalCardIcon,
  FlagEnIcon,
  FlagJaIcon,
  GoogleIcon,
  HomeIcon,
  Input,
  LineIcon,
  LoadingSpinner,
  Logo,
  PasswordInput,
  PlusIcon,
  ScalablyUIProvider,
  SearchInput,
  SettingsIcon,
  ShieldLockIcon,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  UserIcon,
  UsersIcon
} from '@scalably/ui'
import { useArtboardDevice } from '../useArtboardDevice'
import { useLabLocale } from '../labLocale'
import { LabModal } from '../labPortal'

/** 5 Figma Mains — plugin “Setup library” creates any missing ones */
const FIGMA = {
  btnPrimary: 'Scalably / Button / Primary',
  btnSecondary: 'Scalably / Button / Secondary',
  input: 'Scalably / Input / Text',
  badge: 'Scalably / Badge / Status',
  search: 'Scalably / Search / Field'
} as const

type ClaimStatus = 'claimed' | 'pending' | 'flagged'
type PassTier = 'Standard Pass' | 'VIP Backstage'
type AuthChannel = 'LINE' | 'Google' | 'Email'

interface MemberClaim {
  id: string
  serial: string
  name: string
  email: string
  tier: PassTier
  price: string
  channel: AuthChannel
  status: ClaimStatus
  updatedAt: string
}

const INITIAL_CLAIMS: MemberClaim[] = [
  {
    id: 'c-1',
    serial: '#SC-9042',
    name: 'Aoi Takahashi',
    email: 'aoi.t@scalably.jp',
    tier: 'Standard Pass',
    price: '¥1,200',
    channel: 'LINE',
    status: 'pending',
    updatedAt: '2m ago'
  },
  {
    id: 'c-2',
    serial: '#SC-9041',
    name: 'Kenji Sato',
    email: 'k.sato@nexus-tokyo.co.jp',
    tier: 'VIP Backstage',
    price: '¥4,800',
    channel: 'Google',
    status: 'claimed',
    updatedAt: '14m ago'
  },
  {
    id: 'c-3',
    serial: '#SC-9040',
    name: 'Mina Watanabe',
    email: 'mina.w@studio-k.jp',
    tier: 'Standard Pass',
    price: '¥1,200',
    channel: 'LINE',
    status: 'claimed',
    updatedAt: '31m ago'
  },
  {
    id: 'c-4',
    serial: '#SC-9039',
    name: 'Daichi Ito',
    email: 'daichi@ito-ventures.jp',
    tier: 'VIP Backstage',
    price: '¥4,800',
    channel: 'Email',
    status: 'flagged',
    updatedAt: '1h ago'
  },
  {
    id: 'c-5',
    serial: '#SC-9038',
    name: 'Yuki Nakamura',
    email: 'yuki.n@community.jp',
    tier: 'Standard Pass',
    price: '¥1,200',
    channel: 'LINE',
    status: 'pending',
    updatedAt: '2h ago'
  },
  {
    id: 'c-6',
    serial: '#SC-9037',
    name: 'Ren Kobayashi',
    email: 'ren@kobayashi.dev',
    tier: 'Standard Pass',
    price: '¥1,200',
    channel: 'Google',
    status: 'claimed',
    updatedAt: '3h ago'
  }
]

const COPY = {
  en: {
    workspace: 'Scalably Japan · Prod',
    breadcrumb: 'Campaigns / Tokyo Summit 2026',
    title: 'Pass Distribution & Claim Console',
    subtitle: 'Manage tier quotas, verify attendee credentials, and issue synced passes.',
    navOverview: 'Overview',
    navDistribution: 'Pass Issuance',
    navClaims: 'Member Claims',
    navRules: 'Verification Rules',
    navSettings: 'Sync Settings',
    claimPass: 'Claim Pass',
    save: 'Save',
    signIn: 'Sign In',
    searchPlaceholder: 'Search member, email, or serial...',
    kpiQuota: 'Pass Quota',
    kpiClaimed: 'Claimed Passes',
    kpiPending: 'Pending Verify',
    kpiRevenue: 'Settled Revenue',
    tabAll: 'All',
    tabClaimed: 'Claimed',
    tabPending: 'Pending',
    tabFlagged: 'Flagged',
    tierAll: 'All Tiers',
    tierStd: 'Standard Pass',
    tierVip: 'VIP Backstage',
    colMember: 'Member',
    colTier: 'Plan & Price',
    colChannel: 'Auth',
    colStatus: 'Status',
    colAction: 'Action',
    configTitle: 'Pass Tier Configuration',
    configSub: 'Live parameters synced to checkout & claim portal',
    planLabel: 'Plan',
    priceLabel: 'Price',
    quotaLabel: 'Allocation Cap',
    checkLine: 'Require LINE / OAuth binding',
    checkQr: 'Auto-issue QR reception pass',
    checkEmail: 'Send receipt email on claim',
    selectedTitle: 'Selected Attendee Pass',
    approveSelected: 'Claim Pass',
    alreadyClaimed: 'Issued',
    savedBanner: 'Pass tier rules & price saved to campaign ledger.',
    claimedBanner: (name: string, serial: string) =>
      `Issued pass ${serial} for ${name} cleanly.`,
    signedInBanner: (email: string) => `Operator session active: ${email}`,
    footerMap: '',
    modalClaimTitle: 'Issue New Member Pass',
    modalClaimDesc: 'Assign a verified pass tier and send instant claim access.',
    modalSignInTitle: 'Switch Operator Session',
    modalSignInDesc: 'Authenticate with Scalably admin credentials.',
    recipientName: 'Attendee Name',
    recipientEmail: 'Attendee Email',
    issueNow: 'Issue & Claim Pass',
    cancel: 'Cancel',
    operatorName: 'Taro Yamada',
    operatorRole: 'Lead Coordinator',
    statusClaimed: 'Claimed',
    statusPending: 'Pending',
    statusFlagged: 'Hold',
    showMore: 'Show all records',
    showLess: 'Show compact list'
  },
  ja: {
    workspace: 'Scalably Japan · 本番',
    breadcrumb: 'キャンペーン / Tokyo Summit 2026',
    title: 'パス配布・受取管理コンソール',
    subtitle: 'プラン上限・認証ルール・メンバー別のパス発行状況を一元管理します。',
    navOverview: '概要',
    navDistribution: 'パス配布管理',
    navClaims: '受取申請一覧',
    navRules: '認証ルール',
    navSettings: '同期設定',
    claimPass: 'パスを受け取る',
    save: '保存',
    signIn: 'サインイン',
    searchPlaceholder: '氏名・メール・シリアルで検索...',
    kpiQuota: '配布枠上限',
    kpiClaimed: '発行済みパス',
    kpiPending: '確認待ち',
    kpiRevenue: '決済総額',
    tabAll: 'すべて',
    tabClaimed: '発行済',
    tabPending: '承認待ち',
    tabFlagged: '保留',
    tierAll: '全プラン',
    tierStd: 'Standard Pass',
    tierVip: 'VIP Backstage',
    colMember: 'メンバー',
    colTier: 'プラン・価格',
    colChannel: '認証',
    colStatus: '状態',
    colAction: '操作',
    configTitle: 'パスプラン設定',
    configSub: '受取ポータルと連携中のプラン設定',
    planLabel: 'プラン',
    priceLabel: '価格',
    quotaLabel: '発行上限枠',
    checkLine: 'LINE / OAuth 本人連携を必須にする',
    checkQr: '受付用 QR パスを自動発行する',
    checkEmail: '発行完了時に確認メールを送信する',
    selectedTitle: '選択中のメンバー詳細',
    approveSelected: 'パスを受け取る',
    alreadyClaimed: '発行済',
    savedBanner: 'プラン設定と価格をキャンペーンへ保存しました。',
    claimedBanner: (name: string, serial: string) =>
      `${name} 様のパス（${serial}）を発行しました。`,
    signedInBanner: (email: string) => `管理者セッションを切り替えました: ${email}`,
    footerMap: '',
    modalClaimTitle: '新規メンバーパス発行',
    modalClaimDesc: '対象プランを選択してパスを即時発行します。',
    modalSignInTitle: '管理者アカウント切替',
    modalSignInDesc: 'Scalably 管理者認証でセッションを更新します。',
    recipientName: '参加者氏名',
    recipientEmail: 'メールアドレス',
    issueNow: '発行して確定',
    cancel: 'キャンセル',
    operatorName: '山田 太郎',
    operatorRole: '運営責任者',
    statusClaimed: '発行済',
    statusPending: '承認待ち',
    statusFlagged: '保留',
    showMore: '全件表示',
    showLess: '折りたたむ'
  }
} as const

export default function FigmaSyncButtonDemoFrame() {
  const { containerRef, isMobile, isTablet, isDesktop } = useArtboardDevice(1280)
  const { locale: globalLocale } = useLabLocale()
  const [lang, setLang] = useState<'en' | 'ja'>(globalLocale === 'ja' ? 'ja' : 'en')

  const [activeNav, setActiveNav] = useState<string>('distribution')
  const [claims, setClaims] = useState<MemberClaim[]>(INITIAL_CLAIMS)
  const [selectedClaimId, setSelectedClaimId] = useState<string>('c-1')
  const [statusFilter, setStatusFilter] = useState<'all' | ClaimStatus>('all')
  const [tierFilter, setTierFilter] = useState<'all' | PassTier>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileShowAll, setMobileShowAll] = useState(false)

  // Config panel state (keeps Plan / Price fields from original card)
  const [planName, setPlanName] = useState('Standard Pass')
  const [planPrice, setPlanPrice] = useState('¥1,200')
  const [quotaCap, setQuotaCap] = useState('1,200')
  const [requireLineAuth, setRequireLineAuth] = useState(true)
  const [autoQrPass, setAutoQrPass] = useState(true)
  const [sendReceiptEmail, setSendReceiptEmail] = useState(true)
  const [savingConfig, setSavingConfig] = useState(false)

  // Modals & Alerts
  const [noticeBanner, setNoticeBanner] = useState('')
  const [claimModalOpen, setClaimModalOpen] = useState(false)
  const [newAttendeeName, setNewAttendeeName] = useState('')
  const [newAttendeeEmail, setNewAttendeeEmail] = useState('')
  const [newAttendeeTier, setNewAttendeeTier] = useState<PassTier>('Standard Pass')

  const [signInModalOpen, setSignInModalOpen] = useState(false)
  const [operatorEmail, setOperatorEmail] = useState('taro.yamada@scalably.jp')
  const [operatorPassword, setOperatorPassword] = useState('••••••••••')
  const [activeOperator, setActiveOperator] = useState('taro.yamada@scalably.jp')

  const t = COPY[lang]

  const filteredClaims = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return claims.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false
      if (tierFilter !== 'all' && item.tier !== tierFilter) return false
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.email.toLowerCase().includes(q) &&
        !item.serial.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [claims, statusFilter, tierFilter, searchQuery])

  const visibleClaims = useMemo(() => {
    if (!isMobile || mobileShowAll) return filteredClaims
    return filteredClaims.slice(0, 3)
  }, [filteredClaims, isMobile, mobileShowAll])

  const selectedClaim = useMemo(
    () => claims.find((c) => c.id === selectedClaimId) ?? claims[0],
    [claims, selectedClaimId]
  )

  const claimedCount = useMemo(
    () => claims.filter((c) => c.status === 'claimed').length + 843,
    [claims]
  )
  const pendingCount = useMemo(
    () => claims.filter((c) => c.status === 'pending').length + 36,
    [claims]
  )

  const handleCheckboxToggle =
    (setter: React.Dispatch<React.SetStateAction<boolean>>): React.ChangeEventHandler<HTMLInputElement> =>
    (e) => {
      const checked =
        typeof (e as unknown) === 'boolean'
          ? (e as unknown as boolean)
          : Boolean(e?.target?.checked)
      setter(checked)
    }

  const handleSaveConfig = () => {
    if (savingConfig) return
    setSavingConfig(true)
    window.setTimeout(() => {
      setSavingConfig(false)
      setNoticeBanner(t.savedBanner)
    }, 450)
  }

  const handleIssueSelectedPass = (targetId: string) => {
    const target = claims.find((c) => c.id === targetId)
    if (!target) return
    setClaims((prev) =>
      prev.map((c) => (c.id === targetId ? { ...c, status: 'claimed', updatedAt: 'Just now' } : c))
    )
    setNoticeBanner(t.claimedBanner(target.name, target.serial))
  }

  const handleCreatePassModal = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanName = newAttendeeName.trim() || (lang === 'ja' ? '佐藤 花子' : 'Hana Sato')
    const cleanEmail = newAttendeeEmail.trim() || 'hana.sato@scalably.jp'
    const nextSerial = `#SC-${9043 + claims.length - INITIAL_CLAIMS.length}`
    const nextItem: MemberClaim = {
      id: `c-${Date.now()}`,
      serial: nextSerial,
      name: cleanName,
      email: cleanEmail,
      tier: newAttendeeTier,
      price: newAttendeeTier === 'VIP Backstage' ? '¥4,800' : planPrice || '¥1,200',
      channel: 'LINE',
      status: 'claimed',
      updatedAt: 'Just now'
    }
    setClaims((prev) => [nextItem, ...prev])
    setSelectedClaimId(nextItem.id)
    setNewAttendeeName('')
    setNewAttendeeEmail('')
    setClaimModalOpen(false)
    setNoticeBanner(t.claimedBanner(nextItem.name, nextItem.serial))
  }

  const handleOperatorSignIn = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = operatorEmail.trim() || 'taro.yamada@scalably.jp'
    setActiveOperator(clean)
    setSignInModalOpen(false)
    setNoticeBanner(t.signedInBanner(clean))
  }

  const renderStatusBadge = (status: ClaimStatus) => {
    if (status === 'claimed') {
      return (
        <div
          data-figma-component={FIGMA.badge}
          data-figma-label={t.statusClaimed}
          className="inline-flex shrink-0"
        >
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EAF8EF] text-[#22BC4D] text-[11px] font-medium shrink-0">
            <CheckIcon className="w-3 h-3 shrink-0" />
            <span>{t.statusClaimed}</span>
          </span>
        </div>
      )
    }
    if (status === 'pending') {
      return (
        <div
          data-figma-component={FIGMA.badge}
          data-figma-label={t.statusPending}
          className="inline-flex shrink-0"
        >
          <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#EEF4FF] text-[#2772F0] text-[11px] font-medium shrink-0">
            {t.statusPending}
          </span>
        </div>
      )
    }
    return (
      <div
        data-figma-component={FIGMA.badge}
        data-figma-label={t.statusFlagged}
        className="inline-flex shrink-0"
      >
        <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#FEF2F2] text-[#EA3540] text-[11px] font-medium shrink-0">
          {t.statusFlagged}
        </span>
      </div>
    )
  }

  const renderChannelBadge = (channel: AuthChannel) => (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-[#E6E8EC] bg-[#F8FAFF] text-[11px] text-[#232323] shrink-0">
      {channel === 'LINE' ? (
        <LineIcon className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
      ) : channel === 'Google' ? (
        <GoogleIcon className="w-3.5 h-3.5 shrink-0" />
      ) : (
        <UserIcon className="w-3.5 h-3.5 text-[#36499B] shrink-0" />
      )}
      <span>{channel}</span>
    </span>
  )

  const navItems = [
    { id: 'overview', label: t.navOverview, icon: HomeIcon },
    { id: 'distribution', label: t.navDistribution, icon: DigitalCardIcon },
    { id: 'claims', label: t.navClaims, icon: UsersIcon },
    { id: 'rules', label: t.navRules, icon: ShieldLockIcon },
    { id: 'settings', label: t.navSettings, icon: SettingsIcon }
  ]

  // Synced Figma slots (Primary / Secondary / …)
  const figmaSignInButton = (
    <div
      data-figma-component={FIGMA.btnPrimary}
      data-figma-label={t.signIn}
      className="inline-flex shrink-0"
    >
      <Button
        variant="default"
        size="sm"
        type="button"
        onClick={() => setSignInModalOpen(true)}
        className={`!rounded-md font-medium text-[12px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white ${
          isMobile ? '!min-h-[42px] !px-3' : '!min-h-[34px] !px-3'
        }`}
      >
        {t.signIn}
      </Button>
    </div>
  )

  const figmaClaimPassButton = (
    <div
      data-figma-component={FIGMA.btnPrimary}
      data-figma-label={t.claimPass}
      className={`inline-flex ${isMobile ? 'w-full' : 'shrink-0'}`}
    >
      <Button
        variant="default"
        size="sm"
        type="button"
        onClick={() => setClaimModalOpen(true)}
        className={`!rounded-md font-medium text-[12px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white gap-1.5 ${
          isMobile ? '!w-full !min-h-[44px] !px-3.5' : '!min-h-[38px] !px-4'
        }`}
      >
        <PlusIcon className="w-3.5 h-3.5 shrink-0" />
        <span>{t.claimPass}</span>
      </Button>
    </div>
  )

  const figmaSaveButton = (
    <div
      data-figma-component={FIGMA.btnPrimary}
      data-figma-label={t.save}
      className={`inline-flex ${isMobile ? 'w-full' : 'shrink-0'}`}
    >
      <Button
        variant="default"
        size="sm"
        type="button"
        disabled={savingConfig}
        onClick={handleSaveConfig}
        className={`!rounded-md font-medium text-[12px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white gap-1.5 ${
          isMobile ? '!w-full !min-h-[44px] !px-4' : '!min-h-[38px] !px-4'
        }`}
      >
        {savingConfig ? <LoadingSpinner size={14} initialDelay={0} /> : null}
        <span>{t.save}</span>
      </Button>
    </div>
  )

  const kpiCards = [
    { label: t.kpiQuota, value: quotaCap || '1,200', meta: `${planName} · ${planPrice}`, tone: 'text-[#232323]' },
    { label: t.kpiClaimed, value: String(claimedCount), meta: '70.5% issued', tone: 'text-[#22BC4D]' },
    { label: t.kpiPending, value: String(pendingCount), meta: 'LINE / KYC queue', tone: 'text-[#2772F0]' },
    { label: t.kpiRevenue, value: '¥1,482,000', meta: 'JPY settled', tone: 'text-[#232323]' }
  ]

  const tierConfigSection = (
    <div className={isMobile ? 'px-3 py-3 space-y-2.5' : 'bg-white border border-[#E6E8EC] rounded-lg p-4 space-y-3'}>
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <h2 className="text-[14px] font-medium text-[#232323] truncate">{t.configTitle}</h2>
          <div data-figma-component={FIGMA.badge} data-figma-label="Live" className="inline-flex shrink-0">
            <Badge className="!rounded !bg-[#EEF4FF] !text-[#2772F0] !border-0 text-[10px] font-medium shrink-0">
              Live
            </Badge>
          </div>
        </div>
        <p className="text-[11px] text-[#777E90] mt-0.5 break-words">{t.configSub}</p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 min-w-0">
        <div className="flex flex-col gap-1 min-w-0">
          <label className="text-[11px] font-medium text-[#777E90]">{t.planLabel}</label>
          <div data-figma-component={FIGMA.input} data-figma-label={planName} className="w-full min-w-0">
            <Input
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              className="!rounded-md !border-[#E6E8EC] !min-h-[38px] text-[12px] !w-full"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1 min-w-0">
          <label className="text-[11px] font-medium text-[#777E90]">{t.priceLabel}</label>
          <div data-figma-component={FIGMA.input} data-figma-label={planPrice} className="w-full min-w-0">
            <Input
              value={planPrice}
              onChange={(e) => setPlanPrice(e.target.value)}
              className="!rounded-md !border-[#E6E8EC] !min-h-[38px] text-[12px] !w-full"
            />
          </div>
        </div>
      </div>

      {!isMobile ? (
        <div className="flex flex-col gap-1 min-w-0">
          <label className="text-[11px] font-medium text-[#777E90]">{t.quotaLabel}</label>
          <div data-figma-component={FIGMA.input} data-figma-label={quotaCap} className="w-full min-w-0">
            <Input
              value={quotaCap}
              onChange={(e) => setQuotaCap(e.target.value)}
              className="!rounded-md !border-[#E6E8EC] !min-h-[38px] text-[12px] !w-full"
            />
          </div>
        </div>
      ) : null}

      <div className="space-y-1.5 pt-1 border-t border-[#E6E8EC] min-w-0">
        <CheckBox
          checked={requireLineAuth}
          onChange={handleCheckboxToggle(setRequireLineAuth)}
          label={t.checkLine}
        />
        <CheckBox
          checked={autoQrPass}
          onChange={handleCheckboxToggle(setAutoQrPass)}
          label={t.checkQr}
        />
        {!isMobile ? (
          <CheckBox
            checked={sendReceiptEmail}
            onChange={handleCheckboxToggle(setSendReceiptEmail)}
            label={t.checkEmail}
          />
        ) : null}
      </div>

      <div className="pt-2 border-t border-[#E6E8EC] flex items-center justify-end gap-2 min-w-0">
        {figmaSaveButton}
      </div>
    </div>
  )

  const selectedAttendeePanel = selectedClaim ? (
    <div className={isMobile ? 'px-3 py-3 space-y-2.5' : 'bg-white border border-[#E6E8EC] rounded-lg p-4 space-y-3'}>
      <div className="flex items-start justify-between gap-2 min-w-0">
        <div className="min-w-0">
          <p className="text-[11px] text-[#777E90]">{t.selectedTitle}</p>
          <h3 className="text-[14px] font-medium text-[#232323] truncate mt-0.5">
            {selectedClaim.name}
          </h3>
          <p className="text-[11px] text-[#777E90] truncate">{selectedClaim.email}</p>
        </div>
        {renderStatusBadge(selectedClaim.status)}
      </div>

      <div className="grid grid-cols-2 gap-2 text-[12px] pt-2 border-t border-[#E6E8EC] min-w-0">
        <div className="min-w-0">
          <div className="text-[10px] text-[#777E90]">{t.planLabel}</div>
          <div className="font-medium text-[#232323] truncate">{selectedClaim.tier}</div>
        </div>
        <div className="min-w-0">
          <div className="text-[10px] text-[#777E90]">{t.priceLabel}</div>
          <div className="font-medium text-[#232323] tabular-nums">{selectedClaim.price}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6E8EC] min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[11px] font-mono text-[#777E90]">{selectedClaim.serial}</span>
          {renderChannelBadge(selectedClaim.channel)}
        </div>

        {selectedClaim.status === 'claimed' ? (
          <span className="text-[11px] font-medium text-[#22BC4D]">{t.alreadyClaimed}</span>
        ) : (
          <div
            data-figma-component={FIGMA.btnPrimary}
            data-figma-label={t.approveSelected}
            className="inline-flex shrink-0"
          >
            <Button
              variant="default"
              size="sm"
              type="button"
              onClick={() => handleIssueSelectedPass(selectedClaim.id)}
              className={`!rounded-md font-medium text-[12px] !bg-[#36499B] hover:!bg-[#2E3E84] !text-white ${
                isMobile ? '!min-h-[42px] !px-3' : '!min-h-[34px] !px-3'
              }`}
            >
              {t.approveSelected}
            </Button>
          </div>
        )}
      </div>
    </div>
  ) : null

  return (
    <div
      ref={containerRef}
      className={`w-full ${
        isMobile ? '' : 'min-h-screen'
      } bg-[#F8FAFF] text-[#232323] font-['Poppins','Noto_Sans_JP',sans-serif]`}
    >
      <ScalablyUIProvider>
        <div className={isDesktop ? 'min-h-screen w-full flex' : 'w-full'}>
          {/* DESKTOP SIDEBAR RAIL */}
          {isDesktop ? (
            <aside className="w-[236px] shrink-0 bg-white border-r border-[#E6E8EC] p-4 flex flex-col justify-between">
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <Logo variant="app" className="h-7 w-fit" />
                  <div className="px-2.5 py-1.5 rounded-md border border-[#E6E8EC] bg-[#F8FAFF] flex items-center justify-between gap-2 text-[11px] font-medium text-[#232323]">
                    <span className="truncate">{t.workspace}</span>
                    <span className="w-2 h-2 rounded-full bg-[#22BC4D] shrink-0" />
                  </div>
                </div>

                <nav aria-label="Console navigation" className="flex flex-col gap-1">
                  {navItems.map((item) => {
                    const Icon = item.icon
                    const active = activeNav === item.id
                    return (
                      <Button
                        key={item.id}
                        variant="outline"
                        size="sm"
                        type="button"
                        onClick={() => setActiveNav(item.id)}
                        className={`!w-full !justify-start !border-0 !rounded-md !min-h-[36px] !px-2.5 text-[12px] font-medium gap-2 ${
                          active
                            ? '!bg-[#EEF4FF] !text-[#36499B]'
                            : '!bg-transparent hover:!bg-[#F8FAFF] !text-[#777E90]'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Button>
                    )
                  })}
                </nav>
              </div>

              {/* Operator & Synced Sign In Button */}
              <div className="pt-3 border-t border-[#E6E8EC] flex flex-col gap-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-md bg-[#36499B] text-white flex items-center justify-center text-[11px] font-medium shrink-0">
                    TY
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12px] font-medium text-[#232323] truncate">
                      {t.operatorName}
                    </div>
                    <div className="text-[10px] text-[#777E90] truncate">{activeOperator}</div>
                  </div>
                </div>
                {figmaSignInButton}
              </div>
            </aside>
          ) : null}

          {/* MAIN CONSOLE WORKSPACE */}
          <main className="flex-1 min-w-0 flex flex-col">
            {/* TOP COMMAND HEADER */}
            <header
              className={`bg-white border-b border-[#E6E8EC] ${
                isMobile ? 'px-2.5 py-2.5' : isTablet ? 'px-5 py-3.5' : 'px-6 py-4'
              } flex flex-col gap-3 min-w-0`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2.5 min-w-0">
                <div className="min-w-0 flex-1">
                  {!isDesktop ? (
                    <div className="flex items-center justify-between gap-2 mb-2 min-w-0">
                      <Logo variant="app" className={isMobile ? 'h-5' : 'h-6'} />
                      <div className="flex items-center gap-1.5 shrink-0">
                        <div
                          data-figma-component={FIGMA.btnSecondary}
                          data-figma-label={lang === 'en' ? 'EN' : 'JP'}
                          className="inline-flex shrink-0"
                        >
                          <Button
                            variant="outline"
                            size="sm"
                            type="button"
                            onClick={() => setLang((p) => (p === 'en' ? 'ja' : 'en'))}
                            className={`!rounded-md !border-[#E6E8EC] !bg-white !text-[#232323] ${
                              isMobile ? '!min-h-[42px] !px-2' : '!min-h-[34px] !px-2.5'
                            } text-[11px] font-medium gap-1`}
                          >
                            {lang === 'en' ? (
                              <FlagEnIcon className="w-3.5 h-3.5 shrink-0" />
                            ) : (
                              <FlagJaIcon className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span>{lang === 'en' ? 'EN' : 'JP'}</span>
                          </Button>
                        </div>
                        {figmaSignInButton}
                      </div>
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#777E90] min-w-0">
                    <CalendarIcon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t.breadcrumb}</span>
                  </div>
                  <h1
                    className={`${
                      isMobile ? 'text-[17px]' : 'text-[20px]'
                    } font-medium text-[#232323] leading-snug mt-0.5 break-words`}
                  >
                    {t.title}
                  </h1>
                  <p className="text-[12px] text-[#777E90] mt-0.5 break-words">{t.subtitle}</p>
                </div>

                {/* Desktop/Tablet Header Actions */}
                {!isMobile ? (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isDesktop ? (
                      <div
                        data-figma-component={FIGMA.btnSecondary}
                        data-figma-label={lang === 'en' ? 'EN' : '日本語'}
                        className="inline-flex shrink-0"
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          type="button"
                          onClick={() => setLang((p) => (p === 'en' ? 'ja' : 'en'))}
                          className="!rounded-md !border-[#E6E8EC] !bg-white hover:!bg-[#F8FAFF] !text-[#232323] !min-h-[38px] !px-3 text-[12px] font-medium gap-1.5"
                        >
                          {lang === 'en' ? (
                            <FlagEnIcon className="w-4 h-4 shrink-0" />
                          ) : (
                            <FlagJaIcon className="w-4 h-4 shrink-0" />
                          )}
                          <span>{lang === 'en' ? 'EN' : '日本語'}</span>
                        </Button>
                      </div>
                    ) : null}
                    {figmaClaimPassButton}
                  </div>
                ) : (
                  <div className="w-full">{figmaClaimPassButton}</div>
                )}
              </div>
            </header>

            {/* CONTENT BODY */}
            <div className={isMobile ? 'px-2 py-2.5 space-y-2.5 min-w-0' : 'p-5 space-y-4 min-w-0'}>
              {noticeBanner ? (
                <Alert status="success" title="Synced" description={noticeBanner} />
              ) : null}

              {/* KPI STRIP */}
              <div
                className={`bg-white border border-[#E6E8EC] rounded-lg grid ${
                  isDesktop ? 'grid-cols-4 divide-x' : 'grid-cols-2 divide-x divide-y'
                } divide-[#E6E8EC] min-w-0`}
              >
                {kpiCards.map((kpi) => (
                  <div
                    key={kpi.label}
                    className={isMobile ? 'px-2.5 py-2.5 min-w-0' : 'px-4 py-3.5 min-w-0'}
                  >
                    <p className="text-[11px] text-[#777E90] truncate">{kpi.label}</p>
                    <p
                      className={`${
                        isMobile ? 'text-[16px]' : 'text-[20px]'
                      } font-medium ${kpi.tone} tabular-nums mt-0.5 truncate`}
                    >
                      {kpi.value}
                    </p>
                    <p className="text-[11px] text-[#777E90] truncate mt-0.5">{kpi.meta}</p>
                  </div>
                ))}
              </div>

              {isMobile ? (
                /* MOBILE: Single Unified Sheet (Zero nested Card-in-Card, zero overflow-x) */
                <div className="bg-white border border-[#E6E8EC] rounded-lg divide-y divide-[#E6E8EC] min-w-0">
                  {/* Filter & Search Section */}
                  <div className="px-3 py-3 space-y-2.5 min-w-0">
                    <div
                      data-figma-component={FIGMA.search}
                      data-figma-label={t.searchPlaceholder}
                      className="w-full min-w-0"
                    >
                      <SearchInput
                        value={searchQuery}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setSearchQuery(e.target.value)
                        }
                        placeholder={t.searchPlaceholder}
                        className="w-full"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      {(
                        [
                          ['all', t.tabAll],
                          ['claimed', t.tabClaimed],
                          ['pending', t.tabPending],
                          ['flagged', t.tabFlagged]
                        ] as const
                      ).map(([val, label]) => (
                        <Button
                          key={val}
                          variant="outline"
                          size="sm"
                          type="button"
                          onClick={() => setStatusFilter(val)}
                          className={`!rounded-md !min-h-[42px] !px-2.5 text-[12px] font-medium ${
                            statusFilter === val
                              ? '!border-[#36499B] !bg-[#EEF4FF] !text-[#36499B]'
                              : '!border-[#E6E8EC] !bg-white !text-[#777E90]'
                          }`}
                        >
                          {label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Mobile Claim Rows */}
                  {visibleClaims.map((row) => {
                    const isSel = selectedClaim?.id === row.id
                    return (
                      <div
                        key={row.id}
                        className={`px-3 py-3 space-y-1.5 min-w-0 ${
                          isSel ? 'bg-[#F8FAFF]' : 'bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 min-w-0">
                          <div className="min-w-0">
                            <p className="text-[13px] font-medium text-[#232323] truncate">
                              {row.name}
                            </p>
                            <p className="text-[11px] text-[#777E90] truncate">{row.email}</p>
                          </div>
                          {renderStatusBadge(row.status)}
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#777E90] min-w-0">
                            <span className="font-mono">{row.serial}</span>
                            <span>·</span>
                            <span>{row.tier}</span>
                            <span>·</span>
                            <span className="text-[#232323] font-medium">{row.price}</span>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            type="button"
                            onClick={() => setSelectedClaimId(row.id)}
                            className="!rounded-md !border-[#E6E8EC] !bg-white !text-[#2772F0] !min-h-[42px] !px-3 text-[12px] font-medium"
                          >
                            {isSel ? 'Selected' : 'Inspect'}
                          </Button>
                        </div>
                      </div>
                    )
                  })}

                  {filteredClaims.length > 3 ? (
                    <div className="px-3 py-2.5">
                      <Button
                        variant="outline"
                        size="sm"
                        type="button"
                        onClick={() => setMobileShowAll((p) => !p)}
                        className="!w-full !rounded-md !border-[#E6E8EC] !bg-white !text-[#2772F0] !min-h-[42px] text-[12px] font-medium"
                      >
                        {mobileShowAll ? t.showLess : `${t.showMore} (${filteredClaims.length})`}
                      </Button>
                    </div>
                  ) : null}

                  {/* Selected Attendee Section */}
                  {selectedAttendeePanel}

                  {/* Tier Config Section (with synced Save button) */}
                  {tierConfigSection}
                </div>
              ) : (
                /* DESKTOP / TABLET: Master-Detail Split Grid */
                <div className={isDesktop ? 'grid grid-cols-12 gap-5 items-start' : 'space-y-4'}>
                  {/* LEFT/CENTER: Member Claims Ledger */}
                  <section
                    aria-label="Member claims ledger"
                    className={`${
                      isDesktop ? 'col-span-8' : 'w-full'
                    } bg-white border border-[#E6E8EC] rounded-lg min-w-0`}
                  >
                    <div className="p-4 border-b border-[#E6E8EC] flex flex-wrap items-center justify-between gap-3 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        {(
                          [
                            ['all', `${t.tabAll} (${claims.length})`],
                            ['claimed', t.tabClaimed],
                            ['pending', t.tabPending],
                            ['flagged', t.tabFlagged]
                          ] as const
                        ).map(([val, label]) => (
                          <Button
                            key={val}
                            variant="outline"
                            size="sm"
                            type="button"
                            onClick={() => setStatusFilter(val)}
                            className={`!rounded-md !min-h-[32px] !px-2.5 text-[12px] font-medium ${
                              statusFilter === val
                                ? '!border-[#36499B] !bg-[#EEF4FF] !text-[#36499B]'
                                : '!border-[#E6E8EC] !bg-white !text-[#777E90]'
                            }`}
                          >
                            {label}
                          </Button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          data-figma-component={FIGMA.search}
                          data-figma-label={t.searchPlaceholder}
                          className="w-[210px] min-w-0"
                        >
                          <SearchInput
                            value={searchQuery}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                              setSearchQuery(e.target.value)
                            }
                            placeholder={t.searchPlaceholder}
                            className="w-full"
                          />
                        </div>
                        <div
                          data-figma-component={FIGMA.btnSecondary}
                          data-figma-label={tierFilter === 'all' ? t.tierAll : tierFilter}
                          className="inline-flex shrink-0"
                        >
                          <Button
                            variant="outline"
                            size="sm"
                            type="button"
                            onClick={() =>
                              setTierFilter((prev) =>
                                prev === 'all'
                                  ? 'Standard Pass'
                                  : prev === 'Standard Pass'
                                    ? 'VIP Backstage'
                                    : 'all'
                              )
                            }
                            className="!rounded-md !border-[#E6E8EC] !bg-white !text-[#232323] !min-h-[34px] !px-2.5 text-[12px] font-medium shrink-0"
                          >
                            {tierFilter === 'all' ? t.tierAll : tierFilter}
                          </Button>
                        </div>
                      </div>
                    </div>

                    <Table className="[&_thead]:bg-[#F8FAFF] [&_th]:!bg-[#F8FAFF] [&_th]:h-9 [&_td]:py-2.5">
                      <TableHeader>
                        <TableRow className="bg-[#F8FAFF] hover:bg-[#F8FAFF]">
                          <TableHead className="text-[11px] font-medium text-[#777E90]">
                            {t.colMember}
                          </TableHead>
                          <TableHead className="text-[11px] font-medium text-[#777E90]">
                            {t.colTier}
                          </TableHead>
                          <TableHead className="text-[11px] font-medium text-[#777E90]">
                            {t.colChannel}
                          </TableHead>
                          <TableHead className="text-[11px] font-medium text-[#777E90]">
                            {t.colStatus}
                          </TableHead>
                          <TableHead className="text-[11px] font-medium text-[#777E90] text-right">
                            {t.colAction}
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredClaims.map((row) => {
                          const selected = selectedClaim?.id === row.id
                          return (
                            <TableRow
                              key={row.id}
                              onClick={() => setSelectedClaimId(row.id)}
                              className={`cursor-pointer ${
                                selected ? 'bg-[#F8FAFF]' : 'bg-white'
                              }`}
                            >
                              <TableCell className="min-w-0">
                                <div className="text-[13px] font-medium text-[#232323]">
                                  {row.name}
                                </div>
                                <div className="text-[11px] text-[#777E90]">
                                  {row.serial} · {row.email}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="text-[12px] font-medium text-[#232323]">
                                  {row.tier}
                                </div>
                                <div className="text-[11px] text-[#777E90] tabular-nums">
                                  {row.price}
                                </div>
                              </TableCell>
                              <TableCell>{renderChannelBadge(row.channel)}</TableCell>
                              <TableCell>{renderStatusBadge(row.status)}</TableCell>
                              <TableCell className="text-right">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  type="button"
                                  onClick={(e: React.MouseEvent) => {
                                    e.stopPropagation()
                                    if (row.status === 'claimed') {
                                      setSelectedClaimId(row.id)
                                    } else {
                                      handleIssueSelectedPass(row.id)
                                    }
                                  }}
                                  className="!rounded-md !border-[#E6E8EC] !bg-white !text-[#2772F0] !min-h-[30px] !px-2.5 text-[11px] font-medium"
                                >
                                  {row.status === 'claimed' ? t.alreadyClaimed : t.claimPass}
                                </Button>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>

                    <div className="px-4 py-3 border-t border-[#E6E8EC] flex items-center justify-end gap-2 text-[11px] text-[#777E90]">
                      <span className="tabular-nums shrink-0">
                        {filteredClaims.length} / {claims.length}
                      </span>
                    </div>
                  </section>

                  {/* RIGHT: Pass Config & Selected Member Detail */}
                  <aside
                    aria-label="Pass configuration and details"
                    className={
                      isDesktop
                        ? 'col-span-4 space-y-4 min-w-0'
                        : 'grid grid-cols-2 gap-4 items-start min-w-0'
                    }
                  >
                    {tierConfigSection}
                    {selectedAttendeePanel}
                  </aside>
                </div>
              )}

            </div>
          </main>
        </div>

        {/* CLAIM PASS MODAL */}
        <LabModal
          isOpen={claimModalOpen}
          onClose={() => setClaimModalOpen(false)}
          size="sm"
          title={t.modalClaimTitle}
          description={t.modalClaimDesc}
        >
          <form onSubmit={handleCreatePassModal} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-[#232323]">{t.recipientName}</label>
              <Input
                value={newAttendeeName}
                onChange={(e) => setNewAttendeeName(e.target.value)}
                placeholder={lang === 'ja' ? '佐藤 花子' : 'Hana Sato'}
                className="!rounded-md !border-[#E6E8EC] !min-h-[38px] text-[13px]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-[#232323]">{t.recipientEmail}</label>
              <Input
                type="email"
                value={newAttendeeEmail}
                onChange={(e) => setNewAttendeeEmail(e.target.value)}
                placeholder="hana.sato@scalably.jp"
                className="!rounded-md !border-[#E6E8EC] !min-h-[38px] text-[13px]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-medium text-[#232323]">{t.planLabel}</label>
              <div className="grid grid-cols-2 gap-2">
                {(['Standard Pass', 'VIP Backstage'] as const).map((tier) => (
                  <Button
                    key={tier}
                    variant="outline"
                    size="sm"
                    type="button"
                    onClick={() => setNewAttendeeTier(tier)}
                    className={`!rounded-md !min-h-[38px] text-[12px] font-medium ${
                      newAttendeeTier === tier
                        ? '!border-[#36499B] !bg-[#EEF4FF] !text-[#36499B]'
                        : '!border-[#E6E8EC] !bg-white !text-[#232323]'
                    }`}
                  >
                    {tier}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E6E8EC]">
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={() => setClaimModalOpen(false)}
                className="!rounded-md !border-[#E6E8EC] !min-h-[36px] gap-1"
              >
                <CloseIcon className="w-3.5 h-3.5" />
                <span>{t.cancel}</span>
              </Button>
              <Button
                variant="default"
                size="sm"
                type="submit"
                className="!rounded-md !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !min-h-[36px]"
              >
                {t.issueNow}
              </Button>
            </div>
          </form>
        </LabModal>

        {/* OPERATOR SIGN IN MODAL */}
        <LabModal
          isOpen={signInModalOpen}
          onClose={() => setSignInModalOpen(false)}
          size="sm"
          title={t.modalSignInTitle}
          description={t.modalSignInDesc}
        >
          <form onSubmit={handleOperatorSignIn} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-[#232323]">{t.recipientEmail}</label>
              <Input
                type="email"
                value={operatorEmail}
                onChange={(e) => setOperatorEmail(e.target.value)}
                className="!rounded-md !border-[#E6E8EC] !min-h-[38px] text-[13px]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[12px] font-medium text-[#232323]">Password</label>
              <PasswordInput
                value={operatorPassword}
                onChange={(e) => setOperatorPassword(e.target.value)}
                className="!rounded-md !border-[#E6E8EC] !min-h-[38px] text-[13px]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E6E8EC]">
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={() => setSignInModalOpen(false)}
                className="!rounded-md !border-[#E6E8EC] !min-h-[36px]"
              >
                {t.cancel}
              </Button>
              <Button
                variant="default"
                size="sm"
                type="submit"
                className="!rounded-md !bg-[#36499B] hover:!bg-[#2E3E84] !text-white !min-h-[36px]"
              >
                {t.signIn}
              </Button>
            </div>
          </form>
        </LabModal>
      </ScalablyUIProvider>
    </div>
  )
}
