import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { getPayloadClient } from '@/lib/data'
import { formatGBP } from '@/lib/money'
import { PageHeader, Badge } from '@/components/ui'

export const metadata: Metadata = { title: 'Classes and sport', description: 'Weekly badminton, table tennis, yoga, dance, language classes and bhajans at Bharat Hindu Samaj, mostly free for members.' }
export const revalidate = 300

const ORDER = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
const label = (d: string) => d[0].toUpperCase() + d.slice(1)
const t12 = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return `${h % 12 || 12}${m ? `.${String(m).padStart(2, '0')}` : ''}${h < 12 ? 'am' : 'pm'}`
}

/** Each class appears once, in the first group whose words match its name. */
const GROUPS: { id: string; title: string; intro: string; match: RegExp }[] = [
  { id: 'sport', title: 'Sport and games', intro: 'Courts and tables in our sports hall, and games for the whole family.', match: /badminton|table tennis|shakha|cricket|games/i },
  { id: 'fitness', title: 'Fitness and mindfulness', intro: 'Gentle exercise and stillness for body and mind, suitable for beginners.', match: /yoga|tai chi|meditation|fitness|zumba/i },
  { id: 'dance', title: 'Dance, music and culture', intro: 'Learn, perform and celebrate, from first steps to festival stage.', match: /dance|music|theatre|drama|art/i },
  { id: 'learning', title: 'Languages and learning', intro: 'Keep our languages and stories alive for the next generation.', match: /class|hindi|gujarati|sanskrit|tamil|telugu|language/i },
  { id: 'devotion', title: 'Bhajans and satsang', intro: 'Sing and pray together. Everyone is welcome to join in.', match: /bhajan|satsang|chalisa|kirtan|path/i },
]

