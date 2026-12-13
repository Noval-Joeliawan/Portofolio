import { useEffect, useState } from 'react'
import { isSupabaseConfigured } from '../services/supabase'
import { listPublishedCertificates } from '../services/certificatesService'
import { certificates as staticCertificates } from '../data'

const shape = (c) => ({
  id: c.id,
  title: c.title,
  issuer: c.issuer,
  date: c.issue_date,
  image: c.image_url,
  credentialId: c.credential_id,
  credentialUrl: c.credential_url,
})

export function useCertificates() {
  const configured = isSupabaseConfigured
  const [certificates, setCertificates] = useState(() =>
    configured ? [] : staticCertificates.map(shape)
  )
  const [loading, setLoading] = useState(configured)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!configured) return
    let alive = true
    listPublishedCertificates()
      .then((rows) => {
        if (!alive) return
        setCertificates(rows.map(shape))
        setError(null)
      })
      .catch((e) => {
        if (!alive) return
        console.error('useCertificates:', e.message)
        setError(e)
        setCertificates(staticCertificates.map(shape))
      })
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [configured])

  return { certificates, loading, error }
}
