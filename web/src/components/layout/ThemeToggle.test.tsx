import { fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { THEME_STORAGE_KEY } from '../../lib/theme'
import { renderAt } from '../../test/render'

describe('ThemeToggle', () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.dataset.theme = 'dark'
  })
  afterEach(() => {
    window.localStorage.clear()
    delete document.documentElement.dataset.theme
  })

  it('switches between dark and light and remembers the choice', () => {
    renderAt('/')
    const toLight = screen.getByRole('button', { name: 'Switch to light theme' })
    fireEvent.click(toLight)

    expect(document.documentElement.dataset.theme).toBe('light')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
    expect(toLight.getAttribute('aria-label')).toBe('Switch to dark theme')

    fireEvent.click(toLight)
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  })

  it('starts from the theme already set on the page', () => {
    document.documentElement.dataset.theme = 'light'
    renderAt('/cookbook')
    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeTruthy()
  })
})
