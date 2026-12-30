import { useEffect, useState } from 'react'
import { useApp } from '../context.jsx'
import { auth } from '../lib/store.js'

export default function NavBar() {
  const { profile, usingSupabase } = useApp()
  const [open, setOpen] = useState(false)
  const [route, setRoute] = useState(window.location.hash || '#/')

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash || '#/')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const links = profile
    ? [
        ['#/', 'Home'],
        ['#/dashboard', 'Dashboard'],
        ['#/discover', 'Discover'],
        ['#/edit-profile', 'My Profile'],
      ]
    : [['#/', 'Home'], ['#/discover', 'Discover']]

  const active = (href) => {
    const target = href.replace(/^\/#?/, '/')
    const current = route.replace(/^#/, '') || '/'
    return current === target
  }

  const handleSignOut = async () => {
    if (usingSupabase && auth) {
      await auth.signOut()
    } else {
      localStorage.removeItem('skillswap_local_session')
    }
    window.location.hash = '#/'
    window.location.reload()
  }

  return (
    <header className="navbar">
      <div className="navbar-inner container">
        <a href="#/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark">SS</span>
          <span>SkillSwap</span>
        </a>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          {links.map(([href, label]) =>
            href.startsWith('/#') || href === '#/' ? (
              <a key={href} href={href} className={active(href) ? 'active' : ''} onClick={() => setOpen(false)}>
                {label}
              </a>
            ) : (
              <a key={href} href={href} onClick={() => setOpen(false)}>
                {label}
              </a>
            )
          )}
          {profile ? (
            <>
              <span className="nav-user">
                <span className="nav-avatar">{profile.display_name.slice(0, 1).toUpperCase()}</span>
                {profile.display_name.split(' ')[0]}
              </span>
              <button className="btn btn-ghost" onClick={handleSignOut}>
                Sign out
              </button>
            </>
          ) : (
            <a href="#/auth" className="btn btn-primary" onClick={() => setOpen(false)}>
              Join SkillSwap
            </a>
          )}
        </nav>
        <button
          className="hamburger"
          aria-label="Toggle menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span /><span /><span />
        </button>
      </div>
    </header>
  )
}
