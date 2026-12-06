import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Dices, User, X } from 'lucide-react'
import { useLabLocale } from './labLocale'
import {
  AVATAR_HUES,
  DEFAULT_PROFILE,
  generateRandomProfile,
  initialsFromName,
  type LabProfile
} from './profile'

interface Props {
  open: boolean
  profile: LabProfile
  onClose: () => void
  onSave: (profile: LabProfile) => void
}

export function ProfileSettings({ open, profile, onClose, onSave }: Props) {
  const { t } = useLabLocale()
  const [name, setName] = useState(profile.name)
  const [hue, setHue] = useState(profile.hue)

  useEffect(() => {
    if (open) {
      setName(profile.name)
      setHue(profile.hue)
    }
  }, [open, profile])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open || typeof document === 'undefined') return null

  const initials = initialsFromName(name || 'You')

  const randomize = () => {
    const random = generateRandomProfile()
    setName(random.name)
    setHue(random.hue)
  }

  const save = () => {
    onSave({
      // Keep existing name if draft is empty — never persist the legacy "You" placeholder
      // (loadProfile treats "You" as one-time-migrate and would re-randomize).
      name: name.trim() || profile.name.trim() || DEFAULT_PROFILE.name,
      hue
    })
    onClose()
  }

  return createPortal(
    <div className="fixed inset-0 z-[11000] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-[2px] cursor-default"
        aria-label="Close"
        onClick={onClose}
      />
      <div
        className="relative w-full max-w-[380px] rounded-xl bg-white border border-[#E6E8EC] text-[#232323] shadow-[0_24px_48px_-12px_rgba(15,23,42,0.22)] overflow-hidden studio-screen-enter"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lab-profile-title"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#EEF1F5] bg-[#F8FAFF]">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-[#E1EAF8] text-[#36499B] flex items-center justify-center">
              <User className="w-3.5 h-3.5" strokeWidth={1.85} />
            </span>
            <h2 id="lab-profile-title" className="text-[13px] font-semibold text-[#232323]">
              {t({ en: 'Designer Profile', ja: 'デザイナープロフィール', vi: 'Hồ sơ Designer' })}
            </h2>
          </div>
          <button
            type="button"
            className="w-7 h-7 rounded-md flex items-center justify-center text-[#646D82] hover:bg-white hover:text-[#232323] border border-transparent hover:border-[#E6E8EC] transition-colors cursor-pointer"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.85} />
          </button>
        </div>

        <div className="p-5 flex flex-col items-center gap-4">
          <div className="flex flex-col items-center gap-2.5">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-semibold shadow-[0_8px_20px_-4px_rgba(15,23,42,0.25)] transition-colors ring-4 ring-[#F8FAFF]"
              style={{ background: `hsl(${hue} 65% 48%)` }}
            >
              {initials}
            </div>

            <button
              type="button"
              onClick={randomize}
              className="h-7 px-3 rounded-full text-[11px] font-medium border border-[#E6E8EC] bg-[#F8FAFF] hover:bg-white hover:border-[#36499B]/40 flex items-center gap-1.5 transition-colors cursor-pointer text-[#36499B]"
              title={t({
                en: 'Generate random name and avatar color',
                ja: 'ランダムな名前とアバター色を生成',
                vi: 'Tạo tên và màu avatar ngẫu nhiên'
              })}
            >
              <Dices className="w-3.5 h-3.5" strokeWidth={1.85} />
              <span>{t({ en: 'Randomize', ja: 'ランダム', vi: 'Ngẫu nhiên' })}</span>
            </button>
          </div>

          <label className="w-full">
            <span className="block text-[11px] font-medium text-[#646D82] mb-1.5">
              {t({ en: 'Display name', ja: '表示名', vi: 'Tên hiển thị' })}
            </span>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') save()
                if (e.key === 'Escape') onClose()
              }}
              maxLength={40}
              placeholder={t({ en: 'Your name', ja: 'あなたの名前', vi: 'Tên của bạn' })}
              className="w-full h-9 rounded-lg px-3 text-[13px] bg-white border border-[#D7DCE5] text-[#232323] placeholder:text-[#9CA3AF] outline-none focus:border-[#36499B] focus:ring-2 focus:ring-[#36499B]/15 transition"
            />
          </label>

          <div className="w-full">
            <span className="block text-[11px] font-medium text-[#646D82] mb-2">
              {t({ en: 'Avatar color', ja: 'アバターカラー', vi: 'Màu avatar' })}
            </span>
            <div className="flex flex-wrap gap-2.5">
              {AVATAR_HUES.map((h) => {
                const selected = hue === h
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHue(h)}
                    className="w-7 h-7 rounded-full relative transition-transform hover:scale-105 cursor-pointer"
                    style={{
                      background: `hsl(${h} 65% 48%)`,
                      boxShadow: selected ? '0 0 0 2px #FFFFFF, 0 0 0 4px #36499B' : undefined
                    }}
                    aria-label={`Color ${h}`}
                  >
                    {selected && (
                      <Check className="absolute inset-0 m-auto w-3.5 h-3.5 text-white drop-shadow" strokeWidth={3} />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <p className="text-[11px] text-[#777E90] text-center leading-relaxed">
            {t({
              en: 'Comments and activity will display this profile.',
              ja: 'コメントとアクティビティにこのプロフィールが表示されます。',
              vi: 'Bình luận và hoạt động sẽ hiển thị hồ sơ này.'
            })}
          </p>
        </div>

        <div className="flex justify-end gap-2 px-4 py-3 border-t border-[#EEF1F5] bg-[#F8FAFF]">
          <button
            type="button"
            className="h-8 px-3 rounded-lg text-[12px] font-medium text-[#646D82] hover:text-[#232323] hover:bg-white border border-transparent hover:border-[#E6E8EC] transition-colors cursor-pointer"
            onClick={onClose}
          >
            {t({ en: 'Cancel', ja: 'キャンセル', vi: 'Huỷ' })}
          </button>
          <button
            type="button"
            className="h-8 px-4 rounded-lg text-[12px] font-medium bg-[#36499B] text-white hover:bg-[#2E3E84] shadow-xs transition-colors cursor-pointer"
            onClick={save}
          >
            {t({ en: 'Save', ja: '保存', vi: 'Lưu' })}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

export function ProfileAvatarButton({
  profile,
  onClick
}: {
  profile: LabProfile
  onClick: () => void
}) {
  const initials = initialsFromName(profile.name)
  return (
    <button
      type="button"
      onClick={onClick}
      title={`Profile · ${profile.name}`}
      className="lab-chrome-tool shrink-0 flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full transition"
    >
      <span
        className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold text-white"
        style={{ background: `hsl(${profile.hue} 62% 52%)` }}
      >
        {initials}
      </span>
      <span
        className="text-[11px] max-w-[88px] truncate hidden sm:inline"
        style={{ color: 'var(--chrome-text-2)' }}
      >
        {profile.name}
      </span>
    </button>
  )
}
