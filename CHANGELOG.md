# Changelog

## 2026-12-13
- Initial project setup: Vite 5, React 18, Tailwind 3, React Router, Lucide, Leaflet, supabase-js.
- Landing page, routes and responsive dashboard layout.
- Database: initial migration (localities, profiles, reports, bins, schedules, announcements, notifications), RLS policies, notification triggers, `report-photos` storage bucket.
- Supabase client uses `VITE_SUPABASE_PUBLISHABLE_KEY`; Supabase CLI added as dev dependency; project linked; initial migration pushed.
- Authentication: register (citizen only), login, logout, role-based protected routes, profile-load error state.
- Citizen features: overview, report submission with optional photo/coordinates, My Reports (live), schedules, dustbin map, notifications with unread badge. Shared `lib/format.js`, Badge, EmptyState, PageHeader, BinMap.
- Administrator features: overview stats, report management, schedule management, dustbin management, announcements. Shared Modal + useLocalities.
- Stage 6: `waste-assistant` Edge Function (Gemini, structured JSON output, auth + input validation) and CHAKACHAK AI page.
- Fix: AI assistant timed out (thinking model >25s). Now uses gemini-flash-lite-latest with fallback, 45s timeout, clearer error logging.
- Hosting: Vercel deployment cancelled by user; demo runs on localhost.
- Landing page redesign (Apple HIG-inspired), public_stats() RPC migration, dev-only one-click demo logins.
