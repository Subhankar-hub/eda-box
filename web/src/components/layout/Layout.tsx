import type { MouseEvent, ReactNode } from 'react'
import { useHashScroll } from '../../hooks/useHashScroll'
import { Footer } from './Footer'
import { SiteHeader } from './SiteHeader'

function skipToMain(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault()
  const main = document.getElementById('main')
  main?.focus()
  main?.scrollIntoView?.()
}

export function Layout({ children }: { children: ReactNode }) {
  useHashScroll()
  return (
    <>
      <a className="skip-link" href="#main" onClick={skipToMain}>
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </>
  )
}
