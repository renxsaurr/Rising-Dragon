import type { ReactNode } from 'react'

export type MobileCardField = {
  /** Column header, used as the muted label. */
  label: string
  /** The cell value. Long values wrap; nothing is truncated. */
  value: ReactNode
  /** Span both grid columns (for long values such as emails or notes). */
  full?: boolean
}

/**
 * One row of a data table rendered as a card on phones. Desktop/tablet keep
 * their real <table>; this is shown only below the table's breakpoint via a
 * `md:hidden` (or `xl:hidden`) wrapper on the caller's side. Every column of
 * the row must be passed as a field so no data is hidden on small screens.
 */
export default function MobileCard({
  id,
  title,
  titleNote,
  pill,
  fields,
  actions,
}: {
  id?: string
  /** Main identifier (student / branch / staff name, or a date). */
  title: ReactNode
  /** Small inline note after the title (e.g. "You"). */
  titleNote?: ReactNode
  /** Most important status, shown as a pill at the top-right. */
  pill?: ReactNode
  fields: MobileCardField[]
  /** Same actions/handlers the table row uses. Shown at the card foot. */
  actions?: ReactNode
}) {
  return (
    <article id={id} className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="break-words text-sm font-semibold text-gray-900">
            {title}
            {titleNote}
          </h3>
        </div>
        {pill ? <div className="shrink-0">{pill}</div> : null}
      </div>
      {fields.length > 0 && (
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
          {fields.map((field, index) => (
            <div key={index} className={field.full ? 'col-span-2' : undefined}>
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{field.label}</dt>
              <dd className="mt-1 break-words text-sm font-medium text-gray-950">{field.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {actions ? (
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 pt-3">
          {actions}
        </div>
      ) : null}
    </article>
  )
}
