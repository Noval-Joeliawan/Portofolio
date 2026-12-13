import { useRef, useState } from 'react'
import { nav } from '../data'
import { profile as staticProfile } from '../data'
import { useProfile } from '../hooks/useProfile'
import useIndicator from './useIndicator'

export default function DesktopNav({ active, onSelect }) {
  const { profile } = useProfile()
  const p = profile ?? staticProfile
  const [hover, setHover] = useState(null) // { id, pull }
  const [x, setX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const drag = useRef({ down: false, moved: false })
  const [list, box] = useIndicator(hover?.id ?? active)

  const down = (e) => {
    if (e.button !== 0) return
    // mulai dari posisi yang terlihat (CSS membatasi agar tetap di layar)
    const r = e.currentTarget.getBoundingClientRect()
    const from = r.left + r.width / 2 - document.documentElement.clientWidth / 2
    drag.current = { down: true, moved: false, start: e.clientX, from }
  }
  const move = (e) => {
    const d = drag.current
    if (!d.down) return
    if (!(e.buttons & 1)) return up()
    const delta = e.clientX - d.start
    if (!d.moved && Math.abs(delta) < 6) return
    if (!d.moved) e.currentTarget.setPointerCapture(e.pointerId)
    d.moved = true
    setDragging(true)
    setX(d.from + delta)
  }
  const up = () => { drag.current.down = false; setDragging(false) }

  // Efek magnetik: indikator sedikit tertarik ke arah kursor
  const magnet = (e, id) => {
    const r = e.currentTarget.getBoundingClientRect()
    setHover({ id, pull: (e.clientX - r.left - r.width / 2) * 0.18 })
  }

  return (
    <header className={`topbar ${dragging ? 'dragging' : ''}`}
      style={{ '--x': `${x}px` }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onPointerLeave={() => setHover(null)}
      onClickCapture={(e) => {
        if (drag.current.moved && e.detail) { e.preventDefault(); e.stopPropagation() }
      }}>
      <a className="logo" href="#home" onClick={() => onSelect('home')}>{p.name}</a>
      <nav ref={list} aria-label="Utama" className={hover ? 'hovering' : ''}>
        <span className="indicator" aria-hidden="true"
          style={{ width: box.width, transform: `translateX(${box.x + (hover?.pull ?? 0)}px)` }} />
        {nav.map((item) => {
          const id = item.toLowerCase()
          return (
            <a key={id} data-id={id} href={`#${id}`} className={`${active === id ? 'active' : ''} ${hover?.id === id ? 'hovered' : ''}`}
              aria-current={active === id ? 'location' : undefined}
              onPointerMove={(e) => magnet(e, id)} onClick={() => onSelect(id)}>
              <span className="label">{item}</span>
            </a>
          )
        })}
      </nav>
    </header>
  )
}
