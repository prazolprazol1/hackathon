import { createClient } from '@supabase/supabase-js'

// Only public values belong here. The publishable (anon) key is safe in the browser because RLS protects data.
// NEVER use the service_role / secret key in frontend code.
const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const isSupabaseConfigured = Boolean(url && publishableKey)

if (!isSupabaseConfigured) {
  console.warn('Supabase is not configured: set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local, then restart `npm run dev`.')
}

// Client is null until .env.local is filled in; pages show a setup message instead of crashing.
export const supabase = isSupabaseConfigured ? createClient(url, publishableKey) : null
