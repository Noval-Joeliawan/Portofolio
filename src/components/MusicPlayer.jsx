import { useEffect, useRef, useState } from 'react'
import { Music2 } from 'lucide-react'
import '../styles/music.css'

const SRC = '/music/background.mp3'
const KEY = 'music' // 'on' | 'off', tersimpan sepanjang sesi tab

const read = (k) => { try { return sessionStorage.getItem(k) } catch { return null } }
const save = (k, v) => { try { sessionStorage.setItem(k, v) } catch { /* diblokir browser */ } }

export default function MusicPlayer() {
  const audio = useRef(null)
  const justStarted = useRef(false) // cegah klik tombol = gestur pertama langsung mematikan
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const player = new Audio()
    player.preload = 'auto' // siapkan file agar bisa diputar otomatis
    player.src = SRC
    player.loop = true
    player.volume = 0.25
    audio.current = player

    const start = Number(read('music-time'))
    const restore = () => { if (start && start < player.duration) player.currentTime = start }
    const onPlay = () => { setPlaying(true); save(KEY, 'on') }
    const onPause = () => setPlaying(false)
    const remember = () => { if (player.currentTime) save('music-time', player.currentTime) }

    player.addEventListener('loadedmetadata', restore, { once: true })
    player.addEventListener('play', onPlay)
    player.addEventListener('pause', onPause)
    window.addEventListener('pagehide', remember)

    // --- Autoplay ---
    // Coba langsung saat halaman dibuka. Browser biasanya memblokir suara
    // sebelum ada gestur, jadi sediakan fallback ke gestur pertama pengguna.
    let cleaned = false

    const onGesture = () => {
      removeGestureListeners()
      justStarted.current = true
      // reset bendera setelah rentang klik berlalu, supaya toggle nanti tetap normal
      setTimeout(() => { justStarted.current = false }, 400)
      player.play().catch(() => {})
    }
    const addGestureListeners = () => {
      window.addEventListener('pointerdown', onGesture, { once: true })
      window.addEventListener('keydown', onGesture, { once: true })
      window.addEventListener('touchstart', onGesture, { once: true, passive: true })
    }
    const removeGestureListeners = () => {
      window.removeEventListener('pointerdown', onGesture)
      window.removeEventListener('keydown', onGesture)
      window.removeEventListener('touchstart', onGesture)
    }

    const tryPlay = async () => {
      if (cleaned) return
      try {
        await player.play()
      } catch (e) {
        if (e.name === 'AbortError') return
        if (e.name === 'NotAllowedError') addGestureListeners() // tunggu gestur pertama
      }
    }

    // Hormati pilihan 'off' pengguna di sesi ini; selain itu langsung putar.
    if (read(KEY) !== 'off') tryPlay()

    return () => {
      cleaned = true
      remember()
      removeGestureListeners()
      player.removeEventListener('loadedmetadata', restore)
      player.removeEventListener('play', onPlay)
      player.removeEventListener('pause', onPause)
      window.removeEventListener('pagehide', remember)
      player.pause()
      player.removeAttribute('src')
      player.load()
    }
  }, [])

  const toggle = async () => {
    // Klik tombol ini bisa jadi gestur pertama yang memicu autoplay di atas.
    // Jangan langsung matikan musik yang baru saja menyala karena gestur tersebut.
    if (justStarted.current) { justStarted.current = false; return }

    const player = audio.current
    if (!player.paused) {
      player.pause()
      save(KEY, 'off')
      return
    }
    setError('')
    if (player.error) player.load() // coba lagi setelah gagal
    try {
      await player.play()
      save(KEY, 'on')
    } catch (e) {
      if (e.name === 'AbortError') return // diklik lagi sebelum sempat diputar
      setPlaying(false)
      setError('Musik tidak bisa diputar. Cek file public/music/background.mp3')
    }
  }

  const label = playing ? 'Matikan musik' : 'Putar musik'

  return (
    <div className="music">
      <p role="status">{error}</p>
      <button className={playing ? 'on' : ''} onClick={toggle} aria-label={label} aria-pressed={playing} title={label}>
        <span className="icon" aria-hidden="true">
          <span className="note"><Music2 size={20} /></span>
          <span className="equalizer"><i /><i /><i /></span>
        </span>
      </button>
    </div>
  )
}
