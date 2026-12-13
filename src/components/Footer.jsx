import { nav } from '../data'
import { useProfile } from '../hooks/useProfile'
import { profile as staticProfile } from '../data'
import Socials from './Socials'

export default function Footer() {
  const { profile } = useProfile()
  const p = profile ?? staticProfile
  return (
    <footer className="footer">
      <strong>{p.name}</strong>
      <nav aria-label="Footer">{nav.map((n) => <a key={n} href={`#${n.toLowerCase()}`}>{n}</a>)}</nav>
      <Socials />
      <small>© {new Date().getFullYear()} {p.name}</small>
    </footer>
  )
}
