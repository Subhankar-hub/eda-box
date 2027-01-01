import { Link } from 'react-router-dom'
import { CodeBlock } from '../components/ui/CodeBlock'
import { ExternalLink } from '../components/ui/ExternalLink'
import { Icon } from '../components/ui/Icon'
import { RichText } from '../components/ui/RichText'
import { Section } from '../components/ui/Section'
import {
  BOOTSTRAP_URL,
  INSTALL_LAYOUT,
  INSTALL_LINES,
  ONE_LINE_INSTALL,
  ONE_LINE_INSTALL_AVAILABLE,
  RELEASE_TAG,
} from '../content/site'

const STEPS = [
  { title: 'Clone the repository', body: '`git clone` the project and `cd` into it.' },
  { title: 'Run the installer', body: '`./install.sh` asks for your sudo password once and installs under `/opt`.' },
  { title: 'Launch EDA-Box', body: 'Run `eda`. It checks for the image, the volume and a PDK.' },
  {
    title: 'Select the image and PDKs',
    body: 'The first run opens a dialog. Space toggles `[*]`; Enter continues.',
  },
  { title: 'Start working in /work', body: '`cd` into `~/Projects/<project_dir>` and run `eda`. That project is mounted at `/work`.' },
] as const

export function GetStarted() {
  return (
    <Section
      id="get-started"
      nav=""
      index="06"
      eyebrow="Get started"
      title="Install once. Start working in /work."
      lede="Clone the repository, run the installer, then launch eda. The first run walks you through the image and PDK choice."
    >
      <div className="start-grid">
        <ol className="steps">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <span className="step-num" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <h3>{step.title}</h3>
                <p>
                  <RichText text={step.body} />
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="start-side">
          <CodeBlock title="Install from a clone" lines={INSTALL_LINES} copyLabel="Copy install commands" />

          {ONE_LINE_INSTALL_AVAILABLE && (
            <div className="oneliner">
              <CodeBlock title={`One-line install · ${RELEASE_TAG}`} lines={[ONE_LINE_INSTALL]} copyLabel="Copy one-line install" />
              <p className="fine">
                Downloads the {RELEASE_TAG} release, verifies its SHA-256 checksum, then runs <code>install.sh</code>.
                Prefer to read it first?{' '}
                <ExternalLink href={BOOTSTRAP_URL}>View bootstrap.sh</ExternalLink>
              </p>
            </div>
          )}

          <p className="callout">
            <Icon name="info" size={18} />
            <span>
              Requires Docker and <code>sudo</code> for the one-time install. Linux uses Docker Engine, macOS uses
              Docker Desktop with XQuartz for GUIs, and WSL2 uses Docker Desktop or Docker Engine.{' '}
              <Link to={{ pathname: '/', hash: '#platforms' }}>See platform requirements</Link>.
            </span>
          </p>
        </div>
      </div>

      <div className="layout-block">
        <h3>Where things live</h3>
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Install layout">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Piece</th>
                <th scope="col">Where</th>
              </tr>
            </thead>
            <tbody>
              {INSTALL_LAYOUT.map((row) => (
                <tr key={row.piece}>
                  <td>
                    <RichText text={row.piece} />
                  </td>
                  <td>
                    <RichText text={row.where} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="fine">Nothing is written to your home directory.</p>
      </div>
    </Section>
  )
}
