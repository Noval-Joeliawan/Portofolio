import { createClient } from '@supabase/supabase-js'

// Dibaca dari environment variables Vite. Lihat .env.example.
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// True ketika kedua kredensial sudah diisi. Dipakai hooks publik untuk memutuskan:
// - true  → ambil data dari Supabase (mode produksi).
// - false → fallback ke src/data.js (mode dev, sebelum Supabase dikonfigurasi).
export const isSupabaseConfigured = Boolean(url && anonKey)

// Client hanya dibuat bila terkonfigurasi, supaya website tetap berjalan
// tanpa crash saat .env masih kosong.
export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

// Konstanta bucket Supabase Storage.
export const BUCKETS = {
  profile: 'profile',
  projects: 'projects',
  certificates: 'certificates',
  documents: 'documents',
}
