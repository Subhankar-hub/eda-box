import type { ReactNode } from 'react'

type SectionProps = {
  id: string
  /** Header nav item this section belongs to. Empty string: none. */
  nav?: string
  index?: string
  eyebrow: string
  title: ReactNode
  lede?: ReactNode
  className?: string
  children: ReactNode
}

export function Section({ id, nav, index, eyebrow, title, lede, className, children }: SectionProps) {
  const titleId = `${id}-title`
  return (
    <section
      id={id}
      data-nav={nav ?? id}
      className={['section', className].filter(Boolean).join(' ')}
      aria-labelledby={titleId}
    >
      <div className="container">
        <header className="section-head">
          <p className="eyebrow">
            {index && <span className="eyebrow-index">{index}</span>}
            {eyebrow}
          </p>
          <h2 id={titleId}>{title}</h2>
          {lede && <p className="section-lede">{lede}</p>}
        </header>
        {children}
      </div>
    </section>
  )
}
