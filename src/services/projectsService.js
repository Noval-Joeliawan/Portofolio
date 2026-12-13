import { supabase, isSupabaseConfigured } from './supabase'

const TABLE = 'projects'

// Dipakai website publik: hanya yang dipublikasikan, urut display_order.
export async function listPublishedProjects() {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .eq('is_published', true)
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

// Dipakai dashboard: semua proyek.
export async function listAllProjects() {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function createProject(payload) {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  const { data, error } = await supabase.from(TABLE).insert(normalize(payload)).select().single()
  if (error) throw error
  return data
}

export async function updateProject(id, payload) {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  const { data, error } = await supabase
    .from(TABLE)
    .update({ ...normalize(payload), updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteProject(id) {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw error
}

// Samakan bentuk field sebelum dikirim ke DB.
function normalize(p) {
  return {
    title: p.title ?? '',
    description: p.description ?? '',
    image_url: p.image_url ?? null,
    tech: Array.isArray(p.tech) ? p.tech : [],
    demo_url: p.demo_url ?? null,
    source_url: p.source_url ?? null,
    display_order: Number(p.display_order) || 0,
    is_published: Boolean(p.is_published),
  }
}
