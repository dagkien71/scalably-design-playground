export type LabChromeTheme = 'light' | 'dark'

const KEY = 'scalably-lab-chrome-theme'

export function loadLabTheme(): LabChromeTheme {
  try {
    const v = localStorage.getItem(KEY)
    if (v === 'light' || v === 'dark') return v
  } catch {
    /* ignore */
  }
  return 'light'
}

export function saveLabTheme(theme: LabChromeTheme) {
  localStorage.setItem(KEY, theme)
}
