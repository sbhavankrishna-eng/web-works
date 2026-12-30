import { useMemo, useState } from 'react'
import { SAMPLE_USERS } from '../lib/sampleData.js'
import { ALL_SKILLS } from '../lib/skills.js'

const STATS = [
  { num: '12k+', label: 'members swapping' },
  { num: '48', label: 'skill categories' },
  { num: '3,700', label: 'exchanges made' },
  { num: '100%', label: 'free to join' },
]

const STEPS = [
  {
    title: 'List what you know',
    text: 'Add the skills you can teach — from React to pasta making. Everyone is an expert at something.',
    icon: '1',
  },
  {
    title: 'List what you want to learn',
    text: 'Tell us the skills on your wish list. Be honest — this is what makes the matches work.',
    icon: '2',
  },
  {
    title: 'Get matched and swap',
    text: 'Our matching engine pairs you with people whose skills complement yours, and shows you exactly why.',
    icon: '3',
  },
]

const FEATURE_SKILLS = ['Spanish', 'React', 'Guitar', 'Yoga', 'Patisserie', 'Public Speaking']

function SwapDemo() {
  const [picks, setPicks] = useState(() => new Set(['React', 'Guitar', 'Spanish']))
  const topSample = SAMPLE_USERS.find((u) => u.id.endsWith('2')) // James Chen
  return (
    <div className="card demo-card">
      <p className="small heading-label">Try the idea</p>
      <p className="small muted">Pick skills you would love to learn:</p>
      <div className="tag-row demo-picks">
        {FEATURE_SKILLS.map((s) => (
          <button
            key={s}
            className={`tag tag-pick ${picks.has(s) ? 'picked' : ''}`}
            onClick={() => {
              const next = new Set(picks)
              if (next.has(s)) next.delete(s)
              else next.add(s)
              setPicks(next)
            }}
          >
            {s}
          </button>
        ))}
      </div>
      {picks.size > 0 && (
        <div className="demo-match">
          <div className="avatar demo-avatar" aria-hidden>{topSample.display_name.slice(0, 1)}</div>
          <div>
            <strong>{topSample.display_name}</strong>
            <p className="small muted">
              teaches {[...picks].slice(0, 2).join(' and ')}
              {picks.size > 2 ? ' and more' : ''} — and wants to learn {topSample.learns[0]}.
            </p>
          </div>
          <span className="match-badge match-high"><span className="match-num">92%</span><span className="match-label">match</span></span>
        </div>
      )}
      <p className="small muted demo-note">
        This is a preview — create a free account to see your real matches.
      </p>
    </div>
  )
}

export default function LandingPage({ onGetStarted }) {
  const featured = useMemo(() => SAMPLE_USERS.slice(0, 4), [])
  const skillCount = ALL_SKILLS.length

  return (
    <main>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="pill">A community of {skillCount}+ skills and counting</span>
            <h1>
              Teach what you know.
              <br />
              <span className="grad">Learn what you love.</span>
            </h1>
            <p className="hero-sub">
              SkillSwap pairs people who want to trade skills instead of money. You teach guitar,
              they teach Spanish — everybody grows.
            </p>
            <div className="hero-cta">
              <button className="btn btn-primary btn-lg" onClick={onGetStarted}>
                Find your skill match
              </button>
              <a href="#how" className="btn btn-ghost btn-lg">How it works</a>
            </div>
            <div className="hero-stats">
              {STATS.map((s) => (
                <div key={s.label} className="stat">
                  <strong>{s.num}</strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
          <SwapDemo />
        </div>
      </section>

      <section id="how" className="section container">
        <h2 className="section-title">How SkillSwap works</h2>
        <div className="grid-3">
          {STEPS.map((s) => (
            <div key={s.title} className="card step-card">
              <div className="step-num">{s.icon}</div>
              <h3>{s.title}</h3>
              <p className="muted">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <h2 className="section-title">Meet a few members</h2>
          <p className="section-sub muted">
            Real people, real skills. Every profile lists what they teach and what they hope to learn.
          </p>
          <div className="grid-2">
            {featured.map((u) => (
              <div key={u.id} className="card mini-profile">
                <div className="avatar" aria-hidden>{u.display_name.slice(0, 1)}</div>
                <div className="mini-body">
                  <strong>{u.display_name}</strong>
                  <p className="small muted">{u.location}</p>
                  <p className="small">
                    <span className="heading-label">Teaches:</span> {u.teaches.join(', ')}
                    <br />
                    <span className="heading-label">Learns:</span> {u.learns.join(', ')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section container cta-band">
        <div className="card cta-card">
          <h2>Ready to trade skills, not money?</h2>
          <p className="muted">Join in under two minutes. Your first match is waiting.</p>
          <button className="btn btn-primary btn-lg" onClick={onGetStarted}>
            Get started — it's free
          </button>
        </div>
      </section>
    </main>
  )
}
