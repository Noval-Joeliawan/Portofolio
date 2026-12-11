import { useEffect, useRef, useState } from 'react'
import { House, User, Code, Folder, Ellipsis, Award, Mail } from 'lucide-react'
import useIndicator from './useIndicator'

const main = [['home', 'Home', House], ['about', 'About', User], ['skills', 'Skills', Code], ['projects', 'Projects', Folder]]
const more = [['certificates', 'Certificates', Award], ['contact', 'Contact', Mail]]

export default function BottomNav({ active, onSelect }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const inMore = more.some(([id]) => id === active)
  const [list, box] = useIndicator(open || inMore ? 'more' : active)

  useEffect(() => {
    if (!open) return
    const outside = (e) => { if (!root.current.contains(e.target)) setOpen(false) }
    const key = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', key)
    }
  }, [open])

  const pick = (id) => { onSelect(id); setOpen(false) }

  return (
    <div className="bottombar" ref={root}>
      <div className={`popup ${open ? 'open' : ''}`} id="more-menu">
          {more.map(([id, label, Icon]) => (
            <a key={id} href={`#${id}`} className={active === id ? 'active' : ''} onClick={() => pick(id)}>
              <Icon size={18} />{label}
            </a>
          ))}
      </div>
      <nav ref={list} aria-label="Utama (mobile)">
        <span className="indicator" aria-hidden="true" style={{ width: box.width, transform: `translateX(${box.x}px)` }} />
        {main.map(([id, label, Icon]) => (
          <a key={id} data-id={id} href={`#${id}`} aria-label={label}
            aria-current={active === id ? 'location' : undefined} onClick={() => pick(id)}>
            <Icon size={22} />
          </a>
        ))}
        <button data-id="more" aria-label="Menu lainnya" aria-expanded={open} aria-controls="more-menu" onClick={() => setOpen(!open)}>
          <Ellipsis size={22} />
        </button>
      </nav>
    </div>
  )
}
