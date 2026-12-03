---
layout: default
title: Getting started
permalink: /docs/getting-started/
---

<div class="doc-heading"><div class="eyebrow">01 · SETUP</div><h1>Getting started</h1><p>Run Proton Exam locally on a trusted network.</p></div>

## Requirements

- Node.js 20 or newer
- npm
- OpenSSL

## Start the application

From the project root:

```bash
export PROTON_ID_SECRET="$(openssl rand -hex 32)"
npm start
```

Open `http://localhost:8000` in your browser. Do not open `index.html` directly: authentication requires the Node.js server.

Keep `PROTON_ID_SECRET` private and stable. Back it up securely; do not commit it to Git.

## First account

On a fresh data directory, the first registered account becomes the administrator. Later public registrations receive the student role. Public registration cannot create teacher or additional administrator accounts.

## Local network

The server listens on `0.0.0.0` by default. Use `hostname -I` on the host machine to find its LAN address, then open `http://LAN-IP:8000` from a device on the same trusted network.

The current server uses HTTP and is intended for isolated LAN testing only. Do not expose it to the public internet.
