'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, X } from 'lucide-react'
import { searchDirectory } from '@/app/header-actions'
import { beltTextColorClass, formatBeltLabel } from '@/utils/belts'

type SearchResult = {
  id: number
  type: 'student' | 'staff'
  name: string
  detail: string
  belt?: string
  href: string
}

export default function GlobalSearch({ canSearchStaff }: { canSearchStaff: boolean }) {
  const router = useRouter()
  const wrapperRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const mobileInputRef = useRef<HTMLInputElement>(null)
  const pendingEnter = useRef(false)
  const selectResultRef = useRef<((result: SearchResult) => void) | null>(null)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [resultsForQuery, setResultsForQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  // Phones only: the search field is hidden behind a 🔍 button until opened.
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setIsOpen(true)
        requestAnimationFrame(() => inputRef.current?.focus())
      }
      if (event.key === 'Escape') {
        setIsOpen(false)
        setMobileOpen(false)
      }
    }
    const handleOutsideClick = (event: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener('keydown', handleShortcut)
    document.addEventListener('pointerdown', handleOutsideClick)
    return () => {
      document.removeEventListener('keydown', handleShortcut)
      document.removeEventListener('pointerdown', handleOutsideClick)
    }
  }, [])

  useEffect(() => {
    if (!mobileOpen) return
    requestAnimationFrame(() => mobileInputRef.current?.focus())
  }, [mobileOpen])

  useEffect(() => {
    const term = query.trim()
    if (term.length < 2) {
      setResults([])
      setResultsForQuery('')
      setLoading(false)
      return
    }

    let ignore = false
    setLoading(true)
    const timeout = window.setTimeout(async () => {
      try {
        const matches = await searchDirectory(term)
        if (!ignore) {
          const nextResults = matches as SearchResult[]
          setResults(nextResults)
          setResultsForQuery(term)
          if (pendingEnter.current) {
            pendingEnter.current = false
            if (nextResults[0]) selectResultRef.current?.(nextResults[0])
          }
        }
      } catch {
        if (!ignore) {
          setResults([])
          setResultsForQuery('')
          pendingEnter.current = false
        }
      } finally {
        if (!ignore) setLoading(false)
      }
    }, 250)

    return () => {
      ignore = true
      window.clearTimeout(timeout)
    }
  }, [query])

  const selectResult = (result: SearchResult) => {
    pendingEnter.current = false
    setIsOpen(false)
    setMobileOpen(false)
    setQuery('')
    const layout = window.matchMedia('(min-width: 1280px)').matches ? 'desktop' : 'mobile'
    const anchor = result.type === 'student' ? `student-${result.id}-${layout}` : `user-${result.id}-${layout}`
    router.push(`${result.href}#${anchor}`)
  }
  selectResultRef.current = selectResult

  const placeholder = canSearchStaff ? 'Search students or staff' : 'Search students'
  const ariaLabel = canSearchStaff ? 'Search students and staff' : 'Search students'

  const handleEnter = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    if (query.trim().length < 2) return
    if (loading || resultsForQuery !== query.trim()) pendingEnter.current = true
    else if (results[0]) selectResult(results[0])
  }

  // Shared results panel. `listboxId` keeps the DOM ids unique between the
  // desktop field and the phone overlay so there are no duplicate ids.
  const renderResultsPanel = (listboxId: string) => (
    <>
      {isOpen && query.trim().length < 2 && (
        <div role="status" className="absolute right-0 top-full z-[70] mt-2 w-[min(24rem,calc(100vw-2rem))] rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-xl">
          <p className="text-sm font-medium text-gray-800">Search {canSearchStaff ? 'students and staff' : 'students'}</p>
          <p className="mt-1 text-xs text-gray-500">Type at least 2 characters to see matching records.</p>
        </div>
      )}

      {isOpen && query.trim().length >= 2 && (
        <div id={listboxId} role="listbox" className="absolute right-0 top-full z-[70] mt-2 max-h-[min(70vh,24rem)] w-[min(24rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
          {loading ? (
            <p className="px-3 py-4 text-sm text-gray-500">Searching…</p>
          ) : results.length === 0 ? (
            <p className="px-3 py-4 text-sm text-gray-500">{canSearchStaff ? 'No matching students or staff found.' : 'No matching students found.'}</p>
          ) : (
            <>
              {(['student', 'staff'] as const).map((type) => {
                const sectionResults = results.filter((result) => result.type === type)
                if (sectionResults.length === 0) return null
                return (
                  <div key={type}>
                    <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">{type === 'student' ? 'Students' : 'Staff'}</p>
                    {sectionResults.map((result) => (
                      <button key={`${result.type}-${result.id}`} type="button" role="option" aria-selected="false" onClick={() => selectResult(result)} className="flex w-full items-start justify-between gap-4 rounded-lg px-3 py-2.5 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none">
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-gray-900">{result.name}</span>
                          <span className="mt-0.5 block truncate text-xs text-gray-500">
                            {result.detail}{result.belt && <> · <span className={`font-medium ${beltTextColorClass(result.belt)}`}>{formatBeltLabel(result.belt)}</span></>}
                          </span>
                        </span>
                        <span className="shrink-0 pt-0.5 text-[10px] font-medium uppercase tracking-wide text-gray-400">{type}</span>
                      </button>
                    ))}
                  </div>
                )
              })}
            </>
          )}
        </div>
      )}
    </>
  )

  return (
    <div ref={wrapperRef} className="relative shrink-0 md:w-64 xl:w-72">
      {/* Phones: a 44px icon button that opens the overlay search bar. */}
      <button
        type="button"
        aria-label="Search"
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen(true)}
        className="grid h-11 w-11 place-items-center rounded-lg text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-950 md:hidden"
      >
        <Search aria-hidden className="h-5 w-5" />
      </button>

      {/* Desktop/tablet (md and up): the inline search field, unchanged. */}
      <div className="hidden md:block">
        <div className="relative">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => { pendingEnter.current = false; setQuery(event.target.value); setIsOpen(true) }}
            onKeyDown={handleEnter}
            onFocus={() => setIsOpen(true)}
            placeholder={placeholder}
            aria-label={ariaLabel}
            aria-controls="global-search-results"
            aria-expanded={isOpen}
            className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-red-400 focus:ring-2 focus:ring-red-500/10"
          />
          {query ? (
            <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); inputRef.current?.focus() }} className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-1.5 py-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700">
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
        {renderResultsPanel('global-search-results')}
      </div>

      {/* Phones: the overlay search bar, spanning the header. */}
      {mobileOpen && (
        <div className="fixed inset-x-0 top-0 z-[75] flex items-center gap-2 border-b border-gray-200 bg-white px-4 py-3 shadow-sm md:hidden">
          <div className="relative flex-1">
            <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              ref={mobileInputRef}
              type="search"
              value={query}
              onChange={(event) => { pendingEnter.current = false; setQuery(event.target.value); setIsOpen(true) }}
              onKeyDown={handleEnter}
              onFocus={() => setIsOpen(true)}
              placeholder={placeholder}
              aria-label={ariaLabel}
              aria-controls="global-search-results-mobile"
              aria-expanded={isOpen}
              className="h-11 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-red-400 focus:ring-2 focus:ring-red-500/10"
            />
            {query ? (
              <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); mobileInputRef.current?.focus() }} className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-1.5 py-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700">
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>
          <button
            type="button"
            aria-label="Close search"
            onClick={() => { setMobileOpen(false); setIsOpen(false) }}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-950"
          >
            <X className="h-5 w-5" />
          </button>
          {renderResultsPanel('global-search-results-mobile')}
        </div>
      )}
    </div>
  )
}
