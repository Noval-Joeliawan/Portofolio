// Spinner + teks.
export function Loading({ label = 'Memuat data…' }) {
  return (
    <div className="adm-loading">
      <div className="adm-spinner" />
      <span>{label}</span>
    </div>
  )
}

// State kosong.
export function EmptyState({ icon: Icon, title = 'Belum ada data', message, action }) {
  return (
    <div className="adm-empty">
      {Icon ? <Icon size={42} /> : null}
      <strong>{title}</strong>
      {message && <span className="adm-text-sm">{message}</span>}
      {action}
    </div>
  )
}

// State error.
export function ErrorState({ message = 'Terjadi kesalahan saat memuat data.', onRetry }) {
  return (
    <div className="adm-error">
      <span>{message}</span>
      {onRetry && (
        <button className="adm-btn adm-btn-sm" onClick={onRetry}>Coba lagi</button>
      )}
    </div>
  )
}

// Kartu statistik untuk dashboard overview.
export function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <div className="adm-stat">
      <div className={`adm-stat-icon ${tone || ''}`}>{Icon && <Icon size={22} />}</div>
      <div className="adm-stat-meta">
        <small>{label}</small>
        <strong>{value}</strong>
      </div>
    </div>
  )
}
