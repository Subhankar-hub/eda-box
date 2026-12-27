import { Link, Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import Cookbook from './pages/Cookbook'
import Home from './pages/Home'

function NotFound() {
  return (
    <section className="section not-found" aria-labelledby="nf-title">
      <div className="container">
        <p className="eyebrow">404</p>
        <h1 id="nf-title">Page not found</h1>
        <p className="section-lede">
          Go to the <Link to="/">home page</Link> or the <Link to="/cookbook">documentation</Link>.
        </p>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cookbook" element={<Cookbook />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  )
}
