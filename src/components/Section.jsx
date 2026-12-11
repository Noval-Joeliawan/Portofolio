import { useEffect, useRef, useState } from 'react'

export default function Section({ id, title, intro, children }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setShown(true); io.disconnect() }
    }, { rootMargin: '0px 0px -80px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <section id={id} ref={ref} className={`section reveal ${shown ? 'in' : ''}`}>
      <h2>{title}</h2>
      {intro && <p className="intro">{intro}</p>}
      {children}
    </section>
  )
}
