# PROTON EXAM
**Smart Assessment & Education Management Platform**  
Version: `0.4.1` · Codename: **Responsive Landing Expansion**

Proton Exam is an evolving education and assessment workspace. V0.4.1 expands the immersive bilingual landing page with role-focused storytelling and a refined responsive system for desktop, tablet and mobile.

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

## V0.4.1 highlights
- Expanded landing page with dedicated Administrator, Teacher and Student audience cards
- Refined responsive header and navigation for narrow screens
- Responsive hero layout and scaled orbital illustration
- Adaptive feature, story, journey and audience grids
- Single-column mobile layouts with readable typography and touch-friendly actions
- Persian RTL refinements
- Reduced-motion support retained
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
