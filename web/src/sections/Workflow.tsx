import { useState } from 'react'
import { Section } from '../components/ui/Section'
import { toolName } from '../content/tools'
import { STAGES } from '../content/workflow'

export function Workflow() {
  const [selected, setSelected] = useState(STAGES[0].id)
  const stage = STAGES.find((s) => s.id === selected) ?? STAGES[0]

  return (
    <Section
      id="workflow"
      nav="toolchain"
      index="04"
      eyebrow="RTL to GDS"
      title="One flow, from RTL to GDSII."
      lede="LibreLane runs these stages in order inside the container. Select a stage to see what it does and which tools do the work."
    >
      <ol className="flow" aria-label="RTL-to-GDS stages">
        {STAGES.map((s, i) => (
          <li key={s.id} className="flow-item" data-active={s.id === selected}>
            <button
              type="button"
              className="flow-stage"
              aria-pressed={s.id === selected}
              aria-controls="flow-detail"
              onClick={() => setSelected(s.id)}
            >
              <span className="flow-index">{String(i + 1).padStart(2, '0')}</span>
              <span className="flow-name">{s.name}</span>
              <span className="flow-tools">{s.tools.map(toolName).join(' · ')}</span>
            </button>
          </li>
        ))}
      </ol>

      <div id="flow-detail" className="flow-detail" aria-live="polite">
        <p className="flow-detail-kicker">
          Stage {String(STAGES.indexOf(stage) + 1).padStart(2, '0')} · {stage.name}
        </p>
        <p className="flow-detail-body">{stage.description}</p>
        <ul className="flow-detail-tools" aria-label={`Tools for ${stage.name}`}>
          {stage.tools.map((id) => (
            <li key={id}>{toolName(id)}</li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
