import { KEYS, THEMES, type ThemeId } from '../config/app.js'
import { readJson, writeJson } from './dom.js'
import { setLangValue, type Lang } from './i18n.js'

export interface Prefs {
  language: Lang
  dark: boolean
  theme: ThemeId
}

let prefs: Prefs = { language: 'en', dark: true, theme: 'violet' }

export function loadPrefs(): Prefs {
  const saved = readJson<Partial<Prefs>>(KEYS.prefs, {})
  prefs = {
    language: saved.language === 'fa' ? 'fa' : 'en',
    dark: typeof saved.dark === 'boolean' ? saved.dark : true,
    theme: THEMES.includes(saved.theme as ThemeId) ? (saved.theme as ThemeId) : 'violet',
  }
  applyPrefs()
  return prefs
}

export const getPrefs = (): Prefs => prefs

export function updatePrefs(patch: Partial<Prefs>): void {
  prefs = { ...prefs, ...patch }
  writeJson(KEYS.prefs, prefs)
  applyPrefs()
}

function applyPrefs(): void {
  setLangValue(prefs.language)
  const root = document.documentElement
  root.lang = prefs.language
  root.dir = prefs.language === 'fa' ? 'rtl' : 'ltr'
  root.dataset.theme = prefs.theme
  root.dataset.mode = prefs.dark ? 'dark' : 'light'
}
