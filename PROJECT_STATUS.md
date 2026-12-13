# Project status

**Current stage:** Complete for demo. Vercel hosting cancelled by user (2026-12-13) — app is presented on localhost (`npm run dev`). Code is on GitHub main.

## Completed
- Stage 1: Vite/React/Tailwind foundation, landing page, routing, responsive dashboard shell.
- Stage 2: Supabase project "cleanloop" linked via CLI (`npx supabase ... --remote`); migration applied. Automated RLS test passed: anon blocked; signup always creates `citizen` (metadata role ignored); self-escalation blocked; citizen can insert report (ref `CHK-YYYY-NNNNN`) but not change status, insert bins/schedules/notifications. Email confirmation disabled in Supabase Auth for demo.
- Stage 3 (code): AuthContext, Login, Register (name/email/password/locality), ProtectedRoute with role redirect, logout, landing shows "Open dashboard" when signed in. Build passes.

- Stage 3 verified in browser by user (admin + citizen login both work).
- Stage 4 (code): citizen Overview, Report Issue (photo upload to private bucket, geolocation, ref number), My Reports (realtime), Schedules (own locality via RLS), Dustbin Locator (Leaflet CircleMarkers, sample-data label, list + locality filter), Notifications (mark read / all, realtime), unread badge in sidebar. Queries validated against live API.
- Stage 4 verified in browser by user (report CHK-2026-00001 submitted).
- Stage 5 (code): admin Overview (live counts), Manage Reports (search + filters, detail modal with signed photo URL, OSM link, status + note → trigger notifies citizen, realtime list), Schedules (publish/edit/cancel, upcoming/past), Dustbins (CRUD, click-map to pick coords, sample flag), Announcements (publish to all/one locality, delete cascades notifications).
- Stage 5 verified by user: full report → status → notification, schedule, dustbin, announcement flow works.
- Stage 6: `supabase/functions/waste-assistant` deployed (`npx supabase functions deploy waste-assistant --use-api --no-verify-jwt --yes`, needs user approval). Verifies user via /auth/v1/user; rejects unauthenticated (401 tested). Secret `GEMINI_API_KEY` set by user in dashboard; optional `GEMINI_MODEL` (default `gemini-flash-lite-latest`, falls back to `gemini-flash-latest` on 404). Logs: `npx supabase logs --remote --service functions --since 1h --output-format text`. Citizen page /app/assistant. Verified working by user in browser.
- Landing page redesigned (Apple HIG / Liquid Glass style: glass nav only, system font, #1D1D1F/#6E6E73/#F5F5F7, emerald-700 accents). Copy kept truthful — no CV triage / route dispatch / CO2e claims, which the app does not do. Live stats via `public_stats()` RPC (aggregate counts only). Dev-only one-click demo login (`src/lib/demo.js`, `VITE_DEMO_*` in .env.local, stripped from production builds).

## Incomplete
- Stage 5 admin pages · Stage 6 Gemini · Stage 7 E2E test · Stage 8 Vercel.

## Known bugs / notes
- Node v19.3.0: browser app fine; Node scripts using supabase-js need `realtime: { transport: class {} }` (no native WebSocket). Upgrade to Node 22 LTS recommended before deploy work.
- GitHub remote `origin` = https://github.com/prazolprazol1/hackathon (team repo, owned by prazolprazol1; user is collaborator). Merged into main keeping team README + prototype zips (user decision: README unchanged). gh CLI not installed (Homebrew builds from source on macOS 12; binary download blocked) — user's classic token is stored in macOS keychain, so `git push` works from Claude. Teammates also upload to main (zip files) — always `git fetch` + merge before pushing.

## How to run SQL on the remote DB
`npx supabase db query --remote "<sql>"` (mutations need `--yes` and the user's approval).
Promote admin: `update public.profiles set role='admin' where id=(select id from auth.users where email='<email>');`

## Accounts
- Admin: the user's own account (promoted 2026-12-13). Citizen demo account: created by user (separate email).

## Missing credentials / manual actions


## Demo day (localhost)
Needs internet (Supabase, map tiles, Gemini). `cd ~/Desktop/cleanloop && npm run dev` → http://localhost:5173.
Use two windows (normal = admin, private = citizen). Order: citizen report → admin status+note → citizen live update + notification → admin schedule/dustbin/announcement → citizen sees them → AI assistant.

- Pending: migration `20261213120000_public_stats.sql` not yet pushed (needs user approval). Until then the landing stats show '—'.
