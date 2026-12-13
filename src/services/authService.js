import { supabase, isSupabaseConfigured } from './supabase'

export function isAuthReady() {
  return isSupabaseConfigured
}

export async function signIn(email, password) {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi. Isi .env terlebih dahulu.')
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signOut() {
  if (!isSupabaseConfigured) return
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function getSession() {
  if (!isSupabaseConfigured) return null
  const { data } = await supabase.auth.getSession()
  return data.session
}

export function onAuthChange(callback) {
  if (!isSupabaseConfigured) {
    callback(null)
    return () => {}
  }
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session))
  return () => data.subscription.unsubscribe()
}
