/**
 * Content update (November 2026, community and charity separated): six home page community cards,
 * the Charity work page (charity only), the Community services page and a new Health and
 * wellbeing page. Replaces the sections of those pages with the seed content.
 * Run with `npm run content:community` (or `npm run supabase content:community` for production).
 */
import 'dotenv/config'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'
import config from '../../src/payload.config'
import { COMMUNITY_CARDS } from '../homeCards'
import { PAGES } from '../content'
import { lexical } from '../lexical'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const payload = await getPayload({ config })
const ctx = { skipAudit: true, skipRevalidate: true }

const ALT: Record<string, string> = {
  'nhs-deliveries.jpg': 'Volunteers delivering food to NHS teams',
  'aarti-thali.jpg': 'An aarti thali with lit diyas on marigold petals',
  'kids-theatre.jpg': 'Children performing in the kids theatre',
  'table-tennis.jpg': 'Seniors playing table tennis in the hall',
}

/** The media item for a seed image, uploading it first if this database does not have it yet. */
async function mediaId(file: string): Promise<number | undefined> {
  const found = await payload.find({ collection: 'media', where: { filename: { like: file.replace(/\.jpg$/, '') } }, limit: 1, depth: 0, overrideAccess: true })
  if (found.docs[0]) return found.docs[0].id as number
  const doc = await payload.create({
    collection: 'media',
    data: { alt: ALT[file] ?? file.replace(/[-_]/g, ' ').replace(/\.jpg$/, '') },
    filePath: path.resolve(dirname, '../assets', file),
    overrideAccess: true,
    context: { ...ctx },
  })
  return doc.id as number
}

const activityCards = []
for (const { file, ...card } of COMMUNITY_CARDS) activityCards.push({ ...card, image: await mediaId(file) })
await payload.updateGlobal({ slug: 'home-page', data: { activityCards, _status: 'published' }, overrideAccess: true, context: { ...ctx } })

for (const slug of ['charity', 'community', 'health-wellbeing']) {
  const p = PAGES.find((x) => x.slug === slug)!
  const sections = []
  for (const s of p.sections) {
    if (s.blockType === 'text') sections.push({ blockType: 'text', heading: s.heading, body: lexical(s.body) })
    else if (s.blockType === 'imageText') sections.push({ blockType: 'imageText', heading: s.heading, body: lexical(s.body), image: await mediaId(s.image), imageSide: s.imageSide ?? 'right' })
    else if (s.blockType === 'cards') {
      const items = []
      for (const { file, ...c } of s.items) items.push({ ...c, image: await mediaId(file) })
      sections.push({ ...s, items })
    } else sections.push(s)
  }
  const data = { title: p.title, slug: p.slug, eyebrow: p.eyebrow, intro: p.intro, heroImage: p.hero ? await mediaId(p.hero) : undefined, sections, _status: 'published' as const }
  const existing = (await payload.find({ collection: 'pages', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (existing) await payload.update({ collection: 'pages', id: existing.id, data: data as never, overrideAccess: true, context: { ...ctx } })
  else await payload.create({ collection: 'pages', data: data as never, overrideAccess: true, context: { ...ctx } })
  payload.logger.info(`${existing ? 'Updated' : 'Created'} /${slug}`)
}
payload.logger.info(`Home community cards: ${activityCards.length}`)
process.exit(0)
