import React, { useMemo, useState } from 'react'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  LoadingSpinner,
  ScalablyUIProvider
} from '@scalably/ui'
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Gift,
  Globe,
  Info,
  Plus,
  Search,
  Sparkles,
  Trash2,
  User,
  Users,
  X
} from 'lucide-react'
import { LabModal } from '../labPortal'

const PRIMARY = '#36499B'
const INFO = '#2772F0'
const SUCCESS = '#059669'
const AMBER = '#D97706'

type GiftPreference = 'all' | 'specific'

interface GiftEntry {
  id: string
  giftId: string
  giftName: string
  quantity: number
  tier?: string
}

const AVAILABLE_GIFTS = [
  { id: 'g1', name: 'Lumaris Season 2 Pass', tier: 'Exclusive Pass' },
  { id: 'g2', name: 'VIP Founders Badge', tier: 'Badge' },
  { id: 'g3', name: 'Community Gold Voucher (¥3,000)', tier: 'Voucher' },
  { id: 'g4', name: 'Limited Holographic NFT Card', tier: 'Digital Collectible' },
  { id: 'g5', name: 'Merchandise Drop Token', tier: 'Physical Item' }
]

const TIMEZONES = [
  '(UTC+09:00) Osaka, Sapporo, Tokyo',
  '(UTC+00:00) UTC / London',
  '(UTC-05:00) Eastern Time (US & Canada)',
  '(UTC-08:00) Pacific Time (US & Canada)',
  '(UTC+07:00) Bangkok, Hanoi, Jakarta',
  '(UTC+08:00) Singapore, Taipei, Beijing'
]

