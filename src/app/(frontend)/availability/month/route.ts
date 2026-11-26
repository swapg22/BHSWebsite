import { getPayloadClient } from '@/lib/data'
import { getBusyIntervals } from '@/lib/calendar'
import { ukDateTime } from '@/lib/booking'
import { rateLimit } from '@/lib/rateLimit'

const tz = 'Europe/London'
const ymd = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(d)
const minutes = (d: Date) => {
  const p = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).formatToParts(d)
  return Number(p.find((x) => x.type === 'hour')?.value) * 60 + Number(p.find((x) => x.type === 'minute')?.value)
}

// Bookable hours for the hall and Mandir: 9am to 10pm. A day is "full" with no 2-hour gap left.
const OPEN = 9 * 60
const CLOSE = 22 * 60
const MIN_GAP = 120

/**
 * Free, part-booked and fully booked days in one month for a venue (FR-17), so visitors can see
 * dates before they send a request. Times only: no names or booking details are exposed.
 */
export async function GET(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'local'
  if (!rateLimit(`avail-month:${ip}`, 30, 60_000).ok) return Response.json({ error: 'Too many requests' }, { status: 429 })
  const url = new URL(req.url)
  const month = url.searchParams.get('month') ?? ''
  const venue = url.searchParams.get('venue') ?? 'main-hall'
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || !['mandir', 'main-hall', 'sports-hall', 'kitchen'].includes(venue)) {
    return Response.json({ error: 'Invalid request' }, { status: 400 })
  }
  const [y, m] = month.split('-').map(Number)
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const from = ukDateTime(`${month}-01`, '00:00')
  const to = new Date(ukDateTime(`${month}-${String(days).padStart(2, '0')}`, '00:00').getTime() + 864e5)
  // Only the next 12 months can be booked; refuse anything far outside that window
  const now = Date.now()
  if (to.getTime() < now - 31 * 864e5 || from.getTime() > now + 400 * 864e5) return Response.json({ error: 'Invalid request' }, { status: 400 })

  const payload = await getPayloadClient()
  const busy = await getBusyIntervals(payload, venue, from, to)

  const out: Record<string, { status: 'free' | 'partial' | 'full'; busy: { start: string; end: string }[] }> = {}
  for (let d = 1; d <= days; d++) {
    const date = `${month}-${String(d).padStart(2, '0')}`
    const dayStart = ukDateTime(date, '00:00')
    const dayEnd = new Date(dayStart.getTime() + 864e5)
    const ranges = busy
      .filter((b) => b.start < dayEnd && b.end > dayStart)
      .map((b) => [b.start <= dayStart ? 0 : minutes(b.start), b.end >= dayEnd ? 1440 : minutes(b.end)] as [number, number])
      .sort((a, b) => a[0] - b[0])
    // Longest free stretch inside opening hours
    let cursor = OPEN
    let longest = 0
    for (const [s, e] of ranges) {
      if (e <= OPEN || s >= CLOSE) continue
      longest = Math.max(longest, Math.max(OPEN, s) - cursor)
      cursor = Math.max(cursor, Math.min(CLOSE, e))
    }
    longest = Math.max(longest, CLOSE - cursor)
    const status = ranges.length === 0 ? 'free' : longest < MIN_GAP ? 'full' : 'partial'
    const fmt = (n: number) => `${String(Math.floor(Math.min(n, 1439) / 60)).padStart(2, '0')}:${String(Math.min(n, 1439) % 60).padStart(2, '0')}`
    out[date] = { status, busy: ranges.map(([s, e]) => ({ start: fmt(s), end: fmt(e) })) }
  }
  return Response.json({ month, venue, today: ymd(new Date()), days: out }, { headers: { 'Cache-Control': 'no-store' } })
}
