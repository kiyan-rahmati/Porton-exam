# Authentication — V0.3.0

## Available flows

- Sign in with an existing local demo account.
- Register a new account as a Student.
- Sign out and clear the current browser session.
- Refresh the page and restore the active local session.

## Demo identities

| Role | Email | Password |
|---|---|---|
| Administrator | admin@proton.exam | ProtonAdmin123! |
| Teacher | teacher@proton.exam | ProtonTeacher123! |
| Student | student@proton.exam | ProtonStudent123! |

The service initializes these accounts in the current browser. Clearing site data removes local registrations and sessions; demo accounts are recreated on the next visit.

## Storage model

- `proton-exam:v0.3:users`: local user records, including SHA-256 password digests.
- `proton-exam:v0.3:session`: current user identifier and session creation timestamp.

Passwords are hashed with the browser Web Crypto API before storage. This protects against casual plain-text exposure but does not make browser storage trustworthy or production-safe.

## Authorization rules in this prototype

- Self-registration always assigns the `student` role.
- Administrator and Teacher accounts are seeded demonstration identities.
- Role-aware UI is for prototyping only; it is not a security boundary.

## Production requirements

Before real users or sensitive information are supported, replace this local service with a backend API and database. Enforce roles on the server, use a password-hashing algorithm designed for passwords, implement secure session handling, email verification, password reset, rate limiting, audit events and automated security tests.
