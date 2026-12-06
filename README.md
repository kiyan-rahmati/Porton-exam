# PROTON EXAM
**Smart Assessment & Education Management Platform**  
Version: `0.10.0` · Codename: **Operations & Insights**

Proton Exam combines a branded public product site with a separate workspace for administrators, teachers and students. The public landing page and internal workspace design systems remain visually isolated.

## Product experience
- Proton scientific identity: purple-and-silver proton/atomic visual language and dedicated logo.
- Role-oriented workspaces for administrators, teachers and students.
- Persian / English interface with RTL / LTR layout.
- Twelve workspace accent themes and dark / light appearance.
- Question bank, assessment builder, timed attempts and result history.
- Operations Center: course directory, member directory, announcements, activity history, CSV export and JSON workspace backup.
- Responsive layouts and keyboard-visible focus states.

## Technology
- Frontend: Vue 3, TypeScript, Vite, SCSS and Lucide
- API foundation: ASP.NET Core 10 Minimal API
- Database model: PostgreSQL with Entity Framework Core 10
- Hosting: GitHub Pages for the frontend; API deployment is a separate infrastructure step.

## Run the frontend
```bash
npm ci
npm run dev
```

Optional API URL:
```bash
VITE_API_BASE_URL=http://localhost:5000 npm run dev
```

## Run the API
See [apps/api/README.md](apps/api/README.md) for .NET 10, PostgreSQL and environment configuration.

## V0.10.0 — Operations & Insights
- Added a role-aware Operations Center.
- Course directory with create and administrator delete controls.
- Member directory with invitation records, role selection and status management for administrators.
- Audience-targeted announcements for everyone, teachers or students.
- Activity history for workspace operations.
- CSV export for member directory and JSON workspace backup.
- Expanded Theme Studio from four to twelve named accent themes.
- Updated roadmap and release documentation.

## Important deployment and security status
This is a development release, not a production-ready multi-tenant LMS. The Operations Center and assessment workspace currently persist in browser LocalStorage and are scoped by the current demo user. They do not synchronize across browsers or devices. The ASP.NET API and PostgreSQL model are a separately buildable foundation; the API is not deployed or connected to the public frontend yet. Browser demo authentication is not a production security boundary. Do not use real student records or expose the current API publicly until server-side authentication, role authorization, migrations, deployment secrets, rate limiting, audit controls, backups and a security review are complete.

GitHub Pages can host the static frontend but cannot host the ASP.NET API or PostgreSQL database by itself.

## Roadmap
See [docs/ROADMAP.md](docs/ROADMAP.md).
