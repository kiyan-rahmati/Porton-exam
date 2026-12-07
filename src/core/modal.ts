import { icon } from './icons.js'
import { esc } from './dom.js'
import { tc } from './i18n.js'

/** Opens an accessible modal dialog. Returns a close function. */
export function openModal(title: string, bodyHtml: string, setup?: (box: HTMLElement, close: () => void) => void): () => void {
  const previous = document.activeElement as HTMLElement | null
  const overlay = document.createElement('div')
  overlay.className = 'modal-overlay'
  overlay.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}" tabindex="-1">
    <header class="modal__head"><h2>${esc(title)}</h2><button type="button" class="icon-btn" data-close aria-label="${esc(tc('close'))}">${icon('x')}</button></header>
    <div class="modal__body">${bodyHtml}</div></div>`
  document.body.appendChild(overlay)
  document.body.classList.add('modal-open')
  const box = overlay.querySelector<HTMLElement>('.modal')!
  const close = () => {
    document.removeEventListener('keydown', onKey)
    document.body.classList.remove('modal-open')
    overlay.classList.add('is-leaving')
    window.setTimeout(() => overlay.remove(), 180)
    previous?.focus?.()
  }
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') close()
  }
  document.addEventListener('keydown', onKey)
  overlay.addEventListener('click', event => {
    if (event.target === overlay || (event.target as Element).closest('[data-close]')) close()
  })
  box.focus()
  setup?.(box, close)
  return close
}
