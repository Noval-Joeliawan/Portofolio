import { useEffect, useState } from 'react'
import { Save, Loader2, ShieldCheck, UserCog } from 'lucide-react'
import { getAllSettings, upsertSettings } from '../../services/settingsService'
import { Field } from '../components/FormField'
import { Loading, ErrorState } from '../components/Feedback'
import { useToast } from '../hooks/useToast'
import { useAuth } from '../hooks/useAuth'

export default function SiteSettings() {
  const toast = useToast()
  const { email } = useAuth()
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      setSettings(await getAllSettings())
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const set = (k, v) => setSettings((s) => ({ ...s, [k]: v }))

  const save = async (e) => {
    e.preventDefault()
    const currentEmail = email?.trim().toLowerCase()
    const nextAdmins = (settings.admin_emails || '')
      .split(',')
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean)
    if (currentEmail && !nextAdmins.includes(currentEmail)) {
      toast.error('Email akun yang sedang dipakai wajib tetap ada di daftar admin agar akses tidak terkunci.')
      return
    }
    setSaving(true)
    try {
      const map = await upsertSettings(settings)
      setSettings(map)
      toast.success('Pengaturan website berhasil disimpan.')
    } catch (e2) {
      toast.error(e2.message || 'Gagal menyimpan pengaturan.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loading label="Memuat pengaturan…" />
  if (error) return <ErrorState message={error.message} onRetry={load} />
  if (!settings) return null

  const adminList = (settings.admin_emails || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  const adminListNormalized = adminList.map((value) => value.toLowerCase())

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h2>Pengaturan Website</h2>
          <p>Konfigurasi global situs dan daftar akun admin.</p>
        </div>
      </div>

      <form className="adm-form" onSubmit={save}>
        <div className="adm-card">
          <div className="adm-card-title">
            <span className="adm-flex"><UserCog size={18} /> Umum</span>
          </div>
          <div className="adm-form">
            <Field label="Judul Website" hint="Dipakai untuk tab browser & SEO.">
              <input className="adm-input" value={settings.site_title || ''} onChange={(e) => set('site_title', e.target.value)} />
            </Field>
            <Field label="Deskripsi Website" hint="Meta description untuk mesin pencari.">
              <textarea className="adm-textarea" value={settings.site_description || ''} onChange={(e) => set('site_description', e.target.value)} />
            </Field>
          </div>
        </div>

        <div className="adm-card">
          <div className="adm-card-title">
            <span className="adm-flex"><ShieldCheck size={18} /> Akun Admin</span>
          </div>
          <Field
            label="Daftar Email Admin"
            hint="Pisahkan beberapa email dengan koma. Hanya email di daftar ini yang dapat menulis/mengelola konten (diverifikasi via RLS Supabase)."
          >
            <textarea
              className="adm-textarea"
              value={settings.admin_emails || ''}
              onChange={(e) => set('admin_emails', e.target.value)}
              placeholder="admin@email.com, admin-lain@email.com"
            />
          </Field>
          <div className="adm-text-sm adm-muted" style={{ marginTop: '.75rem' }}>
            Akun kamu saat ini: <strong style={{ color: 'var(--adm-blue)' }}>{email}</strong>
            {email && !adminListNormalized.includes(email.toLowerCase()) && (
              <span style={{ color: 'var(--adm-warn)' }}> — belum terdaftar di daftar di atas, tambahkan agar tidak terkunci.</span>
            )}
          </div>
          {adminList.length > 0 && (
            <div className="adm-flex" style={{ marginTop: '.75rem' }}>
              {adminList.map((a) => (
                <span className="adm-badge adm-badge-blue" key={a}>{a}</span>
              ))}
            </div>
          )}
        </div>

        <div className="adm-form-actions">
          <button className="adm-btn adm-btn-primary" type="submit" disabled={saving}>
            {saving ? <Loader2 size={16} className="adm-spin" /> : <Save size={16} />}
            {saving ? 'Menyimpan…' : 'Simpan Pengaturan'}
          </button>
        </div>
      </form>
    </>
  )
}
