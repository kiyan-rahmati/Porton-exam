/** Browser-local workspace data (V1). Same storage keys as V0.10 so existing local data is preserved. */
import { KEYS } from '../config/app.js'
import { readJson, writeJson } from '../core/dom.js'
import type { Session } from '../core/session.js'

export type Difficulty = 'easy' | 'medium' | 'hard'
export type Question = { id: string; subject: string; prompt: string; options: string[]; answer: number; explanation: string; difficulty: Difficulty; points: number }
export type Exam = { id: string; title: string; duration: number; questionIds: string[]; published: boolean; createdAt: string }
export type Result = { id: string; examId: string; examTitle: string; score: number; correct: number; total: number; durationSeconds: number; submittedAt: string }
export type ExamRecord = { name: string; code: string; date: string; count: string; progress: number; status: 'live' | 'scheduled' | 'done' }

export type Course = { id: string; title: string; code: string; instructor: string; learners: number; status: 'active' | 'draft' }
export type Member = { id: string; name: string; email: string; role: 'teacher' | 'student'; group: string; status: 'active' | 'pending' }
export type Announcement = { id: string; title: string; body: string; audience: 'everyone' | 'teachers' | 'students'; createdAt: string }
export type ActivityItem = { id: string; action: string; detail: string; createdAt: string }
export type Operations = { courses: Course[]; members: Member[]; announcements: Announcement[]; activity: ActivityItem[] }

export const seedQuestions: Question[] = [
  { id: 'q-math-01', subject: 'Mathematics', prompt: 'What is the derivative of x²?', options: ['x', '2x', 'x²', '2'], answer: 1, explanation: 'Using the power rule, d(xⁿ)/dx = n·xⁿ⁻¹.', difficulty: 'easy', points: 2 },
  { id: 'q-physics-01', subject: 'Physics', prompt: 'Which unit measures electrical resistance?', options: ['Volt', 'Ampere', 'Ohm', 'Watt'], answer: 2, explanation: 'Electrical resistance is measured in ohms (Ω).', difficulty: 'easy', points: 2 },
  { id: 'q-cs-01', subject: 'Computer Science', prompt: 'Which data structure follows LIFO?', options: ['Queue', 'Stack', 'Tree', 'Graph'], answer: 1, explanation: 'A stack uses Last In, First Out ordering.', difficulty: 'medium', points: 3 },
  { id: 'q-math-02', subject: 'Mathematics', prompt: 'What is the determinant of [[2, 1], [3, 4]]?', options: ['5', '8', '11', '2'], answer: 0, explanation: 'The determinant is (2×4) − (1×3) = 5.', difficulty: 'hard', points: 4 },
]

const seedExams = (): Exam[] => [
  { id: 'exam-demo-01', title: 'Core Knowledge Check', duration: 10, questionIds: seedQuestions.map(q => q.id), published: true, createdAt: new Date().toISOString() },
]

export const seedExamRecords: ExamRecord[] = [
  { name: 'Advanced Mathematics', code: 'MAT-204 · Final assessment', date: 'Today, 10:30', count: '128 / 150', progress: 85, status: 'live' },
  { name: 'Computer Architecture', code: 'CSE-210 · Midterm', date: 'Today, 13:00', count: '0 / 96', progress: 0, status: 'scheduled' },
  { name: 'Physics II', code: 'PHY-202 · Weekly quiz', date: 'Yesterday, 15:00', count: '84 / 84', progress: 100, status: 'done' },
]

export const seedOperations = (): Operations => ({
  courses: [
    { id: 'course-math', title: 'Advanced Mathematics', code: 'MAT-204', instructor: 'Dr. Morgan', learners: 128, status: 'active' },
    { id: 'course-cs', title: 'Computer Architecture', code: 'CSE-210', instructor: 'Prof. Chen', learners: 96, status: 'active' },
    { id: 'course-physics', title: 'Physics II', code: 'PHY-202', instructor: 'Dr. Wilson', learners: 84, status: 'active' },
    { id: 'course-algo', title: 'Algorithms & Design', code: 'CSE-230', instructor: 'Dr. Patel', learners: 112, status: 'draft' },
  ],
  members: [
    { id: 'member-1', name: 'Alex Morgan', email: 'alex.morgan@proton.demo', role: 'teacher', group: 'Mathematics', status: 'active' },
    { id: 'member-2', name: 'Sara Chen', email: 'sara.chen@proton.demo', role: 'teacher', group: 'Computer Science', status: 'active' },
    { id: 'member-3', name: 'Noah Wilson', email: 'noah.wilson@proton.demo', role: 'student', group: 'Physics II', status: 'active' },
    { id: 'member-4', name: 'Mia Patel', email: 'mia.patel@proton.demo', role: 'student', group: 'Algorithms', status: 'pending' },
    { id: 'member-5', name: 'Ethan Brooks', email: 'ethan.brooks@proton.demo', role: 'student', group: 'Mathematics', status: 'active' },
  ],
  announcements: [
    { id: 'notice-1', title: 'Welcome to the new learning term', body: 'Course spaces are ready. Check your schedule and upcoming assessments.', audience: 'everyone', createdAt: new Date().toISOString() },
    { id: 'notice-2', title: 'Assessment preparation', body: 'Teachers can now prepare question banks and draft assessments in the Assessment Center.', audience: 'teachers', createdAt: new Date().toISOString() },
    { id: 'notice-3', title: 'Practice exam available', body: 'Open the Assessment Center to try the Core Knowledge Check exam.', audience: 'students', createdAt: new Date().toISOString() },
  ],
  activity: [],
})

export const loadQuestions = (s: Session): Question[] => readJson<Question[] | null>(s.ns + KEYS.questions, null) ?? [...seedQuestions]
export const saveQuestions = (s: Session, v: Question[]) => writeJson(s.ns + KEYS.questions, v)
export const loadExams = (s: Session): Exam[] => readJson<Exam[] | null>(s.ns + KEYS.exams, null) ?? seedExams()
export const saveExams = (s: Session, v: Exam[]) => writeJson(s.ns + KEYS.exams, v)
export const loadResults = (s: Session): Result[] => readJson<Result[]>(s.ns + KEYS.results(s.user.id), [])
export const saveResults = (s: Session, v: Result[]) => writeJson(s.ns + KEYS.results(s.user.id), v)
export const loadExamRecords = (s: Session): ExamRecord[] => readJson<ExamRecord[] | null>(s.ns + KEYS.examRecords, null) ?? seedExamRecords.map(r => ({ ...r }))
export const saveExamRecords = (s: Session, v: ExamRecord[]) => writeJson(s.ns + KEYS.examRecords, v)

export function loadOperations(s: Session): Operations {
  const saved = readJson<Partial<Operations>>(s.ns + KEYS.operations(s.user.id), {})
  return { ...seedOperations(), ...saved }
}
export const saveOperations = (s: Session, v: Operations) => writeJson(s.ns + KEYS.operations(s.user.id), v)

export function recordActivity(ops: Operations, action: string, detail: string): void {
  ops.activity.unshift({ id: crypto.randomUUID(), action, detail, createdAt: new Date().toISOString() })
  ops.activity = ops.activity.slice(0, 60)
}
