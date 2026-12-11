import { nav, profile } from '../data'
import Socials from './Socials'

export default function Footer() {
  return (
    <footer className="footer">
      <strong>{profile.name}</strong>
      <nav aria-label="Footer">{nav.map((n) => <a key={n} href={`#${n.toLowerCase()}`}>{n}</a>)}</nav>
      <Socials />
      <small>© {new Date().getFullYear()} {profile.name}</small>
    </footer>
  )
}
