import { useRef, useState } from 'react'
import { Glass } from 'glisse'
import { nav, profile } from '../data'
import useIndicator from './useIndicator'

const tips = {
  home: 'Kembali ke halaman utama.',
  about: 'Mengenal profil dan informasi tentang saya.',
  skills: 'Melihat kemampuan dan teknologi yang saya kuasai.',
  projects: 'Melihat proyek dan hasil karya saya.',
  certificates: 'Melihat sertifikat dan pencapaian saya.',
  contact: 'Menghubungi saya.',
}

export default function DesktopNav({ active, onSelect }) {
  const [hover, setHover] = useState(null)
  const [tip, setTip] = useState({ id: 'home', x: 0, y: 0, show: false, glide: false })
  const [x, setX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const drag = useRef({ down: false, moved: false })
  const header = useRef(null)
  const { list, solid, lens, bind, lifted, near, pressing } = useIndicator(active, { grow: 14 })

  const down = (e) => {
    if (e.button !== 0) return
    // Menggenggam indikator = menggeser indikator, bukan memindahkan seluruh navbar
    if (pressing.current) { drag.current = { down: false, moved: false }; return }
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

  // Tooltip: dirender di luar header agar backdrop-blur-nya memburamkan halaman, bukan hanya isi header
  const showTip = (e, id) => {
    if (e.pointerType && e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const bottom = header.current.getBoundingClientRect().bottom
    const half = 170 // setengah lebar maksimum tooltip, agar tidak keluar layar
    const cx = Math.min(Math.max(r.left + r.width / 2, half + 8), document.documentElement.clientWidth - half - 8)
    setHover(id)
    setTip((t) => ({ id, x: cx, y: bottom + 10, show: true, glide: t.show }))
  }
  const hideTip = () => { setHover(null); setTip((t) => ({ ...t, show: false })) }

  return (
    <>
      <header ref={header} className={`topbar ${dragging ? 'dragging' : ''}`}
        style={{ '--x': `${x}px` }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onPointerLeave={hideTip}
        onClickCapture={(e) => {
          if (drag.current.moved && e.detail) { e.preventDefault(); e.stopPropagation() }
        }}>
        <a className="logo" href="#home" onClick={() => onSelect('home')}>{profile.name}</a>
        <nav ref={list} aria-label="Utama" {...bind}
          className={`${hover && !lifted ? 'hovering' : ''} ${lifted ? 'lifted' : ''}`}
          onPointerLeave={hideTip}>
          <span ref={solid} className="indicator" aria-hidden="true" />
          {nav.map((item) => {
            const id = item.toLowerCase()
            return (
              <a key={id} data-id={id} href={`#${id}`}
                className={`${active === id ? 'active' : ''} ${hover === id ? 'hovered' : ''} ${near === id ? 'near' : ''}`}
                aria-current={active === id ? 'location' : undefined}
                aria-describedby={tip.show && tip.id === id ? 'nav-tip' : undefined}
                onPointerEnter={(e) => showTip(e, id)}
                onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) showTip(e, id) }}
                onBlur={hideTip}
                onClick={() => onSelect(id)}>
                <span className="label">{item}</span>
              </a>
            )
          })}
          <Glass ref={lens} variant="clear" data-theme="dark" className="lens" aria-hidden="true" />
        </nav>
      </header>
      <div id="nav-tip" role="tooltip" style={{ left: tip.x, top: tip.y }}
        className={`tip ${tip.show && !lifted && !dragging ? 'show' : ''} ${tip.glide ? 'glide' : ''}`}>
        {tips[tip.id]}
      </div>
    </>
  )
}
