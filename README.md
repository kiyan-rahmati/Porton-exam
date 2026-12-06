# PROTON EXAM
**Smart Assessment & Education Management Platform**  
Version: `0.4.0` · Codename: **Immersive Landing Experience**

Proton Exam is an evolving education and assessment workspace. V0.3.0 introduces a browser-local authentication foundation with sign-in, student registration, persistent demo sessions and role-aware workspace entry.

## Stack
- Vue 3 + TypeScript + Vite
- SCSS design system
- Lucide Vue icons
- Web Crypto API for local password hashing
- GitHub Pages for static preview and GitHub Actions deployment

## Run locally
```bash
npm ci
npm run dev
```

## V0.3.0 features
- Sign in and sign out
- Student self-registration (new accounts cannot assign themselves privileged roles)
- Persistent browser session across refreshes
- Local demo accounts for Administrator, Teacher and Student
- Password hashing with the browser Web Crypto API
- Role-aware dashboard entry and account identity in the workspace
- English / Persian language toggle with RTL / LTR layout
- Responsive layout and appearance preferences

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Administrator | `admin@proton.exam` | `ProtonAdmin123!` |
| Teacher | `teacher@proton.exam` | `ProtonTeacher123!` |
| Student | `student@proton.exam` | `ProtonStudent123!` |

New registrations are assigned the Student role.

## Important security boundary
This is a **frontend-only demonstration**, not production authentication. User records and sessions live in the visitor's browser storage and can be modified by that visitor. A client-side role check is not authorization. The Web Crypto password hash is not a substitute for server-side password storage and authentication. Never use real credentials or real student information here.

Production authentication and authorization must move to an ASP.NET Core API with a database, secure cookies or tokens, server-enforced roles, rate limiting, password reset and email verification flows, audit logging and security testing.

## Version policy
- V0.x: product prototype and architecture milestones
- V1.0: stable release after backend integration, security review and acceptance testing
