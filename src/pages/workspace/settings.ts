import { esc, on } from '../../core/dom.js'
import { dict, getLang, tc, type Lang } from '../../core/i18n.js'
import { icon } from '../../core/icons.js'
import { getPrefs, updatePrefs } from '../../core/prefs.js'
import { resolve, type View } from '../../core/router.js'
import type { Session } from '../../core/session.js'
import { toast } from '../../core/toast.js'
import { THEMES, type ThemeId } from '../../config/app.js'
import { billing, PLANS, tp } from '../../services/billing.js'

const t = dict({
  saved: ['Preference saved.', 'تنظیمات ذخیره شد.'], account: ['Account', 'حساب'], plan: ['Subscription (demo)', 'اشتراک (نمایشی)'], noPlan: ['No plan selected yet.', 'هنوز پلنی انتخاب نشده است.'], change: ['View plans', 'مشاهده پلن‌ها'],
  storage: ['Storage', 'ذخیره‌سازی'], storageText: ['All data is stored in this browser only.', 'همه داده‌ها فقط در همین مرورگر ذخیره می‌شوند.'],
  email: ['Email', 'ایمیل'], role: ['Role', 'نقش'],
})

const THEME_COLORS: Record<ThemeId, string> = { violet: '#a78bfa', ocean: '#67c9e8', emerald: '#71d5ae', rose: '#f29bb8', amber: '#f2bd67', crimson: '#f17c8e', sapphire: '#78a9f5', mint: '#72d9c0', sunset: '#f59b72', graphite: '#aeb8c7', lavender: '#d1a8f4', cyber: '#6fe6ef' }

export function settingsPage(session: Session): View {
  const p = getPrefs()
  const plan = billing.currentPlan(session.user.id)
  return {
    title: tc('settings'), layout: 'workspace',
    html: `<div class="module settings">
      <section class="panel"><h3>${esc(t('account'))}</h3><dl class="kv"><dt>${esc(t('email'))}</dt><dd>${esc(session.user.email)}</dd><dt>${esc(t('role'))}</dt><dd>${esc(tc(session.user.role))}</dd></dl></section>
      <section class="panel"><h3>${esc(tc('appearance'))}</h3>
        <div class="setting"><span>${esc(tc('language'))}</span><div class="seg" role="group"><button data-set-lang="en" aria-pressed="${p.language === 'en'}">English</button><button data-set-lang="fa" aria-pressed="${p.language === 'fa'}">فارسی</button></div></div>
        <div class="setting"><span>${icon(p.dark ? 'moon' : 'sun', 16)} ${esc(tc('dark'))} / ${esc(tc('light'))}</span><div class="seg" role="group"><button data-set-mode="dark" aria-pressed="${p.dark}">${esc(tc('dark'))}</button><button data-set-mode="light" aria-pressed="${!p.dark}">${esc(tc('light'))}</button></div></div>
        <div class="setting setting--col"><span>${esc(tc('theme'))}</span><div class="swatches">${THEMES.map(id => `<button class="swatch" data-set-theme="${id}" style="--c:${THEME_COLORS[id]}" aria-label="${id}" aria-pressed="${p.theme === id}"></button>`).join('')}</div></div></section>
      <section class="panel"><h3>${esc(t('plan'))}</h3><p>${plan ? `<b>${esc(tp(plan))}</b> · ${esc(tp(`${PLANS.find(x => x.id === plan)?.id ?? 'free'}Desc` as 'freeDesc'))}` : esc(t('noPlan'))}</p><a class="btn btn--ghost btn--sm" href="#/plans">${esc(t('change'))}</a></section>
      <section class="panel"><h3>${esc(t('storage'))}</h3><p class="muted">${esc(t('storageText'))}</p></section></div>`,
    mount(root) {
      const apply = (patch: Parameters<typeof updatePrefs>[0]) => { updatePrefs(patch); resolve(); toast(t('saved')) }
      on(root, 'click', '[data-set-lang]', (_e, el) => { if ((el.dataset.setLang as Lang) !== getLang()) apply({ language: el.dataset.setLang as Lang }) })
      on(root, 'click', '[data-set-mode]', (_e, el) => apply({ dark: el.dataset.setMode === 'dark' }))
      on(root, 'click', '[data-set-theme]', (_e, el) => apply({ theme: el.dataset.setTheme as ThemeId }))
    },
  }
}
