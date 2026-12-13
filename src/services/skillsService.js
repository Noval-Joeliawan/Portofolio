import { supabase, isSupabaseConfigured } from './supabase'

const TABLE = 'skills'

// Skills tidak punya is_published — semua tampil ke publik.
export async function listAllSkills() {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('category', { ascending: true })
    .order('display_order', { ascending: true })
  if (error) throw error
  return data
}

export async function createSkill(payload) {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  const { data, error } = await supabase.from(TABLE).insert(normalize(payload)).select().single()
  if (error) throw error
  return data
}

export async function updateSkill(id, payload) {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  const { data, error } = await supabase
    .from(TABLE)
    .update(normalize(payload))
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteSkill(id) {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw error
}

function normalize(p) {
  return {
    name: p.name ?? '',
    category: p.category ?? 'Lainnya',
    icon: p.icon || null,
    display_order: Number(p.display_order) || 0,
  }
}
