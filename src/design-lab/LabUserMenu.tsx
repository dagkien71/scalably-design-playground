import React, { useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  Globe,
  Moon,
  Sun,
  User,
  Settings,
  Check
} from 'lucide-react'
import type { LabProfile } from './profile'
import { initialsFromName } from './profile'
import type { LabLocale } from './labLocale'
import type { LabChromeTheme } from './labTheme'

interface Props {
  profile: LabProfile
  locale: LabLocale
  setLocale: (locale: LabLocale) => void
  chromeTheme: LabChromeTheme
  toggleChromeTheme: () => void
  onOpenProfile: () => void
}

export function LabUserMenu({
  profile,
  locale,
  setLocale,
  chromeTheme,
  toggleChromeTheme,
  onOpenProfile
}: Props) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const initials = initialsFromName(profile.name || 'You')

  // Close when clicking outside
  useEffect(() => {
    if (!open) return
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const isDark = chromeTheme === 'dark'

  return (
    <div ref={menuRef} className="relative shrink-0 select-none">
      {/* Compact Unified Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`h-8 pl-1.5 pr-3 rounded-full border flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${
          open
            ? 'ring-2 ring-[#36499B]/20 border-[#36499B]/45 bg-[#F8FAFF] text-[#232323]'
            : 'bg-white border-[#E2E8F0] text-[#232323] hover:border-[#36499B]/40 hover:bg-[#F8FAFF]'
        }`}
        title="User profile, Language & Theme"
      >
        <span
          className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-semibold text-white shrink-0 shadow-2xs"
          style={{ background: `hsl(${profile.hue} 65% 48%)` }}
        >
          {initials}
        </span>
        <span className="text-[11px] font-medium max-w-[110px] truncate">
          {profile.name}
        </span>
        <ChevronDown
          className={`w-3 h-3 text-[#646D82] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Unified Dropdown Menu (Crisp Scalably Light/Dark Tokens, Zero Undefined Chrome Vars) */}
      {open && (
        <div
          className={`absolute right-0 top-full mt-1.5 w-[276px] rounded-xl border p-2 flex flex-col gap-1 z-[99999] text-xs select-none shadow-[0_14px_34px_-8px_rgba(15,23,42,0.16)] transition-all ${
            isDark
              ? 'bg-[#161B24] border-white/10 text-white'
              : 'bg-white border-[#E6E8EC] text-[#232323]'
          }`}
        >
          {/* User Profile Header & Edit */}
          <div
            className={`p-2 rounded-lg border flex items-center justify-between gap-2 ${
              isDark
                ? 'bg-white/5 border-white/10'
                : 'bg-[#F8FAFF] border-[#EEF1F5]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-semibold text-white shrink-0 shadow-xs"
                style={{ background: `hsl(${profile.hue} 65% 48%)` }}
              >
                {initials}
              </span>
              <div className="min-w-0">
                <span className="block font-semibold text-[12px] truncate leading-tight">
                  {profile.name}
                </span>
                <span
                  className={`block text-[10.5px] truncate mt-0.5 ${
                    isDark ? 'text-white/50' : 'text-[#646D82]'
                  }`}
                >
                  {locale === 'ja'
                    ? 'コミュニティデザイナー'
                    : locale === 'vi'
                      ? 'Nhà thiết kế Cộng đồng'
                      : 'Community Designer'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setOpen(false)
                onOpenProfile()
              }}
              className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                isDark
                  ? 'text-white/60 hover:text-white hover:bg-white/10'
                  : 'text-[#646D82] hover:text-[#36499B] hover:bg-white border border-transparent hover:border-[#E6E8EC]'
              }`}
              title={
                locale === 'ja'
                  ? 'プロフィール・アバターを編集'
                  : locale === 'vi'
                    ? 'Chỉnh sửa hồ sơ & ảnh đại diện'
                    : 'Edit profile & avatar'
              }
            >
              <Settings className="w-3.5 h-3.5" strokeWidth={1.85} />
            </button>
          </div>

          <div className={`my-0.5 border-t ${isDark ? 'border-white/10' : 'border-[#F0F2F6]'}`} />

          {/* Language Switcher Row */}
          <div className="px-2 py-1.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Globe className="w-3.5 h-3.5 text-[#36499B] shrink-0" strokeWidth={1.85} />
              <span className="font-medium text-[11.5px] whitespace-nowrap">
                {locale === 'ja' ? '言語' : locale === 'vi' ? 'Ngôn ngữ' : 'Language'}
              </span>
            </div>

            {/* JA / EN / VI Segmented Toggle */}
            <div
              className={`flex items-center p-[2px] rounded-full border shrink-0 ${
                isDark
                  ? 'bg-white/5 border-white/10'
                  : 'bg-[#F1F5FB] border-[#E2E8F0]'
              }`}
            >
              {(['ja', 'en', 'vi'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLocale(lang)}
                  className={`h-6 px-2.5 rounded-full text-[10.5px] font-medium transition-colors cursor-pointer uppercase ${
                    locale === lang
                      ? 'bg-[#36499B] text-white shadow-2xs'
                      : isDark
                        ? 'text-white/60 hover:text-white'
                        : 'text-[#646D82] hover:text-[#232323]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div className={`my-0.5 border-t ${isDark ? 'border-white/10' : 'border-[#F0F2F6]'}`} />

          {/* Theme Switcher Row */}
          <div className="px-2 py-1.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              {chromeTheme === 'light' ? (
                <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" strokeWidth={1.85} />
              ) : (
                <Moon className="w-3.5 h-3.5 text-indigo-400 shrink-0" strokeWidth={1.85} />
              )}
              <span className="font-medium text-[11.5px] whitespace-nowrap">
                {locale === 'ja' ? 'テーマ' : locale === 'vi' ? 'Giao diện' : 'Theme'}
              </span>
            </div>

            {/* Dark / Light Toggle Button */}
            <button
              type="button"
              onClick={toggleChromeTheme}
              className={`h-7 px-2.5 rounded-lg border text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                isDark
                  ? 'bg-white/5 border-white/15 text-white hover:bg-white/10'
                  : 'bg-[#F8FAFF] border-[#E6E8EC] text-[#232323] hover:border-[#36499B]/40 hover:bg-white'
              }`}
            >
              {chromeTheme === 'light' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-500" strokeWidth={1.85} />
                  <span>{locale === 'ja' ? 'ライト' : locale === 'vi' ? 'Sáng' : 'Light'}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-400" strokeWidth={1.85} />
                  <span>{locale === 'ja' ? 'ダーク' : locale === 'vi' ? 'Tối' : 'Dark'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
