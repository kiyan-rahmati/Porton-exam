# PROTON EXAM
**Smart Assessment & Education Management Platform**  
Version: `0.9.0` · Codename: **Learning Engine**

Proton Exam combines a branded public product site with a separate workspace for administrators, teachers and students. The public experience and internal dashboard design systems remain visually isolated.

## Technology
- Frontend: Vue 3, TypeScript, Vite, SCSS and Lucide
- API foundation: ASP.NET Core 10 Minimal API
- Database: PostgreSQL with Entity Framework Core 10
- Hosting: GitHub Pages for the public frontend; API deployment is a separate step
- Browser prototype data: LocalStorage, namespaced by feature and signed-in demo user where appropriate

## Run the frontend
```bash
npm ci
npm run dev
```

Optional API URL:
```bash
VITE_API_BASE_URL=http://localhost:5000 npm run dev
``

The frontend currently continues to use its browser demo data. The typed API client in `src/services/api.ts` is ready for integration when the API is deployed and configured.

## Run the API
See [apps/api/README.md](apps/api/README.md) for .NET 10, PostgreSQL, environment configuration and EF Core migration steps.

## V0.8.0 — Platform Core
- ASP.NET Core 10 API project and PostgreSQL EF Core data model
- Course, question, exam and attempt endpoints
- Server-side grading endpoint foundation
- Typed TypeScript API client
- Separate GitHub Actions API build workflow
- Environment-based database and CORS configuration

## V0.9.0 — Learning & Assessment Engine
- Question library with subject, difficulty, points and explanations
- Multiple-choice question creation and deletion for teachers/admins
- Exam builder with selected questions and configurable duration
- Timed exam attempts, countdown and answer selection
- Automatic prototype grading and result history
- Result history scoped to the current demo user
- Responsive assessment workspace in Persian and English
- Correct-answer indicators and explanations hidden from student question-bank view

## Important product limitations
This is a development release, not a production-ready learning management system. The deployed GitHub Pages frontend still stores assessment content and results in the current browser. The API project is a foundation and is not deployed or connected to the public frontend yet. API endpoints do not yet enforce authentication or role-based authorization; do not expose them publicly with real student data until server-side identity, authorization policies, rate limiting, audit logs, backups and security review are implemented. The current browser demo authentication is not a production security boundary.

## Roadmap
See [docs/ROADMAP.md](docs/ROADMAP.md).
