import { useMemo, useState } from 'react'
import { useApp } from '../context.jsx'
import { findMatches, MATCH_GUIDE } from '../lib/matching.js'
import { updateRequestStatus } from '../lib/store.js'
import UserCard from '../components/UserCard.jsx'
import RequestModal from '../components/RequestModal.jsx'
import ChatModal from '../components/ChatModal.jsx'

export default function DashboardPage() {
  const { profile, profiles, requests, setRequests, setToast, refreshProfiles } = useApp()
  const [tab, setTab] = useState('matches')
  const [requestFor, setRequestFor] = useState(null)
  const [chatFor, setChatFor] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const matches = useMemo(
    () => (profile && profiles ? findMatches(profile, profiles).filter((m) => m.score > 0) : []),
    [profile, profiles]
  )

  const byId = useMemo(() => {
    const map = new Map(profiles.map((p) => [p.id, p]))
    return map
  }, [profiles])

  if (!profile) return null

  const incoming = (requests || []).filter((r) => r.to_user === profile.id)
  const outgoing = (requests || []).filter((r) => r.from_user === profile.id)
  const accepted = (requests || []).filter(
    (r) => r.status === 'accepted' && (r.from_user === profile.id || r.to_user === profile.id)
  )

  const respond = async (req, status) => {
    setBusyId(req.id)
    try {
      const updated = await updateRequestStatus(req.id, status)
      setRequests((requests || []).map((r) => (r.id === req.id ? updated : r)))
      setToast(status === 'accepted' ? 'Request accepted — time to swap!' : 'Request declined.')
      refreshProfiles()
    } catch (err) {
      setToast(err.message || 'Could not update the request.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <main className="container dashboard">
      <header className="dash-header">
        <div>
          <h1>Hi {profile.display_name.split(' ')[0]}, welcome back</h1>
          <p className="muted">
            You teach <strong>{profile.teaches.length}</strong> and want to learn{' '}
            <strong>{profile.learns.length}</strong> skills.
          </p>
        </div>
        <a className="btn btn-ghost" href="#/edit-profile">Edit my skills</a>
      </header>

      <section className="stat-row">
        <div className="card stat-card">
          <strong>{matches.filter((m) => m.score >= 50).length}</strong>
          <span>strong or better matches</span>
        </div>
        <div className="card stat-card">
          <strong>{incoming.filter((r) => r.status === 'pending').length}</strong>
          <span>new requests</span>
        </div>
        <div className="card stat-card">
          <strong>{accepted.length}</strong>
          <span>active exchanges</span>
        </div>
      </section>

      <div className="tabs" role="tablist">
        {[
          ['matches', `Your matches (${matches.length})`],
          ['incoming', `Requests received (${incoming.length})`],
          ['outgoing', `Requests sent (${outgoing.length})`],
        ].map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            className={`tab ${tab === id ? 'active' : ''}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'matches' && (
        <section className="section">
          {matches.length === 0 ? (
            <div className="card empty-card">
              <h3>No matches yet</h3>
              <p className="muted">
                Add a few more skills you can teach or want to learn — matches appear here
                automatically.
              </p>
              <a className="btn btn-primary" href="#/edit-profile">Update my skills</a>
            </div>
          ) : (
            <>
              <p className="small muted">{MATCH_GUIDE[matches[0].tier]} Scores come from comparing
              your teaching and learning lists with every member's — a transparent rule-based
              algorithm, not generative AI.</p>
              <div className="grid-2">
                {matches.slice(0, 8).map((m) => (
                  <div key={m.user.id} className="match-wrap">
                    <UserCard
                      user={m.user}
                      viewer={profile}
                      onOpenProfile={(u) => (window.location.hash = '#/profile/' + u.id)}
                      onRequest={(u) => setRequestFor(u)}
                    />
                    <div className="card reasons-card">
                      <p className="small heading-label">Why you match</p>
                      <ul className="reason-list">
                        {m.reasons.map((r, i) => (
                          <li key={i}>
                            <strong>{r.title}:</strong> {r.detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {tab === 'incoming' && (
        <section className="section">
          {incoming.length === 0 ? (
            <div className="card empty-card">
              <h3>No requests yet</h3>
              <p className="muted">When someone wants to swap skills with you, it shows up here.</p>
            </div>
          ) : (
            incoming.map((r) => {
              const from = byId.get(r.from_user)
              return (
                <div key={r.id} className="card request-row">
                  <div className="request-info">
                    <strong>{from ? from.display_name : 'A member'}</strong>
                    <p className="small muted">
                      Offers to teach <span className="tag tag-teach">{r.teach_skill}</span> and
                      wants to learn <span className="tag tag-learn">{r.learn_skill}</span>
                    </p>
                    {r.message && <p className="small">“{r.message}”</p>}
                    <span className={`status status-${r.status}`}>{r.status}</span>
                  </div>
                  <div className="request-actions">
                    <button className="btn btn-ghost" onClick={() => setChatFor(r)}>Messages</button>
                    {r.status === 'pending' && (
                      <>
                        <button
                          className="btn btn-primary"
                          disabled={busyId === r.id}
                          onClick={() => respond(r, 'accepted')}
                        >
                          Accept
                        </button>
                        <button
                          className="btn btn-ghost"
                          disabled={busyId === r.id}
                          onClick={() => respond(r, 'declined')}
                        >
                          Decline
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </section>
      )}

      {tab === 'outgoing' && (
        <section className="section">
          {outgoing.length === 0 ? (
            <div className="card empty-card">
              <h3>No requests sent yet</h3>
              <p className="muted">
                Find a match above or in Discover and propose your first exchange.
              </p>
              <a className="btn btn-primary" href="#/discover">Browse members</a>
            </div>
          ) : (
            outgoing.map((r) => {
              const to = byId.get(r.to_user)
              return (
                <div key={r.id} className="card request-row">
                  <div className="request-info">
                    <strong>{to ? to.display_name : 'A member'}</strong>
                    <p className="small muted">
                      You offered <span className="tag tag-teach">{r.teach_skill}</span> for{' '}
                      <span className="tag tag-learn">{r.learn_skill}</span>
                    </p>
                    <span className={`status status-${r.status}`}>{r.status}</span>
                  </div>
                  <div className="request-actions">
                    <button className="btn btn-ghost" onClick={() => setChatFor(r)}>Messages</button>
                  </div>
                </div>
              )
            })
          )}
        </section>
      )}

      {requestFor && (
        <RequestModal
          other={requestFor}
          onClose={() => setRequestFor(null)}
          onSent={() => setTab('outgoing')}
        />
      )}

      {chatFor && (
        <ChatModal
          request={chatFor}
          other={byId.get(chatFor.from_user === profile.id ? chatFor.to_user : chatFor.from_user)}
          onClose={() => setChatFor(null)}
        />
      )}
    </main>
  )
}
