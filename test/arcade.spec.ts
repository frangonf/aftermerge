import { test, expect } from '@playwright/test'
import { routes } from './arcade-routes'

test('all five games are playable and can be revisited from the case files', async ({
  page,
}, testInfo) => {
  test.setTimeout(110_000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const shot = async (name: string) => {
    if (process.env.ARCADE_SHOTS)
      await page.screenshot({
        path: process.env.ARCADE_SHOTS + '/' + testInfo.project.name + '-' + name + '.png',
        fullPage: true,
      })
  }
  const fits = async () =>
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.goto('/')
  await page.getByRole('link', { name: 'Play Patch Arcade' }).click()
  await expect(page.locator('.box')).toHaveCount(5)
  await fits()
  await shot('home')
  const press = async (key: string) =>
    page.locator('button[data-do="' + key + '"]').click({ timeout: 4000 })
  for (const { id, miss, recovery, rounds } of routes) {
    await page.locator('.box[href="#' + id + '"]').click()
    await expect(page.locator('.play')).toBeVisible()
    await expect(page.locator('.bridge')).toBeVisible()
    await fits()
    await shot(id)
    await press(miss)
    await expect(page.locator('.readout.bad')).toBeVisible()
    if (recovery) await press(recovery)
    for (const [index, steps] of rounds.entries()) {
      if (index) await press('next')
      await expect(page.locator('.track')).toContainText('ROUND ' + (index + 1))
      await fits()
      for (const action of steps.split(' ')) {
        if (index === 0 && ['E', 'A'].includes(action))
          await page.locator('svg [data-do="' + action + '"]').click()
        else await press(action)
      }
    }
    await expect(page.locator('.win')).toBeVisible()
    await expect(page.locator('.refs a')).toHaveCount(2)
    await fits()
    if (id === 'orbit') await shot('winner')
    await page.locator('.back').click()
  }
  await page.reload()
  await expect(page.locator('.pips .full')).toHaveCount(5)
  await page.locator('.library a').click()
  await expect(page.locator('.record')).toHaveCount(5)
  await expect(page.locator('.refs a')).toHaveCount(10)
  await fits()
  await page.locator('.record > a').first().click()
  await press('print')
  await page.locator('.play-head button').click()
  await expect(page.locator('.readout.neutral')).toBeVisible()
  expect(errors).toEqual([])
})

test('keyboard actions keep focus and progress when switching games', async ({ page }) => {
  await page.goto('/arcade/#factory')
  const print = page.getByRole('button', { name: 'Print artwork' })
  await print.focus()
  await page.keyboard.press('Enter')
  await expect(print).toBeFocused()
  await expect(page.locator('.readout')).toContainText('Now sorting card 2')
  await page.locator('.back').click()
  const resume = page.locator('a[href="#factory"]')
  await expect(resume).toContainText('Resume')
  await resume.click()
  await expect(page.locator('.readout')).toContainText('Now sorting card 2')
  await page.locator('summary').click()
  await page.getByRole('button', { name: 'Run robot' }).click()
  await expect(page.locator('.refs a').first()).toBeVisible()
  await expect(page.locator('.readout')).toContainText('Now sorting card 3')
})
