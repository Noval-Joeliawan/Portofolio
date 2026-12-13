import { Github, Linkedin, Mail } from 'lucide-react'
import { useProfile } from '../hooks/useProfile'
import { profile as staticProfile } from '../data'

export default function Socials({ labels = false }) {
  const { profile } = useProfile()
  const p = profile ?? staticProfile
  const items = [
    ['GitHub', Github, p.github],
    ['LinkedIn', Linkedin, p.linkedin],
    ['Email', Mail, p.email && `mailto:${p.email}`],
  ]
  return (
    <ul className="socials">
      {items.map(([name, Icon, raw]) => {
        const url = raw || ''
        return (
          <li key={name}>
            <a className="glass" href={url || undefined} aria-label={name} aria-disabled={!url}
              title={url ? name : `${name} belum diisi`}
              {...(url.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}>
              <Icon size={18} />{labels && name}
            </a>
          </li>
        )
      })}
    </ul>
  )
}
