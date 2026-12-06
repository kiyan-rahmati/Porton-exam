# Proton Exam — V0.3.0 Architecture

## Current release

V0.3.0 adds a browser-local authentication foundation to the Vue application: sign-in, student registration, demo identities, password hashing through Web Crypto, session persistence, and role-aware workspace entry.

## Repository structure

```text
.
├── .github/workflows/deploy.yml
├── docs/
│   ├── ARCHITECTURE.md
│   ├── AUTHENTICATION.md
│   └── ROADMAP.md
├── public/
│   └── proton-mark.svg
├── src/
│   ├── services/
│   │   └── auth.ts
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

`index.html` loads the Vite entry point. `src/main.ts` mounts the Vue application. `App.vue` controls the current interface and consumes the authentication service. `src/services/auth.ts` owns browser-local user records, demo account initialization, sign-in, registration and session handling. The SCSS file contains the responsive visual system.

## Authentication boundary

The current service stores user records and a session identifier in localStorage. Passwords are hashed using the Web Crypto SHA-256 digest API; plain-text passwords are not stored. Self-registration always creates a Student account. Administrator and Teacher identities are seeded demo accounts.

This is not secure authentication. localStorage is user-controlled, SHA-256 is not a password-hardening algorithm, and frontend role checks can be bypassed. The demo accounts and roles exist only to exercise the interface. Do not enter real credentials or personal/student data.

## Planned production architecture

The planned backend is ASP.NET Core Web API with a relational database. Password storage should use a dedicated password-hashing implementation such as ASP.NET Core Identity's supported password hasher. The server must enforce authentication, role authorization, account lifecycle, exam rules, grading and reporting. Prefer secure, HttpOnly, SameSite cookies for browser sessions where deployment architecture permits.

## Hosting and CI

GitHub Pages serves the static Vite build only. GitHub Actions installs from the committed lockfile with `npm ci`, builds the app and deploys the `dist` directory. A production backend and database will require separate hosting, secure configuration, monitoring, backups and operational controls.
