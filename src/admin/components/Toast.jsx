import { useCallback, useState } from 'react'
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react'
import { ToastContext } from '../hooks/useToast'

let _id = 0

const ICONS = {
  ok: CheckCircle2,
  error: AlertCircle,
  warn: AlertTriangle,
  info: Info,
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const remove = useCallback((id) => {
    setToasts((cur) => cur.filter((t) => t.id !== id))
  }, [])

  const push = useCallback(
    (message, opts = {}) => {
      const id = ++_id
      const toast = { id, message, kind: opts.kind || 'info', title: opts.title }
      setToasts((cur) => [...cur, toast])
      setTimeout(() => remove(id), opts.duration || 3800)
    },
    [remove]
  )

  const api = {
    push,
    success: (m, o = {}) => push(m, { ...o, kind: 'ok', title: o.title || 'Berhasil' }),
    error: (m, o = {}) => push(m, { ...o, kind: 'error', title: o.title || 'Gagal' }),
    info: (m, o = {}) => push(m, { ...o, kind: 'info' }),
    warn: (m, o = {}) => push(m, { ...o, kind: 'warn', title: o.title || 'Peringatan' }),
  }

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="adm-toast-wrap" role="status" aria-live="polite">
        {toasts.map((t) => {
          const Icon = ICONS[t.kind] || Info
          return (
            <div className={`adm-toast ${t.kind}`} key={t.id}>
              <Icon size={18} />
              <div className="adm-toast-body">
                {t.title && <strong>{t.title}</strong>}
                {t.message}
              </div>
              <button onClick={() => remove(t.id)} aria-label="Tutup notifikasi">
                <X size={16} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
