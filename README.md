# PROTON EXAM
**Smart Assessment & Education Management Platform**  
Version: `0.5.0` · Codename: **Product Story Expansion**

Proton Exam is an evolving education and assessment workspace. V0.5.0 expands the bilingual product landing page with a capability catalogue, product principles and an interactive FAQ, while refining responsive layouts across desktop, tablet and mobile.

## Stack
- Vue 3 + TypeScript + Vite
- SCSS design and motion system
- Lucide Vue icons
- Web Crypto API for local prototype authentication
- GitHub Pages + GitHub Actions

## Run locally
```bash
npm ci
npm run dev
```

## V0.5.0 highlights
- Six capability cards covering exam creation, scheduling, courses, role access, insights and platform growth
- Product principles section explaining the design direction
- Interactive four-question FAQ in Persian and English
- Navigation shortcuts to capabilities and FAQ
- Responsive three-column, two-column and single-column layouts
- RTL refinements and reduced-motion support
- Existing sign-in and registration flows retained

## Prototype authentication
This remains a frontend-only demonstration. Local accounts and sessions live in browser storage and can be changed by the visitor. Do not enter real credentials or real student information.

Demo accounts:
| Role | Email | Password |
|---|---|---|
| Administrator | `admin@proton.exam` | `ProtonAdmin123!` |
| Teacher | `teacher@proton.exam` | `ProtonTeacher123!` |
| Student | `student@proton.exam` | `ProtonStudent123!` |

New registrations are assigned the Student role.

## Security boundary
Browser storage and client-side role checks are not production authentication or authorization. A production release requires a secured ASP.NET Core API, database, server-enforced roles, dedicated password hashing, secure sessions, rate limiting, account recovery and security testing.

## Roadmap
See [docs/ROADMAP.md](docs/ROADMAP.md) for planned milestones.
