import { ExternalLink } from '../components/ui/ExternalLink'
import { Icon } from '../components/ui/Icon'
import { RichText } from '../components/ui/RichText'
import { Section } from '../components/ui/Section'
import { ROADMAP_NOW } from '../content/overview'
import { RELEASE_TAG } from '../content/site'

export function Roadmap() {
  return (
    <Section id="roadmap" nav="" index="09" eyebrow="Roadmap" title="What works today, and what is next.">
      <div className="roadmap">
        <div className="roadmap-col">
          <h3>
            <span className="status status-done">Available in {RELEASE_TAG}</span>
          </h3>
          <ul className="check-list">
            {ROADMAP_NOW.map((item) => (
              <li key={item}>
                <Icon name="check" size={16} />
                <span>
                  <RichText text={item} />
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="roadmap-col roadmap-planned">
          <h3>
            <span className="status status-planned">Planned · not implemented</span>
          </h3>
          <div className="planned-item">
            <span className="planned-glyph" aria-hidden="true">
              <Icon name="memory" size={22} />
            </span>
            <div>
              <h4>OpenRAM support</h4>
              <p>
                Generating SRAM macros with the <ExternalLink href="https://openram.org/">OpenRAM</ExternalLink> memory
                compiler. Not available yet, and no release date is set.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Section>
  )
}
