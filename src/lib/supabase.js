// Supabase client for MedChain.
//
// The app stays fully functional without Supabase: when the env vars are
// absent we expose `isSupabaseConfigured = false` and the auth layer falls
// back to the original localStorage demo. Once you fill in `.env`, the same
// code path switches to the real backend — no other changes required to flip
// the auth layer on.

import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)

// `null` (not a throwing client) when unconfigured, so importing this module is
// always safe — callers gate on `isSupabaseConfigured` before using it.
export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null
