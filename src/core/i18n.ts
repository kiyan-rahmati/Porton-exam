/**
 * Lightweight i18n. Each module owns a dictionary of [english, persian] tuples,
 * and `dict()` returns a translator whose keys are type-checked at compile time.
 */
export type Lang = 'en' | 'fa'
let current: Lang = 'en'

export const getLang = (): Lang => current
export const isRtl = (): boolean => current === 'fa'
export function setLangValue(lang: Lang): void {
  current = lang
}

export function dict<K extends string>(entries: Record<K, readonly [string, string]>) {
  return (key: K, vars?: Record<string, string | number>): string => {
    const pair = entries[key]
    let text = pair ? pair[current === 'fa' ? 1 : 0] || pair[0] : key
    if (vars) for (const [name, value] of Object.entries(vars)) text = text.split(`{${name}}`).join(String(value))
    return text
  }
}

export function formatDate(value: string | number | Date, withTime = true): string {
  return new Intl.DateTimeFormat(current === 'fa' ? 'fa-IR' : 'en-US', {
    dateStyle: 'medium',
    ...(withTime ? { timeStyle: 'short' as const } : {}),
  }).format(new Date(value))
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat(current === 'fa' ? 'fa-IR' : 'en-US').format(value)
}

/** Shared strings used by several modules. */
export const tc = dict({
  brand: ['Proton Exam', 'پروتون اگزم'],
  home: ['Home', 'خانه'],
  features: ['Features', 'امکانات'],
  howItWorks: ['How it works', 'نحوه کار'],
  plans: ['Plans', 'پلن‌ها'],
  faq: ['FAQ', 'سوالات متداول'],
  login: ['Sign in', 'ورود'],
  register: ['Create account', 'ثبت‌نام'],
  tryDemo: ['Try the demo', 'ورود به دمو'],
  logout: ['Sign out', 'خروج'],
  admin: ['Administrator', 'مدیر'],
  teacher: ['Teacher', 'استاد'],
  student: ['Student', 'دانشجو'],
  overview: ['Overview', 'نمای کلی'],
  assessment: ['Assessment center', 'مرکز ارزیابی'],
  operations: ['Operations center', 'مرکز عملیات'],
  reports: ['Reports', 'گزارش‌ها'],
  settings: ['Settings', 'تنظیمات'],
  language: ['Language', 'زبان'],
  appearance: ['Appearance', 'ظاهر'],
  dark: ['Dark mode', 'حالت تاریک'],
  light: ['Light mode', 'حالت روشن'],
  theme: ['Accent theme', 'تم رنگی'],
  close: ['Close', 'بستن'],
  cancel: ['Cancel', 'انصراف'],
  save: ['Save', 'ذخیره'],
  delete: ['Delete', 'حذف'],
  menu: ['Menu', 'منو'],
  demoBadge: ['Demo', 'دمو'],
  sample: ['Sample data', 'داده نمونه'],
  localOnly: ['Saved in this browser only', 'فقط در همین مرورگر ذخیره می‌شود'],
  notFoundTitle: ['Page not found', 'صفحه پیدا نشد'],
  notFoundText: ['This address does not exist in Proton Exam.', 'این آدرس در پروتون اگزم وجود ندارد.'],
  backHome: ['Back to home', 'بازگشت به خانه'],
  none: ['Nothing here yet.', 'هنوز چیزی وجود ندارد.'],
})
