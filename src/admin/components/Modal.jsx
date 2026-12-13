import { useEffect } from 'react'
import { X, AlertTriangle } from 'lucide-react'

// Modal generik dengan header/body/footer. Tutup dengan klik overlay atau Esc.
export function Modal({ open, title, onClose, children, footer, size }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="adm-modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`adm-modal ${size === 'lg' ? 'lg' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="adm-modal-head">
          <h3>{title}</h3>
          <button className="adm-btn adm-btn-icon adm-btn-ghost" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>
        <div className="adm-modal-body">{children}</div>
        {footer && <div className="adm-modal-foot">{footer}</div>}
      </div>
    </div>
  )
}

// Dialog konfirmasi hapus.
export function ConfirmDialog({ open, title = 'Hapus data?', message, confirmLabel = 'Hapus', cancelLabel = 'Batal', onConfirm, onCancel, loading }) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      footer={
        <>
          <button className="adm-btn" onClick={onCancel} disabled={loading}>{cancelLabel}</button>
          <button className="adm-btn adm-btn-danger" onClick={onConfirm} disabled={loading}>
            <AlertTriangle size={16} /> {loading ? 'Memproses…' : confirmLabel}
          </button>
        </>
      }
    >
      <p className="adm-text-sm">{message || 'Tindakan ini tidak dapat dibatalkan.'}</p>
    </Modal>
  )
}
