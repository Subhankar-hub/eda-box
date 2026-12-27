import type { ReactNode } from 'react'
import { Icon } from './Icon'

type ExternalLinkProps = {
  href: string
  children: ReactNode
  className?: string
  showIcon?: boolean
}

export function ExternalLink({ href, children, className, showIcon = true }: ExternalLinkProps) {
  return (
    <a className={className} href={href} target="_blank" rel="noreferrer">
      {children}
      {showIcon && <Icon name="external" size={14} className="ext-icon" />}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}
