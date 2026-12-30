import { useEffect } from 'react'
import { useApp } from '../context.jsx'

export default function AuthGate({ children }) {
  const { profile } = useApp()

  useEffect(() => {
    if (!profile && window.location.hash !== '#/auth') {
      window.location.hash = '#/auth'
    }
  }, [profile])

  if (!profile) {
    return (
      <section className="container auth-gate">
        <div className="card gate-card">
          <h2>Sign in to continue</h2>
          <p>Create a free account or sign in to see your matches, requests and community.</p>
          <a href="#/auth" className="btn btn-primary">Go to sign in</a>
        </div>
      </section>
    )
  }

  return children
}
