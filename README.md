# Proton Exam

A lightweight Persian RTL exam-management demo built with HTML, CSS and vanilla JavaScript.

## Run locally
Because the app uses ES modules, run it through a local HTTP server (not `file://`).

```bash
cd Proton-Exam
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## Demo accounts
- Teacher: `Teacher` / `Teacher`
- Student: `Student` / `Student`

## Features
- Teacher and student dashboards
- Course, student, question and exam management
- Timed exams and automatic submission
- Automatic grading on a 0–20 scale (pass mark: 10)
- Results and leaderboard
- LocalStorage persistence
- Basic tab visibility warning

## Important limitations
This is a front-end demo. Data is stored in the current browser only and does not sync across devices. Demo credentials and client-side anti-cheat are not secure. A real multi-user deployment requires a backend and database. Essay answers are saved but need teacher review; they are not included in automatic scoring.

## Deploy
The project is static and can be hosted on GitHub Pages. Keep `index.html` at the repository root.
