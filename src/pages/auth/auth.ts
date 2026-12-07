import { $, esc, on } from '../../core/dom.js'
import { dict, tc } from '../../core/i18n.js'
import { icon } from '../../core/icons.js'
import { navigate, type View } from '../../core/router.js'
import { toast } from '../../core/toast.js'
import { auth, AuthError, demoAccounts, EMAIL_PATTERN, type AuthErrorCode } from '../../services/auth.js'

const t = dict({
  loginTitle: ['Welcome back', 'خوش برگشتید'], loginSub: ['Sign in to your Proton Exam workspace.', 'به فضای کاری پروتون اگزم وارد شوید.'],
  regTitle: ['Create your account', 'حساب خود را بسازید'], regSub: ['Free to start. New accounts are created as Student.', 'شروع رایگان است. حساب‌های جدید با نقش دانشجو ساخته می‌شوند.'],
  name: ['Full name', 'نام کامل'], email: ['Email address', 'آدرس ایمیل'], password: ['Password', 'رمز عبور'], confirm: ['Confirm password', 'تکرار رمز عبور'],
  submitLogin: ['Sign in', 'ورود'], submitReg: ['Create account', 'ساخت حساب'], busy: ['Please wait…', 'لطفاً صبر کنید…'],
  noAccount: ['No account yet?', 'حساب ندارید؟'], haveAccount: ['Already registered?', 'قبلاً ثبت‌نام کرده‌اید؟'],
  demoTitle: ['Demo accounts', 'حساب‌های دمو'], demoNote: ['Local to this browser. Not secure; never use real passwords.', 'فقط محلی در همین مرورگر. امن نیست؛ هرگز رمز واقعی وارد نکنید.'],
  fill: ['Fill {role}', 'پر کردن {role}'], orDemo: ['or try the instant demo', 'یا دمو را فوراً امتحان کنید'],
  warn: ['Demo sign-in only. Do not enter real credentials or student data.', 'ورود فقط نمایشی است. اطلاعات یا داده‌های واقعی دانشجویان را وارد نکنید.'],
  eName: ['Please enter your name.', 'لطفاً نام خود را وارد کنید.'], eEmail: ['Enter a valid email address.', 'یک ایمیل معتبر وارد کنید.'],
  ePass: ['Enter your password.', 'رمز عبور را وارد کنید.'], eShort: ['Password must contain at least 8 characters.', 'رمز عبور باید دست‌کم ۸ نویسه باشد.'],
  eMatch: ['Passwords do not match.', 'رمزهای عبور یکسان نیستند.'], eCreds: ['The email or password is incorrect.', 'ایمیل یا رمز عبور نادرست است.'],
  eTaken: ['An account with this email already exists.', 'حسابی با این ایمیل از قبل وجود دارد.'],
  okLogin: ['Signed in as {name}.', 'با نام {name} وارد شدید.'], okReg: ['Account created. Welcome, {name}!', 'حساب ساخته شد. خوش آمدید، {name}!'],
})

const ERR: Record<AuthErrorCode, Parameters<typeof t>[0]> = {
  invalid_credentials: 'eCreds', name_required: 'eName', email_invalid: 'eEmail', password_short: 'eShort', password_mismatch: 'eMatch', email_taken: 'eTaken',
}

const field = (id: string, label: string, type: string, auto: string) =>
  `<div class="field"><label for="${id}">${esc(label)}</label><input id="${id}" name="${id}" type="${type}" autocomplete="${auto}" required aria-describedby="${id}-err"/><p class="field__err" id="${id}-err" role="alert"></p></div>`

function side(): string {
  return `<aside class="auth__side" aria-hidden="true"><div class="atom atom--sm"><svg viewBox="0 0 400 400" fill="none"><g class="atom__spin">
    <ellipse cx="200" cy="200" rx="150" ry="58" stroke="var(--accent)" stroke-width="2" transform="rotate(35 200 200)"/>
    <ellipse cx="200" cy="200" rx="150" ry="58" stroke="var(--silver)" stroke-opacity=".8" stroke-width="2" transform="rotate(-35 200 200)"/>
    <circle cx="326" cy="138" r="8" fill="var(--cyan)"/></g><circle class="atom__core" cx="200" cy="200" r="30" fill="var(--accent)"/></svg></div></aside>`
}

function setErr(form: HTMLElement, id: string, message: string): void {
  const input = $<HTMLInputElement>(`#${id}`, form)
  const slot = $(`#${id}-err`, form)
  if (slot) slot.textContent = message
  input?.setAttribute('aria-invalid', message ? 'true' : 'false')
}

