import { Link } from 'react-router-dom'
import { CodeBlock } from '../components/ui/CodeBlock'
import { Icon } from '../components/ui/Icon'
import { INSTALL_LINES, RELEASE_TAG, REPO_URL } from '../content/site'
import { EnvironmentDiagram } from './EnvironmentDiagram'

export function Hero() {
  return (
    <section id="overview" data-nav="overview" className="hero" aria-labelledby="hero-title">
      <div className="hero-backdrop" aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow eyebrow-hero">
            <Icon name="chip" size={16} />
            Open-source chip design environment
          </p>
          <h1 id="hero-title" className="hero-title">
            Your Open-Source Chip Design Environment. <span className="hero-accent">One Command Away.</span>
          </h1>
          <p className="hero-lede">
            Stop spending hours configuring EDA tools and PDKs. EDA-Box brings your RTL-to-GDS toolchain into a
            configurable Docker environment, initialized with a single command.
          </p>
          <div className="hero-actions">
            <Link to={{ pathname: '/', hash: '#get-started' }} className="btn btn-primary">
              Get Started
              <Icon name="arrowRight" size={18} />
            </Link>
            <a className="btn btn-secondary" href={REPO_URL} target="_blank" rel="noreferrer">
              <Icon name="github" size={18} />
              Explore on GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          <CodeBlock title="Install" lines={INSTALL_LINES} copyLabel="Copy install commands" className="hero-code" />
          <ul className="hero-meta" aria-label="Project facts">
            <li>{RELEASE_TAG}</li>
            <li>MIT license</li>
            <li>Linux · WSL2 · macOS</li>
          </ul>
        </div>
        <div className="hero-visual">
          <EnvironmentDiagram />
        </div>
      </div>
    </section>
  )
}
