// Rule-based skill-matching algorithm. This is transparent scoring logic,
// not a trained model — every match shows the exact reasons behind its score.

export const WEIGHTS = {
  exactExchange: 40, // you learn exactly what they teach
  exactReverse: 40, // they learn exactly what you teach
  categoryExchange: 20, // you learn something in a category they teach
  categoryReverse: 20, // they learn something in a category you teach
  sharedLearning: 15, // you want to learn the same things (buddy potential)
  modeCompatible: 5, // they can meet in a setting that works for you
}

export const PROFICIENCY_RANK = { Beginner: 1, Intermediate: 2, Advanced: 3, Expert: 4 }

export function modesCompatible(a, b) {
  if (!a || !b) return true
  const A = String(a).toLowerCase()
  const B = String(b).toLowerCase()
  return A === 'both' || B === 'both' || A === B
}

export const MATCH_GUIDE = {
  excellent: 'Excellent match — a near-perfect two-way exchange.',
  strong: 'Strong match — clear value for both of you.',
  good: 'Good match — useful overlap with room to explore.',
  partial: 'Partial match — limited overlap right now.',
}

function norm(skill) {
  return String(skill || '').trim().toLowerCase()
}

function categoriesOf(profile, field) {
  const set = new Set()
  for (const skill of profile[field] || []) set.add(categoryOfNorm(skill))
  return set
}

function categoryOfNorm(skill) {
  const s = norm(skill)
  for (const cat of CATEGORY_LOOKUP.keys()) {
    if (CATEGORY_LOOKUP.get(cat).has(s)) return cat
  }
  return 'other'
}

// Built lazily from the catalog to keep this module decoupled from skills.js
import { SKILL_CATEGORIES } from './skills.js'
const CATEGORY_LOOKUP = new Map(
  SKILL_CATEGORIES.map((c) => [c.name, new Set(c.skills.map((s) => norm(s)))])
)

/**
 * Score how well `viewer` and `other` can help each other.
 * Returns { score, reasons, exactTeachesViewer, exactTeachesOther, sharedLearning, categoryOverlaps }.
 * `score` is 0-100; `reasons` is a human-readable list explaining every point awarded.
 */
export function matchProfile(viewer, other) {
  const viewerLearns = (viewer.learns || []).map(norm)
  const viewerTeaches = (viewer.teaches || []).map(norm)
  const otherLearns = (other.learns || []).map(norm)
  const otherTeaches = (other.teaches || []).map(norm)

  const reasons = []
  let score = 0

  // 1. Exact two-way exchange (the classic skill swap)
  const exactTeachesViewer = otherTeaches.filter((s) => viewerLearns.includes(s))
  const exactTeachesOther = viewerTeaches.filter((s) => otherLearns.includes(s))

  if (exactTeachesViewer.length && exactTeachesOther.length) {
    score += WEIGHTS.exactExchange + WEIGHTS.exactReverse
    reasons.push({
      title: 'Perfect two-way exchange',
      detail: `You learn ${exactTeachesViewer.join(', ')} while they learn ${exactTeachesOther.join(', ')} — you each give and get.`,
    })
  } else if (exactTeachesViewer.length) {
    score += WEIGHTS.exactExchange
    reasons.push({
      title: 'They teach what you want to learn',
      detail: `They offer ${exactTeachesViewer.join(', ')} — exactly on your learning list.`,
    })
  } else if (exactTeachesOther.length) {
    score += WEIGHTS.exactReverse
    reasons.push({
      title: 'You teach what they want to learn',
      detail: `They are looking for ${exactTeachesOther.join(', ')}, which you teach.`,
    })
  }

  // 2. Category-level overlap (same field, different skills)
  const viewerLearnsCats = new Set(viewerLearns.map(categoryOfNorm))
  const otherTeachesCats = categoriesOf(other, 'teaches')
  const otherLearnsCats = new Set(otherLearns.map(categoryOfNorm))
  const viewerTeachesCats = categoriesOf(viewer, 'teaches')

  const categoryOverlaps = []
  const catExchange = [...viewerLearnsCats].filter((c) => otherTeachesCats.has(c) && c !== 'other')
  const catReverse = [...otherLearnsCats].filter((c) => viewerTeachesCats.has(c) && c !== 'other')

  if (catExchange.length) {
    score += WEIGHTS.categoryExchange
    categoryOverlaps.push(...catExchange)
    if (!exactTeachesViewer.length) {
      reasons.push({
        title: `They teach in your learning areas`,
        detail: `You want to grow in ${catExchange.join(', ')} and that is where they teach.`,
      })
    }
  }
  if (catReverse.length) {
    score += WEIGHTS.categoryReverse
    categoryOverlaps.push(...catReverse)
    if (!exactTeachesOther.length) {
      reasons.push({
        title: 'They want to learn in your teaching areas',
        detail: `They hope to pick up skills in ${catReverse.join(', ')} — your home turf.`,
      })
    }
  }

  // 3. Shared learning goals (learning buddies)
  const sharedLearning = viewerLearns.filter((s) => otherLearns.includes(s))
  if (sharedLearning.length) {
    score += WEIGHTS.sharedLearning
    reasons.push({
      title: 'Learning buddies',
      detail: `You both want to learn ${sharedLearning.join(', ')} — progress is easier together.`,
    })
  }

  // 4. Practical fit: learning mode and teaching proficiency (bonus on top of skill overlap)
  if (score > 0 && modesCompatible(viewer.learning_mode, other.learning_mode)) {
    score += WEIGHTS.modeCompatible
    const setting = other.learning_mode === 'Both' ? 'online or in person' : other.learning_mode.toLowerCase()
    reasons.push({
      title: 'Practical fit',
      detail: `They work ${setting}, which suits your preferred learning mode${
        other.availability ? ` (${other.availability})` : ''
      }.`,
    })
  }
  const teachRank = PROFICIENCY_RANK[other.proficiency] || 2
  if (exactTeachesViewer.length && teachRank >= 3) {
    reasons.push({
      title: `Taught by a ${other.proficiency.toLowerCase()}`,
      detail: `They rate their ${exactTeachesViewer.join(', ')} skills at ${other.proficiency} level, so you learn from real depth.`,
    })
  }

  score = Math.max(0, Math.min(100, Math.round(score)))

  const tier = score >= 75 ? 'excellent' : score >= 50 ? 'strong' : score >= 25 ? 'good' : 'partial'

  if (!reasons.length) {
    reasons.push({
      title: 'Little overlap today',
      detail: 'No direct or category overlap yet — updating your skills lists may reveal matches.',
    })
  }

  return {
    score,
    tier,
    reasons,
    exactTeachesViewer,
    exactTeachesOther,
    sharedLearning,
    categoryOverlaps,
  }
}

/** Rank all community members for a viewer, strongest first. */
export function findMatches(viewer, allProfiles) {
  if (!viewer) return []
  return allProfiles
    .filter((p) => p.id !== viewer.id)
    .map((p) => ({ user: p, ...matchProfile(viewer, p) }))
    .sort((a, b) => b.score - a.score || a.user.display_name.localeCompare(b.user.display_name))
}
