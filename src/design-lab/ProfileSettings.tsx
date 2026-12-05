import React, { useEffect, useState } from 'react'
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

  if (!open) return null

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

  return (
    <div className="fixed inset-0 z-[11000] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/55"
        aria-label="Close"
        onClick={onClose}
      />
      <div
        className="relative w-full max-w-[360px] rounded-2xl bg-[#161B24] border border-white/10 text-white shadow-2xl overflow-hidden"
        role="dialog"
        aria-labelledby="lab-profile-title"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/8">
          <div className="flex items-center gap-2">
            <User className="w-3.5 h-3.5 text-[#A78BFA]" />
            <h2 id="lab-profile-title" className="text-[13px] font-semibold">
              {t({ en: 'Designer Profile', ja: 'デザイナープロフィール', vi: 'Hồ sơ Designer' })}
            </h2>
          </div>
          <button
            type="button"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white/45 hover:bg-white/8 hover:text-white"
            onClick={onClose}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-4 flex flex-col items-center gap-4">
          <div className="flex flex-col items-center gap-2">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-semibold shadow-lg transition-colors"
              style={{ background: `hsl(${hue} 62% 52%)` }}
            >
              {initials}
            </div>

            <button
              type="button"
              onClick={randomize}
              className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-white/15 bg-white/5 hover:bg-white/10 flex items-center gap-1.5 transition-colors cursor-pointer text-white/80 hover:text-white"
              title={t({
                en: 'Generate random name and avatar color',
                ja: 'ランダムな名前とアバター色を生成',
                vi: 'Tạo tên và màu avatar ngẫu nhiên'
              })}
            >
              <Dices className="w-3.5 h-3.5 text-[#A78BFA]" />
              <span>{t({ en: 'Randomize', ja: 'ランダム', vi: 'Ngẫu nhiên' })}</span>
            </button>
          </div>

          <label className="w-full">
            <span className="block text-[11px] text-white/45 mb-1.5">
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
              className="lab-chrome-input w-full h-9 rounded-lg px-3 text-[13px] outline-none"
            />
          </label>

          <div className="w-full">
            <span className="block text-[11px] text-white/45 mb-2">
              {t({ en: 'Avatar color', ja: 'アバターカラー', vi: 'Màu avatar' })}
            </span>
            <div className="flex flex-wrap gap-2">
              {AVATAR_HUES.map((h) => {
                const selected = hue === h
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHue(h)}
                    className="w-8 h-8 rounded-full relative transition scale-100 hover:scale-105"
                    style={{
                      background: `hsl(${h} 62% 52%)`,
                      boxShadow: selected ? '0 0 0 2px #161B24, 0 0 0 3.5px #A78BFA' : undefined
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

          <p className="text-[11px] text-white/35 text-center leading-relaxed">
            {t({
              en: 'Comments and activity will display this profile.',
              ja: 'コメントとアクティビティにこのプロフィールが表示されます。',
              vi: 'Bình luận và hoạt động sẽ hiển thị hồ sơ này.'
            })}
          </p>
        </div>

        <div className="flex justify-end gap-2 px-4 py-3 border-t border-white/8 bg-black/20">
          <button
            type="button"
            className="h-8 px-3 rounded-lg text-[12px] text-white/55 hover:bg-white/8"
            onClick={onClose}
          >
            {t({ en: 'Cancel', ja: 'キャンセル', vi: 'Huỷ' })}
          </button>
          <button
            type="button"
            className="h-8 px-3.5 rounded-lg text-[12px] font-medium bg-[#7C3AED] text-white hover:bg-[#6D28D9]"
            onClick={save}
          >
            {t({ en: 'Save', ja: '保存', vi: 'Lưu' })}
          </button>
        </div>
      </div>
    </div>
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
