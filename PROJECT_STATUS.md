# Project status

**Current stage:** Stage 2 — waiting for Supabase project credentials.

## Completed
- Stage 1: Vite + React + Tailwind foundation, landing page, routing, responsive dashboard shell (citizen + admin nav), production build passes, dev server verified.
- Stage 2 (prepared): full SQL migration `supabase/migrations/20261213000000_initial_schema.sql` — tables, RLS, triggers for notifications, storage bucket, locality seed. Not yet run against a real database.

## Incomplete
- Stage 2: create Supabase project, run migration, add `.env.local`, test connectivity.
- Stage 3: auth (register/login/logout, role routing, admin promotion).
- Stage 4: citizen pages · Stage 5: admin pages · Stage 6: Gemini Edge Function + assistant · Stage 7: end-to-end test · Stage 8: Vercel deploy.

## Known bugs / notes
- Local Node is v19.3.0 (works with pinned versions; Node 20 LTS+ recommended later).
- No GitHub remote connected yet.

## Missing credentials / manual actions
- Supabase project URL + anon key → `.env.local`.
- GitHub repository URL (to add as remote).
- Gemini API key (Stage 6, stored as Supabase secret).
