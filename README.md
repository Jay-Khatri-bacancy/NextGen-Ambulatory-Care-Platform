# Greenway Health Portal (Next.js + Supabase)

Project path: `C:\Windows\System32\greenway-health-portal`

## Stack
- Next.js 16 (App Router + TypeScript)
- Tailwind CSS v4
- Supabase (Auth + PostgreSQL)
- Ready for Vercel deployment

## Phase coverage
- Phase 1: auth, patients, appointments, dashboard
- Phase 2: prescriptions, lab results, claims, referrals, inventory, documents, reports
- Advanced blueprint command-center UI on home + portal + login

## Run locally
```powershell
cd C:\Windows\System32\greenway-health-portal
nvm use 22.22.1
npm install
npm run dev
```

Open: `http://localhost:3000`

## Supabase setup
1. Put values in `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
2. Supabase Dashboard -> SQL Editor -> run full file [supabase/seed.sql](./supabase/seed.sql).
3. Authentication -> Providers -> Email -> disable `Confirm email` for easier testing.
4. Create account from `/auth/login` and sign in.

## Important
- After phase-2 changes, run `seed.sql` again so new tables/policies are created.
- Existing data remains safe because seed uses `create table if not exists` + `on conflict do nothing`.
