import { $, esc, on, uid } from '../../core/dom.js'
import { dict, formatDate, tc } from '../../core/i18n.js'
import { icon } from '../../core/icons.js'
import type { View } from '../../core/router.js'
import type { Session } from '../../core/session.js'
import { toast } from '../../core/toast.js'
import { loadExams, loadQuestions, loadResults, saveExams, saveQuestions, saveResults, type Difficulty, type Exam, type Question, type Result } from '../../services/workspace.js'

export const START_EXAM_KEY = 'proton:v1:start-exam'

const t = dict({
  title: ['Assessment center', 'مرکز ارزیابی'],
  bank: ['Question bank', 'بانک سؤال'], builder: ['Exam builder', 'سازنده آزمون'], attempts: ['Take exams', 'دادن آزمون'], results: ['Results', 'نتایج'],
  search: ['Search questions…', 'جست‌وجوی سؤال…'], addQ: ['Add question', 'افزودن سؤال'],
  subject: ['Subject', 'درس'], prompt: ['Question', 'متن سؤال'], option: ['Option {n}', 'گزینه {n}'], correct: ['Correct option', 'گزینه صحیح'],
  difficulty: ['Difficulty', 'دشواری'], points: ['Points', 'امتیاز'], explanation: ['Explanation (optional)', 'توضیح (اختیاری)'],
  easy: ['Easy', 'آسان'], medium: ['Medium', 'متوسط'], hard: ['Hard', 'سخت'],
  noQ: ['No questions match your search.', 'سؤالی مطابق جست‌وجو پیدا نشد.'],
  examTitle: ['Exam title', 'عنوان آزمون'], duration: ['Duration (minutes)', 'مدت (دقیقه)'], pick: ['Choose questions', 'انتخاب سؤال‌ها'], create: ['Create and publish exam', 'ساخت و انتشار آزمون'],
  needQ: ['Fill in every field of the question.', 'همه فیلدهای سؤال را پر کنید.'], needExam: ['Add a title and select at least one question.', 'عنوان بنویسید و دست‌کم یک سؤال انتخاب کنید.'],
  qSaved: ['Question saved.', 'سؤال ذخیره شد.'], examSaved: ['Exam published.', 'آزمون منتشر شد.'], qDeleted: ['Question deleted.', 'سؤال حذف شد.'],
  noExams: ['No published exams yet.', 'هنوز آزمونی منتشر نشده است.'], start: ['Start exam', 'شروع آزمون'], questionsN: ['{n} questions', '{n} سؤال'], minutesN: ['{n} min', '{n} دقیقه'],
  submit: ['Submit answers', 'ارسال پاسخ‌ها'], leave: ['Cancel attempt', 'انصراف از آزمون'], timeLeft: ['Time left', 'زمان باقی‌مانده'],
  scoreIs: ['Your score', 'نمره شما'], correctOf: ['{c} of {n} correct', '{c} از {n} صحیح'], history: ['Result history', 'تاریخچه نتایج'], noRes: ['You have not taken an exam yet.', 'هنوز آزمونی نداده‌اید.'],
  exam: ['Exam', 'آزمون'], score: ['Score', 'نمره'], date: ['Date', 'تاریخ'], took: ['Duration', 'مدت'], review: ['Answer review', 'مرور پاسخ‌ها'],
  yours: ['Your answer', 'پاسخ شما'], right: ['Correct answer', 'پاسخ صحیح'], skipped: ['Not answered', 'بی‌پاسخ'], readOnly: ['The demo administrator is read-only.', 'مدیر دمو فقط‌خواندنی است.'],
  local: ['Exams are graded in your browser (demo grading). Results are stored locally.', 'آزمون‌ها در مرورگر شما تصحیح می‌شوند (تصحیح نمایشی). نتایج محلی ذخیره می‌شوند.'],
})

type Tab = 'bank' | 'builder' | 'attempts' | 'results'

