import { esc, on } from '../../core/dom.js'
import { dict, tc } from '../../core/i18n.js'
import { icon } from '../../core/icons.js'
import { navigate, type View } from '../../core/router.js'
import { startDemo } from '../../core/session.js'
import { toast } from '../../core/toast.js'
import type { UserRole } from '../../services/auth.js'

const t = dict({
  title: ['Try Proton Exam', 'پروتون اگزم را امتحان کنید'],
  sub: ['Pick a role and explore a working workspace in seconds. No account, no real data.', 'یک نقش انتخاب کنید و در چند ثانیه فضای کاری را ببینید. بدون حساب و بدون داده واقعی.'],
  studentD: ['Take the practice exam, see results and progress.', 'آزمون تمرینی بدهید و نتایج و پیشرفت را ببینید.'],
  teacherD: ['Build questions, create exams and manage a class.', 'سؤال بسازید، آزمون ایجاد کنید و کلاس را مدیریت کنید.'],
  adminD: ['Explore the platform overview. Read-only: no changes can be made.', 'نمای کلی پلتفرم را ببینید. فقط‌خواندنی: امکان تغییر وجود ندارد.'],
  enter: ['Enter as {role}', 'ورود به‌عنوان {role}'],
  ro: ['Read-only', 'فقط‌خواندنی'],
  rules: ['What is demo-only', 'چه چیزهایی فقط نمایشی است'],
  r1: ['Data is saved in this browser only and is separate from real accounts.', 'داده‌ها فقط در همین مرورگر و جدا از حساب‌های واقعی ذخیره می‌شوند.'],
  r2: ['Statistics marked “Sample data” are illustrative, not real.', 'آمارهای دارای برچسب «داده نمونه» نمایشی‌اند، نه واقعی.'],
  r3: ['The administrator demo cannot change anything.', 'دموی مدیر نمی‌تواند چیزی را تغییر دهد.'],
  r4: ['Closing the tab ends the demo session.', 'بستن تب، نشست دمو را پایان می‌دهد.'],
  welcome: ['Demo started as {role}.', 'دمو به‌عنوان {role} شروع شد.'],
})

const ROLES: Array<[UserRole, 'studentD' | 'teacherD' | 'adminD', string]> = [['student', 'studentD', 'cap'], ['teacher', 'teacherD', 'book'], ['admin', 'adminD', 'shield']]

export function demoPage(): View {
  return {
    title: tc('tryDemo'),
    layout: 'public',
    html: `<section class="section page-head"><div class="wrap"><span class="kicker">${esc(tc('demoBadge'))}</span><h1>${esc(t('title'))}</h1><p class="lead">${esc(t('sub'))}</p></div></section>
    <section class="section section--tight"><div class="wrap"><div class="grid-3">
      ${ROLES.map(([role, desc, ic]) => `<article class="card role-card reveal"><span class="feature__icon">${icon(ic, 22)}</span>
        <h3>${esc(tc(role))} ${role === 'admin' ? `<span class="badge">${esc(t('ro'))}</span>` : ''}</h3><p>${esc(t(desc))}</p>
        <button type="button" class="btn btn--primary btn--block" data-demo-role="${role}">${esc(t('enter', { role: tc(role) }))}</button></article>`).join('')}</div>
      <aside class="notice reveal"><h3>${icon('eye', 18)} ${esc(t('rules'))}</h3><ul><li>${esc(t('r1'))}</li><li>${esc(t('r2'))}</li><li>${esc(t('r3'))}</li><li>${esc(t('r4'))}</li></ul></aside></div></section>`,
    mount: root => {
      on(root, 'click', '[data-demo-role]', (_e, el) => {
        const role = el.dataset.demoRole as UserRole
        startDemo(role)
        toast(t('welcome', { role: tc(role) }))
        navigate('/app')
      })
    },
  }
}