function bind(form: HTMLFormElement, mode: 'login' | 'register'): void {
  const formErr = $('.form-error', form) as HTMLElement
  on(form, 'click', '[data-fill]', (_e, el) => {
    const acc = demoAccounts.find(a => a.role === el.dataset.fill)
    if (!acc) return
    ;($('#email', form) as HTMLInputElement).value = acc.email
    ;($('#password', form) as HTMLInputElement).value = acc.password
  })
  form.addEventListener('submit', async event => {
    event.preventDefault()
    const data = new FormData(form)
    const val = (k: string) => String(data.get(k) ?? '')
    formErr.textContent = ''
    let ok = true
    const check = (id: string, cond: boolean, msg: Parameters<typeof t>[0]) => { setErr(form, id, cond ? '' : t(msg)); if (!cond) ok = false }
    if (mode === 'register') check('name', val('name').trim().length > 0, 'eName')
    check('email', EMAIL_PATTERN.test(val('email').trim()), 'eEmail')
    if (mode === 'login') check('password', val('password').length > 0, 'ePass')
    else { check('password', val('password').length >= 8, 'eShort'); check('confirm', val('confirm') === val('password'), 'eMatch') }
    if (!ok) { ($('[aria-invalid=true]', form) as HTMLElement | null)?.focus(); return }
    const button = $('button[type=submit]', form) as HTMLButtonElement
    const label = button.textContent
    button.disabled = true
    button.textContent = t('busy')
    try {
      const user = mode === 'login' ? await auth.signIn(val('email'), val('password')) : await auth.signUp(val('name'), val('email'), val('password'))
      toast(t(mode === 'login' ? 'okLogin' : 'okReg', { name: user.name }))
      navigate('/app')
    } catch (error) {
      formErr.textContent = t(error instanceof AuthError ? ERR[error.code] : 'eCreds')
      button.disabled = false
      button.textContent = label
    }
  })
}

export function loginPage(): View {
  return {
    title: tc('login'), layout: 'auth',
    html: `<div class="auth">${side()}<section class="auth__panel"><div class="auth__card">
      <h1>${esc(t('loginTitle'))}</h1><p class="muted">${esc(t('loginSub'))}</p>
      <form novalidate id="auth-form"><p class="form-error" role="alert"></p>
        ${field('email', t('email'), 'email', 'username')}${field('password', t('password'), 'password', 'current-password')}
        <button class="btn btn--primary btn--block btn--lg" type="submit">${esc(t('submitLogin'))}</button>
        <div class="demo-fill"><small>${icon('lock', 13)} ${esc(t('demoTitle'))}</small>
          ${demoAccounts.map(a => `<button type="button" class="chip" data-fill="${a.role}">${esc(t('fill', { role: tc(a.role) }))}</button>`).join('')}
          <p class="muted small">${esc(t('demoNote'))}</p></div></form>
      <p class="auth__switch">${esc(t('noAccount'))} <a href="#/register">${esc(tc('register'))}</a> · <a href="#/demo">${esc(t('orDemo'))}</a></p>
      <p class="warn small">${icon('shield', 14)} ${esc(t('warn'))}</p></div></section></div>`,
    mount: root => bind($('#auth-form', root) as HTMLFormElement, 'login'),
  }
}

export function registerPage(): View {
  return {
    title: tc('register'), layout: 'auth',
    html: `<div class="auth">${side()}<section class="auth__panel"><div class="auth__card">
      <h1>${esc(t('regTitle'))}</h1><p class="muted">${esc(t('regSub'))}</p>
      <form novalidate id="auth-form"><p class="form-error" role="alert"></p>
        ${field('name', t('name'), 'text', 'name')}${field('email', t('email'), 'email', 'email')}${field('password', t('password'), 'password', 'new-password')}${field('confirm', t('confirm'), 'password', 'new-password')}
        <button class="btn btn--primary btn--block btn--lg" type="submit">${esc(t('submitReg'))}</button></form>
      <p class="auth__switch">${esc(t('haveAccount'))} <a href="#/login">${esc(tc('login'))}</a> · <a href="#/demo">${esc(t('orDemo'))}</a></p>
      <p class="warn small">${icon('shield', 14)} ${esc(t('warn'))}</p></div></section></div>`,
    mount: root => bind($('#auth-form', root) as HTMLFormElement, 'register'),
  }
}
