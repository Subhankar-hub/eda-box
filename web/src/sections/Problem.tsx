import { Icon } from '../components/ui/Icon'
import { RichText } from '../components/ui/RichText'
import { Section } from '../components/ui/Section'
import { PROBLEMS } from '../content/overview'

const STEPS = [
  { title: 'Install once', body: '`./install.sh` puts EDA-Box under `/opt`.' },
  { title: 'Pick image and PDKs', body: 'The first `eda` run opens the setup dialog.' },
  { title: 'Work in /work', body: 'State persists in the `eda-state` volume.' },
] as const

export function Problem() {
  return (
    <Section
      id="problem"
      nav="overview"
      index="01"
      eyebrow="Why EDA-Box"
      title="EDA setup shouldn't be the hardest part of chip design."
      lede="An open-source RTL-to-GDS flow needs many tools, a PDK and a working display. EDA-Box sets these up once in Docker and keeps the state in a persistent volume."
    >
      <div className="compare" role="table" aria-label="The usual setup compared with EDA-Box">
        <div className="compare-row compare-head" role="row">
          <span role="columnheader">The usual setup</span>
          <span role="columnheader">With EDA-Box</span>
        </div>
        {PROBLEMS.map((item) => (
          <div className="compare-row" role="row" key={item.problem}>
            <span className="compare-cell compare-problem" role="cell">
              <Icon name="x" size={16} className="compare-icon" />
              <span>
                <RichText text={item.problem} />
              </span>
            </span>
            <span className="compare-cell compare-answer" role="cell">
              <Icon name="check" size={16} className="compare-icon" />
              <span>
                <RichText text={item.answer} />
              </span>
            </span>
          </div>
        ))}
      </div>

      <ol className="steps-inline" aria-label="How it works">
        {STEPS.map((step, i) => (
          <li key={step.title}>
            <span className="step-num" aria-hidden="true">
              {i + 1}
            </span>
            <span>
              <strong>{step.title}</strong>
              <span className="steps-inline-body">
                <RichText text={step.body} />
              </span>
            </span>
          </li>
        ))}
      </ol>
    </Section>
  )
}
