import { useEffect, useState } from 'react'
import { isSupabaseConfigured } from '../services/supabase'
import { getProfile } from '../services/profileService'
import { profile as staticProfile } from '../data'

// Cache promise tingkat modul: banyak komponen memakai profile (Hero, About,
// Contact, Footer, Socials, Navbar) — cukup satu request ke Supabase.
let _promise = null
function loadProfile() {
  if (!_promise) {
    _promise = getProfile()
      .catch((e) => {
        _promise = null // reset agar bisa dicoba ulang nanti
        throw e
      })
  }
  return _promise
}

// Samakan bentuk DB → bentuk lama data.js supaya sections tidak perlu banyak berubah.
const shape = (p) =>
  p
    ? {
        id: p.id,
        name: p.name,
        photo: p.profile_image,
        cv: p.cv_url,
        github: p.github_url,
        linkedin: p.linkedin_url,
        email: p.email,
        description: p.description,
        about: p.about,
      }
    : null

export function useProfile() {
  const configured = isSupabaseConfigured
  const [profile, setProfile] = useState(() => (configured ? null : shape(staticProfile)))
  const [loading, setLoading] = useState(configured)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!configured) return
    let alive = true
    loadProfile()
      .then((p) => {
        if (!alive) return
        setProfile(shape(p) || shape(staticProfile))
        setError(null)
      })
      .catch((e) => {
        if (!alive) return
        console.error('useProfile:', e.message)
        setError(e)
        // Jangan biarkan situs kosong saat request gagal — pakai data statis
        // sebagai cadangan, error tetap tersedia untuk ditampilkan.
        setProfile(shape(staticProfile))
      })
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [configured])

  return { profile, loading, error }
}
