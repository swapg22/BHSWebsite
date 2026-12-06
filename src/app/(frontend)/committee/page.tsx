import type { Metadata } from 'next'
import Image from 'next/image'
import type { Media } from '@/payload-types'
import { getGovernance, mediaUrl } from '@/lib/data'
import { PageHeader } from '@/components/ui'

export const metadata: Metadata = { title: 'Committee and trustees', description: 'The volunteers who run Bharat Hindu Samaj.' }
export const revalidate = 300

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
}

function People({ title, people }: { title: string; people: { name: string; role?: string | null; photo?: number | Media | null; photoConsent?: boolean | null }[] }) {
  return (
    <section aria-labelledby={`h-${title}`} className="reveal">
      <h2 id={`h-${title}`} className="mb-6 text-3xl">
        {title}
      </h2>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {people.map((p) => {
          const photo = p.photoConsent ? mediaUrl(p.photo as Media, 'thumb') : null
          return (
            <li key={p.name} className="card flex flex-col items-center p-5 text-center">
              {photo ? (
                <Image src={photo} alt="" width={96} height={96} className="h-24 w-24 rounded-full object-cover" />
              ) : (
                <span aria-hidden="true" className="grid h-24 w-24 place-items-center rounded-full bg-kumkum-50 font-serif text-3xl text-kumkum-800">
                  {initials(p.name)}
                </span>
              )}
              <p className="mt-4 font-semibold">{p.name}</p>
              {p.role && <p className="text-sm text-charcoal-600">{p.role}</p>}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default async function CommitteePage() {
  const g = await getGovernance()
  const committee = g.committee ?? []
  const executives = committee.filter((c) => c.role && !/committee member/i.test(c.role))
  const members = committee.filter((c) => !c.role || /committee member/i.test(c.role))
  return (
    <>
      <PageHeader
        eyebrow="About us"
        title="Committee and trustees"
        intro="Every festival, class and act of seva at Bharat Hindu Samaj happens because volunteers give their evenings, weekends and skills, unpaid and with heart. Our elected committee and trustees carry that commitment with great responsibility: caring for the Mandir and its finances, protecting the people we serve, and answering to our members at the Annual General Meeting each year."
      />
      <div className="container-page space-y-16 py-14">
        <People title="Executive committee" people={executives} />
        <People title="Committee members" people={members} />
        <People title="Trustees" people={g.trustees ?? []} />
      </div>
    </>
  )
}
