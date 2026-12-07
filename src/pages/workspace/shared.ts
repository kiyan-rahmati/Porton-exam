import { esc } from '../../core/dom.js'
import { formatDate } from '../../core/i18n.js'
import { icon } from '../../core/icons.js'
import type { Announcement, ActivityItem } from '../../services/workspace.js'

export const statCard = (ic: string, label: string, value: string, hint = '') =>
  `<div class="stat"><span class="stat__ic">${icon(ic, 18)}</span><div><b>${esc(value)}</b><small>${esc(label)}</small>${hint ? `<em>${esc(hint)}</em>` : ''}</div></div>`

export const noticeList = (items: Announcement[], empty: string) =>
  items.length ? `<ul class="feed">${items.slice(0, 4).map(n => `<li><b>${esc(n.title)}</b><span>${esc(n.body)}</span><small class="muted">${esc(formatDate(n.createdAt, false))}</small></li>`).join('')}</ul>` : `<p class="empty">${esc(empty)}</p>`

export const activityList = (items: ActivityItem[], empty: string) =>
  items.length ? `<ul class="feed">${items.slice(0, 5).map(a => `<li><b>${esc(a.action)}</b><span>${esc(a.detail)}</span><small class="muted">${esc(formatDate(a.createdAt))}</small></li>`).join('')}</ul>` : `<p class="empty">${esc(empty)}</p>`

export function barChart(values: number[]): string {
  return `<div class="chart" role="img" aria-label="chart">${values.map(v => `<span style="height:${v}%"></span>`).join('')}</div>`
}

export function ring(percent: number): string {
  const r = 34, c = 2 * Math.PI * r
  return `<svg class="ring" viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44" r="${r}" class="ring__bg"/><circle cx="44" cy="44" r="${r}" class="ring__fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(100, percent) / 100)}"/></svg>`
}
