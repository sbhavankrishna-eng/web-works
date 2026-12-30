export const SKILL_CATEGORIES = [
  {
    name: 'Technology',
    skills: ['React', 'TypeScript', 'Python', 'UI Design', 'Data Analysis'],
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
    name: 'Creative',
    skills: ['Photography', 'Watercolor Painting', 'Calligraphy', 'Creative Writing'],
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
    skills: ['Public Speaking', 'Chess', 'Home Brewing'],
  },
]

export const ALL_SKILLS = SKILL_CATEGORIES.flatMap((c) => c.skills)

export function categoryOf(skill) {
  const found = SKILL_CATEGORIES.find((c) =>
    c.skills.some((s) => s.toLowerCase() === skill.trim().toLowerCase())
  )
  return found ? found.name : 'Other'
}
