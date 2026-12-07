# Authentication (Version 1)

**Demo only. Not secure.** Users, password hashes and the session are stored in `localStorage`, which the visitor controls.
SHA-256 is not a password-hardening algorithm. Never use real credentials or real student records with this build.

- Roles: `admin`, `teacher`, `student`. Self-registration always creates a `student`.
- Seed accounts (local to the browser): `admin@proton.exam`, `teacher@proton.exam`, `student@proton.exam`.
- Public demo (`#/demo`): separate session in `sessionStorage`, separate data namespace, read-only administrator.
- Validation: email format, name required, password ≥ 8 characters, password confirmation, localized error messages.

## Production plan

Implement `AuthProvider` against a server (PHP or ASP.NET Core): server-side password hashing (Argon2id / bcrypt),
HTTP-only secure cookies or short-lived tokens, rate limiting, and server-side role checks. The UI already depends only
on the interface, so the swap is a single binding in `services/auth.ts`.
