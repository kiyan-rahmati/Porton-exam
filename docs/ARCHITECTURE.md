# Proton Exam — Version 1 Architecture

Version 1 is the **foundation release**: a complete browser-based user journey
(visitor → website → demo / registration → dashboard → subscription plans). There is **no deployed backend**.
All data lives in the visitor's browser. Nothing in the UI claims otherwise.

## Technology

- HTML5, CSS3 (design tokens via custom properties), TypeScript. **No UI framework** (no Vue, no React).
- Vite is used only as dev server / bundler. Runtime dependencies: none.
- Planned backends (not in V1): PHP and ASP.NET Core (`apps/api` already contains a C# starter).

## Structure

```text
src/
├── main.ts                  # boot: prefs → auth init → router
├── config/app.ts            # version, storage keys, theme list
├── core/                    # framework-free runtime
│   ├── router.ts            # hash router + route guards (public | guest | auth)
│   ├── session.ts           # real or demo session, read-only flag, storage namespace
│   ├── prefs.ts             # language, dark/light, accent theme
│   ├── i18n.ts              # type-checked EN/FA dictionaries per module
│   ├── dom.ts / icons.ts / toast.ts / modal.ts
├── components/              # shell.ts (header, footer, workspace layout), logo.ts
├── services/
│   ├── auth.ts              # AuthProvider interface + LOCAL DEMO implementation
│   ├── billing.ts           # BillingProvider interface + DEMO implementation, plan data
│   ├── workspace.ts         # local data (questions, exams, results, courses, members…)
│   └── api.ts               # typed HTTP client for the future backend (unused by UI in V1)
├── pages/
│   ├── public/              # home, plans, demo, enterprise enquiry
│   ├── auth/                # login, registration
│   ├── student|teacher|admin/dashboard.ts
│   └── workspace/           # assessment, operations, reports, settings (+ shared widgets)
└── styles/                  # tokens, base, components, public, auth, workspace
```

## Boundaries prepared for later versions

- `AuthProvider` (`services/auth.ts`): replace the single `auth` binding with a server-backed provider.
- `BillingProvider` (`services/billing.ts`): replace `billing` with a gateway-backed provider.
- `services/api.ts`: typed client, ready to be called by those providers.
- Storage keys are centralized in `config/app.ts` and unchanged from V0.10 so existing local data keeps working.

## Demo vs. real accounts

Demo sessions (`/demo`) use `sessionStorage` and a separate `demo:` storage namespace, so public demo activity never
touches real local accounts. The demo administrator is read-only.
