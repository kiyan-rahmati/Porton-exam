import { $, download, esc, on, uid } from '../../core/dom.js'
import { dict, formatDate, formatNumber, tc } from '../../core/i18n.js'
import { icon } from '../../core/icons.js'
import type { View } from '../../core/router.js'
import type { Session } from '../../core/session.js'
import { toast } from '../../core/toast.js'
import { APP } from '../../config/app.js'
import { loadOperations, recordActivity, saveOperations, type Announcement, type Course, type Member } from '../../services/workspace.js'

const t = dict({
  title: ['Operations center', 'مرکز عملیات'],
  overview: ['Overview', 'نمای کلی'], courses: ['Courses', 'دوره‌ها'], members: ['Members', 'اعضا'], announcements: ['Announcements', 'اطلاعیه‌ها'], activity: ['Activity', 'فعالیت‌ها'],
  activeCourses: ['Active courses', 'دوره‌های فعال'], teachers: ['Teachers', 'مدرس‌ها'], students: ['Students', 'دانشجوها'],
  search: ['Search…', 'جست‌وجو…'], addCourse: ['New course', 'دوره جدید'], addMember: ['Invite member', 'دعوت عضو'], addNotice: ['New announcement', 'اطلاعیه جدید'],
  cTitle: ['Course title', 'عنوان دوره'], cCode: ['Course code', 'کد دوره'], cInstr: ['Instructor', 'مدرس'],
  mName: ['Full name', 'نام کامل'], mEmail: ['Email', 'ایمیل'], mRole: ['Role', 'نقش'], mGroup: ['Group', 'گروه'], mStatus: ['Status', 'وضعیت'],
  nTitle: ['Title', 'عنوان'], nBody: ['Message', 'پیام'], nAudience: ['Audience', 'مخاطب'], everyone: ['Everyone', 'همه'], teachersA: ['Teachers', 'مدرس‌ها'], studentsA: ['Students', 'دانشجوها'],
  active: ['Active', 'فعال'], draft: ['Draft', 'پیش‌نویس'], pending: ['Pending', 'در انتظار'], learners: ['{n} learners', '{n} یادگیرنده'],
  exportCsv: ['Export members (CSV)', 'خروجی اعضا (CSV)'], exportJson: ['Backup workspace (JSON)', 'پشتیبان‌گیری (JSON)'],
  courseSaved: ['New course saved.', 'دوره جدید ذخیره شد.'], memberSaved: ['Member added to the local directory.', 'عضو به فهرست محلی اضافه شد.'], noticeSaved: ['Announcement published locally.', 'اطلاعیه به‌صورت محلی منتشر شد.'],
  dup: ['This email is already in the directory.', 'این ایمیل از قبل وجود دارد.'], fill: ['Please fill in the required fields.', 'فیلدهای ضروری را پر کنید.'],
  none: ['Nothing here yet.', 'هنوز چیزی وجود ندارد.'], unassigned: ['Unassigned', 'تعیین نشده'], toggle: ['Toggle status', 'تغییر وضعیت'],
  aCourse: ['Course created', 'دوره ایجاد شد'], aCourseDel: ['Course removed', 'دوره حذف شد'], aMember: ['Member invited', 'عضو دعوت شد'], aMemberDel: ['Member removed', 'عضو حذف شد'], aMemberSt: ['Member status changed', 'وضعیت عضو تغییر کرد'], aNotice: ['Announcement published', 'اطلاعیه منتشر شد'], aBackup: ['Workspace backup exported', 'نسخه پشتیبان دریافت شد'],
  scope: ['Local demo workspace. Changes stay in this browser.', 'فضای کاری نمایشی محلی. تغییرات فقط در همین مرورگر می‌مانند.'], ro: ['The demo administrator is read-only.', 'مدیر دمو فقط‌خواندنی است.'],
  teacherOnly: ['Only administrators can manage members.', 'فقط مدیرها می‌توانند اعضا را مدیریت کنند.'],
})

