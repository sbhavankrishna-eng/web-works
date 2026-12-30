import { matchProfile } from '../lib/matching.js'
import { SkillList } from './SkillTag.jsx'

export default function UserCard({ user, viewer, onOpenProfile, onRequest }) {
  const match = viewer ? matchProfile(viewer, user) : null
  const tierClass = match && match.score >= 75 ? 'high' : match && match.score >= 50 ? 'mid' : match && match.score >= 25 ? 'low' : 'none'

  return (
    <article className="card user-card">
      <div className="user-card-top">
        <div className="avatar" aria-hidden>{user.display_name.slice(0, 1)}</div>
        <div className="user-card-id">
          <h3>{user.display_name}</h3>
          <p className="muted small">{user.location}</p>
        </div>
      {match && (
        <div className={`match-badge match-${tierClass}`} title={match.reasons[0]?.title || 'Match score'}>
          <span className="match-num">{match.score}%</span>
          <span className="match-label">match</span>
        </div>
      )}
      </div>

      <div className="user-card-skills">
        <div>
          <p className="small heading-label">Can teach</p>
          <SkillList skills={user.teaches} kind="teach" />
        </div>
        <div>
          <p className="small heading-label">Wants to learn</p>
          <SkillList skills={user.learns} kind="learn" />
        </div>
      </div>

      {(user.learning_mode || user.availability || user.proficiency) && (
        <p className="small muted user-card-meta">
          {user.proficiency && <strong>{user.proficiency}</strong>}
          {user.proficiency && ' · '}
          {user.learning_mode || 'Both'} mode
          {user.availability ? ` · ${user.availability}` : ''}
        </p>
      )}

      <div className="user-card-actions">
        <button className="btn btn-ghost" onClick={() => onOpenProfile(user)}>
          View profile
        </button>
        {viewer && (
          <button className="btn btn-primary" onClick={() => onRequest(user)}>
            Request exchange
          </button>
        )}
      </div>
    </article>
  )
}
