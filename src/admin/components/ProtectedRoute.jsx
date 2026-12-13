import { Navigate, useLocation } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { isSupabaseConfigured } from '../../services/supabase'
import { useAuth } from '../hooks/useAuth'
import { Loading } from './Feedback'

// Pesan saat .env belum diisi — muncul di semua halaman admin.
function ConfigNotice() {
  return (
    <div className="adm-login">
      <div className="adm-login-card">
        <div className="adm-login-brand"><AlertTriangle size={22} /> Supabase belum dikonfigurasi</div>
        <p className="adm-login-sub">
          Isi <code>.env</code> dengan <code>VITE_SUPABASE_URL</code> dan
          <code> VITE_SUPABASE_ANON_KEY</code>, lalu jalankan <code>supabase/setup.sql</code>
          di Supabase SQL Editor dan buat akun admin di Authentication.
        </p>
        <a className="adm-login-back" href="/">&larr; Kembali ke website</a>
      </div>
    </div>
  )
}

// Pelindung halaman dashboard: hanya boleh diakses admin yang sudah login.
export function ProtectedRoute({ children }) {
  const location = useLocation()
  const { session, loading } = useAuth()

  if (!isSupabaseConfigured) return <ConfigNotice />
  if (loading) return <div className="adm-login"><Loading label="Memeriksa sesi…" /></div>
  if (!session)
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />

  return children
}
