# Changelog

## 2026-12-13
- Initial project setup: Vite 5, React 18, Tailwind 3, React Router, Lucide, Leaflet, supabase-js.
- Landing page, routes and responsive dashboard layout.
- Database: initial migration (localities, profiles, reports, bins, schedules, announcements, notifications), RLS policies, notification triggers, `report-photos` storage bucket.
- Supabase client uses `VITE_SUPABASE_PUBLISHABLE_KEY`; Supabase CLI added as dev dependency; project linked; initial migration pushed.
- Authentication: register (citizen only), login, logout, role-based protected routes, profile-load error state.
