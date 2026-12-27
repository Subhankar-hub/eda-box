import type { ReactNode } from 'react'

export type CodeLang = 'shell' | 'yaml' | 'text'

const OPERATORS = new Set(['|', '&&', '||', ';'])

// Small, dependency-free highlighter for the shell and YAML snippets on this
// site. It marks commands, flags, strings, operators and comments.
function highlightShell(line: string): ReactNode[] {
  const out: ReactNode[] = []
  let i = 0
  let key = 0
  let expectCommand = true
  while (i < line.length) {
    const ch = line[i]
    if (ch === ' ') {
      let j = i
      while (j < line.length && line[j] === ' ') j++
      out.push(line.slice(i, j))
      i = j
      continue
    }
    if (ch === '#') {
      out.push(
        <span className="tok-comment" key={key++}>
          {line.slice(i)}
        </span>,
      )
      break
    }
    if (ch === "'" || ch === '"') {
      const close = line.indexOf(ch, i + 1)
      const end = close === -1 ? line.length : close + 1
      out.push(
        <span className="tok-str" key={key++}>
          {line.slice(i, end)}
        </span>,
      )
      i = end
      expectCommand = false
      continue
    }
    let j = i
    while (j < line.length && line[j] !== ' ') j++
    const word = line.slice(i, j)
    if (OPERATORS.has(word)) {
      out.push(
        <span className="tok-op" key={key++}>
          {word}
        </span>,
      )
      expectCommand = true
    } else if (expectCommand && !word.includes('=')) {
      out.push(
        <span className="tok-cmd" key={key++}>
          {word}
        </span>,
      )
      expectCommand = false
    } else if (word.startsWith('-')) {
      out.push(
        <span className="tok-flag" key={key++}>
          {word}
        </span>,
      )
    } else if (/^[A-Z_][A-Z0-9_]*=/.test(word)) {
      out.push(
        <span className="tok-var" key={key++}>
          {word}
        </span>,
      )
    } else {
      out.push(word)
    }
    i = j
  }
  return out
}

function highlightYaml(line: string): ReactNode[] {
  const m = /^(\s*)([A-Za-z_][\w.-]*)(:)(.*)$/.exec(line)
  if (!m) return [line]
  return [
    m[1],
    <span className="tok-key" key="k">
      {m[2]}
    </span>,
    m[3],
    <span className="tok-str" key="v">
      {m[4]}
    </span>,
  ]
}

export function highlight(line: string, lang: CodeLang): ReactNode[] {
  if (lang === 'shell') return highlightShell(line)
  if (lang === 'yaml') return highlightYaml(line)
  return [line]
}
