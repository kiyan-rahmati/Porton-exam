---
layout: default
title: Architecture
permalink: /docs/architecture/
---

<div class="doc-heading"><div class="eyebrow">02 · ENGINEERING</div><h1>Architecture</h1><p>What runs today, what Ruby adds, and where the platform can go next.</p></div>

## Current application

| Layer | Technology | Responsibility |
|---|---|---|
| Browser UI | HTML, CSS, JavaScript | Current application interface |
| Local server | Node.js | HTTP server and authentication API |
| Runtime storage | JSON files | Early persistence foundation |
| Product website | Ruby + Jekyll | Static pages and documentation |

## Why Ruby is being introduced

Ruby is used here through **Jekyll**, a static-site generator written in Ruby. Jekyll takes Markdown, layouts, includes, and stylesheets and builds a complete static website.

This gives Proton Exam a separate product website and documentation hub that can be published on GitHub Pages. Ruby runs during the build process; visitors receive generated HTML, CSS, and other static assets.

## What Ruby does not replace

Jekyll does not replace the browser application, TypeScript, CSS, or the Node.js API. GitHub Pages also cannot run the current Node.js server or a Ruby on Rails application as a live backend.

## Possible next step: Ruby on Rails

Rails is a full-stack Ruby web framework. It could eventually replace the Node.js backend, but that would be a deliberate migration involving API compatibility, authentication, database design, data migration, and security testing. We should not migrate simply to increase the number of languages in the repository.

## Planned evolution

1. Build the static product website and docs with Jekyll.
2. Introduce TypeScript and a maintainable frontend build pipeline.
3. Move shared application data from JSON files to PostgreSQL.
4. Complete server-side authorization and assessment workflows.
5. Evaluate Rails versus the existing Node.js backend using real project requirements.
