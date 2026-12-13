import { supabase, isSupabaseConfigured } from './supabase'

const TABLE = 'site_settings'

// Ambil semua setting sebagai map { key: value }.
export async function getAllSettings() {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  const { data, error } = await supabase.from(TABLE).select('setting_key, setting_value')
  if (error) throw error
  const map = {}
  data.forEach((row) => (map[row.setting_key] = row.setting_value))
  return map
}

export async function upsertSetting(key, value) {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  const { data, error } = await supabase
    .from(TABLE)
    .upsert(
      { setting_key: key, setting_value: value, updated_at: new Date().toISOString() },
      { onConflict: 'setting_key' }
    )
    .select()
    .single()
  if (error) throw error
  return data
}

// Simpan beberapa setting sekaligus (dipakai halaman Pengaturan Website).
export async function upsertSettings(entries) {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  const rows = Object.entries(entries).map(([key, value]) => ({
    setting_key: key,
    setting_value: value,
    updated_at: new Date().toISOString(),
  }))
  const { data, error } = await supabase
    .from(TABLE)
    .upsert(rows, { onConflict: 'setting_key' })
    .select('setting_key, setting_value')
  if (error) throw error
  const map = {}
  data.forEach((row) => (map[row.setting_key] = row.setting_value))
  return map
}
