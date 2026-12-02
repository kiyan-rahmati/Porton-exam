# Proton Exam V2

A Persian RTL learning and assessment management demo built with HTML, CSS and vanilla JavaScript.

## Run locally
```bash
cd Proton-Exam
python3 -m http.server 8000
```
Open `http://localhost:8000`.

## Demo accounts
- Teacher: `Teacher` / `Teacher`
- Student: `Student` / `Student`

## V2 highlights
- Refined SaaS-style interface with responsive RTL layout and dark-mode support
- Modular stylesheet layers: design tokens, layout, and component styles
- Teacher workspace: students, courses, question bank, exam management and results
- Student workspace: available exams, personal results and ranking
- Learning intelligence dashboard: score distribution, average score and pass rate
- Internal announcements: teachers can publish notices; students can read them
- Artax Dev attribution footer across the application
- Existing V1 exam flow and local data model preserved

## Data and security notes
This is still a front-end demonstration. Data is stored in the current browser using LocalStorage and is not synchronized between devices. Demo authentication and client-side monitoring are not production security controls. Analytics are calculated from local browser data, not live server telemetry. Essay answers require manual review. A production multi-institution service needs a backend, database, secure authentication, authorization and audit logging.

## Deploy
Static hosting such as GitHub Pages is supported. Keep `index.html` at the repository root.
