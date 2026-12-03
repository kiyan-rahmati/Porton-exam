# Proton Exam V2.4 — Personal Glass Profile

A Persian RTL learning and assessment management demo built with HTML, CSS and vanilla JavaScript.

## Run locally
```bash
cd Proton-Exam
python3 -m http.server 8000
```
Open `http://localhost:8000`.

## Demo accounts
- Admin: `Admin` / `Admin`
- Teacher: `Teacher` / `Teacher`
- Student: `Student` / `Student`

## V2.1 highlights
- Admin Center with user overview, role management and account activation controls
- Role-based workspaces for administrator, teacher and student
- Exam Studio with configurable duration, pass threshold, attempt limit, optional start time, question order and option randomization
- Duplicate an existing exam into a new unpublished draft
- Existing V2 dashboard, analytics, notices, exam flow and responsive RTL interface retained
- Modular styles for the V2.1 admin and exam studio experience

## Important limitations
This is still a front-end demonstration. Data is stored in the current browser using LocalStorage and is not synchronized between devices. Demo credentials and client-side role controls are not production security. A real multi-user platform needs backend authentication, server-side authorization, database persistence, audit logs and API validation. Scheduled start time, attempt limit, question order and option randomization are applied in the browser demo. These controls can be bypassed by editing browser data, so they are not secure enforcement. A production deployment must enforce all rules on the backend.

## Deploy
Static hosting such as GitHub Pages is supported. Keep `index.html` at the repository root.


## Assets structure

Project images and local visual resources are organized under `assets/`:
- `assets/images/brand/` — product and developer logos
- `assets/images/backgrounds/` — page backgrounds
- `assets/images/illustrations/` — empty states and illustrations
- `assets/images/avatars/` — profile images
- `assets/images/icons/` — custom image icons
- `assets/images/courses/` — course thumbnails
- `assets/images/exams/` — exam-related images
- `assets/images/notices/` — announcement images
- `assets/images/ui/` — decorative UI graphics
- `assets/fonts/` — optional local fonts

See `assets/README.md` for naming and format conventions. The folders are intentionally empty until approved assets are added.


## Artax Dev footer branding
A shared responsive footer is mounted on the login view and the application dashboard. The approved Artax Dev golden logo is included at `assets/images/brand/artax-dev-logo.png` and is loaded automatically in the shared footer on the login screen and dashboard. A fallback mark remains available if the image cannot load.


## Responsive Foundation

Shared responsive rules are organized in `css/responsive/`. See `css/responsive/README.md` for breakpoints, conventions, and the viewport test checklist. The shared stylesheet is loaded after component styles.


## V2.2 — Question Intelligence

- Added question difficulty metadata (easy, medium, hard).
- Added comma-separated topic tags for each question.
- Added question-bank search across question text and tags.
- Added course and difficulty filters.
- Added a question intelligence overview with difficulty distribution and tag coverage.
- Separated the question intelligence view into `js/modules/questions/` and its styles into `css/components/questions/`.
- Existing questions remain compatible: questions without difficulty are treated as medium, and questions without tags remain untagged.

All metrics are calculated from the current browser's LocalStorage data. Difficulty and topic tags are manually assigned by the teacher; this release does not claim AI-generated classification.


## Theme Studio (V2.3)

The Theme Studio adds 12 visual themes that users can preview and apply from the dashboard palette button. The selected theme is saved per browser using `localStorage` and is restored on the next visit. Themes update shared design tokens for surfaces, text, borders, primary actions, and navigation.

Available themes: Midnight, Arctic, Aurora, Sunset, Ocean, Cyberpunk, Forest, Royal, Rose, Dracula, Nord, and Solar.

Theme implementation: `js/modules/theme-studio/theme-studio.js` and `css/components/theme-studio/theme-studio.css`. This is a client-side preference in the current demo; it is stored per browser, not synced across devices or accounts.


## Artax Dev official logo
- Included asset: `assets/images/brand/artax-dev-logo.png`.
- Displayed in the shared footer across login and dashboard views.
- Keep the filename and relative path unchanged when deploying so the footer can load the image.


## V2.4 — Proton Identity & Personal Profiles

- Added the independent Proton Exam atomic logo to the login brand area and application sidebar.
- Added a Proton Exam favicon based on the atomic emblem.
- Added a dedicated personal profile page for administrator, teacher, and student registered accounts.
- Added editable display name, email, short biography, and profile photo.
- Profile data is keyed by the account username so each registered account has its own profile.
- Added a profile shortcut in the top bar and a profile navigation item.
- Added a glassmorphism profile identity card and responsive layout.
- Profile data remains in browser LocalStorage; it is not synchronized across browsers or devices.

### Profile storage note
Profile photos are stored as data URLs in LocalStorage. The demo limits uploaded images to 1 MB. This is a browser-only convenience, not secure file storage. A production release should move profile metadata and image uploads to an authenticated backend with access controls.


## Local Network Server (V2.4.1 foundation)

The project now includes a lightweight Node.js server and JSON persistence layer.
It serves the app and exposes starter authentication endpoints:

- `GET /api/health`
- `POST /api/register` — student registration (name, username, password, Iranian national code)
- `POST /api/login`
- `POST /api/logout`
- `GET /api/me`

### Run on Ubuntu

1. Install Node.js 20 or newer.
2. In the project directory, create a secret and start the server:

```bash
export PROTON_ID_SECRET="$(openssl rand -hex 32)"
npm start
```

3. Open `http://localhost:8000`.
4. To use it from another device on the same Wi-Fi/LAN, find the server computer's LAN IP with `hostname -I`, then open `http://LAN-IP:8000` on the other device. Allow TCP port 8000 in the host firewall only on the trusted private network.

### JSON storage

Runtime files are created automatically in `data/`: `users.json`, `exams.json`,
`questions.json`, `results.json`, and `settings.json`. Back up this folder securely.
Real data files are excluded from Git by `.gitignore`.

### Important security notes

- Iranian national codes are validated and stored only as an HMAC digest, not as plaintext. Keep `PROTON_ID_SECRET` private and back it up securely; changing or losing it prevents matching existing national-code records.
- Passwords are stored as scrypt hashes. Session cookies are HttpOnly and SameSite=Strict.
- The registration/login API is a backend foundation; the existing demo frontend login has not yet been migrated to these API endpoints. The current interface still contains registered accounts until the next integration step.
- This starter server is intended for a trusted LAN test, not exposure to the public internet. It uses HTTP on the LAN, in-memory sessions, and JSON files; it is not yet a production-grade multi-user database. Do not use real student identity data until HTTPS, authorization, backups, audit logging, CSRF protections, and applicable privacy/legal requirements have been reviewed.
- Do not commit `.env` or runtime JSON files to GitHub.


## V2.4.2 — Account Bootstrap

- The first account registered on a fresh server is automatically assigned the `admin` role.
- Every subsequent public registration is assigned the `student` role. Public registration cannot choose a role.
- Login, registration, session restoration (`/api/me`), and logout use the server API.
- Demo credentials and seeded sample dashboard records have been removed from the new browser storage namespace.
- The authentication screen is English and left-to-right.

**Important:** This is an incremental migration. The existing dashboard modules still contain legacy Persian interface copy and some application records still use browser storage. Full English localization and server-backed courses, questions, exams, and results are the next implementation stages. Do not use real national-ID data on an untrusted network; this HTTP build is intended for a trusted private LAN only.
