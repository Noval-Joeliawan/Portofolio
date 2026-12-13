import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Loader2, ExternalLink, Github } from 'lucide-react'
import {
  listAllProjects,
  createProject,
  updateProject,
  deleteProject,
} from '../../services/projectsService'
import { deleteByUrl } from '../../services/storageService'
import { BUCKETS } from '../../services/supabase'
import { DataTable } from '../components/DataTable'
import { Modal, ConfirmDialog } from '../components/Modal'
import { Field, TagInput } from '../components/FormField'
import { ImageUploader } from '../components/ImageUploader'
import { Loading, ErrorState } from '../components/Feedback'
import { useToast } from '../hooks/useToast'

const EMPTY = {
  title: '',
  description: '',
  image_url: '',
  tech: [],
  demo_url: '',
  source_url: '',
  display_order: 0,
  is_published: false,
}

export default function ProjectsManager() {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      setRows(await listAllProjects())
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

  const openNew = () => {
    setEditing(null)
    setForm({ ...EMPTY })
    setModal(true)
  }

  const openEdit = (p) => {
    setEditing(p)
    setForm({ ...EMPTY, ...p, tech: Array.isArray(p.tech) ? p.tech : [] })
    setModal(true)
  }

  const save = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      toast.error('Judul proyek wajib diisi.')
      return
    }
    setSaving(true)
    try {
      if (editing) {
        await updateProject(editing.id, form)
        toast.success('Proyek berhasil diperbarui.')
      } else {
        await createProject(form)
        toast.success('Proyek baru berhasil ditambahkan.')
      }
      setModal(false)
      await load()
    } catch (e2) {
      toast.error(e2.message || 'Gagal menyimpan proyek.')
    } finally {
      setSaving(false)
    }
  }

  const confirmRemove = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await deleteProject(toDelete.id)
      // hapus gambar lama dari Storage bila berasal dari Supabase
      if (toDelete.image_url) await deleteByUrl(toDelete.image_url).catch(() => {})
      toast.success('Proyek dihapus.')
      setToDelete(null)
      await load()
    } catch (e) {
      toast.error(e.message || 'Gagal menghapus proyek.')
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    {
      key: 'image',
      label: 'Gambar',
      render: (p) =>
        p.image_url ? (
          <img className="adm-row-thumb" src={p.image_url} alt={p.title} />
        ) : (
          <div className="adm-row-thumb" />
        ),
    },
    {
      key: 'title',
      label: 'Proyek',
      render: (p) => (
        <div className="adm-row-text">
          <strong>{p.title}</strong>
          <small className="adm-muted">{p.description?.slice(0, 70)}</small>
        </div>
      ),
    },
    {
      key: 'tech',
      label: 'Tech',
      render: (p) => (
        <div className="adm-flex">
          {(p.tech || []).slice(0, 4).map((t) => (
            <span className="adm-badge adm-badge-blue" key={t}>{t}</span>
          ))}
          {(p.tech || []).length > 4 && <span className="adm-muted adm-text-sm">+{p.tech.length - 4}</span>}
        </div>
      ),
    },
    { key: 'display_order', label: 'Urutan', render: (p) => `#${p.display_order}` },
    {
      key: 'status',
      label: 'Status',
      render: (p) => (
        <span className={`adm-badge ${p.is_published ? 'adm-badge-ok' : 'adm-badge-draft'}`}>
          {p.is_published ? 'Publik' : 'Draf'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: '',
      cellClassName: 'adm-col-actions',
      render: (p) => (
        <>
          <button className="adm-btn adm-btn-sm" onClick={() => openEdit(p)}>
            <Pencil size={14} /> Edit
          </button>
          <button className="adm-btn adm-btn-sm adm-btn-danger" onClick={() => setToDelete(p)}>
            <Trash2 size={14} /> Hapus
          </button>
        </>
      ),
    },
  ]

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h2>Manajemen Proyek</h2>
          <p>Total {rows.length} proyek. Hanya proyek berstatus Publik yang tampil di website.</p>
        </div>
        <button className="adm-btn adm-btn-primary" onClick={openNew}>
          <Plus size={16} /> Tambah Proyek
        </button>
      </div>

      {error ? (
        <ErrorState message={error.message} onRetry={load} />
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          loading={loading}
          emptyTitle="Belum ada proyek"
          emptyMessage="Klik 'Tambah Proyek' untuk membuat proyek pertama."
        />
      )}

      <Modal
        open={modal}
        title={editing ? 'Edit Proyek' : 'Tambah Proyek'}
        onClose={() => setModal(false)}
        size="lg"
        footer={
          <>
            <button className="adm-btn" onClick={() => setModal(false)} disabled={saving}>Batal</button>
            <button className="adm-btn adm-btn-primary" onClick={save} disabled={saving}>
              {saving ? <Loader2 size={16} className="adm-spin" /> : null}
              {saving ? 'Menyimpan…' : 'Simpan'}
            </button>
          </>
        }
      >
        <form className="adm-form" onSubmit={save}>
          <div className="adm-field">
            <span>Gambar Proyek</span>
            <ImageUploader
              bucket={BUCKETS.projects}
              kind="image"
              value={form.image_url}
              onChange={(v) => set('image_url', v)}
              label="Gambar Proyek"
            />
          </div>
          <Field label="Judul">
            <input className="adm-input" value={form.title} onChange={(e) => set('title', e.target.value)} required />
          </Field>
          <Field label="Deskripsi">
            <textarea className="adm-textarea" value={form.description} onChange={(e) => set('description', e.target.value)} />
          </Field>
          <Field label="Teknologi" hint="Ketik lalu Enter untuk menambah.">
            <TagInput value={form.tech} onChange={(t) => set('tech', t)} />
          </Field>
          <div className="adm-form-row">
            <Field label="Link Demo">
              <input className="adm-input" value={form.demo_url || ''} onChange={(e) => set('demo_url', e.target.value)} placeholder="https://…" />
            </Field>
            <Field label="Link Source Code">
              <input className="adm-input" value={form.source_url || ''} onChange={(e) => set('source_url', e.target.value)} placeholder="https://github.com/…" />
            </Field>
          </div>
          <div className="adm-form-row">
            <Field label="Urutan Tampil">
              <input className="adm-input" type="number" min="0" value={form.display_order} onChange={(e) => set('display_order', e.target.value)} />
            </Field>
            <label className="adm-checkbox">
              <input type="checkbox" checked={form.is_published} onChange={(e) => set('is_published', e.target.checked)} />
              Publikasikan (tampil di website)
            </label>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        title="Hapus proyek?"
        message={`"${toDelete?.title}" akan dihapus permanen beserta gambarnya dari Storage.`}
        onConfirm={confirmRemove}
        onCancel={() => setToDelete(null)}
        loading={deleting}
      />
    </>
  )
}
