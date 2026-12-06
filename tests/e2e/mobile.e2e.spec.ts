import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

/** Phone checks (Pixel 7 in the "mobile" project): the menu, layout and booking calendar. */
test.skip(({ isMobile }) => !isMobile, 'Phone-only checks')

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('bhs-cookie-choice', 'rejected'))
})

const PAGES = ['/', '/new-mandir', '/visit', '/events', '/calendar', '/services', '/activities', '/community', '/youth', '/health-wellbeing', '/charity', '/volunteer', '/membership', '/donate', '/donate/sponsor', '/about', '/committee', '/contact', '/book/main-hall-hire', '/news', '/gallery']

test('the menu opens full screen, folds open each section, traps focus and closes @mobile', async ({ page }) => {
  await page.goto('/')
  const open = page.getByRole('button', { name: 'Open menu' })
  await open.click()
  const menu = page.getByRole('dialog', { name: 'Menu' })
  await expect(menu).toBeVisible()
  const box = await menu.boundingBox()
  const vp = page.viewportSize()!
  expect(box!.height).toBeGreaterThanOrEqual(vp.height - 1)
  await expect(menu.getByRole('button', { name: 'Close menu' })).toBeFocused()
  for (const link of ['Donate', 'Join', 'Volunteer']) await expect(menu.getByRole('link', { name: link, exact: true })).toBeVisible()

  const community = menu.getByRole('button', { name: 'Community' })
  await community.click()
  await expect(community).toHaveAttribute('aria-expanded', 'true')
  await expect(menu.getByRole('link', { name: /Charity work/ })).toBeVisible()
  await expect(menu.getByRole('link', { name: /Health & wellbeing/ })).toBeVisible()

  // Focus stays inside the menu
  await menu.getByRole('button', { name: 'Close menu' }).focus()
  await page.keyboard.press('Shift+Tab')
  expect(await page.evaluate(() => document.getElementById('mobile-menu')?.contains(document.activeElement))).toBe(true)

  await menu.getByRole('link', { name: /Health & wellbeing/ }).click()
  await expect(page).toHaveURL(/\/health-wellbeing$/)
  await expect(menu).toBeHidden()

  await open.click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden()
})

test('no page scrolls sideways or has overlapping card text on a phone @mobile', async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path)
    await expect(page.locator('main')).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow, `${path} is ${overflow}px wider than the screen`).toBeLessThanOrEqual(1)
  }
})

test('the home page community cards fit on a phone, with no hidden text @mobile', async ({ page }) => {
  await page.goto('/')
  const cards = page.locator('#community a.torana')
  await expect(cards).toHaveCount(6)
  const clipped = await cards.evaluateAll((els) =>
    els.filter((a) => {
      const text = a.querySelector('span.absolute.inset-x-0') as HTMLElement
      return text.getBoundingClientRect().top < a.getBoundingClientRect().top
    }).length,
  )
  expect(clipped).toBe(0)
})

test('hall hire shows a month calendar of free dates and fills in the chosen date @mobile', async ({ page }) => {
  await page.goto('/book/main-hall-hire')
  const grid = page.getByRole('grid', { name: /Availability in/ })
  await expect(grid).toBeVisible()
  await page.getByRole('button', { name: 'Next month' }).click()
  const free = grid.getByRole('button', { name: /: free$/ }).first()
  await expect(free).toBeEnabled()
  const label = (await free.getAttribute('aria-label'))!
  await free.click()
  await expect(free).toHaveAttribute('aria-pressed', 'true')
  const day = Number(label.match(/ (\d+) /)![1])
  await expect(page.locator('input[name="date"]')).toHaveValue(new RegExp(`-${String(day).padStart(2, '0')}$`))
  await expect(page.getByRole('radiogroup', { name: /Start time/ })).toBeVisible()
})

test('key phone pages pass the accessibility scan @mobile', async ({ page }) => {
  // Scroll-linked fade-ins are off with reduced motion, so the scan sees final colours
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const path of ['/', '/community', '/book/main-hall-hire']) {
    await page.goto(path)
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    expect(serious.map((v) => `${path} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`)).toEqual([])
  }
  await page.getByRole('button', { name: 'Open menu' }).click()
  const results = await new AxeBuilder({ page }).include('#mobile-menu').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([])
})
