import { useEffect, useRef } from 'react'
import '../styles/background.css'

// [posisi vertikal, amplitudo, kecepatan, warna RGB, kedalaman parallax]
const ribbons = [
  [0.28, 90, 0.00022, '150,150,150', 30],
  [0.62, 120, -0.00016, '105,105,105', 55],
  [0.82, 70, 0.0003, '230,230,230', 80],
]

const REST_POS = { x: 0.7, y: 0.35 }

export default function Background() {
  const canvas = useRef(null)

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const ctx = el.getContext('2d')
    if (!ctx) return

    let w = 0

    const drawStatic = () => {
      const mobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches
      const nextW = el.clientWidth
      const nextH = el.clientHeight
      if (!nextW || !nextH) return
      if (mobile && w === nextW) return // abaikan perubahan tinggi address bar mobile

      const dpr = mobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
      w = nextW
      const h = nextH
      el.width = w * dpr
      el.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const px = (REST_POS.x - 0.5) * (mobile ? 0.4 : 1)
      const py = (REST_POS.y - 0.5) * (mobile ? 0.4 : 1)

      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'

      const gx = REST_POS.x * w
      const gy = REST_POS.y * h
      const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, mobile ? 220 : 380)
      glow.addColorStop(0, 'rgba(255,255,255,.09)')
      glow.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, w, h)

      ribbons.slice(0, mobile ? 2 : 3).forEach(([level, amp, , rgb, depth], i) => {
        const strands = mobile ? 5 : 9
        for (let s = 0; s < strands; s++) {
          ctx.beginPath()
          for (let x = -40; x <= w + 40; x += 24) {
            const y = h * level + py * depth
              + Math.sin((x + px * depth) * 0.0042 + i * 2 + s * 0.13) * amp * (mobile ? 0.6 : 1)
              + Math.sin(x * 0.0017 + s * 0.3) * amp * 0.5 + s * 6
            ctx.lineTo(x, y)
          }
          ctx.strokeStyle = `rgba(${rgb},${0.32 * (1 - s / strands)})`
          ctx.lineWidth = s === 0 ? 2 : 1
          ctx.stroke()
        }
      })
    }

    drawStatic()
    window.addEventListener('resize', drawStatic)
    return () => {
      window.removeEventListener('resize', drawStatic)
    }
  }, [])

  return (
    <div className="background" aria-hidden="true">
      <canvas ref={canvas} />
      {[1, 2, 3].map((n) => <span className={`drop drop-${n}`} key={n}><i /></span>)}
    </div>
  )
}
