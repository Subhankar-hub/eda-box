import { ExternalLink } from '../components/ui/ExternalLink'
import { Icon } from '../components/ui/Icon'
import { Section } from '../components/ui/Section'
import { TOOLS } from '../content/tools'

export function Toolchain() {
  return (
    <Section
      id="toolchain"
      index="03"
      eyebrow="Toolchain"
      title="Everything you need for an open-source RTL-to-GDS workflow."
      lede={
        <>
          These tools ship in the upstream <code>ghcr.io/librelane/librelane</code> image that EDA-Box pulls. EDA-Box
          does not install them one by one, and versions follow the image.
        </>
      }
    >
      <ul className="tool-grid">
        {TOOLS.map((tool) => (
          <li className="tool-card" key={tool.id}>
            <div className="tool-top">
              <span className="tool-glyph" aria-hidden="true">
                <Icon name={tool.icon} size={24} />
              </span>
              <span className="tool-role">{tool.role}</span>
            </div>
            <h3>{tool.name}</h3>
            <p>{tool.description}</p>
            <div className="tool-foot">
              <span className="tool-cmds" aria-label="Commands">
                {tool.commands.map((c) => (
                  <code key={c}>{c}</code>
                ))}
              </span>
              <ExternalLink href={tool.url} className="tool-link">
                Website<span className="sr-only">: {tool.name}</span>
              </ExternalLink>
            </div>
          </li>
        ))}
      </ul>
      <p className="section-note">
        <Icon name="info" size={16} />
        <span>
          Check the versions in your image with <code>eda librelane --version</code> and <code>eda yosys -V</code>.
        </span>
      </p>
    </Section>
  )
}
