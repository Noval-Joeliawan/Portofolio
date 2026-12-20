import { useEffect, useRef, useState } from 'react'
import { nav } from '../data'

export default function useActiveSection() {
  const [active, setActive] = useState('home')
  const locked = useRef(false) // true selama scroll hasil klik menu
  const timer = useRef(0)

  const unlockSoon = (delay) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => { locked.current = false }, delay)
  }
  const select = (id) => {
    setActive(id)
    locked.current = true
    unlockSoon(400)
  }

  useEffect(() => {
    let current = 'home'
    let atBottom = false
    const apply = () => { if (!locked.current) setActive(atBottom ? 'contact' : current) }
    const sections = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) current = e.target.id })
      apply()
    }, { rootMargin: '-40% 0px -59% 0px' })
    nav.forEach((n) => sections.observe(document.getElementById(n.toLowerCase())))
    // Contact pendek di layar tinggi, jadi footer menandai ujung halaman
    const footer = new IntersectionObserver(([e]) => {
      atBottom = e.intersectionRatio > 0.9
      apply()
    }, { threshold: [0, 0.95] })
    footer.observe(document.querySelector('.footer'))

    const onScroll = () => { if (locked.current) unlockSoon(180) }
    const interrupt = () => { locked.current = false }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', interrupt, { passive: true })
    window.addEventListener('touchmove', interrupt, { passive: true })
    return () => {
      sections.disconnect()
      footer.disconnect()
      clearTimeout(timer.current)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', interrupt)
      window.removeEventListener('touchmove', interrupt)
    }
  }, [])

  return [active, select]
}
