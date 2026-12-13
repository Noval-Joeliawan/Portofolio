import { useEffect, useState } from 'react'
import { isSupabaseConfigured } from '../services/supabase'
import { listPublishedProjects } from '../services/projectsService'
import { projects as staticProjects } from '../data'

const shape = (p) => ({
  id: p.id,
  title: p.title,
  description: p.description,
  image: p.image_url,
  tech: Array.isArray(p.tech) ? p.tech : [],
  demo: p.demo_url,
  source: p.source_url,
})

export function useProjects() {
  const configured = isSupabaseConfigured
  const [projects, setProjects] = useState(() => (configured ? [] : staticProjects.map(shape)))
  const [loading, setLoading] = useState(configured)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!configured) return
    let alive = true
    listPublishedProjects()
      .then((rows) => {
        if (!alive) return
        setProjects(rows.map(shape))
        setError(null)
      })
      .catch((e) => {
        if (!alive) return
        console.error('useProjects:', e.message)
        setError(e)
        setProjects(staticProjects.map(shape))
      })
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [configured])

  return { projects, loading, error }
}
