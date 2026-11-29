import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

const storageKey = 'financy-theme'

const storedTheme = (): Theme => {
  try {
    return localStorage.getItem(storageKey) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(storedTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(storageKey, theme)
    } catch {
      // The selected theme still works when browser storage is unavailable.
    }
  }, [theme])

  return { theme, setTheme }
}
