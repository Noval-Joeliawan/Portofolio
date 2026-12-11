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

export default function App() {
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
