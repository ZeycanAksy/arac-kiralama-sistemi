import { cn } from '../../utils/cn'
import { EmptyState, ErrorState } from './States'
import { TableSkeleton } from './Skeleton'

const ALIGN = { left: 'text-left', right: 'text-right', center: 'text-center' }

/**
 * Duyarlı tablo: geniş ekranda tablo, mobilde her satır etiketli kart olur.
 * columns: [{ key, header, render?(row), align?, className?, hideOnMobile? }]
 */
export default function DataTable({
  columns,
  rows = [],
  rowKey = (row) => row.id,
  loading = false,
  error,
  onRetry,
  empty,
  onRowClick,
  caption,
  skeletonRows = 6,
}) {
  if (loading) return <TableSkeleton rows={skeletonRows} cols={Math.min(columns.length, 5)} />
  if (error) return <ErrorState error={error} onRetry={onRetry} />
  if (!rows.length) return empty ?? <EmptyState title="Kayıt bulunamadı" description="Gösterilecek bir kayıt yok." />

  const cell = (col, row) => (col.render ? col.render(row) : row[col.key])

  return (
    <>
      {/* Masaüstü / tablet */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr className="border-b border-border bg-surface text-xs uppercase tracking-wide text-muted">
              {columns.map((col) => (
                <th key={col.key} scope="col" className={cn('px-4 py-3 font-semibold', ALIGN[col.align ?? 'left'])}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn('transition-colors hover:bg-surface', onRowClick && 'cursor-pointer')}
              >
                {columns.map((col) => (
                  <td key={col.key} className={cn('px-4 py-3.5 align-middle', ALIGN[col.align ?? 'left'], col.className)}>
                    {cell(col, row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobil: kart görünümü */}
      <ul className="divide-y divide-border md:hidden">
        {rows.map((row) => (
          <li key={rowKey(row)} className="space-y-2 p-4" onClick={onRowClick ? () => onRowClick(row) : undefined}>
            {columns
              .filter((col) => !col.hideOnMobile)
              .map((col) => (
                <div key={col.key} className="flex items-start justify-between gap-4 text-sm">
                  <span className="shrink-0 font-medium text-muted">{col.header}</span>
                  <span className="min-w-0 text-right font-medium text-text">{cell(col, row)}</span>
                </div>
              ))}
          </li>
        ))}
      </ul>
    </>
  )
}
