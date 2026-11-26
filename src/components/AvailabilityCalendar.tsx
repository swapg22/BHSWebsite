'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

type Day = { status: 'free' | 'partial' | 'full'; busy: { start: string; end: string }[] }

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const monthLabel = (m: string) => new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${m}-01T12:00:00Z`))
const dayLabel = (d: string) => new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${d}T12:00:00Z`))
const shift = (m: string, by: number) => {
  const [y, mo] = m.split('-').map(Number)
  const d = new Date(Date.UTC(y, mo - 1 + by, 1))
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
}
const STATUS_TEXT = { free: 'free', partial: 'partly booked', full: 'fully booked' } as const

/**
 * Month view of free and booked days for a venue, read from /availability/month. Choosing a day
 * fills the booking form's date. Shows times only, never who has booked.
 */
export function AvailabilityCalendar({ venue, minDate, maxDate, selected, onPick }: { venue: string; minDate: string; maxDate: string; selected: string; onPick: (date: string) => void }) {
  const [month, setMonth] = useState((selected || minDate).slice(0, 7))
  const [data, setData] = useState<{ key: string; days: Record<string, Day> } | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const key = `${venue}|${month}`
  const days = data?.key === key ? data.days : null

  useEffect(() => {
    const ctrl = new AbortController()
    fetch(`/availability/month?venue=${encodeURIComponent(venue)}&month=${month}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) => setData({ key: `${venue}|${month}`, days: d.days ?? {} }))
      .catch((e) => {
        if (e?.name !== 'AbortError') setFailed(`${venue}|${month}`)
      })
    return () => ctrl.abort()
  }, [venue, month])

  const [y, mo] = month.split('-').map(Number)
  const count = new Date(Date.UTC(y, mo, 0)).getUTCDate()
  const lead = (new Date(Date.UTC(y, mo - 1, 1)).getUTCDay() + 6) % 7
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)]
  const canPrev = month > minDate.slice(0, 7)
  const canNext = month < maxDate.slice(0, 7)
  const picked = selected && days?.[selected]

  return (
    <div className="rounded-2xl border border-ivory-300 bg-ivory-50 p-3 sm:p-4">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => setMonth(shift(month, -1))} disabled={!canPrev} className="grid h-11 w-11 cursor-pointer place-items-center rounded-full hover:bg-ivory-200 disabled:cursor-not-allowed disabled:opacity-30">
          <ChevronLeft aria-hidden="true" className="h-5 w-5" />
          <span className="sr-only">Previous month</span>
        </button>
        <h3 className="font-serif text-xl" aria-live="polite">
          {monthLabel(month)}
        </h3>
        <button type="button" onClick={() => setMonth(shift(month, 1))} disabled={!canNext} className="grid h-11 w-11 cursor-pointer place-items-center rounded-full hover:bg-ivory-200 disabled:cursor-not-allowed disabled:opacity-30">
          <ChevronRight aria-hidden="true" className="h-5 w-5" />
          <span className="sr-only">Next month</span>
        </button>
      </div>

      <div role="grid" aria-label={`Availability in ${monthLabel(month)}`} className="mt-2">
        <div role="row" className="grid grid-cols-7 text-center text-xs font-semibold text-charcoal-500">
          {WEEKDAYS.map((w) => (
            <span key={w} role="columnheader" className="py-1">
              {w}
            </span>
          ))}
        </div>
        <div role="row" className="grid grid-cols-7 gap-1">
          {cells.map((d, i) => {
            if (!d) return <span key={`x${i}`} role="gridcell" aria-hidden="true" />
            const info = days?.[d]
            const outside = d < minDate || d > maxDate
            const full = info?.status === 'full'
            const tone = outside
              ? 'font-normal text-charcoal-400 opacity-60'
              : !info
                ? 'bg-white text-charcoal-500'
                : full
                  ? 'bg-kumkum-100 text-kumkum-800 line-through'
                  : info.status === 'partial'
                    ? 'bg-marigold-100 text-charcoal-900'
                    : 'bg-tulsi-100 text-charcoal-900'
            return (
              <span key={d} role="gridcell">
                <button
                  type="button"
                  disabled={outside || full || !info}
                  onClick={() => onPick(d)}
                  aria-pressed={selected === d}
                  aria-label={`${dayLabel(d)}: ${outside ? 'not bookable' : info ? STATUS_TEXT[info.status] : 'loading'}`}
                  className={`flex h-11 w-full items-center justify-center rounded-lg text-sm font-semibold transition-colors enabled:cursor-pointer enabled:hover:ring-2 enabled:hover:ring-kumkum-400 disabled:cursor-not-allowed ${tone} ${selected === d ? 'ring-2 ring-kumkum-700' : ''}`}
                >
                  {Number(d.slice(8))}
                </button>
              </span>
            )
          })}
        </div>
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-charcoal-600">
        <li className="flex items-center gap-1.5"><span aria-hidden="true" className="h-3 w-3 rounded bg-tulsi-100 ring-1 ring-tulsi-300" />Free</li>
        <li className="flex items-center gap-1.5"><span aria-hidden="true" className="h-3 w-3 rounded bg-marigold-100 ring-1 ring-marigold-300" />Partly booked</li>
        <li className="flex items-center gap-1.5"><span aria-hidden="true" className="h-3 w-3 rounded bg-kumkum-100 ring-1 ring-kumkum-300" />Fully booked</li>
      </ul>
      {failed === key && <p className="mt-2 text-sm text-kumkum-800">The calendar could not be loaded. You can still choose a date below.</p>}
      {picked && picked.busy.length > 0 && (
        <p className="mt-2 text-sm text-charcoal-700">
          Already booked on {dayLabel(selected)}: {picked.busy.map((b) => `${b.start}–${b.end}`).join(', ')}
        </p>
      )}
    </div>
  )
}
