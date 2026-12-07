import { $, esc, on } from '../../core/dom.js'
import { dict, formatNumber, tc } from '../../core/i18n.js'
import { icon } from '../../core/icons.js'
import type { View } from '../../core/router.js'
import type { Session } from '../../core/session.js'
import { toast } from '../../core/toast.js'
import { loadExamRecords, loadExams, loadOperations, loadQuestions, saveExamRecords, type ExamRecord } from '../../services/workspace.js'
import { activityList, noticeList, statCard } from '../workspace/shared.js'

const t = dict({
  hello: ['Teacher workspace', 'فضای کاری مدرس'], sub: ['Plan assessments and follow your classes.', 'ارزیابی‌ها را برنامه‌ریزی کنید و کلاس‌ها را دنبال کنید.'],
  classes: ['Your classes', 'کلاس‌های شما'], exams: ['Exam management', 'مدیریت آزمون'], activity: ['Recent activity', 'فعالیت‌های اخیر'], notices: ['Announcements', 'اطلاعیه‌ها'],
  stCourses: ['Active courses', 'دوره‌های فعال'], stStudents: ['Students', 'دانشجوها'], stExams: ['Published exams', 'آزمون‌های منتشرشده'], stQ: ['Questions', 'سؤال‌ها'],
  newQ: ['Write questions', 'نوشتن سؤال'], newExam: ['Build an exam', 'ساخت آزمون'], results: ['Operations center', 'مرکز عملیات'],
  schedule: ['Exam schedule', 'برنامه آزمون‌ها'], schedTitle: ['Exam title', 'عنوان آزمون'], schedDate: ['Date / time', 'تاریخ / زمان'], add: ['Add to schedule', 'افزودن به برنامه'],
  noClass: ['No courses yet.', 'هنوز دوره‌ای وجود ندارد.'], added: ['Added to schedule.', 'به برنامه افزوده شد.'], removed: ['Removed.', 'حذف شد.'], notSched: ['Not scheduled', 'زمان‌بندی نشده'],
  live: ['Live', 'در حال برگزاری'], scheduled: ['Scheduled', 'برنامه‌ریزی‌شده'], done: ['Completed', 'تکمیل‌شده'], ro: ['Read-only preview', 'پیش‌نمایش فقط‌خواندنی'],
})

export function teacherDashboard(session: Session): View {
  const ops = loadOperations(session)
  const exams = loadExams(session).filter(e => e.published)
  const questions = loadQuestions(session)
  let records = loadExamRecords(session)
  const students = ops.members.filter(m => m.role === 'student').length
  const rec = () => `<ul class="rows">${records.map((r, i) => `<li><div><b>${esc(r.name)}</b><small class="muted">${esc(r.code)} · ${esc(r.date)}</small></div><span class="row"><span class="badge badge--${r.status === 'live' ? 'active' : 'draft'}">${esc(t(r.status))}</span><button class="icon-btn icon-btn--danger" data-rm="${i}" aria-label="${esc(tc('delete'))}">${icon('trash', 16)}</button></span></li>`).join('')}</ul>`
  return {
    title: tc('overview'), layout: 'workspace',
    html: `<div class="dash dash--teacher">
      <section class="hero-card hero-card--calm"><div><h2>${esc(t('hello'))}</h2><p>${esc(t('sub'))}</p></div><div class="hero-card__profile"><div class="avatar avatar--lg">${esc(session.user.name.charAt(0).toUpperCase())}</div><div><b>${esc(session.user.name)}</b><small>${esc(session.user.email)}</small><small>${esc(tc('teacher'))}</small></div></div></section>
      <div class="stats">${statCard('book', t('stCourses'), formatNumber(ops.courses.filter(c => c.status === 'active').length))}${statCard('cap', t('stStudents'), formatNumber(students))}${statCard('clipboard', t('stExams'), formatNumber(exams.length))}${statCard('sparkles', t('stQ'), formatNumber(questions.length))}</div>
      <div class="dash__grid">
        <section class="panel panel--wide"><h3>${icon('clipboard', 18)} ${esc(t('exams'))}</h3><div class="quick"><a class="btn btn--primary btn--sm" href="#/app/assessment">${icon('plus', 16)} ${esc(t('newQ'))} / ${esc(t('newExam'))}</a><a class="btn btn--ghost btn--sm" href="#/app/operations">${esc(t('results'))}</a></div></section>
        <section class="panel"><h3>${icon('book', 18)} ${esc(t('classes'))}</h3>${ops.courses.length ? `<ul class="rows">${ops.courses.slice(0, 5).map(c => `<li><div><b>${esc(c.title)}</b><small class="muted">${esc(c.code)} · ${esc(c.instructor)}</small></div><span class="muted small">${c.learners}</span></li>`).join('')}</ul>` : `<p class="empty">${esc(t('noClass'))}</p>`}</section>
        <section class="panel panel--wide"><h3>${icon('clock', 18)} ${esc(t('schedule'))} <span class="badge">${esc(tc('sample'))}</span></h3><div id="sched">${rec()}</div>
          ${session.readOnly ? `<p class="muted small">${esc(t('ro'))}</p>` : `<form class="inline-form" id="sched-form" novalidate><input name="title" placeholder="${esc(t('schedTitle'))}" aria-label="${esc(t('schedTitle'))}" required/><input name="date" placeholder="${esc(t('schedDate'))}" aria-label="${esc(t('schedDate'))}"/><button class="btn btn--primary btn--sm" type="submit">${esc(t('add'))}</button></form>`}</section>
        <section class="panel"><h3>${icon('activity', 18)} ${esc(t('activity'))}</h3>${activityList(ops.activity, tc('none'))}</section>
        <section class="panel"><h3>${icon('bell', 18)} ${esc(t('notices'))}</h3>${noticeList(ops.announcements.filter(n => n.audience !== 'students'), tc('none'))}</section>
      </div></div>`,
    mount(root) {
      const sched = $('#sched', root) as HTMLElement
      const persist = () => { saveExamRecords(session, records); sched.innerHTML = rec() }
      on(root, 'click', '[data-rm]', (_e, el) => { if (session.readOnly) return; records = records.filter((_, i) => i !== Number(el.dataset.rm)); persist(); toast(t('removed'), 'info') })
      $('#sched-form', root)?.addEventListener('submit', event => {
        event.preventDefault()
        const f = event.target as HTMLFormElement
        const d = new FormData(f)
        const title = String(d.get('title') ?? '').trim()
        if (!title) return
        const item: ExamRecord = { name: title, code: 'NEW-' + String(records.length + 1).padStart(3, '0'), date: String(d.get('date') ?? '').trim() || t('notSched'), count: '0 / 0', progress: 0, status: 'scheduled' }
        records = [item, ...records]; persist(); f.reset(); toast(t('added'))
      })
    },
  }
}
