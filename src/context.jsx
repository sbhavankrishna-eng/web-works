import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { usingSupabase, auth } from './lib/store.js'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(usingSupabase)
  const [profile, setProfile] = useState(null)
  const [profiles, setProfiles] = useState(null) // null = still loading
  const [requests, setRequests] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!auth) return
    auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthLoading(false)
    })
    const sub = auth.onAuthStateChange((_event, s) => setSession(s))
    return () => sub.data.subscription.unsubscribe()
  }, [])

  // Load community + own profile + requests whenever the session identity changes
  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const store = await import('./lib/store.js')
        let mine = null
        if (usingSupabase && session) {
          mine = await store.fetchProfileByAuthId(session.user.id)
        } else if (!usingSupabase) {
          const local = await import('./lib/localAuth.js')
          mine = await local.localProfileForSession()
        }
        const all = await store.fetchProfiles()
        if (cancelled) return
        setProfiles(all)
        setProfile(mine)
        if (mine) {
          const reqs = await store.fetchRequestsForUser(mine.id)
          if (!cancelled) setRequests(reqs)
        } else {
          setRequests([])
        }
      } catch (e) {
        if (!cancelled) {
          console.error(e)
          setProfiles([])
          setRequests([])
          setToast('Could not load community data. Please try again.')
        }
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [session])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(t)
  }, [toast])

  const value = useMemo(() => {
    const refreshRequests = async () => {
      if (!profile) return
      const { fetchRequestsForUser } = await import('./lib/store.js')
      const reqs = await fetchRequestsForUser(profile.id)
      setRequests(reqs)
    }
    const authEmail = null
    return {
      usingSupabase,
      session,
      authLoading,
      profile,
      setProfile,
      profiles,
      requests,
      setRequests,
      refreshRequests,
      toast,
      setToast,
      authEmail,
      refreshProfiles: async () => {
        const { fetchProfiles } = await import('./lib/store.js')
        setProfiles(await fetchProfiles())
      },
    }
  }, [session, authLoading, profile, profiles, requests, toast])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  return useContext(AppContext)
}
