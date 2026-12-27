import { useEffect, useState } from 'react'

// Returns the value of `attr` on the last marked element whose top has passed
// a line 35% down the viewport. Used to highlight the header nav item
// (data-nav) and the docs sidebar entry (data-doc) for the section in view.
export function useActiveMarker(attr: 'data-nav' | 'data-doc', enabled = true): string | null {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) return
    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight * 0.35
      let current: string | null = null
      for (const el of document.querySelectorAll<HTMLElement>(`[${attr}]`)) {
        if (el.getBoundingClientRect().top <= line) current = el.getAttribute(attr)
      }
      // At the very bottom the last section may never reach the line.
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      if (atBottom) {
        const all = document.querySelectorAll<HTMLElement>(`[${attr}]`)
        const last = all[all.length - 1]
        if (last) current = last.getAttribute(attr)
      }
      setActive(current ? current : null)
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [attr, enabled])

  return enabled ? active : null
}
