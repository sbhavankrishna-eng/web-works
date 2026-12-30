export const SKILL_CATEGORIES = [
  {
    name: 'Technology',
    skills: ['Python', 'JavaScript', 'React', 'TypeScript', 'UI/UX Design', 'Data Analysis'],
  },
  {
    name: 'Business & Marketing',
    skills: ['Excel', 'Digital Marketing', 'Communication', 'Public Speaking'],
  },
  {
    name: 'Design & Media',
    skills: ['Graphic Design', 'Video Editing', 'Photography', 'Watercolor Painting', 'Calligraphy', 'Creative Writing'],
  },
  {
    name: 'Languages',
    skills: ['Spanish', 'French', 'Italian', 'German', 'Portuguese', 'Korean', 'Hindi', 'Arabic'],
  },
  {
    name: 'Music',
    skills: ['Guitar', 'Piano', 'Music Production', 'Singing'],
  },
  {
    name: 'Food & Drink',
    skills: ['Pasta Making', 'Patisserie', 'Wine Tasting', 'Barbecue', 'Indian Cooking'],
  },
  {
    name: 'Wellness & Sport',
    skills: ['Yoga', 'Meditation', 'Nutrition', 'Swimming', 'Surfing', 'Taekwondo'],
  },
  {
    name: 'Dance & Movement',
    skills: ['Salsa Dancing', 'Bollywood Dance'],
  },
  {
    name: 'Life & Hobbies',
    skills: ['Chess', 'Home Brewing'],
  },
]

export const ALL_SKILLS = SKILL_CATEGORIES.flatMap((c) => c.skills)

export const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert']
export const LEARNING_MODES = ['Online', 'Offline', 'Both']

export function categoryOf(skill) {
  const found = SKILL_CATEGORIES.find((c) =>
    c.skills.some((s) => s.toLowerCase() === skill.trim().toLowerCase())
  )
  return found ? found.name : 'Other'
}

/** Skills across all categories whose name contains the query (case-insensitive). */
export function searchSkills(query) {
  const q = query.trim().toLowerCase()
  if (!q) return SKILL_CATEGORIES
  return SKILL_CATEGORIES.map((c) => ({
    ...c,
    skills: c.skills.filter((s) => s.toLowerCase().includes(q)),
  })).filter((c) => c.skills.length > 0)
}
