import { useEffect, useRef, useState } from 'react'
import { useApp } from '../context.jsx'
import { fetchMessages, sendMessage } from '../lib/store.js'

export default function ChatModal({ request, other, onClose }) {
  const { profile, setToast } = useApp()
  const [messages, setMessages] = useState(null) // null = loading
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    fetchMessages(request.id)
      .then((data) => {
        if (!cancelled) setMessages(data)
      })
      .catch(() => {
        if (!cancelled) {
          setMessages([])
          setError('Could not load the conversation. Please try again.')
        }
      })
    return () => {
      cancelled = true
    }
  }, [request.id])

  useEffect(() => {
    if (messages) bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages])

  const submit = async (e) => {
    e.preventDefault()
    const body = draft.trim()
    if (!body) return
    setBusy(true)
    setError('')
    try {
      const created = await sendMessage({ request_id: request.id, sender_id: profile.id, body })
      setMessages((prev) => [...(prev || []), created])
      setDraft('')
    } catch (err) {
      setToast(err.message || 'Could not send the message. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal card chat-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`Conversation for the ${request.teach_skill} exchange`}>
        <button className="modal-close" aria-label="Close" onClick={onClose}>×</button>
        <h2>Messages</h2>
        <p className="muted small">
          with <strong>{other ? other.display_name : 'a member'}</strong> · your{' '}
          <span className="tag tag-teach">{request.teach_skill}</span> for their{' '}
          <span className="tag tag-learn">{request.learn_skill}</span>
        </p>

        <div className="chat-thread">
          {messages === null ? (
            <div className="page-loading"><div className="spinner" /></div>
          ) : messages.length === 0 ? (
            <p className="small muted chat-empty">
              No messages yet. Say hello and agree when and how you'll swap skills.
            </p>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`chat-bubble ${m.sender_id === profile.id ? 'chat-mine' : 'chat-theirs'}`}>
                <p>{m.body}</p>
                <span className="chat-time">
                  {new Date(m.created_at).toLocaleString(undefined, {
                    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                  })}
                </span>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        {error && <p className="form-error">{error}</p>}
        <form onSubmit={submit} className="chat-compose">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a message…"
            aria-label="Message"
          />
          <button className="btn btn-primary" type="submit" disabled={busy || !draft.trim()}>
            {busy ? 'Sending…' : 'Send'}
          </button>
        </form>
      </div>
    </div>
  )
}
