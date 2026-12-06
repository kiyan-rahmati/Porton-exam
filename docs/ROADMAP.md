# Proton Exam — Product Roadmap

## V0.7.0 — Workspace Expansion
- [x] Preserve the public brand, landing page and service catalog
- [x] Isolate internal workspace styling from the public website
- [x] Expand exam, course, people and report modules
- [x] Persist demo exams and workspace preferences

## V0.8.0 — Platform Core
- [x] ASP.NET Core 10 Minimal API project
- [x] PostgreSQL / EF Core domain model for courses, questions, exams and attempts
- [x] Course and question list/create endpoints
- [x] Exam creation and listing endpoints
- [x] API-side grading endpoint foundation
- [x] Typed frontend API client
- [x] Separate API build workflow
- [ ] Production authentication and server-side authorization
- [ ] Secure session strategy, rate limiting and audit logs
- [ ] Database migrations committed and tested against PostgreSQL
- [ ] Deploy API and connect the public frontend
- [ ] Real service-enquiry submission and lead management

## V0.9.0 — Learning & Assessment Engine
- [x] Browser-based question bank with subject and difficulty
- [x] Multiple-choice question authoring and answer explanations
- [x] Exam builder with duration and question selection
- [x] Timed exam attempt with countdown
- [x] Automatic demo grading and result history
- [x] Per-demo-user result history
- [ ] Persist learning content and attempts through the API
- [ ] Teacher course tools and student enrollment
- [ ] Randomized question and option delivery
- [ ] Server-side result publication after authentication is complete

## V0.10.0 — Operations & Insights
- [ ] Role-aware operational dashboards backed by real data
- [ ] Advanced reporting and export
- [ ] Notifications and audit history
- [ ] Accessibility and cross-browser QA
- [ ] Performance and security review

## V1.0.0 — Stable Release
- [ ] Production deployment and monitoring
- [ ] Backup and recovery plan
- [ ] Documentation and onboarding
- [ ] Release candidate validation

## Platform roadmap after V0.8
Native Android, iOS and desktop clients will be tracked as separate platform releases after the core web/API milestones.
