# Proton Exam API — V0.8 foundation

ASP.NET Core 10 Minimal API and PostgreSQL persistence foundation.

## Requirements
- .NET 10 SDK
- PostgreSQL 16+
- A database created for Proton Exam

## Configure
Set `ConnectionStrings__ProtonDatabase` (or `PROTON_DATABASE_URL`) and `PROTON_ALLOWED_ORIGINS` using your deployment provider's secret/environment settings. Never commit production credentials.

Linux/macOS:
```bash
export ConnectionStrings__ProtonDatabase="Host=localhost;Port=5432;Database=proton_exam;Username=postgres;Password=YOUR_PASSWORD"
export PROTON_ALLOWED_ORIGINS="http://localhost:5173,https://kiyan-rahmati.github.io"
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
- `POST /api/exams/{examId}/attempts`

## Deployment boundary
GitHub Pages only hosts the static Vue frontend. The ASP.NET API and PostgreSQL must be deployed to a separate host. The current frontend workspaces are browser-local previews and are not synchronized across users or devices. The current API is an integration foundation and must not be exposed publicly with real student data until authentication, role policies, rate limits, audit logs, migrations, backups, secret rotation and deployment hardening are completed.
