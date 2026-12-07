export type ApiCourse = { id: string; title: string; code: string; description: string; createdAt: string }
export type ApiQuestion = { id: string; subject: string; prompt: string; options: string[]; difficulty: 'easy' | 'medium' | 'hard'; points: number; explanation: string; createdAt: string }
export type ApiExam = { id: string; title: string; durationMinutes: number; isPublished: boolean; createdAt: string }
export type ApiAttemptResult = { id: string; correctAnswers: number; totalQuestions: number; scorePercent: number; submittedAt: string }

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message)
    this.name = 'ApiError'
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!apiBaseUrl) throw new ApiError('VITE_API_BASE_URL is not configured. The browser demo remains available.', 0)
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers }
  })
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { title?: string; detail?: string } | null
    throw new ApiError(body?.detail || body?.title || `API request failed (${response.status})`, response.status)
  }
  if (response.status === 204) return undefined as T
  return await response.json() as T
}

export const protonApi = {
  health: () => request<{ service: string; version: string; status: string; utc: string }>('/api/health'),
  courses: () => request<ApiCourse[]>('/api/courses'),
  createCourse: (input: { title: string; code?: string; description?: string }) =>
    request<ApiCourse>('/api/courses', { method: 'POST', body: JSON.stringify(input) }),
  questions: (subject?: string) => request<ApiQuestion[]>(`/api/questions${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`),
  createQuestion: (input: { subject: string; prompt: string; options: string[]; correctOption: number; explanation?: string; difficulty: string; points: number }) =>
    request<ApiQuestion>('/api/questions', { method: 'POST', body: JSON.stringify(input) }),
  exams: () => request<ApiExam[]>('/api/exams'),
  createExam: (input: { title: string; durationMinutes: number; questionIds: string[]; publish: boolean }) =>
    request<ApiExam>('/api/exams', { method: 'POST', body: JSON.stringify(input) }),
  submitAttempt: (examId: string, answers: Record<string, number>, startedAt: string) =>
    request<ApiAttemptResult>(`/api/exams/${examId}/attempts`, {
      method: 'POST', body: JSON.stringify({ answers, startedAt })
    })
}
