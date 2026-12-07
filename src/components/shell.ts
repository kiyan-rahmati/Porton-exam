import { esc, on, $ } from '../core/dom.js'
import { getLang, tc } from '../core/i18n.js'
import { icon } from '../core/icons.js'
import { getPrefs, updatePrefs } from '../core/prefs.js'
import { currentPath, navigate, resolve, type RouteContext, type View } from '../core/router.js'
import { endSession, type Session } from '../core/session.js'
import { APP } from '../config/app.js'
import { toast } from '../core/toast.js'
import { brand } from './logo.js'

const app = () => document.getElementById('app') as HTMLElement
let pendingScroll: string | null = null

const NAV = [
  { path: '/app', key: 'overview', icon: 'layout' },
  { path: '/app/assessment', key: 'assessment', icon: 'clipboard' },
  { path: '/app/operations', key: 'operations', icon: 'shield' },
  { path: '/app/reports', key: 'reports', icon: 'chart' },
  { path: '/app/settings', key: 'settings', icon: 'settings' },
] as const

const tools = () => `<button type="button" class="icon-btn" data-lang-toggle aria-label="${esc(tc('language'))}"><span class="lang-pill">${getLang() === 'en' ? 'فا' : 'EN'}</span></button>
  <button type="button" class="icon-btn" data-mode-toggle aria-label="${esc(getPrefs().dark ? tc('light') : tc('dark'))}">${icon(getPrefs().dark ? 'sun' : 'moon')}</button>`

function publicHeader(session: Session | null): string {
  const link = (scroll: string, label: string) => `<a href="#/" data-scroll="${scroll}">${esc(label)}</a>`
  return `<header class="site-header"><div class="site-header__in">
    ${brand()}
    <nav class="site-nav" aria-label="Primary">
      <a href="#/" ${currentPath() === '/' ? 'aria-current="page"' : ''}>${esc(tc('home'))}</a>
      ${link('features', tc('features'))}${link('how', tc('howItWorks'))}
      <a href="#/plans" ${currentPath() === '/plans' ? 'aria-current="page"' : ''}>${esc(tc('plans'))}</a>
      ${link('faq', tc('faq'))}
    </nav>
    <div class="site-actions">${tools()}
      ${session
        ? `<a class="btn btn--primary btn--sm" href="#/app">${esc(tc('overview'))}</a>`
        : `<a class="btn btn--ghost btn--sm hide-sm" href="#/login">${esc(tc('login'))}</a><a class="btn btn--primary btn--sm" href="#/register">${esc(tc('register'))}</a>`}
      <button type="button" class="icon-btn nav-burger" data-nav-toggle aria-label="${esc(tc('menu'))}" aria-expanded="false">${icon('menu')}</button>
    </div></div>
    <div class="mobile-nav" id="mobile-nav">
      <a href="#/">${esc(tc('home'))}</a>${link('features', tc('features'))}${link('how', tc('howItWorks'))}
      <a href="#/plans">${esc(tc('plans'))}</a>${link('faq', tc('faq'))}
      ${session ? `<a href="#/app">${esc(tc('overview'))}</a>` : `<a href="#/login">${esc(tc('login'))}</a><a href="#/register">${esc(tc('register'))}</a><a href="#/demo">${esc(tc('tryDemo'))}</a>`}
    </div></header>`
}

function footer(): string {
  const fa = getLang() === 'fa'
  return `<footer class="site-footer"><div class="site-footer__in">
    <div class="footer-brand">${brand()}<p>${esc(fa ? 'پلتفرم ارزیابی و مدیریت آموزش.' : 'Assessment and learning management platform.')}</p>
      <p class="muted small">${esc(fa ? 'نسخه ۱ · نمونه اولیه مبتنی بر مرورگر، بدون سرور' : 'Version 1 · browser-based prototype, no server yet')}</p></div>
    <div><h4>${esc(fa ? 'محصول' : 'Product')}</h4><a href="#/" data-scroll="features">${esc(tc('features'))}</a><a href="#/" data-scroll="how">${esc(tc('howItWorks'))}</a><a href="#/plans">${esc(tc('plans'))}</a><a href="#/" data-scroll="faq">${esc(tc('faq'))}</a></div>
    <div><h4>${esc(fa ? 'شروع' : 'Get started')}</h4><a href="#/demo">${esc(tc('tryDemo'))}</a><a href="#/login">${esc(tc('login'))}</a><a href="#/register">${esc(tc('register'))}</a></div>
    <div><h4>${esc(fa ? 'پروژه' : 'Project')}</h4><a href="https://github.com/kiyan-rahmati/Porton-exam" target="_blank" rel="noopener noreferrer">GitHub</a><span class="muted small">${esc(APP.releaseLabel)}</span></div>
    </div><div class="site-footer__legal">© ${new Date().getFullYear()} Proton Exam</div></footer>`
}

