# PROTON EXAM
**Smart Assessment & Education Management Platform**  
Version: `0.1.0` · Codename: **Foundation**

A clean rebuild of Proton Exam. This repository now contains the new V0.1 foundation; previous application files are intentionally replaced.

## Stack
- Vue 3 + TypeScript + Vite
- SCSS design tokens
- ASP.NET Core API (introduced in a later foundation milestone)
- PostgreSQL (introduced with the first persistent-data milestone)
- Docker deployment (planned after the local prototype is validated)

## Run locally
```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## V0.1 scope
- New repository structure and visual identity
- Responsive application shell and overview dashboard
- Design tokens and reusable UI foundations
- Demo-only metrics and exam activity (no real authentication or persistence yet)

## Version policy
- V0.x: prototype and foundation milestones
- V1.0: first stable web release
- Android, iOS and desktop releases use their own platform version tracks.

## Important
This is a front-end prototype. Do not use demo data for real student records. Authentication, authorization, API, database, audit logging and deployment hardening are required before production.
