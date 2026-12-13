import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Loader2, ExternalLink } from 'lucide-react'
import {
  listAllCertificates,
  createCertificate,
  updateCertificate,
  deleteCertificate,
} from '../../services/certificatesService'
import { deleteByUrl } from '../../services/storageService'
import { BUCKETS } from '../../services/supabase'
import { DataTable } from '../components/DataTable'
import { Modal, ConfirmDialog } from '../components/Modal'
import { Field } from '../components/FormField'
import { ImageUploader } from '../components/ImageUploader'
import { Loading, ErrorState } from '../components/Feedback'
import { useToast } from '../hooks/useToast'

const EMPTY = {
  title: '',
  issuer: '',
  issue_date: '',
  image_url: '',
  credential_id: '',
  credential_url: '',
  display_order: 0,
  is_published: false,
}

export default function CertificatesManager() {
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
      setRows(await listAllCertificates())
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

  const openEdit = (c) => {
    setEditing(c)
    setForm({ ...EMPTY, ...c })
    setModal(true)
  }

  const save = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      toast.error('Nama sertifikat wajib diisi.')
      return
    }
    setSaving(true)
    try {
      if (editing) {
        await updateCertificate(editing.id, form)
        toast.success('Sertifikat berhasil diperbarui.')
      } else {
        await createCertificate(form)
        toast.success('Sertifikat baru berhasil ditambahkan.')
      }
      setModal(false)
      await load()
    } catch (e2) {
      toast.error(e2.message || 'Gagal menyimpan sertifikat.')
    } finally {
      setSaving(false)
    }
  }

  const confirmRemove = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await deleteCertificate(toDelete.id)
      if (toDelete.image_url) await deleteByUrl(toDelete.image_url).catch(() => {})
      toast.success('Sertifikat dihapus.')
      setToDelete(null)
      await load()
    } catch (e) {
      toast.error(e.message || 'Gagal menghapus sertifikat.')
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    {
      key: 'image',
      label: 'Gambar',
      render: (c) =>
        c.image_url ? <img className="adm-row-thumb" src={c.image_url} alt={c.title} /> : <div className="adm-row-thumb" />,
    },
    {
      key: 'title',
      label: 'Sertifikat',
      render: (c) => (
        <div className="adm-row-text">
          <strong>{c.title}</strong>
          <small className="adm-muted">{c.issuer}</small>
        </div>
      ),
    },
    { key: 'issue_date', label: 'Tanggal', render: (c) => c.issue_date || <span className="adm-muted">—</span> },
    { key: 'display_order', label: 'Urutan', render: (c) => `#${c.display_order}` },
    {
      key: 'status',
      label: 'Status',
      render: (c) => (
        <span className={`adm-badge ${c.is_published ? 'adm-badge-ok' : 'adm-badge-draft'}`}>
          {c.is_published ? 'Publik' : 'Draf'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: '',
      cellClassName: 'adm-col-actions',
      render: (c) => (
        <>
          <button className="adm-btn adm-btn-sm" onClick={() => openEdit(c)}>
            <Pencil size={14} /> Edit
          </button>
          <button className="adm-btn adm-btn-sm adm-btn-danger" onClick={() => setToDelete(c)}>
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
          <h2>Manajemen Sertifikat</h2>
          <p>Total {rows.length} sertifikat. Hanya berstatus Publik yang tampil di website.</p>
        </div>
        <button className="adm-btn adm-btn-primary" onClick={openNew}>
          <Plus size={16} /> Tambah Sertifikat
        </button>
      </div>

      {error ? (
        <ErrorState message={error.message} onRetry={load} />
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          loading={loading}
          emptyTitle="Belum ada sertifikat"
          emptyMessage="Klik 'Tambah Sertifikat' untuk menambahkan."
        />
      )}

      <Modal
        open={modal}
        title={editing ? 'Edit Sertifikat' : 'Tambah Sertifikat'}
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
            <span>Gambar Sertifikat</span>
            <ImageUploader
              bucket={BUCKETS.certificates}
              kind="image"
              value={form.image_url}
              onChange={(v) => set('image_url', v)}
              label="Gambar Sertifikat"
            />
          </div>
          <Field label="Nama Sertifikat">
            <input className="adm-input" value={form.title} onChange={(e) => set('title', e.target.value)} required />
          </Field>
          <div className="adm-form-row">
            <Field label="Penerbit">
              <input className="adm-input" value={form.issuer || ''} onChange={(e) => set('issuer', e.target.value)} />
            </Field>
            <Field label="Tanggal Penerbitan">
              <input className="adm-input" value={form.issue_date || ''} onChange={(e) => set('issue_date', e.target.value)} placeholder="contoh: 30 November 2025" />
            </Field>
          </div>
          <div className="adm-form-row">
            <Field label="Credential ID">
              <input className="adm-input" value={form.credential_id || ''} onChange={(e) => set('credential_id', e.target.value)} />
            </Field>
            <Field label="Credential URL">
              <input className="adm-input" value={form.credential_url || ''} onChange={(e) => set('credential_url', e.target.value)} placeholder="https://…" />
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
        title="Hapus sertifikat?"
        message={`"${toDelete?.title}" akan dihapus permanen beserta gambarnya dari Storage.`}
        onConfirm={confirmRemove}
        onCancel={() => setToDelete(null)}
        loading={deleting}
      />
    </>
  )
}
