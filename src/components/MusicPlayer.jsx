import { useEffect, useRef, useState } from 'react'
import { Music2 } from 'lucide-react'
import '../styles/music.css'

const SRC = '/music/background.mp3'
const KEY = 'music' // 'on' atau 'off', tersimpan selama sesi tab

const read = (key) => { try { return sessionStorage.getItem(key) } catch { return null } }
const save = (key, value) => { try { sessionStorage.setItem(key, value) } catch { /* diblokir browser */ } }

export default function MusicPlayer() {
  const audio = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const player = new Audio()
    player.preload = 'none' // file baru diunduh saat tombol diklik
    player.src = SRC
    player.loop = true
    player.volume = 0.25
    audio.current = player

    const start = Number(read('music-time'))
    const restore = () => { if (start && start < player.duration) player.currentTime = start }
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const remember = () => { if (player.currentTime) save('music-time', player.currentTime) }
    player.addEventListener('loadedmetadata', restore, { once: true })
    player.addEventListener('play', onPlay)
    player.addEventListener('pause', onPause)
    window.addEventListener('pagehide', remember)

    return () => {
      remember()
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

  const label = playing ? 'Matikan musik' : read(KEY) === 'on' ? 'Lanjutkan musik' : 'Putar musik'

  return (
    <div className="music">
      <p role="status">{error}</p>
      <button className={playing ? 'on' : ''} onClick={toggle} aria-label={label} aria-pressed={playing} title={label}>
        <span className="note"><Music2 size={20} /></span>
        <span className="equalizer" aria-hidden="true"><i /><i /><i /></span>
      </button>
    </div>
  )
}
