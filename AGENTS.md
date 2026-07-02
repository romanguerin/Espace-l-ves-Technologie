# AGENTS.md

## Cursor Cloud specific instructions

### Overview
This repo is **Espace Élèves Technologie**, an educational platform for collège technology classes.
The only runnable service is the **Next.js 14 frontend** in `frontend/`. The `backend/` directory
holds Firebase config/rules only (Firestore/Storage/Auth) — there is no local backend process to run.
Standard scripts live in `frontend/package.json` (`dev`, `build`, `start`, `lint`); the README documents
the quickstart.

### Demo mode (no secrets required)
The app runs fully in **demo mode** without any Firebase credentials. Demo mode is active when
`NEXT_PUBLIC_FIREBASE_API_KEY` is unset or equal to `demo` (see `frontend/src/lib/demo-data.ts`).
In demo mode the app uses in-memory demo data, so student login and work submission work end-to-end
without a real Firebase project.

- Class code: `TECHNO-5A-2026` (then pick a student name)
- Admin code: `admin-demo` at `/admin`

### Gotcha: do NOT `cp .env.example .env.local`
`frontend/.env.example` is a **Markdown document**, not a plain dotenv file. It contains a production
example block with `NEXT_PUBLIC_FIREBASE_API_KEY=votre_api_key`, which dotenv will parse and which
disables demo mode (breaking the app without a real Firebase project). Instead, create
`frontend/.env.local` with just:

```
NEXT_PUBLIC_FIREBASE_API_KEY=demo
NEXT_PUBLIC_ADMIN_DEMO_KEY=admin-demo
```

The update script creates this file automatically if it is missing (it never overwrites an existing one).

### Running / testing
Run everything from `frontend/`:
- Dev server: `npm run dev` (http://localhost:3000)
- Lint: `npm run lint`
- Build: `npm run build`

Node 22 works fine with Next.js 14.2.x.
