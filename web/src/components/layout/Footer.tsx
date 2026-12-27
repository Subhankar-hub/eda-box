import { Link } from 'react-router-dom'
import { AUTHOR, COPYRIGHT_YEAR, LICENSE_URL, RELEASE_TAG, RELEASE_URL, REPO_URL } from '../../content/site'
import { Icon } from '../ui/Icon'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Link to="/" className="brand" aria-label="EDA-Box home">
            <span className="brand-mark" aria-hidden="true">
              <Icon name="cube" size={20} />
            </span>
            <span className="brand-name">
              EDA<span className="brand-dash">-</span>Box
            </span>
          </Link>
          <p>
            One stop for the open-source chip design toolchain. LibreLane, Yosys, OpenROAD, Magic, KLayout and open
            PDKs in Docker, started with one command.
          </p>
        </div>

        <nav className="footer-nav" aria-label="Footer">
          <h2 className="footer-heading">Project</h2>
          <ul>
            <li>
              <a href={REPO_URL} target="_blank" rel="noreferrer">
                GitHub repository<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <Link to="/cookbook">Documentation</Link>
            </li>
            <li>
              <a href={RELEASE_URL} target="_blank" rel="noreferrer">
                Release {RELEASE_TAG}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a href={LICENSE_URL} target="_blank" rel="noreferrer">
                MIT license<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </nav>

        <div className="footer-legal">
          <p>
            © {COPYRIGHT_YEAR} {AUTHOR}. Released under the MIT license.
          </p>
          <p>
            The Docker images and PDKs it downloads have their own licenses. Tool and PDK names belong to their
            owners; EDA-Box is not affiliated with them.
          </p>
        </div>
      </div>
    </footer>
  )
}
