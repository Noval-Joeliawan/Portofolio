import { useEffect, useState } from 'react'
import { Save, Loader2 } from 'lucide-react'
import { getProfile, updateProfile } from '../../services/profileService'
import { BUCKETS } from '../../services/supabase'
import { ImageUploader } from '../components/ImageUploader'
import { Field } from '../components/FormField'
import { Loading, ErrorState } from '../components/Feedback'
import { useToast } from '../hooks/useToast'

export default function ProfileManager() {
  const toast = useToast()
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const p = await getProfile()
      setForm({ ...p })
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updateProfile(form)
      toast.success('Profil berhasil disimpan. Perubahan langsung tampil di website.')
    } catch (e2) {
      toast.error(e2.message || 'Gagal menyimpan profil.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loading label="Memuat profil…" />
  if (error) return <ErrorState message={error.message} onRetry={load} />
  if (!form) return null

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h2>Manajemen Profil</h2>
          <p>Ubah informasi pribadi yang tampil di website publik.</p>
        </div>
      </div>

      <form className="adm-card adm-form" onSubmit={save}>
        <div className="adm-form-row" style={{ alignItems: 'start' }}>
          {/* Foto profil — tidak dibungkus <label> agar tombol uploader tidak ikut memicu input file */}
          <div className="adm-field">
            <span>Foto Profil</span>
            <ImageUploader
              bucket={BUCKETS.profile}
              kind="image"
              square
              value={form.profile_image}
              onChange={(v) => set('profile_image', v)}
              label="Foto Profil"
            />
          </div>
          <div className="adm-field">
            <span>CV (PDF)</span>
            <ImageUploader
              bucket={BUCKETS.documents}
              kind="document"
              value={form.cv_url}
              onChange={(v) => set('cv_url', v)}
              label="CV"
              accept="application/pdf"
            />
          </div>
        </div>

        <div className="adm-form-row">
          <Field label="Nama">
            <input className="adm-input" value={form.name || ''} onChange={(e) => set('name', e.target.value)} required />
          </Field>
          <Field label="Email Kontak">
            <input className="adm-input" type="email" value={form.email || ''} onChange={(e) => set('email', e.target.value)} />
          </Field>
        </div>

        <Field label="Deskripsi Singkat" hint="Tampil sebagai role/tagline di section Hero.">
          <input className="adm-input" value={form.description || ''} onChange={(e) => set('description', e.target.value)} />
        </Field>

        <Field label="Tentang Saya" hint="Paragraf pembuka di section Hero.">
          <textarea className="adm-textarea" value={form.about || ''} onChange={(e) => set('about', e.target.value)} />
        </Field>

        <div className="adm-form-row">
          <Field label="Link GitHub">
            <input className="adm-input" value={form.github_url || ''} onChange={(e) => set('github_url', e.target.value)} placeholder="https://github.com/username" />
          </Field>
          <Field label="Link LinkedIn">
            <input className="adm-input" value={form.linkedin_url || ''} onChange={(e) => set('linkedin_url', e.target.value)} placeholder="https://linkedin.com/in/username" />
          </Field>
        </div>

        <div className="adm-form-actions">
          <button className="adm-btn adm-btn-primary" type="submit" disabled={saving}>
            {saving ? <Loader2 size={16} className="adm-spin" /> : <Save size={16} />}
            {saving ? 'Menyimpan…' : 'Simpan Profil'}
          </button>
        </div>
      </form>
    </>
  )
}
