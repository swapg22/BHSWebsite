/**
 * Content update (December 2026, one page per community topic): rebuilds Community services,
 * Charity work and Health and wellbeing from the seed, creates the Youth engagement page, and sets
 * the six home page picture cards. Safe to run more than once.
 * Run with `npm run content:one-page-each` (or `node scripts/supabase.mjs content:one-page-each` for production).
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

/** The media item for a seed image, uploading it first if this database does not have it yet. */
async function mediaId(file: string): Promise<number | undefined> {
  const found = await payload.find({ collection: 'media', where: { filename: { like: file.replace(/\.jpg$/, '') } }, limit: 1, depth: 0, overrideAccess: true })
  if (found.docs[0]) return found.docs[0].id as number
  const doc = await payload.create({ collection: 'media', data: { alt: file.replace(/[-_]/g, ' ').replace(/\.jpg$/, '') }, filePath: path.resolve(dirname, '../assets', file), overrideAccess: true, context: { ...ctx } })
  return doc.id as number
}

for (const slug of ['community', 'youth', 'charity', 'health-wellbeing']) {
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

const activityCards = []
for (const { file, ...card } of COMMUNITY_CARDS) activityCards.push({ ...card, image: await mediaId(file) })
await payload.updateGlobal({ slug: 'home-page', data: { activityCards, _status: 'published' } as never, overrideAccess: true, context: { ...ctx } })
payload.logger.info(`Home picture cards: ${activityCards.map((c) => c.title).join(', ')}`)
process.exit(0)
