import './styles/index.css'
import { bindShell, drawView } from './components/shell.js'
import { tc } from './core/i18n.js'
import { loadPrefs } from './core/prefs.js'
import { startRouter, type RouteContext, type RouteDef, type View } from './core/router.js'
import { esc } from './core/dom.js'
import { auth } from './services/auth.js'
import { adminDashboard } from './pages/admin/dashboard.js'
import { loginPage, registerPage } from './pages/auth/auth.js'
import { demoPage } from './pages/public/demo.js'
import { homePage } from './pages/public/home.js'
import { plansPage } from './pages/public/plans.js'
import { studentDashboard } from './pages/student/dashboard.js'
import { teacherDashboard } from './pages/teacher/dashboard.js'
import { assessmentPage } from './pages/workspace/assessment.js'
import { operationsPage } from './pages/workspace/operations.js'
import { reportsPage } from './pages/workspace/reports.js'
import { settingsPage } from './pages/workspace/settings.js'
import type { Session } from './core/session.js'

const needSession = (ctx: RouteContext): Session => ctx.session as Session

/** Application route table. Public pages, auth pages and role-aware workspace pages are kept separate. */
const routes: Record<string, RouteDef> = {
  '/': { access: 'public', handler: () => homePage() },
  '/plans': { access: 'public', handler: () => plansPage() },
  '/demo': { access: 'public', handler: () => demoPage() },
  '/login': { access: 'guest', handler: () => loginPage() },
  '/register': { access: 'guest', handler: () => registerPage() },
  '/app': {
    access: 'auth',
    handler: ctx => {
      const s = needSession(ctx)
      return s.user.role === 'admin' ? adminDashboard(s) : s.user.role === 'teacher' ? teacherDashboard(s) : studentDashboard(s)
    },
  },
  '/app/assessment': { access: 'auth', handler: ctx => assessmentPage(needSession(ctx)) },
  '/app/operations': { access: 'auth', handler: ctx => operationsPage(needSession(ctx)) },
  '/app/reports': { access: 'auth', handler: ctx => reportsPage(needSession(ctx)) },
  '/app/settings': { access: 'auth', handler: ctx => settingsPage(needSession(ctx)) },
}

const notFound = (): View => ({
  title: tc('notFoundTitle'), layout: 'public',
  html: `<section class="section page-head"><div class="wrap"><span class="kicker">404</span><h1>${esc(tc('notFoundTitle'))}</h1><p class="lead">${esc(tc('notFoundText'))}</p><a class="btn btn--primary" href="#/">${esc(tc('backHome'))}</a></div></section>`,
})

async function boot(): Promise<void> {
  loadPrefs()
  await auth.initialize()
  bindShell()
  startRouter(routes, drawView, notFound)
}

void boot()
