// Local (no-Supabase) credential handling for preview environments.
// Passwords are hashed with SHA-256 before storage — this is a demo-grade
// fallback, not a production auth system.

import { loadLocal, saveLocal, fetchProfileByAuthId } from './store.js'

async function hash(text) {
  const data = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

async function currentLocalAuthId() {
  const id = localStorage.getItem('skillswap_local_session')
  if (!id) return null
  const db = loadLocal()
  return db.credentials.some((c) => c.auth_id === id) ? id : null
}

export async function localSignUp(email, password) {
  const db = loadLocal()
  db.credentials = db.credentials || []
  if (db.credentials.some((c) => c.email === email)) {
    throw new Error('That email already has an account — try signing in.')
  }
  const auth_id = 'local:' + crypto.randomUUID()
  db.credentials.push({ email, password_hash: await hash(password), auth_id })
  saveLocal(db)
  localStorage.setItem('skillswap_local_session', auth_id)
  return auth_id
}

export async function localSignIn(email, password) {
  const db = loadLocal()
  db.credentials = db.credentials || []
  const cred = db.credentials.find((c) => c.email === email)
  if (!cred || cred.password_hash !== (await hash(password))) {
    throw new Error('Email or password is incorrect.')
  }
  localStorage.setItem('skillswap_local_session', cred.auth_id)
  return cred.auth_id
}

export async function localProfileForSession() {
  const auth_id = await currentLocalAuthId()
  if (!auth_id) return null
  return fetchProfileByAuthId(auth_id)
}
