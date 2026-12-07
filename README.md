# Proton Exam — Version 1

Smart assessment platform: question banks, exam builder, timed exams, role-based dashboards,
operations center, Persian/English (RTL) interface and 12 accent themes.

> **Status:** Version 1 is a browser-based foundation. There is no deployed server, database or payment gateway.
> Sign-in is a local demo and is **not secure**; subscription checkout is a **demo flow that processes no payment**.

## User journey

Visitor → public website → demo or registration → role dashboard → subscription plans.

## Run

```bash
npm install
npm run dev        # http://localhost:5173/Porton-exam/
npm run build      # type-check + production build into dist/
```

Demo accounts (local to your browser): `admin@proton.exam / ProtonAdmin123!`, `teacher@proton.exam / ProtonTeacher123!`,
`student@proton.exam / ProtonStudent123!`. The **Try the demo** page needs no account.

## Tech

HTML5, CSS3 (design tokens), TypeScript, Vite. No Vue / React. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
`apps/api` contains an ASP.NET Core starter for the future backend (not connected in V1).

Roadmap: [docs/ROADMAP.md](docs/ROADMAP.md).
