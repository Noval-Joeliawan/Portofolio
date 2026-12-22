import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Award,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Hash,
  ZoomIn,
} from 'lucide-react'
import Button from './Button'

const AUTOPLAY_INTERVAL = 4500
const DRAG_ACTIVATION_PX = 6
const DRAG_THRESHOLD_PX = 40

const CURVES = {
  desktop: {
    tx: [0, 62, 112, 148],
    tz: [0, -85, -185, -270],
    ry: [0, -32, -46, -54],
    scale: [1, 0.83, 0.67, 0.52],
    opacity: [1, 0.84, 0.5, 0],
    brightness: [1, 0.72, 0.44, 0.28],
    maxVisible: 2.55,
    dragStepPx: 260,
  },
  tablet: {
    tx: [0, 60, 104, 134],
    tz: [0, -80, -175, -250],
    ry: [0, -30, -44, -52],
    scale: [1, 0.8, 0.62, 0.48],
    opacity: [1, 0.75, 0, 0],
    brightness: [1, 0.68, 0.4, 0.25],
    maxVisible: 1.65,
    dragStepPx: 220,
  },
  mobile: {
    tx: [0, 56, 94, 120],
    tz: [0, -70, -150, -220],
    ry: [0, -26, -40, -48],
    scale: [1, 0.79, 0.6, 0.46],
    opacity: [1, 0.48, 0, 0],
    brightness: [1, 0.62, 0.38, 0.25],
    maxVisible: 1.45,
    dragStepPx: 170,
  },
}

function wrapIndex(index, total) {
  return ((index % total) + total) % total
}

function getCircularOffset(index, position, total) {
  let diff = index - position
  const half = total / 2
  while (diff > half) diff -= total
  while (diff < -half) diff += total
  return diff
}

function sampleCurve(curve, absOffset) {
  if (absOffset <= 0) return curve[0]
  if (absOffset >= 3) return curve[3]
  const i = Math.floor(absOffset)
  const t = absOffset - i
  return curve[i] + (curve[i + 1] - curve[i]) * t
}

function getViewportMode() {
  if (typeof window === 'undefined') return 'desktop'
  if (window.innerWidth < 768) return 'mobile'
  if (window.innerWidth < 1024) return 'tablet'
  return 'desktop'
}

