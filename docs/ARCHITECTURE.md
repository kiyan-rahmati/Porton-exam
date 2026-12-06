# Architecture — V0.1

## Current prototype
```
src/
  App.vue
  main.ts
  styles/
    main.scss
public/
index.html
```

The current release is a front-end prototype using local demo data in Vue components. It has no real user accounts, API, database or payment processing.

## Target architecture
```
apps/
  web/                 Vue 3 + TypeScript + Vite
  api/                 ASP.NET Core Web API
packages/
  contracts/           Shared API contracts and validation rules
  design-system/       Reusable UI tokens and components
infra/
  docker/              Local and production containers
  deployment/          Reverse proxy and deployment configuration
docs/
tests/
```

## Target data flow
Browser / PWA → HTTPS API → ASP.NET Core application services → PostgreSQL

Redis may be introduced for caching, rate limits and background coordination when justified.

## Security principles
- Never trust a role, score, price or permission supplied by the browser.
- Enforce authorization on the server for every protected operation.
- Store passwords using a modern password-hashing algorithm through a trusted identity library.
- Keep secrets out of Git and public JSON.
- Use HTTPS, secure cookies, CSRF protections where applicable, rate limiting and audit logs.
- Minimize student data and define retention/export/deletion policies.

## Hosting
GitHub Pages is suitable only for static demos. A real API and database require a server or managed hosting. Production deployment will be designed after the API milestone.
