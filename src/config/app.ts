/** Central application configuration. Keep storage keys stable: they hold user data. */
export const APP = {
  name: 'Proton Exam',
  version: '1.0.0',
  releaseLabel: 'Proton Exam — Version 1',
  /** V1 has no deployed backend. Everything persists in this browser only. */
  backend: 'none' as 'none' | 'php' | 'csharp',
} as const

export const KEYS = {
  prefs: 'proton-workspace-preferences',
  examRecords: 'proton-exam-records',
  questions: 'proton:v0.9:questions',
  exams: 'proton:v0.9:exams',
  results: (uid: string) => `proton:v0.9:results:${uid}`,
  operations: (uid: string) => `proton:v0.10:operations:${uid}`,
  plan: (uid: string) => `proton:v1:plan:${uid}`,
  demo: 'proton:v1:demo-session',
} as const

export const THEMES = ['violet', 'ocean', 'emerald', 'rose', 'amber', 'crimson', 'sapphire', 'mint', 'sunset', 'graphite', 'lavender', 'cyber'] as const
export type ThemeId = (typeof THEMES)[number]
