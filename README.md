# Proton Exam V2.5.1 — Orbit Edition — English LTR Edition

**Proton Exam** is a learning and assessment platform prototype with an English-only, left-to-right interface. The current release combines a Node.js local-network server, account registration and authentication, a modular browser interface, and early JSON storage foundations.

> This is an incremental development build, not a production-ready examination service. Authentication is server-backed, but courses, questions, exams, results, notices, and some profile/workspace data are not yet fully connected to shared server storage.

## Requirements

- Node.js 20 or newer
- npm (included with Node.js)
- OpenSSL for generating the server-side national-ID hashing secret

## Run Locally

From the project root, run:

```bash
export PROTON_ID_SECRET="$(openssl rand -hex 32)"
npm start
```

Then open `http://localhost:8000`. Do not open `index.html` directly or use a static-only preview server; authentication requires the Node.js server.

Keep the `PROTON_ID_SECRET` value private and stable. If you restart the server, use the same secret. Store it securely outside the repository.

## Local Network Access

The server binds to `0.0.0.0` by default. To open the application from another device on the same trusted network:

1. Run `hostname -I` on the computer hosting Proton Exam.
2. Find its private LAN IP address.
3. Open `http://LAN-IP:8000` on the other device.
4. Allow TCP port `8000` only on the trusted private network if the host firewall blocks it.

The current server uses HTTP and is intended for trusted LAN testing only. Do not expose it to the public internet.

## First Account and Registration

- On a fresh data directory, the first registered account is assigned the `admin` role.
- Every later public registration is assigned the `student` role.
- Public registration does not allow users to select an administrator or teacher role.
- Registration requires a valid Iranian national ID number. The server stores an HMAC digest rather than the raw number.
- Passwords are stored as scrypt hashes. Login sessions use HttpOnly, SameSite=Strict cookies.

## Current API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Server health check |
| `GET` | `/api/bootstrap` | Initial registration state |
| `POST` | `/api/register` | Create the first administrator or a student account |
| `POST` | `/api/login` | Sign in |
| `POST` | `/api/logout` | Sign out |
| `GET` | `/api/me` | Restore the current session |

## JSON Storage

The server initializes these runtime files in `data/`:

- `users.json`
- `exams.json`
- `questions.json`
- `results.json`
- `settings.json`

Back up the `data/` directory securely. Runtime data and secrets are excluded from Git. Never commit real user records, national IDs, passwords, or session data.

## Current Feature Status

### Available in this build

- English-only interface and LTR layout across the current application views.
- Responsive login and registration screens.
- First-account administrator bootstrap and student-only public registration after initialization.
- Server-backed login, logout, and session restoration.
- Administrator, teacher, and student interface workspaces.
- Question difficulty labels, topic tags, search, and filtering in the browser interface.
- Exam configuration options, including duration, pass mark, attempt limit, start time, question shuffling, and option shuffling.
- Twelve selectable visual themes.
- Personal profile and avatar selection.
- Artax Dev footer branding.

### Still under development

- Shared server-side persistence and API integration for courses, questions, exams, results, announcements, and profile data.
- Server-enforced role permissions and administrator-managed teacher accounts.
- Server-enforced exam scheduling, attempt limits, grading workflows, and result publication.
- Security hardening, including CSRF protection, durable sessions, audit logging, atomic data writes, backups, and HTTPS for deployments beyond an isolated trusted LAN.

Some current workspace screens still use browser LocalStorage. Their data is not synchronized across devices and must not be treated as authoritative shared records.

## Security Notes

- Keep `PROTON_ID_SECRET` private and back it up securely. Changing or losing it prevents matching existing national-ID digests.
- Do not use real student identity data on an untrusted network.
- Do not expose this HTTP server to the public internet.
- Do not commit `.env` or runtime JSON files to GitHub.
- Review applicable privacy and legal requirements before handling real student records.

## Project Structure

```text
assets/                 Brand assets, images, and fonts
css/                    Base, component, layout, and responsive styles
data/                   Runtime JSON collections
js/                     Application UI, modules, and services
server/                 Node.js HTTP server and JSON store
index.html              Application entry point
package.json            Runtime scripts and metadata
```

## Branding

- Product: **PROTON EXAM** — Smart Assessment & Education Management Platform
- Developer: **ARTAX DEV** — Engineering the Future

The Proton Exam product identity is separate from the Artax Dev developer branding.


## V2.5 — Orbit Edition

This release introduces the Orbit visual system: a redesigned authentication experience, refined navigation, updated dashboard surfaces, new typography and spacing, redesigned data tables and forms, and responsive refinements. The existing V2.4 application logic and local-network authentication foundation are retained. This release is a visual/product-shell overhaul; it does not claim that all workspace data has been migrated to server-side persistence yet.


## V2.5.1 — Responsive & Motion Refinement

- Reworked tablet and mobile navigation into an accessible slide-over drawer with a dimmed backdrop, Escape-key dismissal, and scroll locking.
- Improved small-screen layouts for authentication, dashboard cards, tables, forms, dialogs, and exam screens.
- Added restrained page-entry, card, modal, toast, progress, and ambient brand animations.
- Added visible keyboard focus states and support for reduced-motion preferences.


## Ruby Website — Jekyll

The repository now includes a separate static product website and documentation hub in `website/`, built with Ruby and Jekyll.

```bash
cd website
bundle install
bundle exec jekyll serve
```

Open `http://127.0.0.1:4000/Porton-exam/` for local preview. The website can be deployed to GitHub Pages through `.github/workflows/pages.yml` after setting the repository's Pages source to **GitHub Actions**.

**Important:** Jekyll generates static HTML/CSS. It does not replace the Node.js application server, authentication API, or runtime database. GitHub Pages hosts the public website/docs, not the live exam application or its backend.
