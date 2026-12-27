import { useCallback, useEffect, useState } from 'react'
import { applyTheme, currentTheme, storedTheme, type Theme } from '../lib/theme'

export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(() => currentTheme())

  // Follow the system setting until the visitor picks a theme.
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const query = window.matchMedia('(prefers-color-scheme: light)')
    const onChange = () => {
      if (storedTheme()) return
      const next: Theme = query.matches ? 'light' : 'dark'
      applyTheme(next, false)
      setTheme(next)
    }
    query.addEventListener?.('change', onChange)
    return () => query.removeEventListener?.('change', onChange)
  }, [])

  const toggle = useCallback(() => {
    const next: Theme = currentTheme() === 'light' ? 'dark' : 'light'
    applyTheme(next, true)
    setTheme(next)
  }, [])

  return [theme, toggle]
}
