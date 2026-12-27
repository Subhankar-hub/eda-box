import { Link } from 'react-router-dom'
import { CopyButton } from '../components/ui/CopyButton'
import { highlight } from '../components/ui/highlight'
import { Section } from '../components/ui/Section'
import { CLI_COMMANDS } from '../content/commands'

export function CliCommands() {
  return (
    <Section
      id="cli"
      nav=""
      index="08"
      eyebrow="CLI"
      title="One command, a few options."
      lede={
        <>
          Every command runs in the container at <code>/work</code>. Run <code>eda --help</code> for all options, or
          read the <Link to="/cookbook">documentation</Link>.
        </>
      }
    >
      <div className="cli-panel">
        <div className="code-head">
          <span className="code-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="code-title">eda --help, condensed</span>
        </div>
        <ul className="cli-list">
          {CLI_COMMANDS.map((c) => (
            <li className="cli-row" key={c.command}>
              <code className="cli-cmd">
                <span className="code-prompt" aria-hidden="true">
                  $
                </span>
                {highlight(c.command, 'shell')}
              </code>
              <span className="cli-desc">{c.description}</span>
              <CopyButton text={c.command} label={`Copy: ${c.command}`} />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
