import { useEffect, useRef, useState } from 'react'
import { copyText } from '../../lib/clipboard'
import { Icon } from './Icon'

type CopyState = 'idle' | 'copied' | 'error'

type CopyButtonProps = {
  text: string
  /** Accessible name, e.g. "Copy install commands". */
  label?: string
  /** Show a visible text label next to the icon. */
  showText?: boolean
  className?: string
}

const RESET_MS = 2000

export function CopyButton({ text, label = 'Copy to clipboard', showText = false, className }: CopyButtonProps) {
  const [state, setState] = useState<CopyState>('idle')
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function handleClick() {
    const ok = await copyText(text)
    setState(ok ? 'copied' : 'error')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState('idle'), RESET_MS)
  }

  const visible = state === 'copied' ? 'Copied' : state === 'error' ? 'Failed' : 'Copy'
  const announcement = state === 'copied' ? 'Copied to clipboard' : state === 'error' ? 'Copy failed' : ''

  return (
    <button
      type="button"
      className={['copy-btn', className].filter(Boolean).join(' ')}
      data-state={state}
      onClick={handleClick}
      aria-label={label}
      title={label}
    >
      <Icon name={state === 'copied' ? 'check' : 'copy'} size={16} />
      {showText && <span className="copy-btn-text">{visible}</span>}
      <span className="sr-only" role="status" aria-live="polite">
        {announcement}
      </span>
    </button>
  )
}
