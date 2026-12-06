# Proton Exam API — V0.8.0

ASP.NET Core 10 Minimal API and PostgreSQL persistence foundation.

## Requirements

- .NET 10 SDK
- PostgreSQL 16+
- A database created for Proton Exam

## Configure

Set a connection string through environment variables; never commit production credentials.

Linux/macOS:

```bash
export ConnectionStrings__ProtonDatabase="Host=localhost;Port=5432;Database=proton_exam;Username=postgres;Password=YOUR_PASSWORD"
export PROTON_ALLOWED_ORIGINS="http://localhost:5173,https://kiyan-rahmati.github.io"
```

PowerShell:

```powershell
$env:ConnectionStrings__ProtonDatabase="Host=localhost;Port=5432;Database=proton_exam;Username=postgres;Password=YOUR_PASSWORD"
$env:PROTON_ALLOWED_ORIGINS="http://localhost:5173,https://kiyan-rahmati.github.io"
```

## Run and migrate

```bash
cd apps/api/ProtonExam.Api
dotnet restore
dotnet tool install --global dotnet-ef
dotnet ef migrations add InitialCreate
dotnet ef database update
dotnet run
```

Health check: `GET /api/health`

## Current API surface

- `GET/POST /api/courses`
- `GET/POST /api/questions`
- `GET/POST /api/exams`
- `POST /api/exams/{examId}/attempts` — grading is performed by the API, not trusted from the browser.

## Security boundary

This is an integration foundation, not a production-ready public API yet. Authentication, server-side role policies, rate limiting, audit events, secret rotation, and deployment hardening are intentionally still required before public multi-user use. The GitHub Pages frontend remains a browser-only prototype until it is configured to call a deployed API.
