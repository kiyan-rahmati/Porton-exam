export function logo(size = 34): string {
  return `<svg class="logo-mark" width="${size}" height="${size}" viewBox="0 0 96 96" fill="none" aria-hidden="true">
    <rect x="2" y="2" width="92" height="92" rx="25" fill="var(--surface)" stroke="var(--accent)" stroke-opacity=".7" stroke-width="3"/>
    <ellipse cx="48" cy="48" rx="31" ry="13" stroke="var(--accent)" stroke-width="4" stroke-linecap="round" transform="rotate(42 48 48)"/>
    <ellipse cx="48" cy="48" rx="31" ry="13" stroke="var(--silver)" stroke-width="4" stroke-linecap="round" transform="rotate(-42 48 48)"/>
    <circle cx="48" cy="48" r="9" fill="var(--accent)" stroke="#fff" stroke-opacity=".75" stroke-width="2"/>
    <circle cx="74" cy="27" r="4.5" fill="var(--cyan)"/></svg>`
}

export function brand(href = '#/'): string {
  return `<a class="brand" href="${href}" aria-label="Proton Exam">${logo()}<span class="brand__name"><b>PROTON</b><small>EXAM</small></span></a>`
}
