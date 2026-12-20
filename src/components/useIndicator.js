import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

// Mesin indikator "liquid glass" untuk DesktopNav dan BottomNav.
//
// Dua lapisan berbagi posisi yang sama:
//  - solid : pill frosted bawaan (.indicator), berada DI BAWAH label (kondisi diam)
//  - lens  : kaca bening (komponen <Glass> dari Glisse), berada DI ATAS label (saat ditahan/diseret)
// Saat ditekan, solid memudar dan lens "terangkat" (membesar, keluar sedikit dari track).
// Posisi, lebar, dan angkat memakai spring sendiri; kecepatan menghasilkan squash & stretch.

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const lerp = (a, b, t) => a + (b - a) * t
const smooth = (t) => t * t * (3 - 2 * t)

// [kekakuan, redaman]; redaman < kritis => ada overshoot elastis
const SPRING = {
  settle: [300, 20], // menempel ke menu setelah dilepas / ganti section
  follow: [560, 36], // mengikuti pointer (sedikit "licin")
  morph: [320, 24],  // perubahan lebar
  lift: [420, 24],   // naik/turun saat ditahan
}
const TAP = 4        // px gerak sebelum dianggap drag (di bawah ini tetap klik biasa)
const OVERSHOOT = 22 // batas tarikan karet di ujung kiri/kanan (px)
const rubber = (over) => OVERSHOOT * (1 - 1 / (over / OVERSHOOT * 0.6 + 1))

function measure(list) {
  return [...list.querySelectorAll('[data-id]')].map((el) => ({
    id: el.dataset.id, left: el.offsetLeft, width: el.offsetWidth, center: el.offsetLeft + el.offsetWidth / 2,
  }))
}

function nearest(items, cx) {
  let best = 0
  items.forEach((it, i) => { if (Math.abs(it.center - cx) < Math.abs(items[best].center - cx)) best = i })
  return best
}

// Lebar menu yang "dilewati" diinterpolasi, supaya indikator berubah bentuk saat melintas
function widthAt(items, cx) {
  if (cx <= items[0].center) return items[0].width
  const last = items[items.length - 1]
  if (cx >= last.center) return last.width
  const i = items.findIndex((it, n) => cx >= it.center && cx < items[n + 1].center)
  const a = items[i], b = items[i + 1]
  return lerp(a.width, b.width, smooth((cx - a.center) / (b.center - a.center)))
}

/**
 * @param id    id menu yang sedang aktif (indikator menempel di sini saat diam)
 * @param grow  tambahan ukuran (px) saat lens terangkat
 * @returns list/solid/lens (ref), bind (props untuk <nav>), lifted, near, pressing (ref)
 */
