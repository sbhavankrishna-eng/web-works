import { useState } from 'react'
import { useApp } from '../context.jsx'
import { usingSupabase, auth, createProfile } from '../lib/store.js'

export default function AuthPage() {
  const { usingSupabase: sb, setToast } = useApp()
  const [mode, setMode] = useState('signin') // signin | signup
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const isSignup = mode === 'signup'

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Please enter your email and a password.')
      return
    }
    if (isSignup && password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    if (isSignup && password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setBusy(true)
    try {
      if (usingSupabase && auth) {
        if (isSignup) {
          const { error: err } = await auth.signUp(email.trim(), password)
          if (err) throw err
          // After confirming sign-up the user completes onboarding
          window.location.hash = '#/onboarding'
          setToast('Account created — set up your profile to start matching.')
        } else {
          const { error: err } = await auth.signIn(email.trim(), password)
          if (err) throw err
          window.location.hash = '#/dashboard'
        }
      } else {
        // Local mode: store credentials in the local profile store
        const { localSignIn, localSignUp } = await import('../lib/localAuth.js')
        if (isSignup) {
          await localSignUp(email.trim(), password)
          localStorage.setItem('skillswap_local_email', email.trim())
          window.location.hash = '#/onboarding'
        } else {
          await localSignIn(email.trim(), password)
          window.location.hash = '#/dashboard'
        }
        window.location.reload()
      }
    } catch (err) {
      setError(
        err?.message?.includes('Invalid login')
          ? 'Email or password is incorrect.'
          : err?.message?.includes('already registered')
          ? 'That email already has an account — try signing in.'
          : err?.message || 'Something went wrong. Please try again.'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-wrap container">
      <div className="card auth-card">
        <h1>{isSignup ? 'Create your account' : 'Welcome back'}</h1>
        <p className="muted">
          {isSignup
            ? 'Join a community trading skills instead of money.'
            : 'Sign in to see your matches and requests.'}
        </p>

        <div className="mode-toggle" role="tablist">
          <button
            className={!isSignup ? 'active' : ''}
            onClick={() => setMode('signin')}
            role="tab"
            aria-selected={!isSignup}
          >
            Sign in
          </button>
          <button
            className={isSignup ? 'active' : ''}
            onClick={() => setMode('signup')}
            role="tab"
            aria-selected={isSignup}
          >
            Create account
          </button>
        </div>

        <form onSubmit={submit} className="form-grid">
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
            />
          </label>
          {isSignup && (
            <label>
              Confirm password
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
              />
            </label>
          )}
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn-primary" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <p className="small muted center">
          {isSignup
            ? 'Already have an account? Switch to sign in above.'
            : 'New here? Switch to create account above.'}
        </p>
      </div>
    </main>
  )
}
