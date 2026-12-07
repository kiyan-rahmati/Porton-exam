/**
 * Subscription plans + billing boundary.
 * V1 ships a DEMO provider only: it records the visitor's chosen plan in this browser and
 * processes no payment. A real provider (payment gateway behind a PHP / C# backend) will implement
 * BillingProvider later without touching the UI.
 */
import { KEYS } from '../config/app.js'
import { dict } from '../core/i18n.js'

export type PlanId = 'free' | 'basic' | 'pro' | 'enterprise'

export interface Plan {
  id: PlanId
  price: string
  /** Placeholder price: real pricing is not decided yet. */
  period: 'month' | 'custom'
  featured?: boolean
  limits: { teachers: string; students: string; exams: string; questions: string }
  includes: Array<'reports' | 'csv' | 'announcements' | 'themes' | 'bilingual' | 'priority' | 'api' | 'onboarding'>
}

export const PLANS: Plan[] = [
  { id: 'free', price: '$0', period: 'month', limits: { teachers: '1', students: '30', exams: '3', questions: '50' }, includes: ['bilingual', 'themes'] },
  { id: 'basic', price: '$9', period: 'month', limits: { teachers: '3', students: '150', exams: '20', questions: '500' }, includes: ['bilingual', 'themes', 'announcements', 'csv'] },
  { id: 'pro', price: '$29', period: 'month', featured: true, limits: { teachers: '15', students: '1,000', exams: '∞', questions: '5,000' }, includes: ['bilingual', 'themes', 'announcements', 'csv', 'reports', 'priority'] },
  { id: 'enterprise', price: 'Custom', period: 'custom', limits: { teachers: '∞', students: '∞', exams: '∞', questions: '∞' }, includes: ['bilingual', 'themes', 'announcements', 'csv', 'reports', 'priority', 'api', 'onboarding'] },
]

export const tp = dict({
  free: ['Free', 'رایگان'], basic: ['Basic', 'پایه'], pro: ['Professional', 'حرفه‌ای'], enterprise: ['Enterprise', 'سازمانی'],
  freeDesc: ['Try the platform with a small class.', 'پلتفرم را با یک کلاس کوچک امتحان کنید.'],
  basicDesc: ['For an individual teacher getting started.', 'برای مدرسی که تازه شروع می‌کند.'],
  proDesc: ['For schools and training teams.', 'برای مدارس و تیم‌های آموزشی.'],
  enterpriseDesc: ['For institutions with custom needs.', 'برای مجموعه‌هایی با نیازهای سفارشی.'],
  perMonth: ['/ month', '/ ماه'], custom: ['Custom', 'سفارشی'],
  teachers: ['Teachers', 'مدرس‌ها'], students: ['Students', 'دانشجوها'], exams: ['Active exams', 'آزمون فعال'], questions: ['Question bank', 'بانک سؤال'],
  reports: ['Reports & insights', 'گزارش و تحلیل'], csv: ['CSV export & backup', 'خروجی CSV و پشتیبان'], announcements: ['Announcements', 'اطلاعیه‌ها'],
  themes: ['12 accent themes', '۱۲ تم رنگی'], bilingual: ['English + Persian (RTL)', 'فارسی + انگلیسی (راست‌چین)'],
  priority: ['Priority support', 'پشتیبانی ویژه'], api: ['API access', 'دسترسی API'], onboarding: ['Dedicated onboarding', 'راه‌اندازی اختصاصی'],
  limitsHeading: ['Example limits', 'نمونه محدودیت‌ها'],
  selectFree: ['Start for free', 'شروع رایگان'], selectPaid: ['Choose {plan}', 'انتخاب {plan}'], contactSales: ['Talk to us', 'تماس با ما'],
  popular: ['Most popular', 'محبوب‌ترین'],
  note: ['Prices and limits are placeholders for the demo. They are not enforced and no payment is processed in this version.', 'قیمت‌ها و محدودیت‌ها نمونه‌اند و در این نسخه اعمال نمی‌شوند و هیچ پرداختی انجام نمی‌شود.'],
  compare: ['Compare plans', 'مقایسه پلن‌ها'], feature: ['Feature', 'ویژگی'],
  included: ['Included', 'شامل'], notIncluded: ['Not included', 'شامل نیست'],
  demoCheckout: ['Demo checkout', 'پرداخت نمایشی'],
  demoCheckoutText: ['Payments are not available in this version. Confirming only saves your plan choice in this browser so you can see the flow.', 'پرداخت در این نسخه فعال نیست. تأیید فقط انتخاب پلن را در همین مرورگر ذخیره می‌کند تا مسیر را ببینید.'],
  confirmDemo: ['Save my choice (demo)', 'ذخیره انتخاب (نمایشی)'],
  saved: ['Plan choice saved (demo). No payment was made.', 'انتخاب پلن ذخیره شد (نمایشی). پرداختی انجام نشد.'],
  currentPlan: ['Selected plan (demo)', 'پلن انتخابی (نمایشی)'],
})

export interface BillingProvider {
  readonly mode: 'demo' | 'live'
  currentPlan(userId: string): PlanId | null
  selectPlan(userId: string, plan: PlanId): Promise<{ ok: true }>
}

export const demoBilling: BillingProvider = {
  mode: 'demo',
  currentPlan(userId) {
    const value = localStorage.getItem(KEYS.plan(userId))
    return PLANS.some(plan => plan.id === value) ? (value as PlanId) : null
  },
  async selectPlan(userId, plan) {
    localStorage.setItem(KEYS.plan(userId), plan)
    return { ok: true }
  },
}

export const billing: BillingProvider = demoBilling
