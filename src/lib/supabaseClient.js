import { createClient } from '@supabase/supabase-js'

// The ONE connection to Supabase, shared by the whole app.
// It uses only the public anon key. Never put a secret (admin) key here.
// The values come from .env locally and from the Netlify site settings online.
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// True when both settings are filled in.
export const isSupabaseConfigured = Boolean(url && anonKey)

if (!isSupabaseConfigured) {
  console.error(
    'Supabase is not set up: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set (in .env locally, or in the Netlify site settings).',
  )
}

// null when the settings are missing, so the app can show a clear message instead of crashing.
export const supabase = isSupabaseConfigured ? createClient(url, anonKey) : null
