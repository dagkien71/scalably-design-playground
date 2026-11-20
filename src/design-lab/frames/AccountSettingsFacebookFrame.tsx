import React, { useState } from 'react'
import {
  Button,
  Card,
  Badge,
  StatusBadge,
  Input,
  Switch,
  Avatar,
  AvatarGroup,
  LoadingSpinner,
  CheckIcon,
  CloseIcon,
  SearchIcon,
  SettingsIcon,
  BellIcon,
  UserIcon,
  LockIcon,
  WalletIcon,
  LineIcon,
  GoogleIcon,
  DiscordIcon,
  FlagEnIcon,
  FlagJaIcon,
  ArrowRightIcon,
  ArrowLeftIcon
} from '@scalably/ui'
import {
  Shield,
  Smartphone,
  Laptop,
  Key,
  Globe,
  CreditCard,
  Receipt,
  ChevronRight,
  ExternalLink,
  LogOut,
  Pencil,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'
import { LabModal } from '../labPortal'

/** Facebook-inspired Scalably System Tokens */
const FB_BG = '#F0F2F5'
const FB_CARD = '#FFFFFF'
const FB_BORDER = '#E4E6EB'
const FB_TEXT = '#232323'
const FB_MUTED = '#65676B'
const PRIMARY_BLUE = '#36499B'
const PRIMARY_SOFT = '#E1EAF8'
const SUCCESS_GREEN = '#059669'

type SettingsTab = 'personal' | 'security' | 'preferences' | 'connected' | 'payments'

interface ConnectedProvider {
  id: string
  name: string
  icon: 'google' | 'line' | 'discord' | 'apple'
  connected: boolean
  accountIdentifier?: string
}

export default function AccountSettingsFacebookFrame() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('personal')
  const [lang, setLang] = useState<'en' | 'ja'>('en')

  // Personal details state
  const [displayName, setDisplayName] = useState('Lumaris')
  const [scalablyId] = useState('camtu187')
  const [email] = useState('camtu187zz@gmail.com')
  const [phone, setPhone] = useState('+84 90 ••• ••89')

  // Preferences
  const [offersMarketing, setOffersMarketing] = useState(true)
  const [communityNotifs, setCommunityNotifs] = useState(true)
  const [emailDigest, setEmailDigest] = useState(false)

  // Connected accounts
  const [providers, setProviders] = useState<ConnectedProvider[]>([
    { id: 'google', name: 'Google', icon: 'google', connected: true, accountIdentifier: 'camtu187zz@gmail.com' },
    { id: 'line', name: 'LINE', icon: 'line', connected: false },
    { id: 'discord', name: 'Discord', icon: 'discord', connected: true, accountIdentifier: 'Lumaris#4819' },
    { id: 'apple', name: 'Apple ID', icon: 'apple', connected: false }
  ])

  // Modals
  const [isEditNameModalOpen, setIsEditNameModalOpen] = useState(false)
  const [nameDraft, setNameDraft] = useState(displayName)
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)
  const [currentPw, setCurrentPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 2500)
  }

  const handleSaveName = () => {
    if (!nameDraft.trim()) return
    setIsSaving(true)
    setTimeout(() => {
      setDisplayName(nameDraft.trim())
      setIsSaving(false)
      setIsEditNameModalOpen(false)
      showToast(lang === 'en' ? 'Profile name updated successfully' : 'プロファイル名を更新しました')
    }, 400)
  }

  const handleSavePassword = () => {
    if (!newPw || newPw !== confirmPw) return
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
      setIsPasswordModalOpen(false)
      setCurrentPw('')
      setNewPw('')
      setConfirmPw('')
      showToast(lang === 'en' ? 'Password changed successfully' : 'パスワードを変更しました')
    }, 500)
  }

  const toggleProvider = (id: string) => {
    setProviders((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const next = !p.connected
          showToast(
            next
              ? `${p.name} ${lang === 'en' ? 'connected' : '連携しました'}`
              : `${p.name} ${lang === 'en' ? 'disconnected' : '連携を解除しました'}`
          )
          return { ...p, connected: next, accountIdentifier: next ? 'connected-user' : undefined }
        }
        return p
      })
    )
  }

  return (
    <div className="w-full min-h-screen bg-[#F0F2F5] text-[#232323] font-sans antialiased flex flex-col select-none">
      {/* Facebook-style Top Navigation Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E4E6EB] shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#36499B] flex items-center justify-center text-white font-semibold text-base shadow-xs">
              S
            </div>
            <div>
              <span className="font-semibold text-sm text-[#232323] tracking-tight">Scalably Accounts Center</span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#E1EAF8] text-[#36499B]">
                Meta Layout
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Language Switcher */}
            <div className="flex items-center bg-[#F0F2F5] rounded-lg p-0.5 border border-[#E4E6EB]">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium transition ${
                  lang === 'en' ? 'bg-white shadow-2xs text-[#36499B] font-semibold' : 'text-[#65676B]'
                }`}
              >
                <FlagEnIcon className="w-3 h-3" />
                <span>EN</span>
              </button>
              <button
                type="button"
                onClick={() => setLang('ja')}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium transition ${
                  lang === 'ja' ? 'bg-white shadow-2xs text-[#36499B] font-semibold' : 'text-[#65676B]'
                }`}
              >
                <FlagJaIcon className="w-3 h-3" />
                <span>JA</span>
              </button>
            </div>

            <Button
              variant="secondary"
              onClick={() => setIsLogoutModalOpen(true)}
              className="!h-8 px-2.5 text-xs font-medium rounded-lg !border-[#E4E6EB] !text-[#65676B] hover:!text-[#EA3540] flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{lang === 'en' ? 'Log Out' : 'ログアウト'}</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Body: Facebook 2-column Accounts Center */}
      <main className="max-w-6xl mx-auto w-full px-4 py-6 sm:py-8 flex-1">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          {/* Left Column: Accounts Center Profile Card & Sidebar Navigation */}
          <aside className="w-full md:w-80 shrink-0 space-y-4">
            {/* Facebook Meta Accounts Center Hero Card */}
            <div className="bg-white rounded-2xl border border-[#E4E6EB] p-4 shadow-2xs">
              <div className="flex items-center gap-3 mb-3">
                <div className="relative">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#36499B] to-[#2772F0] p-0.5">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=140&q=80"
                      alt={displayName}
                      className="w-full h-full rounded-full object-cover bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(displayName)
                      setIsEditNameModalOpen(true)
                    }}
                    className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white border border-[#E4E6EB] flex items-center justify-center text-[#65676B] hover:text-[#36499B] shadow-2xs cursor-pointer"
                    title="Edit profile"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-sm font-semibold text-[#232323] truncate">{displayName}</h2>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#22BC4D] shrink-0" />
                  </div>
                  <p className="text-xs text-[#65676B] truncate">@{scalablyId}</p>
                  <span className="inline-block text-[10px] font-medium text-[#36499B] bg-[#E1EAF8] px-1.5 py-0.2 rounded mt-1">
                    Verified Scalably Passholder
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E4E6EB] flex items-center justify-between text-xs text-[#65676B]">
                <span>{lang === 'en' ? 'Accounts Center' : 'アカウントセンター'}</span>
                <span className="text-[11px] font-semibold text-[#36499B]">Meta System</span>
              </div>
            </div>

            {/* Facebook Settings Category Navigation */}
            <nav className="bg-white rounded-2xl border border-[#E4E6EB] p-2 shadow-2xs space-y-1">
              <button
                type="button"
                onClick={() => setActiveTab('personal')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                  activeTab === 'personal'
                    ? 'bg-[#E1EAF8] text-[#36499B] font-semibold'
                    : 'text-[#232323] hover:bg-[#F0F2F5]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center ${
                      activeTab === 'personal' ? 'bg-[#36499B] text-white' : 'bg-[#F0F2F5] text-[#65676B]'
                    }`}
                  >
                    <UserIcon className="w-3.5 h-3.5" />
                  </div>
                  <span>{lang === 'en' ? 'Personal Details' : '個人情報・プロファイル'}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-40" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('security')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                  activeTab === 'security'
                    ? 'bg-[#E1EAF8] text-[#36499B] font-semibold'
                    : 'text-[#232323] hover:bg-[#F0F2F5]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center ${
                      activeTab === 'security' ? 'bg-[#36499B] text-white' : 'bg-[#F0F2F5] text-[#65676B]'
                    }`}
                  >
                    <LockIcon className="w-3.5 h-3.5" />
                  </div>
                  <span>{lang === 'en' ? 'Password & Security' : 'パスワードとセキュリティ'}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-40" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('preferences')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                  activeTab === 'preferences'
                    ? 'bg-[#E1EAF8] text-[#36499B] font-semibold'
                    : 'text-[#232323] hover:bg-[#F0F2F5]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center ${
                      activeTab === 'preferences' ? 'bg-[#36499B] text-white' : 'bg-[#F0F2F5] text-[#65676B]'
                    }`}
                  >
                    <BellIcon className="w-3.5 h-3.5" />
                  </div>
                  <span>{lang === 'en' ? 'Notifications & Language' : '通知設定・言語'}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-40" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('connected')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                  activeTab === 'connected'
                    ? 'bg-[#E1EAF8] text-[#36499B] font-semibold'
                    : 'text-[#232323] hover:bg-[#F0F2F5]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center ${
                      activeTab === 'connected' ? 'bg-[#36499B] text-white' : 'bg-[#F0F2F5] text-[#65676B]'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" />
                  </div>
                  <span>{lang === 'en' ? 'Connected Accounts' : '連携アカウント'}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-40" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('payments')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                  activeTab === 'payments'
                    ? 'bg-[#E1EAF8] text-[#36499B] font-semibold'
                    : 'text-[#232323] hover:bg-[#F0F2F5]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center ${
                      activeTab === 'payments' ? 'bg-[#36499B] text-white' : 'bg-[#F0F2F5] text-[#65676B]'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                  </div>
                  <span>{lang === 'en' ? 'Payments & Orders' : '支払い・購入履歴'}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-40" />
              </button>
            </nav>
          </aside>

          {/* Right Column: Settings Detail Cards */}
          <section className="flex-1 min-w-0 w-full space-y-4">
            {/* TAB 1: Personal Details */}
            {activeTab === 'personal' && (
              <div className="bg-white rounded-2xl border border-[#E4E6EB] p-6 shadow-2xs space-y-6">
                <div>
                  <h1 className="text-base font-semibold text-[#232323]">
                    {lang === 'en' ? 'Personal Details' : '個人情報'}
                  </h1>
                  <p className="text-xs text-[#65676B] mt-0.5">
                    {lang === 'en'
                      ? 'Scalably uses this information to verify your digital membership and perks.'
                      : 'Scalablyはこの情報を利用してデジタルパス保有特典や取引を認証します。'}
                  </p>
                </div>

                <div className="space-y-3">
                  {/* Display Name Row */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setNameDraft(displayName)
                      setIsEditNameModalOpen(true)
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && setIsEditNameModalOpen(true)}
                    className="p-3.5 rounded-xl border border-[#E4E6EB] hover:border-[#36499B]/40 hover:bg-[#F0F2F5]/40 flex items-center justify-between cursor-pointer transition-all"
                  >
                    <div>
                      <span className="text-[11px] font-medium text-[#65676B] block">
                        {lang === 'en' ? 'Display Name' : '表示名'}
                      </span>
                      <span className="text-sm font-semibold text-[#232323]">{displayName}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#36499B]">
                      <span>{lang === 'en' ? 'Edit' : '編集'}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {/* Scalably ID */}
                  <div className="p-3.5 rounded-xl border border-[#E4E6EB] bg-[#F0F2F5]/30 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-medium text-[#65676B] block">
                        {lang === 'en' ? 'Scalably ID (Unique handle)' : 'Scalably ID（固有ハンドル）'}
                      </span>
                      <span className="text-sm font-semibold text-[#232323]">{scalablyId}</span>
                    </div>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-200 text-[#65676B]">
                      {lang === 'en' ? 'Read-only' : '変更不可'}
                    </span>
                  </div>

                  {/* Email */}
                  <div className="p-3.5 rounded-xl border border-[#E4E6EB] flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-medium text-[#65676B] block">
                        {lang === 'en' ? 'Contact Email' : '連絡先メールアドレス'}
                      </span>
                      <span className="text-sm font-medium text-[#232323]">{email}</span>
                    </div>
                    <span className="text-[11px] font-medium text-[#059669] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{lang === 'en' ? 'Verified' : '確認済み'}</span>
                    </span>
                  </div>

                  {/* Phone */}
                  <div className="p-3.5 rounded-xl border border-[#E4E6EB] flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-medium text-[#65676B] block">
                        {lang === 'en' ? 'Mobile Phone' : '携帯電話番号'}
                      </span>
                      <span className="text-sm font-medium text-[#232323]">{phone}</span>
                    </div>
                    <span className="text-[11px] font-medium text-[#059669] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{lang === 'en' ? 'SMS 2FA Active' : 'SMS認証有効'}</span>
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Password and Security */}
            {activeTab === 'security' && (
              <div className="bg-white rounded-2xl border border-[#E4E6EB] p-6 shadow-2xs space-y-6">
                <div>
                  <h1 className="text-base font-semibold text-[#232323]">
                    {lang === 'en' ? 'Password and Security' : 'パスワードとセキュリティ'}
                  </h1>
                  <p className="text-xs text-[#65676B] mt-0.5">
                    {lang === 'en'
                      ? 'Manage login credentials, multi-factor authentication, and active browser sessions.'
                      : 'ログイン認証情報、二要素認証、アクティブなセッションを管理します。'}
                  </p>
                </div>

                <div className="space-y-3">
                  {/* Change Password Button */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setIsPasswordModalOpen(true)}
                    onKeyDown={(e) => e.key === 'Enter' && setIsPasswordModalOpen(true)}
                    className="p-3.5 rounded-xl border border-[#E4E6EB] hover:border-[#36499B]/40 hover:bg-[#F0F2F5]/40 flex items-center justify-between cursor-pointer transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#E1EAF8] flex items-center justify-center text-[#36499B]">
                        <Key className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-[#232323] block">
                          {lang === 'en' ? 'Change Password' : 'パスワードの変更'}
                        </span>
                        <span className="text-[11px] text-[#65676B]">
                          {lang === 'en' ? 'Last changed 42 days ago' : '最終変更日: 42日前'}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#65676B]" />
                  </div>

                  {/* Two-Factor Authentication Status */}
                  <div className="p-3.5 rounded-xl border border-[#E4E6EB] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-50 text-[#059669] flex items-center justify-center">
                        <Shield className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-[#232323] block">
                          {lang === 'en' ? 'Two-Factor Authentication' : '二要素認証 (2FA)'}
                        </span>
                        <span className="text-[11px] text-[#059669] font-medium">
                          {lang === 'en' ? 'On · Cryptographic Nonce & SMS' : '有効 · 暗号署名 & SMS'}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      onClick={() => alert(lang === 'en' ? '2FA is active and secured.' : '二要素認証は正常に稼働しています。')}
                      className="!h-7 px-2.5 text-[11px] font-medium rounded-lg !border-[#E4E6EB]"
                    >
                      {lang === 'en' ? 'Manage' : '設定'}
                    </Button>
                  </div>

                  {/* Active Login Sessions */}
                  <div className="pt-3">
                    <h3 className="text-xs font-semibold text-[#65676B] uppercase tracking-wider mb-2">
                      {lang === 'en' ? 'Where You’re Logged In' : 'ログイン中のデバイス'}
                    </h3>

                    <div className="space-y-2">
                      <div className="p-3 rounded-xl border border-[#E4E6EB] flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Laptop className="w-4 h-4 text-[#36499B]" />
                          <div>
                            <span className="text-xs font-medium text-[#232323] block">
                              MacBook Pro · Tokyo, Japan
                            </span>
                            <span className="text-[10px] text-[#059669] font-medium">
                              {lang === 'en' ? 'This device · Active now' : 'このデバイス · 現在アクティブ'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl border border-[#E4E6EB] flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Smartphone className="w-4 h-4 text-[#65676B]" />
                          <div>
                            <span className="text-xs font-medium text-[#232323] block">
                              iPhone 15 Pro · Kyoto, Japan
                            </span>
                            <span className="text-[10px] text-[#65676B]">
                              {lang === 'en' ? 'Scalably Mobile App · 3 hours ago' : '公式アプリ · 3時間前'}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => showToast(lang === 'en' ? 'Session revoked' : 'セッションを切断しました')}
                          className="text-[11px] text-[#EA3540] hover:underline cursor-pointer"
                        >
                          {lang === 'en' ? 'Log out' : 'ログアウト'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Notifications and Language */}
            {activeTab === 'preferences' && (
              <div className="bg-white rounded-2xl border border-[#E4E6EB] p-6 shadow-2xs space-y-6">
                <div>
                  <h1 className="text-base font-semibold text-[#232323]">
                    {lang === 'en' ? 'Notifications & Preferences' : '通知設定と環境設定'}
                  </h1>
                  <p className="text-xs text-[#65676B] mt-0.5">
                    {lang === 'en'
                      ? 'Choose how and when you receive ecosystem updates and announcements.'
                      : 'エコシステムの更新情報や限定ドロップの受信方法を設定します。'}
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Marketing Offers Toggle */}
                  <div className="p-4 rounded-xl border border-[#E4E6EB] flex items-center justify-between gap-4">
                    <div>
                      <span className="text-xs font-semibold text-[#232323] block">
                        {lang === 'en' ? 'Special Offers & Partner Drops' : '特別オファー＆提携ドロップ通知'}
                      </span>
                      <span className="text-[11px] text-[#65676B] leading-relaxed">
                        {lang === 'en'
                          ? 'Receive early-access notifications for crowdfunding initiatives and limited edition merchandise.'
                          : 'クラウドファンディングの先行支援枠や限定グッズの発売通知を受け取ります。'}
                      </span>
                    </div>
                    <Switch
                      checked={offersMarketing}
                      onChange={(e: any) => {
                        const val = typeof e === 'boolean' ? e : e?.target?.checked
                        setOffersMarketing(Boolean(val))
                        showToast(lang === 'en' ? 'Preferences saved' : '設定を保存しました')
                      }}
                    />
                  </div>

                  {/* Community Activity Notifications */}
                  <div className="p-4 rounded-xl border border-[#E4E6EB] flex items-center justify-between gap-4">
                    <div>
                      <span className="text-xs font-semibold text-[#232323] block">
                        {lang === 'en' ? 'Verified Passholder Milestones' : '保有パスのマイルストーン通知'}
                      </span>
                      <span className="text-[11px] text-[#65676B] leading-relaxed">
                        {lang === 'en'
                          ? 'Get alerted when community projects achieve on-chain escrow milestones.'
                          : '支援中プロジェクトがオンチェーンマイルストーンを達成した際に通知します。'}
                      </span>
                    </div>
                    <Switch
                      checked={communityNotifs}
                      onChange={(e: any) => {
                        const val = typeof e === 'boolean' ? e : e?.target?.checked
                        setCommunityNotifs(Boolean(val))
                        showToast(lang === 'en' ? 'Preferences saved' : '設定を保存しました')
                      }}
                    />
                  </div>

                  {/* Language Selector */}
                  <div className="p-4 rounded-xl border border-[#E4E6EB] flex items-center justify-between gap-4">
                    <div>
                      <span className="text-xs font-semibold text-[#232323] block">
                        {lang === 'en' ? 'Display Language' : '表示言語'}
                      </span>
                      <span className="text-[11px] text-[#65676B]">
                        {lang === 'en' ? 'English (Global) or 日本語 (Japanese)' : '英語または日本語'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 bg-[#F0F2F5] p-0.5 rounded-lg border border-[#E4E6EB]">
                      <Button
                        variant={lang === 'en' ? 'default' : 'secondary'}
                        onClick={() => setLang('en')}
                        className={`!h-7 px-2.5 text-[11px] font-medium rounded-md ${
                          lang === 'en' ? '!bg-[#36499B] !text-white' : '!border-transparent !text-[#65676B]'
                        }`}
                      >
                        English
                      </Button>
                      <Button
                        variant={lang === 'ja' ? 'default' : 'secondary'}
                        onClick={() => setLang('ja')}
                        className={`!h-7 px-2.5 text-[11px] font-medium rounded-md ${
                          lang === 'ja' ? '!bg-[#36499B] !text-white' : '!border-transparent !text-[#65676B]'
                        }`}
                      >
                        日本語
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: Connected Accounts */}
            {activeTab === 'connected' && (
              <div className="bg-white rounded-2xl border border-[#E4E6EB] p-6 shadow-2xs space-y-6">
                <div>
                  <h1 className="text-base font-semibold text-[#232323]">
                    {lang === 'en' ? 'Connected Social Profiles' : '連携済みソーシャルアカウント'}
                  </h1>
                  <p className="text-xs text-[#65676B] mt-0.5">
                    {lang === 'en'
                      ? 'Link third-party accounts for single sign-on and community tier verification.'
                      : 'シングルサインオンや会員コミュニティ限定アクセスのために外部アカウントを連携します。'}
                  </p>
                </div>

                <div className="space-y-3">
                  {providers.map((p) => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-xl border border-[#E4E6EB] flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#F0F2F5] flex items-center justify-center">
                          {p.id === 'google' && <GoogleIcon className="w-4 h-4" />}
                          {p.id === 'line' && <LineIcon className="w-4 h-4" />}
                          {p.id === 'discord' && <DiscordIcon className="w-4 h-4" />}
                          {p.id === 'apple' && <Shield className="w-4 h-4 text-[#232323]" />}
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-[#232323] block">{p.name}</span>
                          <span className="text-[11px] text-[#65676B]">
                            {p.connected ? p.accountIdentifier || 'Connected' : lang === 'en' ? 'Not connected' : '未連携'}
                          </span>
                        </div>
                      </div>

                      <Button
                        variant={p.connected ? 'secondary' : 'default'}
                        onClick={() => toggleProvider(p.id)}
                        className={`!h-8 px-3 text-xs font-medium rounded-lg ${
                          p.connected
                            ? '!border-[#E4E6EB] !text-[#65676B] hover:!text-[#EA3540]'
                            : '!bg-[#36499B] !text-white shadow-xs'
                        }`}
                      >
                        {p.connected
                          ? lang === 'en'
                            ? 'Disconnect'
                            : '連携解除'
                          : lang === 'en'
                          ? 'Connect'
                          : '連携する'}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: Payments and Orders */}
            {activeTab === 'payments' && (
              <div className="bg-white rounded-2xl border border-[#E4E6EB] p-6 shadow-2xs space-y-6">
                <div>
                  <h1 className="text-base font-semibold text-[#232323]">
                    {lang === 'en' ? 'Payments & Orders' : '支払い方法と注文履歴'}
                  </h1>
                  <p className="text-xs text-[#65676B] mt-0.5">
                    {lang === 'en'
                      ? 'View saved Web3 wallet connections, billing methods, and official receipts.'
                      : '連携済みウォレット、決済カード、公式領収書履歴を確認できます。'}
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Saved Wallet */}
                  <div className="p-4 rounded-xl border border-[#E4E6EB] bg-[#F0F2F5]/40 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#E1EAF8] flex items-center justify-center text-[#36499B]">
                        <WalletIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-[#232323] block">
                          MetaMask / On-Chain Wallet
                        </span>
                        <span className="text-[11px] font-mono text-[#65676B]">0x71cA...84E2 (Ethereum & Polygon)</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold text-[#059669] bg-emerald-50 px-2 py-0.5 rounded-full">
                      Primary
                    </span>
                  </div>

                  {/* Purchase History */}
                  <div className="pt-2">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-xs font-semibold text-[#232323]">
                        {lang === 'en' ? 'Recent Activity & Receipts' : '最近の注文・領収書'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setIsReceiptModalOpen(true)}
                        className="text-xs font-medium text-[#36499B] hover:underline cursor-pointer"
                      >
                        {lang === 'en' ? 'View Official Receipt' : '領収書を表示'}
                      </button>
                    </div>

                    <div className="p-3.5 rounded-xl border border-[#E4E6EB] flex items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold text-[#232323] block">
                          Scalably Genesis Membership Pass #184
                        </span>
                        <span className="text-[11px] text-[#65676B]">Order #ORD-2026-8941 · ¥12,500</span>
                      </div>
                      <span className="text-[11px] font-medium text-[#059669] bg-emerald-50 px-2 py-0.5 rounded">
                        Completed
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#232323] text-white px-4 py-2.5 rounded-xl text-xs font-medium shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-150 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#22BC4D]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* MODAL 1: Edit Display Name (LabModal) */}
      <LabModal
        isOpen={isEditNameModalOpen}
        onClose={() => setIsEditNameModalOpen(false)}
        title={lang === 'en' ? 'Edit Display Name' : '表示名の変更'}
      >
        <div className="p-5 space-y-4">
          <p className="text-xs text-[#65676B] leading-relaxed">
            {lang === 'en'
              ? 'Your display name is visible across all community discussions, verified reviews, and token-gated stores.'
              : '表示名はコミュニティでの投稿、レビュー、ストア購入時に他のユーザーに公開されます。'}
          </p>

          <div>
            <label className="text-xs font-semibold text-[#232323] block mb-1.5">
              {lang === 'en' ? 'Display Name' : '新しい表示名'}
            </label>
            <Input
              type="text"
              value={nameDraft}
              onChange={(e: any) => setNameDraft(e.target.value)}
              placeholder="e.g. Lumaris"
              className="!h-9 !text-xs rounded-lg"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#E4E6EB]">
            <Button
              variant="secondary"
              onClick={() => setIsEditNameModalOpen(false)}
              className="!h-8 px-3 text-xs font-medium rounded-lg !border-[#E4E6EB]"
            >
              {lang === 'en' ? 'Cancel' : 'キャンセル'}
            </Button>
            <Button
              variant="default"
              onClick={handleSaveName}
              disabled={isSaving || !nameDraft.trim()}
              className="!h-8 px-4 text-xs font-medium rounded-lg !bg-[#36499B] !text-white flex items-center gap-1.5 shadow-xs"
            >
              {isSaving && <LoadingSpinner className="w-3 h-3 text-white" />}
              <span>{lang === 'en' ? 'Save Changes' : '変更を保存'}</span>
            </Button>
          </div>
        </div>
      </LabModal>

      {/* MODAL 2: Change Password (LabModal) */}
      <LabModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        title={lang === 'en' ? 'Change Account Password' : 'パスワードの変更'}
      >
        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs font-medium text-[#232323] block mb-1">
              {lang === 'en' ? 'Current Password' : '現在のパスワード'}
            </label>
            <Input
              type="password"
              value={currentPw}
              onChange={(e: any) => setCurrentPw(e.target.value)}
              className="!h-9 !text-xs rounded-lg"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[#232323] block mb-1">
              {lang === 'en' ? 'New Password' : '新しいパスワード'}
            </label>
            <Input
              type="password"
              value={newPw}
              onChange={(e: any) => setNewPw(e.target.value)}
              className="!h-9 !text-xs rounded-lg"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[#232323] block mb-1">
              {lang === 'en' ? 'Confirm New Password' : '新しいパスワード（確認）'}
            </label>
            <Input
              type="password"
              value={confirmPw}
              onChange={(e: any) => setConfirmPw(e.target.value)}
              className="!h-9 !text-xs rounded-lg"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#E4E6EB]">
            <Button
              variant="secondary"
              onClick={() => setIsPasswordModalOpen(false)}
              className="!h-8 px-3 text-xs font-medium rounded-lg !border-[#E4E6EB]"
            >
              {lang === 'en' ? 'Cancel' : 'キャンセル'}
            </Button>
            <Button
              variant="default"
              onClick={handleSavePassword}
              disabled={isSaving || !newPw || newPw !== confirmPw}
              className="!h-8 px-4 text-xs font-medium rounded-lg !bg-[#36499B] !text-white flex items-center gap-1.5 shadow-xs"
            >
              {isSaving && <LoadingSpinner className="w-3 h-3 text-white" />}
              <span>{lang === 'en' ? 'Update Password' : 'パスワードを更新'}</span>
            </Button>
          </div>
        </div>
      </LabModal>

      {/* MODAL 3: Log Out Confirmation (LabModal) */}
      <LabModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        title={lang === 'en' ? 'Log Out of Scalably?' : 'ログアウトしますか？'}
      >
        <div className="p-5 space-y-4">
          <p className="text-xs text-[#65676B] leading-relaxed">
            {lang === 'en'
              ? 'You will need to reconnect your Web3 wallet or social credentials to access token-gated pass benefits.'
              : '再度特典を利用するにはウォレットまたは外部アカウントで再ログインが必要になります。'}
          </p>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#E4E6EB]">
            <Button
              variant="secondary"
              onClick={() => setIsLogoutModalOpen(false)}
              className="!h-8 px-3 text-xs font-medium rounded-lg !border-[#E4E6EB]"
            >
              {lang === 'en' ? 'Cancel' : 'キャンセル'}
            </Button>
            <Button
              variant="default"
              onClick={() => {
                setIsLogoutModalOpen(false)
                showToast(lang === 'en' ? 'Logged out successfully' : 'ログアウトしました')
              }}
              className="!h-8 px-4 text-xs font-medium rounded-lg !bg-[#EA3540] hover:!bg-[#D42B36] !text-white shadow-xs"
            >
              {lang === 'en' ? 'Log Out' : 'ログアウト'}
            </Button>
          </div>
        </div>
      </LabModal>

      {/* MODAL 4: Official Billing Receipt (LabModal) */}
      <LabModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        title={lang === 'en' ? 'Official Tax Invoice & Receipt' : '公式電子領収書'}
      >
        <div className="p-5 space-y-4 text-xs">
          <div className="p-3 bg-[#F0F2F5] rounded-xl flex items-center justify-between">
            <div>
              <span className="font-semibold text-[#232323] block">Scalably, Inc. Tokyo</span>
              <span className="text-[11px] text-[#65676B]">Invoice #INV-2026-9912</span>
            </div>
            <span className="font-semibold text-sm text-[#36499B]">¥12,500</span>
          </div>

          <div className="space-y-1.5 text-[#65676B]">
            <div className="flex justify-between">
              <span>Item:</span>
              <span className="text-[#232323] font-medium">Genesis Membership Pass</span>
            </div>
            <div className="flex justify-between">
              <span>Holder:</span>
              <span className="text-[#232323] font-medium">Lumaris (@camtu187)</span>
            </div>
            <div className="flex justify-between">
              <span>Transaction Hash:</span>
              <span className="font-mono text-[#36499B]">0x4f82...89a1</span>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              variant="secondary"
              onClick={() => setIsReceiptModalOpen(false)}
              className="!h-8 px-3 text-xs font-medium rounded-lg !border-[#E4E6EB]"
            >
              {lang === 'en' ? 'Close' : '閉じる'}
            </Button>
          </div>
        </div>
      </LabModal>
    </div>
  )
}