export function assessmentPage(session: Session): View {
  const canManage = session.user.role !== 'student' && !session.readOnly
  return {
    title: t('title'), layout: 'workspace',
    html: '<div id="assessment"></div>',
    mount(root) {
      const host = $('#assessment', root) as HTMLElement
      let tab: Tab = canManage ? 'bank' : 'attempts'
      let questions = loadQuestions(session)
      let exams = loadExams(session)
      let results = loadResults(session)
      let search = ''
      let formOpen = false
      let active: Exam | null = null
      let answers: Record<string, number> = {}
      let startedAt = 0
      let finished: Result | null = null
      let timer: number | undefined

      const diffLabel = (d: Difficulty) => t(d)
      const dur = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

      const qCard = (q: Question) => `<article class="card q-card"><div class="q-card__top"><span class="badge">${esc(q.subject)}</span><span class="badge badge--${q.difficulty}">${esc(diffLabel(q.difficulty))}</span><span class="muted small">${q.points} ${esc(t('points'))}</span>
        ${canManage ? `<button type="button" class="icon-btn icon-btn--danger" data-del-q="${esc(q.id)}" aria-label="${esc(tc('delete'))}">${icon('trash', 16)}</button>` : ''}</div>
        <h3>${esc(q.prompt)}</h3><ol class="q-opts">${q.options.map((o, i) => `<li class="${i === q.answer ? 'is-right' : ''}">${esc(o)}</li>`).join('')}</ol>
        ${q.explanation ? `<p class="muted small">${esc(q.explanation)}</p>` : ''}</article>`

      const list = () => {
        const term = search.toLowerCase()
        const shown = questions.filter(q => [q.prompt, q.subject, q.difficulty].join(' ').toLowerCase().includes(term))
        return shown.length ? shown.map(qCard).join('') : `<p class="empty">${esc(t('noQ'))}</p>`
      }

      const qForm = () => `<form class="card form" data-form="question" novalidate><div class="grid-2">
        <label class="field"><span>${esc(t('subject'))}</span><input name="subject" required/></label>
        <label class="field"><span>${esc(t('points'))}</span><input name="points" type="number" min="1" value="1"/></label></div>
        <label class="field"><span>${esc(t('prompt'))}</span><textarea name="prompt" rows="2" required></textarea></label>
        <div class="grid-2">${[0, 1, 2, 3].map(i => `<label class="field"><span>${esc(t('option', { n: i + 1 }))}</span><input name="o${i}" required/></label>`).join('')}</div>
        <div class="grid-2"><label class="field"><span>${esc(t('correct'))}</span><select name="answer">${[0, 1, 2, 3].map(i => `<option value="${i}">${i + 1}</option>`).join('')}</select></label>
        <label class="field"><span>${esc(t('difficulty'))}</span><select name="difficulty">${(['easy', 'medium', 'hard'] as const).map(d => `<option value="${d}" ${d === 'medium' ? 'selected' : ''}>${esc(t(d))}</option>`).join('')}</select></label></div>
        <label class="field"><span>${esc(t('explanation'))}</span><input name="explanation"/></label>
        <button class="btn btn--primary" type="submit">${esc(tc('save'))}</button></form>`

      const bankView = () => `<div class="toolbar"><div class="search">${icon('search', 16)}<input type="search" data-search placeholder="${esc(t('search'))}" aria-label="${esc(t('search'))}" value="${esc(search)}"/></div>
        <button type="button" class="btn btn--primary btn--sm" data-toggle-form>${icon('plus', 16)} ${esc(t('addQ'))}</button></div>
        ${formOpen ? qForm() : ''}<div class="stack" id="q-list">${list()}</div>`

      const builderView = () => `<form class="card form" data-form="exam" novalidate><div class="grid-2">
        <label class="field"><span>${esc(t('examTitle'))}</span><input name="title" required/></label>
        <label class="field"><span>${esc(t('duration'))}</span><input name="duration" type="number" min="1" value="20"/></label></div>
        <fieldset class="checks"><legend>${esc(t('pick'))}</legend>${questions.map(q => `<label class="check"><input type="checkbox" name="q" value="${esc(q.id)}"/> <span>${esc(q.prompt)} <em class="muted small">· ${esc(q.subject)}</em></span></label>`).join('')}</fieldset>
        <button class="btn btn--primary" type="submit">${esc(t('create'))}</button></form>`

      const attemptsView = () => {
        if (active) {
          const qs = active.questionIds.map(id => questions.find(q => q.id === id)).filter((q): q is Question => Boolean(q))
          return `<div class="exam-bar"><h2>${esc(active.title)}</h2><span class="timer">${icon('clock', 16)} <span class="muted small">${esc(t('timeLeft'))}</span> <b id="timer">--:--</b></span></div>
            <div class="stack">${qs.map((q, n) => `<fieldset class="card attempt-q"><legend>${n + 1}. ${esc(q.prompt)}</legend>${q.options.map((o, i) => `<label class="opt"><input type="radio" name="a-${esc(q.id)}" value="${i}" data-answer="${esc(q.id)}" ${answers[q.id] === i ? 'checked' : ''}/> <span>${esc(o)}</span></label>`).join('')}</fieldset>`).join('')}</div>
            <div class="row"><button class="btn btn--primary" data-submit-exam>${esc(t('submit'))}</button><button class="btn btn--ghost" data-cancel-exam>${esc(t('leave'))}</button></div>`
        }
        const published = exams.filter(e => e.published)
        return published.length ? `<div class="grid-2">${published.map(e => `<article class="card exam-card"><h3>${esc(e.title)}</h3>
          <p class="muted small">${icon('clock', 14)} ${esc(t('minutesN', { n: e.duration }))} · ${esc(t('questionsN', { n: e.questionIds.length }))}</p>
          <button class="btn btn--primary btn--sm" data-start="${esc(e.id)}">${esc(t('start'))}</button></article>`).join('')}</div>` : `<p class="empty">${esc(t('noExams'))}</p>`
      }

      const resultsView = () => `${finished ? `<div class="card score-card"><span class="feature__icon">${icon('trophy', 22)}</span><div><small class="muted">${esc(t('scoreIs'))}</small><b class="score">${finished.score}%</b><p class="muted">${esc(t('correctOf', { c: finished.correct, n: finished.total }))} · ${esc(finished.examTitle)}</p></div></div>` : ''}
        <h3 class="h3">${esc(t('history'))}</h3>${results.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>${esc(t('exam'))}</th><th>${esc(t('score'))}</th><th>${esc(t('took'))}</th><th>${esc(t('date'))}</th></tr></thead><tbody>${results.map(r => `<tr><td>${esc(r.examTitle)}</td><td><b>${r.score}%</b> <span class="muted small">(${r.correct}/${r.total})</span></td><td>${dur(r.durationSeconds)}</td><td>${esc(formatDate(r.submittedAt))}</td></tr>`).join('')}</tbody></table></div>` : `<p class="empty">${esc(t('noRes'))}</p>`}`

      const draw = () => {
        const tabs: Tab[] = canManage ? ['bank', 'builder', 'attempts', 'results'] : ['attempts', 'results']
        const body = tab === 'bank' ? bankView() : tab === 'builder' ? builderView() : tab === 'attempts' ? attemptsView() : resultsView()
        host.innerHTML = `<div class="module"><div class="tabs" role="tablist">${tabs.map(k => `<button role="tab" class="tab" aria-selected="${tab === k}" data-tab="${k}">${esc(t(k))}</button>`).join('')}</div>
          ${session.readOnly ? `<p class="notice small">${esc(t('readOnly'))}</p>` : ''}<p class="muted small">${esc(t('local'))}</p><div class="module__body">${body}</div></div>`
        if (active) tick()
      }

      const tick = () => {
        if (!active) return
        const left = Math.max(0, Math.ceil((active.duration * 60000 - (Date.now() - startedAt)) / 1000))
        const el = $('#timer', host)
        if (el) el.textContent = dur(left)
        if (left <= 0) submit()
      }

      const clearTimer = () => { if (timer) window.clearInterval(timer); timer = undefined }

      const startExam = (exam: Exam) => {
        active = exam; answers = {}; finished = null; startedAt = Date.now(); tab = 'attempts'
        clearTimer(); timer = window.setInterval(tick, 500); draw()
      }

      const submit = () => {
        if (!active) return
        clearTimer()
        const exam = active
        const qs = exam.questionIds.map(id => questions.find(q => q.id === id)).filter((q): q is Question => Boolean(q))
        const correct = qs.filter(q => answers[q.id] === q.answer).length
        const result: Result = { id: uid(), examId: exam.id, examTitle: exam.title, score: qs.length ? Math.round((correct / qs.length) * 100) : 0, correct, total: qs.length, durationSeconds: Math.max(0, Math.floor((Date.now() - startedAt) / 1000)), submittedAt: new Date().toISOString() }
        results = [result, ...results]; saveResults(session, results)
        finished = result; active = null; tab = 'results'; draw()
      }

      on(host, 'click', '[data-tab]', (_e, el) => { if (active) return; tab = el.dataset.tab as Tab; draw() })
      on(host, 'click', '[data-toggle-form]', () => { formOpen = !formOpen; draw() })
      on(host, 'click', '[data-del-q]', (_e, el) => {
        if (!canManage) return
        const id = el.dataset.delQ
        questions = questions.filter(q => q.id !== id)
        exams = exams.map(e => ({ ...e, questionIds: e.questionIds.filter(q => q !== id) }))
        saveQuestions(session, questions); saveExams(session, exams); toast(t('qDeleted')); draw()
      })
      on(host, 'click', '[data-start]', (_e, el) => { const exam = exams.find(e => e.id === el.dataset.start); if (exam) startExam(exam) })
      on(host, 'click', '[data-submit-exam]', submit)
      on(host, 'click', '[data-cancel-exam]', () => { clearTimer(); active = null; answers = {}; draw() })
      on(host, 'change', '[data-answer]', (_e, el) => { answers[el.dataset.answer as string] = Number((el as HTMLInputElement).value) })
      on(host, 'input', '[data-search]', (_e, el) => {
        search = (el as HTMLInputElement).value
        const listEl = $('#q-list', host)
        if (listEl) listEl.innerHTML = list()
      })
      host.addEventListener('submit', event => {
        event.preventDefault()
        if (!canManage) return
        const form = event.target as HTMLFormElement
        const data = new FormData(form)
        const get = (k: string) => String(data.get(k) ?? '').trim()
        if (form.dataset.form === 'question') {
          const options = [0, 1, 2, 3].map(i => get(`o${i}`))
          if (!get('subject') || !get('prompt') || options.some(o => !o)) return toast(t('needQ'), 'error')
          questions = [{ id: uid(), subject: get('subject'), prompt: get('prompt'), options, answer: Number(get('answer')), explanation: get('explanation'), difficulty: get('difficulty') as Difficulty, points: Math.max(1, Number(get('points')) || 1) }, ...questions]
          saveQuestions(session, questions); formOpen = false; toast(t('qSaved')); draw()
        } else if (form.dataset.form === 'exam') {
          const ids = data.getAll('q').map(String)
          if (!get('title') || !ids.length) return toast(t('needExam'), 'error')
          exams = [{ id: uid(), title: get('title'), duration: Math.max(1, Number(get('duration')) || 20), questionIds: ids, published: true, createdAt: new Date().toISOString() }, ...exams]
          saveExams(session, exams); toast(t('examSaved')); tab = 'attempts'; draw()
        }
      })

      const pending = sessionStorage.getItem(START_EXAM_KEY)
      sessionStorage.removeItem(START_EXAM_KEY)
      const target = pending ? exams.find(e => e.id === pending && e.published) : undefined
      if (target) startExam(target); else draw()
      return clearTimer
    },
  }
}
