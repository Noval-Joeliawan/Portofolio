import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  User,
  FolderGit2,
  Award,
  Layers,
  Settings,
  LogOut,
  Menu,
  ExternalLink,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import '../styles/admin.css'

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/profile', label: 'Profil', icon: User },
  { to: '/admin/projects', label: 'Proyek', icon: FolderGit2 },
  { to: '/admin/certificates', label: 'Sertifikat', icon: Award },
  { to: '/admin/skills', label: 'Skills / Tech Stack', icon: Layers },
  { to: '/admin/settings', label: 'Pengaturan Website', icon: Settings },
]

const TITLE = {
  '/admin': 'Dashboard',
  '/admin/profile': 'Manajemen Profil',
  '/admin/projects': 'Manajemen Proyek',
  '/admin/certificates': 'Manajemen Sertifikat',
  '/admin/skills': 'Manajemen Skills',
  '/admin/settings': 'Pengaturan Website',
}

export function AdminLayout() {
  const { email, signOut } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const loc = useLocation()
  const [open, setOpen] = useState(false)

  const initial = (email || 'A').charAt(0).toUpperCase()
  const title = TITLE[loc.pathname] || 'Admin'

  const logout = async () => {
    try {
      await signOut()
      toast.info('Berhasil logout.')
    } catch (e) {
      toast.error('Gagal logout.')
    } finally {
      nav('/admin/login')
    }
  }

  return (
    <div className="adm-root">
      <aside className={`adm-sidebar ${open ? 'open' : ''}`}>
        <div className="adm-brand">
          <span className="adm-logo-mark">N</span> Admin Panel
        </div>
        <nav className="adm-nav">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `adm-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="adm-sidebar-foot">
          <button className="adm-nav-item" onClick={logout}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <div className={`adm-sidebar-backdrop ${open ? 'open' : ''}`} onClick={() => setOpen(false)} />

      <div className="adm-main">
        <header className="adm-header">
          <button
            className="adm-btn adm-btn-icon adm-btn-ghost adm-menu-btn"
            onClick={() => setOpen(true)}
            aria-label="Buka menu"
          >
            <Menu size={20} />
          </button>
          <h1>{title}</h1>
          <div className="adm-account">
            <a className="adm-view-site" href="/" target="_blank" rel="noreferrer">
              Lihat Website <ExternalLink size={13} />
            </a>
            <div className="adm-avatar">{initial}</div>
            <div className="adm-account-meta">
              <strong>{email || 'Admin'}</strong>
              <small>Administrator</small>
            </div>
          </div>
        </header>

        <main className="adm-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
