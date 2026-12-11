import { Image } from 'lucide-react'

export default function Media({ src, alt, icon: Icon = Image, label }) {
  if (src) return <img className="media" src={src} alt={alt} loading="lazy" />
  return <div className="media empty" role="img" aria-label={alt}><Icon size={36} /><span>{label}</span></div>
}
