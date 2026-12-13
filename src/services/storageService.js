import { supabase, isSupabaseConfigured } from './supabase'

// Batas default per jenis bucket.
const LIMITS = {
  image: { types: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], maxSize: 5 * 1024 * 1024, label: 'JPG/PNG/WEBP/GIF, maks 5MB' },
  document: { types: ['application/pdf'], maxSize: 10 * 1024 * 1024, label: 'PDF, maks 10MB' },
}

// Validasi file sebelum upload. Lempar Error bila tidak valid.
export function validateFile(file, kind = 'image') {
  const limit = LIMITS[kind] || LIMITS.image
  if (!file) throw new Error('File belum dipilih.')
  if (!limit.types.includes(file.type)) {
    throw new Error(`Tipe file tidak didukung. Gunakan ${limit.label}.`)
  }
  if (file.size > limit.maxSize) {
    throw new Error(`Ukuran file terlalu besar. Maks ${Math.round(limit.maxSize / 1024 / 1024)}MB.`)
  }
}

// Nama path unik supaya tidak menimpa file lama secara tidak sengaja.
function buildPath(file) {
  const safe = file.name
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
  const ext = safe.match(/\.[a-z0-9]+$/)?.[0] || ''
  const base = safe.replace(ext, '').slice(0, 40) || 'file'
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${base}${ext}`
}

// Upload file ke bucket. Mengembalikan { path, publicUrl }.
export async function uploadFile(bucket, file, kind = 'image') {
  if (!isSupabaseConfigured) throw new Error('Supabase belum dikonfigurasi.')
  validateFile(file, kind)
  const path = buildPath(file)
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  })
  if (error) throw error
  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return { path, publicUrl: data.publicUrl }
}

// Hapus satu file berdasarkan path-nya. Tidak throw bila file sudah tidak ada.
export async function deleteFile(bucket, path) {
  if (!isSupabaseConfigured) return
  if (!path) return
  const { error } = await supabase.storage.from(bucket).remove([path])
  if (error && !/not.*found/i.test(error.message)) throw error
}

// Ekstrak path storage dari public URL (untuk menghapus file lama saat ganti).
// Format: .../storage/v1/object/public/<bucket>/<path>
export function pathFromPublicUrl(url) {
  if (!url || typeof url !== 'string') return null
  if (!url.includes('/storage/v1/object/public/')) return null
  const after = url.split('/storage/v1/object/public/')[1]
  const slash = after.indexOf('/')
  if (slash < 0) return null
  return { bucket: after.slice(0, slash), path: decodeURIComponent(after.slice(slash + 1)) }
}

// Hapus file lama dari URL publik bila berasal dari Supabase Storage.
// Aman dipanggil dengan URL lokal (mis. '/Assets/foto.jpeg') — diabaikan.
export async function deleteByUrl(url) {
  const info = pathFromPublicUrl(url)
  if (!info) return
  await deleteFile(info.bucket, info.path)
}
