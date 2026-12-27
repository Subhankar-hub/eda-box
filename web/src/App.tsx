import { NavLink, Route, Routes } from 'react-router-dom'
import Cookbook from './pages/Cookbook'
import Home from './pages/Home'

export default function App() {
  return (
    <div className="page">
      <header className="site-header">
        <NavLink to="/" className="brand" end>
          EDA BOX
        </NavLink>
        <nav>
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/cookbook">Cookbook</NavLink>
          <a
            href="https://github.com/Subhankar-hub/eda-box"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cookbook" element={<Cookbook />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <p>
          MIT license. Images and PDKs have their own licenses.{' '}
          <a
            href="https://github.com/Subhankar-hub/eda-box"
            target="_blank"
            rel="noreferrer"
          >
            Source on GitHub
          </a>
          .
        </p>
      </footer>
    </div>
  )
}
