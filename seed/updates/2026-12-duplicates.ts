/**
 * Content update (December 2026, duplicates removed): Community services and Health and wellbeing
 * rebuilt from the seed, the home page "Serving all" card becomes "Youth engagement", and badminton
 * and table tennis runs every day during Mandir opening times. Safe to run more than once.
 * Run with `npm run content:duplicates` (or `node scripts/supabase.mjs content:duplicates` for production).
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../../src/payload.config'
import { COMMUNITY_CARDS } from '../homeCards'
import { PAGES } from '../content'
import { lexical } from '../lexical'

const payload = await getPayload({ config })
const ctx = { skipAudit: true, skipRevalidate: true }

const mediaId = async (file: string) =>
  (await payload.find({ collection: 'media', where: { filename: { like: file.replace(/\.jpg$/, '') } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]?.id as number | undefined

for (const slug of ['community', 'health-wellbeing']) {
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
  const page = (await payload.find({ collection: 'pages', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  await payload.update({ collection: 'pages', id: page.id, data: { sections, _status: 'published' } as never, overrideAccess: true, context: { ...ctx } })
  payload.logger.info(`Updated /${slug}`)
}

// Replace only the "Serving all" card, keeping any other cards editors have changed
const home = await payload.findGlobal({ slug: 'home-page', depth: 0, overrideAccess: true })
const youth = COMMUNITY_CARDS.find((c) => c.title === 'Youth engagement')!
const cards = (home.activityCards ?? []).map((c) => (c.title === 'Serving all' ? { ...c, title: youth.title, text: youth.text, href: youth.href } : c))
await payload.updateGlobal({ slug: 'home-page', data: { activityCards: cards, _status: 'published' } as never, overrideAccess: true, context: { ...ctx } })
payload.logger.info('Home card: Youth engagement')

const badminton = (await payload.find({ collection: 'services', where: { name: { equals: 'Badminton and table tennis' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
if (badminton) {
  await payload.update({
    collection: 'services',
    id: badminton.id,
    data: {
      availableDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      earliestTime: null,
      latestTime: null,
      summary: 'Every day during Mandir opening times. Free for BHS members. A voluntary contribution of £1 per session helps keep activities running.',
      _status: 'published',
    } as never,
    overrideAccess: true,
    context: { ...ctx },
  })
  payload.logger.info('Badminton: every day during opening times')
}
process.exit(0)
