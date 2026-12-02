# Proton Exam V2.1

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
- Three demo roles: administrator, teacher and student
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
A shared responsive footer is mounted on the login view and the application dashboard. Add the approved logo at `assets/images/brand/artax-dev-logo.png`; the footer loads it automatically. Until the image is added, a branded fallback mark is shown.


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
