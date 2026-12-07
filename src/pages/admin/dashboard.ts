import { esc } from '../../core/dom.js'
import { dict, formatNumber, tc } from '../../core/i18n.js'
import { icon } from '../../core/icons.js'
import type { View } from '../../core/router.js'
import type { Session } from '../../core/session.js'
import { loadExamRecords, loadExams, loadOperations, loadQuestions } from '../../services/workspace.js'
import { activityList, barChart, statCard } from '../workspace/shared.js'

const t = dict({
  title: ['Platform overview', 'نمای کلی پلتفرم'], sub: ['Organization-wide status from this browser’s workspace data.', 'وضعیت کلی مجموعه بر پایه داده‌های فضای کاری همین مرورگر.'],
  users: ['Users in directory', 'کاربران فهرست'], teachers: ['Teachers', 'مدرس‌ها'], students: ['Students', 'دانشجوها'], pending: ['Pending invitations', 'دعوت‌های در انتظار'],
  exams: ['Exam overview', 'نمای آزمون‌ها'], pubExams: ['Published exams', 'آزمون‌های منتشرشده'], questions: ['Questions', 'سؤال‌ها'], courses: ['Courses', 'دوره‌ها'],
  activity: ['Recent activity', 'فعالیت‌های اخیر'], engagement: ['Assessment engagement', 'مشارکت در ارزیابی'], engSub: ['Sample data · last 12 weeks', 'داده نمونه · ۱۲ هفته اخیر'],
  nav: ['Administration', 'مدیریت'], members: ['Manage members', 'مدیریت اعضا'], courses2: ['Manage courses', 'مدیریت دوره‌ها'], notices: ['Publish announcements', 'انتشار اطلاعیه'], backup: ['Export & backup', 'خروجی و پشتیبان'],
  exam: ['Exam', 'آزمون'], status: ['Status', 'وضعیت'], progress: ['Progress', 'پیشرفت'],
  live: ['Live', 'در حال برگزاری'], scheduled: ['Scheduled', 'برنامه‌ریزی‌شده'], done: ['Completed', 'تکمیل‌شده'], ro: ['Read-only demo administrator', 'مدیر دموی فقط‌خواندنی'],
})

export function adminDashboard(session: Session): View {
  const ops = loadOperations(session)
  const records = loadExamRecords(session)
  const pubExams = loadExams(session).filter(e => e.published).length
  const teachers = ops.members.filter(m => m.role === 'teacher').length
  const students = ops.members.filter(m => m.role === 'student').length
  return {
    title: tc('overview'), layout: 'workspace',
    html: `<div class="dash dash--admin">
      <section class="admin-head"><div><h2>${esc(t('title'))}</h2><p>${esc(t('sub'))}</p></div>${session.readOnly ? `<span class="badge badge--demo">${icon('eye', 14)} ${esc(t('ro'))}</span>` : ''}</section>
      <div class="stats">${statCard('users', t('users'), formatNumber(ops.members.length))}${statCard('users', t('teachers'), formatNumber(teachers))}${statCard('cap', t('students'), formatNumber(students))}${statCard('bell', t('pending'), formatNumber(ops.members.filter(m => m.status === 'pending').length))}</div>
      <div class="dash__grid">
        <section class="panel panel--wide"><h3>${icon('clipboard', 18)} ${esc(t('exams'))}</h3>
          <div class="mini-stats"><div><b>${formatNumber(pubExams)}</b><small>${esc(t('pubExams'))}</small></div><div><b>${formatNumber(loadQuestions(session).length)}</b><small>${esc(t('questions'))}</small></div><div><b>${formatNumber(ops.courses.length)}</b><small>${esc(t('courses'))}</small></div></div>
          <div class="table-wrap"><table class="data"><thead><tr><th>${esc(t('exam'))}</th><th>${esc(t('status'))}</th><th>${esc(t('progress'))}</th></tr></thead><tbody>${records.map(r => `<tr><td>${esc(r.name)}<br/><span class="muted small">${esc(r.code)}</span></td><td><span class="badge badge--${r.status === 'live' ? 'active' : 'draft'}">${esc(t(r.status))}</span></td><td><div class="bar"><span style="width:${r.progress}%"></span></div></td></tr>`).join('')}</tbody></table></div></section>
        <section class="panel"><h3>${icon('activity', 18)} ${esc(t('engagement'))}</h3><p class="muted small">${esc(t('engSub'))}</p>${barChart([38, 55, 46, 70, 58, 84, 66, 92, 73, 62, 88, 76])}</section>
        <section class="panel"><h3>${icon('shield', 18)} ${esc(t('nav'))}</h3><div class="quick quick--col"><a class="chip chip--link" href="#/app/operations">${esc(t('members'))}</a><a class="chip chip--link" href="#/app/operations">${esc(t('courses2'))}</a><a class="chip chip--link" href="#/app/operations">${esc(t('notices'))}</a><a class="chip chip--link" href="#/app/operations">${esc(t('backup'))}</a></div></section>
        <section class="panel panel--wide"><h3>${icon('clock', 18)} ${esc(t('activity'))}</h3>${activityList(ops.activity, tc('none'))}</section>
      </div></div>`,
  }
}
