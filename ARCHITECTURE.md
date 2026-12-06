# Proton Exam V2.6 — Architecture Foundation

## Goals

V2.6 begins a gradual migration from the V2.5.1 browser application into a maintainable, multi-language codebase. The current application remains available while the new frontend is built alongside it.

## Technology boundaries

- **TypeScript + Vite**: the browser application. TypeScript is compiled to JavaScript; GitHub Pages serves only the generated static output.
- **SCSS**: the frontend design system, compiled to CSS by Vite.
- **Rust + WebAssembly**: optional client-side computation modules. WASM is not a security boundary and must never be trusted for authoritative grading, permissions, or exam integrity.
- **Node.js**: existing local/LAN API and authentication server. It remains separate from static GitHub Pages hosting.
- **Ruby + Jekyll**: product website and documentation in `website/`. Ruby runs during the site build, not in the visitor's browser.
- **JSON**: current local persistence foundation. A transactional database such as PostgreSQL is a later migration, not part of this scaffold.

## Repository layout

```text
/
├── index.html, css/, js/       # V2.5.1 legacy app; preserved during migration
├── frontend/                   # New V2.6 TypeScript + SCSS app
│   ├── index.html
│   └── src/
├── engine/                     # Rust → WebAssembly crate
├── server/                     # Existing Node.js API
├── data/                       # Local runtime JSON (never commit real data)
├── website/                    # Ruby + Jekyll static site/docs
├── dist/                       # Generated frontend output (ignored)
└── ARCHITECTURE.md
```

## Local development

Terminal 1 — existing API:
```bash
export PROTON_ID_SECRET="$(openssl rand -hex 32)" # only for a fresh local test store
npm start
```

Terminal 2 — Vite frontend:
```bash
npm install
npm run frontend:dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). Vite proxies `/api` requests to the Node server at `http://localhost:8000`, keeping browser requests same-origin.

Build the Rust module and static frontend:
```bash
npm run build
```

The generated static frontend is written to `dist/`.

## GitHub Pages

GitHub Pages can host the built frontend and the Jekyll website, but cannot run the Node API, persistent sessions, or a database. The live multi-user application therefore needs a separately hosted API and database. Do not point a public Pages build at localhost.

## Migration rules

1. Keep the V2.5.1 application intact until the new frontend reaches feature parity.
2. Move one feature at a time behind typed service interfaces.
3. Keep API contracts independent of the UI framework/build tool.
4. Keep secrets and runtime JSON out of Git.
5. Server-side authorization, grading, and validation remain authoritative.
6. Treat Rust/WASM as an optimization for suitable pure computations, not a requirement for every feature.

## V2.6 scope

This foundation adds the build architecture and a minimal typed frontend shell. It does not yet migrate the existing dashboard, authentication UI, or workspace data flows.
