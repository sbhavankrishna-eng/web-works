import { supabase } from './supabaseClient.js'
import { SAMPLE_USERS } from './sampleData.js'

// Local fallback store: used when Supabase credentials are not present in
// this environment. Same shape as the database tables.
const LS_KEY = 'skillswap_local_db_v1'

export function loadLocal() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // corrupted or unavailable storage: start fresh
  }
  return { profiles: [], requests: [] }
}

export function saveLocal(db) {
  localStorage.setItem(LS_KEY, JSON.stringify(db))
}

export const usingSupabase = Boolean(supabase)

/* ---------------- profiles ---------------- */

function sampleProfiles() {
  return SAMPLE_USERS.map((s) => ({
    id: s.id,
    display_name: s.display_name,
    email: s.email,
    location: s.location,
    bio: s.bio,
    teaches: s.teaches,
    learns: s.learns,
    proficiency: s.proficiency,
    learning_mode: s.learning_mode,
    availability: s.availability,
    is_sample: true,
    created_at: new Date().toISOString(),
  }))
}

const PROFILE_COLUMNS = 'id, display_name, email, location, bio, teaches, learns, proficiency, learning_mode, availability, is_sample, created_at'

export async function fetchProfiles() {
  if (supabase) {
    const { data, error } = await supabase
      .from('profiles')
      .select(PROFILE_COLUMNS)
    if (error) throw error
    return data
  }
  const db = loadLocal()
  return [...sampleProfiles(), ...db.profiles]
}

export async function fetchProfileByAuthId(authId) {
  if (supabase) {
    const { data, error } = await supabase
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .eq('auth_id', authId)
      .maybeSingle()
    if (error) throw error
    return data
  }
  const db = loadLocal()
  return db.profiles.find((p) => p.auth_id === authId) || null
}

export async function createProfile({ display_name, email, location, bio, teaches, learns, proficiency, learning_mode, availability }) {
  const row = {
    display_name,
    email,
    location: location || '',
    bio: bio || '',
    teaches: teaches || [],
    learns: learns || [],
    proficiency: proficiency || 'Intermediate',
    learning_mode: learning_mode || 'Both',
    availability: availability || '',
  }
  if (supabase) {
    const { data, error } = await supabase
      .from('profiles')
      .insert(row)
      .select(PROFILE_COLUMNS)
      .single()
    if (error) throw error
    return data
  }
  const db = loadLocal()
  let auth_id = null
  try {
    const session = localStorage.getItem('skillswap_local_session')
    if (session && db.credentials?.some((c) => c.auth_id === session)) auth_id = session
  } catch {
    // storage unavailable: leave auth_id null
  }
  const profile = {
    ...row,
    id: crypto.randomUUID(),
    auth_id: auth_id || 'local:' + crypto.randomUUID(),
    is_sample: false,
    created_at: new Date().toISOString(),
  }
  db.profiles.push(profile)
  saveLocal(db)
  return profile
}

export async function updateProfile(id, fields) {
  const allowed = ['display_name', 'location', 'bio', 'teaches', 'learns', 'proficiency', 'learning_mode', 'availability']
  const patch = {}
  for (const key of allowed) if (key in fields) patch[key] = fields[key]
  if (supabase) {
    const { data, error } = await supabase
      .from('profiles')
      .update(patch)
      .eq('id', id)
      .select(PROFILE_COLUMNS)
      .single()
    if (error) throw error
    return data
  }
  const db = loadLocal()
  const idx = db.profiles.findIndex((p) => p.id === id)
  if (idx === -1) throw new Error('Profile not found')
  db.profiles[idx] = { ...db.profiles[idx], ...patch }
  saveLocal(db)
  return db.profiles[idx]
}

/* ---------------- exchange requests ---------------- */

export async function fetchRequestsForUser(userId) {
  if (supabase) {
    const { data, error } = await supabase
      .from('exchange_requests')
      .select('id, from_user, to_user, teach_skill, learn_skill, message, status, created_at')
      .or(`from_user.eq.${userId},to_user.eq.${userId}`)
    if (error) throw error
    return data
  }
  const db = loadLocal()
  return db.requests.filter((r) => r.from_user === userId || r.to_user === userId)
}

export async function createRequest({ from_user, to_user, teach_skill, learn_skill, message }) {
  const row = { from_user, to_user, teach_skill, learn_skill, message: message || '', status: 'pending' }
  if (supabase) {
    const { data, error } = await supabase
      .from('exchange_requests')
      .insert(row)
      .select('id, from_user, to_user, teach_skill, learn_skill, message, status, created_at')
      .single()
    if (error) throw error
    return data
  }
  const db = loadLocal()
  const request = {
    ...row,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  }
  db.requests.push(request)
  saveLocal(db)
  return request
}

export async function updateRequestStatus(id, status) {
  if (supabase) {
    const { data, error } = await supabase
      .from('exchange_requests')
      .update({ status })
      .eq('id', id)
      .select('id, from_user, to_user, teach_skill, learn_skill, message, status, created_at')
      .single()
    if (error) throw error
    return data
  }
  const db = loadLocal()
  const idx = db.requests.findIndex((r) => r.id === id)
  if (idx === -1) throw new Error('Request not found')
  db.requests[idx].status = status
  saveLocal(db)
  return db.requests[idx]
}

/* ---------------- exchange messages ---------------- */

export async function fetchMessages(requestId) {
  if (supabase) {
    const { data, error } = await supabase
      .from('exchange_messages')
      .select('id, request_id, sender_id, body, created_at')
      .eq('request_id', requestId)
      .order('created_at', { ascending: true })
    if (error) throw error
    return data
  }
  const db = loadLocal()
  return (db.messages || []).filter((m) => m.request_id === requestId)
}

export async function sendMessage({ request_id, sender_id, body }) {
  const row = { request_id, sender_id, body: body.trim() }
  if (supabase) {
    const { data, error } = await supabase
      .from('exchange_messages')
      .insert(row)
      .select('id, request_id, sender_id, body, created_at')
      .single()
    if (error) throw error
    return data
  }
  const db = loadLocal()
  db.messages = db.messages || []
  const message = { ...row, id: crypto.randomUUID(), created_at: new Date().toISOString() }
  db.messages.push(message)
  saveLocal(db)
  return message
}

/* ---------------- auth (only used when Supabase is configured) ---------------- */

export const auth = supabase
  ? {
      signUp: (email, password) => supabase.auth.signUp({ email, password }),
      signIn: (email, password) => supabase.auth.signInWithPassword({ email, password }),
      signOut: () => supabase.auth.signOut(),
      getSession: () => supabase.auth.getSession(),
      onAuthStateChange: (cb) =>
        supabase.auth.onAuthStateChange((event, session) => {
          cb(event, session)
        }),
    }
  : null