export default function CreateGiftEventV2Frame() {
  const [eventName, setEventName] = useState('Lumaris Winter Community Celebration')
  const [preference, setPreference] = useState<GiftPreference>('specific')
  const [prefDropdownOpen, setPrefDropdownOpen] = useState(false)
  const [timezone, setTimezone] = useState(TIMEZONES[0])
  const [tzDropdownOpen, setTzDropdownOpen] = useState(false)
  const [eventDate, setEventDate] = useState('2026-12-24')

  // User tags for "Specific User"
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([
    'camtu187',
    'aya_k',
    'jordan_eth'
  ])
  const [userQuery, setUserQuery] = useState('')

  // Gifts selection
  const [gifts, setGifts] = useState<GiftEntry[]>([
    {
      id: 'item-1',
      giftId: 'g1',
      giftName: 'Lumaris Season 2 Pass',
      quantity: 1,
      tier: 'Exclusive Pass'
    },
    {
      id: 'item-2',
      giftId: 'g3',
      giftName: 'Community Gold Voucher (¥3,000)',
      quantity: 2,
      tier: 'Voucher'
    }
  ])

  // UI state
  const [submitting, setSubmitting] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)

  const handleAddUserTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      const trimmed = userQuery.trim().replace(/^@/, '')
      if (trimmed && !selectedUserIds.includes(trimmed)) {
        setSelectedUserIds([...selectedUserIds, trimmed])
        setUserQuery('')
      }
    }
  }

  const handleRemoveUserTag = (userId: string) => {
    setSelectedUserIds(selectedUserIds.filter((u) => u !== userId))
  }

  const handleAddGift = () => {
    const nextId = `item-${Date.now()}`
    const available = AVAILABLE_GIFTS.find(
      (g) => !gifts.some((item) => item.giftId === g.id)
    ) || AVAILABLE_GIFTS[0]

    setGifts([
      ...gifts,
      {
        id: nextId,
        giftId: available.id,
        giftName: available.name,
        quantity: 1,
        tier: available.tier
      }
    ])
  }

  const handleRemoveGift = (id: string) => {
    if (gifts.length <= 1) return
    setGifts(gifts.filter((g) => g.id !== id))
  }

  const handleUpdateGiftSelect = (id: string, giftId: string) => {
    const giftObj = AVAILABLE_GIFTS.find((g) => g.id === giftId)
    if (!giftObj) return
    setGifts(
      gifts.map((g) =>
        g.id === id
          ? { ...g, giftId: giftObj.id, giftName: giftObj.name, tier: giftObj.tier }
          : g
      )
    )
  }

  const handleUpdateQuantity = (id: string, qty: number) => {
    const val = Math.max(1, qty)
    setGifts(gifts.map((g) => (g.id === id ? { ...g, quantity: val } : g)))
  }

  const totalGiftsCount = useMemo(() => {
    return gifts.reduce((acc, curr) => acc + curr.quantity, 0)
  }, [gifts])

  const isValid = useMemo(() => {
    if (!eventName.trim()) return false
    if (!eventDate) return false
    if (preference === 'specific' && selectedUserIds.length === 0 && !userQuery.trim()) {
      return false
    }
    return gifts.every((g) => g.quantity >= 1)
  }, [eventName, eventDate, preference, selectedUserIds, userQuery, gifts])

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValid) return
    setShowConfirmModal(true)
  }

  const handleConfirmCreate = () => {
    setShowConfirmModal(false)
    setSubmitting(true)
    setTimeout(() => {
      setSubmitting(false)
      setShowSuccessModal(true)
    }, 900)
  }

  return (
    <ScalablyUIProvider>
      <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] font-sans antialiased flex flex-col">
        {/* Top Community Navigation Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-[#E2E8F0] px-4 md:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              id="goBack"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] px-2.5 py-1.5 rounded-lg hover:bg-[#F1F5F9] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <div className="h-4 w-[1px] bg-[#CBD5E1]" />
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#36499B]/10 flex items-center justify-center text-[#36499B] font-semibold text-xs">
                L
              </div>
              <span className="text-sm font-semibold text-[#0F172A]">Lumaris Community</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#E0E7FF] text-[#36499B] font-medium hidden sm:inline-block">
                Admin Mode
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#64748B] hidden md:inline">Gift Events Management</span>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 md:py-10">
          {/* Header Title Section */}
          <div className="mb-6 md:mb-8 text-center max-w-xl mx-auto">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#EEF2FF] text-[#36499B] mb-3 shadow-sm">
              <Gift className="w-6 h-6" />
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-[#0F172A] tracking-tight">
              Create Gift Event
            </h1>
            <p className="text-sm text-[#64748B] mt-1.5">
              Distribute community gifts, passes, and tokens to members automatically on schedule.
            </p>
          </div>

          {/* Form Card */}
          <form
            onSubmit={handleFormSubmit}
            className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden"
          >
            <div className="p-5 md:p-8 space-y-6">
              {/* 1. Gift Event Name */}
              <div>
                <label
                  htmlFor="giftEventName"
                  className="block text-sm font-medium text-[#334155] mb-1.5"
                >
                  Gift Event Name <span className="text-[#DC2626]">*</span>
                </label>
                <div className="relative">
                  <input
                    id="giftEventName"
                    type="text"
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    placeholder="e.g. Winter Community Drop 2026"
                    className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#36499B]/20 focus:border-[#36499B] transition-all"
                    required
                  />
                </div>
                <p className="text-xs text-[#64748B] mt-1.5">
                  Display name shown in community notifications and participant wallets.
                </p>
              </div>

              {/* 2. Gift Preference */}
              <div>
                <label className="block text-sm font-medium text-[#334155] mb-1.5">
                  Gift Preference <span className="text-[#DC2626]">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPreference('specific')}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all ${
                      preference === 'specific'
                        ? 'border-[#36499B] bg-[#F4F6FF] ring-1 ring-[#36499B]'
                        : 'border-[#CBD5E1] hover:border-[#94A3B8] bg-white'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full mt-0.5 border flex items-center justify-center shrink-0 ${
                        preference === 'specific'
                          ? 'border-[#36499B] bg-[#36499B]'
                          : 'border-[#94A3B8]'
                      }`}
                    >
                      {preference === 'specific' ? (
                        <div className="w-1.5 h-1.5 rounded-full bg-white" />
                      ) : null}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#0F172A] flex items-center gap-1.5">
                        <User className="w-4 h-4 text-[#36499B]" />
                        <span>Specific Users</span>
                      </div>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Send only to designated Scalably IDs or whitelist.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPreference('all')}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all ${
                      preference === 'all'
                        ? 'border-[#36499B] bg-[#F4F6FF] ring-1 ring-[#36499B]'
                        : 'border-[#CBD5E1] hover:border-[#94A3B8] bg-white'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full mt-0.5 border flex items-center justify-center shrink-0 ${
                        preference === 'all'
                          ? 'border-[#36499B] bg-[#36499B]'
                          : 'border-[#94A3B8]'
                      }`}
                    >
                      {preference === 'all' ? (
                        <div className="w-1.5 h-1.5 rounded-full bg-white" />
                      ) : null}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#0F172A] flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-[#36499B]" />
                        <span>All Community Members</span>
                      </div>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Air-drop to all active community cardholders.
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* 3. Gift To (Recipients) */}
              {preference === 'specific' ? (
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <label className="block text-sm font-medium text-[#334155] mb-1.5">
                    Gift To <span className="text-[#DC2626]">*</span>
                  </label>
                  <div className="flex flex-wrap items-center gap-2 border border-[#CBD5E1] rounded-xl p-2 bg-white focus-within:ring-2 focus-within:ring-[#36499B]/20 focus-within:border-[#36499B] transition-all min-h-[46px]">
                    {selectedUserIds.map((uid) => (
                      <span
                        key={uid}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EEF2FF] text-[#36499B] text-xs font-medium"
                      >
                        <span>@{uid}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveUserTag(uid)}
                          className="hover:text-[#DC2626] transition-colors"
                          title="Remove user"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                    <input
                      type="text"
                      value={userQuery}
                      onChange={(e) => setUserQuery(e.target.value)}
                      onKeyDown={handleAddUserTag}
                      placeholder={
                        selectedUserIds.length === 0
                          ? 'Type Scalably userId and press Enter...'
                          : 'Add another userId...'
                      }
                      className="flex-1 min-w-[140px] border-none outline-none text-xs text-[#0F172A] placeholder-[#94A3B8] p-1 bg-transparent"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#64748B] mt-2">
                    <p className="italic">
                      Users with the selected Scalably ID will receive the gift.
                    </p>
                    <span className="font-medium text-[#36499B]">
                      {selectedUserIds.length} recipient{selectedUserIds.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-start gap-3">
                  <Check className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[#065F46]">
                      Broadcasting to all members
                    </p>
                    <p className="text-xs text-[#047857] mt-0.5">
                      All registered Lumaris community members (currently 2,480 holders) will receive this gift.
                    </p>
                  </div>
                </div>
              )}

              {/* 4. Time Zone & Date Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Time Zone */}
                <div>
                  <label className="block text-sm font-medium text-[#334155] mb-1.5">
                    Time Zone <span className="text-[#DC2626]">*</span>
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setTzDropdownOpen(!tzDropdownOpen)}
                      className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#0F172A] flex items-center justify-between hover:border-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#36499B]/20 transition-all"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Globe className="w-4 h-4 text-[#64748B] shrink-0" />
                        <span className="truncate">{timezone}</span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-[#64748B] transition-transform ${
                          tzDropdownOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {tzDropdownOpen ? (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#CBD5E1] rounded-xl shadow-lg z-20 py-1 max-h-52 overflow-y-auto">
                        {TIMEZONES.map((tz) => (
                          <button
                            key={tz}
                            type="button"
                            onClick={() => {
                              setTimezone(tz)
                              setTzDropdownOpen(false)
                            }}
                            className={`w-full px-4 py-2 text-left text-xs hover:bg-[#F1F5F9] flex items-center justify-between ${
                              timezone === tz
                                ? 'bg-[#EEF2FF] font-semibold text-[#36499B]'
                                : 'text-[#334155]'
                            }`}
                          >
                            <span>{tz}</span>
                            {timezone === tz ? <Check className="w-3.5 h-3.5" /> : null}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* Gift Event Date */}
                <div>
                  <label
                    htmlFor="eventDate"
                    className="block text-sm font-medium text-[#334155] mb-1.5"
                  >
                    Gift Event Date <span className="text-[#DC2626]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="eventDate"
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#36499B]/20 focus:border-[#36499B] transition-all"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* 5. Select the gift you would like to send */}
              <div className="border border-[#CBD5E1] rounded-2xl p-4 sm:p-5 bg-[#F8FAFC]">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#0F172A] flex items-center gap-1.5">
                      <Gift className="w-4 h-4 text-[#36499B]" />
                      <span>Select the gift you would like to send</span>
                      <span className="text-[#DC2626]">*</span>
                    </h3>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Configure each gift item and its allocation quantity.
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E2E8F0] text-xs font-semibold text-[#475569]">
                    {gifts.length} Gift Type{gifts.length > 1 ? 's' : ''}
                  </span>
                </div>

                {/* Gift entries list */}
                <div className="space-y-3 mb-4">
                  {gifts.map((item, index) => (
                    <div
                      key={item.id}
                      className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 sm:p-4 shadow-sm space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#36499B] tracking-wide uppercase">
                          Gift {index + 1}
                        </span>
                        {gifts.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => handleRemoveGift(item.id)}
                            className="text-[#94A3B8] hover:text-[#DC2626] p-1 rounded-lg hover:bg-[#FEE2E2] transition-colors"
                            title="Remove gift"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        ) : null}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {/* Gift Selection Dropdown */}
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium text-[#64748B] mb-1">
                            Gift Item <span className="text-[#DC2626]">*</span>
                          </label>
                          <select
                            value={item.giftId}
                            onChange={(e) => handleUpdateGiftSelect(item.id, e.target.value)}
                            className="w-full px-3 py-2.5 rounded-lg border border-[#CBD5E1] text-xs font-medium text-[#0F172A] bg-white focus:outline-none focus:ring-2 focus:ring-[#36499B]/20 focus:border-[#36499B]"
                          >
                            {AVAILABLE_GIFTS.map((g) => (
                              <option key={g.id} value={g.id}>
                                {g.name} ({g.tier})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Quantity Counter */}
                        <div>
                          <label className="block text-xs font-medium text-[#64748B] mb-1">
                            Quantity per User <span className="text-[#DC2626]">*</span>
                          </label>
                          <div className="flex items-center border border-[#CBD5E1] rounded-lg bg-white overflow-hidden">
                            <button
                              type="button"
                              onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                              className="px-2.5 py-2 hover:bg-[#F1F5F9] text-[#64748B] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold"
                            >
                              -
                            </button>
                            <input
                              type="number"
                              min={1}
                              value={item.quantity}
                              onChange={(e) =>
                                handleUpdateQuantity(item.id, parseInt(e.target.value) || 1)
                              }
                              className="w-full text-center text-xs font-semibold text-[#0F172A] border-none outline-none py-1.5"
                            />
                            <button
                              type="button"
                              onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                              className="px-2.5 py-2 hover:bg-[#F1F5F9] text-[#64748B] text-xs font-bold"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add More Gift Button */}
                <button
                  type="button"
                  onClick={handleAddGift}
                  className="w-full py-2.5 px-4 rounded-xl border border-dashed border-[#36499B] text-[#36499B] bg-white hover:bg-[#EEF2FF] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Add Gift</span>
                </button>
              </div>

              {/* Summary Bar */}
              <div className="bg-[#F1F5F9] rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#475569]">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#36499B]" />
                  <span>
                    Total allocated items:{' '}
                    <strong className="text-[#0F172A]">{totalGiftsCount} gifts</strong>
                  </span>
                </div>
                <div>
                  Recipient target:{' '}
                  <strong className="text-[#0F172A]">
                    {preference === 'all'
                      ? 'All community members'
                      : `${selectedUserIds.length} designated user(s)`}
                  </strong>
                </div>
              </div>
            </div>

            {/* Footer Submit CTA */}
            <div className="bg-[#F8FAFC] border-t border-[#E2E8F0] px-5 md:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs text-[#64748B]">
                Review all details before publishing this event to community members.
              </div>

              <button
                type="submit"
                disabled={!isValid || submitting}
                className="w-full sm:w-auto min-w-[200px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#36499B] hover:bg-[#2B397B] text-white font-semibold text-sm shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {submitting ? (
                  <>
                    <LoadingSpinner className="w-4 h-4 text-white" />
                    <span>Processing Event...</span>
                  </>
                ) : (
                  <>
                    <Gift className="w-4 h-4" />
                    <span>Create Gift Event</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </main>

        {/* Confirmation Modal */}
        {showConfirmModal ? (
          <LabModal
            open={showConfirmModal}
            onClose={() => setShowConfirmModal(false)}
            title="Confirm Gift Event Creation"
          >
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#475569]">
                Are you sure you want to schedule and publish{' '}
                <strong className="text-[#0F172A]">"{eventName}"</strong>?
              </p>
              <div className="bg-[#F8FAFC] rounded-xl p-3 border border-[#E2E8F0] text-xs space-y-1.5 text-[#334155]">
                <div>
                  <strong>Scheduled Date:</strong> {eventDate} ({timezone})
                </div>
                <div>
                  <strong>Target:</strong>{' '}
                  {preference === 'all'
                    ? 'All Members'
                    : selectedUserIds.map((u) => `@${u}`).join(', ')}
                </div>
                <div>
                  <strong>Gifts:</strong>{' '}
                  {gifts.map((g) => `${g.giftName} (×${g.quantity})`).join(', ')}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCreate}
                  className="px-4 py-2 rounded-lg bg-[#36499B] text-white text-xs font-semibold hover:bg-[#2B397B]"
                >
                  Confirm & Schedule
                </button>
              </div>
            </div>
          </LabModal>
        ) : null}

        {/* Success Modal */}
        {showSuccessModal ? (
          <LabModal
            open={showSuccessModal}
            onClose={() => setShowSuccessModal(false)}
            title="Gift Event Created Successfully!"
          >
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">
                  Event Scheduled for {eventDate}
                </h3>
                <p className="text-xs text-[#64748B] mt-1 max-w-sm mx-auto">
                  "{eventName}" has been configured. Recipients will automatically receive a
                  notification and gift claim badge in their wallet.
                </p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowSuccessModal(false)}
                  className="w-full py-2.5 rounded-xl bg-[#36499B] text-white text-xs font-semibold hover:bg-[#2B397B]"
                >
                  Done
                </button>
              </div>
            </div>
          </LabModal>
        ) : null}
      </div>
    </ScalablyUIProvider>
  )
}
