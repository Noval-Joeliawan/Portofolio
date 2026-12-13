import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react'
import {
  listAllSkills,
  createSkill,
  updateSkill,
  deleteSkill,
} from '../../services/skillsService'
import { DataTable } from '../components/DataTable'
import { Modal, ConfirmDialog } from '../components/Modal'
import { Field } from '../components/FormField'
import { Loading, ErrorState, EmptyState } from '../components/Feedback'
import { useToast } from '../hooks/useToast'

import {
  Code2 as ICode2,
  Database,
  Layers as ILayers,
  GitBranch,
  Github,
  Terminal,
  Server,
  Figma,
  Cpu,
  CircuitBoard,
  Globe,
  Smartphone,
  Cloud,
  Box,
  Braces,
  FileCode,
  Palette,
  Wrench,
  Bot,
  Microchip,
} from 'lucide-react'

// Peta nama ikon (string di DB) → komponen Lucide.
const ICON_MAP = {
  Code2: ICode2,
  Database,
  Layers: ILayers,
  GitBranch,
  Github,
  Terminal,
  Server,
  Figma,
  Cpu,
  CircuitBoard,
  Globe,
  Smartphone,
  Cloud,
  Box,
  Braces,
  FileCode,
  Palette,
  Wrench,
  Bot,
  Microchip,
}
const ICON_OPTIONS = Object.keys(ICON_MAP)
const iconFor = (name) => (name && ICON_MAP[name]) || ICode2

const EMPTY = { name: '', category: '', icon: '', display_order: 0 }

export default function SkillsManager() {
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
      setRows(await listAllSkills())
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
  const categories = Array.from(new Set(rows.map((r) => r.category).filter(Boolean)))

  const openNew = () => {
    setEditing(null)
    setForm({ ...EMPTY, category: categories[0] || '' })
    setModal(true)
  }
  const openEdit = (s) => {
    setEditing(s)
    setForm({ ...EMPTY, ...s })
    setModal(true)
  }

  const save = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) {
      toast.error('Nama teknologi wajib diisi.')
      return
    }
    if (!form.category.trim()) {
      toast.error('Kategori wajib diisi.')
      return
    }
    setSaving(true)
    try {
      if (editing) {
        await updateSkill(editing.id, form)
        toast.success('Skill berhasil diperbarui.')
      } else {
        await createSkill(form)
        toast.success('Skill baru berhasil ditambahkan.')
      }
      setModal(false)
      await load()
    } catch (e2) {
      toast.error(e2.message || 'Gagal menyimpan skill.')
    } finally {
      setSaving(false)
    }
  }

  const confirmRemove = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await deleteSkill(toDelete.id)
      toast.success('Skill dihapus.')
      setToDelete(null)
      await load()
    } catch (e) {
      toast.error(e.message || 'Gagal menghapus skill.')
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    {
      key: 'icon',
      label: 'Ikon',
      render: (s) => {
        const Icon = iconFor(s.icon)
        return <Icon size={18} className="adm-muted" />
      },
    },
    { key: 'name', label: 'Nama', render: (s) => <strong>{s.name}</strong> },
    { key: 'category', label: 'Kategori', render: (s) => <span className="adm-badge adm-badge-blue">{s.category}</span> },
    { key: 'display_order', label: 'Urutan', render: (s) => `#${s.display_order}` },
    {
      key: 'actions',
      label: '',
      cellClassName: 'adm-col-actions',
      render: (s) => (
        <>
          <button className="adm-btn adm-btn-sm" onClick={() => openEdit(s)}>
            <Pencil size={14} /> Edit
          </button>
          <button className="adm-btn adm-btn-sm adm-btn-danger" onClick={() => setToDelete(s)}>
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
          <h2>Manajemen Skills</h2>
          <p>Total {rows.length} skill. Semua skill tampil di website publik, dikelompokkan per kategori.</p>
        </div>
        <button className="adm-btn adm-btn-primary" onClick={openNew}>
          <Plus size={16} /> Tambah Skill
        </button>
      </div>

      {error ? (
        <ErrorState message={error.message} onRetry={load} />
      ) : loading ? (
        <Loading label="Memuat skills…" />
      ) : rows.length === 0 ? (
        <EmptyState icon={ILayers} title="Belum ada skill" message="Tambahkan teknologi pertama kamu." />
      ) : (
        <DataTable columns={columns} rows={rows} rowKey="id" />
      )}

      <Modal
        open={modal}
        title={editing ? 'Edit Skill' : 'Tambah Skill'}
        onClose={() => setModal(false)}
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
          <Field label="Nama Teknologi">
            <input className="adm-input" value={form.name} onChange={(e) => set('name', e.target.value)} required placeholder="contoh: React" />
          </Field>
          <Field label="Kategori" hint="Skill dengan kategori sama akan dikelompokkan bersama.">
            <input className="adm-input" list="skill-categories" value={form.category} onChange={(e) => set('category', e.target.value)} required placeholder="contoh: Framework & library" />
            <datalist id="skill-categories">
              {categories.map((c) => <option key={c} value={c} />)}
            </datalist>
          </Field>
          <Field label="Ikon" hint="Pilih ikon Lucide yang mewakili teknologi ini.">
            <select className="adm-select" value={form.icon || ''} onChange={(e) => set('icon', e.target.value)}>
              <option value="">Default (Code2)</option>
              {ICON_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </Field>
          <Field label="Urutan Tampil">
            <input className="adm-input" type="number" min="0" value={form.display_order} onChange={(e) => set('display_order', e.target.value)} />
          </Field>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        title="Hapus skill?"
        message={`"${toDelete?.name}" akan dihapus dari daftar skills.`}
        onConfirm={confirmRemove}
        onCancel={() => setToDelete(null)}
        loading={deleting}
      />
    </>
  )
}
