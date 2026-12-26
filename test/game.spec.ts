import { expect, test, type Page } from '@playwright/test'

const action = (page: Page, name: string) => page.locator('[data-act="' + name + '"]')
const heading = (page: Page, text: string) => page.getByRole('heading', { name: text, exact: true })
const modes = (page: Page) => page.getByRole('navigation', { name: 'Play mode' })

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(heading(page, 'The missing payload')).toBeVisible()
})

test.afterEach(async ({ page }) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
})

test('inspect a station, zoom and return to the same trace step', async ({ page }) => {
  await expect(action(page, 'less')).toBeDisabled()
  await action(page, 'more').click()
  await expect(action(page, 'less')).toBeEnabled()
  await action(page, 'less').click()
  await page.keyboard.press('ArrowRight')
  await page.getByRole('button', { name: 'Inspect HTTP library' }).click()
  await expect(heading(page, 'HTTP library')).toBeVisible()
  await expect(page.getByRole('complementary')).toContainText('METHOD OPTIONS')
  await action(page, 'back').click()
  await expect(heading(page, 'Settings combined')).toBeVisible()
  await page.keyboard.press('ArrowLeft')
  await expect(heading(page, 'Request created')).toBeVisible()
})

test('replay the loss, retry, repair the request and verify its outcome', async ({ page }) => {
  await page.clock.install()
  await action(page, 'play').click()
  await page.clock.fastForward(4500)
  await action(page, 'play').click()
  await expect(heading(page, 'Settings combined')).toBeVisible()
  await action(page, 'step:2').click()
  await expect(heading(page, 'Payload missing')).toBeVisible()
  await action(page, 'step:4').click()
  await action(page, 'retry').click()
  await expect(page.getByRole('complementary')).toContainText('lost the IDs again')
  await action(page, 'patch').click()
  await expect(page.getByRole('complementary')).toContainText('data: config.data')
  await page.clock.runFor(13000)
  await expect(heading(page, 'Parcels removed')).toBeVisible()
  await expect(page.getByRole('complementary')).toContainText('Only parcel 43 remains')
  await page.getByRole('button', { name: 'Reveal the real incident' }).click()
  await expect(heading(page, 'What happened in Axios')).toBeVisible()
  await expect(page.getByRole('dialog').getByRole('link', { name: 'The fix' })).toHaveAttribute(
    'href',
    'https://github.com/axios/axios/pull/3282',
  )
})

test('history warns before spoilers and restart clears investigation progress', async ({
  page,
}) => {
  await action(page, 'history').click()
  await expect(heading(page, 'Reveal the incident?')).toBeVisible()
  await page.keyboard.press('Escape')
  await modes(page).getByText('Investigation').click()
  await page.getByRole('button', { name: 'Transfer log' }).click()
  await expect(page.getByRole('article')).toContainText('0 body bytes')
  await action(page, 'guess:2').click()
  await expect(page.getByRole('complementary')).toContainText('Look upstream')
  await action(page, 'guess:1').click()
  await expect(page.getByRole('complementary')).toContainText('Correct.')
  await action(page, 'reset').click()
  await action(page, 'confirm').click()
  await expect(heading(page, 'Dispatch note')).toBeVisible()
  await expect(page.getByRole('complementary')).not.toContainText('Correct.')
  await expect(page.getByRole('complementary')).toContainText('01 / 05')
})

test('predict, compare both versions, then rewind', async ({ page }) => {
  await modes(page).getByText('Timelines').click()
  await expect(action(page, 'play')).toBeDisabled()
  await action(page, 'predict:1').click()
  await expect(page.getByRole('complementary')).toContainText('Correct.')
  await expect(page.locator('.lane code')).toHaveText([
    'merged.data = undefined',
    'merged.data = { ids: [41, 42] }',
  ])
  await page.getByLabel('Alternative B').selectOption('original')
  await expect(page.getByRole('complementary')).toContainText('original merger')
  await action(page, 'step:4').click()
  await expect(page.locator('.lane code')).toHaveText(['queue: [41, 42, 43]', 'queue: [43]'])
  await action(page, 'step:0').click()
  await expect(page.locator('.lane code')).toHaveText([
    'data: { ids: [41, 42] }',
    'data: { ids: [41, 42] }',
  ])
})

test('drag across the event trace, then rewind to the start', async ({ page }) => {
  const bar = await page.locator('.track').boundingBox()
  if (!bar) throw Error('Missing timeline')
  await page.mouse.move(bar.x + 1, bar.y)
  await page.mouse.down()
  await page.mouse.move(bar.x + bar.width - 1, bar.y, { steps: 10 })
  await expect(heading(page, 'Choose a fix')).toBeVisible()
  await page.mouse.move(bar.x + 1, bar.y, { steps: 10 })
  await page.mouse.up()
  await expect(heading(page, 'Request created')).toBeVisible()
})

test('standalone edition plays directly from disk with no network', async ({ page, context }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('requestfailed', (r) => errors.push(r.url()))
  await context.setOffline(true)
  await page.goto(new URL('../dist/play.html', import.meta.url).href)
  await expect(heading(page, 'Request created')).toBeVisible()
  await action(page, 'step:2').click()
  await expect(heading(page, 'Payload missing')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  expect(errors).toEqual([])
})
