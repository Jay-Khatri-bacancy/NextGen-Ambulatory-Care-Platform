# Greenway Health Portal (Next.js + Supabase)

Healthcare portal built with Next.js and Supabase for patient workflows, appointments, prescriptions, claims, referrals, and reporting.

## Repository
- GitHub: `https://github.com/Jay-Khatri-bacancy/NextGen-Ambulatory-Care-Platform`
- Default branch: `main`

## Tech Stack
- Next.js 16 (App Router + TypeScript)
- Tailwind CSS v4
- Supabase (Auth + PostgreSQL)
- Vercel-ready configuration

## Features Covered
- Phase 1: authentication, dashboard, patients, appointments
- Phase 2: prescriptions, lab results, claims, referrals, inventory, documents, reports

## Local Development
```powershell
cd D:\laragon\www\greenway-health-portal
nvm use 22.22.1
npm install
npm run dev
```

App URL: `http://localhost:3000`

## Environment Variables
1. Copy `.env.example` to `.env.local`.
2. Set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Supabase Setup
1. Open Supabase Dashboard -> SQL Editor.
2. Run [supabase/seed.sql](./supabase/seed.sql).
3. For local testing, disable **Confirm email** under Authentication -> Providers -> Email.
4. Create a user from `/auth/login` and sign in.

## Notes
- Re-run `seed.sql` after schema updates to ensure missing tables/policies are created.
- Seed is idempotent via `create table if not exists` and `on conflict do nothing`.
