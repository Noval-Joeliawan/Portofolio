import { supabase, isSupabaseConfigured } from './supabase'

const TABLE = 'certificates'

export async function listPublishedCertificates() {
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

export async function listAllCertificates() {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function createCertificate(payload) {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  const { data, error } = await supabase.from(TABLE).insert(normalize(payload)).select().single()
  if (error) throw error
  return data
}

export async function updateCertificate(id, payload) {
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

export async function deleteCertificate(id) {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  const { error } = await supabase.from(TABLE).delete().eq('id', id)
  if (error) throw error
}

function normalize(p) {
  return {
    title: p.title ?? '',
    issuer: p.issuer ?? '',
    issue_date: p.issue_date ?? null,
    image_url: p.image_url ?? null,
    credential_id: p.credential_id ?? null,
    credential_url: p.credential_url ?? null,
    display_order: Number(p.display_order) || 0,
    is_published: Boolean(p.is_published),
  }
}
