import { Inbox } from 'lucide-react'
import { Loading, EmptyState } from './Feedback'

// Tabel generik. columns: [{ key, label, render?, headClassName?, cellClassName? }]
export function DataTable({
  columns,
  rows,
  loading,
  emptyTitle = 'Belum ada data',
  emptyMessage,
  rowKey = 'id',
}) {
  if (loading) return <Loading />
  if (!rows || rows.length === 0)
    return <EmptyState icon={Inbox} title={emptyTitle} message={emptyMessage} />

  const keyOf = (row, i) =>
    typeof rowKey === 'function' ? rowKey(row, i) : row[rowKey] ?? i

  return (
    <div className="adm-table-wrap">
      <table className="adm-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={c.headClassName}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={keyOf(row, i)}>
              {columns.map((c) => (
                <td key={c.key} className={c.cellClassName} data-label={c.label}>
                  {c.render ? c.render(row, i) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
