# Responsive Foundation

This directory contains the shared responsive layer for Proton Exam.

## Files
- `responsive.css`: global responsive corrections and shared breakpoints.

## Breakpoint guide
- `1440px and up`: wide desktop content width.
- `1100px`: compact desktop/laptop adjustments.
- `900px`: tablet layout and form stacking.
- `760px`: mobile layout, horizontal table scrolling, footer adjustments.
- `420px`: small-phone refinements.
- `prefers-reduced-motion`: reduces animations for accessibility.

## Development rules
1. Keep component styles next to their component.
2. Put app-wide responsive overrides in this directory.
3. Prefer `minmax(0, 1fr)`, `min-width: 0`, fluid sizing and `max-width: 100%`.
4. Avoid fixed widths/heights for content that can grow.
5. Test at 1440px, 1024px, 768px, 390px and 320px.
6. Do not hide important actions or content on mobile; reorganize them.
7. When adding a new page/component, check desktop, tablet and mobile before calling it complete.

The responsive stylesheet is loaded last in `index.html` so its cross-app rules can override earlier component styles.
