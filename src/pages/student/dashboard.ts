import { esc, on } from '../../core/dom.js'
import { dict, formatDate, formatNumber, tc } from '../../core/i18n.js'
import { icon } from '../../core/icons.js'
import { navigate, type View } from '../../core/router.js'
import type { Session } from '../../core/session.js'
import { loadExamRecords, loadExams, loadOperations, loadResults } from '../../services/workspace.js'
import { START_EXAM_KEY } from '../workspace/assessment.js'
import { noticeList, ring, statCard } from '../workspace/shared.js'

const t = dict({
  hello: ['Hello, {name}', 'سلام، {name}'], sub: ['Here is your learning space for today.', 'فضای یادگیری امروز شما.'],
  profile: ['Your profile', 'پروفایل شما'], joined: ['Member since {date}', 'عضو از {date}'],
  available: ['Available exams', 'آزمون‌های در دسترس'], upcoming: ['Upcoming exams', 'آزمون‌های پیش‌رو'], recent: ['Recent results', 'نتایج اخیر'],
  progress: ['Your progress', 'پیشرفت شما'], notices: ['Announcements', 'اطلاعیه‌ها'], quick: ['Quick links', 'دسترسی سریع'],
  start: ['Start', 'شروع'], min: ['{n} min · {q} questions', '{n} دقیقه · {q} سؤال'], noExam: ['No exams are published yet.', 'هنوز آزمونی منتشر نشده است.'],
  noUp: ['Nothing scheduled.', 'چیزی برنامه‌ریزی نشده.'], noRes: ['Take an exam to see your results here.', 'برای دیدن نتایج یک آزمون بدهید.'],
  taken: ['Exams taken', 'آزمون‌های داده‌شده'], avg: ['Average score', 'میانگین نمره'], best: ['Best score', 'بهترین نمره'], courses: ['Courses', 'دوره‌ها'],
  goal: ['Average vs. 100%', 'میانگین نسبت به ۱۰۰٪'], goAssess: ['Open assessment center', 'مرکز ارزیابی'], goOps: ['Courses & announcements', 'دوره‌ها و اطلاعیه‌ها'], goReports: ['See reports', 'مشاهده گزارش‌ها'],
  schedNote: ['Sample schedule', 'برنامه نمونه'],
  live: ['Live', 'در حال برگزاری'], scheduled: ['Scheduled', 'برنامه‌ریزی‌شده'], done: ['Completed', 'تکمیل‌شده'],
})

export function studentDashboard(session: Session): View {
  const exams = loadExams(session).filter(e => e.published)
  const results = loadResults(session)
  const records = loadExamRecords(session).filter(r => r.status !== 'done')
  const notices = loadOperations(session).announcements.filter(n => n.audience === 'everyone' || n.audience === 'students')
  const courses = loadOperations(session).courses.filter(c => c.status === 'active').length
  const avg = results.length ? Math.round(results.reduce((s, r) => s + r.score, 0) / results.length) : 0
  const best = results.length ? Math.max(...results.map(r => r.score)) : 0
  return {
    title: tc('overview'), layout: 'workspace',
    html: `<div class="dash dash--student">
      <section class="hero-card"><div><h2>${esc(t('hello', { name: session.user.name.split(' ')[0] }))} 👋</h2><p>${esc(t('sub'))}</p></div>
        <div class="hero-card__profile"><div class="avatar avatar--lg">${esc(session.user.name.charAt(0).toUpperCase())}</div><div><b>${esc(session.user.name)}</b><small>${esc(session.user.email)}</small><small>${esc(t('joined', { date: formatDate(session.user.createdAt, false) }))}</small></div></div></section>
      <div class="stats">${statCard('clipboard', t('taken'), formatNumber(results.length))}${statCard('activity', t('avg'), results.length ? avg + '%' : '—')}${statCard('trophy', t('best'), results.length ? best + '%' : '—')}${statCard('book', t('courses'), formatNumber(courses))}</div>
      <div class="dash__grid">
        <section class="panel panel--wide"><h3>${icon('clipboard', 18)} ${esc(t('available'))}</h3>${exams.length ? `<ul class="rows">${exams.map(e => `<li><div><b>${esc(e.title)}</b><small class="muted">${esc(t('min', { n: e.duration, q: e.questionIds.length }))}</small></div><button class="btn btn--primary btn--sm" data-start-exam="${esc(e.id)}">${esc(t('start'))}</button></li>`).join('')}</ul>` : `<p class="empty">${esc(t('noExam'))}</p>`}</section>
        <section class="panel"><h3>${icon('trophy', 18)} ${esc(t('progress'))}</h3><div class="progress"><div class="progress__ring">${ring(avg)}<b>${results.length ? avg + '%' : '—'}</b></div><p class="muted small">${esc(t('goal'))}</p></div></section>
        <section class="panel"><h3>${icon('clock', 18)} ${esc(t('upcoming'))} <span class="badge">${esc(t('schedNote'))}</span></h3>${records.length ? `<ul class="rows">${records.map(r => `<li><div><b>${esc(r.name)}</b><small class="muted">${esc(r.date)}</small></div><span class="badge badge--${r.status === 'live' ? 'active' : 'draft'}">${esc(t(r.status))}</span></li>`).join('')}</ul>` : `<p class="empty">${esc(t('noUp'))}</p>`}</section>
        <section class="panel"><h3>${icon('activity', 18)} ${esc(t('recent'))}</h3>${results.length ? `<ul class="rows">${results.slice(0, 4).map(r => `<li><div><b>${esc(r.examTitle)}</b><small class="muted">${esc(formatDate(r.submittedAt))}</small></div><b class="score-pill">${r.score}%</b></li>`).join('')}</ul>` : `<p class="empty">${esc(t('noRes'))}</p>`}</section>
        <section class="panel"><h3>${icon('bell', 18)} ${esc(t('notices'))}</h3>${noticeList(notices, tc('none'))}</section>
        <section class="panel"><h3>${icon('zap', 18)} ${esc(t('quick'))}</h3><div class="quick"><a class="chip chip--link" href="#/app/assessment">${esc(t('goAssess'))}</a><a class="chip chip--link" href="#/app/operations">${esc(t('goOps'))}</a><a class="chip chip--link" href="#/app/reports">${esc(t('goReports'))}</a></div></section>
      </div></div>`,
    mount(root) {
      on(root, 'click', '[data-start-exam]', (_e, el) => { sessionStorage.setItem(START_EXAM_KEY, el.dataset.startExam as string); navigate('/app/assessment') })
    },
  }
}
