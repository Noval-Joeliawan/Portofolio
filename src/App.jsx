import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Background from './components/Background'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import MusicPlayer from './components/MusicPlayer'
import BackToTop from './components/BackToTop'
import Hero from './sections/Hero'
import About from './sections/About'
import Skills from './sections/Skills'
import Projects from './sections/Projects'
import Certificates from './sections/Certificates'
import Contact from './sections/Contact'
import AdminApp from './admin/AdminApp'
import { isSupabaseConfigured } from './services/supabase'
import { getAllSettings } from './services/settingsService'

// Website publik — struktur & komposisi tetap persis seperti versi asli,
// hanya dibungkus route. Site settings (judul/deskripsi) diterapkan ke dokumen.
function PublicSite() {
  useEffect(() => {
    if (!isSupabaseConfigured) return
    getAllSettings()
      .then((s) => {
        if (s.site_title) document.title = s.site_title
        if (s.site_description) {
          const meta = document.querySelector('meta[name="description"]')
          if (meta) meta.setAttribute('content', s.site_description)
        }
      })
      .catch(() => {})
  }, [])

  return (
    <>
      <Background />
      <Navbar />
      <main>
        <Hero /><About /><Skills /><Projects /><Certificates /><Contact />
      </main>
      <Footer />
      <MusicPlayer />
      <BackToTop />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicSite />} />
        <Route path="/admin/*" element={<AdminApp />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
