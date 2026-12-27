// Light/dark theme. The initial theme is set before first paint by an inline
// script in index.html (stored choice, else the system setting). Keep the
// storage key and colors in sync with that script.
export type Theme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'eda-theme'

const THEME_COLOR: Record<Theme, string> = { dark: '#0a0c13', light: '#fbfaf6' }

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export function storedTheme(): Theme | null {
  try {
    const t = window.localStorage.getItem(THEME_STORAGE_KEY)
    return t === 'light' || t === 'dark' ? t : null
  } catch {
    return null
  }
}

export function systemTheme(): Theme {
  if (typeof window.matchMedia !== 'function') return 'dark'
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export function applyTheme(theme: Theme, persist: boolean) {
  const root = document.documentElement
  // Switch without animating every color transition on the page.
  root.setAttribute('data-theme-switching', '')
  root.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme])
  if (persist) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Storage blocked: the choice lasts for this page view only.
    }
  }
  window.requestAnimationFrame(() => root.removeAttribute('data-theme-switching'))
}
