import { fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderAt } from '../../test/render'

describe('SiteHeader', () => {
  it('has the brand, section links, docs and GitHub', () => {
    renderAt('/')
    const nav = screen.getByRole('navigation', { name: 'Main' })
    const labels = within(nav)
      .getAllByRole('link')
      .map((a) => a.textContent?.replace('(opens in a new tab)', '').trim())
    expect(labels).toEqual(['Overview', 'Features', 'Toolchain', 'PDKs', 'Documentation', 'GitHub'])
    expect(screen.getAllByRole('link', { name: 'EDA-Box home' }).length).toBeGreaterThan(0)
  })

  it('links sections to the home page hash, so they work from /cookbook', () => {
    renderAt('/cookbook')
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { name: 'Features' }).getAttribute('href')).toBe('/#features')
    expect(within(nav).getByRole('link', { name: 'PDKs' }).getAttribute('href')).toBe('/#pdks')
  })

  it('marks Documentation as the current page on /cookbook', () => {
    renderAt('/cookbook')
    const nav = screen.getByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { name: 'Documentation' }).getAttribute('aria-current')).toBe('page')
  })

  it('opens and closes the mobile menu, including with Escape', () => {
    renderAt('/')
    const toggle = screen.getByRole('button', { name: 'Open menu' })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')

    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('button', { name: 'Close menu' })).toBe(toggle)

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(toggle)

    fireEvent.click(toggle)
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Features' }))
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
  })

  it('opens GitHub in a new tab safely', () => {
    renderAt('/')
    const gh = within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: /GitHub/ })
    expect(gh.getAttribute('href')).toBe('https://github.com/Subhankar-hub/eda-box')
    expect(gh.getAttribute('target')).toBe('_blank')
    expect(gh.getAttribute('rel')).toContain('noreferrer')
  })
})
