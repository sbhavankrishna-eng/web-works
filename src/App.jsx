import { useEffect, useState } from 'react'
import { useApp } from './context.jsx'
import { usingSupabase } from './lib/store.js'
import LandingPage from './pages/LandingPage.jsx'
import AuthPage from './pages/AuthPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import DiscoverPage from './pages/DiscoverPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import EditProfilePage from './pages/EditProfilePage.jsx'
import NavBar from './components/NavBar.jsx'
import AuthGate from './components/AuthGate.jsx'

export default function App() {
  const { session, authLoading, profile, profiles, toast } = useApp()
  const [route, setRoute] = useState(window.location.hash || '#/')

  useEffect(() => {
    const onHash = () => {
      setRoute(window.location.hash || '#/')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const path = route.replace(/^#/, '') || '/'
  const authed = Boolean(profile)

  const navigate = (to) => {
    window.location.hash = to
  }

  if (authLoading) {
    return (
      <div className="page-loading">
        <div className="spinner" aria-label="Loading" />
      </div>
    )
  }

  if (profiles === null) {
    return (
      <div className="page-loading">
        <div className="spinner" aria-label="Loading" />
      </div>
    )
  }

  // A signed-in user without a community profile lands on onboarding
  if (session && !profile) {
    if (path !== '/onboarding' && path !== '/auth' && path !== '/') {
      navigate('/onboarding')
    }
    return (
      <div className="app-shell">
        <NavBar />
        <EditProfilePage onboarding />
      </div>
    )
  }

  let page
  if (path === '/auth') page = <AuthPage />
  else if (path === '/' || path === '') page = <LandingPage onGetStarted={() => navigate('/auth')} />
  else if (path === '/dashboard') page = <AuthGate><DashboardPage /></AuthGate>
  else if (path === '/discover') page = <AuthGate><DiscoverPage /></AuthGate>
  else if (path.startsWith('/profile/')) {
    page = <AuthGate><ProfilePage userId={path.split('/')[2]} /></AuthGate>
  } else if (path === '/edit-profile') page = <AuthGate><EditProfilePage /></AuthGate>
  else page = <LandingPage onGetStarted={() => navigate('/auth')} />

  return (
    <div className="app-shell">
      <NavBar />
      {page}
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
