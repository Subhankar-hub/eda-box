import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CodeBlock } from './CodeBlock'
import { CopyButton } from './CopyButton'

function mockClipboard(writeText: (t: string) => Promise<void>) {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
}

describe('CopyButton', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true })
  })

  it('copies the exact text and announces success', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    mockClipboard(writeText)
    render(<CopyButton text="eda --doctor" label="Copy: eda --doctor" showText />)

    const button = screen.getByRole('button', { name: 'Copy: eda --doctor' })
    await act(async () => {
      fireEvent.click(button)
    })

    expect(writeText).toHaveBeenCalledWith('eda --doctor')
    expect(button.getAttribute('data-state')).toBe('copied')
    expect(button.textContent).toContain('Copied')
    expect(screen.getByRole('status').textContent).toBe('Copied to clipboard')

    act(() => {
      vi.advanceTimersByTime(2100)
    })
    expect(button.getAttribute('data-state')).toBe('idle')
    expect(screen.getByRole('status').textContent).toBe('')
  })

  it('falls back to execCommand when the Clipboard API is missing', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true })
    const exec = vi.fn().mockReturnValue(true)
    Object.defineProperty(document, 'execCommand', { value: exec, configurable: true })
    render(<CopyButton text="eda" />)

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy to clipboard' }))
    })
    expect(exec).toHaveBeenCalledWith('copy')
    expect(screen.getByRole('button').getAttribute('data-state')).toBe('copied')
  })

  it('reports failure without throwing', async () => {
    mockClipboard(vi.fn().mockRejectedValue(new Error('denied')))
    Object.defineProperty(document, 'execCommand', { value: () => false, configurable: true })
    render(<CopyButton text="eda" />)

    await act(async () => {
      fireEvent.click(screen.getByRole('button'))
    })
    expect(screen.getByRole('button').getAttribute('data-state')).toBe('error')
    expect(screen.getByRole('status').textContent).toBe('Copy failed')
  })
})

describe('CodeBlock', () => {
  afterEach(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true })
  })

  it('copies the lines without the $ prompt', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    mockClipboard(writeText)
    render(<CodeBlock title="Install" lines={['cd eda-box', './install.sh']} copyLabel="Copy install commands" />)

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy install commands' }))
    })
    expect(writeText).toHaveBeenCalledWith('cd eda-box\n./install.sh')
  })

  it('makes the scrollable code region keyboard focusable', () => {
    const { container } = render(<CodeBlock lines={['eda']} />)
    expect(container.querySelector('pre')?.getAttribute('tabindex')).toBe('0')
  })
})
