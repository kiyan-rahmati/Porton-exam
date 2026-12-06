# Proton Exam — V0.2.0 Architecture

## Current release

V0.2.0 is a single-page Vue application for a static product prototype. It includes a public landing page, simulated role selection, a role-aware dashboard, Persian/English localization, RTL/LTR direction, and appearance controls.

## Repository structure

```text
.
├── .github/workflows/deploy.yml
├── docs/
│   ├── ARCHITECTURE.md
│   └── ROADMAP.md
├── public/
│   └── proton-mark.svg
├── src/
│   ├── App.vue
│   ├── main.ts
│   └── styles/
│       └── main.scss
├── index.html
├── package.json
├── package-lock.json
├── tsconfig*.json
└── vite.config.ts
```

## Frontend flow

`index.html` loads the Vite entry point. `src/main.ts` mounts the Vue application, `App.vue` owns the current prototype experience and local demo state, and `styles/main.scss` contains the responsive visual system.

## Current data and authentication boundary

All displayed people, courses, examinations, metrics and role changes are simulated in the browser. There is no API, database, real authentication, server-side authorization or persistent institutional data in this release. Never use real credentials or student information in the demo.

## Planned production architecture

The planned backend is ASP.NET Core Web API with a relational database such as PostgreSQL. Authentication, role authorization, grading, reporting and all sensitive business rules must be enforced server-side. The browser must never be trusted to decide permissions or final exam results.

## Hosting

GitHub Pages serves the static Vite build only. A production backend and database will require separate hosting, secure configuration, monitoring, backups and operational controls.
