import { esc } from '../../core/dom.js'
import { dict, formatDate, formatNumber, tc } from '../../core/i18n.js'
import type { View } from '../../core/router.js'
import type { Session } from '../../core/session.js'
import { loadExams, loadOperations, loadQuestions, loadResults } from '../../services/workspace.js'
import { barChart, statCard } from './shared.js'

const t = dict({
  title: ['Reports', 'گزارش‌ها'], mine: ['Your results', 'نتایج شما'], taken: ['Exams taken', 'آزمون‌های داده‌شده'], avg: ['Average score', 'میانگین نمره'], best: ['Best score', 'بهترین نمره'],
  workspace: ['Workspace summary', 'خلاصه فضای کاری'], exams: ['Published exams', 'آزمون‌های منتشرشده'], questions: ['Questions', 'سؤال‌ها'], members: ['Members', 'اعضا'],
  trend: ['Score trend', 'روند نمره‌ها'], trendSub: ['Your latest results, oldest to newest', 'آخرین نتایج شما، از قدیمی به جدید'], none: ['Take an exam to see your trend.', 'برای دیدن روند یک آزمون بدهید.'],
  note: ['Reports are calculated from data in this browser. Server-side analytics come in a later version.', 'گزارش‌ها از داده‌های همین مرورگر محاسبه می‌شوند. تحلیل سمت سرور در نسخه‌های بعدی می‌آید.'],
  last: ['Last attempt', 'آخرین آزمون'],
})

export function reportsPage(session: Session): View {
  const results = loadResults(session)
  const avg = results.length ? Math.round(results.reduce((s, r) => s + r.score, 0) / results.length) : 0
  const best = results.length ? Math.max(...results.map(r => r.score)) : 0
  const ops = loadOperations(session)
  const trend = results.slice(0, 12).reverse().map(r => Math.max(4, r.score))
  return {
    title: tc('reports'), layout: 'workspace',
    html: `<div class="module"><p class="muted small">${esc(t('note'))}</p>
      <h2 class="h3">${esc(t('mine'))}</h2><div class="stats">${statCard('clipboard', t('taken'), formatNumber(results.length))}${statCard('activity', t('avg'), results.length ? avg + '%' : '—')}${statCard('trophy', t('best'), results.length ? best + '%' : '—')}${statCard('clock', t('last'), results[0] ? formatDate(results[0].submittedAt, false) : '—')}</div>
      <section class="panel"><h3>${esc(t('trend'))}</h3><p class="muted small">${esc(t('trendSub'))}</p>${trend.length ? barChart(trend) : `<p class="empty">${esc(t('none'))}</p>`}</section>
      ${session.user.role !== 'student' ? `<h2 class="h3">${esc(t('workspace'))}</h2><div class="stats">${statCard('clipboard', t('exams'), formatNumber(loadExams(session).filter(e => e.published).length))}${statCard('sparkles', t('questions'), formatNumber(loadQuestions(session).length))}${statCard('users', t('members'), formatNumber(ops.members.length))}</div>` : ''}</div>`,
  }
}
