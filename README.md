# PROTON EXAM
**Smart Assessment & Education Management Platform**  
Version: `0.6.0` · Codename: **Service Catalog**

Proton Exam is an evolving education and assessment workspace. V0.6.0 introduces a bilingual service catalog where visitors can select the capabilities they need, describe their organization and copy a structured requirements summary.

## Stack
- Vue 3 + TypeScript + Vite
- SCSS design and motion system
- Lucide Vue icons
- Browser-based prototype authentication
- GitHub Pages + GitHub Actions

## Run locally
```bash
npm ci
npm run dev
```

## V0.6.0 highlights
- Dedicated service catalog view
- Eight selectable service categories
- Live selection count and selected-services summary
- Organization type and size fields
- Optional custom requirements
- Copyable bilingual request summary
- Added supplied Proton Exam brand artwork
- Responsive desktop, tablet and mobile layouts

## Important product status
The catalog is currently a product-discovery and requirements-selection experience. It does not submit data to a backend or create a real service order. The selection summary is copied to the visitor's clipboard so they can share it through their preferred channel.

The rest of the platform remains a frontend prototype. Browser storage and client-side role checks are not production authentication or authorization. A production release requires a secured ASP.NET Core API, database, server-enforced roles, secure sessions and security testing.

## Roadmap
See [docs/ROADMAP.md](docs/ROADMAP.md) for planned milestones.
