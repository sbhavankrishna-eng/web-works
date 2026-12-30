import { categoryOf } from '../lib/skills.js'

export function SkillTag({ skill, kind = 'neutral', onRemove }) {
  return (
    <span className={`tag tag-${kind}`}>
      {skill}
      {onRemove && (
        <button className="tag-remove" aria-label={`Remove ${skill}`} onClick={() => onRemove(skill)}>
          ×
        </button>
      )}
    </span>
  )
}

export function SkillList({ skills, kind }) {
  if (!skills || !skills.length) return <p className="muted small">None listed yet</p>
  return (
    <div className="tag-row">
      {skills.map((s) => (
        <SkillTag key={s} skill={s} kind={kind} />
      ))}
    </div>
  )
}

export function CategoryChip({ skill }) {
  return <span className="cat-chip">{categoryOf(skill)}</span>
}
