import { supabase, isSupabaseConfigured } from './supabase'

// Profil disimpan sebagai satu baris singleton (lihat setup.sql).
export const PROFILE_ID = '00000000-0000-0000-0000-000000000001'

export async function getProfile() {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', PROFILE_ID)
    .maybeSingle()
  if (error) throw error
  return data
}

// Sebagian field saja yang diubah; field lain tetap.
export async function updateProfile(payload) {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  const { data, error } = await supabase
    .from('profiles')
    .update({
      name: payload.name,
      description: payload.description,
      about: payload.about,
      profile_image: payload.profile_image,
      cv_url: payload.cv_url,
      email: payload.email,
      github_url: payload.github_url,
      linkedin_url: payload.linkedin_url,
      updated_at: new Date().toISOString(),
    })
    .eq('id', PROFILE_ID)
    .select()
    .single()
  if (error) throw error
  return data
}
