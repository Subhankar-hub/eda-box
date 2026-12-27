import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { NAV_SECTIONS, REPO_URL } from '../../content/site'
import { useActiveMarker } from '../../hooks/useActiveMarker'
import { Icon } from '../ui/Icon'
import { ThemeToggle } from './ThemeToggle'

export function SiteHeader() {
  const { pathname } = useLocation()
  const onHome = pathname === '/'
  const active = useActiveMarker('data-nav', onHome)
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)

  // Esc closes the mobile menu and returns focus to the toggle.
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const close = () => setOpen(false)

  return (
    <header className="site-header" data-open={open}>
      <div className="container header-inner">
        <Link to="/" className="brand" onClick={close} aria-label="EDA-Box home">
          <span className="brand-mark" aria-hidden="true">
            <Icon name="cube" size={22} />
          </span>
          <span className="brand-name">
            EDA<span className="brand-dash">-</span>Box
          </span>
        </Link>

        <button
          ref={toggleRef}
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <Icon name={open ? 'x' : 'menu'} size={22} />
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>

        <nav id="site-nav" className="site-nav" aria-label="Main">
          <ul className="nav-list">
            {NAV_SECTIONS.map((item) => (
              <li key={item.id}>
                <Link
                  to={{ pathname: '/', hash: `#${item.id}` }}
                  className="nav-link"
                  aria-current={onHome && active === item.id ? 'location' : undefined}
                  onClick={close}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <NavLink to="/cookbook" className="nav-link" onClick={close}>
                Documentation
              </NavLink>
            </li>
          </ul>
          <a className="btn btn-ghost btn-sm nav-github" href={REPO_URL} target="_blank" rel="noreferrer">
            <Icon name="github" size={16} />
            GitHub
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </nav>

        <ThemeToggle />
      </div>
    </header>
  )
}
