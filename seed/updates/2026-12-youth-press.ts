/**
 * Content update (December 2026): Youth engagement and latest Facebook posts on Community services,
 * "In the press" links on /news, GoFundMe legal fund link hidden, and spelling fixes in events and
 * the daily rituals FAQ. Safe to run more than once.
 * Run with `npm run content:youth-press` (or `node scripts/supabase.mjs content:youth-press` for production).
 */
import 'dotenv/config'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'
import config from '../../src/payload.config'
import { PAGES, PRESS_COVERAGE } from '../content'
import { lexical } from '../lexical'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const payload = await getPayload({ config })
const ctx = { skipAudit: true, skipRevalidate: true }

async function mediaId(file: string): Promise<number | undefined> {
  const found = await payload.find({ collection: 'media', where: { filename: { like: file.replace(/\.jpg$/, '') } }, limit: 1, depth: 0, overrideAccess: true })
  if (found.docs[0]) return found.docs[0].id as number
  const doc = await payload.create({ collection: 'media', data: { alt: file.replace(/[-_]/g, ' ').replace(/\.jpg$/, '') }, filePath: path.resolve(dirname, '../assets', file), overrideAccess: true, context: { ...ctx } })
  return doc.id as number
}

// 1. Community services page, rebuilt from the seed (no editor changes since the November update)
const p = PAGES.find((x) => x.slug === 'community')!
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
const community = (await payload.find({ collection: 'pages', where: { slug: { equals: 'community' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
await payload.update({ collection: 'pages', id: community.id, data: { sections, _status: 'published' } as never, overrideAccess: true, context: { ...ctx } })
payload.logger.info('Updated /community')

// 2. Press coverage, skipping links already added
let added = 0
for (const item of PRESS_COVERAGE) {
  const exists = await payload.find({ collection: 'news', where: { externalUrl: { equals: item.url } }, limit: 1, depth: 0, overrideAccess: true })
  if (exists.docs.length) continue
  await payload.create({ collection: 'news', data: { _status: 'published', title: item.title, category: 'press', source: item.source, externalUrl: item.url, publishedAt: new Date(item.date).toISOString() }, overrideAccess: true, context: { ...ctx } })
  added++
}
payload.logger.info(`Press links added: ${added}`)

// 3. Hide the GoFundMe legal fund link on the home page (an editor can switch it back on)
const appeal = await payload.findGlobal({ slug: 'appeal', depth: 0, overrideAccess: true })
await payload.updateGlobal({ slug: 'appeal', data: { gofundme: { ...appeal.gofundme, show: false }, _status: 'published' } as never, overrideAccess: true, context: { ...ctx } })
payload.logger.info('GoFundMe link hidden')

// 4. Spelling: consistent transliterations
const fix = (t: string) => t.replace(/Poornima/g, 'Purnima').replace(/Narsimha/g, 'Narasimha').replace(/Navgrah\b/g, 'Navagraha').replace(/Shraad\b/g, 'Shraddh').replace(/is part of puja,/g, 'is part of pooja,')
const events = await payload.find({ collection: 'events', limit: 1000, depth: 0, overrideAccess: true })
for (const e of events.docs) {
  const title = fix(e.title)
  const summary = e.summary ? fix(e.summary) : e.summary
  if (title !== e.title || summary !== e.summary) {
    await payload.update({ collection: 'events', id: e.id, data: { title, summary, _status: 'published' } as never, overrideAccess: true, context: { ...ctx } })
    payload.logger.info(`Event spelling: ${title}`)
  }
}
const rituals = (await payload.find({ collection: 'pages', where: { slug: { equals: 'daily-rituals' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
if (rituals) {
  const before = JSON.stringify(rituals.sections)
  const after = fix(before)
  if (after !== before) {
    await payload.update({ collection: 'pages', id: rituals.id, data: { sections: JSON.parse(after), _status: 'published' } as never, overrideAccess: true, context: { ...ctx } })
    payload.logger.info('Daily rituals FAQ spelling fixed')
  }
}
process.exit(0)
