import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { cards, sets } from '../lib/cards'

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: () => (
    <div className="empty">
      <p>That page doesn't exist.</p>
      <Link to="/">Back to all cards</Link>
    </div>
  ),
})

function RootLayout() {
  return (
    <>
      <header className="site-header">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-name">
            Hero Rush <em>Index</em>
          </span>
        </Link>
        <nav className="site-nav">
          <Link to="/" activeOptions={{ exact: true, includeSearch: false }}>
            Cards
          </Link>
          <Link to="/sets">Sets</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="site-foot">
        <span>
          {cards.length} cards · {sets.length} sets
        </span>
        <span>
          Unofficial fan database. Marvel Hero Rush is a trademark of its owners. Card images and text are © Marvel and
          Card Fun.
        </span>
      </footer>
    </>
  )
}
