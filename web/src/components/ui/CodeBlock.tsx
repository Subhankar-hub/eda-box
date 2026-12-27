import { CopyButton } from './CopyButton'
import { highlight, type CodeLang } from './highlight'

type CodeBlockProps = {
  lines: readonly string[]
  lang?: CodeLang
  /** Show a "$" prompt before each line. Defaults to true for shell. */
  prompt?: boolean
  /** Label in the panel header, e.g. "Install". */
  title?: string
  copyLabel?: string
  /** Text to copy. Defaults to the lines joined by newlines. */
  copyText?: string
  className?: string
}

export function CodeBlock({
  lines,
  lang = 'shell',
  prompt,
  title,
  copyLabel,
  copyText,
  className,
}: CodeBlockProps) {
  const showPrompt = prompt ?? lang === 'shell'
  const text = copyText ?? lines.join('\n')
  return (
    <figure className={['code', className].filter(Boolean).join(' ')}>
      <figcaption className="code-head">
        <span className="code-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span className="code-title">{title ?? (lang === 'shell' ? 'bash' : lang)}</span>
        <CopyButton text={text} label={copyLabel ?? `Copy ${title ? title.toLowerCase() : 'code'}`} showText />
      </figcaption>
      {/* Scrollable region: focusable so keyboard users can scroll it. */}
      <pre className="code-body" tabIndex={0}>
        <code>
          {lines.map((line, i) => (
            <span className="code-line" key={i}>
              {showPrompt && (
                <span className="code-prompt" aria-hidden="true">
                  $
                </span>
              )}
              {highlight(line, lang)}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  )
}
