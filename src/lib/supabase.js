import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)

// Client is null until .env.local is filled in; pages show a setup message instead of crashing.
export const supabase = isSupabaseConfigured ? createClient(url, anonKey) : null
