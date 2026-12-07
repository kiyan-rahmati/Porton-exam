import type { Session } from './session.js'
import { getSession } from './session.js'

export type Layout = 'public' | 'auth' | 'workspace'

export interface View {
  title: string
  layout: Layout
  html: string
  /** Called after the view HTML is in the DOM. May return a cleanup function. */
  mount?: (root: HTMLElement) => void | (() => void)
}

export interface RouteContext {
  path: string
  session: Session | null
}

export interface RouteDef {
  access: 'public' | 'guest' | 'auth'
  handler: (ctx: RouteContext) => View
}

let table: Record<string, RouteDef> = {}
let draw: (view: View, ctx: RouteContext) => void = () => {}
let notFound: (ctx: RouteContext) => View
let cleanup: (() => void) | void

export const currentPath = (): string => {
  const raw = location.hash.replace(/^#/, '')
  const path = raw.split('?')[0]
  return path.startsWith('/') ? path.replace(/\/+$/, '') || '/' : '/'
}

export function navigate(path: string): void {
  if (currentPath() === path && location.hash === `#${path}`) {
    resolve()
    return
  }
  location.hash = `#${path}`
}

export function startRouter(routes: Record<string, RouteDef>, render: typeof draw, missing: typeof notFound): void {
  table = routes
  draw = render
  notFound = missing
  window.addEventListener('hashchange', resolve)
  resolve()
}

export function resolve(): void {
  const path = currentPath()
  const session = getSession()
  const ctx: RouteContext = { path, session }
  const route = table[path]
  if (typeof cleanup === 'function') cleanup()
  cleanup = undefined
  if (!route) return paint(notFound(ctx), ctx)
  if (route.access === 'auth' && !session) return navigate('/login')
  if (route.access === 'guest' && session) return navigate('/app')
  paint(route.handler(ctx), ctx)
}

function paint(view: View, ctx: RouteContext): void {
  draw(view, ctx)
  document.title = `${view.title} · Proton Exam`
  const main = document.getElementById('main')
  if (main && view.mount) cleanup = view.mount(main)
  window.scrollTo({ top: 0, behavior: 'auto' })
}
