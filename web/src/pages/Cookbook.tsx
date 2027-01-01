import { useEffect, useMemo, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CodeBlock } from '../components/ui/CodeBlock'
import { Icon } from '../components/ui/Icon'
import { RichText } from '../components/ui/RichText'
import { DOC_SECTIONS, type DocBlock, type DocSection } from '../content/docs'
import { useActiveMarker } from '../hooks/useActiveMarker'

function Block({ block, sectionTitle }: { block: DocBlock; sectionTitle: string }) {
  switch (block.kind) {
    case 'p':
      return (
        <p>
          <RichText text={block.text} />
        </p>
      )
    case 'h3':
      return <h3>{block.text}</h3>
    case 'note':
      return (
        <p className={`doc-note doc-note-${block.tone ?? 'info'}`}>
          <Icon name={block.tone === 'warn' ? 'alert' : 'info'} size={18} />
          <span>
            <RichText text={block.text} />
          </span>
        </p>
      )
    case 'code':
      return (
        <CodeBlock
          lines={block.lines}
          lang={block.lang ?? 'shell'}
          prompt={block.prompt}
          title={block.title ?? sectionTitle}
          copyLabel={`Copy ${(block.title ?? sectionTitle).toLowerCase()} commands`}
        />
      )
    case 'table':
      return (
        <div className="table-wrap" tabIndex={0} role="region" aria-label={sectionTitle}>
          <table className="data-table">
            <thead>
              <tr>
                {block.head.map((h) => (
                  <th scope="col" key={h}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row.join('|')}>
                  {row.map((cell, i) => (
                    <td key={i}>
                      <RichText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'list': {
      const items = block.items.map((item) => (
        <li key={item}>
          <RichText text={item} />
        </li>
      ))
      return block.ordered ? <ol className="doc-list">{items}</ol> : <ul className="doc-list">{items}</ul>
    }
  }
}

function groupSections(sections: readonly DocSection[]) {
  const groups: { name: string; sections: DocSection[] }[] = []
  for (const s of sections) {
    const last = groups[groups.length - 1]
    if (last && last.name === s.group) last.sections.push(s)
    else groups.push({ name: s.group, sections: [s] })
  }
  return groups
}

export default function Cookbook() {
  const active = useActiveMarker('data-doc')
  const groups = useMemo(() => groupSections(DOC_SECTIONS), [])
  const { hash } = useLocation()
  const menuRef = useRef<HTMLDetailsElement>(null)

  // Close the mobile "On this page" menu after a jump.
  useEffect(() => {
    if (menuRef.current) menuRef.current.open = false
  }, [hash])

  const toc = (
    <ul className="toc">
      {groups.map((g) => (
        <li key={g.name}>
          <span className="toc-group">{g.name}</span>
          <ul>
            {g.sections.map((s) => (
              <li key={s.id}>
                <Link
                  to={{ pathname: '/cookbook', hash: `#${s.id}` }}
                  className="toc-link"
                  aria-current={active === s.id ? 'location' : undefined}
                >
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  )

  return (
    <div className="docs">
      <div className="docs-hero">
        <div className="container">
          <p className="eyebrow">
            <Icon name="book" size={16} />
            Documentation
          </p>
          <h1>Cookbook</h1>
          <p className="section-lede">
            Commands for the tools in the <code>eda:librelane</code> image. Every command runs through <code>eda</code>,
            in the container, at <code>/work</code>, which is your current project (<code>~/Projects/&lt;project_dir&gt;</code>).
          </p>
        </div>
      </div>

      <div className="container docs-grid">
        <aside className="docs-aside">
          <nav className="docs-nav docs-nav-desktop" aria-label="Cookbook sections">
            <p className="docs-nav-title">On this page</p>
            {toc}
          </nav>
          <details className="docs-nav-mobile" ref={menuRef}>
            <summary>
              <span>On this page</span>
              <Icon name="chevronDown" size={18} className="summary-chevron" />
            </summary>
            <nav aria-label="Cookbook sections (menu)">{toc}</nav>
          </details>
        </aside>

        <article className="docs-body">
          {DOC_SECTIONS.map((section) => (
            <section
              key={section.id}
              id={section.id}
              data-doc={section.id}
              className="doc-section"
              aria-labelledby={`${section.id}-title`}
            >
              <p className="doc-group">{section.group}</p>
              <h2 id={`${section.id}-title`}>
                <a href={`#${section.id}`} className="doc-anchor" aria-label={`Link to ${section.title}`}>
                  #
                </a>
                {section.title}
              </h2>
              {section.blocks.map((block, i) => (
                <Block key={i} block={block} sectionTitle={section.title} />
              ))}
            </section>
          ))}
        </article>
      </div>
    </div>
  )
}
