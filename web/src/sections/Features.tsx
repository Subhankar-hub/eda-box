import { Icon } from '../components/ui/Icon'
import { RichText } from '../components/ui/RichText'
import { Section } from '../components/ui/Section'
import { FEATURES } from '../content/overview'

export function Features() {
  return (
    <Section
      id="features"
      index="02"
      eyebrow="Features"
      title="Built for a reproducible chip design workstation."
      lede="EDA-Box is a small launcher around Docker. It handles setup, storage and the display so the tools just run."
    >
      <ul className="feature-grid">
        {FEATURES.map((feature) => (
          <li className="feature" key={feature.title}>
            <span className="feature-icon" aria-hidden="true">
              <Icon name={feature.icon} size={22} />
            </span>
            <h3>{feature.title}</h3>
            <p>
              <RichText text={feature.body} />
            </p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
