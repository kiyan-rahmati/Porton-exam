import { esc } from './dom.js'
import { icon } from './icons.js'

export function toast(message: string, kind: 'success' | 'error' | 'info' = 'success'): void {
  let region = document.getElementById('toast-region')
  if (!region) {
    region = document.createElement('div')
    region.id = 'toast-region'
    region.setAttribute('role', 'status')
    region.setAttribute('aria-live', 'polite')
    document.body.appendChild(region)
  }
  const item = document.createElement('div')
  item.className = `toast toast--${kind}`
  item.innerHTML = `${icon(kind === 'error' ? 'x' : kind === 'info' ? 'bell' : 'check', 16)}<span>${esc(message)}</span>`
  region.appendChild(item)
  window.setTimeout(() => {
    item.classList.add('is-leaving')
    window.setTimeout(() => item.remove(), 260)
  }, 3200)
}
