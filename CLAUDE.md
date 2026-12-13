# CHAKACHAK — project instructions

Community waste-management coordination platform for Nepal. Tagline: "Cleaner Streets. Smarter Communities."
Hackathon (AI for Climate Change), solo beginner developer. It coordinates citizens and admins; it does NOT collect waste, dispatch vehicles or track trucks.

## Stack
React 18 + Vite 5 (JavaScript) · Tailwind 3 · lucide-react · react-router-dom 6 · Leaflet + react-leaflet 4 (OSM tiles)
Supabase: Postgres, Auth, RLS, Realtime, Storage · Gemini via Supabase Edge Function · Vercel hosting.
Versions are pinned to work on the local Node 19 — don't upgrade to Vite 6+/Tailwind 4/React 19 without upgrading Node.

## Layout
- `src/App.jsx` — all routes + nav definitions. `/` landing, `/login`, `/register`, `/app/*` citizen, `/admin/*` admin.
- `src/components/DashboardLayout.jsx` — shared sidebar/mobile drawer shell.
- `src/lib/demo.js` — dev-only demo logins (VITE_DEMO_*), never in production builds.
- `src/lib/supabase.js` — single Supabase client (null if env missing → show setup message).
- `src/index.css` — shared classes: `btn-primary`, `btn-secondary`, `btn-danger`, `input`, `label`, `card`, `page-title`.
- `supabase/migrations/` — SQL migrations (source of truth for schema/RLS).
- `supabase/functions/` — Edge Functions (Gemini).

## Conventions
- Brand colours: `brand-*` (deep green) in tailwind.config.js; red only for warnings/errors.
- Every page needs loading, empty and error states. No fake data, stats, AI answers or verified-looking bin locations (`bins.is_sample`).
- Enum values are snake_case in DB (`under_review`); format labels in the UI.
- Keep it simple: no new frameworks, no state libraries.

## Security rules
- Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in frontend env. Never the service_role key, never the Gemini key.
- Never commit `.env.local` or secrets. Gemini key lives in Supabase secrets (`GEMINI_API_KEY`).
- Role is set only server-side: signup trigger always makes `citizen`; admin is promoted via SQL editor. Column grants stop users editing `profiles.role`.
- RLS enabled on all tables; role checks use `public.is_admin()` (SECURITY DEFINER, avoids recursion). Never disable RLS to fix a bug.
- Notifications are created only by DB triggers (report status change, schedule insert/update/cancel, announcement insert).
