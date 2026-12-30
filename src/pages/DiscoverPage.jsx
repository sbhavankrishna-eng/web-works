import { useMemo, useState } from 'react'
import { useApp } from '../context.jsx'
import { findMatches, matchProfile } from '../lib/matching.js'
import { ALL_SKILLS, SKILL_CATEGORIES } from '../lib/skills.js'
import UserCard from '../components/UserCard.jsx'
import RequestModal from '../components/RequestModal.jsx'

export default function DiscoverPage() {
  const { profile, profiles } = useApp()
  const [query, setQuery] = useState('')
  const [skillFilter, setSkillFilter] = useState('all')
  const [sort, setSort] = useState('match')
  const [requestFor, setRequestFor] = useState(null)

  const results = useMemo(() => {
    if (!profiles) return []
    let list = profile && sort === 'match' ? findMatches(profile, profiles) : []
    if (!profile || sort !== 'match') {
      const q = query.trim().toLowerCase()
      list = profiles
        .filter((p) => p.id !== profile?.id)
        .filter((p) => {
          if (!q) return true
          const haystack = [p.display_name, p.location, p.bio, ...(p.teaches || []), ...(p.learns || [])]
            .join(' ')
            .toLowerCase()
          return haystack.includes(q)
        })
        .map((p) => ({ user: p, ...matchProfile(profile || p, p) }))
    }
    if (skillFilter !== 'all') {
      list = list.filter((m) => (m.user.teaches || []).some((s) => s === skillFilter))
    }
    if (sort !== 'match' && query.trim()) {
      // keep simple: name/skill matches first
      list = [...list].sort((a, b) => a.user.display_name.localeCompare(b.user.display_name))
    }
    return list
  }, [profiles, profile, query, skillFilter, sort])

  return (
    <main className="container section">
      <h1>Discover skills</h1>
      <p className="muted">
        Browse the community{profile ? ' — sorted by how well you match each member' : ''}.
      </p>

      <div className="card filter-bar">
        <input
          type="search"
          className="search-input"
          placeholder="Search skills, names, places…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search members"
        />
        <select value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)} aria-label="Filter by taught skill">
          <option value="all">All taught skills</option>
          {ALL_SKILLS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort results">
          {profile ? <option value="match">Sort by match %</option> : null}
          <option value="az">Sort A–Z</option>
        </select>
      </div>

      <div className="cat-strip">
        {SKILL_CATEGORIES.map((c) => (
          <span key={c.name} className="cat-chip">
            {c.name}
          </span>
        ))}
      </div>

      {results.length === 0 ? (
        <div className="card empty-card">
          <h3>Nothing found</h3>
          <p className="muted">Try a different search term or clear the filters.</p>
        </div>
      ) : (
        <div className="grid-2">
          {results.map((m) => (
            <UserCard
              key={m.user.id}
              user={m.user}
              viewer={profile}
              onOpenProfile={(u) => (window.location.hash = '#/profile/' + u.id)}
              onRequest={(u) => setRequestFor(u)}
            />
          ))}
        </div>
      )}

      {requestFor && (
        <RequestModal other={requestFor} onClose={() => setRequestFor(null)} onSent={() => {}} />
      )}
    </main>
  )
}
