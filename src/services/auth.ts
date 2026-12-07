/**
 * DEMO AUTHENTICATION — NOT SECURE.
 * Users and sessions live in localStorage, which the visitor fully controls, and SHA-256 is not a
 * password-hardening algorithm. This exists only to exercise the interface. Production authentication
 * must be replaced by a server-side provider (planned: PHP / ASP.NET Core) behind the AuthProvider interface.
 */
export type UserRole = 'admin' | 'teacher' | 'student'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt: string
}

export type AuthErrorCode = 'invalid_credentials' | 'name_required' | 'email_invalid' | 'password_short' | 'password_mismatch' | 'email_taken'

export class AuthError extends Error {
  constructor(public readonly code: AuthErrorCode) {
    super(code)
    this.name = 'AuthError'
  }
}

/** Contract a real backend implementation must satisfy. */
export interface AuthProvider {
  readonly kind: 'local-demo' | 'server'
  initialize(): Promise<AuthUser | null>
  current(): AuthUser | null
  signIn(email: string, password: string): Promise<AuthUser>
  signUp(name: string, email: string, password: string): Promise<AuthUser>
  signOut(): void
}

interface StoredUser extends AuthUser {
  passwordHash: string
}

const USERS_KEY = 'proton-exam:v0.3:users'
const SESSION_KEY = 'proton-exam:v0.3:session'
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const demoAccounts = [
  { name: 'Proton Administrator', email: 'admin@proton.exam', password: 'ProtonAdmin123!', role: 'admin' as const },
  { name: 'Proton Teacher', email: 'teacher@proton.exam', password: 'ProtonTeacher123!', role: 'teacher' as const },
  { name: 'Proton Student', email: 'student@proton.exam', password: 'ProtonStudent123!', role: 'student' as const },
]

const toPublic = ({ passwordHash: _hash, ...user }: StoredUser): AuthUser => user

function readUsers(): StoredUser[] {
  try {
    const value = localStorage.getItem(USERS_KEY)
    return value ? (JSON.parse(value) as StoredUser[]) : []
  } catch {
    return []
  }
}

const writeUsers = (users: StoredUser[]) => localStorage.setItem(USERS_KEY, JSON.stringify(users))

async function hashPassword(password: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password))
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
}

function startSession(userId: string) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId, createdAt: new Date().toISOString() }))
}

export const localDemoAuth: AuthProvider = {
  kind: 'local-demo',

  async initialize() {
    const users = readUsers()
    for (const demo of demoAccounts) {
      if (!users.some(user => user.email === demo.email)) {
        users.push({
          id: crypto.randomUUID(),
          name: demo.name,
          email: demo.email,
          role: demo.role,
          createdAt: new Date().toISOString(),
          passwordHash: await hashPassword(demo.password),
        })
      }
    }
    writeUsers(users)
    return this.current()
  },

  current() {
    try {
      const session = localStorage.getItem(SESSION_KEY)
      if (!session) return null
      const { userId } = JSON.parse(session) as { userId: string }
      const user = readUsers().find(item => item.id === userId)
      return user ? toPublic(user) : null
    } catch {
      return null
    }
  },

  async signIn(email, password) {
    const normalized = email.trim().toLowerCase()
    const user = readUsers().find(item => item.email === normalized)
    if (!user || user.passwordHash !== (await hashPassword(password))) throw new AuthError('invalid_credentials')
    startSession(user.id)
    return toPublic(user)
  },

  async signUp(name, email, password) {
    const normalized = email.trim().toLowerCase()
    if (!name.trim()) throw new AuthError('name_required')
    if (!EMAIL_PATTERN.test(normalized)) throw new AuthError('email_invalid')
    if (password.length < 8) throw new AuthError('password_short')
    const users = readUsers()
    if (users.some(user => user.email === normalized)) throw new AuthError('email_taken')
    const user: StoredUser = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: normalized,
      role: 'student', // self-registration always creates a Student
      createdAt: new Date().toISOString(),
      passwordHash: await hashPassword(password),
    }
    users.push(user)
    writeUsers(users)
    startSession(user.id)
    return toPublic(user)
  },

  signOut() {
    localStorage.removeItem(SESSION_KEY)
  },
}

/** The provider the app uses. Swap this single binding when a real backend exists. */
export const auth: AuthProvider = localDemoAuth
