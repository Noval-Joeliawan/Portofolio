import { X, Plus } from 'lucide-react'

// Wrapper field form: label, input/textarea/select, hint.
export function Field({ label, hint, children, className = '' }) {
  return (
    <label className={`adm-field ${className}`}>
      {label && <span>{label}</span>}
      {children}
      {hint && <small className="adm-hint">{hint}</small>}
    </label>
  )
}

// Input tag (untuk array tech pada proyek). Enter menambah, klik X menghapus.
export function TagInput({ value = [], onChange, placeholder = 'Ketik lalu Enter' }) {
  const tags = Array.isArray(value) ? value : []
  const add = (raw) => {
    const t = raw.trim()
    if (!t) return
    if (tags.some((x) => x.toLowerCase() === t.toLowerCase())) return
    onChange([...tags, t])
  }
  const remove = (t) => onChange(tags.filter((x) => x !== t))
  const onKey = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      add(e.target.value)
      e.target.value = ''
    } else if (e.key === 'Backspace' && !e.target.value && tags.length) {
      remove(tags[tags.length - 1])
    }
  }
  return (
    <div className="adm-tags">
      {tags.map((t) => (
        <span className="adm-tag" key={t}>
          {t}
          <button type="button" onClick={() => remove(t)} aria-label={`Hapus ${t}`}>
            <X size={13} />
          </button>
        </span>
      ))}
      <input
        type="text"
        placeholder={tags.length ? '' : placeholder}
        onKeyDown={onKey}
        onBlur={(e) => { if (e.target.value) { add(e.target.value); e.target.value = '' } }}
      />
    </div>
  )
}
