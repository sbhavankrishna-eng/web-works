import { useState } from 'react'
import { useApp } from '../context.jsx'
import { createRequest } from '../lib/store.js'
import { matchProfile } from '../lib/matching.js'

export default function RequestModal({ other, onClose, onSent }) {
  const { profile, setToast } = useApp()
  const [teach, setTeach] = useState('')
  const [learn, setLearn] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const match = matchProfile(profile, other)
  const teachable = other.learns.filter((s) => profile.teaches.includes(s))
  const learnable = other.teaches.filter((s) => profile.learns.includes(s))

  const submit = async (e) => {
    e.preventDefault()
    if (!teach || !learn) {
      setError('Choose one skill to teach and one to learn.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await createRequest({
        from_user: profile.id,
        to_user: other.id,
        teach_skill: teach,
        learn_skill: learn,
        message,
      })
      setToast(`Exchange request sent to ${other.display_name.split(' ')[0]}.`)
      onSent()
      onClose()
    } catch (err) {
      setError(err.message || 'Could not send the request. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal card" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`Request exchange with ${other.display_name}`}>
        <button className="modal-close" aria-label="Close" onClick={onClose}>×</button>
        <h2>Request an exchange</h2>
        <p className="muted">
          with <strong>{other.display_name}</strong> · {match.score}% compatible
        </p>

        {match.score >= 25 && match.reasons.length > 0 && (
          <p className="muted small">Why: {match.reasons[0].title} — {match.reasons[0].detail}</p>
        )}

        <form onSubmit={submit} className="form-grid">
          <label>
            You will teach
            <select value={teach} onChange={(e) => setTeach(e.target.value)}>
              <option value="">Choose a skill…</option>
              {(teachable.length ? teachable : profile.teaches).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            You want to learn
            <select value={learn} onChange={(e) => setLearn(e.target.value)}>
              <option value="">Choose a skill…</option>
              {(learnable.length ? learnable : other.teaches).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Message (optional)
            <textarea
              rows="3"
              placeholder={`Hi ${other.display_name.split(' ')[0]}, I'd love to swap…`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn-primary" disabled={busy} type="submit">
            {busy ? 'Sending…' : 'Send request'}
          </button>
        </form>
      </div>
    </div>
  )
}
