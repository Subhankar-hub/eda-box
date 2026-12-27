import type { ReactNode } from 'react'

// Renders a short string with `code`, **bold** and [label](https://url) marks.
// Keeps content files plain data instead of JSX.
const TOKEN = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g

export function RichText({ text }: { text: string }) {
  const parts = text.split(TOKEN)
  const out: ReactNode[] = parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 1) {
      const code = part.slice(1, -1)
      // Short snippets such as `eda-state` should not break at a hyphen.
      return (
        <code key={i} className={code.length <= 24 ? 'nowrap' : undefined}>
          {code}
        </code>
      )
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 3) {
      return <strong key={i}>{part.slice(2, -2)}</strong>
    }
    const link = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(part)
    if (link) {
      return (
        <a key={i} href={link[2]} target="_blank" rel="noreferrer">
          {link[1]}
        </a>
      )
    }
    return part
  })
  return <>{out}</>
}
