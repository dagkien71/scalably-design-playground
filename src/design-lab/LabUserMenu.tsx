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

  return (
    <div ref={menuRef} className="relative shrink-0 select-none">
      {/* Compact Unified Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`h-7 pl-1 pr-1.5 rounded-full flex items-center gap-1.5 transition-all cursor-pointer ${
          open
            ? 'ring-2 ring-[#8B5CF6]/20 bg-black/5 dark:bg-white/10'
            : 'hover:bg-slate-100 dark:hover:bg-slate-800'
        }`}
        style={{
          color: 'var(--chrome-text)'
        }}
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
          className={`w-3 h-3 text-[var(--chrome-text-3)] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Unified Dropdown Menu (100% Solid Opaque Background, High Z-Index) */}
      {open && (
        <div
          className="absolute right-0 top-full mt-1.5 w-68 rounded-xl border shadow-2xl z-[99999] p-2 flex flex-col gap-1.5 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 transition-all animate-in fade-in slide-in-from-top-1 duration-150 text-xs select-none"
          style={{
            backgroundColor: chromeTheme === 'light' ? '#ffffff' : '#10141c',
            borderColor: 'var(--chrome-border)',
            color: 'var(--chrome-text)'
          }}
        >
          {/* User Profile Header & Edit */}
          <div
            className="p-2 rounded-lg flex items-center justify-between"
            style={{ backgroundColor: 'var(--chrome-bg)' }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold text-white shrink-0 shadow-xs"
                style={{ background: `hsl(${profile.hue} 65% 48%)` }}
              >
                {initials}
              </span>
              <div className="min-w-0">
                <span className="block font-semibold text-[12px] truncate">
                  {profile.name}
                </span>
                <span className="block text-[10px] text-[var(--chrome-text-3)] truncate">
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
              className="p-1 rounded-md text-[var(--chrome-text-2)] hover:text-[var(--chrome-text)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
              title={
                locale === 'ja'
                  ? 'プロフィール・アバターを編集'
                  : locale === 'vi'
                    ? 'Chỉnh sửa hồ sơ & ảnh đại diện'
                    : 'Edit profile & avatar'
              }
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="my-0.5 border-t border-[var(--chrome-border)]" />

          {/* Language Switcher Row */}
          <div className="px-2 py-1.5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[var(--chrome-text)]">
              <Globe className="w-3.5 h-3.5 text-[#36499B]" />
              <span className="font-medium text-[11px]">
                {locale === 'ja' ? '言語' : locale === 'vi' ? 'Ngôn ngữ' : 'Language'}
              </span>
            </div>

            {/* JA / EN / VI Segmented Toggle */}
            <div
              className="flex items-center p-0.5 rounded-lg border"
              style={{
                backgroundColor: 'var(--chrome-bg)',
                borderColor: 'var(--chrome-border)'
              }}
            >
              {(['ja', 'en', 'vi'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLocale(lang)}
                  className={`h-6 px-2 rounded-md text-[10px] font-semibold transition-all cursor-pointer uppercase ${
                    locale === lang
                      ? 'bg-[#36499B] text-white shadow-2xs'
                      : 'text-[var(--chrome-text-3)] hover:text-[var(--chrome-text)]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div className="my-0.5 border-t border-[var(--chrome-border)]" />

          {/* Theme Switcher Row */}
          <div className="px-2 py-1.5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[var(--chrome-text)]">
              {chromeTheme === 'light' ? (
                <Sun className="w-3.5 h-3.5 text-amber-500" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-indigo-400" />
              )}
              <span className="font-medium text-[11px]">
                {locale === 'ja' ? 'テーマ' : locale === 'vi' ? 'Giao diện' : 'Theme'}
              </span>
            </div>

            {/* Dark / Light Toggle Button */}
            <button
              type="button"
              onClick={toggleChromeTheme}
              className="h-6 px-2 rounded-lg border text-[10px] font-medium flex items-center gap-1.5 transition-all cursor-pointer hover:bg-black/5 dark:hover:bg-white/5"
              style={{
                backgroundColor: 'var(--chrome-bg)',
                borderColor: 'var(--chrome-border)',
                color: 'var(--chrome-text)'
              }}
            >
              {chromeTheme === 'light' ? (
                <>
                  <Sun className="w-3 h-3 text-amber-500" />
                  <span>{locale === 'ja' ? 'ライト' : locale === 'vi' ? 'Sáng' : 'Light'}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3 h-3 text-indigo-400" />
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
