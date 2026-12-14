'use client'

import { useRouter } from 'next/navigation'

export type MobileSortOption = { label: string; value: string; href: string }

/**
 * "Sort by" dropdown for the card layout on phones. It navigates with the same
 * URL params the sortable table headers use, so sorting stays consistent.
 */
export default function MobileSortSelect({
  options,
  value,
  label = 'Sort by',
}: {
  options: MobileSortOption[]
  value: string
  label?: string
}) {
  const router = useRouter()
  return (
    <label className="flex items-center gap-2 text-xs font-medium text-gray-600">
      <span className="shrink-0">{label}</span>
      <span className="relative flex-1">
        <select
          value={value}
          onChange={(event) => {
            const option = options.find((item) => item.value === event.target.value)
            if (option) router.push(option.href, { scroll: false })
          }}
          className="h-10 w-full appearance-none rounded-lg border border-gray-200 bg-white pl-3 pr-9 text-sm text-gray-900 focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        <svg className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </label>
  )
}