export default function useIndicator(id, { grow = 14 } = {}) {
  const list = useRef(null)
  const solid = useRef(null)
  const lens = useRef(null)
  const pressing = useRef(false)
  const idRef = useRef(id)
  idRef.current = id
  const [lifted, setLifted] = useState(false)
  const [near, setNear] = useState(null)

  const E = useRef(null)
  if (!E.current) {
    E.current = {
      items: [], H: 1, LW: 0, LV: 0, ready: false, raf: 0, last: 0, press: null, suppress: false, nearIdx: -1,
      mode: 'rest', x: 0, vx: 0, w: 0, vw: 0, lift: 0, vlift: 0, tx: 0, tw: 0, tlift: 0,
      reduced: typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
    }
  }

  // Semua logika ada di satu closure yang dibuat sekali; refs menjaga data tetap segar.
  const api = useMemo(() => {
    const e = E.current

    const item = (key) => e.items.find((it) => it.id === key)

    const paint = () => {
      const S = solid.current, L = lens.current
      if (!S || !L) return
      const v = e.vx
      const k = e.reduced ? 0 : Math.min(Math.abs(v) / 3000, 0.34)    // regangan ikut kecepatan
      const sx = 1 + k, sy = 1 - k * 0.45                              // volume kira-kira tetap
      const origin = 50 - clamp(v / 1500, -1, 1) * 50                  // ekor tertinggal, kepala melar
      const skew = e.reduced ? 0 : clamp(-v / 500, -6, 6)
      const l = clamp(e.lift, 0, 1.25)
      const l1 = clamp(e.lift, 0, 1)

      S.style.width = `${e.w}px`
      S.style.opacity = clamp(1 - l1 * 1.8, 0, 1)
      S.style.transformOrigin = `${origin}% 50%`
      S.style.transform = `translate3d(${e.x}px,0,0) scale(${sx},${sy}) skewX(${skew}deg)`

      // lens: elemen selebar LW; ukuran visual = campuran lebar menu & lebar rata-rata lens (LV)
      const lensW = lerp(e.w + grow * l, e.LV, 0.5 * l1)
      const cx = e.x + e.w / 2
      L.style.opacity = clamp(l1 * 2.2, 0, 1)
      L.style.visibility = e.lift > 0.01 ? 'visible' : 'hidden'
      L.style.transformOrigin = `${origin}% 50%`
      L.style.transform = `translate3d(${cx - e.LW / 2}px,0,0) scale(${(lensW / e.LW) * sx},${(1 + (grow * l) / e.H) * sy}) skewX(${skew}deg)`
      L.style.setProperty('--shine', `${clamp(-v / 14, -40, 40)}%`)
      L.style.setProperty('--sheen', clamp(Math.abs(v) / 900, 0, 1).toFixed(3))
    }

    const resting = () =>
      Math.abs(e.x - e.tx) < 0.05 && Math.abs(e.vx) < 0.8 &&
      Math.abs(e.w - e.tw) < 0.05 && Math.abs(e.vw) < 0.8 &&
      Math.abs(e.lift - e.tlift) < 0.002 && Math.abs(e.vlift) < 0.02

    const spring = (pos, vel, goal, [k, c], dt) => {
      const nv = vel + (-k * (pos - goal) - c * vel) * dt
      return [pos + nv * dt, nv]
    }

    const tick = (now) => {
      const dt = Math.min((now - e.last) / 1000 || 0.016, 1 / 30)
      e.last = now
      const steps = Math.ceil(dt / (1 / 120))
      const h = dt / steps
      const kx = e.mode === 'drag' ? SPRING.follow : SPRING.settle
      for (let i = 0; i < steps; i++) {
        ;[e.x, e.vx] = spring(e.x, e.vx, e.tx, kx, h)
        ;[e.w, e.vw] = spring(e.w, e.vw, e.tw, SPRING.morph, h)
        ;[e.lift, e.vlift] = spring(e.lift, e.vlift, e.tlift, SPRING.lift, h)
      }
      if (e.mode !== 'press' && e.mode !== 'drag' && resting()) {
        e.x = e.tx; e.w = e.tw; e.lift = e.tlift; e.vx = e.vw = e.vlift = 0
        e.mode = 'rest'; e.raf = 0
        paint()
        return
      }
      paint()
      e.raf = requestAnimationFrame(tick)
    }

    const run = () => {
      if (e.raf) return
      e.last = performance.now()
      e.raf = requestAnimationFrame(tick)
    }

    const target = (it) => { e.tx = it.left; e.tw = it.width }

    const jump = () => { // tempatkan tanpa animasi
      const it = item(idRef.current)
      if (!it) return
      target(it)
      e.x = e.tx; e.w = e.tw
      e.vx = e.vw = e.vlift = 0
      paint()
    }

    // ---- interaksi ---------------------------------------------------------
    const aim = (clientX) => {
      const p = e.press
      const first = e.items[0], last = e.items[e.items.length - 1]
      let c = clientX - p.left - p.grab
      if (c < first.center) c = first.center - rubber(first.center - c)
      else if (c > last.center) c = last.center + rubber(c - last.center)
      const tw = widthAt(e.items, c)
      e.tw = tw
      e.tx = c - tw / 2
      const n = nearest(e.items, c)
      if (n !== e.nearIdx) { e.nearIdx = n; setNear(e.items[n].id) }
    }

    const onMove = (ev) => {
      const p = e.press
      if (!p || ev.pointerId !== p.pid) return
      if (!p.moved) {
        if (Math.hypot(ev.clientX - p.sx, ev.clientY - p.sy) < TAP) return
        p.moved = true
        e.mode = 'drag'
        try { list.current.setPointerCapture(p.pid) } catch { /* pointer sudah lepas */ }
      }
      aim(ev.clientX)
      run()
    }

    const finish = (ev, cancelled) => {
      const p = e.press
      if (!p || (ev && ev.pointerId !== p.pid)) return
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onCancel)
      try { list.current.releasePointerCapture(p.pid) } catch { /* tidak dipegang */ }
      e.press = null
      pressing.current = false
      e.tlift = 0
      e.nearIdx = -1
      setLifted(false)
      setNear(null)

      let dest = item(idRef.current) ?? e.items[0]
      if (p.moved && !cancelled) {
        // momentum: lempar sedikit ke arah gerakan sebelum memilih menu terdekat
        const projected = e.x + e.w / 2 + clamp(e.vx * 0.1, -40, 40)
        dest = e.items[nearest(e.items, projected)]
        if (dest.id !== idRef.current) {
          e.suppress = false
          list.current.querySelector(`[data-id="${dest.id}"]`)?.click() // navigasi persis seperti klik biasa
        }
        e.suppress = true // klik bawaan setelah drag tidak boleh ikut jalan
        setTimeout(() => { e.suppress = false }, 60)
      }
      e.mode = 'settle'
      target(dest)
      run()
    }
    const onUp = (ev) => finish(ev, false)
    const onCancel = (ev) => finish(ev, true)

    const onPointerDown = (ev) => {
      if (!ev.isPrimary || (ev.pointerType === 'mouse' && ev.button !== 0) || e.press || !e.ready) return
      const r = list.current.getBoundingClientRect()
      const px = ev.clientX - r.left
      if (px < e.x - 2 || px > e.x + e.w + 2) return // hanya indikator yang bisa digenggam
      e.press = { pid: ev.pointerId, sx: ev.clientX, sy: ev.clientY, left: r.left, grab: px - (e.x + e.w / 2), moved: false }
      pressing.current = true
      e.mode = 'press'
      e.tlift = 1
      setLifted(true)
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      window.addEventListener('pointercancel', onCancel)
      run()
    }

    const onClickCapture = (ev) => {
      if (e.suppress) { ev.preventDefault(); ev.stopPropagation() }
    }

    return {
      paint, run, jump, target, item,
      bind: { onPointerDown, onClickCapture, onDragStart: (ev) => ev.preventDefault() },
      dispose() {
        cancelAnimationFrame(e.raf); e.raf = 0
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        window.removeEventListener('pointercancel', onCancel)
      },
    }
  }, [grow])

  // Ukur menu (dan ukur ulang saat font/ukuran berubah), lalu tempatkan indikator
  useLayoutEffect(() => {
    const e = E.current
    const remeasure = () => {
      if (!list.current) return
      e.items = measure(list.current)
      if (!e.items.length) return
      e.H = solid.current.offsetHeight || 1
      // LV = lebar visual lens saat terangkat; LW = lebar elemen, dipilih agar skala X ≈ skala Y (ujung tetap capsule)
      e.LV = Math.round(e.items.reduce((s, it) => s + it.width, 0) / e.items.length) + grow + 10
      e.LW = e.LV / (1 + grow / e.H)
      lens.current.style.width = `${e.LW}px`
      const it = api.item(idRef.current)
      if (!e.ready) { e.ready = true; api.jump() }
      else if (it && !e.press) {
        api.target(it)
        if (e.mode === 'rest') api.jump(); else api.run()
      }
    }
    remeasure()
    const observer = new ResizeObserver(remeasure)
    observer.observe(list.current)
    list.current.querySelectorAll('[data-id]').forEach((el) => observer.observe(el))
    return () => { observer.disconnect(); api.dispose() }
  }, [api])

  // Menu aktif berubah (klik, scroll, atau drop): indikator menyusul dengan spring elastis
  useEffect(() => {
    const e = E.current
    if (!e.ready || e.press) return
    const it = api.item(id)
    if (!it) return
    api.target(it)
    if (e.reduced) return api.jump()
    e.mode = 'settle'
    api.run()
  }, [id, api])

  return { list, solid, lens, bind: api.bind, lifted, near, pressing }
}