type Tab = 'overview' | 'courses' | 'members' | 'announcements' | 'activity'

export function operationsPage(session: Session): View {
  const role = session.user.role
  const canManage = (role === 'admin' || role === 'teacher') && !session.readOnly
  const isAdmin = role === 'admin' && !session.readOnly
  return {
    title: t('title'), layout: 'workspace', html: '<div id="ops"></div>',
    mount(root) {
      const host = $('#ops', root) as HTMLElement
      const data = loadOperations(session)
      let tab: Tab = 'overview'
      let query = ''
      let form: '' | 'course' | 'member' | 'notice' = ''
      const save = () => saveOperations(session, data)
      const rec = (a: Parameters<typeof t>[0], d: string) => { recordActivity(data, t(a), d); save() }
      const match = (...v: string[]) => v.join(' ').toLowerCase().includes(query.toLowerCase())
      const visibleNotices = () => data.announcements.filter(n => role === 'admin' || n.audience === 'everyone' || n.audience === (role === 'teacher' ? 'teachers' : 'students'))
      const stat = (ic: string, label: string, value: number) => `<div class="stat"><span class="stat__ic">${icon(ic, 18)}</span><div><b>${formatNumber(value)}</b><small>${esc(label)}</small></div></div>`

      const courseRow = (c: Course) => `<article class="card course"><div><span class="badge badge--${c.status}">${esc(t(c.status))}</span><h3>${esc(c.title)}</h3><p class="muted small">${esc(c.code)} · ${esc(c.instructor)} · ${esc(t('learners', { n: c.learners }))}</p></div>
        ${isAdmin ? `<button class="icon-btn icon-btn--danger" data-del-course="${esc(c.id)}" aria-label="${esc(tc('delete'))}">${icon('trash', 16)}</button>` : ''}</article>`
      const memberRow = (m: Member) => `<tr><td>${esc(m.name)}<br/><span class="muted small">${esc(m.email)}</span></td><td>${esc(tc(m.role))}</td><td>${esc(m.group)}</td>
        <td><span class="badge badge--${m.status}">${esc(t(m.status))}</span></td>
        <td class="actions">${isAdmin ? `<button class="btn btn--ghost btn--xs" data-toggle-member="${esc(m.id)}">${esc(t('toggle'))}</button><button class="icon-btn icon-btn--danger" data-del-member="${esc(m.id)}" aria-label="${esc(tc('delete'))}">${icon('trash', 16)}</button>` : ''}</td></tr>`
      const noticeRow = (n: Announcement) => `<article class="card"><span class="badge">${esc(n.audience === 'everyone' ? t('everyone') : n.audience === 'teachers' ? t('teachersA') : t('studentsA'))}</span><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p><small class="muted">${esc(formatDate(n.createdAt))}</small></article>`
      const field = (name: string, label: string, extra = '') => `<label class="field"><span>${esc(label)}</span><input name="${name}" ${extra}/></label>`
      const search = () => `<div class="search">${icon('search', 16)}<input type="search" data-q placeholder="${esc(t('search'))}" aria-label="${esc(t('search'))}" value="${esc(query)}"/></div>`

      const body = (): string => {
        if (tab === 'overview') return `<div class="stats">${stat('book', t('activeCourses'), data.courses.filter(c => c.status === 'active').length)}${stat('users', t('teachers'), data.members.filter(m => m.role === 'teacher').length)}${stat('cap', t('students'), data.members.filter(m => m.role === 'student').length)}${stat('megaphone', t('announcements'), visibleNotices().length)}</div>
          ${isAdmin ? `<div class="row"><button class="btn btn--ghost" data-export-csv>${icon('download', 16)} ${esc(t('exportCsv'))}</button><button class="btn btn--ghost" data-export-json>${icon('download', 16)} ${esc(t('exportJson'))}</button></div>` : `<p class="muted small">${esc(t('teacherOnly'))}</p>`}`
        if (tab === 'courses') return `<div class="toolbar">${search()}${canManage ? `<button class="btn btn--primary btn--sm" data-open-form="course">${icon('plus', 16)} ${esc(t('addCourse'))}</button>` : ''}</div>
          ${form === 'course' ? `<form class="card form" data-form="course" novalidate><div class="grid-3">${field('title', t('cTitle'), 'required')}${field('code', t('cCode'), 'required')}${field('instructor', t('cInstr'))}</div><button class="btn btn--primary" type="submit">${esc(tc('save'))}</button></form>` : ''}
          <div class="stack" id="ops-list">${list()}</div>`
        if (tab === 'members') return `<div class="toolbar">${search()}${isAdmin ? `<button class="btn btn--primary btn--sm" data-open-form="member">${icon('plus', 16)} ${esc(t('addMember'))}</button>` : ''}</div>
          ${form === 'member' ? `<form class="card form" data-form="member" novalidate><div class="grid-2">${field('name', t('mName'), 'required')}${field('email', t('mEmail'), 'type="email" required')}</div><div class="grid-2">${field('group', t('mGroup'))}<label class="field"><span>${esc(t('mRole'))}</span><select name="role"><option value="student">${esc(tc('student'))}</option><option value="teacher">${esc(tc('teacher'))}</option></select></label></div><button class="btn btn--primary" type="submit">${esc(tc('save'))}</button></form>` : ''}
          <div id="ops-list">${list()}</div>`
        if (tab === 'announcements') return `<div class="toolbar"><span></span>${canManage ? `<button class="btn btn--primary btn--sm" data-open-form="notice">${icon('plus', 16)} ${esc(t('addNotice'))}</button>` : ''}</div>
          ${form === 'notice' ? `<form class="card form" data-form="notice" novalidate>${field('title', t('nTitle'), 'required')}<label class="field"><span>${esc(t('nBody'))}</span><textarea name="body" rows="3" required></textarea></label><label class="field"><span>${esc(t('nAudience'))}</span><select name="audience"><option value="everyone">${esc(t('everyone'))}</option><option value="teachers">${esc(t('teachersA'))}</option><option value="students">${esc(t('studentsA'))}</option></select></label><button class="btn btn--primary" type="submit">${esc(tc('save'))}</button></form>` : ''}
          <div class="stack">${visibleNotices().map(noticeRow).join('') || `<p class="empty">${esc(t('none'))}</p>`}</div>`
        return `<div class="stack">${data.activity.map(a => `<div class="card activity"><b>${esc(a.action)}</b><span>${esc(a.detail)}</span><small class="muted">${esc(formatDate(a.createdAt))}</small></div>`).join('') || `<p class="empty">${esc(t('none'))}</p>`}</div>`
      }
      const list = (): string => {
        if (tab === 'courses') { const r = data.courses.filter(c => match(c.title, c.code, c.instructor)); return r.length ? r.map(courseRow).join('') : `<p class="empty">${esc(t('none'))}</p>` }
        const r = data.members.filter(m => match(m.name, m.email, m.role, m.group))
        return r.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>${esc(t('mName'))}</th><th>${esc(t('mRole'))}</th><th>${esc(t('mGroup'))}</th><th>${esc(t('mStatus'))}</th><th></th></tr></thead><tbody>${r.map(memberRow).join('')}</tbody></table></div>` : `<p class="empty">${esc(t('none'))}</p>`
      }
      const draw = () => {
        const tabs: Tab[] = ['overview', 'courses', 'members', 'announcements', 'activity']
        host.innerHTML = `<div class="module"><div class="tabs" role="tablist">${tabs.map(k => `<button role="tab" class="tab" aria-selected="${tab === k}" data-tab="${k}">${esc(t(k))}</button>`).join('')}</div>
          <p class="muted small">${esc(session.readOnly ? t('ro') : t('scope'))}</p><div class="module__body">${body()}</div></div>`
      }

      on(host, 'click', '[data-tab]', (_e, el) => { tab = el.dataset.tab as Tab; query = ''; form = ''; draw() })
      on(host, 'click', '[data-open-form]', (_e, el) => { form = form === el.dataset.openForm ? '' : (el.dataset.openForm as typeof form); draw() })
      on(host, 'input', '[data-q]', (_e, el) => { query = (el as HTMLInputElement).value; const l = $('#ops-list', host); if (l) l.innerHTML = list() })
      on(host, 'click', '[data-del-course]', (_e, el) => { if (!isAdmin) return; const c = data.courses.find(x => x.id === el.dataset.delCourse); data.courses = data.courses.filter(x => x.id !== el.dataset.delCourse); rec('aCourseDel', c?.title ?? ''); draw() })
      on(host, 'click', '[data-del-member]', (_e, el) => { if (!isAdmin) return; const m = data.members.find(x => x.id === el.dataset.delMember); data.members = data.members.filter(x => x.id !== el.dataset.delMember); rec('aMemberDel', m?.email ?? ''); draw() })
      on(host, 'click', '[data-toggle-member]', (_e, el) => { if (!isAdmin) return; const m = data.members.find(x => x.id === el.dataset.toggleMember); if (!m) return; m.status = m.status === 'active' ? 'pending' : 'active'; rec('aMemberSt', `${m.email} · ${m.status}`); draw() })
      on(host, 'click', '[data-export-csv]', () => {
        if (!isAdmin) return
        const rows = [['Name', 'Email', 'Role', 'Group', 'Status'], ...data.members.map(m => [m.name, m.email, m.role, m.group, m.status])]
        download('proton-members.csv', '\uFEFF' + rows.map(r => r.map(v => '"' + v.replaceAll('"', '""') + '"').join(',')).join('\n'), 'text/csv;charset=utf-8')
      })
      on(host, 'click', '[data-export-json]', () => {
        if (!isAdmin) return
        download('proton-workspace-backup.json', JSON.stringify({ version: APP.version, exportedAt: new Date().toISOString(), data }, null, 2), 'application/json')
        rec('aBackup', 'JSON'); draw()
      })
      host.addEventListener('submit', event => {
        event.preventDefault()
        const f = event.target as HTMLFormElement
        const d = new FormData(f)
        const g = (k: string) => String(d.get(k) ?? '').trim()
        const kind = f.dataset.form
        if (kind === 'course') {
          if (!canManage) return
          if (!g('title') || !g('code')) return toast(t('fill'), 'error')
          const c: Course = { id: uid(), title: g('title'), code: g('code').toUpperCase(), instructor: g('instructor') || t('unassigned'), learners: 0, status: 'draft' }
          data.courses.unshift(c); rec('aCourse', c.title); toast(t('courseSaved'))
        } else if (kind === 'member') {
          if (!isAdmin) return
          const email = g('email').toLowerCase()
          if (!g('name') || !email.includes('@')) return toast(t('fill'), 'error')
          if (data.members.some(m => m.email.toLowerCase() === email)) return toast(t('dup'), 'error')
          data.members.unshift({ id: uid(), name: g('name'), email, role: g('role') === 'teacher' ? 'teacher' : 'student', group: g('group') || 'General', status: 'pending' })
          rec('aMember', email); toast(t('memberSaved'))
        } else if (kind === 'notice') {
          if (!canManage) return
          if (!g('title') || !g('body')) return toast(t('fill'), 'error')
          const audience = g('audience') as Announcement['audience']
          data.announcements.unshift({ id: uid(), title: g('title'), body: g('body'), audience: audience === 'teachers' || audience === 'students' ? audience : 'everyone', createdAt: new Date().toISOString() })
          rec('aNotice', g('title')); toast(t('noticeSaved'))
        }
        form = ''; draw()
      })
      draw()
    },
  }
}
