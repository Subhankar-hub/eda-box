import { ExternalLink } from '../components/ui/ExternalLink'
import { Icon } from '../components/ui/Icon'
import { RichText } from '../components/ui/RichText'
import { Section } from '../components/ui/Section'
import { PLATFORMS } from '../content/platforms'

export function Platforms() {
  return (
    <Section
      id="platforms"
      nav=""
      index="07"
      eyebrow="Platforms"
      title="Linux, Windows through WSL2, and macOS."
      lede="Each platform needs Docker plus its own display setup for the GUI tools."
    >
      <ul className="platform-grid">
        {PLATFORMS.map((p) => (
          <li className="platform-card" key={p.id}>
            <div className="platform-head">
              <span className="platform-glyph" aria-hidden="true">
                <Icon name={p.icon} size={22} />
              </span>
              <h3>{p.name}</h3>
            </div>
            <h4>Needs</h4>
            <ul className="plain-list">
              {p.needs.map((n) => (
                <li key={n}>
                  <RichText text={n} />
                </li>
              ))}
            </ul>
            <h4>GUI</h4>
            <p>
              <RichText text={p.gui} />
            </p>
            {p.notes.map((n) => (
              <p className="platform-note" key={n}>
                <Icon name="alert" size={16} />
                <span>{n}</span>
              </p>
            ))}
            <ul className="platform-links">
              {p.links.map((l) => (
                <li key={l.url}>
                  <ExternalLink href={l.url}>{l.label}</ExternalLink>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="unsupported">
        <Icon name="x" size={16} />
        <span>
          <strong>Native Windows outside WSL2 is not supported.</strong> Use WSL2.
        </span>
      </p>
    </Section>
  )
}
