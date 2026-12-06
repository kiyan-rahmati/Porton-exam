export type UserRole = 'admin' | 'teacher' | 'student'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt: string
}

interface StoredUser extends AuthUser {
  passwordHash: string
}

const USERS_KEY = 'proton-exam:v0.3:users'
const SESSION_KEY = 'proton-exam:v0.3:session'

const demoAccounts = [
  { name: 'Proton Administrator', email: 'admin@proton.exam', password: 'ProtonAdmin123!', role: 'admin' as const },
  { name: 'Proton Teacher', email: 'teacher@proton.exam', password: 'ProtonTeacher123!', role: 'teacher' as const },
  { name: 'Proton Student', email: 'student@proton.exam', password: 'ProtonStudent123!', role: 'student' as const },
]

function toPublicUser(user: StoredUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  }
}

function readUsers(): StoredUser[] {
  try {
    const value = localStorage.getItem(USERS_KEY)
    return value ? JSON.parse(value) as StoredUser[] : []
  } catch {
    return []
  }
}

function writeUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(password)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
}

export async function initializeAuth(): Promise<AuthUser | null> {
  let users = readUsers()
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
  return getCurrentUser()
}

export function getCurrentUser(): AuthUser | null {
  try {
    const session = localStorage.getItem(SESSION_KEY)
    if (!session) return null
    const { userId } = JSON.parse(session) as { userId: string }
    const user = readUsers().find(item => item.id === userId)
    if (!user) return null
    return toPublicUser(user)
  } catch {
    return null
  }
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  const normalizedEmail = email.trim().toLowerCase()
  const user = readUsers().find(item => item.email === normalizedEmail)
  if (!user || user.passwordHash !== await hashPassword(password)) {
    throw new Error('The email or password is incorrect.')
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, createdAt: new Date().toISOString() }))
  return toPublicUser(user)
}

export async function signUp(name: string, email: string, password: string): Promise<AuthUser> {
  const normalizedEmail = email.trim().toLowerCase()
  if (!name.trim()) throw new Error('Please enter your name.')
  if (password.length < 8) throw new Error('Password must contain at least 8 characters.')
  const users = readUsers()
  if (users.some(user => user.email === normalizedEmail)) {
    throw new Error('An account with this email already exists.')
  }
  const user: StoredUser = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    role: 'student',
    createdAt: new Date().toISOString(),
    passwordHash: await hashPassword(password),
  }
  users.push(user)
  writeUsers(users)
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, createdAt: new Date().toISOString() }))
  const { passwordHash: _passwordHash, ...safeUser } = user
  return safeUser
}

export function signOut() {
  localStorage.removeItem(SESSION_KEY)
}
