import { $, $$, esc } from '../../core/dom.js'
import { getLang, tc } from '../../core/i18n.js'
import { openModal } from '../../core/modal.js'
import { toast } from '../../core/toast.js'

const SERVICES: Array<[string, string, string]> = [
  ['exam-builder', 'Exam builder & question bank', 'سازنده آزمون و بانک سؤال'],
  ['online-exams', 'Online exams & timed attempts', 'آزمون آنلاین و تلاش زمان‌دار'],
  ['course-management', 'Courses & learning spaces', 'مدیریت دوره‌ها و فضای یادگیری'],
  ['student-management', 'Student & class management', 'مدیریت دانشجو و کلاس'],
  ['grading', 'Automatic grading & results', 'تصحیح خودکار و نتایج'],
  ['analytics', 'Reports & learning analytics', 'گزارش‌ها و تحلیل آموزشی'],
  ['certificates', 'Certificates & achievements', 'گواهی‌ها و دستاوردها'],
  ['integrations', 'Integrations & custom workflows', 'اتصال سرویس‌ها و جریان سفارشی'],
]

/** Enterprise enquiry. Nothing is transmitted: the request text is copied so the visitor can share it. */
export function enquiryModal(): void {
  const fa = getLang() === 'fa'
  const idx = fa ? 2 : 1
  openModal(fa ? 'درخواست مشاوره سازمانی' : 'Enterprise enquiry', `
    <p class="muted small">${esc(fa ? 'در این نسخه چیزی ارسال نمی‌شود. متن درخواست کپی می‌شود تا خودتان آن را بفرستید.' : 'Nothing is sent in this version. The request text is copied so you can share it yourself.')}</p>
    <fieldset class="checks"><legend>${esc(fa ? 'سرویس‌های موردنیاز' : 'Services you need')}</legend>
      ${SERVICES.map(s => `<label class="check"><input type="checkbox" value="${s[0]}" ${s[0] === 'exam-builder' || s[0] === 'course-management' ? 'checked' : ''}/> <span>${esc(s[idx])}</span></label>`).join('')}</fieldset>
    <div class="grid-2">
      <label class="field"><span>${esc(fa ? 'نوع مجموعه' : 'Organization type')}</span><select name="org"><option value="school">${fa ? 'مدرسه' : 'School'}</option><option value="university">${fa ? 'دانشگاه' : 'University'}</option><option value="training">${fa ? 'مرکز آموزشی' : 'Training center'}</option></select></label>
      <label class="field"><span>${esc(fa ? 'اندازه مجموعه' : 'Organization size')}</span><select name="size"><option value="small">${fa ? 'کوچک' : 'Small'}</option><option value="medium" selected>${fa ? 'متوسط' : 'Medium'}</option><option value="large">${fa ? 'بزرگ' : 'Large'}</option></select></label></div>
    <label class="field"><span>${esc(fa ? 'توضیحات' : 'Notes')}</span><textarea name="notes" rows="3"></textarea></label>
    <div class="modal__actions"><button type="button" class="btn btn--ghost" data-close>${esc(tc('cancel'))}</button><button type="button" class="btn btn--primary" data-copy>${esc(fa ? 'کپی متن درخواست' : 'Copy request text')}</button></div>`,
  box => {
    $('[data-copy]', box)?.addEventListener('click', async () => {
      const picked = $$<HTMLInputElement>('input[type=checkbox]:checked', box).map(i => '• ' + (SERVICES.find(s => s[0] === i.value)?.[idx] ?? i.value))
      const val = (name: string) => ($(`[name=${name}]`, box) as HTMLInputElement | null)?.value ?? ''
      const text = [fa ? 'درخواست مشاوره Proton Exam' : 'Proton Exam service enquiry', ...picked, `${fa ? 'نوع مجموعه' : 'Organization'}: ${val('org')}`, `${fa ? 'اندازه' : 'Size'}: ${val('size')}`, `${fa ? 'توضیحات' : 'Notes'}: ${val('notes')}`].join('\n')
      try {
        await navigator.clipboard.writeText(text)
        toast(fa ? 'متن درخواست کپی شد.' : 'Request text copied.')
      } catch {
        toast(fa ? 'مرورگر اجازه کپی نداد.' : 'Clipboard access was blocked by the browser.', 'error')
      }
    })
  })
}
