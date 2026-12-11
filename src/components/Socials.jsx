import { Github, Linkedin, Mail } from 'lucide-react'
import { profile } from '../data'

export default function Socials({ labels = false }) {
  const items = [
    ['GitHub', Github, profile.github],
    ['LinkedIn', Linkedin, profile.linkedin],
    ['Email', Mail, profile.email && `mailto:${profile.email}`],
  ]
  return (
    <ul className="socials">
      {items.map(([name, Icon, url]) => (
        <li key={name}>
          <a className="glass" href={url || undefined} aria-label={name} aria-disabled={!url}
            title={url ? name : `${name} belum diisi`}
            {...(url.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}>
            <Icon size={18} />{labels && name}
          </a>
        </li>
      ))}
    </ul>
  )
}
