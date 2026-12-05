import React, { createContext, useContext, useEffect, useState } from 'react'

export type LabLocale = 'ja' | 'en' | 'vi'

export interface LabLocaleContextValue {
  locale: LabLocale
  setLocale: (l: LabLocale) => void
  t: <T>(dict: { ja: T; en: T; vi?: T }) => T
  isJapanese: boolean
  isEnglish: boolean
  isVietnamese: boolean
}

const STORAGE_KEY = 'scalably-lab-locale-v1'
const LOCALE_EVENT = 'scalably-lab-locale-changed'

export function loadLabLocale(): LabLocale {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === 'en' || raw === 'ja' || raw === 'vi') return raw
  } catch {
    /* ignore */
  }
  // Match Lab chrome (Board / Focus / Brief / Inspector): English by default.
  // JA & VI remain available via the profile language toggle.
  return 'en'
}

export function saveLabLocale(locale: LabLocale) {
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    /* ignore */
  }
}

const LabLocaleContext = createContext<LabLocaleContextValue>({
  locale: 'en',
  setLocale: () => {},
  t: (dict) => dict.en,
  isJapanese: false,
  isEnglish: true,
  isVietnamese: false
})

export function LabLocaleProvider({
  children
}: {
  children: React.ReactNode
}) {
  const [locale, setLocaleState] = useState<LabLocale>(() => loadLabLocale())

  const setLocale = (next: LabLocale) => {
    setLocaleState(next)
    saveLabLocale(next)
    window.dispatchEvent(new CustomEvent(LOCALE_EVENT, { detail: next }))
  }

  useEffect(() => {
    const onSync = (e: Event) => {
      const next = (e as CustomEvent<LabLocale>).detail
      if (next && (next === 'en' || next === 'ja' || next === 'vi')) {
        setLocaleState(next)
      }
    }
    window.addEventListener(LOCALE_EVENT, onSync)
    return () => window.removeEventListener(LOCALE_EVENT, onSync)
  }, [])

  const t = <T,>(dict: { ja: T; en: T; vi?: T }): T => {
    return dict[locale] ?? dict.en
  }

  return (
    <LabLocaleContext.Provider
      value={{
        locale,
        setLocale,
        t,
        isJapanese: locale === 'ja',
        isEnglish: locale === 'en',
        isVietnamese: locale === 'vi'
      }}
    >
      {children}
    </LabLocaleContext.Provider>
  )
}

export function useLabLocale(): LabLocaleContextValue {
  return useContext(LabLocaleContext)
}
