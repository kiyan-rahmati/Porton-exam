import { esc, on, $ } from '../../core/dom.js'
import { getLang, tc } from '../../core/i18n.js'
import { icon } from '../../core/icons.js'
import { openModal } from '../../core/modal.js'
import { navigate, type View } from '../../core/router.js'
import { getSession } from '../../core/session.js'
import { toast } from '../../core/toast.js'
import { billing, PLANS, tp, type Plan, type PlanId } from '../../services/billing.js'
import { enquiryModal } from './enquiry.js'

const ALL_FEATURES: Plan['includes'] = ['bilingual', 'themes', 'announcements', 'csv', 'reports', 'priority', 'api', 'onboarding']

const planName = (id: PlanId) => tp(id)
const planDesc = (id: PlanId) => tp(`${id}Desc` as 'freeDesc')

function priceBlock(plan: Plan): string {
  return plan.period === 'custom'
    ? `<span class="plan__amount">${esc(tp('custom'))}</span>`
    : `<span class="plan__amount">${esc(plan.price)}</span><span class="plan__per">${esc(tp('perMonth'))}</span>`
}

export function plansCards(): string {
  const selected = billing.currentPlan(getSession()?.user.id ?? 'guest')
  return `<div class="plan-grid">${PLANS.map(plan => `
    <article class="plan reveal ${plan.featured ? 'plan--featured' : ''}" data-plan-card="${plan.id}">
      ${plan.featured ? `<span class="plan__flag">${esc(tp('popular'))}</span>` : ''}
      <h3>${esc(planName(plan.id))}</h3>
      <p class="plan__desc">${esc(planDesc(plan.id))}</p>
      <div class="plan__price">${priceBlock(plan)}</div>
      <ul class="plan__list">
        <li><b>${esc(plan.limits.teachers)}</b> ${esc(tp('teachers'))}</li>
        <li><b>${esc(plan.limits.students)}</b> ${esc(tp('students'))}</li>
        <li><b>${esc(plan.limits.exams)}</b> ${esc(tp('exams'))}</li>
        <li><b>${esc(plan.limits.questions)}</b> ${esc(tp('questions'))}</li>
        ${plan.includes.slice(2).map(f => `<li>${icon('check', 15)} ${esc(tp(f))}</li>`).join('')}
      </ul>
      <button type="button" class="btn ${plan.featured ? 'btn--primary' : 'btn--ghost'} btn--block" data-plan="${plan.id}">
        ${esc(plan.id === 'free' ? tp('selectFree') : plan.id === 'enterprise' ? tp('contactSales') : tp('selectPaid', { plan: planName(plan.id) }))}
      </button>
      ${selected === plan.id ? `<p class="plan__selected">${icon('check', 14)} ${esc(tp('currentPlan'))}</p>` : ''}
    </article>`).join('')}</div>
    <p class="plan__note">${esc(tp('note'))}</p>`
}

export function plansTable(): string {
  const rows: Array<[string, (p: Plan) => string]> = [
    [tp('teachers'), p => esc(p.limits.teachers)],
    [tp('students'), p => esc(p.limits.students)],
    [tp('exams'), p => esc(p.limits.exams)],
    [tp('questions'), p => esc(p.limits.questions)],
    ...ALL_FEATURES.map((f): [string, (p: Plan) => string] => [tp(f), p => p.includes.includes(f)
      ? `<span class="yes" aria-label="${esc(tp('included'))}">${icon('check', 16)}</span>`
      : `<span class="no" aria-label="${esc(tp('notIncluded'))}">—</span>`]),
  ]
  return `<div class="table-wrap"><table class="compare">
    <thead><tr><th scope="col">${esc(tp('feature'))}</th>${PLANS.map(p => `<th scope="col">${esc(planName(p.id))}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([label, cell]) => `<tr><th scope="row">${esc(label)}</th>${PLANS.map(p => `<td>${cell(p)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
}

function checkoutModal(planId: PlanId): void {
  const plan = PLANS.find(p => p.id === planId) as Plan
  const session = getSession()
  const fa = getLang() === 'fa'
  openModal(tp('demoCheckout'), `
    <div class="demo-ribbon">${icon('lock', 16)}<span>${esc(tp('demoCheckoutText'))}</span></div>
    <div class="summary"><div><small>${esc(planName(plan.id))}</small><strong>${plan.period === 'custom' ? esc(tp('custom')) : esc(plan.price) + ' ' + esc(tp('perMonth'))}</strong></div></div>
    ${session ? '' : `<p class="muted small">${esc(fa ? 'برای ادامه می‌توانید ثبت‌نام کنید یا بدون حساب فقط انتخاب را ذخیره کنید.' : 'You can create an account first, or just save the choice without one.')}</p>`}
    <div class="modal__actions"><button type="button" class="btn btn--ghost" data-close>${esc(tc('cancel'))}</button>
    <button type="button" class="btn btn--primary" data-confirm>${esc(tp('confirmDemo'))}</button></div>`,
  (box, close) => {
    $('[data-confirm]', box)?.addEventListener('click', async () => {
      await billing.selectPlan(session?.user.id ?? 'guest', planId)
      close()
      toast(tp('saved'))
      if (location.hash.startsWith('#/plans') || location.hash === '#/' || location.hash === '') window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
  })
}

export function bindPlans(root: HTMLElement): void {
  on(root, 'click', '[data-plan]', (_e, el) => {
    const id = el.dataset.plan as PlanId
    if (id === 'free' && !getSession()) return navigate('/register')
    if (id === 'enterprise') return enquiryModal()
    checkoutModal(id)
  })
}

export function plansPage(): View {
  return {
    title: tc('plans'),
    layout: 'public',
    html: `<section class="section page-head"><div class="wrap">
      <span class="kicker">${esc(tc('plans'))}</span><h1>${esc(getLang() === 'fa' ? 'پلن مناسب خود را انتخاب کنید' : 'Choose the plan that fits your classroom')}</h1>
      <p class="lead">${esc(getLang() === 'fa' ? 'از نسخه رایگان شروع کنید و هر زمان که رشد کردید ارتقا دهید.' : 'Start free and upgrade whenever your classes grow.')}</p></div></section>
      <section class="section section--tight"><div class="wrap">${plansCards()}</div></section>
      <section class="section"><div class="wrap"><h2 class="h2">${esc(tp('compare'))}</h2>${plansTable()}</div></section>`,
    mount: root => bindPlans(root),
  }
}
