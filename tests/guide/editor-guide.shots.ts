/**
 * Takes the screenshots for the editor's guide, signed in as the seeded test editor.
 * Run against the local site after `npm run reset`:
 *   npx playwright test -c tests/guide/playwright.guide.config.ts
 * Pictures are written to docs/editor-guide/.
 */
import { test, expect, type Page } from '@playwright/test'
import 'dotenv/config'

const OUT = 'docs/editor-guide'
const shot = (page: Page, name: string) => page.screenshot({ path: `${OUT}/${name}.png` })

test('editor guide screenshots', async ({ page }) => {
  test.setTimeout(240_000)
  await page.addInitScript(() => localStorage.setItem('bhs-cookie-choice', 'rejected'))
  await page.emulateMedia({ reducedMotion: 'reduce' })

  // 1. Sign in
  await page.goto('/staff/login')
  await expect(page.getByRole('main').getByRole('textbox', { name: /^Email/ })).toBeVisible()
  await shot(page, '01-sign-in')
  await page.getByRole('main').getByRole('textbox', { name: /^Email/ }).fill(process.env.SEED_EDITOR_EMAIL!)
  await page.getByRole('main').getByRole('textbox', { name: /^Password/ }).fill(process.env.SEED_EDITOR_PASSWORD!)
  await page.getByRole('button', { name: /sign in/i }).click()
  await page.waitForURL(/\/admin/)
  await page.waitForLoadState('networkidle')
  await page.getByRole('heading', { name: /Namaste/ }).waitFor()
  await page.waitForTimeout(1500)

  // 2. Dashboard
  await shot(page, '02-dashboard')

  // 3. Settings > Home page
  await page.goto('/admin/globals/home-page')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(1500)
  await shot(page, '03-home-page-settings')

  // 4. The picture cards list
  const cards = page.locator('#field-activityCards')
  await cards.scrollIntoViewIfNeeded()
  await page.mouse.wheel(0, -120)
  await page.waitForTimeout(600)
  await shot(page, '04-picture-cards')

  // 5. The Sports and classes card (the sixth card)
  const row = page.locator('#activityCards-row-5')
  const at = async (el: ReturnType<typeof page.locator>, offset = 120) => {
    await el.scrollIntoViewIfNeeded()
    await page.evaluate((o) => window.scrollBy(0, -o), offset)
    await page.waitForTimeout(500)
  }
  await at(row, 80)
  await shot(page, '05-card-open')

  // 6. Remove the old photo, then choose one from the library
  await row.locator('.upload-relationship-details__remove').click()
  await page.waitForTimeout(600)
  await at(row, 80)
  await shot(page, '06a-photo-removed')
  await row.getByRole('button', { name: /choose from existing/i }).click()
  await page.waitForTimeout(1800)
  await shot(page, '06-media-library')
  await page.getByPlaceholder('Search by File Name').last().fill('table')
  await page.waitForTimeout(1800)
  await shot(page, '06b-media-search')
  await page.getByText('table-tennis.webp').last().click()
  await page.waitForTimeout(1500)
  await at(row, 80)
  await shot(page, '07-new-photo-chosen')

  // 7. Ready for review, then Save draft
  const ready = page.getByLabel('Ready for review')
  if (await ready.count()) {
    await ready.scrollIntoViewIfNeeded()
    await ready.check()
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(400)
  await shot(page, '08-ready-for-review')
  await page.getByRole('button', { name: /save draft/i }).first().click()
  await page.waitForTimeout(1500)
  await shot(page, '09-draft-saved')

  // 9. Versions tab, for undoing changes
  await page.goto('/admin/globals/home-page/versions')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(1200)
  await shot(page, '11-versions')

  // 10. Changes awaiting approval list
  await page.goto('/admin/collections/change-requests')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(1200)
  await shot(page, '12-changes-awaiting-approval')
})
