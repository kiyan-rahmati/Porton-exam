import { KEYS } from '../config/app.js'
import { auth, type AuthUser, type UserRole } from '../services/auth.js'

export interface Session {
  user: AuthUser
  /** Public demo session: separate data namespace, nothing is shared with real local accounts. */
  demo: boolean
  /** Demo administrator is read-only so no admin controls are exposed publicly. */
  readOnly: boolean
  /** Storage namespace prefix. */
  ns: string
}

const demoUser = (role: UserRole): AuthUser => ({
  id: `demo-${role}`,
  name: role === 'admin' ? 'Demo Administrator' : role === 'teacher' ? 'Demo Teacher' : 'Demo Student',
  email: `${role}@demo.proton.exam`,
  role,
  createdAt: new Date().toISOString(),
})

export function getSession(): Session | null {
  const demoRole = sessionStorage.getItem(KEYS.demo) as UserRole | null
  if (demoRole === 'admin' || demoRole === 'teacher' || demoRole === 'student') {
    return { user: demoUser(demoRole), demo: true, readOnly: demoRole === 'admin', ns: 'demo:' }
  }
  const user = auth.current()
  return user ? { user, demo: false, readOnly: false, ns: '' } : null
}

export function startDemo(role: UserRole): Session {
  sessionStorage.setItem(KEYS.demo, role)
  return getSession() as Session
}

export function endSession(): void {
  sessionStorage.removeItem(KEYS.demo)
  auth.signOut()
}
