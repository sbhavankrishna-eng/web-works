import { useMemo, useState } from 'react'
import { useApp } from '../context.jsx'
import { matchProfile } from '../lib/matching.js'
import { categoryOf } from '../lib/skills.js'
import { SkillList } from '../components/SkillTag.jsx'
import RequestModal from '../components/RequestModal.jsx'

export default function ProfilePage({ userId }) {
  const { profiles, profile: me } = useApp()
  const [requestOpen, setRequestOpen] = useState(false)

  const user = useMemo(() => profiles.find((p) => p.id === userId), [profiles, userId])

  if (!user) {
    return (
      <main className="container section">
        <div className="card empty-card">
          <h3>Member not found</h3>
          <p className="muted">They may have removed their profile.</p>
          <a className="btn btn-primary" href="#/discover">Back to discover</a>
        </div>
      </main>
    )
  }

  const match = me ? matchProfile(me, user) : null
  const teachCats = [...new Set((user.teaches || []).map(categoryOf))]

  return (
    <main className="container section">
      <a href="#/discover" className="back-link">← Back to discover</a>
      <div className="card profile-hero">
        <div className="avatar avatar-lg" aria-hidden>{user.display_name.slice(0, 1)}</div>
        <div className="profile-hero-body">
          <h1>{user.display_name}</h1>
          <p className="muted">{user.location}</p>
          {user.bio && <p>{user.bio}</p>}
          <div className="tag-row">
            {teachCats.map((c) => (
              <span key={c} className="cat-chip">{c}</span>
            ))}
          </div>
          <p className="small muted profile-meta">
            {[user.proficiency, `${user.learning_mode || 'Both'} mode`, user.availability]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
        {me && match && (
          <div className={`match-badge match-${match.score >= 75 ? 'high' : match.score >= 50 ? 'mid' : match.score >= 25 ? 'low' : 'none'}`}>
            <span className="match-num">{match.score}%</span>
            <span className="match-label">match</span>
          </div>
        )}
      </div>

      <div className="grid-2 profile-grid">
        <div className="card">
          <h3>Can teach</h3>
          <SkillList skills={user.teaches} kind="teach" />
        </div>
        <div className="card">
          <h3>Wants to learn</h3>
          <SkillList skills={user.learns} kind="learn" />
        </div>
      </div>

      {me && match && (
        <div className="card reasons-card">
          <h3>Why you two match — {match.score}%</h3>
          <ul className="reason-list">
            {match.reasons.map((r, i) => (
              <li key={i}>
                <strong>{r.title}:</strong> {r.detail}
              </li>
            ))}
          </ul>
        </div>
      )}

      {me && me.id !== user.id && (
        <div className="center">
          <button className="btn btn-primary btn-lg" onClick={() => setRequestOpen(true)}>
            Request an exchange
          </button>
        </div>
      )}

      {requestOpen && (
        <RequestModal other={user} onClose={() => setRequestOpen(false)} onSent={() => {}} />
      )}
    </main>
  )
}