export default async function ActivitiesPage() {
  const payload = await getPayloadClient()
  // Lunch club and support groups belong to Community services and Health & wellbeing, not here
  const { docs } = await payload.find({
    collection: 'services',
    where: { and: [{ category: { equals: 'class' } }, { availability: { equals: 'active' } }, { _status: { equals: 'published' } }, { name: { not_like: 'support group' } }] },
    sort: 'sortOrder',
    limit: 100,
    depth: 0,
  })
  const placed = new Set<number>()
  const groups = GROUPS.map((g) => {
    const items = docs.filter((s) => !placed.has(s.id) && g.match.test(s.name))
    items.forEach((s) => placed.add(s.id))
    return { ...g, items }
  })
  const other = docs.filter((s) => !placed.has(s.id))
  if (other.length) groups.push({ id: 'more', title: 'More activities', intro: 'Other regular sessions at the Mandir.', match: /.*/, items: other })
  const shown = groups.filter((g) => g.items.length)

  return (
    <>
      <PageHeader eyebrow="Be active @ BHS" title="Classes and sport" intro="Be active, stay social. Most sessions are free for BHS members; a voluntary £1 per session helps keep them running. Sign up so the organiser knows you are coming." />
      <div className="container-page py-12 sm:py-14">
        <nav aria-label="Jump to a type of activity" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ul className="flex gap-2 pb-1 sm:flex-wrap">
            {shown.map((g) => (
              <li key={g.id} className="shrink-0">
                <a href={`#${g.id}`} className="inline-flex min-h-11 items-center rounded-full border border-kumkum-200 bg-white px-4 text-sm font-semibold text-kumkum-800 hover:border-kumkum-700">
                  {g.title}
                </a>
              </li>
            ))}
            <li className="shrink-0">
              <a href="#youth-table-tennis" className="inline-flex min-h-11 items-center rounded-full border border-kumkum-200 bg-white px-4 text-sm font-semibold text-kumkum-800 hover:border-kumkum-700">
                Youth table tennis
              </a>
            </li>
          </ul>
        </nav>

        {shown.map((g) => (
          <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} className="mt-12 scroll-mt-28">
            <h2 id={`${g.id}-title`} className="text-3xl sm:text-4xl">
              {g.title}
            </h2>
            <p className="mt-2 max-w-2xl text-charcoal-600">{g.intro}</p>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((s) => {
                const days = [...(s.availableDays ?? [])].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))
                return (
                  <li key={s.id} className="card flex flex-col p-6">
                    <div className="flex flex-wrap gap-2">
                      {days.map((d) => (
                        <Badge key={d} tone="neutral">
                          {label(d).slice(0, 3)}
                        </Badge>
                      ))}
                    </div>
                    <h3 className="mt-3 font-serif text-2xl leading-tight">{s.name}</h3>
                    <p className="mt-1 font-semibold text-kumkum-800">
                      {s.earliestTime && s.latestTime ? `${t12(s.earliestTime)}–${t12(s.latestTime)}` : 'During Mandir opening times'}
                    </p>
                    {s.summary && <p className="mt-2 flex-1 text-sm text-charcoal-600">{s.summary}</p>}
                    <p className="mt-3 text-sm text-charcoal-600">{s.memberPrice ? `${formatGBP(s.memberPrice)} ${s.priceUnit ?? ''}`.trim() : 'Free for members'}</p>
                    <Link href={`/book/${s.slug}`} className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full border border-kumkum-200 font-semibold text-kumkum-800 hover:border-kumkum-700 hover:bg-kumkum-50">
                      Sign up<span className="sr-only"> for {s.name}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}

        <section id="youth-table-tennis" aria-labelledby="youth-table-tennis-title" className="mt-12 scroll-mt-28 rounded-3xl border border-kumkum-200 bg-white p-6 sm:p-8">
          <h2 id="youth-table-tennis-title" className="text-3xl sm:text-4xl">
            Youth table tennis club and coaching
          </h2>
          <p className="mt-3 max-w-3xl text-lg text-charcoal-700">
            Our youth table tennis club gives children and teenagers a friendly place to learn, play and compete. Whether they have never held a bat or already play for school, our volunteer coaches help every young player build skill, fitness and confidence.
          </p>
          <ul className="mt-5 grid gap-3 text-charcoal-700 sm:grid-cols-2">
            <li className="flex gap-2"><span aria-hidden="true" className="text-kumkum-700">●</span>Coaching for beginners and improvers: grip, footwork, serves and spin</li>
            <li className="flex gap-2"><span aria-hidden="true" className="text-kumkum-700">●</span>Club practice and friendly matches with players of a similar level</li>
            <li className="flex gap-2"><span aria-hidden="true" className="text-kumkum-700">●</span>Help for keen players to enter local leagues and tournaments</li>
            <li className="flex gap-2"><span aria-hidden="true" className="text-kumkum-700">●</span>Bats and balls provided; just bring trainers and a water bottle</li>
          </ul>
          <p className="mt-5 max-w-3xl text-charcoal-700">
            Sessions follow our <Link href="/safeguarding" className="font-semibold text-kumkum-800 underline">safeguarding policy</Link>, and a parent or carer completes a short form before a child joins. Ask us about days, times and age groups.
          </p>
          <Link href="/contact" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-kumkum-700 px-5 font-semibold text-white hover:bg-kumkum-800">
            Ask about joining
          </Link>
        </section>

        <div className="mt-16 grid items-center gap-8 rounded-3xl bg-ivory-200/70 p-6 sm:p-8 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl">Also at BHS</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-charcoal-700">
              <li>Summer outings: a beach trip, cricket and a family picnic</li>
              <li>Children’s theatre and festival plays</li>
              <li>Karaoke and social evenings</li>
            </ul>
            <p className="mt-4 text-charcoal-700">
              Looking for the lunch club or support groups? See <Link href="/community" className="font-semibold text-kumkum-800 underline">Community services</Link> and{' '}
              <Link href="/health-wellbeing" className="font-semibold text-kumkum-800 underline">Health and wellbeing</Link>.
            </p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
            <Image src="/images/shakha.jpg" alt="Children and parents playing Shakha family games" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
      </div>
    </>
  )
}
