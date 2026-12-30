import { useState } from 'react'
import { useApp } from '../context.jsx'
import { createProfile, updateProfile } from '../lib/store.js'
import { SKILL_CATEGORIES, searchSkills, ALL_SKILLS, PROFICIENCY_LEVELS, LEARNING_MODES } from '../lib/skills.js'
import { SkillTag } from '../components/SkillTag.jsx'

export default function EditProfilePage({ onboarding = false }) {
  const { session, profile, setProfile, setToast, usingSupabase } = useApp()
  const [name, setName] = useState(profile?.display_name || '')
  const [location, setLocation] = useState(profile?.location || '')
  const [bio, setBio] = useState(profile?.bio || '')
  const [teaches, setTeaches] = useState(profile?.teaches || [])
  const [learns, setLearns] = useState(profile?.learns || [])
  const [proficiency, setProficiency] = useState(profile?.proficiency || 'Intermediate')
  const [learningMode, setLearningMode] = useState(profile?.learning_mode || 'Both')
  const [availability, setAvailability] = useState(profile?.availability || '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const toggle = (list, setList, skill) => {
    if (list.includes(skill)) setList(list.filter((s) => s !== skill))
    else setList([...list, skill])
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!name.trim()) {
      setError('Please tell us your name.')
      return
    }
    if (teaches.length === 0 && learns.length === 0) {
      setError('Pick at least one skill you teach or want to learn.')
      return
    }
    setBusy(true)
    try {
      if (profile) {
        const updated = await updateProfile(profile.id, {
          display_name: name.trim(),
          location: location.trim(),
          bio: bio.trim(),
          teaches,
          learns,
          proficiency,
          learning_mode: learningMode,
          availability: availability.trim(),
        })
        setProfile(updated)
        setToast('Profile updated.')
        window.location.hash = '#/dashboard'
      } else {
        const email = session?.user?.email || localStorage.getItem('skillswap_local_email') || ''
        const created = await createProfile({
          display_name: name.trim(),
          email,
          location: location.trim(),
          bio: bio.trim(),
          teaches,
          learns,
          proficiency,
          learning_mode: learningMode,
          availability: availability.trim(),
        })
        setProfile(created)
        setToast('Welcome to SkillSwap! Your profile is live.')
        window.location.hash = '#/dashboard'
      }
    } catch (err) {
      setError(err.message || 'Could not save your profile. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="container section edit-profile">
      <header>
        <h1>{onboarding || !profile ? 'Set up your profile' : 'Edit your profile'}</h1>
        <p className="muted">
          {onboarding
            ? 'Tell the community who you are and what you would like to trade. You can change this any time.'
            : 'Keep your skills lists fresh — matches update automatically.'}
        </p>
      </header>

      <form onSubmit={submit} className="form-grid">
        <div className="card">
          <h3>About you</h3>
          <label>
            Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Rivera"
            />
          </label>
          <label>
            Location (optional)
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, Country"
            />
          </label>
          <label>
            Short bio (optional)
            <textarea
              rows="3"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="What makes you excited to trade skills?"
            />
          </label>
          <div className="field-pair">
            <label>
              Skill proficiency (for what you teach)
              <select value={proficiency} onChange={(e) => setProficiency(e.target.value)}>
                {PROFICIENCY_LEVELS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </label>
            <label>
              Preferred learning mode
              <select value={learningMode} onChange={(e) => setLearningMode(e.target.value)}>
                {LEARNING_MODES.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Availability (optional)
            <input
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              placeholder="e.g. Weekday evenings, weekends"
            />
          </label>
        </div>

        <div className="card">
          <h3>Skills you can teach</h3>
          <p className="small muted">Pick as many as you like. Selected: {teaches.length}</p>
          <SkillPicker selected={teaches} onToggle={(s) => toggle(teaches, setTeaches, s)} />
        </div>

        <div className="card">
          <h3>Skills you want to learn</h3>
          <p className="small muted">Pick as many as you like. Selected: {learns.length}</p>
          <SkillPicker selected={learns} onToggle={(s) => toggle(learns, setLearns, s)} />
        </div>

        {error && <p className="form-error">{error}</p>}
        <div className="save-row">
          <button className="btn btn-primary btn-lg" type="submit" disabled={busy}>
            {busy ? 'Saving…' : onboarding || !profile ? 'Start matching' : 'Save changes'}
          </button>
        </div>
      </form>
    </main>
  )
}

function SkillPicker({ selected, onToggle }) {
  const [query, setQuery] = useState('')
  const [custom, setCustom] = useState('')
  const [customSkills, setCustomSkills] = useState([])

  const categories = searchSkills(query)

  const addCustom = () => {
    const s = custom.trim()
    if (!s) return
    if ([...ALL_SKILLS, ...customSkills].some((x) => x.toLowerCase() === s.toLowerCase())) {
      setCustom('')
      return
    }
    setCustomSkills([...customSkills, s])
    onToggle(s)
    setCustom('')
  }

  return (
    <div>
      <input
        type="search"
        className="skill-search"
        placeholder="Search skills… (e.g. Python, Photography)"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search skills"
      />
      {categories.map((cat) => (
        <div key={cat.name} className="skill-cat">
          <p className="small heading-label">{cat.name}</p>
          <div className="tag-row">
            {cat.skills.map((s) => (
              <button
                key={s}
                type="button"
                className={`tag tag-pick ${selected.includes(s) ? 'picked' : ''}`}
                onClick={() => onToggle(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      ))}
      {query.trim() && categories.length === 0 && (
        <p className="small muted">No catalog skills match “{query}” — add it as your own below.</p>
      )}
      {customSkills.length > 0 && (
        <div className="skill-cat">
          <p className="small heading-label">Your own skills</p>
          <div className="tag-row">
            {customSkills.map((s) => (
              <SkillTag
                key={s}
                skill={s}
                kind={selected.includes(s) ? 'teach' : 'neutral'}
                onRemove={() => {
                  setCustomSkills(customSkills.filter((x) => x !== s))
                }}
              />
            ))}
          </div>
        </div>
      )}
      <div className="custom-add">
        <input
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder="Add your own skill and press Enter"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              addCustom()
            }
          }}
        />
        <button type="button" className="btn btn-ghost" onClick={addCustom}>Add</button>
      </div>
    </div>
  )
}
