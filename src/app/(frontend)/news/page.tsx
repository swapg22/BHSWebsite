import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import type { Media } from '@/payload-types'
import { getPayloadClient, mediaAlt, mediaUrl } from '@/lib/data'
import { PageHeader, Badge } from '@/components/ui'

export const metadata: Metadata = { title: 'News and press releases', description: 'News, press releases and media coverage of Bharat Hindu Samaj, Peterborough.' }
export const revalidate = 300

const date = (d: string) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' }).format(new Date(d))

export default async function NewsPage() {
  const payload = await getPayloadClient()
  const published = { _status: { equals: 'published' } }
  const [{ docs }, { docs: press }] = await Promise.all([
    payload.find({ collection: 'news', where: { and: [published, { category: { not_equals: 'press' } }] }, sort: '-publishedAt', limit: 30, depth: 1 }),
    payload.find({ collection: 'news', where: { and: [published, { category: { equals: 'press' } }] }, sort: '-publishedAt', limit: 50, depth: 0 }),
  ])
  return (
    <>
      <PageHeader eyebrow="About us" title="News and press releases" intro="Our own news and statements, and what newspapers, radio and television have said about Bharat Hindu Samaj." />
      <div className="container-page space-y-16 py-14">
        <section aria-labelledby="our-news">
          <h2 id="our-news" className="mb-6 text-3xl sm:text-4xl">
            News and press releases
          </h2>
          {docs.length === 0 && <p className="text-charcoal-600">No news yet.</p>}
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {docs.map((n) => {
              const cover = mediaUrl(n.cover as Media, 'card')
              return (
                <li key={n.id} className="reveal">
                  <article className="card group relative h-full overflow-hidden">
                    <div className="relative aspect-[16/10] bg-ivory-200">{cover && <Image src={cover} alt={mediaAlt(n.cover as Media)} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />}</div>
                    <div className="p-6">
                      <div className="flex items-center gap-2 text-sm text-charcoal-500">
                        {n.category === 'appeal' && <Badge tone="gold">Appeal update</Badge>}
                        {n.category === 'press-release' && <Badge tone="gold">Press release</Badge>}
                        {n.publishedAt && <time dateTime={n.publishedAt}>{date(n.publishedAt)}</time>}
                      </div>
                      <h3 className="mt-2 font-serif text-2xl">
                        <Link href={`/news/${n.slug}`} className="after:absolute after:inset-0 group-hover:text-kumkum-800">
                          {n.title}
                        </Link>
                      </h3>
                      {n.excerpt && <p className="mt-2 text-charcoal-600">{n.excerpt}</p>}
                    </div>
                  </article>
                </li>
              )
            })}
          </ul>
        </section>

        {press.length > 0 && (
          <section aria-labelledby="in-the-press">
            <h2 id="in-the-press" className="mb-2 text-3xl sm:text-4xl">
              In the press
            </h2>
            <p className="mb-6 max-w-3xl text-charcoal-600">Articles by other publishers open on their websites. Their content and views are their own.</p>
            <ul className="divide-y divide-ivory-300 overflow-hidden rounded-3xl border border-ivory-300 bg-white">
              {press.map((n) => (
                <li key={n.id} className="p-5 sm:p-6">
                  <p className="text-sm text-charcoal-500">
                    {n.source}
                    {n.source && n.publishedAt && ' · '}
                    {n.publishedAt && <time dateTime={n.publishedAt}>{date(n.publishedAt)}</time>}
                  </p>
                  <a href={n.externalUrl ?? '#'} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block font-serif text-xl text-charcoal-900 hover:text-kumkum-800 hover:underline">
                    {n.title}
                    <span className="sr-only"> (opens {n.source ?? 'the publisher’s website'} in a new tab)</span>
                  </a>
                  {n.excerpt && <p className="mt-1 text-charcoal-600">{n.excerpt}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  )
}
