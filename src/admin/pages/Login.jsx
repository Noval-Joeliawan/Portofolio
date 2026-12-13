import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { LogIn, Loader2, AlertCircle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { isSupabaseConfigured } from '../../services/supabase'
import '../styles/admin.css'

export default function Login() {
  const { session, signIn, loading } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const loc = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [err, setErr] = useState('')

  if (!isSupabaseConfigured) {
    return (
      <div className="adm-login">
        <div className="adm-login-card">
          <div className="adm-login-brand"><AlertCircle size={22} /> Supabase belum dikonfigurasi</div>
          <p className="adm-login-sub">Isi <code>.env</code> dan jalankan <code>supabase/setup.sql</code> sebelum login.</p>
          <a className="adm-login-back" href="/">&larr; Kembali ke website</a>
        </div>
      </div>
    )
  }
  if (loading) return <div className="adm-login"><div className="adm-spinner" /></div>
  if (session) return <Navigate to={loc.state?.from || '/admin'} replace />

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    if (!email || !password) {
      setErr('Email dan password wajib diisi.')
      return
    }
    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
      toast.success('Login berhasil. Selamat datang!')
      nav(loc.state?.from || '/admin', { replace: true })
    } catch (e2) {
      setErr(e2.message || 'Email atau password salah.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="adm-login">
      <div className="adm-login-card">
        <div className="adm-login-brand">
          <LogIn size={22} /> Admin Login
        </div>
        <p className="adm-login-sub">Masuk untuk mengelola konten portofolio.</p>
        {err && (
          <div className="adm-login-alert">
            <AlertCircle size={15} /> {err}
          </div>
        )}
        <form className="adm-form" onSubmit={submit}>
          <label className="adm-field">
            <span>Email</span>
            <input
              className="adm-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="admin@email.com"
            />
          </label>
          <label className="adm-field">
            <span>Password</span>
            <input
              className="adm-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="••••••••"
            />
          </label>
          <button className="adm-btn adm-btn-primary" type="submit" disabled={submitting}>
            {submitting ? <Loader2 size={16} className="adm-spin" /> : <LogIn size={16} />}
            {submitting ? 'Memproses…' : 'Login'}
          </button>
        </form>
        <a className="adm-login-back" href="/">&larr; Kembali ke website</a>
      </div>
    </div>
  )
}
