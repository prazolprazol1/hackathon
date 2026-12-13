# Project status

**Current stage:** Stage 3 — admin promoted; waiting for citizen demo account + browser test.

## Completed
- Stage 1: Vite/React/Tailwind foundation, landing page, routing, responsive dashboard shell.
- Stage 2: Supabase project "cleanloop" linked via CLI (`npx supabase ... --remote`); migration applied. Automated RLS test passed: anon blocked; signup always creates `citizen` (metadata role ignored); self-escalation blocked; citizen can insert report (ref `CHK-YYYY-NNNNN`) but not change status, insert bins/schedules/notifications. Email confirmation disabled in Supabase Auth for demo.
- Stage 3 (code): AuthContext, Login, Register (name/email/password/locality), ProtectedRoute with role redirect, logout, landing shows "Open dashboard" when signed in. Build passes.

## Incomplete
- Stage 3: browser test of admin login; create a separate citizen demo account.
- Stage 4 citizen pages · Stage 5 admin pages · Stage 6 Gemini · Stage 7 E2E test · Stage 8 Vercel.

## Known bugs / notes
- Node v19.3.0: browser app fine; Node scripts using supabase-js need `realtime: { transport: class {} }` (no native WebSocket). Upgrade to Node 22 LTS recommended before deploy work.
- No GitHub remote connected yet.

## How to run SQL on the remote DB
`npx supabase db query --remote "<sql>"` (mutations need `--yes` and the user's approval).
Promote admin: `update public.profiles set role='admin' where id=(select id from auth.users where email='<email>');`

## Accounts
- Admin: the user's own account (promoted 2026-12-13). Citizen demo account: not created yet.

## Missing credentials / manual actions
- GitHub repository URL. · Gemini API key (Stage 6, Supabase secret `GEMINI_API_KEY`).
