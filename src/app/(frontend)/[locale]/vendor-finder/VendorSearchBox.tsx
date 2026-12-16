'use client'
import React, { useId, useMemo, useRef, useState } from 'react'
import { Building2, Search, Tag } from 'lucide-react'

export type Suggestion = { label: string; kind: 'vendor' | 'product'; count?: number }

const MAX = 8

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Bold the part of the suggestion that matches what was typed.
const Match = ({ text, query }: { text: string; query: string }) => {
  if (!query) return <>{text}</>
  const parts = text.split(new RegExp(`(${escapeRegExp(query)})`, 'i'))
  return (
    <>
      {parts.map((p, i) =>
        p.toLowerCase() === query.toLowerCase() ? (
          <strong key={i} className="font-semibold text-gray-900">
            {p}
          </strong>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        ),
      )}
    </>
  )
}

// Search bar with a suggestion dropdown built from the vendor directory
// (vendor names + product/brand tags), filtered in the browser as you type.
export const VendorSearchBox: React.FC<{ defaultValue: string; suggestions: Suggestion[] }> = ({
  defaultValue,
  suggestions,
}) => {
  const [value, setValue] = useState(defaultValue)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const formRef = useRef<HTMLFormElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()

  const matches = useMemo(() => {
    const q = value.trim().toLowerCase()
    if (!q) return []
    const scored = suggestions
      .map((s) => {
        const l = s.label.toLowerCase()
        const idx = l.indexOf(q)
        if (idx < 0) return null
        // Prefer: starts with query > a word starts with query > contains; vendors before products.
        const wordStart = idx === 0 || /[\s\-&/(]/.test(l[idx - 1] || '')
        const score = (idx === 0 ? 0 : wordStart ? 1 : 2) * 10 + (s.kind === 'vendor' ? 0 : 1)
        return { s, score }
      })
      .filter((x): x is { s: Suggestion; score: number } => x !== null)
      .sort((a, b) => a.score - b.score || a.s.label.localeCompare(b.s.label))
    return scored.slice(0, MAX).map((x) => x.s)
  }, [value, suggestions])

  const showList = open && matches.length > 0

  const choose = (s: Suggestion) => {
    setValue(s.label)
    setOpen(false)
    if (inputRef.current) inputRef.current.value = s.label
    // Let React flush the value, then submit the normal GET form.
    requestAnimationFrame(() => formRef.current?.requestSubmit())
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showList) {
      if (e.key === 'ArrowDown' && matches.length) {
        setOpen(true)
        setActive(0)
        e.preventDefault()
      }
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => (a + 1) % matches.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (a <= 0 ? matches.length - 1 : a - 1))
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault()
      choose(matches[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
      setActive(-1)
    }
  }

  return (
    <form
      ref={formRef}
      method="GET"
      action="/vendor-finder"
      role="search"
      className="relative mt-8 flex max-w-3xl gap-2 rounded-full bg-white p-1.5 shadow-lg"
    >
      <Search aria-hidden className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
      <input
        ref={inputRef}
        type="search"
        name="q"
        value={value}
        autoFocus
        autoComplete="off"
        placeholder="Search a vendor, product or brand…"
        aria-label="Search vendors and products"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
        onChange={(e) => {
          setValue(e.target.value)
          setOpen(true)
          setActive(-1)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={onKeyDown}
        className="h-12 min-w-0 flex-1 rounded-full bg-transparent pl-11 pr-3 text-gray-900 outline-none placeholder:text-gray-400"
      />
      <button
        type="submit"
        className="h-12 shrink-0 rounded-full bg-primary_red px-6 font-semibold text-white transition-colors hover:bg-secondary_red sm:px-8"
      >
        Search
      </button>

      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-gray-200 bg-white py-2 text-left shadow-2xl"
        >
          {matches.map((s, i) => {
            const Icon = s.kind === 'vendor' ? Building2 : Tag
            return (
              <li
                key={`${s.kind}-${s.label}`}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => {
                  e.preventDefault()
                  choose(s)
                }}
                onMouseEnter={() => setActive(i)}
                className={`flex cursor-pointer items-center gap-3 px-5 py-2.5 text-gray-700 ${i === active ? 'bg-red-50' : ''}`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${s.kind === 'vendor' ? 'bg-red-50 text-primary_red' : 'bg-gray-100 text-gray-500'}`}
                >
                  <Icon aria-hidden className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1 truncate">
                  <Match text={s.label} query={value.trim()} />
                </span>
                <span className="shrink-0 text-xs text-gray-400">
                  {s.kind === 'vendor' ? 'Vendor' : `Product · ${s.count} vendor${s.count === 1 ? '' : 's'}`}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </form>
  )
}
