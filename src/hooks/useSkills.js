import { useEffect, useState } from 'react'
import { isSupabaseConfigured } from '../services/supabase'
import { listAllSkills } from '../services/skillsService'
import { skills as staticSkills } from '../data'

// Kelompokkan baris DB menjadi { category: [{ name, icon }] }.
const group = (rows) => {
  const map = {}
  rows.forEach((r) => {
    if (!map[r.category]) map[r.category] = []
    map[r.category].push({ name: r.name, icon: r.icon })
  })
  return map
}

// Ubah data.js lama { category: [string] } → bentuk yang sama.
const staticGrouped = Object.fromEntries(
  Object.entries(staticSkills).map(([cat, list]) => [
    cat,
    list.map((name) => ({ name, icon: null })),
  ])
)

export function useSkills() {
  const configured = isSupabaseConfigured
  const [skills, setSkills] = useState(() => (configured ? {} : staticGrouped))
  const [loading, setLoading] = useState(configured)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!configured) return
    let alive = true
    listAllSkills()
      .then((rows) => {
        if (!alive) return
        setSkills(group(rows))
        setError(null)
      })
      .catch((e) => {
        if (!alive) return
        console.error('useSkills:', e.message)
        setError(e)
        setSkills(staticGrouped)
      })
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [configured])

  return { skills, loading, error }
}
