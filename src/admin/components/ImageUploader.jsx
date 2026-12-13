import { useEffect, useRef, useState } from 'react'
import { UploadCloud, Trash2, Loader2, Link2, Image as ImageIcon } from 'lucide-react'
import { uploadFile, deleteByUrl, validateFile } from '../../services/storageService'
import { useToast } from '../hooks/useToast'

// Komponen unggah gambar/dokumen ke Supabase Storage.
// - preview sebelum upload
// - validasi tipe & ukuran
// - hapus file lama otomatis saat ganti/hapus
// - opsi tempel URL langsung (untuk path lokal / eksternal)
export function ImageUploader({
  bucket,
  kind = 'image',
  value,
  onChange,
  square = false,
  label = 'Gambar',
  accept = 'image/*',
}) {
  const toast = useToast()
  const inputRef = useRef(null)
  const [picked, setPicked] = useState(null) // { file, objectUrl }
  const [uploading, setUploading] = useState(false)
  const [drag, setDrag] = useState(false)
  const [showUrl, setShowUrl] = useState(false)
  const [urlInput, setUrlInput] = useState('')

  useEffect(() => {
    return () => {
      if (picked?.objectUrl) URL.revokeObjectURL(picked.objectUrl)
    }
  }, [picked])

  const preview = picked?.objectUrl || value

  const onPick = (f) => {
    if (!f) return
    try {
      validateFile(f, kind)
    } catch (e) {
      toast.error(e.message)
      return
    }
    if (picked?.objectUrl) URL.revokeObjectURL(picked.objectUrl)
    setPicked({ file: f, objectUrl: URL.createObjectURL(f) })
  }

  const doUpload = async () => {
    if (!picked?.file) return
    setUploading(true)
    try {
      const { publicUrl } = await uploadFile(bucket, picked.file, kind)
      // hapus file lama bila berasal dari Storage Supabase dan berbeda dari baru
      if (value && value !== publicUrl) {
        await deleteByUrl(value).catch(() => {})
      }
      onChange(publicUrl)
      URL.revokeObjectURL(picked.objectUrl)
      setPicked(null)
      toast.success(`${label} berhasil diunggah.`)
    } catch (e) {
      toast.error(e.message || 'Gagal mengunggah file.')
    } finally {
      setUploading(false)
    }
  }

  const cancelPick = () => {
    if (picked?.objectUrl) URL.revokeObjectURL(picked.objectUrl)
    setPicked(null)
  }

  const removeImage = async () => {
    // hapus dari Storage bila URL Supabase; path lokal diabaikan
    if (value) await deleteByUrl(value).catch(() => {})
    onChange('')
    setPicked(null)
    toast.info(`${label} dihapus.`)
  }

  const applyUrl = () => {
    const u = urlInput.trim()
    if (!u) return
    onChange(u)
    setUrlInput('')
    setShowUrl(false)
    toast.success(`${label} diatur dari URL.`)
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDrag(false)
    const f = e.dataTransfer.files?.[0]
    if (f) onPick(f)
  }

  return (
    <div className="adm-uploader">
      {preview && kind === 'document' ? (
        <a className="adm-preview adm-document-preview" href={preview} target="_blank" rel="noreferrer">
          <ImageIcon size={36} />
          <span>Lihat {label} (PDF)</span>
        </a>
      ) : preview ? (
        <img className={`adm-preview ${square ? 'square' : ''}`} src={preview} alt={`Preview ${label}`} />
      ) : (
        <div className={`adm-preview ${square ? 'square' : ''}`} style={{ display: 'grid', placeItems: 'center', color: '#9ca3af' }}>
          <ImageIcon size={36} />
        </div>
      )}

      <div className={`adm-drop ${drag ? 'drag' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}>
        <UploadCloud size={22} />
        <span>Klik atau seret file ke sini untuk mengunggah</span>
        <small>{kind === 'document' ? 'PDF, maks 10MB' : 'JPG / PNG / WEBP / GIF, maks 5MB'}</small>
        <input ref={inputRef} type="file" accept={accept} hidden onChange={(e) => onPick(e.target.files?.[0])} />
      </div>

      <div className="adm-flex">
        {picked && (
          <>
            <button type="button" className="adm-btn adm-btn-primary adm-btn-sm" onClick={doUpload} disabled={uploading}>
              {uploading ? <Loader2 size={15} className="adm-spin" /> : <UploadCloud size={15} />}
              {uploading ? 'Mengunggah…' : 'Unggah Sekarang'}
            </button>
            <button type="button" className="adm-btn adm-btn-sm" onClick={cancelPick} disabled={uploading}>Batal</button>
          </>
        )}
        {value && !picked && (
          <button type="button" className="adm-btn adm-btn-danger adm-btn-sm" onClick={removeImage}>
            <Trash2 size={15} /> Hapus {label}
          </button>
        )}
        <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => setShowUrl((s) => !s)}>
          <Link2 size={15} /> {showUrl ? 'Sembunyikan URL' : 'Gunakan URL'}
        </button>
      </div>

      {showUrl && (
        <div className="adm-url-row">
          <input className="adm-input" placeholder="Tempel URL gambar / path lokal" value={urlInput} onChange={(e) => setUrlInput(e.target.value)} />
          <button type="button" className="adm-btn adm-btn-sm" onClick={applyUrl}>Terapkan</button>
        </div>
      )}
    </div>
  )
}
