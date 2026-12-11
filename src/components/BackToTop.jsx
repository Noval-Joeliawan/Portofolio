import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import '../styles/backtotop.css'

export default function BackToTop() {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const onScroll = () => setShown(window.scrollY > 400)
    onScroll() // hitung kondisi awal
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const toTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <div className={`backtotop ${shown ? 'show' : ''}`}>
      <button onClick={toTop} aria-label="Kembali ke atas" title="Kembali ke atas"
        aria-hidden={!shown} tabIndex={shown ? 0 : -1}>
        <ArrowUp size={22} />
      </button>
    </div>
  )
}
