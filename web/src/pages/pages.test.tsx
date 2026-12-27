import { fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { STAGES } from '../content/workflow'
import { renderAt } from '../test/render'

describe('routes', () => {
  it('renders the home page at /', () => {
    renderAt('/')
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'Your Open-Source Chip Design Environment. One Command Away.',
    )
  })

  it('renders the Cookbook at /cookbook', () => {
    renderAt('/cookbook')
    expect(screen.getByRole('heading', { level: 1, name: 'Cookbook' })).toBeTruthy()
  })

  it('shows a not-found page for unknown paths', () => {
    renderAt('/nope')
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeTruthy()
  })

  it('has a skip link to the main content', () => {
    renderAt('/')
    expect(screen.getByRole('link', { name: 'Skip to content' }).getAttribute('href')).toBe('#main')
    expect(document.getElementById('main')).toBeTruthy()
  })
})

describe('home page', () => {
  it('has every section the header links to', () => {
    renderAt('/')
    for (const id of ['overview', 'features', 'toolchain', 'pdks', 'get-started', 'platforms']) {
      expect(document.getElementById(id), id).toBeTruthy()
    }
  })

  it('points Get Started at the install section', () => {
    renderAt('/')
    expect(screen.getByRole('link', { name: /Get Started/ }).getAttribute('href')).toBe('/#get-started')
  })

  it('marks OpenRAM as planned, and only in the roadmap', () => {
    renderAt('/')
    const roadmap = document.getElementById('roadmap')!
    expect(within(roadmap).getByText('Planned · not implemented')).toBeTruthy()
    expect(within(roadmap).getByRole('heading', { name: 'OpenRAM support' })).toBeTruthy()
    const outside = document.body.textContent!.replace(roadmap.textContent!, '')
    expect(outside).not.toMatch(/OpenRAM/)
  })

  it('says native Windows is not supported', () => {
    renderAt('/')
    expect(document.getElementById('platforms')!.textContent).toContain('Native Windows outside WSL2 is not supported.')
  })

  it('keeps container images separate from PDK families', () => {
    renderAt('/')
    const pdks = document.getElementById('pdks')!
    const table = within(pdks).getByRole('region', { name: 'Container images' })
    expect(table.textContent).toContain('eda:librelane')
    expect(table.textContent).toContain('ghcr.io/librelane/librelane:3.1.1')
    expect(table.textContent).not.toContain('sky130')
  })
})

describe('workflow diagram', () => {
  it('lists the stages in RTL-to-GDS order', () => {
    renderAt('/')
    const list = screen.getByRole('list', { name: 'RTL-to-GDS stages' })
    const names = within(list)
      .getAllByRole('button')
      .map((b) => b.querySelector('.flow-name')?.textContent)
    expect(names).toEqual([
      'RTL Design',
      'Synthesis',
      'Floorplanning',
      'Placement',
      'CTS',
      'Routing',
      'DRC/LVS',
      'GDSII',
    ])
    expect(STAGES.map((s) => s.name)).toEqual(names)
  })

  it('shows the selected stage and its tools', () => {
    renderAt('/')
    const list = screen.getByRole('list', { name: 'RTL-to-GDS stages' })
    const signoff = within(list).getByRole('button', { name: /DRC\/LVS/ })
    fireEvent.click(signoff)
    expect(signoff.getAttribute('aria-pressed')).toBe('true')
    const tools = screen.getByRole('list', { name: 'Tools for DRC/LVS' })
    expect(within(tools).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Magic', 'KLayout', 'Netgen'])
  })
})

describe('cookbook', () => {
  it('has a sidebar link for every section, pointing at an existing anchor', () => {
    renderAt('/cookbook')
    const nav = screen.getByRole('navigation', { name: 'Cookbook sections' })
    const links = within(nav).getAllByRole('link')
    expect(links.length).toBeGreaterThan(8)
    for (const a of links) {
      const id = a.getAttribute('href')!.split('#')[1]
      expect(document.getElementById(id), id).toBeTruthy()
    }
  })
})
