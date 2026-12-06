# PROTON EXAM
**Smart Assessment & Education Management Platform**  
Version: `0.7.0` · Codename: **Workspace Expansion**

Proton Exam is an evolving education and assessment workspace. The public website has its own brand and service-catalog experience, while signed-in dashboards preserve a separate, focused workspace visual system for administrators, teachers and students.

## Stack
- Vue 3 + TypeScript + Vite
- SCSS design system and responsive layouts
- Lucide Vue icons
- Browser-based prototype authentication and local demo data
- GitHub Pages + GitHub Actions

## Run locally
```bash
npm ci
npm run dev
```

## V0.7.0 highlights
- Public landing page and selectable bilingual service catalog retained
- Workspace visual styling isolated from the public website theme
- Expanded examination workspace with browser-local demo creation and removal
- Course overview cards with learner counts and progress indicators
- People directory with role and status information
- Performance reports with key metrics and activity visualization
- Workspace search filters the people and examination lists
- Language, theme, appearance and demo examination data persist in browser storage
- Responsive module layouts for desktop, tablet and mobile

## Product status and limitations
This is still a frontend prototype. Examination records and preferences are stored locally in the current browser and are not shared across users or devices. Course and people records are sample data. Authentication and role selection are not production security boundaries. A production service requires a secured ASP.NET Core API, database, server-enforced authorization, secure sessions, validation, backups and security testing.

## Roadmap
See [docs/ROADMAP.md](docs/ROADMAP.md) for planned milestones.
