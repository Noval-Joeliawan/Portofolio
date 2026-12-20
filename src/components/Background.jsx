import { useEffect, useRef } from 'react'
import '../styles/background.css'

// [posisi vertikal, amplitudo, kecepatan, warna RGB, kedalaman parallax]
const ribbons = [
  [0.28, 90, 0.00022, '150,150,150', 30],
  [0.62, 120, -0.00016, '105,105,105', 55],
  [0.82, 70, 0.0003, '230,230,230', 80],
]

export default function Background() {
  const root = useRef(null)
  const canvas = useRef(null)

  useEffect(() => {
    const ctx = canvas.current.getContext('2d')
    const mobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches
    // HP dan reduced motion: gambar sekali saja, tanpa loop
    const still = mobile || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mouse = { x: 0.7, y: 0.35 }
    const eased = { ...mouse }
    let w = 0, h = 0, frame = 0

    const draw = (time) => {
      eased.x += (mouse.x - eased.x) * 0.045
      eased.y += (mouse.y - eased.y) * 0.045
      const px = (eased.x - 0.5) * (mobile ? 0.4 : 1)
      const py = (eased.y - 0.5) * (mobile ? 0.4 : 1)
      root.current.style.setProperty('--px', px.toFixed(3))
      root.current.style.setProperty('--py', py.toFixed(3))
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'

      const gx = eased.x * w, gy = eased.y * h
      const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, mobile ? 220 : 380)
      glow.addColorStop(0, 'rgba(255,255,255,.09)')
      glow.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, w, h)

      ribbons.slice(0, mobile ? 2 : 3).forEach(([level, amp, speed, rgb, depth], i) => {
        const strands = mobile ? 5 : 9
        for (let s = 0; s < strands; s++) {
          ctx.beginPath()
          for (let x = -40; x <= w + 40; x += 24) {
            const t = time * speed
            const y = h * level + py * depth
              + Math.sin((x + px * depth) * 0.0042 + t * 3 + i * 2 + s * 0.13) * amp * (mobile ? 0.6 : 1)
              + Math.sin(x * 0.0017 - t * 2 + s * 0.3) * amp * 0.5 + s * 6
            ctx.lineTo(x, y)
          }
          ctx.strokeStyle = `rgba(${rgb},${0.32 * (1 - s / strands)})`
          ctx.lineWidth = s === 0 ? 2 : 1
          ctx.stroke()
        }
      })
    }
    const loop = (time) => {
      frame = requestAnimationFrame(loop)
      draw(time)
    }
    const resize = () => {
      if (mobile && w === canvas.current.clientWidth) return // abaikan address bar naik turun
      const dpr = mobile ? 1 : Math.min(window.devicePixelRatio, 1.5)
      w = canvas.current.clientWidth
      h = canvas.current.clientHeight
      canvas.current.width = w * dpr
      canvas.current.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (still) draw(0)
    }
    const move = (e) => {
      mouse.x = e.clientX / window.innerWidth
      mouse.y = e.clientY / window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)
    if (!still) {
      window.addEventListener('pointermove', move, { passive: true })
      frame = requestAnimationFrame(loop)
    }
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
    }
  }, [])

  return (
    <div className="background" ref={root} aria-hidden="true">
      <canvas ref={canvas} />
      {[1, 2, 3].map((n) => <span className={`drop drop-${n}`} key={n}><i /></span>)}
    </div>
  )
}