function workspaceShell(view: View, session: Session): string {
  const path = currentPath()
  const roleLabel = tc(session.user.role)
  const items = NAV.map(item => `<a class="side-link" href="#${item.path}" ${path === item.path ? 'aria-current="page"' : ''}>${icon(item.icon)}<span>${esc(tc(item.key))}</span></a>`).join('')
  return `<div class="ws">
    <aside class="ws__side" id="sidebar" aria-label="Workspace">
      <div class="ws__brand">${brand('#/app')}</div>
      <nav class="ws__nav">${items}</nav>
      <div class="ws__user">
        <div class="avatar" aria-hidden="true">${esc(session.user.name.trim().charAt(0).toUpperCase())}</div>
        <div class="ws__user-text"><b>${esc(session.user.name)}</b><small>${esc(roleLabel)}</small></div>
        <button type="button" class="icon-btn" data-logout aria-label="${esc(tc('logout'))}">${icon('logout')}</button>
      </div>
    </aside>
    <div class="ws__scrim" data-side-close></div>
    <div class="ws__body">
      <header class="ws__top">
        <button type="button" class="icon-btn ws__burger" data-side-toggle aria-label="${esc(tc('menu'))}">${icon('menu')}</button>
        <h1 class="ws__title">${esc(view.title)}</h1>
        <div class="ws__tools">${session.demo ? `<span class="badge badge--demo">${esc(tc('demoBadge'))}${session.readOnly ? ' · ' + (getLang() === 'fa' ? 'فقط‌خواندنی' : 'read-only') : ''}</span>` : ''}${tools()}</div>
      </header>
      ${session.demo ? `<div class="demo-banner">${icon('eye', 16)}<span>${esc(getLang() === 'fa' ? 'شما در محیط دمو هستید؛ داده‌ها فقط در همین مرورگر و جدا از حساب‌های واقعی ذخیره می‌شوند.' : 'You are in the demo environment. Data stays in this browser and is separate from real accounts.')}</span></div>` : ''}
      <main id="main" class="ws__main view-enter" tabindex="-1">${view.html}</main>
    </div></div>`
}

export function drawView(view: View, ctx: RouteContext): void {
  const root = app()
  if (view.layout === 'workspace' && ctx.session) {
    root.innerHTML = workspaceShell(view, ctx.session)
  } else {
    root.innerHTML = `${publicHeader(ctx.session)}<main id="main" class="view-enter" tabindex="-1">${view.html}</main>${view.layout === 'auth' ? '' : footer()}`
  }
  observeReveals()
  if (pendingScroll) {
    const target = document.getElementById(pendingScroll)
    pendingScroll = null
    if (target) window.setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
  }
}

function observeReveals(): void {
  const items = Array.from(document.querySelectorAll<HTMLElement>('.reveal'))
  if (!('IntersectionObserver' in window)) return items.forEach(el => el.classList.add('is-visible'))
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target) }
  }), { threshold: 0.12, rootMargin: '0px 0px -30px 0px' })
  items.forEach(el => observer.observe(el))
}

/** Global header/sidebar behaviour. Called once. */
export function bindShell(): void {
  on(document, 'click', '[data-lang-toggle]', () => { updatePrefs({ language: getLang() === 'en' ? 'fa' : 'en' }); resolve() })
  on(document, 'click', '[data-mode-toggle]', () => { updatePrefs({ dark: !getPrefs().dark }); resolve() })
  on(document, 'click', '[data-logout]', () => { endSession(); toast(getLang() === 'fa' ? 'از حساب خارج شدید.' : 'You have been signed out.', 'info'); navigate('/') })
  on(document, 'click', '[data-nav-toggle]', (_e, el) => {
    const open = $('#mobile-nav')?.classList.toggle('is-open')
    el.setAttribute('aria-expanded', String(Boolean(open)))
  })
  on(document, 'click', '.mobile-nav a', () => $('#mobile-nav')?.classList.remove('is-open'))
  on(document, 'click', '[data-side-toggle]', () => $('.ws')?.classList.toggle('side-open'))
  on(document, 'click', '[data-side-close], .ws__nav a', () => $('.ws')?.classList.remove('side-open'))
  on(document, 'click', '[data-scroll]', (event, el) => {
    event.preventDefault()
    const id = el.dataset.scroll as string
    $('#mobile-nav')?.classList.remove('is-open')
    if (currentPath() === '/') document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    else { pendingScroll = id; navigate('/') }
  })
}