export default function CertificateCoverflow({ items, onPreview, paused = false }) {
  const total = items.length
  const [activeIndex, setActiveIndex] = useState(0)
  const [dragOffset, setDragOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [viewportMode, setViewportMode] = useState(getViewportMode)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [tabHidden, setTabHidden] = useState(false)

  const viewportRef = useRef(null)
  const dragRef = useRef({
    active: false,
    engaged: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastDx: 0,
  })
  const suppressClickRef = useRef(false)

  const config = CURVES[viewportMode]

  const goTo = useCallback(
    (index) => {
      if (total <= 1) return
      setActiveIndex(wrapIndex(index, total))
    },
    [total],
  )

  const prev = useCallback(() => {
    setActiveIndex((current) => wrapIndex(current - 1, total))
  }, [total])

  const next = useCallback(() => {
    setActiveIndex((current) => wrapIndex(current + 1, total))
  }, [total])

  useEffect(() => {
    if (activeIndex >= total && total > 0) setActiveIndex(0)
  }, [activeIndex, total])

  // Pantau ukuran layar untuk menentukan jumlah kartu (5 desktop / 3 tablet / 1 mobile)
  useEffect(() => {
    const mqMobile = window.matchMedia('(max-width: 767px)')
    const mqTablet = window.matchMedia('(min-width: 768px) and (max-width: 1023px)')
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    const syncViewport = () => {
      if (mqMobile.matches) setViewportMode('mobile')
      else if (mqTablet.matches) setViewportMode('tablet')
      else setViewportMode('desktop')
    }
    const syncMotion = () => setReducedMotion(mqMotion.matches)
    const syncVisibility = () => setTabHidden(document.hidden)

    syncViewport()
    syncMotion()
    syncVisibility()

    mqMobile.addEventListener('change', syncViewport)
    mqTablet.addEventListener('change', syncViewport)
    mqMotion.addEventListener('change', syncMotion)
    document.addEventListener('visibilitychange', syncVisibility)

    return () => {
      mqMobile.removeEventListener('change', syncViewport)
      mqTablet.removeEventListener('change', syncViewport)
      mqMotion.removeEventListener('change', syncMotion)
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  }, [])

  // Autoplay 4.5 detik, berhenti saat hover, drag, modal terbuka, tab tersembunyi, atau reduced motion
  useEffect(() => {
    if (total <= 1 || paused || isHovered || isDragging || reducedMotion || tabHidden) {
      return undefined
    }
    const timer = window.setInterval(() => {
      setActiveIndex((current) => wrapIndex(current + 1, total))
    }, AUTOPLAY_INTERVAL)
    return () => window.clearInterval(timer)
  }, [total, paused, isHovered, isDragging, reducedMotion, tabHidden, activeIndex])

  // Pointer drag (mouse & touch swipe)
  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    if (e.target.closest('.cert-nav-btn')) return
    suppressClickRef.current = false
    dragRef.current = {
      active: true,
      engaged: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastDx: 0,
    }
  }

  const onPointerMove = (e) => {
    const state = dragRef.current
    if (!state.active || e.pointerId !== state.pointerId) return

    const dx = e.clientX - state.startX
    const dy = e.clientY - state.startY

    if (!state.engaged) {
      if (Math.abs(dx) < DRAG_ACTIVATION_PX && Math.abs(dy) < DRAG_ACTIVATION_PX) return
      // Jika gerakan lebih dominan vertikal, biarkan halaman scroll normal
      if (Math.abs(dy) > Math.abs(dx)) {
        state.active = false
        return
      }
      state.engaged = true
      suppressClickRef.current = true
      setIsDragging(true)
      try {
        viewportRef.current?.setPointerCapture(e.pointerId)
      } catch {
        // abaikan jika pointer sudah dilepas
      }
    }

    state.lastDx = dx
    const clamped = Math.max(-2.2, Math.min(2.2, dx / config.dragStepPx))
    setDragOffset(clamped)
  }

  const finishDrag = (e) => {
    const state = dragRef.current
    if (!state.active || (e && e.pointerId !== state.pointerId)) return

    const wasEngaged = state.engaged
    const dx = state.lastDx
    state.active = false
    state.engaged = false
    state.pointerId = null
    state.lastDx = 0

    if (wasEngaged) {
      try {
        if (e && viewportRef.current?.hasPointerCapture(e.pointerId)) {
          viewportRef.current.releasePointerCapture(e.pointerId)
        }
      } catch {
        // abaikan jika capture sudah dilepas
      }
      setIsDragging(false)
      setDragOffset(0)

      if (Math.abs(dx) >= DRAG_THRESHOLD_PX) {
        let steps = Math.round(-dx / config.dragStepPx)
        if (steps === 0) steps = dx < 0 ? 1 : -1
        steps = Math.max(-3, Math.min(3, steps))
        setActiveIndex((current) => wrapIndex(current + steps, total))
      }

      // Cegah event click sesaat setelah drag berakhir
      window.setTimeout(() => {
        suppressClickRef.current = false
      }, 0)
    }
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      prev()
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      next()
    }
  }

  const handleCardClick = (cert, index, isCenter) => {
    if (suppressClickRef.current) return
    if (isCenter) {
      onPreview(cert)
    } else {
      goTo(index)
    }
  }

  const effectivePos = activeIndex - dragOffset
  const activeCert = items[activeIndex]

  const slideStyles = useMemo(
    () =>
      items.map((_, index) => {
        const offset = getCircularOffset(index, effectivePos, total)
        const abs = Math.abs(offset)
        const dir = offset < 0 ? -1 : offset > 0 ? 1 : 0
        const tx = sampleCurve(config.tx, abs) * dir
        const tz = sampleCurve(config.tz, abs)
        const ry = sampleCurve(config.ry, abs) * dir
        const scale = sampleCurve(config.scale, abs)
        const opacity = abs > config.maxVisible + 0.55 ? 0 : sampleCurve(config.opacity, abs)
        const brightness = sampleCurve(config.brightness, abs)
        const isNear = abs <= 3.15
        const isVisible = abs <= config.maxVisible + 0.15
        const isCenter = index === activeIndex && !isDragging

        return {
          offset,
          abs,
          isCenter,
          isVisible,
          isEager: abs <= 2.6,
          style: {
            transform: `translate(-50%, -50%) translateX(${tx.toFixed(2)}%) translateZ(${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
            opacity: opacity.toFixed(3),
            filter: `brightness(${brightness.toFixed(2)})`,
            zIndex: Math.round(100 - abs * 20),
            visibility: isNear ? 'visible' : 'hidden',
          },
        }
      }),
    [items, effectivePos, total, config, activeIndex, isDragging],
  )

  if (!total) return null

  const counterLabel = `${String(activeIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`

  return (
    <div
      className="cert-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Galeri sertifikat"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="cert-stage">
        <button
          type="button"
          className="cert-nav-btn cert-nav-prev"
          onClick={prev}
          aria-label="Sertifikat sebelumnya"
        >
          <ChevronLeft size={22} />
        </button>

        <div
          ref={viewportRef}
          className={`cert-viewport${isDragging ? ' is-dragging' : ''}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onDragStart={(e) => e.preventDefault()}
        >
          <div className="cert-track">
            {items.map((cert, index) => {
              const info = slideStyles[index]
              const className = [
                'cert-slide',
                info.isCenter ? 'is-active' : 'is-side',
                !info.isVisible ? 'is-hidden' : '',
              ]
                .filter(Boolean)
                .join(' ')

              return (
                <button
                  key={`${cert.title}-${cert.image || index}`}
                  type="button"
                  className={className}
                  style={info.style}
                  tabIndex={info.isVisible ? 0 : -1}
                  aria-hidden={!info.isVisible}
                  aria-current={info.isCenter ? 'true' : undefined}
                  aria-label={
                    info.isCenter
                      ? `Perbesar sertifikat ${cert.title}`
                      : `Tampilkan sertifikat ${cert.title}`
                  }
                  onClick={() => handleCardClick(cert, index, index === activeIndex)}
                >
                  <div className="cert-frame">
                    {cert.image ? (
                      <img
                        className="cert-img"
                        src={cert.image}
                        alt={cert.title}
                        draggable={false}
                        loading={info.isEager ? 'eager' : 'lazy'}
                        decoding="async"
                      />
                    ) : (
                      <div className="cert-frame-empty" role="img" aria-label={cert.title}>
                        <Award size={40} />
                        <span>Gambar sertifikat</span>
                      </div>
                    )}
                    {info.isCenter && (
                      <span className="cert-zoom-hint" aria-hidden="true">
                        <ZoomIn size={16} />
                      </span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <button
          type="button"
          className="cert-nav-btn cert-nav-next"
          onClick={next}
          aria-label="Sertifikat berikutnya"
        >
          <ChevronRight size={22} />
        </button>
      </div>

      <div className="cert-controls">
        <button
          type="button"
          className="cert-nav-btn"
          onClick={prev}
          aria-label="Sertifikat sebelumnya"
        >
          <ChevronLeft size={20} />
        </button>

        <div className="cert-dots" role="tablist" aria-label="Pilih sertifikat">
          {items.map((cert, index) => {
            const selected = index === activeIndex
            return (
              <button
                key={`${cert.title}-dot-${index}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={`Sertifikat ${index + 1}: ${cert.title}`}
                className={`cert-dot${selected ? ' is-active' : ''}`}
                onClick={() => goTo(index)}
              />
            )
          })}
        </div>

        <button
          type="button"
          className="cert-nav-btn"
          onClick={next}
          aria-label="Sertifikat berikutnya"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="cert-info glass" aria-live="polite">
        <div key={activeIndex} className="cert-info-inner">
          <span className="cert-counter">{counterLabel}</span>
          <h3 className="cert-title">{activeCert.title}</h3>

          <div className="cert-meta">
            {activeCert.issuer && (
              <span className="cert-meta-item">
                <Building2 size={15} aria-hidden="true" />
                <span>{activeCert.issuer}</span>
              </span>
            )}
            {activeCert.date && (
              <span className="cert-meta-item">
                <Calendar size={15} aria-hidden="true" />
                <span>{activeCert.date}</span>
              </span>
            )}
            {activeCert.credentialId && (
              <span className="cert-meta-item">
                <Hash size={15} aria-hidden="true" />
                <span>ID: {activeCert.credentialId}</span>
              </span>
            )}
          </div>

          {activeCert.description && <p className="cert-desc">{activeCert.description}</p>}

          <div className="cert-actions">
            <Button variant="ghost" onClick={() => onPreview(activeCert)}>
              Lihat sertifikat
            </Button>
            {activeCert.credentialUrl && (
              <Button variant="primary" href={activeCert.credentialUrl}>
                <span>Kredensial</span>
                <ExternalLink size={15} aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
